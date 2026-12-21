# Sequel hosting

[Live game](https://e47c.github.io/e47-party-firebase/) · [Build history](https://github.com/e47c/e47-party-firebase/actions/workflows/pages.yml)

GitHub Pages publishes the `pages` branch through the repository's first-party Pages workflow. A push to `pages` builds the static site and deploys it. Keep gameplay reviews separate. To publish an approved revision of `main`, bring that revision into `pages`, review the diff and push the deployment branch. Changes to other branches do not deploy themselves.

The build reads the public Firebase web configuration from the existing e47-party project. It places the five required client fields only in the deployment output. It requires no Firebase admin credentials. The running game uses the copy hosted on Pages. Keep the old Hosting configuration endpoint available for subsequent builds unless the build input is replaced.

Run `node tools/build-pages.mjs _site` with Node 22 or newer from the checkout root, using a fresh output directory. Only the public HTML, CSS, JS, audio, images, data and packs are included. Test under the `/e47-party-firebase/` path before publishing. Check an invite, two players in one lobby, Store loading and the original game's browser keys.

## Player continuity

Firebase Authentication and Realtime Database stay on e47-party. Browsers keep anonymous login sessions and local saves per origin. Players opening Pages for the first time receive a fresh identity, so keep [the previous link](https://e47-party.web.app/) available for existing players. Never copy authentication tokens through links. Pages scopes application storage keys with `e47-party:` to prevent accidental changes to other games under e47c.github.io. This naming convention is not a security boundary between sites on the same origin.
