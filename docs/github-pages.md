# Sequel hosting

[Live game](https://e47c.github.io/e47-party-firebase/) · [Build history](https://github.com/e47c/e47-party-firebase/actions/workflows/pages.yml)

GitHub Pages publishes the `pages` branch through the repository's first-party Pages workflow. A push to `pages` builds the static site and deploys it. Keep gameplay reviews separate. To publish an approved revision of `main`, bring that revision into `pages`, review the diff and push the deployment branch. Changes to other branches do not deploy themselves.

The build reads the public Firebase web configuration from the existing e47-party project. It places the five required client fields only in the deployment output. It requires no Firebase admin credentials. The running game uses the copy hosted on Pages. Keep the old Hosting configuration endpoint available for subsequent builds unless the build input is replaced.

Run `node tools/build-pages.mjs _site` with Node 22 or newer from the checkout root, using a fresh output directory. Only the public HTML, CSS, JS, audio, images, data and packs are included. Test under the `/e47-party-firebase/` path before publishing. Check an invite, two players in one lobby, Store loading and the original game's browser keys.

## Player continuity

Firebase Authentication and Realtime Database stay on e47-party. A browser keeps its anonymous sign-in for each origin. On the device and browser profile that still has the [old game](https://e47-party.web.app/), open the new game, then **Settings → Transfer or switch profile → Open old site to approve**. Review the name, balance, purchases and matching number in the two windows before approving. Allow popups for this site if necessary.

The transfer copies the browser's player card, stats, XP, achievements and available credit activity once. The old site keeps its copy. Later gameplay progress stays local to each site. Credits, purchases, equipped items, streaks and daily rewards use the same original Firebase wallet. Players can switch back to an existing Pages profile without pooling balances. The original browser can [disconnect wallet access](https://e47-party.web.app/transfer/approve.html). This does not erase either profile.

Only the old authenticated account can approve a destination. Only that destination can accept the link. Both permissions must match for access. No sign-in tokens go between windows. One destination is supported at a time. Keep the old sign-in and browser data until everything has been checked. A lost anonymous sign-in cannot be recovered by name or room code.

Keep `transfer/approve.html`, `approve.js`, `common.js`, `account.js` and `transfer.css` under `/transfer/` on the old Firebase site. Use no-store, no-referrer and frame-ancestors 'none' for these files. The Pages build ships only its receiving page and supporting files. The rules in this branch must be in place before the receiver is published. Run `node tools/profile-transfer-test.mjs` and the loopback wallet tests from [the wallet guide](../tools/wallet.md) before a release.
