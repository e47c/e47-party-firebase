import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {Room} from './match.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url)),images=resolve(dir,'../../../images')+sep;
const rooms=new Map(),host='127.0.0.1',port=15147,origin='http://'+host+':'+port;
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.webm':'audio/webm'};
function request(a){
 let room=rooms.get(a.code);
 if(a.kind==='create'){
  if(rooms.size>=80)throw Error('Too many open tables');
  let code;do{code=randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code));
  room=new Room(a);rooms.set(code,room);return {code,token:room.join(a.name)};
 }
 if(!room)throw Error('Room unavailable');
 if(a.kind==='join')return {code:a.code,token:room.join(a.name)};
 const member=room.member(a.token);
 room.last=member.seen=Date.now();
 if(member.away){member.away=false;room.revision++}
 if(a.kind!=='sync')room.action(member,a);
 return a.revision===room.revision?{}:room.view(member);
}
setInterval(()=>{
 for(const [code,r] of rooms) {
  if(Date.now()-r.last>3600000){rooms.delete(code);continue}
  r.tick();
 }
},200).unref();
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://s4.anilist.co; frame-ancestors 'none'; base-uri 'none'");
 if(req.headers.host!==host+':'+port){res.writeHead(403);res.end();return}
 if(req.method==='POST'&&req.url==='/api'&&req.headers.origin===origin&&req.headers['content-type']==='application/json'){
  res.setHeader('Content-Type','application/json');
  try{
   let raw='';
   for await(const chunk of req){raw+=chunk;if(raw.length>2048)throw Error('Request too large')}
   res.end(JSON.stringify(request(JSON.parse(raw))));
  }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message.slice(0,90)}))}
  return;
 }
 try{
  const url=new URL(req.url,origin).pathname;
  const asset=url.startsWith('/images/'),base=asset?images:dir;
  const filename=resolve(base,url==='/'?'table.html':url.slice(asset?8:1)),type=mime[extname(filename)];
  if(req.method!=='GET'||!filename.startsWith(base)||!type||!/^\/[a-zA-Z0-9_./-]*$/.test(url))throw Error();
  const data=await readFile(filename);
  res.setHeader('Content-Type',type);res.end(data);
 }catch{res.writeHead(404);res.end()}
}).listen(port,host,()=>console.log('Anime UNO review at '+origin));
