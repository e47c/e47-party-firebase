import classic from "./classic/index.js";
import headbanz from "./headbanz/index.js";
import imposter from "./imposter/index.js";
import uno from "./uno/index.js";
import draft from "./draft/index.js";
import feud from "./feud/index.js";
import likely from "./likely/index.js";
import sketch from "./sketch/index.js";

// Replace a null slot with an imported mode. Only installed modes can be selected or launched.
export const slots = Object.freeze([
    classic, headbanz, imposter, uno, draft, feud, likely, sketch, null, null
]);
export const modes = slots.filter(Boolean);
export const MODES = Object.create(null);
export const MODE_OF_KEY = Object.create(null);
for (const mode of modes) {
    const { id, key } = mode;
    if (!/^[a-z][a-z0-9]*$/.test(id) || !key || MODES[id] || MODE_OF_KEY[key] ||
        !mode.name || (mode.createSettings && !mode.settingsBox) || !Array.isArray(mode.settings) || !mode.rules?.length || !mode.guide || !mode.art?.length ||
        ["players", "over", "start", "show", "result"].some(h => typeof mode[h] !== "function")) {
        throw new Error("Invalid or duplicate mode " + id);
    }
    MODES[id] = Object.freeze(mode);
    MODE_OF_KEY[key] = id;
}
Object.freeze(MODES);
Object.freeze(MODE_OF_KEY);
Object.freeze(modes);

export function buildTiles(parent, create) {
    slots.forEach((mode, i) => {
        if (mode) return create(mode.id, mode, i);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mtab future-mode" + (parent.id === "lobbyModes" ? " lm" : "");
        b.disabled = true;
        b.tabIndex = -1;
        b.style.setProperty("--i", i);
        b.setAttribute("aria-label", "Coming Soon, locked");
        if (parent.id === "homeModes") {
            b.setAttribute("role", "tab");
            b.setAttribute("aria-selected", "false");
            b.setAttribute("aria-disabled", "true");
        }
        b.innerHTML = '<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><path d="M40 3 72 21V59L40 77 8 59V21Z" stroke="currentColor" stroke-opacity=".38"/><path d="M10 32V22L20 16M60 64L70 58V48" stroke="currentColor" stroke-width="3"/><path d="M31 36v-8a9 9 0 0 1 18 0v8" stroke="currentColor" stroke-width="5"/><path fill="currentColor" fill-rule="evenodd" d="M25 34h30v22H25zM38 46a4 4 0 1 1 4 0v5h-4z"/></svg><span>Coming Soon</span>';
        parent.appendChild(b);
    });
}

// A plug-in can supply its own DOM. Static screens and controls use the same lifecycle.
export async function mountModes(context) {
    await Promise.all(modes.map(mode => mode.load?.()));
    for (const mode of modes) {
        if (mode.createScreen) {
            const el = mode.createScreen(context);
            el.id = mode.id;
            el.dataset.modeScreen = mode.id;
            el.classList.add("hidden");
            document.getElementById("result").before(el);
        }
        if (mode.createSettings) {
            const box = mode.createSettings(context);
            box.id = mode.settingsBox;
            box.classList.add("hidden");
            document.getElementById("lobbySettings").appendChild(box);
        }
        mode.init?.(context);
    }
}
