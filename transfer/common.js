import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';
import {getDatabase,get,ref,set} from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js';
import {validUid} from './account.js';

export const original='https://e47-party.web.app', pages='https://e47c.github.io';
export const el=id=>document.getElementById(id);
export function status(text,error=false) {
    el('status').textContent=text;
    el('status').classList.toggle('error',error);
}
export function identify(number) {
    el('pair').hidden=false;
    el('number').textContent=number;
}
export function showPass(label,profile,wallet) {
    const box=document.createElement('div');
    const caption=document.createElement('small'), name=document.createElement('strong');
    caption.textContent=label;
    name.textContent=profile?.name || 'Unnamed player';
    box.append(caption,name);
    if (wallet) {
        const count=Object.values(wallet.owned).filter(Boolean).length;
        box.append((profile?.xp || 0)+' XP · '+wallet.credits+' credits · '+count+' purchases');
    }
    el('profiles').append(box);
    return box;
}
export async function session(origin,configPath) {
    if (window.self!==window.top || location.origin!==origin) throw Error('Unexpected site.');
    const response=await fetch(configPath,{cache:'no-store',redirect:'error'});
    if (!response.ok) throw Error('Client configuration unavailable.');
    const config=await response.json();
    if (config.projectId!=='e47-party' || !config.databaseURL?.startsWith('https://e47-party-default-rtdb.')) throw Error('Wrong project.');
    const app=initializeApp(config), auth=getAuth(app);
    await auth.authStateReady();
    // Never start a fresh guest session in place of the original account.
    const uid=auth.currentUser?.uid;
    if (!validUid(uid)) return null;
    const db=getDatabase(app);
    function check() {
        if (auth.currentUser?.uid!==uid) throw Error('Account changed.');
    }
    async function read(key) {
        check();
        const snap=await get(ref(db,key));
        check();
        return snap.val();
    }
    async function choose(collection,value) {
        check();
        await set(ref(db,collection+'/'+uid),value);
        check();
    }
    return {uid,read,choose,check};
}
