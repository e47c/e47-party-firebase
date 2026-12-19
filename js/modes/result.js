import { MODES } from "./registry.js";
import { arr, num } from "./scoring.js";
import { gameCoins } from "../shop/economy.js";

export const RESULT_MODES = Object.keys(MODES);
export const RESULT_SETTINGS = Object.fromEntries(Object.entries(MODES).map(([id,m]) => [id,m.settings]));
export function resultOf(d, x, now = Date.now()) {
    if (!d || !d.status || d.status === "waiting") return null;
    const mode = d.gameType || "classic", f = MODES[mode]?.result;
    if (!f) return null;
    const r = f(d, x); if (!r || !r.rows.length) return null;
    const mid = num(d.matchId);
    const players = r.slots.map(p => { const n = d["player" + p] || {}; return { slot: p, uid: String(n.uid || ""), name: String(n.name || "Player " + p) }; });
    const endedAt = r.end || now, startedAt = mid || endedAt;
    const settings = {}; (RESULT_SETTINGS[mode] || []).forEach(k => { if (d[k] != null) settings[k] = Array.isArray(d[k]) ? d[k].slice() : d[k]; });
    const out = {
        v: 1, key: mode + ":" + (mid || "x") + (r.round ? ":r" + r.round : ""), mode,
        players, placements: r.rows.map(x2 => ({ slot: x2.p, place: x2.place })).sort((a, b) => a.place - b.place || a.slot - b.slot),
        scores: Object.fromEntries(r.rows.map(x2 => [x2.p, x2.score])),
        duration: Math.max(0, Math.round((endedAt - startedAt) / 1000)), startedAt, endedAt, settings
    };
    if (r.teams) out.teams = r.teams.map(t => ({ id: t.id, name: t.name, slots: t.slots.slice(), place: t.place, score: t.score }));
    if (r.lowWins) out.lowWins = true;
    return out;
}
/* a result as Firebase can store it and back. RTDB turns {1:…, 2:…} into an array, so scores are keyed "p1" there. */
export function resultToDb(r) {
    const o = JSON.parse(JSON.stringify(r));
    o.players.forEach(p => { p.reward = gameCoins(r, p.slot); });
    o.scores = Object.fromEntries(Object.entries(r.scores || {}).map(([k, s]) => ["p" + k, s]));
    return o;
}
export function resultFromDb(v) {
    if (!v || typeof v !== "object" || !v.key || !MODES[v.mode]) return null;
    const r = JSON.parse(JSON.stringify(v));
    r.players = arr(r.players).map(p => ({ slot: num(p.slot), uid: String(p.uid || ""), name: String(p.name || "") }));
    r.placements = arr(r.placements).map(p => ({ slot: num(p.slot), place: num(p.place) }));
    if (r.teams) r.teams = arr(r.teams).map(t => Object.assign(t, { slots: arr(t.slots).map(Number) }));
    r.scores = Object.fromEntries(Object.entries(r.scores || {}).map(([k, s]) => [num(String(k).replace(/^p/, "")), num(s)]));
    if (r.settings && r.settings.animes) r.settings.animes = arr(r.settings.animes);
    return r;
}
