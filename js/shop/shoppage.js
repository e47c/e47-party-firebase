/* Preview, purchase and equip individual items on the player's Arcade Pass. */
import { SKIN_TIERS, tierInfo, itemById, owns, buySkin, equip, publicLook } from "./shop.js";
import { bank } from "./credits.js";
import { addFrame } from "../collection.js?v=2";
import { motionOK } from "../fx.js";

const $ = id => document.getElementById(id);
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const btn = (txt, cls, fn) => { const b = mk("button", "btn " + (cls || ""), txt); b.type = "button"; if (fn) b.onclick = fn; return b; };
const fmt = n => Math.round(n).toLocaleString("en-US");
const coin = n => { const s = mk("span", "credit-price"); s.append(mk("i", "coin-ico"), document.createTextNode(fmt(n))); return s; };
let X = { sfx: () => {}, toast: () => {}, uiConfirm: null, openOverlay: () => {}, closeOverlay: () => {}, passCard: null, profilePub: () => ({}), level: () => null, setLook: () => {}, inRoom: () => false, openWardrobe: () => {} };
const ask = o => (X.uiConfirm ? X.uiConfirm(o) : Promise.resolve(confirm(o.text || o.title)));
const intents = {};
const intent = k => intents[k] || (intents[k] = k + ":" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
const used = k => { delete intents[k]; };

const TABS = [{ id: "all", label: "Collection", ico: "✦" }, { id: "owned", label: "Owned", ico: "✓" }, { id: "available", label: "For sale", ico: "◆" }];
let view = "all", tabAnim = false;
const pv = { sf: null, bg: null };          // the pinned try-on (null = what you wear now, "" = none)
let hov = null;                             // { slot, tier } while a fine pointer rests on a tile (PC)
const tierOf = id => tierInfo(id);
const lookWith = over => Object.assign({}, X.profilePub(), publicLook(bank.get()), over || {});
const pass = (over, cls) => X.passCard(lookWith(over), { xp: X.level(), cls: "pass-preview" + (cls ? " " + cls : "") });
const finePointer = () => !!(window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches);
export function initShop(ctx) {
    X = Object.assign(X, ctx);
    // The menu display uses the same vector artwork as the items in the Store.
    document.querySelectorAll(".st-display [data-frame]").forEach(el => {
        if (!el.querySelector(".collection-ring")) addFrame(el, el.dataset.frame, el.dataset.scene);
    });
    window.openShop = openShop; window.shopBack = closeShop;
    bank.onChange(() => { if (isOpen()) render(); });
    const o = $("shop"); if (o) o.addEventListener("click", e => { if (e.target === o) closeShop(); });
}
export const isOpen = () => !!$("shop") && !$("shop").classList.contains("hidden");
const fromWardrobe = () => !!$("profile") && !$("profile").classList.contains("hidden");
export function openShop(where) {
    where = where && typeof where === "object" ? where : {};
    const t = where.tier ? tierOf(where.tier) : null;
    clearTimeout(hovT); view = "all";
    pv.sf = null; pv.bg = null; hov = null; tabAnim = false;
    if (t) { if (where.slot === "bg") pv.bg = t.id; else pv.sf = t.id; }
    const back = $("shopBack"); if (back) back.textContent = fromWardrobe() ? "‹ Wardrobe" : X.inRoom() ? "‹ Lobby" : "‹ Menu";
    X.sfx("start"); render(); X.openOverlay("shop");
    const o = $("shop"); if (o) o.scrollTop = 0;
    const target = t ? '#shopBody .sh-item[data-tier="' + t.id + '"]' : "";
    if (target) setTimeout(() => { const el = document.querySelector(target); if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: motionOK() ? "smooth" : "auto" }); }, 80);
}
export function closeShop() { clearTimeout(hovT); pv.sf = pv.bg = null; hov = null; X.closeOverlay("shop"); }
export function shopView() { return view; }

function render() {
    const body = $("shopBody"), nav = $("shopTabs"); if (!body || !nav) return;
    nav.innerHTML = "";
    TABS.forEach(T => {
        const b = mk("button", "sh-tab" + (T.id === view ? " on" : "")); b.type = "button"; b.id = "shTab-" + T.id; b.dataset.tab = T.id;
        b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(T.id === view)); b.setAttribute("aria-controls", "shopBody");
        b.append(mk("i", null, T.ico), mk("span", null, T.label));
        b.onclick = () => { if (view === T.id) return; clearTimeout(hovT); view = T.id; hov = null; tabAnim = true; X.sfx("toggle"); render(); const o = $("shop"); if (o) o.scrollTop = 0; };
        nav.appendChild(b);
    });
    nav.onkeydown = e => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const i = TABS.findIndex(t => t.id === view), n = TABS[(i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length];
        e.preventDefault(); clearTimeout(hovT); hov = null; view = n.id; tabAnim = true; render(); const b = $("shTab-" + n.id); if (b) b.focus();
    };
    const o = $("shop"), y = o ? o.scrollTop : 0;
    body.innerHTML = ""; body.setAttribute("aria-labelledby", "shTab-" + view);
    const lay = mk("div", "sh-layout"), main = mk("div", "sh-main"), panel = mk("aside", "sh-pv");
    panel.id = "shopPv"; panel.setAttribute("aria-label", "Preview on your Arcade Pass"); panel.setAttribute("aria-live", "polite");
    main.appendChild(collection());
    lay.append(main, panel); body.appendChild(lay);
    renderPreview();
    if (o) o.scrollTop = y;
    tabAnim = false;
    const bal = $("shopBal"); if (bal) bal.textContent = fmt(bank.coins());
}

const slotName = slot => slot === "sf" ? "Frame" : "Background";
const nameOf = (slot, tier) => tier ? tierOf(tier).name + " " + slotName(slot) : (slot === "sf" ? "No frame" : "No background");
const tried = () => { const cur = publicLook(bank.get()); return { cur, tf: pv.sf == null ? cur.sf : pv.sf, tb: pv.bg == null ? cur.bg : pv.bg }; };
function collection() {
    const w = bank.get(), { cur, tf, tb } = tried();
    const v = mk("div", "sh-season" + (tabAnim && motionOK() ? " enter" : ""));
    const head = mk("header", "sh-shead");
    const count = SKIN_TIERS.reduce((n,t) => n + Number(owns(w,"sf_"+t.id)) + Number(owns(w,"bg_"+t.id)), 0);
    head.append(mk("small", null, count + " / 16 OWNED"), mk("h2", null, "Frames & backgrounds"));
    head.appendChild(mk("p", null, bank.ready() ? "Hover to preview. Click a frame and a background to try them together." : "Wallet offline. Purchases are unavailable. Reconnect and reload to try again."));
    v.appendChild(head);
    const grid = mk("div", "sh-grid");
    SKIN_TIERS.forEach(t => {
        const card = tierCard(t, w, cur, tf, tb);
        if (card.querySelector(".sh-tile")) grid.appendChild(card);
    });
    if (!grid.children.length) v.appendChild(mk("p","credit-rule", view === "owned" ? "Your purchased items will appear here." : "You own the whole collection."));
    v.appendChild(grid);
    return v;
}
function tierCard(t, w, cur, tf, tb) {
    const fId = "sf_" + t.id, bId = "bg_" + t.id, of = owns(w, fId), ob = owns(w, bId);
    const c = mk("article", "sh-item " + t.id + (tf === t.id || tb === t.id ? " on" : ""));
    c.dataset.tier = t.id;
    const h = mk("header", "sh-ih");
    h.append(mk("span", "sh-tb", t.name), mk("small", "sh-sn", "0" + (SKIN_TIERS.indexOf(t) + 1)));
    c.appendChild(h);
    const tiles = mk("div", "sh-tiles");
    const tile = (slot, art, own, worn) => {
        const on = (slot === "sf" ? tf : tb) === t.id;
        const b = mk("button", "sh-tile " + (slot === "sf" ? "sh-tf" : "sh-tbg") + (on ? " on" : "")); b.type = "button";
        b.dataset.slot = slot; b.dataset.tier = t.id; b.setAttribute("aria-pressed", String(on));
        b.setAttribute("aria-label", "Try the " + t.name + " " + slotName(slot) + (worn ? ", equipped" : own ? ", owned" : ", " + fmt(t[slot]) + " credits"));
        const a = mk("span", "sh-art"); a.appendChild(art); b.appendChild(a);
        const meta = mk("span", "sh-tm"); meta.appendChild(mk("b", null, slotName(slot)));
        meta.appendChild(worn ? mk("small", "sh-st eq", "Equipped") : own ? mk("small", "sh-st own", "Owned ✓") : mk("small", "sh-st try", on ? "On the preview" : "Try it on"));
        b.appendChild(meta);
        b.onclick = () => pin(slot, t.id);
        b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && finePointer()) hover({ slot, tier: t.id }); });
        b.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hover(null); });
        b.addEventListener("focus", () => { if (finePointer()) hover({ slot, tier: t.id }); });
        b.addEventListener("blur", () => hover(null));
        return b;
    };
    const row = mk("div", "sh-buy");
    for (const slot of ["sf", "bg"]) {
        const id = slot + "_" + t.id, own = owns(w, id), worn = cur[slot] === t.id;
        if (view !== "all" && own !== (view === "owned")) continue;
        const art = slot === "sf" ? X.avatarEl(lookWith({ sf: t.id, bg: "" }), { size: 64 }) : mk("div", "sh-minipass");
        if (slot === "bg") art.appendChild(X.passCard(lookWith({ bg: t.id, sf: "" }), { cls: "pass-mini" }));
        tiles.appendChild(tile(slot, art, own, worn));
        const action = btn("", "ghost sm", () => own ? equipNow([id]) : doBuySkin(id));
        action.setAttribute("aria-label", (own ? worn ? "Equipped " : "Equip " : "Buy ") + itemById(id).name + (own ? "" : " for " + t[slot] + " credits"));
        action.append(mk("small", null, own ? worn ? "Equipped ✓" : "Equip" : slotName(slot)));
        if (!own) action.append(coin(t[slot]));
        action.disabled = worn || !bank.ready();
        row.append(action);
    }
    c.appendChild(tiles);
    c.appendChild(row);
    return c;
}
/* a click / tap pins a tile on the preview (a second click on the same tile goes back to what you wear) */
function pin(slot, tier) {
    const cur = publicLook(bank.get()), was = slot === "sf" ? (pv.sf == null ? cur.sf : pv.sf) : (pv.bg == null ? cur.bg : pv.bg);
    const next = was === tier ? null : tier;
    if (slot === "sf") pv.sf = next; else pv.bg = next;
    clearTimeout(hovT); hov = null; X.sfx("pick"); markOn(); renderPreview(true);
}
/* hovering (PC): preview without pinning; only the panel redraws */
let hovT = 0;
function hover(h) {
    clearTimeout(hovT);
    hovT = setTimeout(() => { const same = (hov && h && hov.slot === h.slot && hov.tier === h.tier) || (!hov && !h); if (same) return; hov = h; renderPreview(); }, h ? 60 : 140);
}
function markOn() {
    const { tf, tb } = tried();
    document.querySelectorAll("#shopBody .sh-tile").forEach(b => { const on = (b.dataset.slot === "sf" ? tf : tb) === b.dataset.tier; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); const st = b.querySelector(".sh-st.try"); if (st) st.textContent = on ? "On the preview" : "Try it on"; });
    document.querySelectorAll("#shopBody .sh-item").forEach(c => c.classList.toggle("on", c.dataset.tier === tf || c.dataset.tier === tb));
}
/* the persistent preview: the real Arcade Pass with what is tried (hovered > pinned > worn), and what to do about it */
function renderPreview(pop) {
    const box = $("shopPv"); if (!box) return;
    const w = bank.get(), { cur } = tried();
    const tf = hov && hov.slot === "sf" ? hov.tier : (pv.sf == null ? cur.sf : pv.sf);
    const tb = hov && hov.slot === "bg" ? hov.tier : (pv.bg == null ? cur.bg : pv.bg);
    const trying = tf !== cur.sf || tb !== cur.bg;
    box.innerHTML = ""; box.classList.toggle("trying", trying); box.classList.toggle("hovering", !!hov);
    const hd = mk("header", "sh-pvh"); hd.append(mk("small", null, hov ? "PREVIEW · HOVER" : trying ? "PREVIEW · TRYING ON" : "PREVIEW · YOUR LOOK"), mk("b", null, "Your Arcade Pass"));
    box.appendChild(hd);
    const pw = mk("div", "sh-pvpass"); const card = X.passCard(lookWith({ sf: tf, bg: tb }), { xp: X.level(), cls: "pass-preview" + (pop && motionOK() ? " equipped" : ""), tilt: true }); pw.appendChild(card); box.appendChild(pw);
    const info = mk("div", "sh-pvinfo");
    [["sf", tf], ["bg", tb]].forEach(([slot, tier]) => {
        const row = mk("div", "sh-pvrow"), id = slot + "_" + tier, own = !tier || owns(w, id), worn = (slot === "sf" ? cur.sf : cur.bg) === tier;
        const tx = mk("div", "sh-pvt"); tx.append(mk("small", null, slot === "sf" ? "FRAME" : "BACKGROUND"), mk("b", null, nameOf(slot, tier))); row.appendChild(tx);
        const act = mk("div", "sh-pvact");
        if (tier && !own) {
            const b = btn("", "alt sm", () => doBuySkin(id));
            b.disabled = !bank.ready();
            b.append(mk("small", null, "Buy"), coin(itemById(id).price)); act.appendChild(b);
        } else if (tier && worn) act.appendChild(mk("span", "sh-st eq", "Equipped"));
        else if (tier) act.appendChild(btn("Equip", "ghost sm", () => equipNow([id])));
        row.appendChild(act); info.appendChild(row);
    });
    if (pv.sf != null || pv.bg != null) info.appendChild(btn("Back to my look", "ghost sm", () => { pv.sf = pv.bg = null; hov = null; X.sfx("close"); markOn(); renderPreview(); }));
    info.appendChild(mk("p", "sh-pvnote", "Equip your purchases here or from your wardrobe."));
    box.appendChild(info);
}
async function doBuySkin(id) {
    const it = itemById(id);
    if (bank.coins() < it.price) return X.toast("You need " + (it.price - bank.coins()) + " more credits.");
    if (!(await ask({ title: "Buy " + it.name + "?", text: fmt(it.price) + " credits. You have " + fmt(bank.coins()) + ".", ok: "Buy" }))) return;
    const r = await bank.apply(intent("buy:" + id), "skin", w => buySkin(w, id));
    if (!r.ok) { X.toast(r.error); return; }
    if (r.dup) return;
    used("buy:" + id); X.sfx("coin"); bought([id]);
}
/* ---------- after a purchase: Equip now / Keep browsing ---------- */
async function equipNow(ids) {
    for (const id of ids) {
        const it = itemById(id); if (!it) continue;
        const r = await bank.apply("equip:" + it.slot + ":" + id + ":" + Date.now(), "equip", w => equip(w, it.slot, id));
        if (!r.ok) { X.toast(r.error); return false; }
    }
    pv.sf = pv.bg = hov = null;
    X.setLook(publicLook(bank.get())); render();
    return true;
}
/* the purchase panel: what you bought on your Arcade Pass, Equip now + Keep browsing */
function bought(ids, o = {}) {
    const items = ids.map(itemById).filter(Boolean);
    const ov = mk("div", "sh-bought"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Purchase");
    const box = mk("div", "sh-bbox");
    box.appendChild(mk("small", "sh-bk", o.kicker || "PURCHASED"));
    box.appendChild(mk("b", "sh-bname", items.map(i => i.name).join(" + ")));
    const over = Object.fromEntries(items.map(i => [i.slot, i.tier]));
    const pw = mk("div", "sh-bpass"); pw.appendChild(pass(over)); box.appendChild(pw);
    const note = mk("p", "sh-bnote", "This is how it looks on your Arcade Pass. Equip it now, or later in the Wardrobe (Edit player card).");
    box.appendChild(note);
    const row = mk("div", "sh-brow");
    const eq = btn("Equip now", "alt", async () => {
        eq.disabled = true;
        if (!(await equipNow(ids))) { eq.disabled = false; return; }
        X.sfx("ready"); pw.innerHTML = ""; pw.appendChild(pass({}, "equipped"));
        note.textContent = "Equipped ✓ Everyone in your room sees it now."; eq.remove(); keep.textContent = "Done"; keep.focus();
    });
    const keep = btn("Keep browsing", "ghost", () => close());
    row.append(eq, keep); box.appendChild(row);
    ov.appendChild(box);
    const close = () => { ov.remove(); document.removeEventListener("keydown", onKey, true); pv.sf = pv.bg = null; render(); if (o.onClose) o.onClose(); };
    const onKey = e => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); close(); } };
    document.addEventListener("keydown", onKey, true);
    ov.addEventListener("click", e => { if (e.target === ov) close(); });
    ($("shop") || document.body).appendChild(ov);
    setTimeout(() => eq.focus(), 40);
}
