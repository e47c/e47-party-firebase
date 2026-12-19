import { arr, num } from "../scoring.js";

export default {
    id: "classic", key: "gw", name: "Guess Who", tag: "CASE FILE", kanji: "探", min: 2, max: 8, seats: "1v1 · rest spectate", short: "1v1", color: "#f0c869", sub: "Hide. Ask. Accuse.", blurb: "1v1 deduction duel. Hide a character, ask yes/no questions, accuse first.",
    art: ["images/anime/naruto/na2.jpg", "images/special/onepiece_ultimate.jpg", "images/anime/bleach/bc6.jpg"],
    effect: "gw", settingsBox: "sizeField", length: "short",
    music: "gw",
    hint: () => "Classic board: characters are drawn from every series you tick.",
    check(d, c, keys, n) {
        const total = keys.reduce((sum, k) => sum + c.seriesSize(k), 0), size = Number(d.boardSize) || 24;
        if (total < size) return { ok: false, msg: "Those series only have " + total + " pictures. Tick more series or pick a smaller board." };
        const seats = c.gwDuelists(d);
        if (n > 2 && seats.length !== 2) return { ok: false, msg: "Guess Who is a 1v1 duel: pick the 2 duelists (" + seats.length + "/2). Everyone else spectates." };
        const duel = n > 2 ? " · " + seats.map(i => c.pName(d, i)).join(" vs ") + ", " + (n - 2) + " spectating" : "";
        return { ok: true, msg: this.name + " · " + size + " cards" + duel };
    },
    settings: ["animes", "boardSize"],
    rules: ["Two players duel 1v1 (with more people in the room, the host picks the duelists and everyone else spectates). Both secretly pick a character from the same board.", "On your turn, ask one yes/no question out loud, then flip down every character it rules out.", "Press END TURN when you are done. Think you know it? Press ACCUSE and tap their character.", "A right accusation wins. A wrong one hands the win to your opponent."],
    guide: { fmt: "1v1 duel", steps: ["Pick a secret", "Ask yes or no", "End turn or accuse", "Right wins, wrong loses"] },
    start: c => c.startGuess(),
    show: (d, c) => c.showGuess(d),
    players: (d, c) => c.guessSeats(d),
    over: d => d.status === "finished",
    result(d) {
        if (d.status !== "finished" || !num(d.winner)) return null;
        const seats = arr(d.gw && d.gw.seats).map(Number), w = num(d.winner);
        if (seats.length !== 2) return null;
        return { slots: seats, rows: seats.map(p => ({ p, score: p === w ? 1 : 0, place: p === w ? 1 : 2 })), end: num(d.finishedAt) };
    }
};
