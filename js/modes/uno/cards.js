import {series,marks,hues,moves,suits,short,isWild,title} from './deck.js';

export const $=q=>document.querySelector(q);
export function el(tag,cls='',text=''){
 const node=document.createElement(tag);node.className=cls;if(text!=='')node.textContent=text;
 return node;
}
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('quiet');
const paths={
 a:['M20 1l5 12 13 2-10 10 2 13-10-6-11 6 2-13L2 15l13-2Z',
 'M3 4l17-3 17 3-2 18Q30 35 20 39 10 34 5 22ZM20 6V33L30 20 32 9Z',
 'M18 0h4v7q10 2 11 11h7v4h-7q-2 10-11 11v7h-4v-7Q9 32 7 22H0v-4h7Q8 9 18 7ZM20 11a9 9 0 1 0 .1 0M20 16a4 4 0 1 1-.1 0',
 'M20 39C-8 33 10 13 13 9L14 21Q25 12 20 0Q35 7 32 21L37 16Q40 34 20 39M20 34Q27 28 21 19Q14 30 20 34',
 'M20 0L37 14 20 40 3 14ZM20 7L10 15 20 31 30 15Z',
 'M0 20L20 0 40 20 20 40ZM20 7L7 20 20 33 33 20ZM20 13L27 20 20 27 13 20Z',
 'M1 7h17l11 13-11 13H1l13-13ZM21 7h9l10 13-10 13h-9l12-13Z',
 'M20 1L24 14 39 20 24 25 20 39 15 25 1 20 15 15ZM30 2l2 5 6 1-6 2-2 5-2-5-5-2 5-1Z',
 'M7 2h6l1 15h2L15 0h6v16h2l1-13h5l-1 14h2l2-10h5l-2 20-8 11H12L3 28V15l4-2 4 10h10v-3H8Z',
 'M22 0L4 24h13l-3 16 22-26H23l8-14Z'],
 s:'M20 1a19 19 0 1 1-.01 0M12 30L30 12A13 13 0 0 1 12 30M28 10L10 28A13 13 0 0 1 28 10',
 r:'M0 19L18 1l8 8 6-6v18H14l6-6-2-2-9 9ZM40 21L22 39l-8-8-6 6V19h18l-6 6 2 2 9-9Z',
 d:'M7 3h19l-3 5H11L6 27h-5ZM16 11h23l-7 27H9ZM23 16l-1 6h-6l-1 4h6l-1 6h5l1-6h6l1-4h-6l1-6Z',
 w:'M18 1V19L1 14Q5 2 18 1M22 1Q37 3 39 18H22ZM39 22Q36 38 22 39V22ZM18 22V39Q2 36 1 18Z',
 x:'M20 0L26 12 39 8 30 21 40 30 25 29 20 40 15 29 0 33 9 20 1 8 14 12ZM18 12V18H12V22H18V28H22V22H28V18H22V12Z',
 f:'M18 0H22V7L27 3 29 6 22 12V17L32 11 31 5 35 6 35 10 40 9 40 13 34 15 37 19 32 20 30 17 24 21 39 29 36 33 22 25V30L28 35 25 38 22 35V40H18V35L14 38 11 35 18 30V25L4 33 1 29 16 21 1 13 4 9 18 17V12L11 6 14 3 18 7Z',
 t:'M0 9H25V2L40 13 25 24V17H0ZM40 31H15V38L0 27 15 16V23H40Z',
 u:'M1 5L13 16 20 0 27 16 39 5 32 30H8ZM9 33H31V38H9Z',
 e:'M0 20Q19 -10 40 20Q21 50 0 20M20 9a11 11 0 1 0 .01 0M20 13l5 7-5 8-5-8Z'
};
export function icon(k,v=0){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d',k==='a'?paths.a[v]:paths[k]);path.setAttribute('fill-rule','evenodd');path.setAttribute('fill','currentColor');svg.append(path);
 return svg;
}
const cache=new Map();
const artURL=c=>!c.i?'':c.i.startsWith('images/')?'/'+c.i:'https://s4.anilist.co/file/anilistcdn/character/large/'+c.i;
function load(c) {
 const src=artURL(c);
 if(!src)return Promise.resolve(false);
 if(cache.has(src))return cache.get(src);
 const img=new Image();img.referrerPolicy='no-referrer';img.src=src;
 const guard=setTimeout(()=>img.removeAttribute('src'),8000);
 const p=img.decode().then(()=>img,()=>false).finally(()=>clearTimeout(guard));cache.set(src,p);
 return p;
}
export async function preload(cards,progress=()=>{}) {
 let index=0,done=0;
 const jobs=Array.from({length:12},async()=>{
  while(index<cards.length){const c=cards[index++];await load(c);progress(++done,cards.length)}
 });
 await Promise.all(jobs);
}
export function art(c) {
 const box=el('span','portrait loading');
 box.append(el('span','initials',c.n.split(' ').map(w=>w[0]).slice(0,2).join('')));
 load(c).then(img=>{
  if(img){
   const node=img.cloneNode();node.alt='';node.draggable=false;
   node.style.objectPosition=c.crop||(c.sp?'50% 24%':'50% 13%');box.replaceChildren(node);
  }
  box.classList.remove('loading');
 });
 return box;
}
export function card(c,asButton=false) {
 const a=c.k==='a', wild=isWild(c);
 const root=el(asButton?'button':'div','arc-card k-'+c.k+(wild?' wild':'')+(c.sp?' arcane':''));
 const suit=suits[c.s],accent=a?hues[c.v]:moves[c.k][3];
 root.style.setProperty('--suit',suit);root.style.setProperty('--ink',accent);
 root.setAttribute('aria-label',[c.n,series[c.sk],title(c)].join(', '));
 const body=el('span','arc-face'),tag=el('span','arc-tag');
 tag.append(icon(c.k,c.v),el('b','',a?short[c.v]:moves[c.k][1]));
 const name=el('span','arc-name'),words=el('b','',c.n);
 words.style.fontSize=(Math.min(12.7,166/(c.n.length+1)))+'cqw';
 name.append(words);
 const bottom=el('span','arc-base');
 bottom.append(icon(c.k,c.v),el('strong','',title(c)),el('small','',series[c.sk]));
 body.append(art(c),el('i','arc-silk'),el('i','arc-seal',marks[Object.keys(series).indexOf(c.sk)]),el('span','arc-corner'),tag,bottom,name,el('i','foil'));
 root.append(body);
 return root;
}
export function back(){
 const a=el('span','arc-back');
 a.innerHTML='<i></i><strong>札</strong><b>ARCADE</b>';
 return a;
}
export function tilt(node,x,y){
 const r=node.getBoundingClientRect(),dx=(x-r.left)/r.width-.5,dy=(y-r.top)/r.height-.5;
 node.style.setProperty('--tx',dx*16+'deg');node.style.setProperty('--ty',-dy*13+'deg');node.style.setProperty('--foil',dx*75+'%');
}
