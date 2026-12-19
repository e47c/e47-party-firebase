import { feudLike } from "../scoring.js";

let engine;

export default {
    async load() { engine = await import("./feud.js?v=9"); },
    id: "feud", key: "fd", name: "Anime Feud", tag: "GAME SHOW", kanji: "闘", min: 2, max: 8, seats: "Team vs Team", short: "Teams", color: "#4aa8ff", sub: "Top answers. Three strikes. Steal it.", blurb: "Buzz in, play or pass, uncover the hidden board of top answers. Team vs Team.",
    art: ["images/anime/demonslayer/ds17.jpg", "images/anime/jjk/jk22.jpg", "images/anime/dragonball/db4.jpg"],
    effect: "gw", settingsBox: "feudBox", length: "long",
    music: "show",
    hint: d => d ? engine.feudHint(d) : "",
    settings: ["animes", "feudRounds", "feudTimer"],
    rules: ["Two teams (Team Crimson and Team Gold) and a hidden board of 5 to 8 ranked answers. Every round opens with a face-off: one player per team at the buzzers (they rotate), first to buzz answers.", "Top answer = control. Otherwise the other face-off player answers, and the higher answer wins control. The team in control chooses PLAY (answer the rest of the board) or PASS (the other team must play it).", "The playing team answers in turn; a wrong answer or running out of time is a strike. Three strikes and the other team gets ONE answer to steal the whole pot. Clearing the board banks it.", "One series ticked = questions about that series; two or more = an Anime Mix answered only from the ticked series. A tie after the last round plays one sudden-death question. Boards are Anime Arcade curated answers, not real survey results."],
    guide: { fmt: "Team vs Team", steps: ["Face-off at the buzzer", "Play or pass", "Three strikes, then steal", "Single anime or a Mix"] },
    watchLive: true,
    init: c => engine.initFeud(c),
    start: () => engine.feudStart(),
    show: d => engine.showFeud(d),
    players: d => engine.feudSeats(d),
    over: d => engine.feudOver(d),
    check: d => engine.feudReq(d),
    lobby: (d, locked) => engine.feudLobby(d, locked),
    reset: () => engine.feudReset(),
    prefs: p => engine.feudPrefs(p),
    savePrefs: d => engine.feudPrefsOf(d),
    hostTick: d => engine.feudDuties(d),
    result(d) { return feudLike(d.feud); }
};
