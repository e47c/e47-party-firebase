import { connectWallet, projectWallet } from "./wallet.js";

const KEY = "aap_credits_v1";
const allowed = new Set(["skin", "equip", "daily", "game", "mission"]);
const read = key => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};

// A previous version mixed the credit log with other game data. Keep only its credit records.
function migrateLocal() {
    try {
        const legacy = "aap_vault_v1", cache = read(legacy), archive = read(legacy + "_archive");
        const balance = archive || (cache && !cache.protectedWallet ? cache : null);
        if (balance && !read(KEY + "_archive")) localStorage.setItem(KEY + "_archive", JSON.stringify({
            coins: balance.coins, archivedAt: balance.archivedAt || Date.now()
        }));
        if (!read(KEY) && cache?.protectedWallet) {
            const log = Array.isArray(cache.ledger) ? cache.ledger : [];
            const ledger = log.filter(l => allowed.has(l?.kind) && typeof l.op === "string" &&
                !/:(cardvault|party):/.test(l.op)).slice(-400)
                .map(({ op, t, kind, d, bal, info }) => ({ op, t, kind, d, bal, info }));
            localStorage.setItem(KEY, JSON.stringify({ owner: cache.owner, ledger }));
        }
        for (const storage of [localStorage, sessionStorage]) {
            for (const k of Object.keys(storage)) {
                if (/^aap_(vault_|tcg_|duel_|np_|cv_|training_offer$|dt$|tilt$)/.test(k)) storage.removeItem(k);
            }
        }
    } catch { /* Never overwrite the earlier balance archive when storage is full. */ }
}

// The log is local. Every spend, equip and reward must commit to the authenticated wallet.
export function createBank() {
    migrateLocal();
    let wallet, uid, ledger = [], doc, queue = Promise.resolve();
    const listeners = new Set();
    function refresh() {
        const saved = read(KEY);
        if (uid && saved?.owner === uid && Array.isArray(saved.ledger)) ledger = saved.ledger;
        doc = projectWallet({}, wallet?.state, Date.now());
        for (const f of listeners) { try { f(doc); } catch (e) { console.error(e); } }
    }
    refresh();
    addEventListener("storage", e => { if (e.key === KEY) refresh(); });
    return {
        refresh, get: () => doc, coins: () => doc.coins, ready: () => !!wallet?.state,
        ledger: () => ledger.slice(), onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
        async connect(options) {
            uid = options.uid;
            wallet = await connectWallet(options, refresh);
            refresh();
        },
        apply(op, kind, fn, context = {}) {
            const transact = async () => {
                const state = wallet?.state;
                if (!state) return { ok: false, error: "Wallet offline. Please reconnect." };
                if (ledger.some(l => l.op === op)) return { ok: true, dup: true };
                const t = Date.now(), entries = [], draft = projectWallet({}, state, t);
                const log = info => entries.push({ op, t, kind, d: draft.coins - state.credits, bal: draft.coins, ...info });
                const result = fn(draft, { now: t, log });
                if (result?.error) return { ok: false, error: result.error };
                if (kind === "game" && !result.coins) return { ok: true, result };
                try {
                    await wallet.commit(state, kind, result, context, draft.coins, t, crypto.randomUUID());
                } catch (e) {
                    return { ok: false, error: e.code === "PERMISSION_DENIED" ? "Wallet rejected this transaction." : e.message };
                }
                if (!entries.length) log({});
                ledger = [...ledger, ...entries].slice(-400);
                try { localStorage.setItem(KEY, JSON.stringify({ owner: uid, ledger })); } catch { /* log only */ }
                refresh();
                return { ok: true, result };
            };
            if (navigator.locks) return navigator.locks.request(KEY, transact);
            return (queue = queue.then(transact, transact));
        }
    };
}
