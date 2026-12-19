export const arr = v => Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : [];
export const num = v => Number(v) || 0;
/* rows sorted best-first + a "same as the row before" test -> shared places */
export function placeRows(rows, same) {
    rows.forEach((r, i) => { r.place = i && same(rows[i - 1], r) ? rows[i - 1].place : i + 1; });
    return rows;
}

/* every mode: is it over, who played, and how they placed */
/* Anime Feud and Most Likely share an engine: two teams A/B, or (Most Likely) a free-for-all */
const TEAM_NAMES = { A: "Team Crimson", B: "Team Gold" };
export function feudLike(s) {
    if (!s || s.phase !== "over") return null;
    const sc = s.score || {};
    if (s.ffa) {
        const rows = arr(s.players).map(Number).map(p => ({ p, score: num(sc["p" + p]) })).sort((a, b) => b.score - a.score || a.p - b.p);
        return { slots: rows.map(r => r.p), rows: placeRows(rows, (a, b) => a.score === b.score) };
    }
    const tm = ["A", "B"].map(k => ({ id: k, name: TEAM_NAMES[k], slots: arr(s.teams && s.teams[k]).map(Number), score: num(sc[k]) })).filter(t => t.slots.length)
        .sort((a, b) => b.score - a.score);
    placeRows(tm, (a, b) => a.score === b.score);
    const rows = []; tm.forEach(t => t.slots.forEach(p => rows.push({ p, score: t.score, place: t.place })));
    return { slots: rows.map(r => r.p), rows, teams: tm };
}
