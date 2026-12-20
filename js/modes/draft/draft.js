import { grades } from "./grades.js";
import { pool as draftPool, extraGrades } from "./pool.js";
// Draft 2. The local referee owns the match. Browser uses the same catalogue for presentation.
import { ROLESETS, ROLE_ICONS, RARITIES, TIERS, DRAFT_VERSION } from "./data.js?v=3";

/* tunable rules: see README "Anime Draft" for which ones are still open for balancing */
export const DRAFT_RULES = {
    slots: 6,
    budget: 25,          // auction: starting money
    minRaise: 1,         // auction: a bid beats the current one by at least this much
    openMin: 1,          // auction: lowest opening bid
    rerolls: 1,          // build: per side, per match (swaps the current pull for a fresh one)
    pickSec: 60,         // build: seconds to place each pulled card; then it goes to the first free role, top to bottom
    awayMs: 8000,        // the referee plays the turn of a player who has been offline this long
    leftMs: 1500,        // ... or who left the room
    // build: the clash timeline in ms (every screen plays it in sync from the same start; the match ends after it)
    clash: { revealMs: 2600, roleMs: 3200, finalMs: 5400, endMs: 2600 },
    clashLite: { revealMs: 600, roleMs: 900, finalMs: 1300, endMs: 900 }    // the same on a screen with Reduced effects
};
const R = DRAFT_RULES;
const IMG = "https://s4.anilist.co/file/anilistcdn/character/large/";
const SIDES = ["L", "R"];
/* a side is shown by its players' names: "Ayla", "Ayla & Cyd", "Ayla, Cyd & Eli" */
const joinNames = names => names.length < 2 ? (names[0] || "") : names.slice(0, -1).join(", ") + " & " + names[names.length - 1];
const arr = x => Array.isArray(x) ? x : (x ? Object.values(x) : []);

/* ---------------- character database ---------------- */
let DB = null, dbP = null, loadPacks = () => Promise.resolve(null);
export function draftLoad() {
    if (dbP) return dbP;
    dbP = Promise.all([
        fetch("data/draft-pop.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null),
        loadPacks().catch(() => null)
    ]).then(([pop, packs]) => {
        DB = buildDb(pop, packs);
        // Feud uses this loader for its original aliases. Keep Draft-only IDs private.
        return Object.fromEntries(Object.entries(DB).filter(([id]) => !Object.hasOwn(extraGrades, id)));
    });
    return dbP;
}
// pop: data/draft-pop.json (weekly AniList sync). packs: packs.json (Headbanz' AniList download), the fallback.
export function buildDb(pop, packs) {
    const fromPacks = {};
    if (packs && packs.series) Object.values(packs.series).forEach(sr => (sr.chars || []).forEach(c => { fromPacks[String(c[0]).slice(1)] = [Number(c[4]) || 0, c[3] || ""]; }));
    const db = {};
    Object.entries(draftPool).forEach(([key, rows]) => rows.forEach(r => {
        if (db[r[0]]) return;
        const p = (pop && pop.chars && pop.chars[r[0]]) || fromPacks[r[0]] || [0, ""];
        db[r[0]] = { id: r[0], n: r[1], s: key, v: r.slice(2), f: Number(p[0]) || 0, img: p[1] ? (/^http/.test(p[1]) ? p[1] : IMG + p[1]) : "" };
    }));
    rankRarity(db);
    return db;
}
export function rankRarity(db) {
    for (const c of Object.values(db)) c.r = grades[c.id] ?? extraGrades[c.id];
    return db;
}

/* ---------------- roles and scores ---------------- */
export const roleSetFor = (series, classic) => classic ? "classic" : (series.length === 1 ? series[0] : "mixed");
export const roleNames = rs => ROLESETS[rs] || ROLESETS.mixed;
/* a character's six role scores under a role set: [{raw, mult, score}]. mixed = the match has 2+ series,
   which scales physical power and Special Ability by the series tier (see TIERS in data.js). */
export function charRoles(c, rs, mixed) {
    const v = c.v, dn = c.s === "deathnote", t = TIERS[c.s] || { p: 1, s: 1 }, P = mixed ? t.p : 1, S = mixed ? t.s : 1;
    let raw, mul;
    if (rs === "classic") { raw = dn ? v.slice(12, 18) : v.slice(8, 14); mul = [1, 1, P, P, 1, 1]; }
    else if (rs === "mixed") { raw = v.slice(0, 6); mul = [P, P, 1, P, 1, S]; }
    else { raw = dn ? v.slice(6, 12) : [v[0], v[1], v[2], v[3], v[6], v[7]]; mul = [1, 1, 1, 1, 1, 1]; }
    return raw.map((x, i) => ({ raw: x, mult: mul[i], score: Math.round(x * mul[i]) }));
}
const rarKey = id => "c" + id;
export const rarOf = (s, id, db) => { const r = s && s.rar && s.rar[rarKey(id)]; return r != null ? Number(r) : ((db || DB || {})[id] || { r: RARITIES.length - 1 }).r; };
/* the transparent breakdown of one team: a row per role, plus the sums */
export function teamBreakdown(s, ids, db) {
    db = db || DB; const names = roleNames(s.rs);
    const rows = names.map((role, i) => {
        const id = Number(arr(ids)[i]) || 0, c = id && db[id];
        if (!c) return { role, id: 0, c: null, raw: 0, mult: 1, score: 0, bonus: 0, rar: -1, total: 0 };
        const sc = charRoles(c, s.rs, !!s.mixed)[i], rar = rarOf(s, id, db), bonus = RARITIES[rar].bonus;
        return { role, id, c, raw: sc.raw, mult: sc.mult, score: sc.score, bonus, rar, total: sc.score + bonus };
    });
    const roles = rows.reduce((n, r) => n + r.score, 0), bonus = rows.reduce((n, r) => n + r.bonus, 0);
    return { rows, roles, bonus, total: roles + bonus };
}
/* every team, ranked. Ties: higher role-score sum first (skill beats rarity), then (auction) more money left;
   still level = the same place. */
export function standings(s, db) {
    if (s.type === "build") {      // Build: the clash decides (role wins, then the stat total); total = the stat total
        const K = clashOf(s, db);
        return SIDES.map(k => ({ key: k, players: arr(s.sides[k]).map(Number), ids: arr(s.team[k]), wins: K.wins[k], total: K.tot[k], roles: K.tot[k], bonus: 0, place: !K.winner || K.winner === k ? 1 : 2 }))
            .sort((a, b) => a.place - b.place);
    }
    const teams = arr(s.players).map(Number).map(p => ({ key: "p" + p, players: [p], ids: arr(s.team["p" + p]), money: Number(s.budget["p" + p]) || 0 }));
    teams.forEach(t => Object.assign(t, teamBreakdown(s, t.ids, db)));
    const cmp = (a, b) => (b.total - a.total) || (b.roles - a.roles) || ((b.money || 0) - (a.money || 0));
    teams.sort(cmp);
    teams.forEach((t, i) => { t.place = i && cmp(teams[i - 1], t) === 0 ? teams[i - 1].place : i + 1; });
    return teams;
}

/* Build: the clash, role by role. stat = the character's score in that role (the same numbers as the role scores).
   { rows:[{role, i, L:{id,c,stat,rar}, R:{...}, win:"L"|"R"|""}], wins:{L,R}, tot:{L,R}, winner:"L"|"R"|"", by:"roles"|"total"|"draw" } */
export function clashOf(s, db) {
    db = db || DB; const wins = { L: 0, R: 0 }, tot = { L: 0, R: 0 };
    const rows = roleNames(s.rs).map((role, i) => {
        const one = k => { const id = Number(arr(s.team[k])[i]) || 0, c = id ? db[id] : null, stat = c ? charRoles(c, s.rs, !!s.mixed)[i].score : 0; tot[k] += stat; return { id, c, stat, rar: id ? rarOf(s, id, db) : -1 }; };
        const L = one("L"), Rr = one("R"), win = L.stat > Rr.stat ? "L" : Rr.stat > L.stat ? "R" : "";
        if (win) wins[win]++;
        return { role, i, L, R: Rr, win };
    });
    const winner = wins.L !== wins.R ? (wins.L > wins.R ? "L" : "R") : tot.L !== tot.R ? (tot.L > tot.R ? "L" : "R") : "";
    return { rows, wins, tot, winner, by: wins.L !== wins.R ? "roles" : winner ? "total" : "draw" };
}
/* the clash's length (the referee ends the match after it) */
export const clashTotal = (C = R.clash, n = R.slots) => C.revealMs + (n - 1) * C.roleMs + C.finalMs + C.endMs;

/* ---------------- rules engine (pure) ---------------- */
const full = t => arr(t).length === R.slots && arr(t).every(x => Number(x) > 0);
const hasEmpty = (s, p) => arr(s.team["p" + p]).some(x => !Number(x));
const money = (s, p) => Number((s.budget || {})["p" + p]) || 0;
const empty6 = () => Array(R.slots).fill(0);
function evt(s, o) { s.evn = (Number(s.evn) || 0) + 1; s.ev = Object.assign({ n: s.evn }, o); }
function draw(s, rarity) {
    const d = arr(s.deck).slice(), id = Number(d.pop()) || 0; s.deck = d;
    if (id) { s.rar = s.rar || {}; s.rar[rarKey(id)] = rarity(id); }     // rarity is frozen in the match, a weekly re-rank can't change it mid-game
    return id;
}
export function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* o = { type, series, classic, mid, pool:[ids], sides:{L,R} (build), players (auction), rarity(id), rnd, now (build: server ms) } */
export function newMatch(o) {
    const s = { v: DRAFT_VERSION, mid: o.mid || 0, type: o.type, series: o.series.slice(), rs: roleSetFor(o.series, o.classic), mixed: o.series.length > 1,
        deck: shuffle(o.pool, o.rnd), rar: {}, gone: [], evn: 0, ev: { n: 0, k: "start" }, phase: "", team: {} };
    if (o.type === "build") {
        s.sides = { L: o.sides.L.slice(), R: o.sides.R.slice() }; s.fmt = s.sides.L.length;
        s.team = { L: empty6(), R: empty6() }; s.rr = { L: R.rerolls, R: R.rerolls }; s.pk = { L: 0, R: 0 };
        const t0 = Number(o.now) || 0;
        s.cur = { L: draw(s, o.rarity), R: draw(s, o.rarity) }; s.dl = { L: t0 + R.pickSec * 1000, R: t0 + R.pickSec * 1000 }; s.phase = "pick";
    } else {
        s.players = o.players.slice(); s.budget = {}; s.lotn = 0;
        s.players.forEach(p => { s.team["p" + p] = empty6(); s.budget["p" + p] = R.budget; });
        s.opener = s.players[s.players.length - 1];
        newLot(s, o.rarity);
    }
    return s;
}
/* Build: who places for a side. Its members take turns (rotating every placement); an away member is skipped. */
export const sideOf = (s, p) => SIDES.find(k => arr(s && s.sides && s.sides[k]).map(Number).includes(Number(p))) || "";
export function pickerOf(s, side, present = () => true) {
    const m = arr(s.sides[side]).map(Number), i0 = (Number(s.pk[side]) || 0) % Math.max(1, m.length);
    for (let k = 0; k < m.length; k++) { const p = m[(i0 + k) % m.length]; if (present(p)) return p; }
    return m[i0] || 0;
}
/* Auction: whose move it is (Build has no single turn: both sides pick at once, see pickerOf) */
export function actorOf(s, present = () => true) {
    if (!s || s.phase === "over" || s.type === "build") return 0;
    return s.phase === "won" ? Number(s.win && s.win.p) || 0 : Number(s.lot && s.lot.turn) || 0;
}
/* apply one move; returns an error message (nothing changed) or null.
   ctx = { present, rarity, force, now }. Build + force: a.side says which side the referee plays for. */
export function act(s, a, ctx) {
    if (!s || s.phase === "over") return "The draft is over.";
    if (s.type === "build") return buildAct(s, a, ctx);
    const who = actorOf(s, ctx.present || (() => true));
    if (ctx.force) a = Object.assign({}, a, { by: who });
    else if (Number(a.by) !== who) return "It's not your turn.";
    return aucAct(s, a, ctx);
}
function buildAct(s, a, ctx) {
    if (s.phase === "clash") { if (a.k === "end" && ctx.force) { s.phase = "over"; evt(s, { k: "end" }); return null; } return "The clash is on."; }
    if (s.phase !== "pick") return "Nothing to do right now.";
    const side = ctx.force ? (SIDES.includes(a.side) ? a.side : "") : sideOf(s, a.by);
    if (!side) return "You're watching this draft.";
    const by = pickerOf(s, side, ctx.present || (() => true));
    if (!ctx.force && Number(a.by) !== by) return "It's your teammate's pick.";
    const cur = Number((s.cur || {})[side]), t0 = Number(ctx.now) || 0;
    if (!cur) return "Your board is full.";
    if (a.k === "reroll") {
        if (!Number(s.rr[side])) return "Your reroll is already used.";
        const nu = draw(s, ctx.rarity); if (!nu) return "No characters left to draw.";
        s.rr[side] = 0; s.gone = arr(s.gone).concat(cur); s.cur[side] = nu; s.dl[side] = t0 + R.pickSec * 1000;
        evt(s, { k: "reroll", side, by }); return null;
    }
    if (a.k === "place") {
        const t = arr(s.team[side]).slice(), i = Number(a.slot);
        if (!(i >= 0 && i < R.slots) || Number(t[i])) return "That role is already filled.";
        t[i] = cur; s.team[side] = t; s.pk[side] = (Number(s.pk[side]) || 0) + 1;
        evt(s, { k: "place", side, slot: i, by, auto: !!ctx.force });      // no character id: the other side only sees a locked role
        s.cur[side] = full(t) ? 0 : draw(s, ctx.rarity); s.dl[side] = s.cur[side] ? t0 + R.pickSec * 1000 : 0;
        if (!Number(s.cur.L) && !Number(s.cur.R)) { s.phase = "clash"; s.clash = { at: t0 }; evt(s, { k: "clash" }); }
        return null;
    }
    return "Unknown move.";
}
// the only player who can still buy (everyone else is full or broke), or 0. Alone, a pass just redraws, so they get one pass for the rest of the draft.
const lastBuyer = s => { const c = arr(s.players).map(Number).filter(p => hasEmpty(s, p) && money(s, p) >= R.openMin); return c.length === 1 ? c[0] : 0; };
export const canPass = (s, p) => !(s && s.lot && !Number(s.lot.by) && lastBuyer(s) === Number(p) && Number((s.spass || {})["p" + p]));
function contenders(s) {
    const L = s.lot, out = arr(L.out).map(Number), by = Number(L.by), need = Number(L.hi) ? Number(L.hi) + R.minRaise : R.openMin;
    return arr(s.players).map(Number).filter(p => p === by || (!out.includes(p) && hasEmpty(s, p) && money(s, p) >= need));
}
function aucAct(s, a, ctx) {
    const L = s.lot, me = Number(a.by);
    if (a.k === "bid") {
        if (s.phase !== "bid") return "No auction is running.";
        const amt = Math.floor(Number(a.amount)), need = Number(L.hi) ? Number(L.hi) + R.minRaise : R.openMin;
        if (!hasEmpty(s, me)) return "Your team is already full.";
        if (!(amt >= need)) return "Bid at least $" + need + ".";
        if (amt > money(s, me)) return "You only have $" + money(s, me) + ".";
        L.hi = amt; L.by = me; evt(s, { k: "bid", p: me, amt, c: L.c });
        return aucNext(s, me, ctx);
    }
    if (a.k === "pass") {
        if (s.phase !== "bid") return "No auction is running.";
        if (!canPass(s, me)) return "You already used your one pass. You have to buy this one.";
        if (lastBuyer(s) === me) s.spass = Object.assign({}, s.spass, { ["p" + me]: 1 });
        L.out = arr(L.out).concat(me); evt(s, { k: "pass", p: me, c: L.c });
        return aucNext(s, me, ctx);
    }
    if (a.k === "place") {
        if (s.phase !== "won") return "Nothing to place.";
        const t = arr(s.team["p" + me]).slice(), i = Number(a.slot);
        if (!(i >= 0 && i < R.slots) || Number(t[i])) return "That role is already filled.";
        t[i] = s.win.c; s.team["p" + me] = t;
        evt(s, { k: "place", p: me, c: s.win.c, slot: i, by: me, amt: s.win.amt });
        s.win = null; newLot(s, ctx.rarity); return null;
    }
    return "Unknown move.";
}
// after a bid or a pass: sold, unsold, or the next bidder in seat order
function aucNext(s, from, ctx) {
    const L = s.lot, con = contenders(s), by = Number(L.by);
    if (by && con.length === 1 && con[0] === by) return sell(s);
    if (!by && !con.length) { evt(s, { k: "unsold", c: L.c }); s.gone = arr(s.gone).concat(L.c); newLot(s, ctx.rarity); return null; }
    const ps = arr(s.players).map(Number), at = ps.indexOf(Number(from));
    for (let k = 1; k <= ps.length; k++) { const p = ps[(at + k) % ps.length]; if (p !== by && con.includes(p)) { L.turn = p; return null; } }
    return by ? sell(s) : (newLot(s, ctx.rarity), null);
}
function sell(s) {
    const L = s.lot, p = Number(L.by), amt = Number(L.hi);
    s.budget["p" + p] = money(s, p) - amt; s.win = { p, c: L.c, amt }; s.phase = "won";
    evt(s, { k: "sold", p, c: L.c, amt }); return null;
}
// the next lot opens with the next player (after the last opener) who can still buy; nobody can = the draft ends
function newLot(s, rarity) {
    const ps = arr(s.players).map(Number), can = p => hasEmpty(s, p) && money(s, p) >= R.openMin;
    if (!ps.some(can)) { s.phase = "over"; s.lot = null; return; }
    const at = ps.indexOf(Number(s.opener)); let op = 0;
    for (let k = 1; k <= ps.length; k++) { const p = ps[(at + k) % ps.length]; if (can(p)) { op = p; break; } }
    const c = draw(s, rarity); if (!c) { s.phase = "over"; s.lot = null; return; }
    s.opener = op; s.lot = { c, hi: 0, by: 0, turn: op, out: [] }; s.lotn = (Number(s.lotn) || 0) + 1; s.phase = "bid";
}
/* the move the referee plays for an away player (or a Build pick timer that ran out): Build = the first free role from
   the top; Auction = pass, or the best free role */
export function autoMove(s, db, side) {
    if (s.type === "build") {
        return { k: "place", slot: arr(s.team[side]).findIndex(x => !Number(x)), side };
    }
    if (s.phase === "bid") return canPass(s, actorOf(s)) ? { k: "pass" } : { k: "bid", amount: R.openMin };
    const p = actorOf(s), key = "p" + p, c = (db || DB)[s.win.c];
    const t = arr(s.team[key]), sc = c ? charRoles(c, s.rs, !!s.mixed) : [];
    let best = -1; t.forEach((x, i) => { if (!Number(x) && (best < 0 || (sc[i] || {}).score > (sc[best] || {}).score)) best = i; });
    return { k: "place", slot: best };
}

let X = null;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const dType = d => d && d.draftType === "auction" ? "auction" : "build";
const dFmt = d => [1, 2, 3, 4].includes(Number(d && d.draftFmt)) ? Number(d.draftFmt) : 1;
const dClassic = d => !!d && d.draftRoles === "classic";
const dSeries = d => arr(d && d.animes).filter(k => Object.hasOwn(draftPool, k));
const label = k => (X.HB_SERIES[k] || { label: k }).label;
export const draftPrefs = p => ({ draftType: p.draftType === "auction" ? "auction" : "build", draftFmt: [1, 2, 3, 4].includes(Number(p.draftFmt)) ? Number(p.draftFmt) : 1, draftRoles: p.draftRoles === "classic" ? "classic" : "auto" });
export const draftPrefsOf = d => ({ draftType: dType(d), draftFmt: dFmt(d), draftRoles: dClassic(d) ? "classic" : "auto" });

export function initDraft(ctx) {
    X = ctx; loadPacks = ctx.loadPacks;
    Object.assign(window, {
        setDraftOpt(k, v) {
            const d = X.data(); if (!d || !X.amHost() || d.status !== "waiting") return;
            X.sfx("pick");
            if (k === "type") X.lobbySet({ draftType: v === "auction" ? "auction" : "build" });
            if (k === "fmt") X.lobbySet({ draftFmt: Number(v) });
            if (k === "roles") X.lobbySet({ draftRoles: dClassic(d) ? "auto" : "classic" });
        },
        draftSideTap(p) {
            const d = X.data(); if (!d || !X.amHost() || d.status !== "waiting") return;
            const sd = sidesOf(d), map = {}, cur = sd.L.includes(p) ? "L" : sd.R.includes(p) ? "R" : "S", nx = { L: "R", R: "S", S: "L" }[cur];
            sd.L.forEach(i => { map["p" + i] = "L"; }); sd.R.forEach(i => { map["p" + i] = "R"; }); sd.S.forEach(i => { map["p" + i] = "S"; });
            map["p" + p] = nx; X.sfx("toggle"); X.lobbySet({ draftSides: map });
        },
    });
}
const $ = id => document.getElementById(id);

/* ---------------- lobby ---------------- */
/* Left / Right / spectating for Build. Saved picks first; anyone new fills the emptier side, the rest watch. */
export function sidesOf(d, seats = X.dealSlots(d)) {
    const act = seats, N = dFmt(d), map = d.draftSides || {}, L = [], Rr = [], S = [];
    act.forEach(i => { const v = map["p" + i]; if (v === "L" && L.length < N) L.push(i); else if (v === "R" && Rr.length < N) Rr.push(i); else if (v === "S") S.push(i); });
    act.filter(i => !L.includes(i) && !Rr.includes(i) && !S.includes(i)).forEach(i => {
        if (L.length < N && L.length <= Rr.length) L.push(i); else if (Rr.length < N) Rr.push(i); else if (L.length < N) L.push(i); else S.push(i);
    });
    return { L, R: Rr, S };
}
const roleLabel = d => dClassic(d) ? "Classic roles" : dSeries(d).length === 1 ? label(dSeries(d)[0]) + " roles" : "Mixed roles";
export function draftHint(d) {
    const n = dSeries(d).length;
    return n === 1 ? "One series ticked: its own six roles. Tick two or more for the Mixed roles." : n > 1 ? n + " series ticked: the six Mixed roles. Characters only come from the series you tick." : "Tick the series for the character pool.";
}
export function draftReq(d) {
    const keys = dSeries(d), act = X.dealSlots(d), type = dType(d), N = dFmt(d), pool = keys.reduce((n, k) => n + draftPool[k].length, 0);
    if (!keys.length) return { ok: false, msg: "Tick at least one series." };
    let extra = "";
    if (type === "build") {
        const sd = sidesOf(d);
        if (act.length < 2 * N) return { ok: false, msg: N + "v" + N + " Build needs " + 2 * N + " players (" + act.length + " here). Pick a smaller format or invite more." };
        if (sd.L.length !== N || sd.R.length !== N) return { ok: false, msg: "Put " + N + " on each side (" + sd.L.length + " left, " + sd.R.length + " right). Tap a player to move them." };
        if (pool < 2 * R.slots + 2 * R.rerolls) return { ok: false, msg: "Those series have " + pool + " draftable characters; Build needs " + (2 * R.slots + 2 * R.rerolls) + ". Tick another series." };
        extra = N + "v" + N + " Build" + (sd.S.length ? ", " + sd.S.length + " spectating" : "");
    } else {
        if (pool < R.slots * act.length) return { ok: false, msg: "An auction for " + act.length + " needs " + R.slots * act.length + " characters; those series have " + pool + ". Tick another series." };
        extra = "Auction, $" + R.budget + " each";
    }
    if (!DB) { draftLoad().then(() => X.lobbyRefresh()); return { ok: false, wait: true, msg: "Loading the character database…" }; }
    return { ok: true, msg: "Anime Draft 2 · " + extra + " · " + roleLabel(d) + " · " + pool + " characters" };
}
export function draftLobby(d, lock) {
    prepare(d).catch(report);
    const type = dType(d), N = dFmt(d);
    document.querySelectorAll(".drtbtn").forEach(b => { b.classList.toggle("selected", b.dataset.k === type); b.disabled = lock; });
    document.querySelectorAll(".drfbtn").forEach(b => { b.classList.toggle("selected", Number(b.dataset.k) === N); b.disabled = lock; });
    $("drFmtBox").classList.toggle("hidden", type !== "build");
    const tg = $("drRolesTg"); tg.setAttribute("aria-checked", String(dClassic(d))); tg.classList.toggle("on", dClassic(d)); tg.disabled = lock;
    $("drRolesName").textContent = roleLabel(d);
    const pv = $("drRolePrev"); pv.innerHTML = "";
    roleNames(dClassic(d) ? "classic" : roleSetFor(dSeries(d).length ? dSeries(d) : ["onepiece", "naruto"], false)).forEach(r => pv.appendChild(el("span", null, (ROLE_ICONS[r] || "◆") + " " + r)));
    const box = $("drTeams"); box.innerHTML = "";
    if (type === "build") {
        const sd = sidesOf(d);
        ["L", "R", "S"].forEach(k => {
            const ids = sd[k]; if (k === "S" && !ids.length) return;
            const t = k === "S" ? "SPECTATING" : ids.length ? joinNames(ids.map(p => X.pName(d, p))).toUpperCase() : "OPEN SIDE";
            const col = el("div", "drt-col drt-" + k); col.appendChild(el("b", null, t + (k === "S" ? "" : " · " + ids.length + "/" + N)));
            ids.forEach(p => { const c = el("button", "drt-chip"); c.type = "button"; c.disabled = lock; c.append(X.avatarEl(X.pPub(d, p), { size: 22 }), el("span", null, X.pName(d, p))); c.onclick = () => window.draftSideTap(p); col.appendChild(c); });
            for (let k2 = ids.length; k !== "S" && k2 < N; k2++) col.appendChild(el("span", "drt-empty", "open seat"));
            box.appendChild(col);
        });
        if (!lock) box.appendChild(el("p", "anime-hint", "Tap a player to move them to the other side, tap again to spectate."));
    }
    $("drHint").textContent = type === "build" ? "Both sides pick at the same time: place each pull in a free role before the timer runs out. One reroll per side. Then the roles clash one by one." : "Everyone starts with $" + R.budget + ". Bid at least $" + R.minRaise + " more than the last bid, or pass.";
}

/* ---------------- local referee client ---------------- */
export const draftSeats = d => { const s = d && d.draft; if (!s) return []; return s.type === "build" ? arr(s.sides && s.sides.L).concat(arr(s.sides && s.sides.R)).map(Number) : arr(s.players).map(Number); };
export const draftOver = d => !d.draft || d.draft.phase === "over";

let arena, assets, registration, revision="", renderN=0, pending=false;
const report=e=>X.toast(e.message);
async function request(move) {
    if(location.origin!=="http://127.0.0.1:15027") throw Error("Draft 2 needs the local review server.");
    const res=await fetch('/api/draft',{method:'POST',headers:{Authorization:'Bearer '+await X.draftToken(),'Content-Type':'application/json'},
        body:JSON.stringify({...move,room:X.room()})});
    const data=await res.json().catch(()=>null);
    if(!res.ok||!data) throw new Error(data?.error||'Start the local Draft 2 server to play.');
    return data;
}
async function prepare(d) {
    if(!registration) registration=request({k:'register'}).catch(e=>{registration=null;throw e});
    assets??=import('./arena.js').then(async mod=>{
        await draftLoad();
        arena=mod.createArena({X,db:DB,label,move,start:draftStart});
        return arena;
    });
    const [ui]=await Promise.all([assets,registration]);
    await ui.warm(dSeries(d));
    return ui;
}
export async function draftStart() {
    if(!X.amHost()||pending) return;
    pending=true;
    try {
        const d=X.data();
        const ui=await prepare(d);
        ui.unlock();
        if(dSeries(X.data()).join()===dSeries(d).join()) await request({k:'start'});
    } catch(e){report(e)} finally{pending=false}
}
async function move(action) {
    if(pending) return;
    pending=true;
    try {await request(action)}
    catch(e){report(e);revision='';showDraft(X.data())}
    finally{pending=false}
}
export async function showDraft(d) {
    if(!d?.draft) return;
    if(X.amHost()&&d.draft.phase!=="over"&&d.draft.sides&&SIDES.some(k=>!arr(d.draft.sides[k]).some(p=>X.activeSlots(d).includes(p)))){
        X.toast("An entire side left. Returning to the lobby.");
        return X.backToLobby(true);
    }
    X.showOnly("draft");
    const key=JSON.stringify([d.draft.mid,d.draft.evn,d.presence,X.activeSlots(d),d.host]);
    if(key===revision) return;
    revision=key;
    const n=++renderN;
    if(!$('drWrap').childElementCount) $('drWrap').textContent='Preparing your cards…';
    try {
        const ui=await prepare(d);
        if(n!==renderN) return;
        const s=await request({k:'view'});
        if(n===renderN && d.draft.mid===s.mid) ui.render(s);
    } catch(e){revision='';report(e)}
}
export function draftReset() {
    revision='';renderN++;
    arena?.reset();
}
