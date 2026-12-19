// Public display prices. Firebase independently checks every debit against /storeConfig.
export const SKIN_TIERS = [
    ["Bronze", 40, 60], ["Silver", 80, 100], ["Gold", 130, 160], ["Diamond", 200, 240],
    ["Prismatic", 290, 340], ["Emerald", 400, 470], ["Water", 550, 650], ["Flame", 750, 900]
].map(([name, sf, bg]) => ({ name, id: "fx" + name.toLowerCase(), sf, bg }));
export const tierInfo = id => SKIN_TIERS.find(t => t.id === id);
export const SKIN_ITEMS = SKIN_TIERS.flatMap(t => ["sf", "bg"].map(slot => ({
    id: slot + "_" + t.id, kind: slot === "sf" ? "frame" : "bg", slot, tier: t.id,
    name: t.name + (slot === "sf" ? " Frame" : " Background"), price: t[slot]
})));
export const itemById = id => SKIN_ITEMS.find(i => i.id === id) ||
    (/^sl_/.test(id) ? { id, slot: "sleeve", kind: "sleeve", series: id.slice(3) } : null);
export const owns = (w, id) => !!w.inv?.[id] && !!itemById(id);
export function buySkin(w, id) {
    const it = SKIN_ITEMS.find(i => i.id === id);
    if (!it) return { error: "Unknown item" };
    if (owns(w, id)) return { error: "Already owned" };
    if (w.coins < it.price) return { error: "You need " + (it.price - w.coins) + " more credits." };
    w.coins -= it.price;
    w.inv[id] = 1;
    return { item: id, paid: it.price };
}
export function equip(w, slot, id) {
    if (!["sf","bg","sleeve"].includes(slot)) return { error: "Unknown slot" };
    if (id && (itemById(id)?.slot !== slot || !owns(w, id))) return { error: "Item unavailable" };
    w.equip[slot] = id || "";
    return { slot, id: id || "" };
}
export function publicLook(w) {
    const worn = slot => {
        const id = w.equip?.[slot];
        return owns(w, id) && itemById(id).slot === slot ? itemById(id).tier : "";
    };
    return { sf: worn("sf"), bg: worn("bg"), ts: "", uc: "", vtn: "" };
}
