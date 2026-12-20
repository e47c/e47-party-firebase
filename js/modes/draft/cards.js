import {RARITIES} from './data.js?v=3';
import {portraits} from './portraits.js';

export function node(tag, cls, text) {
    const n=document.createElement(tag);
    if (cls) n.className=cls;
    if (text!=null) n.textContent=text;
    return n;
}
const catalog=new Map();
const artUrl = c => portraits[c.id] ? '/'+portraits[c.id] : c.img;
export function preload(cards) {
    return Promise.all(cards.map(c=>{
        const src=artUrl(c);
        if (!src || catalog.has(src)) return catalog.get(src);
        const img=new Image();
        img.referrerPolicy='no-referrer';
        img.src=src;
        const task=img.decode().then(()=>img).catch(()=>null);
        catalog.set(src,task);
        return task;
    }));
}
export function portrait(c) {
    const frame=node('span','d2-art');
    const seal=node('b','d2-monogram',c.n.split(' ').map(w=>w[0]).slice(0,2).join(''));
    frame.append(seal);
    const src=artUrl(c);
    if(src) {
        const img=node('img');
        img.referrerPolicy='no-referrer';
        img.alt=''; img.draggable=false;
        img.onerror=()=>img.remove();
        img.src=src;
        frame.append(img);
    }
    return frame;
}

export function card(c, series, stats, reduced=false) {
    const tier=RARITIES[c.r];
    const box=node('article','d2-card '+tier.key+(reduced?' quiet':''));
    box.tabIndex=0;
    box.setAttribute('aria-label',c.n+', '+series+', '+tier.name);
    const face=node('div','d2-face'), body=node('div','d2-plate');
    const art=portrait(c);
    body.append(art,node('i','d2-foil'));
    if (c.r<=2) {
        for (let i=0;i<4;i++) body.append(node('i','d2-corner c'+i));
        if (!reduced) for (let i=0;i<10;i++) {
            const spark=node('i','d2-mote');
            spark.style.setProperty('--i',i);
            body.append(spark);
        }
    }
    const label=node('div','d2-label');
    label.append(node('small','',series),node('strong','',c.n),node('span','','✦'.repeat(tier.stars)));
    const see=node('div','d2-stats');
    if (stats) for (const [role,score] of stats) {
        const line=node('div');
        line.append(node('span','',role),node('b','',score));
        see.append(line);
    } else see.append(node('b','','◆  Stats sealed'));
    body.append(label,node('em','d2-rank',tier.name),see);
    face.append(body);
    box.append(face);
    if (!reduced) {
        let frame=0;
        box.onpointermove=e=>{
            if(frame||e.pointerType==='touch') return;
            frame=requestAnimationFrame(()=>{
                frame=0;
                const b=box.getBoundingClientRect();
                if(!b.width) return;
                const x=e.clientX-b.x-b.width/2, y=e.clientY-b.y-b.height/2;
                face.style.transform='perspective(850px) translateY(-6px) rotateY('+x/b.width*17+'deg) rotateX('+-y/b.height*17+'deg)';
                body.style.setProperty('--shift',x*.68+'px');
            });
        };
        box.onpointerleave=()=>{cancelAnimationFrame(frame);frame=0;face.style.transform='';body.style.removeProperty('--shift')};
    }
    return box;
}
export const goldStage = document.createElement('link');
goldStage.rel='stylesheet';
goldStage.href=new URL('./cards.css',import.meta.url);
document.head.append(goldStage);
