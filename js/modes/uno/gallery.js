import {series,moves,deck,suits} from './deck.js';
import {$,el,icon,preload} from './cards.js';
import {timeline} from './cinema.js';
import {unlock,prime,setMute,settings} from './sound.js';
const roster=await fetch('roster.json').then(r=>r.json());
let seq,request=0,kind='f';
const select=$('select'),variant=$('#variant'),slider=$('#progress');
for(const [k,v] of Object.entries(series))select.add(new Option(v,k));
for(const [k,[label,,,color,seconds]] of Object.entries(moves)){
 const b=el('button');b.dataset.id=k;b.style.setProperty('--tone',color);
 b.append(icon(k),label,el('span','',seconds.toFixed(2)+'s'));
 b.onclick=()=>{kind=k;load(true)};$('nav').append(b)
}
function readout(){
 slider.value=seq.time;$('output').textContent='Frame '+Math.round(seq.time*.06)+' / '+Math.round(seq.ms*.06);
 $('#toggle').textContent=seq.running?'Pause':'Play';
}
function seek(ms){seq.pause();seq.seek(ms);readout()}
function run(){unlock();seq.play($('#slow').checked?.25:1,()=>seek(seq.ms*.55),readout);readout()}
function replay(){if(seq){seek(0);run()}}
function toggle(){if(seq)seq.running?seek(seq.time):run()}
function step(sign){if(seq)seek(seq.time+sign*1000/60)}
async function load(autoplay){
 const key=++request;
 seq?.destroy();seq=null;
 const cards=deck(roster,[select.value]).filter(v=>v.k===kind);
 const old=variant.value;
 variant.replaceChildren(...cards.map(c=>new Option(c.n,c.n)));
 variant.disabled=cards.length===1;
 const c=cards.find(v=>v.n===old)||cards[0];variant.value=c.n;
 c.s=Object.keys(series).indexOf(select.value)%8;
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===kind)));
 $('#summary').textContent=c.n+'   /   '+moves[kind][5];
 if(autoplay)unlock();
 await Promise.all([preload([c]),prime()]);if(key!==request)return;
 seq=timeline(c,{to:'Rin',series:'Naruto',color:suits[1],amount:2},$('#stage'));
 slider.max=seq.ms;
 seq.film.onclick=toggle;
 if(autoplay)replay();else seek(seq.ms*.54);
}
variant.onchange=select.onchange=()=>load(true);
slider.oninput=()=>{if(seq)seek(+slider.value)};
$('#toggle').onclick=toggle;$('#replay').onclick=replay;
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#slow').onchange=()=>{if(seq?.running)run()};
$('#silent').checked=settings();
$('#silent').onchange=e=>setMute(e.target.checked);
window.onkeydown=e=>{
 if(e.target.matches('input,select'))return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.code==='ArrowRight')step(1);if(e.code==='ArrowLeft')step(-1)
};
window.addEventListener('pagehide',()=>seq?.destroy());
load(false);
