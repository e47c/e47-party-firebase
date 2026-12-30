// No network or real player credentials. Run with node tools/profile-transfer-test.mjs
import assert from 'node:assert/strict';
const entries = new Map();
let failOn;
Object.defineProperty(globalThis,'localStorage',{value:{
    getItem: key=>entries.get(key)??null,
    setItem(key,value) {
        if (key===failOn) throw Error('Full');
        entries.set(key,value);
    },
    removeItem: key=>entries.delete(key)
}});
const {activate,base,namespace,selected,storeCopy}=await import('../transfer/account.js');
const source='a'.repeat(28), target='b'.repeat(28), p=namespace(source);
const native='{"name":"Existing","v":1,"xp":42}';
const imported={name:'Incoming',v:1,xp:1050,ach:{first_win:1},st:{gw:{p:4,w:3}}};
const copy={profile:JSON.stringify(imported),activity:JSON.stringify({owner:source,ledger:[{op:'purchase'}]})};
for (const key of ['gw_profile_v1','gw_name','aap_credits_v1','ready','pointer']) {
    entries.clear();
    entries.set(base+'gw_profile_v1',native);
    failOn=key==='pointer'?base+'activePass':p+key;
    assert.throws(()=>storeCopy(source,target,copy));
    assert.equal(selected(),base);
    assert.equal(localStorage.getItem(base+'gw_profile_v1'),native);
    failOn=null;
    storeCopy(source,target,copy);
    assert.equal(selected(),p);
    assert.deepEqual(JSON.parse(localStorage.getItem(p+'gw_profile_v1')),imported);
    assert.deepEqual(JSON.parse(localStorage.getItem(p+'aap_credits_v1')),{owner:target,ledger:[{op:'purchase'}]});
    const updated=JSON.stringify({...imported,xp:2000});
    localStorage.setItem(p+'gw_profile_v1',updated);
    activate(base);
    assert.equal(localStorage.getItem(base+'gw_profile_v1'),native);
    assert.throws(()=>activate(p,source));
    storeCopy(source,target,copy);
    assert.equal(localStorage.getItem(p+'gw_profile_v1'),updated);
}
assert.throws(()=>storeCopy(source,source,copy));
assert.throws(()=>storeCopy('../',target,copy));
assert.throws(()=>storeCopy(source,target,{profile:'{"v":1,"name":"X","__proto__":{}}'}));
console.log('PASS interrupted saves, storage limits, profile isolation, retry, wallet log and malformed data');
