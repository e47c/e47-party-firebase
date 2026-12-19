/* Cards, decks and history stay local. Firebase is authoritative for credits and cosmetics. */
import { connectWallet, projectWallet } from "./wallet.js?v=1";
import { VAULT } from "./config.js?v=21";

export const VAULT_KEY = "aap_vault_v1";
const DAY = 86400000;

export function blankVault(now = Date.now()) {
    return {
        v: 1, created: now, owner: "",          // owner = the Firebase uid that last used it
        coins: VAULT.startCoins,
        ledger: [],                              // newest last: { t, op, kind, d (coin delta), bal, seed?, info? }
        ops: {},                                 // opId -> { t, r (the result returned the first time) }
        // filled by later phases (kept here so the shape is documented in one place)
        daily: { last: "", streak: 0 },          // login bonus
        missions: { day: "", list: [] },
        modes: {},                               // mode -> last time played (for the "try a mode" mission)
        inv: {}, equip: {},                      // cosmetics owned ({id: 1}) / equipped ({slot: id})
        pity: { normal: 0, premium: 0 },         // packs in a row without the pity rarity
        cards: {}, shards: 0,                    // collection {id: {n, h, at, by, w}} + crafting shards
        decks: [], activeDeck: "", starter: 0,   // saved 20-card decks (decks20 = migrated from the old 10-card ones)
        pending: [], tokens: {}, packsOpened: 0, // rolled-but-unrevealed packs, free pack tokens
        locks: {}, duels: { p: 0, w: 0 }       // cards held in open trade offers, card duel record
    };
}

/* ---------- backends ---------- */
export function localBackend(key = VAULT_KEY, ls = globalThis.localStorage) {
    const ok = (() => { try { const k = "__aap_t"; ls.setItem(k, "1"); ls.removeItem(k); return true; } catch (e) { return false; } })();
    let mem = null;                               // private windows / blocked storage: keep it for this visit only
    return {
        archive(d) {
            const archiveKey = key + "_archive";
            if (ok && !ls.getItem(archiveKey)) ls.setItem(archiveKey, JSON.stringify({
                owner: d.owner, coins: d.coins, ledger: d.ledger, archivedAt: Date.now()
            }));
        },
        name: ok ? "local" : "memory",
        durable: ok,
        load() { if (!ok) return mem; try { return JSON.parse(ls.getItem(key) || "null"); } catch (e) { return null; } },
        save(doc) { if (!ok) { mem = doc; return; } ls.setItem(key, JSON.stringify(doc)); },
        lock(fn) {
            const L = globalThis.navigator && navigator.locks;
            return L && L.request ? L.request(key, () => fn()) : Promise.resolve().then(fn);
        },
        watch(cb) {
            if (!ok || typeof addEventListener !== "function") return () => {};
            const f = e => { if (e.key === key) cb(); };
            addEventListener("storage", f); return () => removeEventListener("storage", f);
        }
    };
}
export function memoryBackend(initial = null) {
    let doc = initial ? JSON.parse(JSON.stringify(initial)) : null, q = Promise.resolve();
    return {
        name: "memory", durable: false,
        load: () => doc ? JSON.parse(JSON.stringify(doc)) : null,
        save: d => { doc = JSON.parse(JSON.stringify(d)); },
        lock: fn => (q = q.then(fn, fn)),
        watch: () => () => {}
    };
}

/* ---------- the bank ---------- */
export function createBank(backend, { now = () => Date.now(), secure = false } = {}) {
    let wallet, uid;
    const cached = backend.load();
    if (secure && cached && !cached.protectedWallet) {
        // Keep the old document intact if even a minimal archive will not fit.
        try { backend.archive?.(cached); }
        catch {
            backend = memoryBackend(cached);
            console.warn("Browser storage full. The old balance was preserved in place.");
            // The session can still play, but a paid pack needs durable card storage.
        }
    }
    const load = () => {
        const d = migrate(backend.load(), now());
        if (!secure) return d;
        if (!d.protectedWallet || (uid && d.owner !== uid)) {
            d.ops = {}; d.ledger = []; d.protectedWallet = true;
        }
        if (uid) d.owner = uid;
        return projectWallet(d, wallet?.state, now());
    };
    let doc = load();
    if (!cached || (secure && !cached.protectedWallet)) {
        try { backend.save(doc); }
        catch { backend = memoryBackend(doc); }
    }
    const subs = new Set();
    const emit = () => subs.forEach(f => { try { f(doc); } catch (e) { console.error(e); } });
    const refresh = () => { doc = load(); emit(); };
    backend.watch(refresh);

    function prune(d) {
        const cut = now() - VAULT.opsKeepDays * DAY;
        for (const k in d.ops) if (d.ops[k].t < cut) delete d.ops[k];
        if (d.ledger.length > VAULT.ledgerKeep) d.ledger.splice(0, d.ledger.length - VAULT.ledgerKeep);
    }

    const bank = {
        backend: backend.name, durable: !!backend.durable,
        get: () => doc,                                   // read-only by convention
        coins: () => doc.coins,
        onChange(f) { subs.add(f); return () => subs.delete(f); },
        has: opId => !!doc.ops[opId],
        ledger: () => doc.ledger.slice(),
        ready: () => !secure || !!wallet?.state,
        async connect(options) {
            uid = options.uid;
            wallet = await connectWallet(options, refresh);
            await backend.lock(() => {
                doc = load();
                const pending = doc.packReceipt;
                if (pending && pending.uid === uid && wallet.state?.receipt === pending.id) {
                    // A tab can close after payment but before the local pack was saved.
                    const restored = migrate(JSON.parse(pending.after), now());
                    doc = projectWallet(restored, wallet.state, now());
                }
                delete doc.packReceipt;
                backend.save(doc);
            });
            emit();
        },
        /* fn(working copy, tools) -> result (any JSON). Throw / return {error} to abort without saving. */
        apply(opId, kind, fn, opt = {}) {
            if (!opId) return Promise.reject(new Error("opId required"));
            return backend.lock(async () => {
                const cur = load(), expected = wallet?.state;
                if (cur.ops[opId]) { doc = cur; return { ok: true, dup: true, result: cur.ops[opId].r }; }
                const w = JSON.parse(JSON.stringify(cur)), t = now(), start = w.coins;
                const log = (info = {}) => w.ledger.push(Object.assign({ t, op: opId, kind, d: w.coins - start, bal: w.coins }, info));
                let result;
                try { result = fn(w, { now: t, log }); } catch (e) { return { ok: false, error: e.message || String(e) }; }
                if (result && result.error) return { ok: false, error: result.error };
                if (!(w.coins >= 0) || !Number.isFinite(w.coins)) return { ok: false, error: "Not enough credits" };
                w.coins = Math.round(w.coins);
                if (!opt.silent && !w.ledger.some(l => l.op === opId && l.t === t)) log(result && result.seed != null ? { seed: result.seed } : {});
                w.ops[opId] = { t, r: result === undefined ? null : result };
                prune(w);
                const paidPack = kind === "pack" && result?.via === "coins";
                const changesWallet = w.coins !== start || kind === "skin" || paidPack ||
                    (kind === "equip" && ["sf", "bg"].includes(result.slot));
                if (secure && changesWallet) {
                    if (!expected) return { ok: false, error: "Wallet offline. Please reconnect." };
                    const id = crypto.randomUUID();
                    if (paidPack) {
                        if (!backend.durable) return { ok: false, error: "Allow browser storage before buying packs." };
                        try { backend.save({ ...cur, packReceipt: { uid, id, after: JSON.stringify(w) } }); }
                        catch { return { ok: false, error: "Free up browser storage before opening packs." }; }
                    }
                    try { await wallet.commit(expected, kind, result, opt, w.coins, t, id); }
                    catch (e) {
                        if (paidPack) backend.save(cur);
                        return { ok: false, error: e.code === "PERMISSION_DENIED" ? "Wallet rejected this transaction." : e.message };
                    }
                }
                if (secure) projectWallet(w, wallet?.state, now());
                try { backend.save(w); } catch (e) { return { ok: false, error: "Couldn't save (storage full?)" }; }
                doc = w; emit();
                return { ok: true, dup: false, result: result === undefined ? null : result };
            });
        },
        grant(opId, amount, kind, info) {
            amount = Math.max(0, Math.round(amount));
            return bank.apply(opId, kind || "grant", (w, x) => { w.coins += amount; x.log(Object.assign({}, info ? { info } : {})); return { coins: amount }; });
        },
        spend(opId, amount, kind, info) {
            amount = Math.max(0, Math.round(amount));
            return bank.apply(opId, kind || "spend", (w, x) => { if (w.coins < amount) return { error: "Not enough credits" }; w.coins -= amount; x.log(Object.assign({}, info ? { info } : {})); return { coins: -amount }; });
        }
    };
    return bank;
}

/* old or missing documents become the current shape (never loses coins or cards) */
export function migrate(d, now = Date.now()) {
    const b = blankVault(now);
    if (!d || typeof d !== "object" || d.v !== 1) return b;
    const out = Object.assign(b, d);
    ["daily", "missions", "pity"].forEach(k => { out[k] = Object.assign(blankVault(now)[k], d[k] || {}); });
    delete out.earn;                              // the old daily-cap counter (the cap was removed)
    out.ledger = Array.isArray(d.ledger) ? d.ledger : []; out.ops = d.ops && typeof d.ops === "object" ? d.ops : {};
    out.coins = Math.max(0, Math.round(Number(d.coins) || 0));
    if (d.battles && !d.duels) out.duels = Object.assign({ p: 0, w: 0 }, d.battles);       // renamed (Battle -> Duel): keep the record
    delete out.battles;
    if (out.missions && Array.isArray(out.missions.list)) out.missions.list = out.missions.list.map(m => m && m.id === "battle1" ? Object.assign({}, m, { id: "duel1", text: "Win an Anime TCG duel (not Practice)", needs: "duel" }) : m);
    return out;
}
