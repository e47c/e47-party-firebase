// Only talks to loopback emulators. node tools/wallet-rules-test.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { newWallet } from "../js/shop/wallet.js";
import { SKIN_ITEMS } from "../js/shop/shop.js";
import { resultToDb } from "../js/modes/result.js";

const file = name => JSON.parse(readFileSync(new URL("../" + name, import.meta.url)));
const config = file("store-config.json");
assert.deepEqual(config.items, Object.fromEntries(SKIN_ITEMS.map(i => [i.id, i.price])));
assert.equal(SKIN_ITEMS.length, 16);
const auth = async () => {
    const response = await fetch("http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-arcade",
        { method: "POST", headers: {"Content-Type": "application/json"}, body: '{"returnSecureToken":true}' });
    assert.ok(response.ok); return response.json();
};
const owner = { admin: true };
let checks = 0;
async function request(user, method, path, value, ok = true) {
    const response = await fetch("http://127.0.0.1:19192/" + path + ".json?ns=demo-arcade" +
        (user?.idToken ? "&auth=" + encodeURIComponent(user.idToken) : ""), {
        method, headers: user?.admin ? { Authorization: "Bearer owner" } : {},
        body: value === undefined ? undefined : JSON.stringify(value)
    });
    const json = await response.json();
    if (ok !== response.ok || (!ok && ![401,403].includes(response.status))) {
        throw Error("Check " + (checks+1) + " " + method + " " + path.split("/")[0] + " " +
            (value?.action || "") + " status " + response.status + " " + (json?.error || "unexpected success"));
    }
    checks++; return json;
}
await request(owner,"PUT",".settings/rules",file("database.rules.json"));
await request(owner,"PUT","storeConfig",config);
const a = await auth(), b = await auth();
const path = "wallets/" + a.localId;
const put = (data, ok = true) => request(a,"PUT",path,data,ok);
const open = newWallet();
await request(a,"PUT","storeConfig/items/sf_fxbronze",1,false);
await request(null,"PUT",path,open,false);
await put({...open,credits:101},false);
await put({...open,owned:{...open.owned,sf_fxbronze:true}},false);
await put(open);
await request(b,"GET",path,undefined,false);
await request(b,"PUT",path,open,false);
await request(a,"DELETE",path,undefined,false);
await request(a,"PATCH",path,{credits:999},false);
await request(a,"PUT",path+"/owned/bg_fxflame",true,false);
const buy = (w,id) => ({ ...w, credits:w.credits-config.items[id], action:"skin", item:id, receipt:crypto.randomUUID(), owned:{...w.owned,[id]:true} });
const first = buy(open,"sf_fxbronze");
await put({...first,credits:61},false);
await put({...first,owned:open.owned},false);
await put({...first,owned:{...first.owned,bg_fxbronze:true}},false);
await put({...first,owned:{...first.owned,bg_fxflame:null}},false);
await put({...first,debug:true},false);
await put({...first,day:1},false);
await put({...first,sf:first.item},false);
await put(buy(open,"sf_fxflame"),false);
// Racing clients must never both spend the same balance on the same item.
const race = await Promise.all([first, {...first,receipt:"second-buy"}].map(async v => {
    const response=await fetch("http://127.0.0.1:19192/"+path+".json?ns=demo-arcade&auth="+encodeURIComponent(a.idToken),
        {method:"PUT",body:JSON.stringify(v)});
    return response.status;
}));
assert.deepEqual(race.sort(), [200,401]);
checks++;

await put(buy(first,first.item),false);
await put(open,false);
const eq = {...first,action:"equip",item:"",receipt:"equip",sf:first.item};
await put({...eq,bg:"bg_fxbronze"},false);
await put({...eq,bg:"sf_fxbronze"},false);
await put({...eq,owned:open.owned},false);
await put(eq);
const both=buy(eq,"bg_fxbronze");
await put(both); assert.equal(both.credits,0);
const day=Math.floor(Date.now()/86400000);
const daily={...both,action:"daily",item:"",day,streak:1,receipt:"daily",credits:30};
await put({...daily,credits:100},false);
await put({...daily,day:day+1},false);
await put({...daily,streak:7},false);
await put(daily);
await put({...daily,receipt:"again",credits:60},false);
const code = "TE" + crypto.randomUUID().slice(0,4).toUpperCase();
const stamp=Date.now()-65000;
const result=resultToDb({v:1, mode:"feud", key:"feud:"+stamp, startedAt:stamp, endedAt:Date.now(),
    players:[{uid:a.localId,slot:1},{uid:b.localId,slot:2}],placements:[{slot:1,place:1},{slot:2,place:2}]});
const room="rooms/"+code;
const tx={...daily,action:"game",receipt:"game",room:code,seat:"1",other:"2",index:"0",opponent:"1",gamesDay:day,games:1,
    credits:90,gameAt:{".sv":"timestamp"},match:stamp};
await put(tx,false);
await request(owner,"PUT",room,{createdAt:stamp, host:1, status:"waiting", gameType:"feud",player1:{uid:a.localId,name:"Host"},player2:{uid:b.localId,name:"Guest"},lastResult:result});
const proofA = {room:code,seat:"1",at:{".sv":"timestamp"}};
const proofB = {...proofA,seat:"2"};
await request(a,"PUT","rewardSeats/"+b.localId,proofB,false);
await request(a,"PUT","rewardSeats/"+a.localId,proofB,false);
await request(a,"PUT","rewardSeats/"+a.localId,proofA);
await put(tx,false);
await request(b,"PUT","rewardSeats/"+b.localId,proofB);
await request(a,"PATCH",room+"/player1",{sf:"fxflame"},false);
await request(a,"PATCH",room+"/player1",{bg:"fxwater"},false);
await request(a,"PATCH",room+"/player1",{sf:"fxbronze",bg:"fxbronze"});
await request(b,"PATCH",room+"/player2",{sf:"fxbronze"},false);
await request(a,"PATCH",path,{item:"x".repeat(5000)},false);
await put({...tx,credits:91},false);
await put({...tx,index:"1"},false);
await put({...tx,games:2},false);
await put({...tx,other:"1"},false);
await put({...tx,extra:"arbitrary"},false);
const g=await put(tx);
await put({...tx,receipt:"replay",games:2,credits:160},false);
await request(owner,"PUT",path+"/games",20);
await request(owner,"PUT",path+"/gameAt",Date.now()-50000);
await request(owner,"PUT",room+"/lastResult/startedAt",stamp+1);
await put({...tx,receipt:"limit",games:21,match:stamp+1,credits:150},false);
await request(owner,"PUT",path,g);
const second={...tx,receipt:"game2",games:2,credits:160,match:stamp+1};
await put(second,false);
await request(owner,"PUT",path+"/gameAt",Date.now()-50000);
await put({...second,credits:150},false);
await put(second);
await put({...second,receipt:"invalid",credits:500,action:"unavailable"},false);
await request(a,"PATCH",room,{gameType:"unavailable"},false);
await request(a,"PATCH",room+"/player1",{vote:"unavailable"},false);
await request(a,"DELETE","rewardSeats/"+a.localId);
await request(b,"DELETE","rewardSeats/"+b.localId);
await request(owner,"DELETE",room);
let w={...open,credits:10000};
await request(owner,"PUT",path,w);
for (const i of SKIN_ITEMS) {
    const next=buy(w,i.id);
    await put({...next,credits:next.credits+1},false);
    w=await put(next);
    w=await put({...w,action:"equip",item:"",receipt:crypto.randomUUID(),[i.slot]:i.id});
}
// Seed the previous day only through the emulator admin to test an entire streak.
for (let n=1; n<=8; n++) {
    const before = {...open,day:day-1,streak:n-1};
    await request(owner,"PUT",path,before);
    const v = {...before,action:"daily",receipt:"streak-"+n,day,streak:n,credits:100+[30,30,40,40,50,50,100,30][n-1]};
    await put({...v,credits:v.credits+1},false);
    await put(v);
}
await request(owner,"DELETE",path);
// Pairing needs independent, reciprocal consent. Reading or naming a UID gives no rights.
const source=await auth(), target=await auth(), stranger=await auth();
const donor="wallets/"+source.localId, dest="wallets/"+target.localId;
const grant="walletLinks/"+source.localId, claim="walletSources/"+target.localId;
await request(source,"PUT",donor,open);
await request(target,"PUT",dest,open);
await request(stranger,"PUT","wallets/"+stranger.localId,open);
await request(null,"PUT",grant,target.localId,false);
await request(source,"PUT",grant,source.localId,false);
await request(source,"PUT",grant,"../fake",false);
await request(target,"PUT",grant,target.localId,false);
await request(target,"PUT",claim,source.localId,false);
await request(source,"PUT",grant,target.localId);
await request(source,"PUT",grant,stranger.localId,false);
await request(source,"PUT",claim,source.localId,false);
await request(target,"GET",donor,undefined,false);
await request(stranger,"GET",grant,undefined,false);
await request(stranger,"PUT","walletSources/"+stranger.localId,source.localId,false);
await request(target,"PUT",claim,source.localId);
await request(target,"PUT",claim,source.localId);
await request(stranger,"GET",claim,undefined,false);
await request(stranger,"GET",donor,undefined,false);
await request(target,"DELETE",donor,undefined,false);
await request(target,"PATCH",donor,{credits:999},false);
await request(target,"PUT",donor+"/owned/sf_fxflame",true,false);
await request(target,"PUT",donor,first);
await request(source,"PUT",donor,first,false);
await request(target,"PUT",donor,eq);
await request(source,"PUT",donor,both);
assert.deepEqual(await request(target,"GET",donor),both);
assert.deepEqual(await request(source,"GET",donor),both);
assert.deepEqual(await request(target,"GET",dest),open);
await request(target,"PUT",donor,daily);
const pairedResult=resultToDb({v:1,mode:"feud",key:"feud:"+stamp,startedAt:stamp,endedAt:Date.now(),
    players:[{uid:target.localId,slot:1},{uid:b.localId,slot:2}],placements:[{slot:1,place:1},{slot:2,place:2}]});
await request(owner,"PUT",room,{createdAt:stamp,host:1,status:"waiting",gameType:"feud",
    player1:{uid:target.localId,name:"Linked"},player2:{uid:b.localId,name:"Guest"},lastResult:pairedResult});
await request(target,"PATCH",room+"/player1",{sf:"fxbronze",bg:"fxbronze"});
await request(target,"PATCH",room+"/player1",{sf:"fxflame"},false);
await request(target,"PUT","rewardSeats/"+target.localId,proofA);
await request(b,"PUT","rewardSeats/"+b.localId,proofB);
await request(target,"PUT",donor,tx);
await request(target,"PUT",dest,{...tx,credits:160,day:0,streak:0,owned:open.owned,sf:""},false);
await request(target,"PUT",donor,{...tx,receipt:"replay",games:2,credits:160},false);
await request(source,"DELETE",grant);
await request(target,"GET",donor,undefined,false);
await request(target,"PUT",donor,both,false);
assert.equal((await request(source,"GET",donor)).credits,90);
assert.deepEqual(await request(target,"GET",dest),open);
await request(owner,"DELETE",room);
console.log(checks+" wallet emulator checks passed");
