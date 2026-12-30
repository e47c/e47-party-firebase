import {moves} from './deck.js';

const files=['pickup','drag','slap','draw','shuffle','refuse','turn','last','win','loss',...Object.keys(moves)];
const buffers=new Map(),prefs={master:60,music:38,mute:false,reduce:false};
let context,output,bed,loading,active=false,urgent=false,scheduler,beat=0,next=0;
function volume(){
 document.body.classList.toggle('quiet',prefs.reduce);
 if(!output)return;
 output.gain.setTargetAtTime(prefs.mute||document.hidden?0:prefs.master*.01,context.currentTime,.012);
 bed.gain.setTargetAtTime(active?prefs.music*.01:0,context.currentTime,.15)
}
function setup(){
 if(!window.AudioContext||context)return;
 context=new AudioContext();
 output=context.createGain();output.connect(context.destination);
 bed=context.createGain();bed.connect(output);volume()
}
export function unlock(){
 setup();if(context?.state==='suspended')context.resume().catch(()=>{})
}
export function prime(){
 setup();
 if(!context)return Promise.resolve();
 return loading??=Promise.all(files.map(async name=>{
  try{
   const file=await fetch('audio/'+name+'.webm',{signal:AbortSignal.timeout(5000)});
   buffers.set(name,await context.decodeAudioData(await file.arrayBuffer()))
  }catch{console.warn('Audio unavailable',name)}
 }))
}
export function setMute(muted){prefs.mute=muted;volume()}
export function settings(){
 for(const key of Object.keys(prefs)){
  const input=document.getElementById(key),toggle=typeof prefs[key]==='boolean';
  const stored=localStorage.getItem('uno.audio.'+key);
  if(stored!=null)prefs[key]=toggle?stored==='true':Math.min(100,Math.max(0,+stored||0));
  if(!input)continue;
  input[toggle?'checked':'value']=prefs[key];
  input.oninput=()=>{
   prefs[key]=toggle?input.checked:+input.value;
   localStorage.setItem('uno.audio.'+key,prefs[key]);volume()
  }
 }
 volume();return prefs.mute
}
export function sound(name,rate=1,offset=0){
 if(!buffers.has(name)||document.hidden||prefs.mute)return;
 const s=context.createBufferSource();s.buffer=buffers.get(name);s.playbackRate.value=rate;
 s.connect(output);s.start(0,offset);s.onended=()=>s.disconnect();
 return ()=>s.stop()
}
// Live accompaniment follows the game's procedural soundtrack convention.
// Schedule against the audio clock so rendering stalls don't move the beat.
function note(time,hz,level,attack,duration,shape='sine'){
 const tone=context.createOscillator(),gain=context.createGain();
 tone.type=shape;tone.frequency.value=hz;tone.connect(gain);gain.connect(bed);
 gain.gain.setValueAtTime(0,time);
 gain.gain.linearRampToValueAtTime(level,time+attack);
 gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
 tone.start(time);tone.stop(time+duration);
 tone.onended=()=>{tone.disconnect();gain.disconnect()}
}
const voicings=[[73.42,110,164.81,220],[58.27,110,146.83,174.61],[87.31,130.81,164.81,220],[65.41,98,146.83,196]];
function pulse(){
 if(context.state!=='running')return;
 next=Math.max(next,context.currentTime+.012);
 while(next<context.currentTime+.22){
  const chord=voicings[Math.floor(beat/16)%4],step=beat%16;
  if(step===0)chord.forEach((hz,i)=>note(next,hz,.082/(1+i*.39),.6,5.5));
  if([2,7,13].includes(step))note(next,chord[1+Math.floor(Math.random()*3)]*2,.033,.02,1.6,'triangle');
  if(urgent){
   if(step%2===0)note(next,chord[0]*.75,.15,.01,.43);
   note(next,chord[step%4]*2,.055,.007,.27,'triangle')
  }
  next+=urgent?.198:.258;beat++
 }
}
export function score(on,tense){
 active=on;urgent=tense;volume();
 if(!context)return;
 if(active&&!document.hidden){
  if(!scheduler){next=context.currentTime+.03;pulse();scheduler=setInterval(pulse,100)}
 }else{clearInterval(scheduler);scheduler=null;beat=0}
}
document.addEventListener('visibilitychange',()=>score(active,urgent));
window.addEventListener('pagehide',()=>score(false,false));
