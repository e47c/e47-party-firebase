import assert from 'node:assert/strict';
import {Room} from './match.mjs';

const keys=['onepiece','naruto','bleach','jjk'];
function setup(count){
 const r=new Room({keys,count,mode:'classic'});
 const people=Array.from({length:count},(_,i)=>r.member(r.join('P'+(i+1))));
 people.forEach(m=>r.action(m,{kind:'ready'}));
 const start={kind:'start',n:0,round:0};
 assert.throws(()=>r.action(people[1],start));
 r.action(people[0],start);
 return r;
}
function command(r,seat,kind,extra={}){
 r.action(r.members[seat-1],{n:r.state.n,round:r.state.round,kind,...extra})
}
for(const n of [2,4,8]){
 const r=setup(n);
 const [one,two]=r.members;
 assert.throws(()=>r.member(''));
 assert.throws(()=>r.join('new'));
 const v=r.view(one);
 for(const k of ['hands','draw','cards','token','seats'])assert.ok(!(k in v));
 assert(!JSON.stringify(v).includes(two.token));
 assert.deepEqual(v.hand,r.state.hands.p1);
 assert( r.view(two).hand.every(id=>!v.hand.includes(id)));
 assert.throws(()=>command(r,2,'draw'));
 assert.throws(()=>command(r,1,'play',{id:r.view(two).hand[0]}));
 assert.throws(()=>command(r,1,'pass'));
 assert.throws(()=>command(r,2,'skip'));
 assert.throws(()=>command(r,1,'play',{id:-1}));
 assert.throws(()=>r.action(one,{kind:'draw',n:0,round:1}));
 assert.throws(()=>command(r,1,'react',{emoji:'invalid'}));
 assert.equal(r.state.n,1);
 command(r,1,'draw',{winner:2,draw:[77],phase:'over',hand:[]});
 assert.equal(r.state.winner,null);
 assert.equal(r.state.hands.p1.length,8);
 assert.throws(()=>r.action(one,{kind:'draw',n:1,round:1}));
 const leaving=r.state.turn;
 command(r,leaving,'leave');
 assert.throws(()=>r.member(r.members[leaving-1].token));
 if(n===2){
  assert.equal(r.state.phase,'over');assert.notEqual(r.state.winner,leaving);
 }else assert.notEqual(r.state.turn,leaving);
 console.log(n+' seats passed private views, command checks and departure');
}
// Use isolated fixtures for effects that require exact hands and draw order.
function preset(...kinds){
 const r=setup(4),u=r.state;
 const ids=Object.fromEntries(['a','w','x','d','e','t','u'].map(k=>[k,u.cards.findIndex(c=>c.k===k&&c.s===0)]));
 u.disc=[ids.a];u.color=0;
 u.hands.p1=kinds.map(k=>ids[k]);
 return {r,u,ids,play:(k,extra={})=>command(r,1,'play',{id:ids[k],...extra})}
}
{
 const {r,u,play}=preset('x','e');
 assert.throws(()=>play('x',{col:1}));
 play('e');assert.deepEqual(r.view(r.members[0]).peek.ids,u.hands.p2);
 assert.equal(r.view(r.members[1]).peek,null);
 assert.throws(()=>command(r,1,'draw'));
 command(r,1,'pass');assert.equal(r.view(r.members[0]).peek,null)
}
{
 const {r,u,play}=preset('t','d','w');
 assert.throws(()=>play('t',{target:1}));
 assert.throws(()=>play('t',{target:9}));
 assert.throws(()=>play('w',{col:-1}));
 assert.throws(()=>play('w',{col:4}));
 u.pend=4;
 assert.throws(()=>play('w',{col:0}));
 play('d');assert.equal(u.pend,6);
 r.members[1].seen=0;r.tick();
 command(r,3,'skip');
 assert.equal(u.hands.p2.length,13);assert.equal(u.pend,0);
}
{
 const {r,u,play}=preset('u','d');
 play('u');assert.equal(u.hands.p2.length,12);assert.equal(u.turn,3);
 const before=u.n;command(r,2,'react',{emoji:'👏'});
 assert.equal(u.n,before);
}
console.log('Special validation, private Future Sight, penalties and away skip passed');
