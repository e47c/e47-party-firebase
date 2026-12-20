// Original, resolution-independent metalwork. All SVG paths and colors below
// are static. Player text and portrait URLs never enter the SVG markup.
const palette = {
    common:    ['#222831','#626b75','#b1bdcc','#e7edf2','#a1abb7'],
    rare:      ['#031e56','#1356c3','#39acff','#bdefff','#008cff'],
    epic:      ['#260939','#7426bc','#ca80ff','#ffe9ff','#bf46ff'],
    legendary: ['#3b1606','#a95b09','#ffbf39','#fff5bd','#ffae0d'],
    mythical:  ['#240414','#970322','#ff3656','#ffdae2','#ff1039']
};
let nextId=0;
const mirror=shape=>shape+'<g transform="translate(240 0) scale(-1 1)">'+shape+'</g>';
const bothEnds=shape=>shape+'<g transform="translate(0 350) scale(1 -1)">'+shape+'</g>';
function stops(colors) {
    return colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('');
}
function gradients(prefix,[base,mid,light,pale,hot]){
    const line=(key,colors,x=1,y=1)=>'<linearGradient id="'+prefix+key+'" x2="'+x+'" y2="'+y+'">'+stops(colors)+'</linearGradient>';
    return line('metal',[pale,mid,pale,light,mid,base,mid,light,pale,mid,light],.85,.86)
        +line('ridge',[base,mid,pale,light,mid,base],0,1)
        +line('plaque',[base,mid,base,base],0,1)
        +line('gilt',[pale,light,mid,pale,light,mid,base],.25,1)
        +line('gem',[pale,hot,base,hot,pale],.7,.93)
        +'<radialGradient id="'+prefix+'flash">'+stops(['#fff',pale,hot,base])+'</radialGradient>';
}
function gem(x,y,k,p,colors){
    const [base,mid,light,pale,hot]=colors;
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M0-14 11 0 0 14-11 0Z" fill="url(#${p}gilt)" stroke="${base}" stroke-width="1.5"/>
      <path d="M0-10 7 0 0 10-7 0Z" fill="url(#${p}flash)" stroke="${base}"/>
      <path d="M0-10 0-4-7 0Z" fill="${pale}"/><path d="M0-10 7 0 0-4Z" fill="${light}"/>
      <path d="M0 10 0 4-7 0Z" fill="${mid}"/><path d="M0 10 7 0 0 4Z" fill="${hot}"/>
      <path d="M0-4 3 0 0 4-3 0Z" fill="white"/></g>`;
}
function ornament(tier,p,colors){
    const [base,mid,light,pale,hot]=colors;
    const edge='url(#'+p+'metal)', metal='url(#'+p+'gilt)', ruby='url(#'+p+'gem)';
    const path=(d,fill=metal,stroke=base,w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
    const etch=(d,color=pale,w=.9)=>path(d,'none',color,w);
    if(tier==='common') return bothEnds(mirror(
        path('M3 29V13L13 3H29L26 7H15L7 15V26Z',light)+
        path('M6 11 11 6 16 6 6 16Z',mid)+
        '<circle cx="11" cy="11" r="2.1" fill="'+base+'"/>'));
    if(tier==='rare') return bothEnds(mirror(
        path('M0 62 -3 42 1 33 1 17 16 2H45L52 6 32 8 12 23 6 50Z',edge)+
        path('M-3 35 6 9 32-3 21 13 10 19Z',ruby)+
        path('M-3 35 6 9 32-3 9 13Z',pale,'none')+
        etch('M5 33 16 18 34 11')+gem(10,12,.54,p,colors)));
    if(tier==='epic') {
        const curl=path('M0 90C-9 70 13 42 3 27Q-6 15-7-8Q5 4 26 2L59 6Q47 10 38 10Q27 23 13 27Q23 41 8 61L11 49Q1 60 0 90Z',edge)
            +path('M-5-5Q17 12 44 6Q19 13 12 30Q18 14-5-5Z',ruby)
            +path('M-6 53Q-14 24 9 22Q21 21 23 32Q24 41 16 43Q21 31 11 29Q-7 28-6 53Z',metal)
            +etch('M-6 53Q-11 31 4 25Q24 18 18 39M2 14Q21 9 29 0Q26 13 15 17M20 30Q21 53 11 69')
            +path('M12 73Q17 57 25 50Q18 62 12 73Z',light,'none')
            +gem(11,18,.94,p,colors);
        return bothEnds(mirror(curl));
    }
    if (tier==='legendary'){
        const wings=[0,1,2,3,4].map(i=>{
            const x=-16+2*i,y=-16+16*i,tx=44-8*i,ty=9+9*i;
            return path(`M${x} ${y} Q${x+14} ${y+16} ${tx} ${ty} L${tx-16} ${ty+7} Q${x+4} ${y+31} ${x} ${y}Z`,metal)
              +etch(`M${x+2} ${y+3} Q${x+12} ${y+18} ${tx-6} ${ty+2}`);
        }).reverse().join('');
        return mirror(wings+
            path('M-3 102 1 49 8 27 25 10 61 2 41 11 21 29 10 55 8 79 5 65Z',edge)+
            path('M-2 7Q25 9 39-7L21 27 9 47Z',metal)+
            path('M-1 7 14 14 34-2 18 27 10 39Z',ruby)+
            etch('M2 10 13 18 28 5M5 78 14 52 28 34 48 22')+
            gem(12,22,1.04,p,colors)+
            path('M-7 360Q4 337 0 295L6 305 11 330 40 343 68 346 43 353 15 349Z',edge)+
            [0,1,2,3].map(i=>`<g transform="translate(${2+i*8} ${336+i*4}) rotate(${i*17})">`+
                path('M0 2Q-9-5-12-22Q-3-16 1-7Z',metal)+etch('M0 1-9-15')+'</g>').join('')+
            gem(9,338,.8,p,colors));
    }
    const claw=path('M-14-23Q5 3 43 4L28 13 12 49 5 92 1 71-6 83 0 37-12 20-6 21Z','#130912',hot,1.65)
        +path('M-14-23 9 11 31 9 11 35 1 68 3 28Z',ruby)
        +path('M-12-18 12 14 5 31Z','#150415','none')
        +path('M-11 17 5 32 1 53 -3 33Z',edge)
        +path('M-10 67 3 53 0 79Z',ruby)
        +path('M8 11 43-12 31 9 51 7 25 20Z',metal)
        +path('M10 15 36-5 22 16Z',base,hot)
        +etch('M-14-23 4 14 1 22 9 29M5 78 19 44 15 46 27 25',pale,1.4)
        +gem(11,21,1.16,p,colors);
    return mirror(claw+path('M-12 366 0 313 3 321 4 286 18 325 45 347 14 346Z',edge)+
        path('M-12 366 5 328 26 344 12 343Z','#15030c',hot,1.6)+
        path('M-8 317 10 332 12 345Z',ruby)+
        gem(10,335,.82,p,colors)+etch('M3 306 16 317 12 303 17 307 14 286M31 344 21 334 45 340 50 335 61 340'));
}
function regalia(key,p,colors,rank){
    const [base,mid,light,pale]=colors;
    const top=[
        'M55 0H185L180 22 170 26H70L60 22Z',
        'M44 0H196L177 26H63Z',
        'M37 0 73-3H167L203 0 182 13 176 25 120 30 64 25 58 13Z',
        'M32 1 72-4H168L208 1 185 12 178 26 120 31 62 26 55 12Z',
        'M34-5 74-1 120-7 166-1 206-5 187 10 181 24 120 31 59 24 53 10Z'
    ][rank-1];
    const gold=key==='mythical'?'#ff9db9':pale;
    const crest=`<path d="${top}" fill="url(#${p}plaque)" stroke="${base}" stroke-width="4"/>
        <path d="${top}" fill="none" stroke="url(#${p}metal)" stroke-width="2"/>
        <path d="M67 23H173M55 2H185" stroke="${pale}" opacity=".48"/>`;
    const crown=rank===1?'':mirror(`<g fill="url(#${p}gilt)" stroke="${base}" stroke-width=".8">
        <path d="M120 5 99 -3 74 -3 60 -10 76 -7 94 -8 103 -11Z"/>
        ${rank>2?'<path d="M118 4 94 -7 85 -18 104 -10 99 -20 120 -5Z"/>':''}
        ${rank>3?'<path d="M86 -5 59 -17 69 -6 53 -9 65 -1 47 2 83 0Z"/>':''}
        </g>`)+gem(120,-5,rank*.16+.34,p,colors);
    const emblem=mirror(`<path d="M25 341Q65 338 91 345L114 345 120 349 65 348Z" fill="url(#${p}metal)"/>
        <path d="M23 321H${110-10*rank}L${112-10*rank} 324 23 322Z" fill="${light}"/>`);
    const stars=Array.from({length:rank},(_,i)=>{
        const x=120+(i-(rank-1)/2)*20;
        return `<g transform="translate(${x} 321)"><path d="M0-9 2-3 9-3 4 1 5 8 0 4-5 8-4 1-9-3-2-3Z" fill="${gold}" stroke="${mid}" stroke-width="1"/>
          <path d="M0 0 0-9 2-3 9-3 0 0 5 8 0 4-5 8Z" fill="${light}"/></g>`;
    }).join('');
    return crest+crown+emblem+stars+(rank>1?gem(120,347,.56+rank*.072,p,colors):'');
}

export function frame(tier){
    const key=tier.key, p='d2metal'+(++nextId)+'-',colors=palette[key];
    const [base,,light,pale,hot]=colors;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','d2-decoration');
    svg.setAttribute('viewBox','0 0 240 350');
    svg.setAttribute('aria-hidden','true');
    const curve=key==='common'?12:key==='rare'?6:14;
    const trim=key==='common'?4:key==='rare'?6:7;
    svg.innerHTML=`<defs>${gradients(p,colors)}</defs>
        <rect width="240" height="350" rx="${curve}" fill="none" stroke="${base}" stroke-width="3"/>
        <rect x="${trim/2}" y="${trim/2}" width="${240-trim}" height="${350-trim}" rx="${curve-3}" fill="none" stroke="${tier.stars===1?light:'url(#'+p+'metal)'}" stroke-width="${trim}"/>
        <rect x="8" y="8" width="224" height="334" rx="6" fill="none" stroke="${pale}" opacity=".84"/>
        <path d="M10 224V96M230 224V96" stroke="${hot}" opacity=".56"/>
        ${regalia(key,p,colors,tier.stars)}
        ${ornament(key,p,colors)}
        ${tier.stars>2?mirror(gem(4,169,.59,p,colors)):''}`;
    return svg;
}

// Uneven silhouettes and a bright reflected edge make each aura readable
// even when motion is disabled. The centre of the portrait stays unobscured.
export function aura(tier) {
    const halo=document.createElement('div');
    halo.className='d2-aura';halo.setAttribute('aria-hidden','true');
    if(tier.stars<3) return halo;
    const arc={
        epic:'M4 307Q-32 282-5 227C-21 286 22 226-11 177Q-32 122-5 85Q-14 142 8 147Q-32 61-14 7Q-9 61 7 42',
        legendary:'M5 339Q-17 317-8 289L-16 301Q9 257-11 214L-4 219Q-28 163-16 129Q-13 157 0 162L-13 98Q-32 50-24 23L8 73',
        mythical:'M10 353-14 303-7 309-24 264-7 246-17 243-9 216-26 180-11 194-19 158-8 165-21 127-9 89-20 91-6 56-23 12 0 41'
    }[tier.key];
    halo.innerHTML=`<svg class="d2-current" viewBox="0 0 240 350" fill="none">${mirror(
        '<path d="'+arc+'" stroke="currentColor" stroke-width="7" opacity=".4"/>'+
        '<path d="'+arc+'" stroke="currentColor" stroke-width="2"/>'+
        '<path d="'+arc+'" stroke="white" stroke-width=".65"/>'
     )}</svg>`;
    return halo;
}
