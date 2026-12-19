/* Arcade economy. Keep paid pack prices in sync with store-config.json and wallet rules. */
export const VAULT = {
    currency: "credits",
    startCoins: 100,                     // a brand-new player's balance
    ledgerKeep: 400,                     // newest ledger lines kept per player (audit trail of grants, spends and rolls)
    opsKeepDays: 45                      // how long applied operation ids are remembered (idempotency window)
};

/* ---------- per-mode metadata (A1). The Night Party stage registry (js/party/stages.js) reads it. ----------
   min / max  = players one match of the mode seats.
   teams      = has a team format (Team vs Team, Draft Build sides).
   ffa        = has an everyone-for-themselves format (all players in one match).
   oneVone    = a match is exactly 2 players (Night Party runs it as a single-elimination bracket).
   length     = short | medium | long -> the coin multiplier below and the Night Party time estimate.
   fast       = good as a quick Night Party stage or tiebreaker.
   stage      = false: not a Night Party stage yet (registered later with registerStage). */
export const MODE_META = {
    classic:   { name: "Guess Who",        min: 2, max: 2, teams: false, ffa: false, oneVone: true,  length: "short",  fast: true  },
    headbanz:  { name: "Headbanz",         min: 2, max: 8, teams: false, ffa: true,  oneVone: false, length: "medium", fast: false },
    imposter:  { name: "Imposter",         min: 3, max: 8, teams: false, ffa: true,  oneVone: false, length: "medium", fast: false },
    uno:       { name: "Anime UNO",        min: 2, max: 8, teams: false, ffa: true,  oneVone: false, length: "medium", fast: false },
    draft:     { name: "Anime Draft",      min: 2, max: 8, teams: true,  ffa: true,  oneVone: false, length: "medium", fast: false },
    feud:      { name: "Anime Feud",       min: 2, max: 8, teams: true,  ffa: false, oneVone: false, length: "long",   fast: false },
    likely:    { name: "Most Likely",      min: 2, max: 8, teams: true,  ffa: true,  oneVone: false, length: "medium", fast: true  },
    sketch:    { name: "Anime Sketch",     min: 2, max: 8, teams: false, ffa: true,  oneVone: false, length: "long",   fast: false },
    cardvault: { name: "Anime TCG",     min: 2, max: 8, teams: false, ffa: true,  oneVone: true,  length: "short",  fast: true, stage: false }   // id kept for saved data; duels become a stage later
};

/* ---------- A2. Earning coins ---------- */
export const EARN = {
    place8: [40, 34, 28, 24, 20, 16, 13, 10],   // 8 players: 1st..8th
    top: 40, bottom: 10,                         // fewer players: spread evenly between these
    lengthMult: { short: 0.75, medium: 1, long: 1.5 },
    minRealPlayers: 2,                           // distinct accounts in the match
    // Wallet rules limit payouts to 20 matches per UTC day, 45 seconds apart.
    // Night Party bonus coins: js/party/config.js (NIGHT_PARTY.coins)
};
export const DAILY_LOGIN = [30, 30, 40, 40, 50, 50, 100];     // 7-day streak, then it repeats; a missed day resets it

/* ---------- A3b. The card reader under the Arcade Pass (main menu): pick the pass up, insert it, the Wardrobe opens ----------
   Read by js/cardslot.js. Times in ms. */
export const CARD_SLOT = {
    doubleTapMs: 340,       // two clicks / taps on the pass within this = pick it up
    holdMs: 400,            // or press and hold it this long (touch / pen)
    liftScale: 1.06,        // the card grows a little while held
    maxTiltDeg: 12,         // tilt from movement speed while held
    snapPx: 70,             // the card's bottom edge within this of the slot (and lined up) = the snap zone
    returnMs: 460,          // released away from the slot: glide back and settle
    insertMs: 900,          // align + slide into the slot
    openDelayMs: 140,       // after the card is in and the beep plays, before the Wardrobe opens
    ejectMs: 700,           // the Wardrobe closed: out of the slot and back onto the menu
    visibleShare: 0.16,     // how much of the card still sticks out of the slot
    hintFadeAfter: 3        // the "Double-click the card, or tap here" hint fades after this many uses
};

/* ---------- A5. Packs ---------- */
export const RARITY_ORDER = ["common", "uncommon", "rare", "ultra", "epic", "legendary", "mythic"];
export const PACKS = {
    normal:  { name: "Normal Pack",  cards: 5, price: 150, shards: 100, holo: 0.08, guaranteeRare: false,
        odds: { common: 60, uncommon: 25, rare: 10, ultra: 3.5, epic: 1, legendary: 0.4, mythic: 0.1 },
        pity: { after: 20, atLeast: "ultra" } },
    premium: { name: "Premium Pack", cards: 6, price: 400, shards: 250, holo: 0.12, guaranteeRare: true,
        odds: { common: 35, uncommon: 30, rare: 20, ultra: 9, epic: 4, legendary: 1.6, mythic: 0.4 },
        pity: { after: 30, atLeast: "legendary" } }
};
/* the opening animation (js/vault/opening.js): when each step starts after the tear, how far to drag, how many foil
   flakes, how long the Legendary / Mythic cinematics last. Reduced effects uses the short values. */
export const OPENING = {
    tearAt: 0.82,                                 // share of the pack's width the finger must cross to tear it
    emergeMs: 450, freeMs: 1250, flipsMs: 1950,   // after the tear: cards rise, pack drops away, flipping starts
    emergeMsLite: 80, freeMsLite: 260, flipsMsLite: 420,
    flakes: { normal: 28, premium: 40, reduced: 8 },
    cinematicMs: { legendary: 2300, mythic: 2600, reduced: 800 },
    flipMs: 760, holdMs: 450                      // a flip's length; press-and-hold to inspect
};
export const SHARDS = { common: 5, uncommon: 10, rare: 25, ultra: 60, epic: 120, legendary: 250, mythic: 500, holoMult: 2 };

/* ---------- Card faces: one card shape, one art window per rarity layout, faces never cropped ----------
   Pictures are AniList portraits (almost all 230 x 345, width / height 0.667). A picture may be cropped by at most
   maxCrop (8%) to fill its window ("cover", placed by the face point measured offline: focusX / focusY in
   js/vault/cards.js); if more would be lost it is shown whole ("fit": contained, over a blurred, darkened copy of
   itself). The standard window is a portrait 0.86, so a 0.667 picture is shown whole with thin blurred sides; the Ultra
   Rare window (taller, breaking out of the frame) and the Mythic full-art card fit within 8% and are covered. */
export const CARD_ART = {
    cardRatio: [63, 88],                 // width : height of every card
    artRatio: 0.86,                      // the standard art window's width / height
    maxCrop: 0.08,                       // at most this share of a picture may be cut off to fill a window; more = fit (whole picture)
    targetY: 0.42,                       // cover: where the face centre sits in the window (0 top .. 1 bottom)
    targetYMythic: 0.36,                 // Mythic: the whole card is the art; the face sits above the text panel
    faceMargin: 1.12,                    // cover: the face plus this much room must fit, otherwise fit
    defaultFocus: [0.5, 0.4],            // no face found: horizontally centred, upper part (most pictures are busts)
    defaultFaceH: 0.5,
    retries: [700, 2200],                // a picture that fails to load is retried after these delays (ms)
    preloadMax: 240                      // decoded pictures kept in memory (pack opening, decks)
};

/* ---------- A7. Decks ---------- */
export const DECK = { size: 20, maxCopies: 1, maxActions: 6, actionCopies: 2, starterCount: 20, maxDecks: 6, veteranWins: 10 };     // 20 cards, 1 copy per character, up to 6 Action cards (2 of each), 6 deck slots
export const TRADE = { maxCards: 5, maxOpen: 3, undoSec: 10 };     // undoSec: after an offer is accepted, either side can undo for this long      // cards per side of one offer, open offers per player

/* ---------- B. ANIME TCG card duels (challenges from the Vault's Duel tab) ---------- */
export const DUEL = {
    duel: { life: 20, hand: 4, draw: 1 },
    ffa:  { life: 25, hand: 4, draw: 1, min: 3, max: 8 },
    pickSeconds: 30,                              // auto-pick when it runs out
    reconnectGrace: 20,                           // seconds a disconnected player is waited for before auto-picks
    length: "short",                              // for the coin multiplier (a duel takes 2-4 minutes)
    challenge: { expireSeconds: 60, keepOverMinutes: 10 },   // an unanswered challenge expires; finished duels are cleared after this
    statTotal: { common: [11, 12], uncommon: [11, 12], rare: [11, 12], ultra: [11, 12], epic: [11, 12], legendary: [11, 12], mythic: [12, 13] },  // ATK + DEF per rarity (stored small, shown x100; nearly flat on purpose)
    /* the turn-based duel (js/duel/engine.js) */
    rules: {
        life: 8000, lifeFfa: 6000,                // starting life (1v1 / free-for-all)
        hand: 5, draw: 1, deckSize: 20,           // opening hand, draw per turn (the first player skips it on turn 1)
        zones: 3, actionZones: 3,                 // Character Zones and Action Zones per player
        tribute: { legendary: 1, mythic: 1 },     // characters to sacrifice to Normal Summon one of these rarities
        statScale: 100,                           // stored ATK / DEF are multiplied by this
        turnSec: 90,                              // a turn ends when this runs out (no forced attacks)
        responseSec: 6,                           // the other player's window to activate ONE Counter
        reconnectGrace: 20,                       // seconds a disconnected player's turn waits before it is ended for them
        stalemate: { round: 8, loss: 400, grow: 400 },      // the Final Clash: at the end of this round and each one after, everyone loses
        stalemateFfa: { round: 5, loss: 400, grow: 400 },   //   loss + grow x (rounds since) life (FFA uses its own). Tuned with tools/duel-sim.mjs
        maxLog: 160, maxEvents: 80                // kept in the duel state
    },
    /* quick emotes in a duel: shown on the sender's plate for showSec; one every cooldownSec per player */
    emotes: { list: [["nice", "Nice!"], ["wow", "Wow!"], ["oops", "Oops"], ["gg", "GG"], ["think", "Hmm…"], ["angry", "Grr!"]], cooldownSec: 4, showSec: 2.6 },
    /* the duel table (js/duel/table.js): presentation only. Piles: px of visible thickness per card (up to pileMax
       cards), the top card's small random turn (deg), how many Graveyard cards show face-up and how far they scatter.
       Ambient: dust motes (desktop / phone, hard cap), the camera's lean (px per layer at full lean), how fast it
       follows (ease), the idle drift (cycles per second) and the tilt that counts as a full lean (deg); fps cap. */
    table: {
        pileStep: .7, pileMax: 20, deckRotDeg: 2.5, gyShow: 3, gyRotDeg: 9, gyOffset: 3,
        motes: 26, motesPhone: 12, maxMotes: 40, fps: 30,
        parallax: { table: 4, light: 12, mat: 3, dust: 18 }, ease: 3.5, idleDrift: .04, tiltDeg: 28
    },
    /* practice bots: chance to pick a weaker move, how often they attack into a risk, Counter use */
    bots: { easy: { blunder: .35, risk: .2, counters: .4 }, normal: { blunder: .12, risk: .45, counters: .8 }, hard: { blunder: 0, risk: .7, counters: 1 } }
};
