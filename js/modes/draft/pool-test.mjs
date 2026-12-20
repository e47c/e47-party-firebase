// Run offline. Compare the shared catalogue and each referee deck with the Draft edition.
import {buildDb,initDraft,draftLoad,charRoles} from './draft.js';
import {Match} from './referee.mjs';
import {pool,extraGrades} from './pool.js';
import {CHARS,RARITIES} from './data.js';
import {portraits} from './portraits.js';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const local=f=>new URL(f,import.meta.url);
const read=f=>JSON.parse(readFileSync(local(f),'utf8'));
const packs=read('../../../packs.json'),pop=read('../../../data/draft-pop.json'), ratings=read('ratings.json');
globalThis.window={};globalThis.fetch=async()=>({ok:true,json:()=>pop});
initDraft({loadPacks:async()=>packs});
const shared=await draftLoad(), db=buildDb(pop,packs);
assert.deepEqual(Object.keys(shared).sort(),Object.values(CHARS).flat().map(([id])=>String(id)).sort());
assert.equal(Object.keys(db).length,Object.keys(shared).length+Object.keys(extraGrades).length);
assert.equal(Object.keys(db).length,Object.keys(ratings).length);
const empty=[];
for(const [i,c] of Object.entries(db)){
 assert.equal(RARITIES[c.r].key,ratings[i].tier);
 if(portraits[i])assert(existsSync(local('../../../'+portraits[i])));
 else if(!c.img)empty.push([i,c.n]);
 for(const [rs,mixed] of [[c.s,false],['classic',true],['classic',false],['mixed',true]]){
  const roles=charRoles(c,rs,mixed);
  assert.equal(roles.length,6);assert(roles.every(v=>Number.isFinite(v.score)&&v.raw>=1&&v.raw<=100),c.n);
 }
}
for(const [series,rows] of Object.entries(pool)){
 for(const draftType of ['build','auction']){
  const d={gameType:'draft',host:1,status:'waiting',draftType,draftFmt:1,animes:[series],player1:{uid:'a',name:'A'},player2:{uid:'b',name:'B'}};
  const m=new Match(d,'a',1000),s=m.s;
  const shown=s.cur?Object.values(s.cur):[s.lot.c];
  assert.deepEqual(new Set([...s.deck,...shown]),new Set(rows.map(r=>r[0])));
  assert(!m.view(d,'a').deck);
 }
}
console.log('Verified',Object.keys(shared).length,'shared,',Object.keys(extraGrades).length,'Draft-only,',Object.keys(db).length*4,'role combinations,',Object.keys(pool).length*2,'server decks. No image path:',empty);
