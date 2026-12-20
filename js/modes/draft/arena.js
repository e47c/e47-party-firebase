import {node,portrait,card,preload} from './cards.js';
import {play,reveal,fly} from './effects.js';
import {soundBank} from './sound.js';
import {RARITIES} from './data.js?v=3';
import {roleNames,canPass,DRAFT_RULES as R} from './draft.js?v=9';

for (const name of ['lobby','arena']){
    const link=node('link');
    link.rel='stylesheet';
    link.href=new URL('./'+name+'.css',import.meta.url);
    document.head.append(link);
}
const div=(cls,text)=>node('div',cls,text);
function button(cls,text,action,disabled=false){
    const b=node('button',cls,text);
    b.type='button'; b.onclick=action; b.disabled=disabled;
    return b;
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const preferences='draft2.settings';
const pair=['L','R'];
export function createArena({X,db,label,move,start}) {
    const root=document.querySelector('#drWrap');
    const prefs={volume:60,mute:false,reduced:false,fast:false};
    try{Object.assign(prefs,JSON.parse(localStorage.getItem(preferences)))}catch{}
    const sound=soundBank(prefs);
    const quiet=()=>motion.matches||prefs.reduced||document.body.classList.contains('fx-lite');
    const running=new Set(), warmups=new Map();
    const name=p=>X.pName(X.data(),p);
    const team=k=>s.sides[k].map(name).join(' + ');
    const owner=k=>s.type==='build'?team(k):name(Number(k.slice(1)));
    let s,stage,rails,bar,skip,page,frame,chosen,busy,seq=0,controller,selected,dialog;
    const pull=(id,stats=null)=>card(db[id],label(db[id].s),stats,quiet());
    function dismiss(){
        for(const a of running) a.stop();
        running.clear();
        if(skip) skip.hidden=true;
        if(stage) stage.classList.remove('revealing');
    }
    function showFace(item,id,auction=false){
        const a=reveal(item,db[id],{sound,auction,quiet:quiet(),fast:prefs.fast});
        if(!a) return;
        running.add(a);
        stage.classList.add('revealing');skip.hidden=false;
        a.done.then(()=>{
            running.delete(a);
            if(!running.size) dismiss();
        });
    }
    function submit(a){
        if(busy) return;
        if(running.size) dismiss();
        busy=true;
        move({...a,mid:s.mid,evn:s.evn,card:s.cur?.[s.side]}).finally(()=>busy=false);
    }
    function settings(){
        dialog=node('dialog','d2-options');
        dialog.append(node('h2','','Draft settings'));
        for(const [key,label] of [['volume','Master volume'],['mute','Mute'],['fast','Fast reveal'],['reduced','Reduced effects']]){
            const field=node('label','',label), input=node('input');
            input.type=key==='volume'?'range':'checkbox';
            input.checked=!!prefs[key]; input.value=prefs[key];input.name=key;
            input.oninput=()=>{
                prefs[key]=key==='volume'?Number(input.value):input.checked;
                localStorage.setItem(preferences,JSON.stringify(prefs));
                sound.adjust();
                if(key==='reduced'||key==='fast') {dismiss();root.classList.toggle('quiet',quiet())}
            };
            field.append(input);dialog.append(field);
        }
        dialog.append(button('d2-primary','Done',()=>dialog.close()));
        dialog.onclose=()=>{if(s)render(s,true)};
        root.append(dialog);
        dialog.showModal();
        dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    }
    function reset(){
        seq++;dismiss();cancelAnimationFrame(frame);controller?.abort();sound.stop();
        root.replaceChildren();root.textContent='';s=page=selected=chosen=null;busy=false;
        document.querySelectorAll('.d2-flying').forEach(e=>e.remove());
    }
    function shell() {
        root.className='d2'+(quiet()?' quiet':'');
        const top=node('header','d2-top');
        const logotype=div('d2-brand','Anime Draft ');
        logotype.append(node('b','','2'));
        bar=div('d2-bar');
        const controls=div('d2-tools');
        skip=button('d2-ghost','Skip  ·  Space',skipAll);skip.hidden=true;
        controls.append(skip,button('d2-ghost','Settings',settings),button('d2-ghost','Menu',()=>window.openPause()));
        top.append(logotype,bar,controls);
        rails=div('d2-desk');
        root.replaceChildren(top,rails);
        controller=new AbortController();
        const options={signal:controller.signal};
        document.addEventListener('keydown',e=>{
            if(dialog?.open||e.repeat||e.target.matches('input,select,textarea')||document.querySelector('#pause:not(.hidden)')||root.closest('.hidden')) return;
            if(e.code==='Space'&&(running.size||page==='clash')){
                e.preventDefault();skipAll();return;
            }
            if(document.querySelector('dialog[open]')) return;
            if(/^[1-6]$/.test(e.key)) root.querySelector('.d2-free[data-slot="'+(Number(e.key)-1)+'"]')?.click();
            if(e.key.toLowerCase()==='r') root.querySelector('.d2-roll')?.click();
        },options);
        root.addEventListener('click',e=>{
            if(running.size&&!e.target.closest('button:enabled,input:enabled,dialog')){e.stopPropagation();dismiss()}
            else if(page==='clash'&&e.target.closest('.d2-stage')) skipAll();
        },{capture:true,...options});
        motion.addEventListener('change',()=>render(s,true),options);
    }
    function skipAll(){
        dismiss();
        if(page==='clash'){seq++;page='summary';results()}
    }
    function lineup(k,enabled=false) {
        const list=div('d2-line');
        list.dataset.key=k;
        const header=div('d2-team');
        header.append(node('strong','',owner(k)),node('span','',s.team[k].filter(Boolean).length+' / 6'));
        list.append(header);
        s.team[k].forEach((id,i)=>{
            const free=!id&&enabled;
            const slot=button('d2-slot'+(id?' filled':'')+(free?' d2-free':''),'',()=>{
                if(!free) return;
                chosen=i;
                submit({k:'place',slot:i});
            },!free);
            slot.dataset.slot=i;
            const icon=div('d2-icon',id<0?'':String(i+1).padStart(2,'0'));
            if(id>0){
                icon.replaceChildren(portrait(db[id]));
                slot.style.setProperty('--accent',RARITIES[db[id].r].color);
            } else if(id<0) icon.classList.add('sealed');
            const info=div('d2-role');
            info.append(node('small','',roleNames(s.rs)[i]),node('strong','',id>0?db[id].n:id<0?'Locked':free?'Place here':'Open'));
            slot.append(icon,info,node('span','d2-sign',id?'◆':free?'+':'·'));
            if(free){
                slot.ondragover=e=>{e.preventDefault();slot.classList.add('over')};
                slot.ondragleave=()=>slot.classList.remove('over');
                slot.ondrop=e=>{e.preventDefault();slot.classList.remove('over');if(e.dataTransfer.getData('text/plain')===String(s.cur?.[k]||s.win?.c))slot.click()};
            }
            list.append(slot);
        });
        return list;
    }
    function draggable(item,id){
        item.draggable=true;
        item.ondragstart=e=>{dismiss();e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'};
        item.onclick=()=>{item.focus();root.querySelector('.d2-free')?.focus()};
    }
    function timer(container,k){
        const track=div('d2-track'), fill=div('d2-fill'), clock=node('span','d2-clock');
        track.append(fill);container.append(track,clock);
        let previous=0;
        const loop=()=>{
            const left=Math.max(0,s.dl[k]-X.srvNow());
            const seconds=Math.ceil(left/1000);
            fill.style.transform='scaleX('+Math.min(1,left/(R.pickSec*1000))+')';
            if(previous!==seconds){
                previous=seconds;clock.textContent=seconds+'s';
                if(seconds<=5&&seconds){
                    sound.play('tick');
                    if(!quiet()) play(container,[{opacity:1},{opacity:.55},{opacity:1}],520);
                }
            }
            if(left) frame=requestAnimationFrame(loop);
        };loop();
    }
    function build(old) {
        const k=s.side||'L', other=k==='L'?'R':'L', id=s.cur[k];
        const active=!!id&&s.pickers[k]===s.me;
        const left=lineup(k,active), right=lineup(other);
        const newPick=!old||old.cur?.[k]!==id;
        const same=old?.phase==='pick'&&stage?.isConnected&&!newPick&&old.pickers[k]===s.pickers[k];
        const previous=stage?.querySelector('.d2-own .d2-card');
        if(old?.cur?.[k] && chosen!=null&&s.team[k][chosen]===old.cur[k]&&!quiet()) fly(previous,left.children[chosen+1]);
        chosen=null;
        if(!same) {
            dismiss();
            stage=div('d2-stage');
            stage.append(div('d2-eyebrow',s.side?'Simultaneous pick':'Spectating'),node('h2','',active?'Choose a role':id?name(s.pickers[k])+' picks':'Lineup complete'));
            const cards=div('d2-hand');
            for(const side of [k,other]) cards.append(div(side===k?'d2-own':'d2-rival'));
            stage.append(cards,div('d2-time'),button('d2-ghost d2-roll','R  ·  Reroll   '+s.rr[k]+' / 1',()=>submit({k:'reroll'}),!active||!s.rr[k]),
                div('d2-help',active?'Drag the card, click a role or press 1–6':'Stats unlock at the clash'));
        }
        rails.replaceChildren(left,stage,right);
        for(const side of [k,other]){
            if(same&&old.cur[side]===s.cur[side]) continue;
            const slot=stage.querySelector(side===k?'.d2-own':'.d2-rival'), value=s.cur[side];
            slot.replaceChildren(node('small','',side===s.side?'Your pull':side===other&&s.side?'Rival pull':owner(side)));
            if(!value){slot.append(div('d2-done','✓'));continue}
            const item=pull(value);slot.append(item);
            if(active&&side===k) draggable(item,value);
            if(!old||old.cur?.[side]!==value) showFace(item,value);
        }
        const time=stage.querySelector('.d2-time');time.replaceChildren();
        if(id) timer(time,k);
    }
    function auction(old){
        const won=s.phase==='won', lot=s.lot, p=won?s.win.p:lot.turn;
        const mine=p===s.me, key='p'+s.me;
        const change=old?.lotn!==s.lotn, sold=won&&old?.phase!=='won';
        if(change||sold) dismiss();
        if(!selected||!s.team[selected]||won) selected=won?'p'+p:s.team[key]?key:'p'+s.players[0];
        if(!won&&old?.phase==='won'&&s.team[key]) selected=key;
        const left=lineup(selected,mine&&won);
        const prior=stage?.querySelector('.d2-lot .d2-card');
        const priorAmount=old?.evn===s.evn&&mine ? stage?.querySelector('.d2-amount')?.value : null;
        const roster=div('d2-roster');
        roster.append(div('d2-eyebrow','Bidders  /  '+s.players.length));
        for(const player of s.players){
            const k='p'+player, cash=s.budget[k];
            const info=div('d2-who');
            const status=player===p?(won?'Won':'On turn'):player===lot.by?'Leading':s.team[k].every(Boolean)?'Full':!cash?'Spent':lot.out.includes(player)?'Passed':s.team[k].filter(Boolean).length+' / 6';
            info.append(node('strong','',name(player)),node('small','',status));
            const row=button('d2-bidder'+(player===p?' current':'')+(k===selected?' viewing':''),'',()=>{
                selected=k;
                if(won&&mine) selected=key;
                render(s);
            });
            const coins=div('d2-coins');
            for(let i=0;i<Math.ceil(cash/3);i++) coins.append(node('i'));
            row.append(info,coins,node('strong','','$'+cash));roster.append(row);
            if(s.ev.k==='place'&&s.ev.p===player&&!quiet()&&change&&prior){
                fly(prior,selected===k?left.children[s.ev.slot+1]:row);
            }
        }
        stage=div('d2-stage d2-auction');
        const holder=div('d2-lot'), item=change||!prior?pull(lot.c):prior;
        holder.append(item);
        const headline=won?'Sold to '+name(p):mine?'Your bid':name(p)+' bids';
        const counter=div('d2-counter','$'+(won?s.win.amt:lot.hi));
        stage.append(div('d2-eyebrow','Lot '+String(s.lotn).padStart(2,'0')+'  /  Auction'),node('h2','',headline),holder,counter);
        const controls=div('d2-actions');
        const message=div('d2-call');
        stage.append(controls,message);
        rails.replaceChildren(left,stage,roster);
        if(change) showFace(item,lot.c,true);
        if((s.ev.k==='bid'||sold)&&old?.evn!==s.evn){
            sound.play('bid');
            if(!quiet()) play(counter,[{transform:'scale(1.7)'},{transform:'scale(.92)'},{transform:'none'}],320);
        }
        if(won){
            if(sold){
                sound.play(RARITIES[db[lot.c].r].key);
                if(!quiet()) play(item,[{transform:'scale(1)'},{transform:'scale(1.075)'},{transform:'none'}],450);
            }
            if(mine) draggable(item,lot.c);
            controls.textContent=mine?'Drag or choose an open role':'Waiting for placement';
            message.textContent=mine?'Click a slot or press 1–6':name(p)+' is choosing';
            return;
        }
        const minimum=lot.hi?lot.hi+R.minRaise:R.openMin;
        const amount=node('input','d2-amount');
        Object.assign(amount,{type:'number',min:minimum,max:s.budget['p'+p],value:priorAmount??minimum,step:1,disabled:!mine});
        amount.setAttribute('aria-label','Bid in dollars');
        const send=()=>{
            if(!amount.reportValidity()) return;
            submit({k:'bid',amount:amount.valueAsNumber});
        };
        amount.required=true;
        amount.onkeydown=e=>{if(mine&&e.key==='Enter') send()};
        const bid=button('d2-primary d2-bid','Bid',send,!mine);
        const pass=button('d2-ghost d2-pass','Pass',()=>submit({k:'pass'}),!mine||!canPass(s,p));
        controls.append(amount,bid,pass);
        if(running.size){
            // Keep native keyboard and pointer controls synchronized with the reveal.
            const enabled=[amount,bid,pass].filter(el=>!el.disabled);
            enabled.forEach(el=>el.disabled=true);
            Promise.all([...running].map(a=>a.done)).then(()=>enabled.forEach(el=>el.disabled=false));
        }
        const lead=lot.by?name(lot.by)+' leads':'Open at $1';
        const countdown=()=>{
            const secs=Math.ceil((s.changed+8000-X.srvNow())/1000);
            const text=lead+(secs>3?'':secs>0?'  ·  Last call '+secs:'  ·  Waiting for '+name(p));
            if(message.textContent!==text){
                message.textContent=text;
                if(secs>0&&secs<=3) sound.play('tick');
            }
            if(secs>0) frame=requestAnimationFrame(countdown);
        };countdown();
    }
    function auctionTotals(tabs,body){
        const detail=t=>{
            const title=div('d2-auction-row d2-eyebrow');
            for(const x of ['Role','Character','Base × scale','Score','Rarity','Bonus','Total']) title.append(node('span','',x));
            body.replaceChildren(title);
            t.rows.forEach(r=>{
                const line=div('d2-auction-row');
                for(const v of [r.role,r.c?.n||'Open',r.raw+' × '+r.mult,r.score,RARITIES[r.rar]?.name||'—','+'+r.bonus,r.total]) line.append(node('span','',v));
                body.append(line);
            });
            body.append(div('d2-sum',t.roles+' role points  +  '+t.bonus+' rarity  =  '+t.total+'   ·   $'+t.money+' left'));
            Array.from(tabs.children).forEach((el,i)=>el.classList.toggle('gold',s.final[i].key===t.key));
        };
        for(const t of s.final){
            const tab=button('d2-result-tab','#'+t.place+'  '+owner(t.key)+'  ·  '+t.total,()=>detail(t));
            tabs.append(tab);
        }
        detail(s.final.find(t=>t.players.includes(s.me))||s.final[0]);
    }
    function clash() {
        const K=s.battle, version=++seq, C=R.clash;
        const left=lineup('L'), right=lineup('R');
        stage=div('d2-stage d2-battle');
        rails.replaceChildren(left,stage,right);
        skip.hidden=false;
        if(quiet()||prefs.fast){skipAll();return}
        const vs=div('d2-vs','VS');
        stage.append(div('d2-eyebrow','Lineups revealed'),vs);
        for(const [i,line] of [left,right].entries()){
            play(line,[{opacity:0,transform:'translateX('+(i?45:-45)+'%)'},{opacity:1,transform:'none'}],520);
            line.querySelectorAll('.d2-icon').forEach((el,j)=>play(el,[{transform:'rotateY(90deg)'},{transform:'none'}],430,{delay:270+j*125,fill:'backwards'}));
        }
        const wins={L:0,R:0};
        let role=-1, verdict=false, tally, counters, cards, decided=false, slow=false;
        const tick=()=>{
            if(version!==seq||!stage.isConnected) return;
            const t=X.srvNow()-s.clash.at-C.revealMs;
            if(t<0){frame=requestAnimationFrame(tick);return}
            const i=Math.min(5,Math.floor(t/C.roleMs)), elapsed=t-i*C.roleMs;
            if(i!==role){
                role=i; verdict=false;
                wins.L=wins.R=0;decided=false;
                for(const row of K.rows.slice(0,i)){
                    if(row.win) wins[row.win]++;
                    if(Math.abs(wins.L-wins.R)>5-row.i) decided=true;
                }
                const row=K.rows[i];
                slow=!decided&&(i===5||Math.abs(wins.L-wins.R+(row.win==='L'?1:row.win==='R'?-1:0))>5-i);
                const title=node('h2','',row.role);
                tally=div('d2-tally',wins.L+'   :   '+wins.R);
                const hand=div('d2-hand');
                cards=[]; counters=[];
                stage.replaceChildren(div('d2-eyebrow','Role '+(i+1)+' / 6'),title,tally,hand);
                play(title,[{opacity:0,transform:'scale(1.35)'},{opacity:1,transform:'none'}],360);
                pair.forEach((k,j)=>{
                    const cell=div('d2-fighter'), counter=div('d2-counter','0');
                    const item=pull(row[k].id,K.rows.map((r,index)=>[r.role,row[k].stats[index]]));
                    cards.push(item);counters.push(counter);cell.append(item,counter);hand.append(cell);
                    play(cell,[{opacity:0,transform:'translateX('+(j?60:-60)+'%)'},{opacity:1,transform:'none'}],440,{delay:180,fill:'backwards'});
                    const list=j?right:left;
                    list.querySelectorAll('.d2-slot').forEach((el,n)=>el.classList.toggle('d2-duel',n===i));
                });
                sound.play('flip');
            }
            const row=K.rows[i];
            const f=Math.min(1,Math.max(0,(elapsed-640)/(slow?1650:1000)));
            pair.forEach((k,j)=>{
                const score=String(Math.floor(row[k].stat*(1-(1-f)**(slow?3:2))));
                if(counters[j].textContent!==score) counters[j].textContent=score;
            });
            if(f===1&&!verdict){
                verdict=true;
                if(row.win){
                    wins[row.win]++;
                    const j=row.win==='L'?0:1;
                    cards[1-j].style.opacity='.33';
                    play(cards[j],[{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],480);
                    tally.textContent=wins.L+'   :   '+wins.R;
                    sound.play('bid');
                }else tally.textContent='Draw · '+wins.L+' : '+wins.R;
            }
            if(i===5&&elapsed>C.finalMs){
                stage.replaceChildren(div('d2-eyebrow',K.by==='total'?'Stat tiebreak':K.by==='roles'?'Role wins':'Rematch'),node('h2','',K.winner?team(K.winner)+' wins':'Draw'),div('d2-vs',K.wins.L+' : '+K.wins.R));
                play(stage,[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],500);
                return;
            }
            frame=requestAnimationFrame(tick);
        }; tick();
    }
    function results() {
        const build=s.type==='build', best=s.final.filter(t=>t.place===1);
        const panel=div('d2-results'), tabs=div('d2-tabs'), body=div('d2-sheet');
        const footer=div('d2-actions');
        if(X.amHost()){
            footer.append(button('d2-ghost','Lobby',()=>X.backToLobby(true)),button('d2-primary','Rematch',start,s.phase!=='over'));
        }else footer.append(div('d2-help','Waiting for the host'));
        if(s.phase!=='over') footer.prepend(div('d2-help','Clash still playing for the room'));
        const title=best.length>1?'Draw · Rematch':owner(best[0].key)+' wins';
        panel.append(div('d2-eyebrow',build?(s.battle.by==='total'?'Stat tiebreak':'Role clash'):'Final standings'),node('h2','',title),tabs,body,footer);
        rails.replaceChildren(panel);
        if(build) {
            const K=s.battle;
            tabs.textContent=team('L')+'   '+K.wins.L+' — '+K.wins.R+'   '+team('R');
            for(const row of K.rows){
                const line=div('d2-row');
                line.append(portrait(db[row.L.id]),node('span','',db[row.L.id].n),node('b',row.win==='L'?'gold':'',row.L.stat),node('small','',row.role),node('b',row.win==='R'?'gold':'',row.R.stat),node('span','',db[row.R.id].n),portrait(db[row.R.id]));
                body.append(line);
            }
            body.append(div('d2-sum','Stat totals    '+K.tot.L+'   /   '+K.tot.R));
        } else auctionTotals(tabs,body);
    }
    function render(next,refresh=false){
        const old=s;
        const fresh=s?.mid!==next.mid;
        if(fresh) {reset();shell()}
        const change=fresh||page!==next.phase;
        if(!change&&!refresh&&next.phase==='clash') return;
        if(page==='summary'&&next.phase==='clash'&&!refresh) return;
        s=next;page=s.phase;
        cancelAnimationFrame(frame);seq++;
        if(change||refresh) dismiss();
        root.classList.toggle('quiet',quiet());
        bar.textContent=(s.type==='build'?s.fmt+'v'+s.fmt+'  /  Build':'Auction')+'   ·   '+(s.rs==='classic'?'Classic':s.rs==='mixed'?'Mixed':label(s.rs))+' roles';
        if(s.phase==='pick') build(fresh||refresh?null:old);
        else if(s.phase==='clash') clash();
        else if(s.phase==='over'){
            results();
            if(change) sound.play(s.final.some(t=>t.place===1&&t.players.includes(s.me))?'win':'loss');
        } else auction(fresh||refresh?null:old);
        if(change&&!quiet()) play(rails,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],280);
    }
    function warm(series){
        const key=series.join();
        if(!warmups.has(key)) warmups.set(key,Promise.all([sound.load(),preload(Object.values(db).filter(c=>series.includes(c.s)))]));
        return warmups.get(key);
    }
    return {render,warm,reset,unlock:()=>sound.play('flip')};
}
