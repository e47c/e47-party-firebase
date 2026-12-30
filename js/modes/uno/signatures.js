// Secondary ink plates for the 36 illustrated cards. Each row follows
// Freeze, Swap Hands, Ultimate, Future Sight in the supplied series deck.
const choreography={
 onepiece:    ['shard','orbit','jab','bolt'],
 naruto:      ['mirror','bolt','orbit','bloom'],
 bleach:      ['wing','mirror','cleave','iris'],
 jjk:         ['shard','pulse','cleave','orbit'],
 dragonball:  ['dial','orbit','beam','pulse'],
 demonslayer: ['bloom','gate','wave','bloom'],
 hxh:         ['chain','gate','bloom','script'],
 jojo:        ['dial','chain','jab','iris'],
 blackclover: ['dial','gate','cleave','thread']
};
const designs={
 shard:['#9bfaff','M-39 -10L-4 -150 12 -86 48 -25 13 75Z M-4 -131L-5 28 22 -21Z'],
 orbit:['#57e4ff','M-109 17Q-36 -64 99 -16Q36 30 -76 13Q18 31 121 -26Q-32 -73 -109 17 M-33 0a33 33 0 1 0 66 0a33 33 0 1 0 -66 0'],
 jab:['#ff5522','M-156 -18L-22 -23 -45 -38 88 -38 119 -3 87 37 -58 39 -10 16 -211 16 15 3 -48 -4Z'],
 bolt:['#ff4368','M-13 -174L-72 15 -18 -1 -41 150 87 -44 19 -27 82 -181 9 -87Z'],
 mirror:['#caefff','M-49 -95L42 -71 57 96 -57 62Z M-39 -81L-42 51 41 78 29 -63Z M-34 52L15 -61 22 -56 -5 45Z'],
 bloom:['#ffbc67','M0 81Q-98 -23 0 -133Q93 -28 0 81 M0 65Q23 -49 0 -121Z'],
 wing:['#c9f5ff','M-8 129Q-72 74 -77 -51L-37 3Q-75 -57 -38 -135L-9 -49 9 -170Q85 -118 45 -28L96 -64Q89 44 17 82L25 6Z'],
 cleave:['#ff5946','M-221 96Q-80 -33 193 -135L64 -53 161 -86Q0 -21 -137 66L-57 3Z'],
 iris:['#fa4465','M-128 0Q-23 -118 128 0Q0 91 -128 0 M-94 0Q0 53 88 0Q0 -62 -94 0 M0 -36L21 1 0 38 -21 1Z'],
 pulse:['#ffffbb','M-130 0L-62 -9 -49 -44 -25 21 -16 -6 1 -123 24 15 53 -37 62 -7 148 0 63 6 55 28 38 8 16 81 0 -42 -9 25 -32 59 -44 -14 -58 5Z'],
 dial:['#ffcd64','M-93 0a93 93 0 1 0 186 0a93 93 0 1 0 -186 0 M-79 0a79 79 0 1 0 158 0a79 79 0 1 0 -158 0 M-6 -76L5 -76 6 -4 55 25 45 36 -9 7Z'],
 beam:['#8ceaff','M-230 -20L-15 -27Q95 -118 99 -4Q90 116 -19 26L-193 13 10 0Z'],
 gate:['#d2acff','M-65 -89L65 -89 65 100 39 100 39 -62 -39 -62 -39 100 -65 100Z M-23 -44H23V94H-23Z'],
 wave:['#70c8ff','M-104 102Q-52 -160 100 -54Q159 26 63 11L75 41Q11 -12 -19 75L7 8Q-56 48 -104 102'],
 chain:['#ffe3a4','M-69 0Q-69 -34 -28 -34H31Q73 -34 73 0Q73 34 31 34H-28Q-69 34 -69 0 M-51 0Q-49 17 -24 17H32Q54 17 54 0Q54 -17 32 -17H-24Q-51 -17 -51 0'],
 script:['#fff5cf','M-51 -75L53 -89 43 73 -45 86Z M-31 -48L35 -58 34 -42 -31 -34Z M-32 -16L24 -21 22 -8 -30 0Z M-29 13L30 6 29 21 -29 23Z'],
 thread:['#ff8bcd','M-123 -116Q98 81 54 155L48 77Q91 26 -111 -93 M-24 -143Q-35 99 96 73L19 48Q-15 -21 -13 -142Z']
};
for(const d of Object.values(designs))d[1]=new Path2D(d[1]);

export function signature(card){
 const slot='ftue'.indexOf(card.k);
 if(slot<0)return;
 const name=choreography[card.sk][slot];
 const [accent,path]=designs[name];
 const count=name==='chain'?20:slot===1?6:slot===2?8:10;
 return function animatePlate(g,t,h){
  const swell=Math.min(1,Math.max(0,(t-.11)*5)),launch=1-(1-h)**3;
  if(!swell||t>.89)return;
  g.save();
  g.globalAlpha*=Math.min(.94,swell,Math.max(0,(.89-t)*3));
  g.strokeStyle='#110813';g.lineWidth=11;g.fillStyle=accent;
  const rotation=[t*.27+h*.54,-launch*2.8,t*.25,t*.8][slot];
  const radius=[496-96*swell+220*h,405+66*Math.sin(t*9),710-swell*360+launch*236,431+65*Math.cos(13*t)][slot];
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count+rotation;
   const height=slot===1?.64:slot===3?.76:1;
   const scale=swell*(slot===2?1.18:.82)*(1-.26*h);
   g.save();
   g.translate(Math.cos(a)*radius,Math.sin(a)*height*radius);
   g.rotate(a+(slot===2?0:Math.PI/2));
   g.scale(scale,scale);g.stroke(path);g.fill(path,'evenodd');
   g.restore()
  }
  g.restore()
 }
}
