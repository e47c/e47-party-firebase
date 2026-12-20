// Use existing tools only. No installation, hosting, or billing API.
import {copyFile, mkdtemp} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

if(!process.env.DRAFT_FIREBASE_CLI) throw Error('Set DRAFT_FIREBASE_CLI to the installed firebase-tools/lib/bin/firebase.js.');
const scratch=await mkdtemp(fileURLToPath(new URL('../../../../draft-demo-',import.meta.url)));
for(const name of ['firebase.json','../../../database.rules.json']){
    await copyFile(new URL(name,import.meta.url),join(scratch,name.split('/').at(-1)));
}
const child=spawn(process.execPath,[process.env.DRAFT_FIREBASE_CLI,'emulators:start','--only','auth,database','--project','demo-arcade','--non-interactive'],{
    cwd:scratch,stdio:['inherit','pipe','inherit'],windowsHide:true
});
let started=false;
child.stdout.on('data',chunk=>{
    process.stdout.write(chunk);
    if(!started&&chunk.toString().includes('All emulators ready')){
        started=true;
        import('./server.mjs').catch(error=>{console.error(error);child.kill()});
    }
});
child.once('exit',code=>process.exit(code??1));
process.on('SIGINT',()=>child.kill('SIGINT'));
