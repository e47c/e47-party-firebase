import {session,el,original,pages,status,identify,showPass} from './common.js';
import {checkProfile,validUid} from './account.js';

const parentWindow=window.opener;
let channel,from,copy,existing;
const cancel=el('cancel'), approve=el('approve'), revoke=el('revoke');
cancel.onclick=()=>{
    channel?.postMessage({kind:'cancel'});
    if (parentWindow) window.close();
    else location.replace('../');
};
async function load() {
    from=await session(original,'/__/firebase/init.json');
    if (!from) {
        status('No original sign-in found. Use the same browser profile and device where you played on e47-party.web.app. Do not clear site data.',true);
        return;
    }
    const id=from.uid;
    existing=await from.read('walletLinks/'+id);
    revoke.hidden=!existing;
    revoke.onclick=async()=>{
        if (!confirm('Stop the linked Pages account from using this wallet? Your credits and purchases will remain here.')) return;
        try {
            await from.choose('walletLinks',null);
            channel?.postMessage({kind:'cancel'});
            location.replace('./approve.html');
        } catch {status('Could not disconnect. Check your connection and try again.',true)}
    };
    const wallet=await from.read('wallets/'+id);
    if (!wallet) {
        status('No original wallet found. Open the old game in this browser and verify your player card before trying again.',true);
        return;
    }
    const profile=localStorage.getItem('gw_profile_v1') || JSON.stringify({v:1,name:localStorage.getItem('gw_name')||''});
    const activity=localStorage.getItem('aap_credits_v1');
    copy={profile,activity:activity && JSON.parse(activity)?.owner===id ? activity : null,
        archive:localStorage.getItem('aap_credits_v1_archive')};
    showPass('Original Arcade Pass',checkProfile(profile),wallet);
    if (!parentWindow) {
        el('start').hidden=false;
        status(existing?'A Pages account is linked.':'Start the transfer from the new site.');
        return;
    }
    status('Waiting for the GitHub Pages window…');
    function connect(event) {
        if (event.source!==parentWindow || event.origin!==pages || event.data?.kind!=='pair' || !event.ports[0]) return;
        const {to,number}=event.data;
        if (!validUid(to) || to===id || !/^\d{6}$/.test(number)) return;
        window.removeEventListener('message',connect);
        channel=event.ports[0];
        if (existing && existing!==to) {
            status('Another Pages account is already linked. Only disconnect it if you intend to replace its access.',true);
            channel.postMessage({kind:'busy'});
            return;
        }
        identify(number);
        channel.postMessage({kind:'ready'});
        status('Review this account before sharing it.');
        approve.hidden=false;
        const expires=Date.now()+120000;
        approve.onclick=async()=>{
            approve.disabled=true;
            cancel.disabled=true;
            revoke.disabled=true;
            try {
                if (parentWindow.closed || Date.now()>expires) throw Error('Expired.');
                from.check();
                if ((localStorage.getItem('gw_profile_v1') || profile)!==profile) throw Error('Progress changed.');
                await from.choose('walletLinks',to);
                channel.postMessage({kind:'approved',from:id,to,copy});
                approve.hidden=true;
                cancel.textContent='Close';
                cancel.onclick=()=>window.close();
                cancel.disabled=false;
                revoke.hidden=false;
                revoke.disabled=false;
                status('Approved. Check the transfer result in the Pages window. Your original pass stays here.');
            } catch {
                cancel.disabled=false;
                status('Approval could not be verified. Close this window and try again from Pages.',true);
                channel.postMessage({kind:'retry'});
            }
        };
    }
    window.addEventListener('message',connect);
    parentWindow.postMessage({kind:'old-site-ready'},pages);
}
load().catch(()=>status('Unable to verify your original save. Check the old game and your connection, then retry.',true));
