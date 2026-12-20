import {node} from './cards.js';
import {RARITIES} from './data.js?v=3';
const easing='cubic-bezier(.18,.8,.24,1)';
export const play=(el,keys,duration,options={})=>el.animate(keys,{duration,easing,...options});
export const finish=a=>a.finished.catch(()=>{});
export function reveal(el,c,{sound,quiet,fast,auction}) {
    if(quiet||fast) {sound.play(RARITIES[c.r].key);return null}
    const myth=c.r===0, time=[1500,950,720,490,310][c.r];
    const cover=node('div','d2-back','選');
    const face=el.querySelector('.d2-face');
    el.append(cover);
    const list=[], add=(e,k,t,o)=>{const a=play(e,k,t,{fill:'both',...o});list.push(a);return a};
    const veil=node('div','d2-veil'),wave=node('div','d2-wave');
    const stamp=node('strong','d2-stamp',RARITIES[c.r].name);
    const fx=el.closest('.d2-stage');
    if(auction) {
        fx.append(stamp);
        const beam=node('div','d2-beam');
        el.prepend(beam);
        add(beam,[{opacity:0,transform:'translateY(-50%)'},{opacity:1,transform:'none'}],330);
        add(stamp,[{opacity:0,transform:'scale(2.3) rotate(-10deg)'},{opacity:1,transform:'scale(.93) rotate(-7deg)',offset:.3},{opacity:1,transform:'scale(1) rotate(-7deg)',offset:.78},{opacity:0,transform:'scale(1.08) rotate(-7deg)'}],520,{delay:time*.55});
    }
    if(myth){
        fx.append(veil,wave);
        add(veil,[{opacity:0},{opacity:1,offset:.4},{opacity:0}],time);
        add(wave,[{opacity:1,transform:'scale(.1)'},{opacity:0,transform:'scale(2.6)'}],590,{delay:time*.63});
    }
    add(cover,[{transform:'rotateY(0deg)'},{transform:'rotate(-3deg) scale(.95)'},{transform:'rotate(3deg)'},{transform:'rotate(-2deg)'},{transform:'rotateY(90deg)'}],time*.58,{easing:'ease-in'});
    add(face,[{transform:'perspective(800px) rotateY(-90deg)'},{transform:'rotateY(0) scale(1.05)',offset:.68},{transform:'none'}],time*.42,{delay:time*.58});
    sound.play('flip');
    let stopped=false;
    const stop=()=>{
        if(stopped) return;
        stopped=true;
        list.forEach(a=>a.cancel());
        [cover,stamp,veil,wave].forEach(e=>e.remove());
    };
    list.at(-2).finished.then(()=>{if(!stopped&&el.isConnected) sound.play(RARITIES[c.r].key)}).catch(()=>{});
    return {done:Promise.all(list.map(finish)).then(stop),stop};
}
export function fly(source,target) {
    if(!source||!target) return;
    const a=source.getBoundingClientRect(), b=target.getBoundingClientRect();
    const ghost=source.cloneNode(true);
    ghost.className='d2-card d2-flying '+source.className;
    Object.assign(ghost.style,{left:a.x+'px',top:a.y+'px',width:a.width+'px'});
    document.getElementById('draft').append(ghost);
    finish(play(ghost,[{transform:'none',opacity:1},{transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px) scale(.18)',opacity:.2}],350))
        .then(()=>{ghost.remove();if(target.isConnected)play(target,[{transform:'scale(.95)'},{transform:'scale(1.035)'},{transform:'none'}],260)});
}
