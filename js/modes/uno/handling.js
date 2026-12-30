import {el,card,tilt,back,reduced,$} from './cards.js';
const hand=$('#hand'),draw=$('#draw'),pile=$('#discard');
export const rect=n=>n.getBoundingClientRect();
const center=r=>[r.left+r.width/2,r.top+r.height/2];
const inside=(r,x,y,d=0)=>x>=r.left-d&&x<=r.right+d&&y>=r.top-d&&y<=r.bottom+d;
const quick='cubic-bezier(.18,.8,.15,1.12)';
export function animate(node,frames,ms,opts={}) {
 const anim=node.animate(frames,{duration:ms,easing:quick,...opts,...(reduced()?{duration:1,delay:0}:{})});
 return anim.finished.catch(()=>{});
}
export function fly(content,from,to,{flip,delay=0,angle=0,duration=430}={}){
 if(!from||!to||reduced())return Promise.resolve();
 const node=el('div','ghost'),[ax,ay]=center(from),[bx,by]=center(to);
 node.style.width=to.width+'px';node.append(content);$('#fly').append(node);
 const tr=(x,y,s,r,ry=0)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) perspective(800px) rotate('+r+'deg) rotateY('+ry+'deg) scale('+s+')';
 const frames=[{transform:tr(ax,ay,from.width/to.width,-9),offset:0},
 {transform:tr((ax+bx)/2,(ay+by)/2-innerHeight*.105,1.16,-12,flip?90:0),offset:.45},
 {transform:tr(bx,by,.94,angle+4),offset:.86},{transform:tr(bx,by,1,angle),offset:1}];
 const task=animate(node,frames,duration,{easing:'cubic-bezier(.27,.63,.32,.99)',delay,fill:'backwards'});
 if(flip){
  const rev=back();rev.style.cssText='position:absolute;inset:0';node.append(rev);
  animate(rev,[{opacity:1},{opacity:1,offset:.29},{opacity:0,offset:.31},{opacity:0}],duration,{delay,fill:'both',easing:'linear'});
 }
 return task.finally(()=>node.remove());
}
export function handling({get,play,send,sound,inspect,notice}){
 let order=[],hover=null,drag=null,frame=0,kind=0,lastClick=-Infinity;
 const nodes=new Map();
 const valid=id=>get().s?.legal.includes(id);
 function spread(){
  const n=order.length,span=innerWidth*.656;
  const w=Math.min(innerHeight*.177,innerWidth*.12),step=Math.min(w*.82,(span-w)/Math.max(1,n-1)),h=order.indexOf(hover);
  hand.style.setProperty('--cw',w+'px');
  order.forEach((id,i)=>{
   const a=nodes.get(id),x=i-(n-1)/2,t=x/Math.max(4,(n-1)/2),hot=i===h,dx=h<0?0:Math.sign(i-h)*Math.max(w*.17,w-step)*Math.max(0,1-Math.abs(i-h)/4);
   a.classList.toggle('hot',hot);a.style.zIndex=hot?500:i+1;
   a.style.transform='translateX(-50%) translate('+(x*step+dx)+'px,'+(hot?-6:2.5*t*t+0.5)+'vh) rotate('+(hot?0:t*9)+'deg) scale('+(hot?1.19:1)+')';
  });
 }
 function focus(id){
  if(drag||hover===id)return;
  if(nodes.has(hover)){const b=nodes.get(hover).firstChild;for(const k of ['--tx','--ty','--foil'])b.style.removeProperty(k)}
  hover=id;spread();
 }
 function render(){
  const {s,cards}=get();
  order=order.filter(id=>s.hand.includes(id));
  for(const [id,node] of nodes)if(!s.hand.includes(id)){node.remove();nodes.delete(id)}
  if(!nodes.has(hover))hover=null;
  for(const id of s.hand){
   if(!nodes.has(id)){
    order.push(id);const holder=el('div','grip'),a=card(cards[id],true);
    holder.style.setProperty('--lag',-order.length*.55+'s');
    holder.append(a);hand.append(holder);nodes.set(id,holder);
    a.onpointerenter=()=>focus(id);
    a.onpointermove=e=>{if(!drag&&!reduced())tilt(a,e.clientX,e.clientY)};
    a.onpointerleave=()=>{if(hover===id&&document.activeElement!==a)focus(null)};
    a.onfocus=()=>focus(id);a.onblur=()=>{if(hover===id)focus(null)};
    a.oncontextmenu=e=>{e.preventDefault();inspect(id)};
    a.onpointerdown=e=>begin(e,id);
    a.onclick=e=>{if(!e.detail||performance.now()-lastClick>300)attempt(id)};
    a.onkeydown=e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();const target=order.indexOf(id)+(e.key==='ArrowRight'?1:-1);
      if(e.shiftKey&&order[target]!=null){reorder(id,target);return}
      nodes.get(order[(target+order.length)%order.length]).firstChild.focus();
     }
    };
   }
   const node=nodes.get(id);node.classList.toggle('legal',valid(id));
   node.classList.toggle('dim',s.turn===s.me&&!valid(id));
   node.firstChild.setAttribute('aria-disabled',String(!valid(id)));
  }
  spread();
 }
 function reorder(id,index){
  order.splice(order.indexOf(id),1);order.splice(index,0,id);spread();sound('shuffle');
 }
 function reject(id){
  const face=nodes.get(id)?.firstChild||draw;
  animate(face,[{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'none'}],270,{easing:'ease-out'});
  const flash=document.createElement('i');flash.style.cssText='position:absolute;inset:0;background:#f52b3e99;pointer-events:none;border-radius:5%';
  face.append(flash);animate(flash,[{opacity:1},{opacity:0}],340).then(()=>flash.remove());sound('refuse');
 }
 function attempt(id,from){
  if(id===null){if(!draw.disabled)send('draw',{},from);else reject(null)}
  else if(valid(id))play(id,from);
  else{reject(id);notice(get().s.turn===get().s.me?'That card cannot be played now.':'Wait for your turn.')}
 }
 function begin(e,id){
  if(e.button!==0||drag)return;
  const base=id===null?draw:nodes.get(id),r=rect(base);
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  const node=el('div','ghost'),face=id===null?back():card(get().cards[id]);
  node.style.width=r.width+'px';node.append(face);$('#fly').append(node);
  base.classList.add('held');
  const [x,y]=center(r);
  drag={node,base,face,id,x,y,tx:x,ty:y,ox:x-e.clientX,oy:y-e.clientY,startX:e.clientX,startY:e.clientY,vx:0,vy:0,
   px:e.clientX,py:e.clientY,time:performance.now(),pointer:e.pointerId,moved:false};
  pile.classList.toggle('target',id!==null&&valid(id));sound('pickup');
  let prev=performance.now(),sx=0,sy=0;
  function follow(){
   const d=drag;if(!d)return;
   const scale=reduced()?1:1.13;
   const now=performance.now(),dt=Math.min(.033,(now-prev)/1000);prev=now;
   // Exact critically damped spring integration, independent of display refresh.
   const decay=Math.exp(-56*dt),dx=d.x-d.tx,dy=d.y-d.ty;
   const ix=(sx+56*dx)*dt,iy=(sy+56*dy)*dt;
   d.x=d.tx+(reduced()?0:(dx+ix)*decay);d.y=d.ty+(reduced()?0:(dy+iy)*decay);
   sx=(sx-56*ix)*decay;sy=(sy-56*iy)*decay;
   const lean=reduced()?0:Math.max(-19,Math.min(19,sx*.006-d.ox*.06));
   d.node.style.transform='translate('+d.x+'px,'+d.y+'px) translate(-50%,-50%) rotate('+lean+'deg) scale('+scale+')';
   if(id!==null&&!reduced()){
    d.face.style.setProperty('--foil',((d.x/innerWidth-.5)*95)+'%');
    d.face.style.setProperty('--tx',-d.ox*.16+'deg');
    d.face.style.setProperty('--ty',d.oy*.11+'deg')
   }
   frame=requestAnimationFrame(follow);
  }
  follow();
 }
 function move(e){
  const d=drag;if(!d||e.pointerId!==d.pointer)return;
  const t=performance.now(),dt=Math.max(6,t-d.time);
  d.vx=.35*d.vx+.65*(e.clientX-d.px)/dt;d.vy=.35*d.vy+.65*(e.clientY-d.py)/dt;
  d.time=t;d.px=e.clientX;d.py=e.clientY;d.tx=d.ox+d.px;d.ty=d.oy+d.py;
  if(!d.moved&&Math.hypot(d.px-d.startX,d.py-d.startY)>7){d.moved=true;sound('drag')}
 }
 function clear(){
  cancelAnimationFrame(frame);pile.classList.remove('target');
  if(drag){drag.node.remove();drag.base.classList.remove('held');drag=null;lastClick=performance.now();focus(null)}
 }
 function release(e){
  const d=drag;if(!d||e.pointerId!==d.pointer)return;
  const pos=rect(d.node),zone=rect(pile),[cx,cy]=center(zone);
  const dx=cx-e.clientX,dy=cy-e.clientY,speed=Math.hypot(d.vx,d.vy);
  const flick=speed>1&&performance.now()-d.time<95&&d.startY-e.clientY>45&&(dx*d.vx+dy*d.vy)>speed*Math.hypot(dx,dy)*.88;
  clear();
  if(!d.moved)return attempt(d.id);
  if(d.id===null?inside(rect(hand),e.clientX,e.clientY,25):inside(zone,e.clientX,e.clientY,30)||flick){
   if(d.id===null||valid(d.id))return attempt(d.id,pos);
  }else if(d.id!==null&&inside(rect(hand),e.clientX,e.clientY,16)){
   let best=0,dist=Infinity;
   order.forEach((id,i)=>{const delta=Math.abs(center(rect(nodes.get(id)))[0]-e.clientX);if(delta<dist){best=i;dist=delta}});
   reorder(d.id,best);return;
  }
  if(d.id!==null&&!valid(d.id))reject(d.id);
  fly(d.face,pos,rect(d.base),{duration:270});
 }
 window.addEventListener('pointermove',move);window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',clear);window.addEventListener('blur',clear);
 window.addEventListener('resize',spread);
 draw.onpointerdown=e=>begin(e,null);draw.onclick=e=>{if(!e.detail||performance.now()-lastClick>300)attempt(null)};
 $('#sort').onclick=()=>{
  const {cards}=get();
  function key(id){const c=cards[id],stat=c.k==='a'?c.v:10+c.k.charCodeAt(0);return kind?stat*100+c.s:c.s*200+stat}
  order.sort((a,b)=>key(a)-key(b));spread();sound('shuffle');
  kind=1-kind;$('#sort').textContent=kind?'Sort • stat':'Sort • series';
 };
 return {render,clear,at:id=>nodes.get(id),hover:()=>hover,reset(){clear();nodes.clear();hand.replaceChildren();order=[];hover=null}};
}
