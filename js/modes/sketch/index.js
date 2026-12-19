import { arr, num, placeRows } from "../scoring.js";

let engine;

export default {
    async load() { engine = await import("./sketch.js?v=9"); },
    id: "sketch", key: "sk", name: "Anime Sketch", tag: "DRAW & GUESS", kanji: "描", min: 2, max: 8, seats: "everyone draws in turn", short: "FFA", color: "#38d39f", sub: "Draw it. Guess it. Fast.", blurb: "Take turns drawing while everyone races to guess, or all draw one word and rate each other.",
    art: ["images/anime/naruto/na7.jpg", "images/anime/bleach/bc5.jpg", "images/anime/jjk/jk9.jpg"],
    effect: "sketch", settingsBox: "sketchBox", length: "long",
    music: "sketch",
    hint: d => d ? engine.sketchHint(d) : "",
    settings: ["animes", "sketchRounds", "sketchTimer", "sketchDiff", "sketchMode"],
    rules: ["Every round, each player draws once. On your turn you privately pick one of 3 random anime words (characters, objects or weapons, in any mix) and draw it; no letters or numbers. Drawer: Ctrl+Z undoes your last stroke.", "Everyone else types guesses in the chat. A right guess (one typo is fine on longer words) is never shown to the others, and neither is a guess that is close: you just score. First right guess +100, second +75, third +50, everyone after +25. The drawer gets +25 for each player who gets it.", "Stuck? After 20 s without a right guess a letter is revealed, then another every 15 s (1 letter for short words, 2 for medium, 3 for long). The turn ends when everyone has it or time runs out.", "One series ticked = words from that series; two or more = an Anime Mix. People who join during a match watch, and can join from the next round. Highest total after the last round wins.", "Contest (pick it under Game type): every round, everyone gets the same word and draws it at the same time on their own sheet; press Done to finish early. Then the drawings are shown big, one at a time and without names (15 s each, sooner once everyone has rated it): give every other drawing 1 to 5 stars (not your own); you can still change a star on an earlier one until rating ends. Names and stars are revealed with the results; the stars you receive are your points, and the highest total after the last round wins."],
    guide: { fmt: "Everyone draws in turn", steps: ["Pick a word, draw it", "Guess fast, score more", "Letters when you're stuck", "Everyone draws each round"] },
    watchLive: true,
    init: c => engine.initSketch(c),
    start: () => engine.sketchStart(),
    show: d => engine.showSketch(d),
    players: d => engine.sketchSeats(d),
    over: d => engine.sketchOver(d),
    check: d => engine.sketchReq(d),
    lobby: (d, locked) => engine.sketchLobby(d, locked),
    reset: () => engine.sketchReset(),
    prefs: p => engine.sketchPrefs(p),
    savePrefs: d => engine.sketchPrefsOf(d),
    result(d) {
        const s = d.sketch; if (!s || s.phase !== "over") return null;
        const sc = s.score || {};
        const rows = arr(s.players).map(Number).map(p => ({ p, score: num(sc["p" + p]) })).sort((a, b) => b.score - a.score || a.p - b.p);
        return { slots: rows.map(r => r.p), rows: placeRows(rows, (a, b) => a.score === b.score) };
    }
};
