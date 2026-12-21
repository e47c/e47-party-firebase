// All e47c.github.io project sites share the same browser origin. Only expose
// this game's storage keys, including during the old wallet cleanup.
export const prefix = "e47-party:";
function scope(area) {
    return {
        getItem(key) { return window[area].getItem(prefix + key); },
        setItem(key, item) { window[area].setItem(prefix + key, item); },
        removeItem(key) { window[area].removeItem(prefix + key); },
        keys() {
            return Object.keys(window[area]).filter(k => k.startsWith(prefix))
                .map(k => k.slice(prefix.length));
        }
    };
}
export const localStorage = scope("localStorage");
export const sessionStorage = scope("sessionStorage");
