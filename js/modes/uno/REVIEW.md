# Anime UNO · PC review

Run `node js/modes/uno/server.mjs` with Node 22+ and open [the table](http://127.0.0.1:15147/), [cards](http://127.0.0.1:15147/cards.html) or [cinematics](http://127.0.0.1:15147/gallery.html). A practice match fills the other seats with local opponents. Private review rooms let separate browser tabs join with a code. Keep the referee bound to loopback. Rooms and seat grants are temporary.

## Rules read from the shipped Pages build

Two to eight seats, seven cards each. First seat leads in ascending order. The opening discard is an attribute. Assign one color per series in selection order, four in Classic and four through eight in Chaos. Each series contributes 31 cards. Match the active color, equal attribute or the same ordinary action. No action deadline or last-card call exists.

- Skip bypasses the next player. Reverse flips direction and in a duel keeps the turn unless the player finished.
- Draw Two starts or increases a penalty. Only another +2 may answer. Taking the full amount forfeits that turn.
- Wild chooses any series. Wild +4 requires no non-wild of the current color and forces the next player to draw four and miss a turn.
- Freeze costs the next player two turns, counting the immediate skip. Swap Hands trades the remainder of your hand with a chosen live opponent unless you finished. Ultimate makes the next player draw five and lose their turn. Future Sight exposes the next hand for an extra play or pass. No draw on that bonus.
- The four illustrated specials cannot follow the identical special, even on color. They are spent unless the host chose reuse on reshuffle. Keep the top discard when recycling.
- Drawing voluntarily is legal. Only a playable new draw may be played or passed. Otherwise advance immediately. First empty hand wins. Rank finishers in order, then the final player. Away can be skipped and takes a pending penalty. Explicit departures are skipped and settle at the end by fewest remaining cards. Rejoining restores the same hand.

## Art direction

1. An angled manga page with separate combat panels would frame the faces clearly but divide the playing surface.
2. A neon broadcast arena with horizontal tickers would emphasize timing, but it suggests a deadline and dilutes the red and gold.
3. Selected a lacquer table with radial gold engravings. The cards carry the color, the central seal anchors motion and the public board frames the private hand. Cream condensed type on ink, clipped ribbons and tiny foil details recall the shipped cards. Resolve input to the server, strike the central seal on confirmation, then hand the focus to the new player. Reversible animations and sound only observe accepted events.

No production routing changes are included in this review. Local practice opponents use the same commands as human seats. All art references are from the supplied library or its existing pack records.

## Review controls

Use the series and character selectors in Cinematics to see all 108 action cards. Each of the nine effects has a separate timeline. The 36 illustrated cards have additional character-specific ink plates. Replay restarts with synchronized sound. Space toggles playback in the gallery, arrows step in either direction and the slider scrubs. The quarter-speed switch also slows the audio. At the table, a click or Space skips the scene.

- Grab a card, flick toward the discard or drop it there. Click or press Enter on a focused card for the same play. Drop within the hand to reorder.
- Tab into the hand and use left or right. Shift with an arrow reorders. S alternates sorting by series and stat.
- Drag the draw pile into your hand, click it or press D. P passes when offered. Right-click or hold Alt to inspect. Escape closes inspection. R opens reactions.
- Set volume, mute and reduced effects in Settings. System reduced motion also enables the short, unanimated card presentation. The normal animations include brief flashes.
- For a multiplayer review, host a table and enter the displayed code in fresh tabs on this PC. Reload in the same tab to resume. Profile and account services are intentionally disconnected. Seats use temporary names and emblems. The local process owns all rooms and clears inactive ones after one hour.

## Boundaries and tests

The review runs directly in Node 24 with built-in modules. There are no installation steps. The referee owns the order of the draw pile, private hands, legality, penalties, places and rematch wins. It checks the seat grant, round and move before accepting a turn command. Only the requesting player receives their hand and a qualified Future Sight peek. The browser can change its own picture of the game but cannot supply results to this referee. A production release still needs a trusted host, identity binding and connection to the shared lobby. GitHub Pages alone cannot run the Node process.

The sequencer samples Web Animations and two Canvas 2D layers from one clock. Reused vector paths and seeded particles allow frame seeking. The table stops compositing behind opaque scenes. The animation has no turn callbacks. Compressed Opus cues accompany the cards. The adaptive music uses the game's live Web Audio approach. 126 distinct images use the supplied pack's external AniList image references. Unavailable images show initials. The supplied roster has no matching portrait for Cooler.

Run these from this directory.

- `node rules-test.mjs` checks all 279 card identities and compares legal moves and outcomes against the existing game. It excludes direct comparison of randomized reshuffles. The 4,000-step test limit only bounds the simulation. The game has no such limit.
- `node match-test.mjs` exercises seat privacy, stale commands, invalid choices, stacks, Future Sight and departures.
- Browser checks covered private seats at 2, 4 and 8 players, both skip inputs, a mid-scene departure at each size, rematches, and away recovery. Full rounds used one rendered Chrome tab and separate scripted clients on loopback. A two-tab check also tested the join form, hand restoration, reordering, drawing, keyboard play, inspection and reduced motion.
- In a local headless Chrome sample at 2560 × 1440 with eight seats, the nine effects averaged 62–98 animation frames per second at normal speed and 97–122 at 0.65× playback in separate runs. Individual frames exceeded 16.7 ms, especially on Skip and Wild +4. This measures callback timing on one machine. It does not guarantee 60 fps on all hardware.
