# Adding an arcade game

The menu and lobby both read [the registry](../js/modes/registry.js). Each null slot renders as a disabled button without a game ID. Only registered modes can receive votes, start matches or report results.

1. Create `js/modes/<id>/index.js` and keep the game's engine, UI and art references in that folder. Export a default object. [Anime Feud](../js/modes/feud/index.js) shows a team game. [Headbanz](../js/modes/headbanz/index.js) uses the shared character loader and board controller.
2. Import that object in the registry and replace one null slot. Use a unique lowercase alphanumeric `id` starting with a letter and a unique `key` for the lobby controls. The mode count, keyboard navigation, guide and lobby picker reflect the installed modes automatically.
3. Supply `name`, `tag`, `kanji`, `color`, `sub`, `art` and a `guide` with a format in `fmt` and step titles in `steps`. Pair the titles with `rules` in the same order. The tile uses the first image unless `tileArt` lists other indices. Set `min`, `max`, the persisted `settings` keys and a `length` of short, medium or long. Set `series` to false for a game without series selection.
4. Update the game ID checks in [database.rules.json](../database.rules.json) for the room, votes, results and reward limits. Grant only the room writes the new game requires. Test allowed and denied actions in the emulator before deployment.

## Lifecycle

| Hook | Responsibility |
| --- | --- |
| `load()`, `init(ctx)` | Load optional modules, then bind to the room services in `initApp` once. |
| `createScreen(ctx)`, `createSettings(ctx)` | Optionally return DOM elements. The registry assigns the mode ID to the game screen and `settingsBox` to the settings container. |
| `prefs(saved, ctx)`, `savePrefs(room, ctx)` | Return the game's settings as partial objects. |
| `hint(room, ctx, picked)`, `lobby(room, locked, ctx)` | Describe the settings and keep controls in sync. |
| `prepare(room, ctx, series)`, `check(room, ctx, series, count)` | Prepare resources idempotently. Return an object with `ok` and `msg` from the readiness check. |
| `start(ctx, room)` | Begin the match as host. Store the start timestamp in `matchId` and set the room status to playing. |
| `players(room, ctx)`, `over(room, ctx)` | Return seat numbers and a boolean indicating the match has ended. |
| `show(room, ctx)`, `hostTick(room, ctx)` | Call `ctx.showOnly(id)` and render from each snapshot. Run host-only transitions in the optional tick hook. |
| `result(room)` | Return null until finished. Supply `slots` and a `rows` array containing a seat number in `p`, a score and a one-based place. The shared result code records payouts. |
| `clear(room)`, `reset(ctx)` | Return Firebase fields to clear on the way back to the lobby. Stop local timers, animation loops and subscriptions on reset. |

Keep modules safe to import in Node. Use `load` for browser-only code. Run `node tools/modes-test.mjs` and the room and [credit checks](../tools/wallet.md), then test the menu, voting, start, return to lobby and scoring in separate browser sessions.
