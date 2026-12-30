// The original Pages profile always keeps its own keys. A transfer changes
// one pointer only after the complete new snapshot has been verified.
export const base = 'e47-party:';
export const validUid = value => typeof value==='string' && /^[a-zA-Z0-9_-]{20,64}$/.test(value);
export const namespace = id => base+'pass:'+id+':';
const pointer = base+'activePass';
export function selected() {
    try {
        const p = localStorage.getItem(pointer);
        if (p && /^e47-party:pass:[a-zA-Z0-9_-]{20,64}:$/.test(p) && localStorage.getItem(p+'ready')) return p;
    } catch {}
    return base;
}
export const active = selected();
export function walletFor(uid) {
    if (active===base) return uid;
    if (localStorage.getItem(active+'ready')!==uid) return null;
    return active.split(':')[2];
}
export function activate(p, uid) {
    if (p===base) localStorage.removeItem(pointer);
    else {
        if (localStorage.getItem(p+'ready')!==uid) throw Error('Incomplete transfer.');
        localStorage.setItem(pointer,p);
    }
    if (selected()!==p) throw Error('Unable to switch profiles.');
}
export function checkProfile(raw) {
    if (typeof raw!=='string' || raw.length>300000) throw Error('Invalid profile.');
    const profile = JSON.parse(raw,(k,v)=>{
        if (['__proto__','constructor','prototype'].includes(k)) throw Error('Invalid profile field.');
        return v;
    });
    if (profile?.v!==1 || typeof profile.name!=='string') throw Error('Unexpected profile format.');
    return profile;
}
export function storeCopy(from,to,copy) {
    if (!validUid(from) || !validUid(to) || from===to) throw Error('Invalid account.');
    const p=namespace(from);
    const name=checkProfile(copy.profile).name;
    if (!localStorage.getItem(p+'ready')) {
        const entries=[['gw_profile_v1',copy.profile],['gw_name',name]];
        if (copy.activity) {
            const saved=JSON.parse(copy.activity);
            if (saved?.owner===from && Array.isArray(saved.ledger)) {
                entries.push(['aap_credits_v1',JSON.stringify({...saved,owner:to})]);
            }
        }
        if (copy.archive) entries.push(['aap_credits_v1_archive',copy.archive]);
        for (const [key,value] of entries) {
            // A failed write can leave a partial copy. Resume it without
            // rolling back any local progress that already survived.
            if (localStorage.getItem(p+key)!==null) continue;
            localStorage.setItem(p+key,value);
            if (localStorage.getItem(p+key)!==value) throw Error('Storage verification failed.');
        }
    }
    checkProfile(localStorage.getItem(p+'gw_profile_v1'));
    // A retry or reauthorization must never replace newer XP or purchases.
    localStorage.setItem(p+'ready',to);
    activate(p,to);
}
