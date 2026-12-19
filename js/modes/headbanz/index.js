import { arr, num, placeRows } from "../scoring.js";

export default {
    id: "headbanz", key: "hb", name: "Headbanz", tag: "INVESTIGATION", kanji: "証", min: 2, max: 8, color: "#e0a64a", sub: "Read the room. Read yourself.", blurb: "Everyone sees your character but you. Ask, deduce, name yourself first.",
    art: ["images/anime/dragonball/db7.jpg", "images/anime/jjk/jk12.jpg", "images/special/demonslayer_ultimate.jpg"],
    effect: "case", settingsBox: "hbRoundsBox", length: "medium",
    music: "case",
    hint: () => "Characters are drawn at random from every series you tick.",
    prepare: (d, c, keys) => c.hbPrefetch(keys),
    check(d, c) {
        return c.checkCharacters(d) || { ok: true, msg: this.name + " · " + (d.rounds || 5) + " rounds, everyone at once" };
    },
    settings: ["animes", "difficulty", "rounds"],
    rules: ["Everyone gets a character card that all the others can see, except you.", "Take turns asking yes/no questions about your own card; the others answer.", "Guess your character whenever you like. Three wrong guesses and you sit out the round.", "2 to 8 players, everyone at once. Points per round follow the guessing order: with N players the 1st right guess scores N, the next N-1 and so on (8 players: 8, 7, 6 ... 1). Giving up or three strikes scores 0."],
    guide: { fmt: "Everyone at once", steps: ["A card you can't see", "Ask about yourself", "Guess when you're sure", "Fastest scores most"] },
    start: c => c.startHeadbanz(),
    show: (d, c) => c.showHeadbanz(d),
    players: (d, c) => arr(d.hb?.players).map(Number),
    over: d => !d.hb || d.hb.phase === "match",
    result(d) {
        const hb = d.hb; if (!hb || hb.phase !== "match") return null;
        const sc = hb.scores || {}, fi = hb.firsts || {};
        const rows = arr(hb.players).map(Number).map(p => ({ p, score: num(sc["p" + p]), k: num(fi["p" + p]) }))
            .sort((a, b) => b.score - a.score || b.k - a.k || a.p - b.p);
        return { slots: rows.map(r => r.p), rows: placeRows(rows, (a, b) => a.score === b.score && a.k === b.k) };
    }
};
