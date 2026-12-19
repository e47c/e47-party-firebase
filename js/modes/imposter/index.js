import { arr, num, placeRows } from "../scoring.js";

export default {
    id: "imposter", key: "im", name: "Imposter", tag: "SUSPICION", kanji: "偽", min: 3, max: 8, color: "#ff2a44", sub: "Someone here is lying.", blurb: "All but one know the character. Give clues, vote, unmask the fake.",
    art: ["images/anime/naruto/na23.jpg", "images/anime/jjk/jk6.jpg", "images/anime/demonslayer/ds15.jpg"],
    effect: "im", settingsBox: "imBox", length: "medium",
    music: "im",
    hint: () => "The secret character comes from one of the series you tick.",
    prepare: (d, c, keys) => c.hbPrefetch(keys),
    check(d, c, keys, n) {
        return c.checkCharacters(d) || { ok: true, msg: this.name + " · " + n * (Number(d.laps) || 1) + " rounds" };
    },
    settings: ["animes", "difficulty", "laps"],
    rules: ["Everyone sees the same secret character, except one imposter.", "Two clue rounds: on your call, say one clue out loud. Never say the name.", "Then vote. Catch the imposter and the crew scores; if they slip away, they score big.", "A caught imposter can still steal points by naming the character."],
    guide: { fmt: "One of you is fake", steps: ["One imposter", "Two clue rounds", "Vote them out", "The last-second steal"] },
    start: c => c.startImposter(),
    show: (d, c) => c.showImposter(d),
    players: (d, c) => arr(d.im?.players).map(Number),
    over: d => !d.im || d.im.phase === "match",
    result(d) {
        const im = d.im; if (!im || im.phase !== "match") return null;
        const sc = im.scores || {}, iw = im.impWins || {};
        const rows = arr(im.players).map(Number).map(p => ({ p, score: num(sc["p" + p]), k: num(iw["p" + p]) }))
            .sort((a, b) => b.score - a.score || b.k - a.k || a.p - b.p);
        return { slots: rows.map(r => r.p), rows: placeRows(rows, (a, b) => a.score === b.score && a.k === b.k) };
    }
};
