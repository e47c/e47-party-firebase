// Copied from the Pages rules at 7c7fcc2. Only the shuffle's entropy source changes.
import {randomInt} from 'node:crypto';
const arr = v=>Array.isArray(v)?v:Object.values(v||{});
const UNO_SP={f:true,t:true,u:true,e:true};
const unoShuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function unoDealState(cards, anime, seats, names, round) {
    const draw = unoShuf(cards.map((c, i) => i)), hands = {};
    seats.forEach(p => { hands["p" + p] = draw.splice(0, 7); });
    const first = draw.splice(draw.findIndex(i => cards[i].k === "a"), 1)[0];   // the opening card is always an attribute card
    return { cards: cards, anime: anime, seats: seats, names: names, hands: hands, draw: draw, disc: [first], turn: seats[0], dir: 1,
        color: cards[first].s, drew: null, bonus: null, frozen: {}, fzk: null, fx: null, peek: null, ev: null, fin: null, winner: null, out: [], places: null, pend: 0,
        phase: "play", round: round, n: 1, msg: "Game on! " + names["p" + seats[0]] + " starts." };
}
const unoTop = u => u.cards[u.disc[u.disc.length - 1]];
const unoIsOut = (u, p) => arr(u.out).map(Number).includes(Number(p));
const unoLive = u => u.seats.filter(p => !unoIsOut(u, p));
/* k seats after p in the current direction. Players who already finished are not at the table any more. */
const unoNext = (u, p, k) => {
    const n = u.seats.length, out = arr(u.out).map(Number);
    if (u.seats.every(s => out.includes(s))) return p;
    let i = u.seats.indexOf(p), t = p;
    for (let s = 0; s < k; s++) { let g = 0; do { i = (((i + u.dir) % n) + n) % n; t = u.seats[i]; } while (out.includes(t) && ++g < n); }
    return t;
};
/* Who plays next: k seats after p, but a FROZEN player is skipped and loses one of their frozen turns each time.
   u.fzk["p<n>"] = which Freeze card froze them; it stays until they actually get the turn back, so the card's effect over the page
   lasts through both lost turns (the first one is lost the moment the card is played). */
function unoAdv(u, p, k, notes) {
    u.frozen = u.frozen || {};
    let t = unoNext(u, p, k), guard = 0;
    while ((u.frozen["p" + t] || 0) > 0 && guard++ < 40 && unoLive(u).length > 1) {
        u.frozen["p" + t]--;
        const m = u.names["p" + t] + " is frozen and loses a turn!" + (u.frozen["p" + t] > 0 ? " (" + u.frozen["p" + t] + " more)" : "");
        if (notes) notes.push(m); else u.msg = (u.msg || "") + " " + m;
        t = unoNext(u, t, 1);
    }
    if (u.fzk && u.fzk["p" + t]) delete u.fzk["p" + t];      // the frozen player is up again: both lost turns are over, the freeze's effect can end
    return t;
}
function unoCan(u, hand, ci) {
    const c = u.cards[ci], t = unoTop(u);
    if (u.pend > 0) return c.k === "d";       // a Draw-2 stack is running: only another +2 passes it on
    if (c.k === "w") return true;
    if (c.k === "x") return !hand.some(h => { const o = u.cards[h]; return o.k !== "w" && o.k !== "x" && o.s === u.color; });   // +4 only when you hold no card of the active colour
    if (c.sp && t.k === c.k) return false;   // a special card can't be countered by the same kind of special (by anyone, even the same player)
    return c.s === u.color || (t.k === c.k && (c.k !== "a" || t.v === c.v));
}
function unoDraw(u, p, n) {
    const h = u.hands["p" + p];
    for (let i = 0; i < n; i++) {
        if (!u.draw.length) { const keep = u.disc.pop(); u.draw = unoShuf(u.disc.filter(i => u.spReuse || !u.cards[i].sp)); u.disc = [keep]; }   // used special cards only go back into the draw pile when the room plays them as reusable
        if (!u.draw.length) break;
        h.push(u.draw.pop());
    }
}
/* The round is over once at most one player still holds cards: the last one takes the last place. */
function unoEnd(u, tail) {
    unoLive(u).sort((a, b) => (tail || []).indexOf(a) - (tail || []).indexOf(b)).forEach(p => u.out.push(p));
    u.phase = "over"; u.places = u.out.slice(); u.winner = u.places[0]; u.pend = 0; u.bonus = null; u.drew = null; u.fx = null;
    u.wins = u.wins || {}; u.wins["p" + u.winner] = (Number(u.wins["p" + u.winner]) || 0) + 1;
    u.msg = u.names["p" + u.winner] + " wins the round! Final ranking: " + u.places.map((p, i) => (i + 1) + ". " + u.names["p" + p]).join("  ");
}
/* players who left during the round can never finish: the host settles the ranking when only one present player is still in */
function unoSettle(u, gone) {
    gone = (gone || []).map(Number);
    const live = unoLive(u), stay = live.filter(p => !gone.includes(p));
    if (u.phase !== "play" || stay.length > 1 || live.length < 2) return false;
    const left = live.filter(p => gone.includes(p)).sort((a, b) => u.hands["p" + a].length - u.hands["p" + b].length);
    unoEnd(u, stay.concat(left)); u.n++; u.ev = { id: u.n, t: "o" };
}
function unoDoPlay(u, p, ci, col, tg) {
    const h = u.hands["p" + p] || [];
    if (u.phase !== "play" || u.turn !== p || unoIsOut(u, p) || !h.includes(ci) || (u.drew != null && u.drew !== ci) || !unoCan(u, h, ci)) return false;
    const c = u.cards[ci], wild = c.k === "w" || c.k === "x", sp = !!UNO_SP[c.k], nm = u.names["p" + p], nx = unoNext(u, p, 1), notes = [];
    tg = Number(tg) || 0;
    if (c.k === "t" && h.length > 1 && (tg === p || !unoLive(u).includes(tg))) return false;      // swap needs a valid target still in the round
    const duel = unoLive(u).length === 2;
    h.splice(h.indexOf(ci), 1); u.disc.push(ci); u.drew = null; u.bonus = null;
    u.color = wild ? Math.max(0, Math.min(u.anime.length - 1, Number(col) || 0)) : c.s;
    const finished = !h.length;
    if (finished) { u.out.push(p); if (u.out.length === 1) u.fin = { ci: ci, sp: sp ? 1 : 0 }; }
    let msg = nm + " played " + c.n, victim = 0;
    if (c.k === "s") { victim = nx; msg += ". " + u.names["p" + nx] + " is skipped!"; u.turn = unoAdv(u, p, 2, notes); }
    else if (c.k === "r") { u.dir *= -1; msg += ". Direction reversed!"; u.turn = duel && !finished ? p : unoAdv(u, p, 1, notes); }
    else if (c.k === "d") {
        u.pend += 2; u.turn = unoAdv(u, p, 1, notes); victim = u.turn;
        msg += ". Draw-2 stack is now +" + u.pend + "! " + u.names["p" + u.turn] + " must stack a +2 or draw " + u.pend + ".";
    }
    else if (c.k === "x") { victim = nx; unoDraw(u, nx, 4); msg += ". " + u.names["p" + nx] + " draws 4!"; u.turn = unoAdv(u, p, 2, notes); }
    else if (c.k === "f") { victim = nx; u.frozen = u.frozen || {}; u.frozen["p" + nx] = (u.frozen["p" + nx] || 0) + 2; u.fzk = u.fzk || {}; u.fzk["p" + nx] = c.sk + "_" + c.k; msg += (c.ab ? " (" + c.ab + ")" : "") + ". " + u.names["p" + nx] + " is FROZEN for 2 turns!"; u.turn = unoAdv(u, p, 1, notes); }
    else if (c.k === "u") { victim = nx; unoDraw(u, nx, 5); msg += (c.ab ? " (" + c.ab + ")" : "") + ". " + u.names["p" + nx] + " draws 5!"; u.turn = unoAdv(u, p, 2, notes); }
    else if (c.k === "t") {
        if (h.length) { victim = tg; const mine = h; u.hands["p" + p] = u.hands["p" + tg]; u.hands["p" + tg] = mine; msg += (c.ab ? " (" + c.ab + ")" : "") + ". Hands swapped with " + u.names["p" + tg] + "!"; }
        u.turn = unoAdv(u, p, 1, notes);
    }
    else if (c.k === "e") {         // Future Sight: see the NEXT player's hand, then play one more card (or end the turn)
        victim = nx; msg += (c.ab ? " (" + c.ab + ")" : "") + ". " + nm + " reads " + u.names["p" + nx] + "'s hand";
        if (finished) u.turn = unoAdv(u, p, 1, notes); else { u.turn = p; u.bonus = p; msg += " and gets one more play!"; }
    }
    else u.turn = unoAdv(u, p, 1, notes);
    if (wild) msg += " Colour: " + u.anime[u.color] + ".";
    if (notes.length) msg += " " + notes.join(" ");
    if (finished) msg += " " + nm + " is out of cards and finishes #" + u.out.length + "!";
    u.n++; u.msg = msg;
    u.ev = { id: u.n, t: "p", p: p, ci: ci, k: c.k, to: victim, dc: ({ x: 4, u: 5 })[c.k] || 0, stk: c.k === "d" ? u.pend : 0, col: u.color, fin: finished ? u.out.length : 0 };
    if (finished && unoLive(u).length <= 1) { unoEnd(u); return; }
    if (finished && u.turn === p) u.turn = unoAdv(u, p, 1);
    const id = (u.round || 1) + ":" + u.n;
    if (sp) u.fx = { id: id, ci: ci, p: p, to: nx, sw: c.k === "t" ? tg : 0 };
    if (c.k === "e") u.peek = { id: id, p: p, to: nx, t: Date.now() };
}
function unoDoDraw(u, p) {
    const h = u.hands["p" + p];
    if (u.phase !== "play" || u.turn !== p || unoIsOut(u, p) || u.drew != null || u.bonus === p) return false;   // the Future Sight extra is a play, not a draw
    const before = h.length;
    if (u.pend > 0) {               // can't (or won't) stack: take the whole stack and lose the turn
        const n = u.pend; unoDraw(u, p, n); u.pend = 0;
        u.msg = u.names["p" + p] + " takes the Draw-2 stack: +" + n + " cards!"; u.n++; u.ev = { id: u.n, t: "d", p: p, dc: h.length - before, stk: n };
        u.turn = unoAdv(u, p, 1); return;
    }
    unoDraw(u, p, 1);
    u.msg = u.names["p" + p] + " drew a card."; u.n++; u.ev = { id: u.n, t: "d", p: p, dc: h.length - before };
    if (h.length === before || !unoCan(u, h, h[h.length - 1])) u.turn = unoAdv(u, p, 1); else u.drew = h[h.length - 1];
}
function unoDoPass(u, p) {
    if (u.phase !== "play" || u.turn !== p || (u.drew == null && u.bonus !== p)) return false;
    u.msg = u.names["p" + p] + (u.bonus === p ? " keeps the extra play and ends the turn." : " passed."); u.drew = null; u.bonus = null; u.turn = unoAdv(u, p, 1); u.n++;
}
/* an away / departed player's turn is skipped; a running Draw-2 stack lands on them */
function unoSkipTurn(u, p, why) {
    if (u.phase !== "play" || u.turn !== p) return false;
    u.drew = null; u.bonus = null; let extra = "";
    if (u.pend > 0) { unoDraw(u, p, u.pend); extra = " They take the +" + u.pend + " stack."; u.pend = 0; }
    u.msg = u.names["p" + p] + why + extra; u.turn = unoAdv(u, p, 1); u.n++; u.ev = { id: u.n, t: "s", p: 0, to: p };
}

export {unoDealState,unoCan,unoLive,unoSkipTurn,unoSettle,unoDoPlay,unoDoDraw,unoDoPass};
