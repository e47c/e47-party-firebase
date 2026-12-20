import assert from 'node:assert/strict';
import {Match} from './referee.mjs';
import {actorOf, pickerOf, DRAFT_RULES as R, clashTotal} from './draft.js';

for(const draftType of ['build','auction']) for(const n of [2,4,8]){
    let now=100000;
    const d={gameType:'draft',host:1,status:'waiting',draftType,draftFmt:n/2,animes:n===2?['onepiece']:['naruto','onepiece'],draftRoles:n===8?'classic':'auto',presence:{}};
    for(let p=1;p<=n;p++) d['player'+p]={uid:'u'+p,name:'Player '+p};
    assert.throws(()=>new Match(d,'u2',now));
    const m=new Match(d,'u1',now),s=m.s;
    assert.equal(s.rs,n===2?'onepiece':n===4?'mixed':'classic');
    const view=m.view(d,'u2');
    assert(!view.deck&&!view.rar&&!view.gone);
    assert.throws(()=>m.view(d,'unknown'));
    const by=p=>'u'+p;
    const action=(p,a)=>m.move(d,by(p),{evn:s.evn,mid:s.mid,...a},++now);
    if(draftType==='build'){
        const card=s.cur.L;
        assert.throws(()=>action(2,{k:'place',card,slot:0,by:1}));
        assert.throws(()=>action(1,{k:'place',card,slot:1.1}));
        action(1,{k:'reroll',card});
        assert.throws(()=>action(1,{k:'reroll',card:s.cur.L}));
        assert.throws(()=>action(1,{k:'place',card,slot:0}));
        const first=s.cur.L;
        d.presence.p1=false;
        const someone=p=>d.presence['p'+p]!==false;
        if(n>2) assert.notEqual(m.view(d,'u2').pickers.L,1);
        now+=R.pickSec*1000;
        assert.throws(()=>action(1,{k:'place',card:first,slot:4}));
        m.advance(d,now);
        assert.equal(s.team.L[0],first);
        assert.equal(m.view(d,'u2').team.L[0],-1);
        assert.equal(m.view(d,'u1').team.L[0],first);
        assert(!m.envelope().draft.team);
        d.presence.p1=true;
        for(let slot=1;slot<6;slot++) for(const side of ['L','R']){
            const pick=pickerOf(s,side,someone);
            action(pick,{k:'place',slot,card:s.cur[side],score:9999});
        }
        assert.equal(s.phase,'clash');
        assert.equal(m.view(d,'u1').battle.rows.length,6);
        now+=clashTotal()+400;
        m.advance(d,now);
    } else {
        assert.throws(()=>action(2,{k:'bid',amount:1,by:1}));
        for(const amount of [-1,0,1.5,26,'4'])assert.throws(()=>action(1,{k:'bid',amount}));
        action(1,{k:'bid',amount:2});
        assert.throws(()=>action(2,{k:'bid',amount:2}));
        d.presence.p2=false;
        m.advance(d,now);
        now+=R.awayMs;
        assert(m.advance(d,now));
        d.presence.p2=true;
        let safety=0, dropped=false;
        while(s.phase!=='over'){
            assert(++safety<500);
            const p=actorOf(s);
            if(s.phase==='won'){
                if(!dropped){
                    d.presence['p'+p]=false;
                    m.advance(d,now);now+=R.awayMs;
                    assert(m.advance(d,now));
                    d.presence['p'+p]=true;dropped=true;
                }else action(p,{k:'place',slot:s.team['p'+p].indexOf(0)});
            } else action(p,s.lot.hi?{k:'pass'}:{k:'bid',amount:1});
        }
        const final=m.view(d,'u2').final;
        for(const t of final) {
            assert(t.ids.length===6&&t.ids.every(Boolean));
            assert.equal(t.total,t.rows.reduce((sum,r)=>sum+r.score+[8,6,4,2,0][r.rar],0));
        }
    }
    const {draft,lastResult}=m.envelope();
    assert.equal(draft.phase,'over');
    assert.equal(lastResult.players.length,n);
    assert.equal(lastResult.mode,'draft');
    assert.throws(()=>action(1,{k:'end',force:true}));
    console.log('PASS',draftType,n,'players including disconnect and reconnect');
}

// A wholly offline side places its first free role once per absence interval.
const room={gameType:'draft',status:'waiting',host:1,player1:{uid:'a'},player2:{uid:'b'},animes:['jjk'],presence:{p2:false}};
const m=new Match(room,'a',100);
assert(!m.advance(room,100));
assert(!m.advance(room,100+R.awayMs-1));
assert(m.advance(room,100+R.awayMs));
assert(m.s.team.R[0]>0&&!m.s.team.R[1]&&!m.s.team.L[0]);
room.presence.p2=true;
assert(!m.advance(room,100+2*R.awayMs));
console.log('PASS Build offline grace period');
