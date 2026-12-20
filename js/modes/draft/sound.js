import { audio } from "../../audio.js?v=14";
const names=['flip','bid','tick','common','rare','epic','legendary','mythical','win','loss'];
export function soundBank(prefs) {
    const clips=new Map(), playing=new Set();
    let ready;
    const volume=()=>prefs.mute||audio.muted?0:Math.min(1,Math.max(0,(Number(prefs.volume)||0)/100*audio.settings.master*audio.settings.sfx));
    return {
        load() {
            return ready??=Promise.all(names.map(async name=>{
                const url=new URL('./audio/'+name+'.webm',import.meta.url);
                const res=await fetch(url);
                if(res.ok) clips.set(name,new Audio(URL.createObjectURL(await res.blob())));
            }));
        },
        adjust(){for(const a of playing) a.volume=volume()},
        play(name){
            if(!volume()||!clips.has(name)) return;
            const a=clips.get(name);
            a.volume=volume();
            a.currentTime=0;
            playing.add(a);
            a.onended=()=>playing.delete(a);
            a.play().catch(()=>playing.delete(a));
        },
        stop(){for(const a of playing)a.pause();playing.clear()}
    };
}
