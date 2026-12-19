import { feudLike } from "../scoring.js";

let engine;

export default {
    async load() { engine = await import("./likely.js?v=4"); },
    id: "likely", key: "ml", name: "Most Likely", tag: "HOT TAKES", kanji: "論", min: 2, max: 8, seats: "teams or FFA", short: "Teams / FFA", color: "#ff6a2a", sub: "Two picks. One argument.", blurb: "Two close characters, one question: who is MORE likely? Team vs Team or Free For All.",
    tileArt: [0, 2],
    art: ["images/anime/dragonball/db10.jpg", "images/anime/aot/aot6.jpg", "images/anime/dragonball/db12.jpg"],
    effect: "uno", settingsBox: "likelyBox", length: "medium",
    music: "clash",
    hint: d => d ? engine.likelyHint(d) : "",
    settings: ["animes", "likelyPlay", "likelyRounds", "likelyTimer"],
    rules: ["Each duel shows two characters who are close on the question (who is smarter, lazier, more loyal...). Pick the one who is MORE likely.", "Team vs Team: both teams vote at the same moment; a team's pick is its majority (a split team goes with whoever voted first). Free For All: every player votes alone and keeps their own score.", "Everyone who picks the more likely character scores: 30 for a photo finish, 20 for a close call, 10 otherwise. Votes stay hidden until the reveal.", "One series ticked = that series' characters; two or more = an Anime Mix. A tie at the top after the last duel goes to up to three sudden-death duels. The right answer is our editors' pick (Anime Arcade curated rankings), not a survey result."],
    guide: { fmt: "Teams or Free For All", steps: ["Two close picks", "Vote at the same time", "Closer call, bigger score", "Single anime or a Mix"] },
    watchLive: true,
    init: c => engine.initLikely(c),
    start: () => engine.likelyStart(),
    show: d => engine.showLikely(d),
    players: d => engine.likelySeats(d),
    over: d => engine.likelyOver(d),
    check: d => engine.likelyReq(d),
    lobby: (d, locked) => engine.likelyLobby(d, locked),
    reset: () => engine.likelyReset(),
    prefs: p => engine.likelyPrefs(p),
    savePrefs: d => engine.likelyPrefsOf(d),
    hostTick: d => engine.likelyDuties(d),
    result(d) { return feudLike(d.likely); }
};
