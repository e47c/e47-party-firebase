/* ---------- A2. Earning coins ---------- */
export const EARN = {
    place8: [40, 34, 28, 24, 20, 16, 13, 10],   // 8 players: 1st..8th
    top: 40, bottom: 10,                         // fewer players: spread evenly between these
    lengthMult: { short: 0.75, medium: 1, long: 1.5 },
    minRealPlayers: 2,                           // distinct accounts in the match
    // Wallet rules limit payouts to 20 matches per UTC day, 45 seconds apart.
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
