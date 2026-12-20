import {randomInt} from 'node:crypto';
import {newMatch,act,autoMove,actorOf,standings,clashOf,clashTotal,charRoles,pickerOf,sideOf,sidesOf,buildDb,DRAFT_RULES as R} from './draft.js';
import {pool as CHARS} from './pool.js';
import {resultOf,resultToDb} from '../result.js';

const db=buildDb(), rarity=id=>db[id].r, keys=['L','R'];
const requireThat=(condition,message)=>{ if (!condition) throw new Error(message); };
const active=d=>Array.from({length:8},(_,i)=>i+1).filter(p=>d['player'+p]&&!d['player'+p].left);

export class Match {
    constructor(d,uid,now) {
        const seats=active(d);
        requireThat(d.gameType==='draft' && (d.status==='waiting'||d.draft?.phase==='over'),'Already in progress.');
        requireThat(d['player'+d.host]?.uid===uid && seats.includes(d.host),'The host starts the draft.');
        requireThat(seats.length>=2,'Invite a second player.');
        const series=[...new Set(Object.values(d.animes||{}))];
        requireThat(series.length && series.every(k=>typeof k==='string'&&Object.hasOwn(CHARS,k)),'Check the series selection.');
        const pool=series.flatMap(k=>CHARS[k].map(row=>row[0]));
        const type=d.draftType==='auction'?'auction':'build';
        const sides=sidesOf(d,seats);
        if(type==='build'){
            const n=Number(d.draftFmt||1);
            requireThat(n>=1&&n<=4&&sides.L.length===n&&sides.R.length===n,'Fill both sides.');
        }
        requireThat(pool.length>=(type==='build'?14:seats.length*R.slots),'Select more series.');
        this.seats=Object.fromEntries(seats.map(p=>[p,d['player'+p].uid]));
        this.initial={gameType:'draft',animes:series,draftType:type,draftFmt:d.draftFmt||1,draftRoles:d.draftRoles||'auto'};
        for (const p of seats) this.initial['player'+p]={uid:this.seats[p],name:d['player'+p].name};
        this.unattended={};
        this.s=newMatch({mid:now,type,series,pool,sides,players:seats,classic:d.draftRoles==='classic',
            now,rarity,rnd:()=>randomInt(0x100000000)/0x100000000});
        this.changed=now;
        this.awaySince=null;
    }
    present(d,p){
        return !!d['player'+p] && d['player'+p].uid===this.seats[p] && !d['player'+p].left && d.presence?.['p'+p]!==false;
    }
    apply(d,a,now,force=false){
        const error=act(this.s,a,{now,present:p=>this.present(d,p),rarity,force});
        requireThat(!error,error);
        this.changed=now;
        this.awaySince=null;
    }
    advance(d,now){
        const s=this.s, before=s.evn;
        if(s.phase==='pick'){
            for(const side of keys){
                if(!s.cur[side]) continue;
                const p=pickerOf(s,side,seat=>this.present(d,seat));
                if(this.present(d,p)) delete this.unattended[side];
                else this.unattended[side]??=now+(!d['player'+p]||d['player'+p].left?R.leftMs:R.awayMs);
                if(now>=Math.min(s.dl[side],this.unattended[side]??Infinity)){
                    this.apply(d,autoMove(s,db,side),now,true);
                    delete this.unattended[side];
                }
            }
        } else if(s.phase==='clash'){
            if(now>=s.clash.at+clashTotal()+400) this.apply(d,{k:'end'},now,true);
        } else if(s.phase!=='over'){
            const p=actorOf(s);
            if(this.present(d,p)) this.awaySince=null;
            else {
                this.awaySince??=now;
                const gone=!d['player'+p]||d['player'+p].left;
                if(now-this.awaySince>=(gone?R.leftMs:R.awayMs)) this.apply(d,autoMove(s,db),now,true);
            }
        }
        return s.evn!==before;
    }
    move(d,uid,a,now){
        const s=this.s;
        const by=active(d).find(p=>d['player'+p].uid===uid && this.seats[p]===uid);
        requireThat(by && this.present(d,by),'Seat unavailable.');
        requireThat(a.mid===s.mid && ['place','reroll','bid','pass'].includes(a.k),'Invalid move.');
        if(s.type==='build'){
            const side=sideOf(s,by);
            requireThat(side && a.card===s.cur[side] && s.dl[side]>now,'This pick has ended.');
        } else requireThat(a.evn===s.evn,'This bid has ended.');
        if(a.k==='place') requireThat(Number.isInteger(a.slot)&&a.slot>=0&&a.slot<R.slots,'Invalid slot.');
        if(a.k==='bid') requireThat(Number.isInteger(a.amount)&&a.amount>0&&a.amount<=R.budget,'Invalid amount.');
        this.apply(d,{by,k:a.k,slot:a.slot,amount:a.amount},now);
        if(s.type==='build') delete this.unattended[sideOf(s,by)];
    }
    envelope() {
        const {mid,phase,type,sides,players,evn}=this.s;
        const draft={mid,phase,type,evn,...(sides?{sides}:{players})};
        const patch={draft,matchId:mid,status:'playing'};
        if (phase==='over'){
            draft.final=standings(this.s,db).map(({key,players,place,total})=>({key,players,place,total}));
            patch.lastResult=resultToDb(resultOf({...this.initial,...patch},undefined,this.changed));
        }
        return patch;
    }
    view(d,uid){
        const me=active(d).find(p=>d['player'+p].uid===uid);
        requireThat(me,'Join a seat first.');
        const {deck,gone,rar,...visible}=this.s;
        const s=structuredClone(visible);
        s.changed=this.changed;
        s.me=me;
        s.side=this.seats[me]===uid?sideOf(s,me):'';
        if(s.phase==='pick'){
            s.pickers={};
            for(const k of keys){
                if(k!==s.side) s.team[k]=s.team[k].map(id=>id?-1:0);
                s.pickers[k]=pickerOf(s,k,p=>this.present(d,p));
            }
        }
        if(s.phase==='clash'||s.phase==='over'){
            s.final=standings(this.s,db);
            if(s.type==='build') {
                s.battle=clashOf(this.s,db);
                for(const row of s.battle.rows) for(const k of keys){
                    const entry=row[k];
                    entry.stats=charRoles(entry.c,s.rs,s.mixed).map(v=>v.score);
                    delete entry.c;
                }
            }
        }
        return s;
    }
}
