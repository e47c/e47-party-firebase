// Offline compiler. Nothing in this file or the evidence files is fetched during play.
import assert from 'node:assert/strict';
import {CHARS} from './data.js';
import {BASIS} from './basis.js';

const normalize=name=>name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'');

export function expand(additions,packs,signals) {
    const roster=structuredClone(CHARS), notes={...BASIS}, extra={}, provenance=[];
    for (const [series,rows] of Object.entries(roster)) {
        const names=new Set(rows.map(r=>normalize(r[1])));
        const chars=packs.series[series].chars;
        const incoming=Object.entries(additions).filter(([,v])=>v.series===series);
        assert(incoming.length,'Series without additions: '+series);
        extra[series]=[];
        for(const [id,c] of incoming) {
            const source=chars.find(row=>row[0]==='a'+id);
            assert(source && !signals[id], 'Missing or duplicate source '+id);
            assert.equal(c.favourites, source[4]);
            assert(!names.has(normalize(c.name)), 'Duplicate name '+c.name);
            names.add(normalize(c.name));
            assert(c.basis.length>30 && c.version.length && c.sources.length>0,c.name);
            const links=c.sources.map(u=>{
                const url=new URL(u);
                assert.equal(url.protocol,'https:');
                assert(!url.username && !url.password);
                return '['+url.hostname.replace(/^www\./,'')+']('+u+')';
            });
            assert.equal(c.stats.length,series==='deathnote'?18:14,c.name);
            assert(c.stats.every(n=>Number.isInteger(n)&&n>=1&&n<=100),c.name);
            if(series==='aot') assert.equal(c.stats[6],c.stats[4],c.name);
            if(series==='gachiakuta'||series==='mha') assert.equal(c.stats[7],c.stats[4],c.name);
            if(series==='windbreaker') assert(Math.abs(c.stats[7]-c.stats[3])<=15,c.name);
            const row=[Number(id),c.name,...c.stats];
            rows.push(row);
            extra[series].push(row);
            notes[id]=c.version+' · '+c.basis;
            signals[id]={plot:c.plot,favourites:c.favourites};
            const alias=source[1].trim()===c.name?'': ' ('+source[1].trim()+')';
            provenance.push([series,c.name+alias,c.version,c.basis,links.join(' · ')].join(' | '));
        }
        for(let index=2;index<8;index++){
            assert(rows.filter(r=>r[index]>=97).length<=3,series+' top outliers');
            assert(rows.filter(r=>r[index]>=90).length<=Math.ceil(rows.length/4),series+' high outliers');
        }
    }
    assert.equal(provenance.length,Object.keys(additions).length);
    return {roster,notes,extra,provenance};
}