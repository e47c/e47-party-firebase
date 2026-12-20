# Anime Draft 2 · PC review

[Open the local game](http://127.0.0.1:15027/) · [Frame gallery](http://127.0.0.1:15027/js/modes/draft/preview.html) · [Rarity and review report](REPORT.md)

## Start the review copy

The local launcher uses Node.js, the existing Firebase CLI and the Auth and Realtime Database emulators. Tested with Node 24, Firebase CLI 16, Java 25 and Database emulator 4.11.2. No new package dependency. Use the installed, approved tools. The browser still needs internet access for the game's Firebase web SDK, fonts and existing externally hosted portrait references.

With Java configured and DRAFT_FIREBASE_CLI set to the absolute path of your installed firebase-tools/lib/bin/firebase.js, run this from the repository root.

```sh
node js/modes/draft/local.mjs
```

The launcher creates a disposable sibling folder for emulator settings and logs. It starts the demo-arcade project on loopback only, seeds the rules and existing Store configuration and serves the game on port 15027. Wait for the URL. A new session starts with fresh local rooms and wallets. Stop the process with Ctrl+C.

1. Host a party in one Chrome profile and join its code in a separate profile or Incognito window. Each seat needs a distinct browser storage context. Extra Incognito windows share the same identity.
2. Choose Anime Draft 2. Set the pool, format and Classic switch. For eight bidders, choose at least 48 characters.
3. In Build or after a sale, click a role, drag your card, or press 1–6. R rerolls in Build. Space or clicking the reveal skips it. Settings control Draft sound, quick reveals and reduced effects. The main game sound controls still apply.
4. In Auction enter a whole dollar amount, then click Bid or press Enter. Last Call is a reminder. It never forces a connected player to pass. Choose a bidder to inspect their lineup. Select each results tab to see the complete score breakdown.

## Authority and limits

The local referee keeps the deck, moves and standings in memory. It binds a browser session to an emulator identity, validates seats and turn information, and serializes commands per room. Firebase distributes a short public match summary. Only the referee writes Draft snapshots and Draft results. The client requests its own masked view. A refresh can reconnect to a running referee. A server restart discards active matches.

This is a private test environment. Never expose these ports to other computers. The emulator is a developer tool with administrative access on loopback. A user who controls the machine can also control its emulators. Static client data and visible pulls can be inspected. Hidden lineup IDs are withheld until the clash. All gameplay decisions are computed in the referee. For production, replace the emulator adapter with verified identity, private service authorization, durable match storage and coordinated deployment of the client, referee and rules. Do not deploy this branch as a static site or publish its rules independently.

The existing shared wallet can reject a second reward inside 45 seconds. That does not change match scores. Shared reward policy is unchanged.

## Verification

From the repository root, run these tests. The last command needs the local emulators.

```sh
node js/modes/draft/rate.mjs --check
node js/modes/draft/pool-test.mjs
node tools/draft-check.mjs
node tools/draft-test.mjs
node tools/modes-test.mjs
node js/modes/draft/referee-test.mjs
node js/modes/draft/rules-test.mjs
```

Run rate.mjs without --check only when intentionally regenerating the published rating files. Frozen scores are independent of the weekly popularity refresh. The shared roster keeps its 831 entries and original role values. Only Draft uses the expanded 1,000-card pool. See [the rating report](REPORT.md) and [expansion references](SOURCES.md) for sources, scope and review flags. The local card gallery uses supplied portraits. The ten short Opus cues were synthesized for Draft 2.
