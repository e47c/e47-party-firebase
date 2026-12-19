import { createBank } from "./store.js";
import { DAILY_LOGIN } from "./config.js";
import { MODES as MODE_META } from "../modes/registry.js";
import { applyGame, claimDaily, loginState, dayKey, gameCoinsOn } from "./economy.js";
import { publicLook } from "./shop.js";
import { motionOK } from "../fx.js";

export const bank = createBank();

const $ = id => document.getElementById(id);
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const fmt = n => Math.round(n).toLocaleString("en-US");
const ORD = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
let X = { openOverlay: () => {}, closeOverlay: () => {}, sfx: () => {}, toast: () => {}, inRoom: () => false, hasName: () => true };

export async function reportResult(r, ctx) {
    const me = r.players.find(p => p.slot === ctx.me);
    if (!me || (ctx.uid && me.uid && me.uid !== ctx.uid)) return;          // spectators and other seats earn nothing here
    const res = await bank.apply("game:" + ctx.room + ":" + r.key, "game", (w, x) => {
        return applyGame(w, r, ctx.me, x.now, x.log);
    }, { r, ctx });
    if (!res.ok) { X.toast("No credits awarded. Check your connection and the daily reward limits."); return; }
    if (res.dup) return;
    setTimeout(() => coinPop(res.result), 2600);
}
function coinPop(o) {
    let el = $("coinPop"); if (!el) { el = mk("div", "coin-pop"); el.id = "coinPop"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = ""; el.className = "coin-pop" + (o.coins ? "" : " none");
    const top = mk("div", "cp-top");
    top.append(mk("i", "coin-ico"), mk("b", "cp-n", o.coins ? "+" + o.coins : "+0"), mk("span", "cp-u", "CREDITS"));
    el.appendChild(top);
    const meta = MODE_META[o.mode] || { name: o.mode };
    const line = o.place ? (o.teams ? "Team " : "") + ORD(o.place) + " of " + o.n + " · " + meta.name + (o.mult !== 1 ? " · ×" + o.mult : "") : meta.name;
    el.appendChild(mk("small", "cp-l", line));
    if (o.why) el.appendChild(mk("small", "cp-why", (o.coins ? "Cut: " : "No credits: ") + o.why));
    (o.missions || []).forEach(m => el.appendChild(mk("small", "cp-m", "✔ " + m.text + "  +" + m.coins)));
    el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    if (o.coins) X.sfx("coin"); else X.sfx("tick");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 5200 + (o.missions || []).length * 900);
}

/* ---------- balance chips ---------- */
let shown = null;
function renderChips(animate) {
    const to = bank.coins(), from = shown == null ? to : shown; shown = to;
    document.querySelectorAll(".credit-bal").forEach(b => {
        cancelAnimationFrame(b._balanceFrame);
        if (!animate || b.id === "shopBal" || from === to || !motionOK()) { b.textContent = fmt(to); return; }
        const t0 = performance.now(), ms = 700;
        const step = now => { const k = Math.min(1, (now - t0) / ms); b.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) b._balanceFrame = requestAnimationFrame(step); };
        b._balanceFrame = requestAnimationFrame(step);
        const chip = b.closest(".credit-chip"); if (chip) { chip.classList.remove(to > from ? "up" : "down", to > from ? "down" : "up"); void chip.offsetWidth; chip.classList.add(to > from ? "up" : "down"); }
    });
}
const rwOpen = () => !!$("rewards") && !$("rewards").classList.contains("hidden");
function fillRewards() {
    const b = $("rewardsBody"); if (!b) return;
    const hist = b.querySelector(".credit-hist"), keep = !!(hist && hist.open), y = b.closest(".sheet") ? b.closest(".sheet").scrollTop : 0;
    b.innerHTML = ""; b.appendChild(rewardsTab());
    if (keep) { const h = b.querySelector(".credit-hist"); if (h) h.open = true; }
    if (b.closest(".sheet")) b.closest(".sheet").scrollTop = y;
    const bal = $("rwBal"); if (bal) bal.textContent = fmt(bank.coins());
}
/* the Daily rewards popup (the coin counters on the menu and in the lobby, and the Store's Daily button):
   login streak + Claim, today's missions, the balance. A modal over the current screen: it never navigates. */
export function openRewards() { rollToday(); fillRewards(); X.openOverlay("rewards"); }
function streakTrack(st, big) {
    const row = mk("div", "credit-streak" + (big ? " big" : ""));
    DAILY_LOGIN.forEach((c, i) => {
        const done = st.claimed ? i <= st.index : i < st.index, now = i === st.index;
        const d = mk("div", "credit-day" + (done ? " done" : "") + (now ? " now" : "") + (i === DAILY_LOGIN.length - 1 ? " last" : ""));
        d.append(mk("small", null, "DAY " + (i + 1)), mk("i", "coin-ico"), mk("b", null, String(c)));
        if (done) d.appendChild(mk("span", "credit-tick", "✔"));
        row.appendChild(d);
    });
    return row;
}
function rewardsTab() {
    const w = bank.get(), now = Date.now(), st = loginState(w, now), wrap = mk("div", "credit-rewards");
    // daily login
    const card = mk("section", "credit-card credit-daily");
    const h = mk("header", "credit-ch"); h.append(mk("b", null, "Daily login"), mk("small", null, st.claimed ? "Day " + st.streak + " streak · come back tomorrow" : st.lost ? "Streak reset: you missed a day" : "Day " + st.streak + " of your streak"));
    card.append(h, streakTrack(st));
    const btn = mk("button", "btn alt sm", st.claimed ? "Claimed today ✔" : "Claim +" + st.coins); btn.type = "button"; btn.disabled = st.claimed || !bank.ready();
    btn.onclick = () => doClaim(btn);
    card.appendChild(btn);
    wrap.appendChild(card);
    // missions
    const mc = mk("section", "credit-card credit-missions");
    const mh = mk("header", "credit-ch"); mh.append(mk("b", null, "Today's missions"), mk("small", null, "Credited matches count · resets at midnight UTC"));
    mc.appendChild(mh);
    (w.missions && w.missions.day === dayKey(now) ? w.missions.list : []).forEach(m => {
        const row = mk("div", "credit-mis" + (m.done ? " done" : ""));
        const txt = mk("div", "credit-mt"); txt.appendChild(mk("b", null, m.text));
        const bar = mk("div", "credit-mbar"); const fill = mk("i"); fill.style.width = Math.round((m.prog || 0) / m.goal * 100) + "%"; bar.appendChild(fill);
        txt.appendChild(bar);
        const rw = mk("div", "credit-mr"); rw.append(mk("i", "coin-ico"), mk("b", null, m.done ? "✔" : "+" + m.coins), mk("small", null, (m.prog || 0) + "/" + m.goal));
        row.append(txt, rw); mc.appendChild(row);
    });
    wrap.appendChild(mc);
    // earnings today + rules
    const ec = mk("section", "credit-card credit-earn"), today = gameCoinsOn(bank.ledger(), dayKey(now));
    const eh = mk("header", "credit-ch"); eh.append(mk("b", null, "Coins from games today"), mk("small", null, fmt(today)));
    ec.append(eh, mk("p", "credit-rule", "Placement and game length earn 8–60 credits. Up to 20 multiplayer results per UTC day, at least 45 seconds apart."));
    wrap.appendChild(ec);
    // history
    const hc = mk("details", "credit-card credit-hist"); hc.appendChild(mk("summary", null, "Credit history"));
    const LBL = { game: "Game", daily: "Daily login", mission: "Mission", skin: "Store" };
    const lines = bank.ledger().filter(l => l.d || l.kind === "missions").slice(-25).reverse();
    if (!lines.length) hc.appendChild(mk("p", "credit-rule", "Nothing yet. Finish a game or claim your daily bonus."));
    lines.forEach(l => {
        const r = mk("div", "credit-hl"), dt = new Date(l.t);
        r.append(mk("small", null, dt.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + " " + dt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })),
            mk("span", null, (LBL[l.kind] || l.kind) + (l.info ? " · " + l.info : "")),
            mk("b", l.d > 0 ? "plus" : l.d < 0 ? "minus" : "", l.d ? (l.d > 0 ? "+" : "") + fmt(l.d) : "·"));
        hc.appendChild(r);
    });
    hc.appendChild(mk("p", "credit-rule", "Credits are linked to this anonymous login. History stays in this browser. Clearing site data can lose access."));
    wrap.appendChild(hc);
    return wrap;
}
async function doClaim(btn) {
    if (btn) btn.disabled = true;
    const res = await bank.apply("daily:" + dayKey(), "daily", (w, x) => claimDaily(w, x.now, x.log));
    if (res.ok && !res.dup) { X.sfx("coin"); X.toast("Daily bonus: +" + res.result.coins + " credits (day " + res.result.streak + ")"); }
    else if (!res.ok) { X.toast(res.error); if (btn) btn.disabled = false; }

    if ($("rewards") && !$("rewards").classList.contains("hidden")) fillRewards();
    renderDaily();
    return res;
}
function rollToday() { bank.refresh(); }

/* ---------- the daily-bonus sheet (once a day, on the home screen) ---------- */
function renderDaily() {
    const box = $("dailyBody"); if (!box) return;
    const st = loginState(bank.get(), Date.now()); box.innerHTML = "";
    box.append(mk("p", "dl-sub", st.claimed ? "See you tomorrow for day " + (st.streak + 1) + "." : st.lost ? "You missed a day, so your streak starts again." : st.streak > 1 ? "Day " + st.streak + " in a row. Keep it going!" : "Log in every day: the 7th day pays 100."), streakTrack(st, true));
    const b = $("dailyClaim"); b.textContent = st.claimed ? "Claimed ✔" : "Claim +" + st.coins; b.disabled = st.claimed;
}
export function maybeShowDaily() {
    if (X.inRoom() || !X.hasName()) return;
    if (!bank.ready() || loginState(bank.get(), Date.now()).claimed) return;
    try { if (sessionStorage.getItem("aap_daily_seen") === dayKey()) return; sessionStorage.setItem("aap_daily_seen", dayKey()); } catch (e) {}
    renderDaily(); X.openOverlay("daily");
}

export function initCredits(ctx) {
    X = Object.assign(X, ctx);
    if (X.setLook) { const look = publicLook(bank.get()); X.setLook(look); }
    window.openRewards = openRewards;
    /* the coin counters (menu CREDIT, lobby chip) show the balance and open the Daily rewards popup; the Store has its own buttons */
    window.openCredits = () => { X.sfx("click"); openRewards(); };
    window.claimDailyCredits = async () => { const r = await doClaim(); if (r.ok) setTimeout(() => X.closeOverlay("daily"), motionOK() ? 900 : 200); };
    ["rewards", "daily"].forEach(id => { const o = $(id); if (o) o.addEventListener("click", e => { if (e.target === o) X.closeOverlay(id); }); });
    bank.onChange(() => { X.setLook?.(publicLook(bank.get())); renderChips(true);  if (rwOpen()) fillRewards(); });
    renderChips(false); rollToday();
}
