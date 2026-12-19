# Shop and TCG credits

The sequel uses its own Firebase Realtime Database. An anonymous Firebase UID owns one wallet. The shop and paid TCG packs spend its credits. Cards, decks, earned sleeves, shards, pack tokens and the activity log remain browser data. Clearing site data or switching browser profiles can lose access to the anonymous identity.

On first use the browser preserves the former balance and history in `aap_vault_v1_archive`. It imports no balance or shop unlocks. A new wallet starts with 100 credits. If storage is full the old record stays in place and the session runs from memory.

## Rules

- Only the owner can read or transact on `wallets/$uid`. Deletion is denied. All initial ownership flags must be false. Each subsequent transaction needs a changed receipt.
- A purchase changes exactly one false ownership flag to true and deducts the price in the protected `storeConfig/items` table. A paid pack uses `storeConfig/packs`. Equipping checks slot and ownership, leaves the balance unchanged and cannot grant inventory. Seats also check ownership when a cosmetic changes.
- Daily rewards use UTC days, server time and the existing seven-day schedule. Match milestones add 10, 20 and 40 credits at 2, 4 and 8 credited matches per UTC day. Training grants a local Normal Pack.
- For game rewards, both accounts must independently confirm their seats outside the host's room. Each account has one active reward seat, renewed on connection. A seat confirmation expires after 12 hours. The claimant must appear in a recent room result with the other player and a newer match start than their last paid game.
- Match awards range from 8 to 60 credits depending on mode and placement. Rules check the recorded payout and mode ceiling. At most 20 matches count each UTC day, at least 45 seconds apart. Night Party pays 10 credits per stage up to 12, plus 100 for winning, with at least 15 minutes between bonuses.
- Hosts still compute outcomes. A dishonest host with another participating account can fabricate results within the limits. Separate anonymous identities are possible. Rules do not certify gameplay or the contents of a local card collection.

## Verification and release

Run `node tools/vault-test.mjs` and `node tools/wallet-rules-test.mjs` from the project root. The rules test uses the Auth emulator on 127.0.0.1 port 19099 and the Database emulator on port 19192. It overwrites rules and prices only in the local demo-arcade namespace.

Keep `store-config.json`, the displayed prices and the ownership key list in `database.rules.json` aligned. Publish the protected price table to the sequel's `/storeConfig` with administrative access. Deploy the tested rules and verify them before publishing the corresponding client. The hosted bundle excludes test tools and administrative files.
