import {base,active,activate,namespace,validUid,storeCopy,checkProfile} from './account.js';
import {session,el,original,pages,status,identify,showPass} from './common.js';

const start=el('start');
let destination;
function showOption(p,label,account,wallet) {
    const box=showPass(label+(active===p?' · In use':''),account,wallet);
    if (active===p) return;
    const button=document.createElement('button');
    button.className='secondary';
    button.textContent='Use '+label;
    button.onclick=()=>{
        try {
            destination.check();
            activate(p,destination.uid);
            location.assign('../');
        } catch {status('Could not switch. Allow site storage and reload this page.',true)}
    };
    box.append(button);
}
function begin() {
    const to=destination.uid;
    const popup=window.open(original+'/transfer/approve.html','_blank','popup,width=620,height=790');
    if (!popup) {
        status('Allow the old site window to open, then try again.',true);
        return;
    }
    start.hidden=true;
    const number=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
    identify(number);
    status('Check the old site window. Approve only if both numbers match.');
    let port,closed=false;
    const poll=setInterval(()=>{if(popup.closed) finish('Transfer canceled. You can try again.')},600);
    const expiry=setTimeout(()=>finish('Request expired. Start again.'),125000);
    function cleanup() {
        clearInterval(poll);
        clearTimeout(expiry);
        window.removeEventListener('message',ready);
        el('pair').hidden=true;
    }
    function finish(message) {
        if (closed) return;
        closed=true;
        cleanup();
        port?.close();
        status(message,true);
        start.hidden=false;
    }
    function ready(event) {
        if (event.origin!==original || event.source!==popup || event.data?.kind!=='old-site-ready') return;
        window.removeEventListener('message',ready);
        const channel=new MessageChannel();
        port=channel.port1;
        port.onmessage=async({data})=>{
            if (closed) return;
            if (data?.kind==='ready') return;
            if (data?.kind==='busy') return finish('The original account is already paired to a different Pages player.');
            if (data?.kind!=='approved' || data.to!==to || !validUid(data.from)) return finish('Transfer stopped. Try again when ready.');
            closed=true;
            cleanup();
            port.close();
            status('Verifying wallet ownership and saving your profile…');
            try {
                const {from,copy}=data;
                checkProfile(copy.profile);
                await destination.choose('walletSources',from);
                const wallet=await destination.read('wallets/'+from);
                if (!wallet?.owned || !Number.isInteger(wallet.credits)) throw Error('Wallet not available.');
                destination.check();
                storeCopy(from,to,copy);
                popup.close();
                location.replace('./');
            } catch {
                status('Transfer incomplete. Check your connection and free browser storage, then retry. Both original saves remain available.',true);
                start.hidden=false;
            }
        };
        popup.postMessage({kind:'pair',to,number},original,[channel.port2]);
    }
    window.addEventListener('message',ready);
}
async function load() {
    if (active!==base) {
        // Always offer a route back, including after an expired sign-in.
        const fallback=document.querySelector('.back');
        fallback.textContent='Use Pages profile';
        fallback.onclick=()=>activate(base);
    }
    destination=await session(pages,'../firebase-config.json');
    if (!destination) {
        status('Open the new game first to sign in. Then go to Settings and choose Transfer or switch profile.',true);
        return;
    }
    const id=destination.uid;
    const wallet=await destination.read('wallets/'+id);
    if (!wallet) {
        status('Open the new game first to initialize your Pages wallet.',true);
        return;
    }
    const native=localStorage.getItem(base+'gw_profile_v1');
    showOption(base,'Pages profile',native?checkProfile(native):null,wallet);
    const back=document.querySelector('.back');
    back.textContent='Back to game';
    back.onclick=null;
    const prior=await destination.read('walletSources/'+id);
    if (prior && validUid(prior)) {
        const p=namespace(prior);
        if (localStorage.getItem(p+'ready')===id) {
            try {
                const shared=await destination.read('wallets/'+prior);
                if (!shared) throw Error('Disconnected');
                showOption(p,'Transferred profile',checkProfile(localStorage.getItem(p+'gw_profile_v1')),shared);
                el('intro').textContent='Transfer complete. Choose the pass you want to play with.';
                el('detail').textContent='Your transferred pass uses the original wallet. New XP and profile edits stay on the site where you play. Keep this browser’s site data.';
                status('');
                return;
            } catch {
                status('Could not verify the original wallet. Reconnect or choose your Pages profile.',true);
            }
        } else status('Approval found. Repeat the transfer to finish restoring this pass.');
    } else status('');
    start.hidden=false;
    start.onclick=begin;
}
load().catch(()=>status('Could not read your save. Check your connection and site storage, then reload.',true));
