import { EARN, DAILY_LOGIN } from "./config.js";
import { MODES } from "../modes/registry.js";

const pad = n => String(n).padStart(2, "0");
export const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); };
export const dayBefore = day => { const [y, m, d] = day.split("-").map(Number); return dayKey(Date.UTC(y, m - 1, d - 1, 12)); };

/* value of finishing position pos (1-based) among n players */
export function posValue(pos, n) {
    if (n <= 1) return EARN.top;
    if (n === EARN.place8.length) return EARN.place8[pos - 1];
    return EARN.top - (pos - 1) * (EARN.top - EARN.bottom) / (n - 1);
}
/* slot -> average value of the positions it covers */
export function placeValues(placements) {
    const rows = placements.slice().sort((a, b) => a.place - b.place), n = rows.length, out = {};
    let i = 0;
    while (i < n) {
        let j = i; while (j + 1 < n && rows[j + 1].place === rows[i].place) j++;
        let sum = 0; for (let k = i; k <= j; k++) sum += posValue(k + 1, n);
        for (let k = i; k <= j; k++) out[rows[k].slot] = sum / (j - i + 1);
        i = j + 1;
    }
    return out;
}
export const lengthOf = mode => MODES[mode]?.length || "medium";

/* can this game pay at all? */
export function gameValid(r) {
    if (!MODES[r.mode]) return { ok: false, why: "unknown mode" };
    const uids = new Set(r.players.map(p => p.uid).filter(Boolean));
    if (uids.size < EARN.minRealPlayers) return { ok: false, why: "needs " + EARN.minRealPlayers + "+ real players" };
    return { ok: true };
}
/* coins one player gets for one game */
export function gameCoins(r, slot) {
    if (!MODES[r.mode]) return 0;
    const v = placeValues(r.placements)[slot]; if (v == null) return 0;
    return Math.round(v * (EARN.lengthMult[lengthOf(r.mode)] || 1));
}
export const myPlace = (r, slot) => (r.placements.find(p => p.slot === slot) || {}).place || 0;

/* ---------- daily missions ---------- */
export function matchMissions(now, count) {
    const list = [2, 4, 8].map((goal, i) => ({
        id: "play" + goal, text: "Finish " + goal + " multiplayer games", goal,
        coins: [10, 20, 40][i], prog: Math.min(count, goal), done: count >= goal
    }));
    return { day: dayKey(now), list };
}
export function ensureMissions(w, now) {
    if (w.missions.day !== dayKey(now)) w.missions = matchMissions(now, 0);
}
export function missionEvent(w, ev, log) {
    const paid = [];
    if (!ev.play) return paid;
    for (const m of w.missions.list) {
        if (m.done || ++m.prog < m.goal) continue;
        m.done = true; w.coins += m.coins; paid.push(m);
        if (log) log({ kind: "mission", d: m.coins, info: m.id });
    }
    return paid;
}

/* ---------- a finished game (the standard result) ---------- */
export function applyGame(w, r, slot, now, log) {
    ensureMissions(w, now);
    const n = r.players.length, place = myPlace(r, slot), mode = r.mode;
    const out = { mode, place, n, coins: 0, raw: 0, mult: EARN.lengthMult[lengthOf(mode)] || 1, why: "", missions: [], teams: !!r.teams };
    const ok = gameValid(r);
    if (!ok.ok) { out.why = ok.why; return out; }
    delete w.earn; // Discard the old local counter. Firebase enforces the daily limit.
    out.raw = out.coins = gameCoins(r, slot);
    w.coins += out.coins;
    if (log) log({ kind: "game", d: out.coins, info: mode + " #" + place + "/" + n });
    out.missions = missionEvent(w, { play: 1 }, log);
    return out;
}

/* ---------- daily login bonus ---------- */
export function loginState(w, now) {
    const day = dayKey(now), d = w.daily || {};
    const claimed = d.last === day, cont = d.last === dayBefore(day);
    const streak = claimed ? d.streak : cont ? (d.streak || 0) + 1 : 1;     // the streak it is (claimed) or will be (claim now)
    return { day, claimed, streak, coins: DAILY_LOGIN[(streak - 1) % DAILY_LOGIN.length], index: (streak - 1) % DAILY_LOGIN.length, lost: !claimed && !cont && (d.streak || 0) > 0 };
}
export function claimDaily(w, now, log) {
    const s = loginState(w, now);
    if (s.claimed) return { error: "Already claimed today" };
    w.daily = { last: s.day, streak: s.streak }; w.coins += s.coins;
    if (log) log({ kind: "daily", d: s.coins, info: "day " + s.streak });
    return { coins: s.coins, streak: s.streak, index: s.index };
}

/* coins from games on one day, read from the ledger (a plain stat: nothing is limited by it) */
export const gameCoinsOn = (ledger, day) => (ledger || []).reduce((s, l) => s + (l.kind === "game" && dayKey(l.t) === day ? Number(l.d) || 0 : 0), 0);
