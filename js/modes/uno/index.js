import { arr, num } from "../scoring.js";

export default {
    id: "uno", key: "uno", name: "Anime UNO", tag: "ARENA CLASH", kanji: "札", min: 2, max: 8, color: "#d9a441", sub: "Every anime a colour. No mercy.", blurb: "Classic: 4 anime, 4 colours. Chaos: up to 8. Stack +2s, special moves.",
    art: ["images/character73.jpg", "images/special/jojo_ultimate.jpg", "images/anime/naruto/na9.jpg"],
    effect: "uno", settingsBox: "unoBox", length: "medium",
    music: "uno",
    hint: (d, c, picked) => c.unoDeckType(d) === "chaos"
        ? "Chaos deck: pick 4 to 8 series (" + picked + "/8). Each one becomes a colour: red, green, yellow, dark blue, then pink, orange, purple, light blue."
        : "Classic deck: pick exactly 4 series (" + picked + "/4). They become red, green, yellow and dark blue.",
    prepare(d, c, keys) {
        const [lo, hi] = c.UNO_DECK_RANGE[c.unoDeckType(d)];
        if (c.amHost() && keys.length >= lo && keys.length <= hi && keys.every(k => c.UNO_DECKS[k]) &&
            !(d.uno?.cards && d.uno.key === c.unoDeckKey(keys))) c.unoPrepDeck(keys);
    },
    check(d, c, keys) {
        const deck = c.unoDeckType(d), [lo, hi] = c.UNO_DECK_RANGE[deck];
        if (keys.length < lo || keys.length > hi) return { ok: false, msg: deck === "chaos" ? "Chaos deck needs 4 to 8 series (" + keys.length + " ticked)." : "Classic deck needs exactly 4 series (" + keys.length + "/4 ticked)." };
        if (!d.uno?.cards || d.uno.key !== c.unoDeckKey(keys)) return { ok: false, wait: true, msg: c.amHost() ? "Forging the deck… " + c.deckPercent() + "%" : "The host is forging the deck…" };
        return { ok: true, msg: this.name + " · " + (deck === "chaos" ? "Chaos" : "Classic") + " deck · " + (c.unoSpType(d) === "reuse" ? "reusable specials · " : "") + arr(d.uno.anime).join(" · ") };
    },
    settings: ["animes", "unoDeck", "unoSp"],
    rules: ["Classic deck: pick exactly 4 anime (red, green, yellow, dark blue). Chaos deck: pick 4 to 8 (adds pink, orange, purple, light blue). Match the colour, or the attribute or action of the top card.", "Skip, Reverse, Wild and Wild +4 work like classic UNO. Draw-2s stack: answer a +2 with a +2 to pass on +4, +6, +8... or take the whole stack.", "Specials: Freeze (next player loses 2 turns), Swap Hands, Ultimate (+5) and Future Sight (see the next player's hand, then play one more card). The host picks whether a played special is gone for good or goes back into the draw pile.", "No UNO call: down to one card, just keep playing. Empty your hand to take the next place; the round goes on until every place is decided."],
    guide: { fmt: "Free for all", steps: ["Match colour or action", "Stack the +2s", "Unleash specials", "Empty your hand"] },
    start: c => c.startUno(),
    show: (d, c) => c.showUno(d),
    players: (d, c) => arr(d.uno?.seats).map(Number),
    over: d => !d.uno || d.uno.phase === "over",
    result(d) {
        const u = d.uno; if (!u || u.phase !== "over") return null;
        const seats = arr(u.seats).map(Number), places = arr(u.places).map(Number), hands = u.hands || {};
        const order = places.length === seats.length ? places
            : seats.slice().sort((a, b) => (a === num(u.winner) ? -1 : b === num(u.winner) ? 1 : arr(hands["p" + a]).length - arr(hands["p" + b]).length));
        return { slots: seats, rows: order.map((p, i) => ({ p, score: arr(hands["p" + p]).length, place: i + 1 })), lowWins: true, round: num(u.round) };
    }
};
