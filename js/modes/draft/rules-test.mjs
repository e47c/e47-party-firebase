// Run with the demo-arcade Auth and Database emulators, using throwaway anonymous users.
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';

const codes=randomBytes(3).toString('hex').toUpperCase();
const url='http://127.0.0.1:19192/rooms/'+codes;
async function create(){
    const r=await fetch('http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-arcade',
        {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
    assert(r.ok);
    return r.json();
}
const [host,guest]=await Promise.all([create(),create()]);
async function write(who,path,value,expected=401){
    const response=await fetch(url+path+'.json?ns=demo-arcade'+(who?'&auth='+encodeURIComponent(who.idToken):''),{
        method:'PUT',headers:who?{}:{Authorization:'Bearer owner'},body:JSON.stringify(value)});
    assert.equal(response.status,expected,path+' returned '+response.status);
}
const room={createdAt:Date.now(),host:1,gameType:'draft',status:'waiting',player1:{uid:host.localId,name:'A',ready:false}};
const draft={mid:1,phase:'pick',sides:{L:[1],R:[2]},type:'build',evn:0};
await write(host,'',room,200);
await write(guest,'/player2',{uid:guest.localId,name:'B',ready:false},200);
try{
    await write(host,'/draft',draft);
    await write(host,'/status','playing');
    await write(null,'',{...room,player2:{uid:guest.localId,name:'B'},draft,matchId:1,status:'playing'},200);
    for(const who of [host,guest]){
        await write(who,'/draft/phase','over');
        await write(who,'/draft/final',[{place:1,total:5000}]);
        await write(who,'/draft/evn',2);
        await write(who,'/draft',null);
        await write(who,'/lastResult',{mode:'draft',key:'draft:1',scores:{p1:5000}});
        await write(who,'/matchId',2);
    }
    console.log('PASS Draft database guards for host and guest');
} finally{await write(null,'',null,200)}
