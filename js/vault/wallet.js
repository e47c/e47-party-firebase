import { SKIN_ITEMS } from "./shop.js?v=19";
import { dayKey, matchMissions } from "./economy.js?v=20";

const DAY = 86400000;
export function newWallet() {
    return {
        credits: 100, sf: "", bg: "", action: "open", item: "", receipt: "open",
        owned: Object.fromEntries(SKIN_ITEMS.map(i => [i.id, false])),
        day: 0, streak: 0, gamesDay: 0, games: 0, match: 0, gameAt: 0, party: 0, partyAt: 0,
        room: "", seat: "", other: "", source: "", index: "", opponent: ""
    };
}

// Treat localStorage as an untrusted cache, including when a different anonymous user signs in.
export function projectWallet(w, state, now) {
    w.coins = state?.credits ?? 0;
    w.inv = Object.fromEntries(Object.entries(w.inv || {}).filter(([id]) => id.startsWith("sl_")));
    for (const i of SKIN_ITEMS) if (state?.owned[i.id]) w.inv[i.id] = 1;
    w.equip = { sleeve: w.equip?.sleeve || "", sf: state?.sf || "", bg: state?.bg || "" };
    w.daily = { last: state?.day ? dayKey(state.day * DAY) : "", streak: state?.streak || 0 };
    w.missions = matchMissions(now, state?.gamesDay === Math.floor(now / DAY) ? state.games : 0);
    return w;
}

export async function connectWallet({ db, uid, ref, get, onValue, runTransaction, serverTimestamp }, changed) {
    const path = ref(db, "wallets/" + uid);
    let state = (await get(path)).val();
    if (!state) {
        const tx = await runTransaction(path, v => v ? undefined : newWallet(), { applyLocally: false });
        state = tx.snapshot.val();
    }
    if (!state) throw Error("Wallet unavailable");
    onValue(path, snap => { state = snap.val(); changed(); }, () => { state = null; changed(); });
    return {
        get state() { return state; },
        async commit(expected, kind, result, context, credits, now, receipt) {
            const day = Math.floor(now / DAY);
            const next = { ...expected, action: kind, item: "", receipt, credits };
            if (kind === "skin") {
                next.item = result.item;
                next.owned = { ...expected.owned, [result.item]: true };
            } else if (kind === "equip") next[result.slot] = result.id;
            else if (kind === "pack") next.item = result.kind;
            else if (kind === "daily") Object.assign(next, { day, streak: result.streak });
            else if (kind === "game") {
                const { r, ctx } = context;
                const i = r.players.findIndex(p => p.slot === ctx.me && p.uid === uid);
                const j = r.players.findIndex(p => p.uid && p.uid !== uid);
                if (i < 0 || j < 0 || r.src === "local") throw Error("Waiting for a multiplayer result");
                Object.assign(next, {
                    gamesDay: day, games: expected.gamesDay === day ? expected.games + 1 : 1,
                    match: r.startedAt, gameAt: serverTimestamp(), room: ctx.room, seat: String(ctx.me),
                    other: String(r.players[j].slot), index: String(i), opponent: String(j),
                    source: r.mode === "cardvault" ? "cvb/" + r.key.slice(10) + "/res" : "lastResult"
                });
            } else if (kind === "nightparty") {
                const { room, me, other, started } = context;
                Object.assign(next, { room, seat: String(me), other: String(other), party: started, partyAt: serverTimestamp() });
            } else throw Error("Unsupported wallet operation");
            const tx = await runTransaction(path, current => {
                // Re-read on conflict. Never retry a stale spend or apply a stale inventory.
                if (!current || current.receipt !== expected.receipt) return;
                return next;
            }, { applyLocally: false });
            if (!tx.committed) throw Error("Your balance changed. Please try again.");
            state = tx.snapshot.val();
        }
    };
}
