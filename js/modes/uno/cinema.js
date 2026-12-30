import {card,art,back,el,reduced} from './cards.js';
import {moves,series} from './deck.js';
import {paint,pigments} from './ink.js';
import {signature} from './signatures.js';
import {sound} from './sound.js';

let current;
const enter='cubic-bezier(.15,.76,.2,1.12)';
const slash='<svg viewBox="0 0 1080 210" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--light)" d="M8 116L280 39 127 44 710 8 598 25 1049 11 902 41 1080 55 828 99 1043 125 909 134 935 156 279 201 459 176 0 208 172 145Z"/><path fill="#110913" d="M0 91L332 27 195 35 618 12 586 27 1080 13 964 42 1028 57 853 72 1054 104 929 118 1066 124 840 155 899 160 388 184 478 169 30 193 190 154 78 147 150 115 14 120 265 73Z"/><path stroke="#0d0611" fill="none" stroke-width="4" d="M7 61L400 21M23 165L281 143M721 170L1042 141M998 128l78-10"/><path stroke="var(--light)" stroke-width="2" d="M217 50L780 13M339 186L833 157"/></svg>';
const spawn=(host,cls,child)=>{
 const n=el('div',cls);if(child)n.append(child);host.append(n);return n
};
function track(node,duration,frames){
 const a=node.animate(frames,{duration,fill:'both'});a.pause();a.currentTime=0;return a;
}
const poses={
 s:['-30vw','-23deg','11deg'],r:['-16vw','-151deg','12deg'],d:['0vw','22deg','-9deg'],
 w:['-21vw','-19deg','-7deg'],x:['12vw','34deg','9deg'],f:['1vw','-5deg','8deg'],
 t:['-29vw','-22deg','11deg'],u:['-19vw','-37deg','8deg'],e:['0vw','9deg','-4deg']
};
function targetText(c,info){
 if(c.k==='w')return 'New series   /   '+info.series;
 if(c.k==='r')return 'Direction reversed';
 if(c.k==='d')return 'Stack   /   +'+(info.amount||2);
 if(c.k==='t'&&!info.to)return 'Final card';
 return (info.to?info.to+'   /   ':'')+({s:'Turn skipped',x:'Draw four • Skip',f:'Two turns frozen',t:'Hands exchanged',u:'Draw five • Skip',e:'Read next hand'})[c.k];
}
export function timeline(c,info,host=document.body){
 const [name,,kanji,color,seconds]=moves[c.k];
 const lite=reduced(),ms=lite?500:seconds*1000,k=c.k;
 const film=spawn(host,'film'+(lite?' lite':''));
 film.style.setProperty('--light',color);
 const atTable=host===document.body;
 const tracks=[],add=(node,keys)=>tracks.push(track(node,ms,keys));
 const pool=pigments(c.n.split('').reduce((a,x)=>a+x.charCodeAt(0),info.seed||0));
 const layers=[],plate=signature(c);
 function canvas(){
  const layer=el('canvas');layer.width=Math.min(1160,Math.ceil(film.clientWidth));layer.height=Math.round(layer.width*9/16);
  film.append(layer);layers.push(layer.getContext('2d'));
 }
 if(!lite){
  spawn(film,'wash');const cut=spawn(film,'screen',art(c));spawn(film,'grain');
  add(cut,[{opacity:0,transform:'translateX(65%) scale(1.1)',easing:enter},{opacity:1,transform:'translateX(0) scale(1.1)',offset:.17},{opacity:.84,transform:'scale(1.32)',offset:.36},{opacity:.28,transform:'scale(1.65)',offset:.49},{opacity:0,transform:'scale(1.88)'}]);
  canvas();
  const stamp=spawn(film,'stamp',kanji);
  add(stamp,[{opacity:0,scale:'3'},{opacity:0,scale:'3',offset:.31,easing:enter},{opacity:1,scale:'.9',offset:.414},{opacity:1,scale:'1',offset:.66},{opacity:0,scale:'1.17'}]);
 }
 const hero=spawn(film,'hero',card(c));
 if(!lite){
  const [x,r,end]=poses[k];
  const start='translateX('+x+') rotate('+r+') scale(.39)';
  const peak='rotate('+end+') scale('+(k==='u'?'1.52':'1.19')+')';
  add(hero,[{transform:start,opacity:.15,easing:enter},{transform:'rotate(-7deg) scale(.92)',opacity:1,offset:.21},{transform:'rotate(-13deg) scale(.74)',offset:.327,easing:'cubic-bezier(.85,0,.95,.51)'},{transform:peak,offset:.385},{transform:peak,offset:.431,easing:enter},{transform:'rotate('+end+') scale(1)',offset:.64},{transform:'rotate(2deg) scale(.94)',opacity:1,offset:.84},{transform:'translateY(23%) scale(.42)',opacity:0}]);
  if(k==='s'){
   const slice=spawn(film,'hero',card(c));
   hero.style.clipPath='polygon(0 0,100% 0,100% 66%,0 40%)';
   slice.style.clipPath='polygon(0 39.6%,100% 65.6%,100% 100%,0 100%)';
   const lower=tracks.at(-1).effect.getKeyframes().map(({offset,transform,opacity,easing})=>({offset,transform,...(opacity==null?{}:{opacity}),easing}));
   add(slice,lower);
   for(const [n,sign] of [[hero,-1],[slice,1]])add(n,[{translate:'0 -50%'},{translate:'0 -50%',offset:.4,easing:enter},{translate:-sign*28+'% '+(-50+sign*14)+'%',offset:.8},{translate:-sign*44+'% '+(-50+sign*25)+'%'}]);
  }
  if(k==='t'||k==='x'){
   const count=k==='x'?4:2;
   for(let i=0;i<count;i++){
    const a=i*Math.PI*2/count,side=cosSign(i);
    const partner=spawn(film,'hero partner',back());
    add(partner,k==='t'?
     [{opacity:0,transform:'translateX('+side*330+'%) rotate(-60deg)'},{opacity:1,offset:.25,transform:'translateX('+side*151+'%) rotate('+side*14+'deg)'},{opacity:1,offset:.49,transform:'translateY('+side*49+'%) scale(.81) rotate('+side*75+'deg)'},{opacity:1,offset:.72,transform:'translateX('+side*-141+'%) rotate('+side*-12+'deg)'},{opacity:0,transform:'translateX('+side*-305+'%) scale(.4)'}]:
     [{opacity:0,scale:'.1'},{opacity:0,scale:'.1',offset:.29+i*.033,easing:enter},{opacity:1,scale:'.8',offset:.5+i*.03,transform:'translate('+Math.cos(a+.7)*162+'%,'+Math.sin(a+.7)*77+'%) rotate('+(i*90+35)+'deg)'},{opacity:0,scale:'1.15',transform:'translate('+Math.cos(a+.7)*280+'%,'+Math.sin(a+.7)*220+'%) rotate('+(i*90+82)+'deg)'}]);
   }
  }
  canvas();
  const flash=spawn(film,'flash');
  add(flash,[{opacity:0},{opacity:0,offset:.378},{opacity:.85,offset:.389},{opacity:0,offset:.416},{opacity:0}]);
  add(film,[{transform:'translate(0,0)'},{transform:'translate(0,0)',offset:.38},...[1,-1,.7,-.55,.38,-.18].map((v,i)=>({offset:.396+i*.018,transform:'scale(1.035) translate('+v*1.1+'%,'+v*.7+'%)'})),{offset:.55,transform:'none'},{transform:'none'}]);
 }
 const banner=spawn(film,'brush');banner.innerHTML=slash;
 banner.append(el('b','',name));
 const credit=spawn(film,'credit',c.n+'   /   '+series[c.sk]);
 const effect=spawn(film,'caption',targetText(c,info));
 if(c.k==='w'||c.k==='x')effect.style.borderColor=info.color||color;
 if(!lite){
  add(credit,[{translate:'120% 0',easing:enter},{translate:'0 0',offset:.25},{translate:'-5% 0',offset:.85},{translate:'120% 0'}]);
  add(banner,[{opacity:0,scale:'.55'},{opacity:0,scale:'2.4',offset:.32},{opacity:1,scale:'1.04',offset:.39},{opacity:1,scale:'1.04',offset:.445,easing:enter},{opacity:1,scale:'.97',offset:.58},{opacity:1,scale:'1',offset:.84},{opacity:0,scale:'1.35'}]);
  add(effect,[{opacity:0},{opacity:0,offset:.42},{opacity:1,offset:.51},{opacity:1,offset:.88},{opacity:0}]);
 }
 if(atTable)spawn(film,'hint','CLICK OR SPACE TO SKIP');
 add(film,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.89},{opacity:0}]);
 let time=0,raf=0,stop=()=>{},disposed=false;
 function seek(value){
  if(disposed)return;
  time=Math.max(0,Math.min(ms,value));
  if(atTable&&!lite)document.body.classList.toggle('behind-film',time>=ms*.08&&time<=ms*.89);
  for(const a of tracks)a.currentTime=time;
  for(let i=0;i<layers.length;i++)paint(layers[i],i===1,k,time/ms,color,pool,plate);
 }
 function pause(){cancelAnimationFrame(raf);raf=0;stop()}
 function play(rate=1,done=()=>{},progress=()=>{}){
  pause();if(time>=ms)time=0;
  const start=performance.now()-time/rate;
  stop=sound(lite?'slap':k,rate,time/1000)||(()=>{});
  function frame(now){
   if(disposed)return;
   seek((now-start)*rate);progress(time);
   if(time>=ms){pause();done();return}
   raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
 }
 function destroy(){
  if(atTable)document.body.classList.remove('behind-film');
  disposed=true;pause();for(const a of tracks)a.cancel();film.remove()}
 return {ms,film,seek,play,pause,destroy,get time(){return time},get running(){return !!raf}}
}
function cosSign(i){return i%2?-1:1}
export function scene(c,info){
 stopScene();
 const seq=timeline(c,{...info,seed:Math.floor(Math.random()*32767)});
 return new Promise(resolve=>{
  const close=()=>{if(current!==close)return;current=null;seq.destroy();resolve()};
  current=close;seq.film.onclick=close;seq.play(1,close);
 })
}
export function stopScene(){current?.()}
export function skipScene(){const playing=!!current;stopScene();return playing}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopScene()});
window.addEventListener('pagehide',stopScene);
