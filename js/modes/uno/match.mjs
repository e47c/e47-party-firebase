import {randomBytes,randomInt} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {deck,series} from './deck.js';
import {unoDealState,unoCan,unoLive,unoSkipTurn,unoSettle,unoDoPlay,unoDoDraw,unoDoPass} from './rules.mjs';
const roster=JSON.parse(readFileSync(new URL('roster.json',import.meta.url)));
const check=(yes,why='Move refused')=>{if(!yes)throw Error(why)};
const names=['Haru','Kira','Sora','Ren','Yuki','Mika','Rin'];
export const reactions=['🔥','⚡','👏','😱','😂','💀'];
export class Room{
 constructor(opt){
  check(Number.isInteger(opt.count)&&opt.count>=2&&opt.count<=8,'Choose 2–8 seats');
  check(['classic','chaos'].includes(opt.mode)&&Array.isArray(opt.keys)&&opt.keys.length>=4&&opt.keys.length<=(opt.mode==='classic'?4:8)&&new Set(opt.keys).size===opt.keys.length&&opt.keys.every(k=>typeof k==='string'&&Object.hasOwn(series,k)),'Check series selection');
  this.keys=opt.keys;this.limit=opt.count;this.reuse=opt.reuse===true;
  this.members=[];this.revision=0;this.serial=0;this.last=Date.now();
 }
 join(name,bot=false){
  check(!this.state&&this.members.length<this.limit,'Seats unavailable');
  const p=this.members.length+1,token=randomBytes(24).toString('hex');
  this.members.push({p,token,name:String(name||'Player '+p).replace(/[\x00-\x1f]/g,'').trim().slice(0,18)||'Player '+p,bot,seen:Date.now(),ready:bot,away:false});
  this.revision++;
  return token;
 }
 member(token){
  const m=this.members.find(x=>x.token===token&&!x.left&&!x.bot);
  check(m,'Seat unavailable');return m;
 }
 deal(){
  const people=this.members.filter(x=>!x.away&&!x.left);
  check(people.length>=2&&people.every(x=>x.ready),'Wait for the players to load');
  const u=unoDealState(deck(roster,this.keys),this.keys.map(k=>series[k]),people.map(x=>x.p),
   Object.fromEntries(people.map(x=>['p'+x.p,x.name])),(this.state?.round||0)+1);
  u.spReuse=this.reuse;u.wins=this.state?.wins||{};
  this.state=u;this.changed();
 }
 changed(){
  this.revision++;
  const effect=this.state?.ev;
  this.nextBot=Date.now()+(effect?.id===this.state?.n&&effect?.k&&effect.k!=='a'?2980:1600);
 }
 get host(){return this.members.find(m=>!m.left&&!m.bot&&!m.away)?.p}
 settle(){
  const u=this.state;
  if(u?.phase!=='play')return;
  const gone=this.members.filter(x=>x.left).map(x=>x.p);
  if(!gone.length)return;
  if(unoSettle(u,gone)!==false){this.changed();return}
  for(let i=0;i<8&&gone.includes(u.turn);i++){
   unoSkipTurn(u,u.turn,' left, turn skipped.');this.changed();
  }
 }
 legal(p){
  const u=this.state,hand=u.hands['p'+p]||[];
  if(u.phase!=='play'||u.turn!==p)return [];
  return hand.filter(i=>(u.drew==null||u.drew===i)&&unoCan(u,hand,i));
 }
 action(m,a){
  const p=m.p,u=this.state;
  if(a.kind==='ready'){
   if(!m.ready){m.ready=true;this.revision++}
   return;
  }
  if(a.kind==='react'){
   check(reactions.includes(a.emoji)&&(!m.reaction||Date.now()-m.reaction.at>=900),'Wait a moment');
   m.reaction={emoji:a.emoji,at:Date.now(),id:++this.serial};this.revision++;return;
  }
  if(a.kind==='leave'){
   if(!u){
    this.members.splice(p-1,1);
    this.members.forEach((v,i)=>{v.p=i+1});
   }else{m.left=true;m.away=true;this.settle()}
   this.revision++;return;
  }
  check(a.round===(u?.round||0)&&a.n===(u?.n||0),'Table already changed');
  if(a.kind==='start'){
   check(this.host===p&&(!u||u.phase==='over'),'Only the host can deal');
   if(!u&&a.fill===true){while(this.members.length<this.limit)this.join(names[this.members.length-1],true)}
   this.deal();return;
  }
  check(u?.phase==='play');
  if(a.kind==='skip'){
   check(this.members[u.turn-1]?.away&&u.turn!==p);
   unoSkipTurn(u,u.turn,' is away, turn skipped.');
  }else{
   check(u.turn===p,'Wait for your turn');
   if(a.kind==='play'){
    check(this.legal(p).includes(a.id));
    if(['w','x'].includes(u.cards[a.id].k))check(Number.isInteger(a.col)&&a.col>=0&&a.col<u.anime.length);
    if(u.cards[a.id].k==='t'&&u.hands['p'+p].length>1)check(Number.isInteger(a.target));
    check(unoDoPlay(u,p,a.id,a.col,a.target)!==false);
   }else if(a.kind==='draw')check(unoDoDraw(u,p)!==false);
   else if(a.kind==='pass')check(unoDoPass(u,p)!==false);
   else check(false);
  }
  this.changed();this.settle();
 }
 tick(now=Date.now()){
  for(const m of this.members)if(!m.bot&&!m.away&&now-m.seen>4500){m.away=true;this.revision++}
  const u=this.state;
  if(u?.phase!=='play'||now<this.nextBot||!this.host)return;
  const m=this.members[u.turn-1];
  if(!m.bot)return;
  const ids=this.legal(m.p),id=ids[randomInt(Math.max(1,ids.length))];
  const opponents=unoLive(u).filter(p=>p!==m.p);
  const a={n:u.n,round:u.round,id,target:opponents[randomInt(opponents.length)],col:randomInt(this.keys.length),
   kind:id!=null?'play':u.drew!=null||u.bonus?'pass':'draw'};
  this.action(m,a);
 }
 view(m){
  const u=this.state,p=m.p;
  const data={revision:this.revision,me:p,host:this.host,keys:this.keys,limit:this.limit,reuse:this.reuse,
   players:this.members.map(x=>({p:x.p,name:x.name,bot:x.bot,ready:x.ready,away:x.away,left:!!x.left,
    reaction:x.reaction&&Date.now()-x.reaction.at<1600?x.reaction:null,count:u?.hands['p'+x.p]?.length||0}))};
  if(!u)return data;
  const {n,round,turn,phase,dir,color,pend,bonus,frozen,places,out,msg,winner,wins}=u;
  return {...data,n,round,turn,phase,dir,color,pend,bonus,frozen,places,out,msg,winner,wins,
   hand:u.hands['p'+p]||[],legal:this.legal(p),drawCount:u.draw.length,disc:u.disc.slice(-7),drew:u.drew!=null,
   event:u.ev?.id===n?u.ev:null,
   peek:bonus===p&&u.peek?.p===p?{to:u.peek.to,ids:u.hands['p'+u.peek.to]}:null};
 }
}
