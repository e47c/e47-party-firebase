// Loopback only. The emulators must remain private to the local tester.
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {Match} from './referee.mjs';

const host='127.0.0.1:15027', origin='http://'+host;
const sessions=new Map(), matches=new Map(), queues=new Map();
const base=new URL('../../../',import.meta.url);
const mime={'.css':'text/css','.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav','.webm':'audio/webm','.woff2':'font/woff2'};

// Firebase CLI may seed only demo-arcade-default-rtdb. The game uses demo-arcade.
// Initialize this disposable namespace explicitly before allowing any page loads.
for (const [target,file] of [['.settings/rules','database.rules.json'],['storeConfig','store-config.json']]) {
    const expected=await readFile(new URL(file,base),'utf8');
    const r=await fetch('http://127.0.0.1:19192/'+target+'.json?ns=demo-arcade',{
        method:'PUT',redirect:'error',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:expected});
    if(!r.ok) throw Error('Local emulator refused '+file);
}

function localOnly(source) {
    const start=source.indexOf('const firebaseConfig ='), end=source.indexOf('   GLOBAL GAME VARIABLES',start);
    if(start<0||end<0) throw Error('Unexpected app bootstrap.');
    return source.slice(0,start)+`
import {connectAuthEmulator} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {connectDatabaseEmulator} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";
const app=initializeApp({projectId:'demo-arcade',apiKey:'demo-arcade',databaseURL:'https://demo-arcade.firebaseio.com'});
const db=getDatabase(app),auth=getAuth(app);
connectAuthEmulator(auth,'http://127.0.0.1:19099',{disableWarnings:true});
connectDatabaseEmulator(db,'127.0.0.1',19192);
/* =========================================
`+source.slice(end);
}
// Emulator tokens alone are unsuitable for production. Bind a separate local
// session to each identity before the first deal and never accept a seat from JS.
async function identify(req,res){
    const idToken=req.headers.authorization?.slice(7);
    if (!idToken) throw Error('Sign in first.');
    const response=await fetch('http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:lookup?key=demo-arcade',
        {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
    const uid=(await response.json()).users?.[0]?.localId;
    if(!uid) throw Error('Local session expired.');
    const sid=req.headers.cookie?.match(/(?:^|; )draft_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    if(!sessions.has(uid)){
        const key=randomBytes(32).toString('hex');
        sessions.set(uid,key);
        res.setHeader('Set-Cookie','draft_session='+key+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400');
    } else if(sessions.get(uid)!==sid) throw Error('Seat already linked to another browser.');
    return uid;
}
async function room(code,patch){
    const response=await fetch('http://127.0.0.1:19192/rooms/'+code+'.json?ns=demo-arcade',{
        method:patch?'PATCH':'GET',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
        body:patch?JSON.stringify(patch):undefined,signal:AbortSignal.timeout(3000)});
    if(!response.ok) throw Error('Local database unavailable.');
    return response.json();
}
function serial(code,task) {
    const previous=queues.get(code)||Promise.resolve();
    const job=previous.catch(()=>{}).then(task).finally(()=>{if(queues.get(code)===job) queues.delete(code)});
    queues.set(code,job);
    return job;
}
async function dispatch(code,uid,a) {
    const d=await room(code), now=Date.now();
    let m=matches.get(code);
    if(!d||d.closed||d.gameType!=='draft'||(m&&(d.draft?.mid!==m.s.mid||d.status!=='playing'))){
        matches.delete(code); m=null;
    }
    if(!a && !m) return;
    if(a?.k==='start'){
        if(!d||d.closed) throw Error('Room closed.');
        const next=new Match(d,uid,now);
        await room(code,next.envelope());
        matches.set(code,next);
        return {ok:true};
    }
    if(!m) throw Error('Return to the lobby and start a new local match.');
    if(m.advance(d,now)) m.dirty=true;
    if(m.dirty){await room(code,m.envelope());m.dirty=false}
    if(!a) return;
    if(a.k==='view') return m.view(d,uid);
    m.move(d,uid,a,now);
    m.dirty=true;
    await room(code,m.envelope());
    m.dirty=false;
    return {ok:true};
}
setInterval(()=>{
    for(const [code,m] of matches) {
        if(m.s.phase==='over'&&!m.dirty){
            if(Date.now()-m.changed>3600000) matches.delete(code);
        } else if(!queues.has(code)) serial(code,()=>dispatch(code)).catch(e=>console.warn(e.message));
    }
},400).unref();

createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    try {
        if(req.headers.host!==host) throw Error('Local origin required.');
        const path=new URL(req.url,origin).pathname;
        if(req.method==='POST'&&path==='/api/draft'){
            if(req.headers.origin!==origin) throw Error('Local origin required.');
            let body='';
            for await (const part of req){body+=part;if(body.length>2048) throw Error('Request too large.')}
            const a=JSON.parse(body), code=a.room;
            if(typeof code!=='string'||!/^[A-Z0-9]{6}$/.test(code)) throw Error('Invalid room.');
            const uid=await identify(req,res);
            const data=a.k==='register'?{ok:true}:await serial(code,()=>dispatch(code,uid,a));
            res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data));return;
        }
        const file=path==='/'?'index.html':decodeURIComponent(path.slice(1));
        const type=mime[extname(file)];
        if(!type||!/^((js|css|images|data|audio)\/[\w. /-]+|index.html|packs.json|store-config.json)$/.test(file)||file.includes('..')||file.startsWith('js/modes/draft/needs-review')){
            res.writeHead(404);res.end();return;
        }
        if(file.startsWith('images/')||file.startsWith('audio/')||file.includes('/draft/audio/')) res.setHeader('Cache-Control','private, max-age=3600');
        const data=await readFile(new URL(file,base));
        const content=file==='js/game.js'?localOnly(data.toString()):data;
        res.writeHead(200,{'Content-Type':type});res.end(content);
    } catch(e) {
        res.writeHead(e.code==='ENOENT'?404:400,{'Content-Type':'application/json'});
        res.end(JSON.stringify({error:e.code?'Resource unavailable':e.message}));
    }
}).listen(15027,'127.0.0.1',()=>console.log(origin));
