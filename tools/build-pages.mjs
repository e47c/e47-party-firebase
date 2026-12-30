// Build only the public site. Source files and the Firebase-hosted copy stay unchanged.
import {cp, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {relative, dirname, sep, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const repo = fileURLToPath(new URL('../', import.meta.url));
const site = process.argv[2];
assert(site, 'Specify a new directory for the Pages output.');
await mkdir(site);
for (const file of ['index.html','account.js','common.js','receive.js','transfer.css']) {
    await cp(join(repo,'transfer',file),join(site,'transfer',file));
}
for (const name of ['index.html','audio','css','data','images','js','packs.json']) {
    await cp(join(repo,name),join(site,name),{recursive:true});
}

// The client config is public. Only include the fields the app uses.
// Do not put it in git, and do not send any Firebase admin credential to the runner.
const response = await fetch('https://e47-party.web.app/__/firebase/init.json',
    {redirect:'error',signal:AbortSignal.timeout(30000)});
assert(response.ok,'Client configuration unavailable');
const raw = await response.json();
assert(raw.projectId==='e47-party' && /^https:\/\/e47-party-default-rtdb\.(?:[\w-]+\.firebasedatabase\.app|firebaseio\.com)\/?$/.test(raw.databaseURL)
    && raw.authDomain==='e47-party.firebaseapp.com','Unexpected Firebase project');
const config = {};
for (const key of ['apiKey','appId','projectId','authDomain','databaseURL']) {
    assert(typeof raw[key]==='string' && raw[key].length>0,'Incomplete client configuration');
    config[key] = raw[key];
}
await writeFile(join(site,'firebase-config.json'),JSON.stringify(config));

function replaceOnce(source, before, after) {
    assert.equal(source.split(before).length,2,'Check Pages adapter for '+before);
    return source.replace(before,after);
}
const root = join(site,'js');
for (const file of await readdir(root,{recursive:true})) {
    if (!file.endsWith('.js')) continue;
    const dest = join(root,file);
    let source = await readFile(dest,'utf8');
    const bindings = ['localStorage','sessionStorage'].filter(area =>
        source.includes(area+'.') || source.includes('[localStorage, sessionStorage]'));
    if (file==='game.js') {
        source=replaceOnce(source,'fetch("/__/firebase/init.json")',
            'fetch(new URL("../firebase-config.json", import.meta.url))');
    }
    if (file.split(sep).join('/')==='shop/store.js') {
        source=replaceOnce(source,'Object.keys(storage)','storage.keys()');
        source=replaceOnce(source,'e.key === KEY','e.key === prefix + KEY');
        bindings.push('prefix');
    }
    if (bindings.length) {
        const path = relative(dirname(dest),join(root,'pages-storage.js')).split(sep).join('/');
        source='import { '+bindings.join(', ')+' } from "./'+path+'";\n'+source;
    }
    await writeFile(dest,source);
}
await cp(join(repo,'tools/pages-storage.js'),join(root,'pages-storage.js'));

// The splash screen runs before the modules load.
const home = join(site,'index.html');
const html = await readFile(home,'utf8');
// Use the same selected profile as the game, even in the pre-module splash.
const scoped = html.replace(/localStorage\.(getItem|setItem)\("/g,'localStorage.$1("e47-party:');
assert(scoped!==html && !/localStorage\.\w+\((?!"e47-party:)/.test(scoped));
const splash = scoped.replace(/"e47-party:(gw_profile_v1|gw_name)"/g,
    '(localStorage.getItem("e47-party:activePass") || "e47-party:") + "$1"');
await writeFile(home,splash);
