// All e47c.github.io project sites share the same browser origin. Only expose
// this game's storage keys, including during the old wallet cleanup.
import { active, base } from "../transfer/account.js";
export const prefix = active;
const keyOf = key => (/^(gw_profile_v1|gw_name|gw_session|aap_credits_v1(?:_archive)?)$/.test(key) ? prefix : base) + key;
function scope(area) {
    return {
        getItem(key) { return window[area].getItem(keyOf(key)); },
        setItem(key, item) { window[area].setItem(keyOf(key), item); },
        removeItem(key) { window[area].removeItem(keyOf(key)); },
        keys() {
            return Object.keys(window[area]).filter(k => k.startsWith(prefix))
                .map(k => k.slice(prefix.length));
        }
    };
}
export const localStorage = scope("localStorage");
export const sessionStorage = scope("sessionStorage");
