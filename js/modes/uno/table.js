import {$,el,card,back,preload,reduced} from './cards.js';
import {series,deck,suits,marks,isWild,title,ordinal,moves} from './deck.js';
import {handling,animate,fly,rect} from './handling.js';
import {scene,stopScene,skipScene} from './cinema.js';
import {sound,prime,unlock,score,settings} from './sound.js';
const roster=await fetch('roster.json').then(r=>r.json());
const keys=Object.keys(series);
let selected=keys.slice(0,4),s,cards=[],pending=false,choice,noticeTimer,session,practice=false,inspected=false;
let localMove=null,angleSeed=Math.random()*200,visual=0;
const player=p=>s.players[p-1],node=p=>$('#seat'+p),top=state=>state.disc.at(-1);
const mechanics=handling({get:()=>({s,cards}),play,send,sound,inspect,notice});
function notice(msg){$('#notice').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',2300)}
for(let i=0;i<34;i++){
 const mote=el('i');mote.style.cssText='left:'+Math.random()*100+'%;--d:'+(9+Math.random()*15)+'s;animation-delay:-'+Math.random()*20+'s';$('#cinders').append(mote);
}
window.addEventListener('pointermove',e=>{if(!reduced())$('#felt').style.transform='translate('+(e.clientX/innerWidth-.5)*-10+'px,'+(e.clientY/innerHeight-.5)*-7+'px)'});
document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});
settings();$('#prefs').onclick=()=>$('#settings').showModal();
for(const b of document.querySelectorAll('.cancel'))b.onclick=()=>b.closest('dialog').close();
for(let i=2;i<=8;i++)$('#capacity').add(new Option(i+' players',i,i===4,i===4));
const demo=deck(roster,selected);
$('#showcase').append(...[27,60,122].map(i=>card(demo[i])));
function select(){
 $('#series').replaceChildren(...keys.map(k=>{
  const i=selected.indexOf(k),b=el('button',i>=0?'active':'',(i>=0?(i+1)+'  ':'')+series[k]);
  b.style.setProperty('--suit',suits[i]);
  b.onclick=()=>{if(i>=0)selected.splice(i,1);else if(selected.length<($('#mode').value==='classic'?4:8))selected.push(k);else return notice('Untick a series first.');select()};
  return b
 }));
}
$('#mode').onchange=()=>{if($('#mode').value==='classic')selected=selected.slice(0,4);select()};select();
async function request(payload){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(6500)});
 const data=await r.json();if(!r.ok)throw Error(data.error||'Connection unavailable');return data;
}
async function enter(type){
 if(pending)return;
 pending=true;
 try{
  if(type!=='resume'){
   practice=type==='practice';
   session=await request({kind:type==='join'?'join':'create',name:$('#user').value,code:$('#room').value.toUpperCase().trim(),
     count:Number($('#capacity').value),mode:$('#mode').value,reuse:$('#reuse').value==='reuse',keys:selected});
   sessionStorage.setItem('uno.review',JSON.stringify(session));
  }
  s=await request({...session,kind:'sync'});
  $('#entry').hidden=true;$('#exit').hidden=false;$('#lobby').hidden=false;
  cards=deck(roster,s.keys);$('#code').textContent=session.code;
  $('#deal').disabled=true;
  $('#roster').textContent='Preparing the deck';
  await Promise.all([prime(),preload(cards,(n,len)=>$('#prep').textContent='Preparing cards  '+n+' / '+len)]);
  const done=await request({...session,kind:'ready'});
  pending=false;s=null;update(done);
  if(practice&&!s.phase)await send('start',{fill:true});
  while(session){
   try{
    const result=await request({...session,kind:'sync',revision:s?.revision});
    if(result.revision!=null)update(result);
   }catch(e){if(e.message.includes('unavailable')){leave(false);return}notice('Reconnecting…')}
   await new Promise(r=>setTimeout(r,220));
  }
 }catch(e){console.error(e);notice(e.message);pending=false;session=null;sessionStorage.removeItem('uno.review');$('#entry').hidden=false;$('#lobby').hidden=true}
}
$('#practice').onclick=()=>enter('practice');$('#host').onclick=()=>enter('create');
$('#join').onsubmit=e=>{e.preventDefault();enter('join')};
$('#deal').onclick=()=>send('start');
async function leave(announce=true){
 const info=session;session=null;sessionStorage.removeItem('uno.review');
 if(info&&announce)await request({...info,kind:'leave'}).catch(()=>{});
 location.replace('/');
}
$('#exit').onclick=()=>leave();
async function send(kind,options={},from){
 if(pending||!session||!s)return;
 pending=true;const base=s;
 if(kind==='play'||kind==='draw')localMove={n:s.n,from};
 try{
  const next=await request({...session,kind,...options,round:s.round||0,n:s.n||0});update(next);
 }catch(e){notice(e.message);if(base===s)localMove=null}
 finally{pending=false}
}
function play(id,from){
 const c=cards[id],wild=isWild(c);
 if(!wild&&!(c.k==='t'&&s.hand.length>1))return send('play',{id},from);
 choice={id,from,n:s.n};
 const box=$('#pick');box.querySelector('h2').textContent=wild?'Choose a series':'Swap hands with';
 const opts=wild?s.keys.map((k,i)=>[series[k],{col:i},suits[i]]):s.players.filter(v=>v.p!==s.me&&!s.out.includes(v.p)&&v.count).map(v=>[v.name+' · '+v.count,{target:v.p},suits[v.p-1]]);
 box.querySelector('section').replaceChildren(...opts.map(([label,data,hue])=>{
  const b=el('button','',label);b.style.setProperty('--swatch',hue);
  b.onclick=()=>{box.close();if(choice?.n===s.n)send('play',{id,...data},from)};
  return b;
 }));box.showModal();
}
function inspect(id){
 if(id==null||!cards[id])return;
 const box=$('#inspect'),c=cards[id],info=el('div');
 info.append(el('small','',series[c.sk]),el('h2','',c.n),el('h2','',title(c)),el('p','',moves[c.k]?.[5]||'Match the series or attribute.'));
 box.replaceChildren(card(c),info);box.hidden=false;inspected=true;
}
function dismiss(){inspected=false;$('#inspect').hidden=true;$('#inspect').replaceChildren()}
window.addEventListener('pointerdown',e=>{if(inspected){e.stopPropagation();e.preventDefault();dismiss()}},true);
window.addEventListener('blur',dismiss);
$('#discard').oncontextmenu=e=>{e.preventDefault();inspect(top(s))};
$('#pass').onclick=()=>send('pass');$('#away').onclick=()=>send('skip');
$('#react').onclick=()=>$('#wheel').showModal();
for(const [i,v] of ['🔥','⚡','👏','😱','😂','💀'].entries()){
 const b=el('button','',v),t=Math.PI*i/3;
 b.style.transform='translate(-50%,-50%) translate('+Math.cos(t)*13.7+'vh,'+Math.sin(t)*13.7+'vh)';
 b.onclick=()=>{$('#wheel').close();send('react',{emoji:v})};$('#wheel section').append(b);
}
window.addEventListener('keydown',e=>{
 if(e.repeat||!s?.phase||$('dialog[open]'))return;
 if($('.film')){e.preventDefault();if(e.code==='Space')skipScene();return}
 if(e.key==='Escape')dismiss();
 if(e.key==='Alt'){e.preventDefault();inspect(mechanics.hover()??top(s))}
 if(inspected)return;
 if(e.code==='KeyD'&&!$('#draw').disabled)send('draw');
 if(e.code==='KeyP'&&!$('#pass').hidden)send('pass');
 if(e.code==='KeyR')$('#react').click();
 if(e.code==='KeyS')$('#sort').click();
});
window.addEventListener('keyup',e=>{if(e.key==='Alt')dismiss()});
const layouts=[
 [],[[50,15]],[[32,15],[68,15]],[[14,24],[50,15],[86,24]],
 [[12,29],[36,15],[64,15],[88,29]],
 [[11,29],[30,15],[50,15],[70,15],[89,29]],
 [[10,55],[12,24],[37,15],[63,15],[88,24],[90,55]],
 [[10,56],[11,28],[30,15],[50,15],[70,15],[89,28],[90,56]]
];
const reactions=new Map();
function renderSeats(){
 const opponents=s.players.slice(s.me).concat(s.players.slice(0,s.me-1));
 for(const m of s.players){
  const mine=m.p===s.me;
  let seat=node(m.p);
  if(!seat){
   seat=el('div','seat');seat.id='seat'+m.p;
   if(!mine){
    const [x,y]=layouts[opponents.length][opponents.indexOf(m)];
    seat.style.left=x+'%';seat.style.top=y+'%';
   }
   const avatar=el('span','avatar',marks[(m.p-1)%9].slice(0,1));
   avatar.style.setProperty('--avatar',suits[m.p-1]);
   const meta=el('div');meta.append(el('b','',m.name),el('small'));
   seat.append(avatar,meta,el('em','count'));
   if(mine)seat.onclick=()=>{animate(seat,[{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'none'}],280);sound('pickup')};
   $(mine?'#me':'#seats').append(seat);
  }
  const place=s.out.indexOf(m.p)+1,ice=s.frozen['p'+m.p];
  seat.className='seat'+(s.turn===m.p&&s.phase==='play'?' active':'')+(place?' done':'')+(ice?' iced':'');
  seat.querySelector('small').textContent=place?ordinal(place)+' place':m.left?'Left':m.away?'Away':ice?'Frozen ×'+ice:m.count===1?'Last card':mine?'Your hand':m.bot?'CPU':'Player '+m.p;
  seat.querySelector('.count').textContent=m.count;
  if(!mine&&seat.dataset.size!==String(m.count)){
   const before=seat.querySelector('.mini'),fan=el('span','mini'),n=Math.min(11,m.count);
   for(let i=0;i<n;i++){const v=back(),a=(i-(n-1)/2)/Math.max(3,n/2);v.style.transform='rotate('+a*18+'deg) translateY('+a*a*12+'%)';fan.append(v)}
   before?.remove();seat.append(fan);seat.dataset.size=m.count;
   animate(fan,[{transform:'scale(.84)'},{transform:'scale(1)'}],240);
  }
  if(m.reaction&&reactions.get(m.p)!==m.reaction.id){
   reactions.set(m.p,m.reaction.id);const icon=el('span','reaction',m.reaction.emoji);seat.append(icon);
   animate(icon,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.17)',offset:.18},{opacity:1,offset:.8},{opacity:0,transform:'translateY(-75%)'}],1550,{duration:1550,easing:'ease-out'}).then(()=>icon.remove());
  }
 }
}
const spin=id=>Math.sin(id*313.27+angleSeed)*7;
function piles(){
 $('#draw').replaceChildren(back(),el('em','',s.pend?'TAKE +'+s.pend:'DRAW  /  '+s.drawCount));
 $('#draw').disabled=s.turn!==s.me||s.drew||!!s.bonus||s.phase!=='play';
 $('#discard').replaceChildren(...s.disc.map((id,i)=>{
  const item=card(cards[id]),depth=s.disc.length-i-1;
  item.style.transform='translate('+(-depth*.6)+'px,'+depth+'px) rotate('+spin(id)+'deg)';return item
 }));
}
function update(next){
 if(s&&s.revision>=next.revision)return;
 const old=s;s=next;
 if(!s.phase){
  $('#roster').replaceChildren(...s.players.map(m=>{const d=el('div','',m.name);d.append(el('small','',m.away?'Away':m.ready?'Ready':'Loading'));return d}));
  $('#prep').textContent=s.players.length+' / '+s.limit+' seats · Join from a separate tab with this code';
  $('#deal').disabled=s.players.filter(m=>!m.away&&m.ready).length<2||s.players.some(m=>!m.away&&!m.ready);$('#deal').hidden=s.host!==s.me;
  return;
 }
 $('#lobby').hidden=true;$('#table').hidden=false;
 const fresh=old?.round!==s.round;
 const changed=fresh||old.n!==s.n;
 if(changed){mechanics.clear();stopScene();dismiss();$('#pick').close();$('#wheel').close();visual++}
 const before=changed&&old?.hand?new Map(old.hand.map(id=>[id,rect(mechanics.at(id))])):new Map();
 if(fresh){
  $('#result').close();mechanics.reset();$('#fly').replaceChildren();$('#seats').replaceChildren();$('#me').replaceChildren();
  $('#round').textContent='ROUND '+String(s.round).padStart(2,'0')+'　 /　 '+s.players.length+' SEATS';
 }
 renderSeats();
 $('#away').hidden=!(s.phase==='play'&&s.turn!==s.me&&player(s.turn).away);
 if(!changed){
  if($('#result').open&&old.host!==s.host)rematch();
  return
 }
 const mine=s.turn===s.me;
 const pass=mine&&(s.drew||s.bonus);
 $('#pass').hidden=!pass;$('#pass').textContent=s.bonus?'End turn':'Pass';
 piles();mechanics.render();
 $('#message span').textContent=s.msg;
 const label=$('#turn');label.classList.toggle('mine',mine);
 label.textContent=s.phase==='over'?'Round complete':mine?(s.pend?'Stack +'+s.pend+' or draw':s.bonus?'Extra play':s.drew?'Play or pass':'Your turn'):player(s.turn).name+'’s turn';
 animate(label,[{opacity:0,translate:'-45px'},{opacity:1,translate:'0px'}],340);
 if(!fresh&&mine&&old.turn!==s.turn)sound('turn');
 const panel=$('#indicator');panel.style.setProperty('--active',suits[s.color]);
 panel.querySelector('strong').textContent=series[s.keys[s.color]];
 panel.querySelector('div').textContent=(s.dir===1?'↻  CLOCKWISE':'↺  COUNTERCLOCKWISE');
 if(old?.color!==s.color||old?.dir!==s.dir)animate(panel,[{opacity:0,translate:'22px'},{opacity:1,translate:'0px'}],420);
 if(!$('#ring').firstChild){
  $('#ring').innerHTML='<svg viewBox="0 0 400 400"><g fill="none" stroke="#fadb90" stroke-width="2"><path d="M20 200A180 180 0 0 1 334 80M380 200A180 180 0 0 1 66 320"/></g><path fill="#ffe399" d="M309 73L345 94 333 55 329 73ZM91 327L55 306 67 345 71 327Z"/></svg>';
 }
 $('#ring').style.animationDirection=s.dir===1?'normal':'reverse';$('#ring svg').style.transform=s.dir===1?'none':'scaleX(-1)';
 const peek=$('#peek');peek.hidden=!s.peek;
 peek.replaceChildren(...(s.peek?.ids||[]).map(i=>{const n=card(cards[i]);n.oncontextmenu=e=>{e.preventDefault();inspect(i)};return n}));
 score(s.phase==='play',s.players.some(p=>p.count>0&&p.count<=2));
 const move=localMove;localMove=null;
 present(old,before,fresh,move,visual).catch(e=>{console.error(e);if(s.phase==='over')result()});
}
async function present(old,before,fresh,move,version){
 const state=s,ev=s.event,draw=rect($('#draw')),pile=rect($('#discard'));
 if(fresh&&s.n===1){
  sound('shuffle');
  for(let j=0;j<7;j++)for(const p of s.players)if(!reduced())fly(back(),draw,rect(node(p.p)),{duration:280,delay:j*51+p.p*8});
  for(const [i,id] of s.hand.entries())animate(mechanics.at(id),[{opacity:0,translate:'0 -22vh',rotate:'-25deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],350,{delay:i*55,fill:'backwards'});
 }
 if(!fresh&&ev){
  const mine=ev.p===s.me;
  if(ev.t==='p'){
   const item=cards[ev.ci],up=$('#discard').lastElementChild;
   const start=mine?move?.from||before.get(ev.ci):rect(node(ev.p));
   up.style.visibility='hidden';
   await fly(card(item),start,pile,{angle:spin(ev.ci),duration:mine?235:410});
   if(version!==visual)return;
   up.style.visibility='';sound('slap');
   animate(up,[{scale:'.92'},{scale:'1.04'},{scale:'1'}],210);
   const ripple=el('i');ripple.style.cssText='position:absolute;inset:-6%;border:3px solid #ffdd95;border-radius:50%;box-shadow:0 0 26px #ffbe50';$('#discard').append(ripple);
   animate(ripple,[{opacity:.98,transform:'scale(.8)'},{opacity:0,transform:'scale(1.65)'}],370).then(()=>ripple.remove());
   if(player(ev.p).count===1){sound('last');notice(player(ev.p).name+' • Last card')}
   if(item.k!=='a'){
    await scene(item,{to:ev.to?player(ev.to).name:'',amount:ev.stk,color:suits[ev.col],series:series[s.keys[ev.col]]});
   }
  }
  if(version!==visual)return;
  for(const p of s.players){
   const inc=p.count-old.players[p.p-1].count;
   if(inc<=0||ev.k==='t')continue;
   sound('draw');
   if(p.p===s.me){
    const added=s.hand.filter(id=>!before.has(id)).slice(-10);
    for(const [i,id] of added.entries()){
     const dest=mechanics.at(id);
     dest.style.visibility='hidden';
     fly(card(cards[id]),move?.from||draw,rect(dest),{flip:true,delay:i*54})
      .finally(()=>{dest.style.visibility=''});
    }
   }else for(let j=0;j<Math.min(inc,8);j++)fly(back(),draw,rect(node(p.p)),{duration:350,delay:j*58});
  }
  if(ev.k==='t'&&ev.to){
   const a=rect(node(ev.p)),b=rect(node(ev.to));fly(back(),a,b);fly(back(),b,a);
  }
 }
 if(state.phase==='over'&&version===visual)result();
}
function rematch(){
 const box=$('#result');
 box.querySelector('.primary')?.remove();
 if(s.host===s.me){
  const again=el('button','primary','Rematch');
  again.onclick=()=>send('start');box.append(again)
 }
}
function result(){
 const box=$('#result');if(box.open)return;
 const won=s.me===s.winner;
 sound(won?'win':'loss');const rows=el('section');
 box.replaceChildren(el('small','',won?'Victory · Round '+s.round:'Round '+s.round+' · Final standings'),el('h1','',player(s.winner).name+' wins'),rows);
 s.places.forEach((id,i)=>{
  const row=el('div','',ordinal(i+1)+'　'+player(id).name+(id===s.me?' · You':''));
  const wins=s.wins['p'+id]||0;
  row.append(el('span','',player(id).count+' left · '+wins+(wins===1?' win':' wins')));rows.append(row);
 });
 const quit=el('button','','Leave table');quit.onclick=()=>leave();box.append(quit);
 rematch();
 box.showModal();box.oncancel=e=>e.preventDefault();
 animate(box,[{transform:'scale(.7)',opacity:.1},{transform:'scale(1)',opacity:1}],570);
 if(!reduced())for(let i=0;i<46;i++){
  const chip=el('i');chip.style.cssText='position:absolute;top:0;left:'+Math.random()*100+'%;width:6px;height:12px;pointer-events:none;background:'+(i%3===0?'#ffa636':'#fff1ae');box.append(chip);
  animate(chip,[{transform:'translateY(-20px)'},{transform:'translate('+Math.random()*60+'px,65vh) rotate(800deg)'}],1200+Math.random()*1150,{easing:'ease-in',delay:Math.random()*300,fill:'backwards'}).then(()=>chip.remove());
 }
}
try{session=JSON.parse(sessionStorage.getItem('uno.review'));if(session)enter('resume')}catch{}
