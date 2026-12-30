import {deck,series} from './deck.js';
import {$,card,back,tilt,reduced} from './cards.js';
const roster=await fetch('roster.json').then(r=>r.json());
for(const [k,v] of Object.entries(series))$('select').add(new Option(v,k));
function render(){
 const key=$('select').value;
 $('section').replaceChildren(back(),...deck(roster,[key]).sort((a,b)=>(a.k==='a')-(b.k==='a')).map(c=>{
  c.s=Object.keys(series).indexOf(c.sk)%8;
  const node=card(c);node.tabIndex=0;
  node.onpointermove=e=>{if(!reduced())tilt(node,e.clientX,e.clientY)};
  node.onpointerleave=()=>{for(const k of ['--tx','--ty','--foil'])node.style.removeProperty(k)};
  return node;
 }));
}
$('select').onchange=render;render();
