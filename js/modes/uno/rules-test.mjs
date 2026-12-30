import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as engine from './rules.mjs';
import {deck,series} from './deck.js';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const legacy=read('../../game.js');
const source=legacy.slice(legacy.indexOf('const unoShuf ='),legacy.indexOf('async function unoTx('));
// Only the checked-in legacy functions. No network or user input.
const names=Object.keys(engine);
const old=Function('arr','UNO_SP',source+'; return {' + names + '}')(x=>x||[],{f:1,t:1,u:1,e:1});
const roster=JSON.parse(read('roster.json'));
const extract=name=>{
 const start=legacy.indexOf('const '+name+' =');
 return legacy.slice(start,legacy.indexOf('\n};',start)+3);
};
const legacyDeck=Function('HB_SERIES','unoFindImg',
 extract('UNO_DECKS')+'\n'+extract('UNO_SPECIAL')+'\n'+
 legacy.slice(legacy.indexOf('function unoBuildCards('),legacy.indexOf('const unoDeckKey ='))+
 ';return unoBuildCards')(Object.fromEntries(Object.keys(series).map(k=>[k,{label:series[k]}])),()=>null);
const properties=({k,n,v,s,sp})=>[k,n,v,s,!!sp];
const all=Object.keys(series);
assert.deepEqual(deck(roster,all).map(properties),legacyDeck(all,[]).map(properties));
console.log('All 279 deck entries match the shipped card identities, suits and attributes');
const seen=new Set();
let n=0, rounds=0, long=0;
for(const count of [2,4,8]) for(const reuse of [false,true])for(let iteration=0;iteration<8;iteration++){
 const seats=Array.from({length:count},(_,i)=>i+1);
 const keys=Object.keys(series).slice(iteration%2,iteration%2+(iteration%2?8:4));
 const cards=deck(roster,keys), labels=keys.map(k=>series[k]);
 assert.equal(cards.length,31*keys.length);
 const s=engine.unoDealState(cards,labels,seats,Object.fromEntries(seats.map(i=>['p'+i,'Seat '+i])),1);
 s.spReuse=reuse;
 assert.equal(s.turn,1);assert.equal(cards[s.disc[0]].k,'a');
 assert(seats.every(p=>s.hands['p'+p].length===7));
 for(let step=0;step<4000&&s.phase==='play';step++){
   const p=s.turn,h=s.hands['p'+p],move=h.find(i=>(s.drew==null||s.drew===i)&&engine.unoCan(s,h,i));
   const op=move!=null?'unoDoPlay':s.bonus||s.drew!=null?'unoDoPass':'unoDoDraw';
   const args=[p,move,step%labels.length,engine.unoLive(s).find(i=>i!==p)];
   if(move!=null)seen.add(cards[move].k);
   for(const i of h)assert.equal(engine.unoCan(s,h,i),old.unoCan(s,h,i));
   // Shuffles have independent randomness. Compare each move until recycling.
   const other=s.draw.length>=Math.max(5,s.pend)?{...structuredClone({...s,cards:null}),cards}:null;
   assert.notEqual(engine[op](s,...args),false);
   if(other){
     old[op](other,...args);
     if(other.peek){other.peek.t=s.peek.t}
     assert.deepEqual(s,other);
   }
   const ids=[...s.draw,...s.disc,...Object.values(s.hands).flat()];
   assert.equal(ids.length,new Set(ids).size);n++;
 }
 if(s.phase!=='over'){long++;continue}assert.equal(s.places.length,count);rounds++;
}
assert.equal(seen.size,10);
assert(rounds>0);console.log({rounds,long,moves:n,actions:[...seen]});
