import { num } from "../scoring.js";

let engine;

export default {
    async load() { engine = await import("./draft.js?v=9"); },
    id: "draft", key: "dr", name: "Anime Draft", tag: "TEAM BUILDER", kanji: "選", min: 2, max: 8, color: "#fbf6ee", sub: "Six roles. One dream team.", blurb: "Draft or bid for random characters and fill six roles. Build: the roles clash one by one. Auction: role scores + rarity.",
    art: ["images/character36.jpg", "images/anime/jjk/jk19.jpg", "images/anime/aot/aot1.jpg"],
    effect: "gw", settingsBox: "draftBox", length: "medium",
    music: "hb",
    hint: d => d ? engine.draftHint(d) : "",
    settings: ["animes", "draftType", "draftFmt", "draftRoles"],
    rules: ["Tick the series for the character pool. One series uses its own six roles (Haki, Domain Expansion, Nen...); two or more use the six Mixed roles. The Classic roles switch (Captain, Vice Captain, Tank, Duelist, Healer, Support) replaces either.", "Build: two sides, 1v1 up to 4v4, named after their players. Both sides pick at the same time: you see your pull and your opponent's (name, series, rarity; stats sealed) and put yours in a free role before the pick timer runs out (then it goes to your first free role, top to bottom). One reroll per side. Their roles only show as locked.", "The clash: both teams are revealed, then the roles fight one by one, top to bottom. The higher stat in that role wins it (equal = draw). Most roles wins; tied on roles, the higher stat total wins; tied again, it's a draw (rematch).", "Auction: everyone starts with $25. A random character is revealed; in turn, bid at least $1 more than the last bid or pass. The last bidder standing wins it and puts it in a free role.", "Auction score = the six role scores + a rarity bonus per character (Common +0, Rare +2, Epic +4, Legendary +6, Mythical +8). The results show every number."],
    guide: { fmt: "Build or Auction", steps: ["Pick the pool", "Build: pick at the same time", "Build: roles clash one by one", "Auction: outbid them"] },
    watchLive: true,
    init: c => engine.initDraft(c),
    loadCharacters: () => engine.draftLoad(),
    start: () => engine.draftStart(),
    show: d => engine.showDraft(d),
    players: d => engine.draftSeats(d),
    over: d => engine.draftOver(d),
    check: d => engine.draftReq(d),
    lobby: (d, locked) => engine.draftLobby(d, locked),
    reset: () => engine.draftReset(),
    prefs: p => engine.draftPrefs(p),
    savePrefs: d => engine.draftPrefsOf(d),
    hostTick: d => engine.draftDuties(d),
    result(d, x) {
        const s = d.draft; if (!s || s.phase !== "over" || (!engine && !x?.draftStandings)) return null;
        const st = x?.draftStandings ? x.draftStandings(s) : engine.standings(s, engine.draftDb()); if (!st || !st.length) return null;
        const rows = [], teams = s.type === "build" ? [] : null;
        st.forEach(t => {
            if (teams) teams.push({ id: t.key, name: t.key === "L" ? "Left side" : "Right side", slots: t.players.slice(), place: t.place, score: t.total });
            t.players.forEach(p => rows.push({ p, score: t.total, place: t.place }));
        });
        return { slots: rows.map(r => r.p), rows, teams };
    }
};
