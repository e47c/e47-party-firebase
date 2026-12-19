import { resultOf, resultToDb, resultFromDb, RESULT_MODES } from "../js/modes/result.js";
import { placeRows } from "../js/modes/scoring.js";
import { MODES as MODE_META, slots } from "../js/modes/registry.js";
import { EARN, DAILY_LOGIN } from "../js/shop/config.js";
import { posValue, placeValues, gameValid, gameCoins, applyGame, claimDaily, loginState, ensureMissions, missionEvent, dayKey, dayBefore, gameCoinsOn } from "../js/shop/economy.js";
import { SKIN_ITEMS, SKIN_TIERS, itemById, buySkin, equip, publicLook } from "../js/shop/shop.js";
const account = () => ({ coins: 100, inv: {}, equip: {}, ledger: [], daily: {}, missions: {} });

let ok = 0, bad = 0;
const t = (c, m) => { if (c) ok++; else { bad++; console.log("  ✘", m); } };
const sect = s => console.log("• " + s);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const players = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ["player" + (i + 1), { uid: "u" + (i + 1), name: "P" + (i + 1) }]));
const room = (gameType, n, extra) => Object.assign({ status: "playing", gameType, matchId: 1000000, animes: ["onepiece", "naruto"] }, players(n), extra);
const places = r => r.placements.map(p => p.slot + ":" + p.place).join(" ");
const NOW = 1000000 + 300000;     // 5 minutes after the start

sect("config");
t(RESULT_MODES.every(m => MODE_META[m]), "every mode with a result has metadata");
t(Object.values(MODE_META).every(m => m.min >= 2 && m.max >= m.min && m.max <= 8 && ["short", "medium", "long"].includes(m.length) && m.guide.fmt && m.rules.length && m.settings.includes("animes")), "each active mode has player bounds, a format, rules, rewards and settings");
t(EARN.place8.length === 8 && EARN.place8[0] === 40 && EARN.place8[7] === 10, "8-player coin table");
t(eq(DAILY_LOGIN, [30, 30, 40, 40, 50, 50, 100]), "login streak");

sect("not over -> no result");
t(resultOf(room("classic", 2, { status: "selecting", gw: { seats: [1, 2] } })) === null, "Guess Who picking");
t(resultOf(room("headbanz", 3, { hb: { phase: "round", players: [1, 2, 3] } })) === null, "Headbanz between rounds");
t(resultOf({ status: "waiting", gameType: "uno" }) === null, "lobby");
t(resultOf(room("draft", 2, { draft: { phase: "over", type: "build" } })) === null, "Draft without the rating database (host builds it)");

sect("Guess Who");
let r = resultOf(room("classic", 4, { status: "finished", winner: 3, finishedAt: 1000000 + 95000, gw: { seats: [3, 1] } }), null, NOW);
t(r && r.mode === "classic" && places(r) === "3:1 1:2", "winner 1st, other duelist 2nd: " + (r && places(r)));
t(r.players.length === 2 && r.players.every(p => p.uid), "only the two duelists are players (spectators aren't)");
t(r.duration === 95 && r.key === "classic:1000000", "duration from matchId to finishedAt, key per match");
t(eq(r.settings.animes, ["onepiece", "naruto"]), "settings copied");

sect("Headbanz");
r = resultOf(room("headbanz", 4, { hb: { phase: "match", players: [1, 2, 3, 4], scores: { p1: 9, p2: 12, p3: 9, p4: 3 }, firsts: { p1: 1, p2: 2, p3: 1, p4: 0 } } }), null, NOW);
t(places(r) === "2:1 1:2 3:2 4:4", "tie shares 2nd, next is 4th: " + places(r));
t(r.scores[2] === 12 && r.duration === 300, "scores and duration");
r = resultOf(room("headbanz", 3, { hb: { phase: "match", players: [1, 2, 3], scores: { p1: 5, p2: 5, p3: 1 }, firsts: { p1: 1, p2: 0, p3: 0 } } }), null, NOW);
t(places(r) === "1:1 2:2 3:3", "firsts break a score tie (as the mode's own standings do)");

sect("Imposter");
r = resultOf(room("imposter", 5, { im: { phase: "match", players: [1, 2, 3, 4, 5], scores: { p1: 4, p2: 6, p3: 6, p4: 2, p5: 4 }, impWins: { p1: 1, p2: 1, p3: 1, p4: 0, p5: 1 } } }), null, NOW);
t(places(r) === "2:1 3:1 1:3 5:3 4:5", "shared 1st and 3rd: " + places(r));

sect("Anime UNO");
r = resultOf(room("uno", 4, { matchId: 2000000, uno: { phase: "over", round: 3, seats: [1, 2, 3, 4], places: [3, 1, 4, 2], winner: 3, hands: { p1: [], p2: [5, 6], p3: [], p4: [] } } }), null, NOW);
t(places(r) === "3:1 1:2 4:3 2:4", "finishing order: " + places(r));
t(r.key === "uno:2000000:r3" && r.lowWins, "key per round");

sect("Anime Draft");
const drBuild = s => [{ key: "R", players: [2, 4], total: 140, place: 1 }, { key: "L", players: [1, 3], total: 120, place: 2 }];
r = resultOf(room("draft", 4, { draft: { phase: "over", type: "build" } }), { draftStandings: drBuild }, NOW);
t(places(r) === "2:1 4:1 1:2 3:2" && r.teams.length === 2 && r.teams[0].place === 1 && eq(r.teams[0].slots, [2, 4]), "build: two teams, members share the team's place");
const drAuc = s => [{ key: "p2", players: [2], total: 90, place: 1 }, { key: "p1", players: [1], total: 80, place: 2 }, { key: "p3", players: [3], total: 80, place: 2 }];
r = resultOf(room("draft", 3, { draft: { phase: "over", type: "auction" } }), { draftStandings: drAuc }, NOW);
t(places(r) === "2:1 1:2 3:2" && !r.teams, "auction: free-for-all, shared places from the mode's standings");

sect("Anime Feud / Most Likely");
r = resultOf(room("feud", 5, { feud: { phase: "over", teams: { A: [1, 3, 5], B: [2, 4] }, score: { A: 210, B: 260 } } }), null, NOW);
t(places(r) === "2:1 4:1 1:2 3:2 5:2" && r.teams[0].name === "Team Gold", "Feud: winning team 1st: " + places(r));
r = resultOf(room("likely", 4, { likely: { phase: "over", teams: { A: [1, 2], B: [3, 4] }, score: { A: 50, B: 50 } } }), null, NOW);
t(places(r) === "1:1 2:1 3:1 4:1", "Most Likely teams: a draw is everyone 1st");
r = resultOf(room("likely", 4, { likely: { phase: "over", ffa: 1, players: [1, 2, 3, 4], teams: { A: [], B: [] }, score: { p1: 30, p2: 50, p3: 30, p4: 0 } } }), null, NOW);
t(places(r) === "2:1 1:2 3:2 4:4" && !r.teams, "Most Likely free-for-all");

sect("Anime Sketch");
r = resultOf(room("sketch", 3, { sketch: { phase: "over", players: [1, 2, 3], score: { p1: 300, p2: 450, p3: 300 } } }), null, NOW);
t(places(r) === "2:1 1:2 3:2", "classic and contest share the score table");

sect("Firebase round trip");
r = resultOf(room("feud", 4, { feud: { phase: "over", teams: { A: [1, 2], B: [3, 4] }, score: { A: 3, B: 1 } } }), null, NOW);
const fbLike = JSON.parse(JSON.stringify(resultToDb(r)));
t(Object.keys(fbLike.scores).every(k => /^p\d$/.test(k)), "scores stored with p-keys (RTDB would turn 1,2,3 keys into an array)");
t(eq(resultFromDb(fbLike), r), "what the host stores is exactly what clients read back");
const asObj = o => Array.isArray(o) ? Object.fromEntries(o.map((v, i) => [i, asObj(v)])) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, asObj(v)])) : o;
t(eq(resultFromDb(asObj(fbLike)), r), "also when arrays come back as objects");
t(placeRows([{ s: 5 }, { s: 5 }, { s: 5 }], (a, b) => a.s === b.s).every(x => x.place === 1), "a three-way tie is three firsts");

sect("coins per placement (A2)");
const P = (...pl) => pl.map((place, i) => ({ slot: i + 1, place }));
t(eq([1, 2, 3, 4, 5, 6, 7, 8].map(p => posValue(p, 8)), [40, 34, 28, 24, 20, 16, 13, 10]), "8 players: the table");
t(eq([1, 2, 3, 4].map(p => posValue(p, 4)), [40, 30, 20, 10]) && eq([1, 2].map(p => posValue(p, 2)), [40, 10]), "fewer players: an even spread 40 -> 10");
t(eq(placeValues(P(1, 2, 2, 4)), { 1: 40, 2: 25, 3: 25, 4: 10 }), "a tie shares the average of the places it covers");
t(eq(placeValues(P(1, 1, 1, 2, 2)), { 1: 32.5, 2: 32.5, 3: 32.5, 4: 13.75, 5: 13.75 }), "teams: 3 winners cover 1st-3rd, 2 losers 4th-5th");
const tt = placeValues(P(1, 1, 1, 1, 2, 2, 2, 2)); t(tt[1] === 31.5 && tt[5] === 14.75, "4v4: winners avg(40,34,28,24) = 31.5, losers avg(20,16,13,10) = 14.75");
t(eq(placeValues(P(1, 1)), { 1: 25, 2: 25 }), "a 1v1 draw: 25 each");
const res = (mode, pl, o = {}) => Object.assign({ key: mode + ":1", mode, players: pl.map((_, i) => ({ slot: i + 1, uid: "u" + (i + 1), name: "P" })), placements: P(...pl), duration: 600 }, o);
t(gameCoins(res("classic", [1, 2]), 1) === 30 && gameCoins(res("classic", [1, 2]), 2) === 8, "short game x0.75 (Guess Who win 30, loss 8)");
t(gameCoins(res("feud", [1, 2]), 1) === 60 && gameCoins(res("uno", [1, 2, 3]), 2) === 25, "long x1.5 (Feud win 60), medium x1");
t(!gameValid(res("uno", [1, 2], { players: [{ slot: 1, uid: "same" }, { slot: 2, uid: "same" }] })).ok, "one account twice is not 2 real players");
t(!gameValid(res("uno", [1, 2], { players: [{ slot: 1, uid: "u1" }, { slot: 2, uid: "" }] })).ok, "an unknown account doesn't count");
t(gameValid(res("uno", [1, 2], { duration: 1 })).ok && gameValid(res("uno", [1, 2], { duration: 0 })).ok && !("minSeconds" in EARN), "no minimum length: a finished game pays however short (the config value is gone)");

sect("paying a game");
const T0 = new Date(2026, 10, 6, 12).getTime();
let w = account(T0);
let g = applyGame(w, res("uno", [2, 1, 3, 4]), 2, T0);
const mc = ms => ms.reduce((s, m) => s + m.coins, 0);
t(g.coins === 40 && w.coins === 140 + mc(g.missions) && g.place === 1, "1st of 4 in UNO: +40 (+ any mission it finished)");
t(w.missions.day === dayKey(T0) && w.missions.list.length === 3 && w.missions.list.every(m => m.prog === 1), "all match missions advance");
const cBefore = w.coins; g = applyGame(w, res("uno", [1, 2], { duration: 20 }), 2, T0);
t(g.coins === 10 && !g.why && w.coins === cBefore + 10 + g.missions.reduce((s2, m) => s2 + m.coins, 0), "a 20-second game pays in full (2nd of 2: +10)");
t(applyGame(account(T0), res("uno", [1, 2], { players: [{ slot: 1, uid: "u1" }, { slot: 2, uid: "u1" }] }), 1, T0).coins === 0, "still: one real account playing alone pays nothing");
w = account(T0); w.earn = { day: dayKey(T0), games: 590 };          // a save from before the cap was removed
g = applyGame(w, res("feud", [1, 2]), 1, T0);
t(g.coins === 60 && g.raw === 60 && !g.why && !("earn" in w), "an old save's cap counter is ignored and dropped, the game pays in full");
w = account(T0); const toLedger = x => w.ledger.push(Object.assign({ t: T0 }, x)); for (let i = 0; i < 40; i++) applyGame(w, res("feud", [1, 2], { key: "k" + i }), 1, T0, toLedger);
const fromGames = gameCoinsOn(w.ledger, dayKey(T0));
t(fromGames === 40 * 60 && !("earn" in account(T0)), "raw placement totals before wallet limits (" + fromGames + " coins from games)");
t(gameCoinsOn(w.ledger, dayKey(T0 + 86400000)) === 0, "coins from games today is a plain stat read from the ledger");
sect("missions");
w = account(T0); ensureMissions(w, T0);
t(!missionEvent(w, { pack: 1 }).length, "local events cannot grant credits");
const awards = Array.from({length: 9}, () => mc(missionEvent(w, { play: 1 })));
t(eq(awards,[0,10,0,20,0,0,0,40,0]), "daily match milestones pay once");
ensureMissions(w, T0 + 86400000);
t(w.missions.list.every(m => m.prog === 0), "UTC day resets progress");
sect("daily login streak");
w = account(T0); const days = Array.from({ length: 9 }, (_, i) => T0 + i * 86400000);
const got = days.map(d => claimDaily(w, d).coins);
t(eq(got, [30, 30, 40, 40, 50, 50, 100, 30, 30]), "30, 30, 40, 40, 50, 50, 100, then it repeats: " + got.join(","));
t(claimDaily(w, days[8] + 3600000).error && w.daily.streak === 9, "once per day");
t(loginState(w, days[8] + 2 * 86400000).lost && claimDaily(w, days[8] + 2 * 86400000).coins === 30 && w.daily.streak === 1, "a missed day resets the streak to day 1");
t(dayBefore("2026-03-01") === "2026-02-28" && dayBefore("2026-01-01") === "2025-12-31", "calendar days (month and year changes)");
const DST = Date.UTC(2026, 2, 29, 0, 30); t(dayBefore(dayKey(DST)) === "2026-03-28", "daylight-saving change");
sect("individual frames and backgrounds");
t(SKIN_TIERS.length === 8 && SKIN_ITEMS.length === 16 && SKIN_ITEMS.every((it, i) => !i || it.price > SKIN_ITEMS[i-1].price), "eight themes with escalating individual prices");
w = account(T0);
t(buySkin(w,"sf_gold").error && buySkin(w,"sf_fxflame").error && w.coins === 100, "retired items and unaffordable purchases fail");
t(equip(w,"bg","bg_fxbronze").error, "cannot equip an unowned background");
t(!buySkin(w,"sf_fxbronze").error && buySkin(w,"sf_fxbronze").error && w.coins === 60, "frame only purchased once");
t(!buySkin(w,"bg_fxbronze").error && w.coins === 0, "background has its own price");
t(equip(w,"bg","sf_fxbronze").error && !equip(w,"sf","sf_fxbronze").error && !equip(w,"bg","bg_fxbronze").error, "slots enforce item kind");
t(publicLook(w).sf === "fxbronze" && publicLook(w).bg === "fxbronze", "both cosmetics are public");
t(!equip(w,"sf","").error && !publicLook(w).sf && publicLook(w).bg === "fxbronze", "can remove either independently");

t(slots.filter(m => !m).length === 2 && RESULT_MODES.length === 8, "unassigned slots are excluded");
t(resultFromDb({ key: "unknown:1", mode: "unknown" }) === null, "ignore results for unregistered games");
t(!gameValid(res("unknown", [1, 2])).ok && !gameCoins(res("unknown", [1, 2]), 1), "unregistered games cannot pay credits");
t(!MODE_META.__proto__ && !MODE_META.constructor, "prototype names cannot select modes");
t(resultOf(room("unknown", 2)) === null, "unknown modes cannot report results");
console.log(`\n${ok} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
