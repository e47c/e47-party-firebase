// Vector plates in 1600 x 900 stage coordinates. Sampled by playback time,
// never by previous frame, so slow motion and backwards seeking are identical.
const tau=Math.PI*2,{cos,sin,pow}=Math;
const clamp=v=>Math.max(0,Math.min(1,v));
const ramp=(p,a,b)=>clamp((p-a)/(b-a));
const out=x=>1-pow(1-clamp(x),3);
const trail=new Path2D('M-430 28Q-260 -45 88 -12L-17 -6 430 -32 299 -17 385 -14 108 6 150 9 -315 41 -219 24Z');
const shard=new Path2D('M0 -162 L41 -12 27 65 -32 87 -49 -26Z');
const fist=new Path2D('M-120 222L-146 109 -220 0 -183 -90 -122 -116 -115 -189 -51 -213 1 -199 72 -205 111 -185 167 -162 198 -116 209 -31 176 67 104 124 85 219 8 197 -56 227Z');
const streaks=new Path2D('M-94 -100L-91 -166 -62 -183 -59 -134 -34 -179 -8 -184 -18 -95 -38 -57ZM11 -89L18 -178 61 -181 49 -130 69 -154 64 -81 53 -49ZM88 -72L105 -160 137 -145 147 -89 123 -33ZM151 -22L168 -117 185 -35 158 30ZM-188 2L-162 -74 -87 -92 -1 -44 -4 -2 -64 19 -106 12 -127 38Z');
function poly(g,fill,...a){
 g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fillStyle=fill;g.fill();
}
function line(g,width,color,...xy){
 g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}
function arc(g,r,w,c,a=0,b=tau){g.beginPath();g.arc(0,0,r,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function blade(g,x,y,a,w,h,c){
 g.save();g.translate(x,y);g.rotate(a);g.scale(w/850,h/65);g.fillStyle=c;g.fill(trail);g.restore()
}
function scaled(g,x,y,angle,s,draw){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);draw();g.restore()
}
function arrow(g,a,r,col,flip){
 g.save();g.scale(1,flip);g.rotate(a);
 const amount=2.34;
 g.beginPath();g.arc(0,0,r,-amount,0);g.lineTo(r+54,-16);g.lineTo(r-25,97);g.lineTo(r-125,-28);g.lineTo(r-70,-10);
 g.arc(0,0,r-70,0,-amount,true);g.closePath();
 g.strokeStyle='#090912';g.lineWidth=18;g.stroke();g.fillStyle=col;g.fill();
 arc(g,r-8,5,'#fff9dc',-amount,-.03);
 for(let i=0;i<7;i++)arc(g,r-10-i*9,3,'#0a0b1477',-amount-.55+i*.1,-amount*.38-i*.11);
 g.restore()
}
function shiver(g,time,col,pool){
 for(let i=0;i<14;i++){
  const f=pool[i];g.save();g.rotate(f.a);
  line(g,4,col,0,0,45,8,62,-18,91,3,150,-24,186,7,209,-16,250,-8,time*f.d,13);
  line(g,1.8,'#fff',92,3,120,34,138,25,255,61);g.restore()
 }
}
function crystal(g,x,y,a,size){
 scaled(g,x,y,a,size,()=>{
  g.fillStyle='#1254b3';g.fill(shard);g.lineWidth=3;g.strokeStyle='#efffff';g.stroke(shard);
  poly(g,'#90f6ff',0,-162,11,-27,-32,87,-49,-26);
  poly(g,'#40b9ed',0,-162,41,-12,27,65,11,-27);
  poly(g,'#f6ffff',0,-162,-26,-25,-32,87,-40,-22);
  poly(g,'#fff',11,-27,41,-12,24,-12,27,65);
  line(g,2,'#c4ffff',1,-90,6,-21,-32,84)
 });
}
function lens(g,x,y,v,col){
 g.save();g.translate(x,y);g.scale(v,v);
 const glow=g.createRadialGradient(0,0,0,0,0,120);
 glow.addColorStop(0,'#fff');glow.addColorStop(.22,col+'cc');glow.addColorStop(1,col+'00');g.fillStyle=glow;g.fillRect(-128,-128,256,256);
 poly(g,'#fffadf',-360,0,-18,-6,0,-54,18,-6,360,0,18,5,0,62,-16,5);g.restore()
}
function punch(g,t,x,y,scale,angle){
 scaled(g,x,y,angle,scale,()=>{
  g.lineWidth=25;g.strokeStyle='#ffe083';g.stroke(fist);g.fillStyle='#18091a';g.fill(fist);
  g.fillStyle='#ff8325';g.fill(streaks);g.strokeStyle='#ffde6c';g.lineWidth=6;g.stroke(streaks);
  poly(g,'#f53320',-72,46,-4,17,79,-31,110,41,56,74,30,179,-30,104,-73,195);
  poly(g,'#fff4a9',-164,-59,-90,-84,-36,-49,-95,-57,-156,-14);
  for(let i=0;i<8;i++)line(g,4,'#120812',-128+i*18,66,-91+i*15,121+t*35)
 })
}
const spectrum=['#ff2c4b','#ffbf29','#32eac6','#437aff'];
const techniques={
 s(g,t,h,col,front){
  if(!front){
   scaled(g,0,0,-.13,1.45-.5*out(t*3)+h*.55,()=>{
    arc(g,262,62,col);arc(g,262,35,'#340514');arc(g,264,7,'#fff8b8');arc(g,314,5,col);
    for(let i=0;i<32;i++)arc(g,297,10,'#fff3c6',i*tau/32,i*tau/32+.018)
   });
  }else{
   const q=out(ramp(t,.29,.41));
   blade(g,1100-1100*q,570-570*q,.49,2780,110*(1-h),'#160512');
   blade(g,1100-1100*q,560-560*q,.49,2630,62*(1-h),col);
   blade(g,1100-1100*q,555-555*q,.49,2520,18*(1-h),'#fffde4');
   if(q>0&&h<.5)lens(g,560-q*1100+h*1800,290-q*580+h*940,1.28,col)
  }
 },
 r(g,t,h,col,front){
  const a=(t<.38?4*t:1.52-5*out(h))+(front?Math.PI:0);
  scaled(g,0,0,-.22,1,()=>{
   g.scale(1,.8);arrow(g,a,330+h*59,front?col:'#fff1cb',h>0?-1:1);
   for(let j=0;j<6;j++)arc(g,335+j*13,3+j%2,col,a-1.82-j*.12,a-.27)
  });
 },
 d(g,t,h,col,front){
  for(let i=-1;i<=1;i+=2){
   const q=out(ramp(t,i<0?.17:.28,i<0?.34:.42));
   scaled(g,i*(345+260*(1-q)),-540+q*540,i*.16,q,()=>{
    if(front){
     g.textAlign='center';g.lineWidth=20;g.strokeStyle='#160714';g.font='italic 206px Impact';g.strokeText('+2',0,52);g.fillStyle='#fff4c5';g.fillText('+2',0,52);
     for(let j=0;j<6;j++)blade(g,j*47-139,-241,-1.37,590-j*75,12,col)
    }else{
     poly(g,'#150c15',-144,-207,144,-207,144,182,116,207,-144,207);
     g.strokeStyle=col;g.lineWidth=12;g.strokeRect(-138,-199,276,398);
     for(let j=0;j<12;j++)blade(g,0,j*32-189,.04,260,13,'#bd4319')
    }
   })
  }
 },
 w(g,t,h,col,front){
  const a=t*5+h*3;
  for(let i=0;i<4;i++){
   const c=spectrum[i];g.save();g.rotate(i*Math.PI/2+a);
   if(!front){
    const r=318+76*sin(t*6+i*.2);
    for(let j=0;j<23;j++)arc(g,r-j*6,9,c,-1.65+j*.03,.72-j*.041);
    for(let j=0;j<10;j++)arc(g,r+11+j*6,3,c,-.5-j*.07,.49-j*.02);
    lens(g,r-82,0,.8,c)
   }else if(h>0){blade(g,205+420*h,0,Math.PI*.5,290*(1-h),36,c)}
   g.restore()
  }
 },
 x(g,t,h,col,front){
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+.62,c=spectrum[i],q=out(ramp(t,.06+i*.049,.36+i*.029)),r=970-710*q+out(h)*240;
   g.save();g.rotate(a);
   if(!front){
    for(let j=0;j<18;j++)blade(g,r+250,112*sin(i+j*82),-.02,940,12+(j%4)*13,j%3?c:'#fff');
    poly(g,c,r-130,0,r,-85,r+260,0,r,85);poly(g,'#fff5db',r-100,0,r,-40,r+175,0,r,40)
   }else lens(g,r-87,0,1.12,c);
   g.restore()
  }
  if(front&&h>0)arc(g,30+out(h)*650,32*(1-h),col)
 },
 f(g,t,h,col,front,pool){
  if(!front){
   g.save();g.rotate(-t*.6);
   for(let j=0;j<6;j++){
    g.rotate(Math.PI/3);line(g,15,'#347fb6',0,0,445,0);line(g,4,'white',30,0,445,0);
    for(let m=0;m<3;m++)line(g,7,col,272+m*48,-63,210+m*48,0,272+m*48,63)
   }g.restore()
  }
  for(let i=0;i<(front?11:22);i++){
   const p=pool[i],angle=(front?i/10*2.62-1.31:i*2.4),q=out(ramp(t,.13+.1*p.r,.41+.1*p.r));
   const r=front?240+40*p.r:330;
   crystal(g,sin(angle)*(r+440*h*h),cos(angle)*(r+570*h*h),-angle+Math.PI+p.r*.8+h*2,q*(.5+p.r)*(1-h*.52))
  }
  if(front&&h>0&&h<.61){shiver(g,h*2,col,pool);lens(g,140,-120,1-h,col)}
 },
 t(g,t,h,col,front){
  const a=out(ramp(t,.2,.82))*Math.PI;
  g.save();g.rotate(-.18);g.scale(1,.56);
  for(let j=0;j<2;j++){
   const c=j===0?col:'#c397ff',rot=a+Math.PI*j;
   if(!front)arrow(g,rot,390,c,1);
   for(let i=0;i<13;i++)arc(g,367+i*5,3.2,c,rot-(front?.52:2.32)-i*.02,rot-.1);
   if(front)lens(g,379*cos(rot),379*sin(rot),.98,c)
  }
  g.restore()
 },
 u(g,t,h,col,front,pool){
  if(!front){
   for(let i=0;i<34;i++){
    const p=pool[i];scaled(g,0,0,p.a,1,()=>poly(g,i%2?'#ff4814':'#ffb52d',70,-38,170+p.d*(.4+h),0,270,16,332,55,127,43))
   }
   punch(g,t,-370+215*h,-175*sin(t*8),1.05,-.6);
   punch(g,t,370-215*h,175*sin(t*8),1.05,.6);
  }else {
   if(t>.25&&t<.63){
    const q=out(ramp(t,.26,.412));
    punch(g,t,340-330*q,170-165*q,q*(1+h*1.6),.32-q*.46)
   }
   if(h>0&&h<.68)shiver(g,h*3,'#fff7b7',pool)
  }
 },
 e(g,t,h,col,front){
  const open=out(ramp(t,.13,.44))*(1-ramp(t,.79,.95));
  if(!front){
   g.save();g.scale(1,.025+open*.975);
   g.beginPath();g.moveTo(-733,0);g.bezierCurveTo(-200,-470,230,-490,733,0);g.bezierCurveTo(190,428,-230,449,-733,0);
   g.fillStyle='#f3d5fd';g.fill();g.lineWidth=59;g.strokeStyle='#090315';g.stroke();
   g.lineWidth=10;g.strokeStyle=col;g.stroke();
   g.clip();arc(g,163,300,'#230633');arc(g,222,88,'#9a35d4');
   for(let i=0;i<100;i++)arc(g,223+cos(i*2)*22,69,'#f8c1ff',i*tau/100+t,i*tau/100+.015+t);
   g.restore()
  }else{
   for(let j=0;j<9;j++)arc(g,285,5,col,j*tau/9-t*1.3,j*tau/9+.44-t*1.3);
   if(open>.1)lens(g,124,-150,open*1.15,col)
  }
 }
};
export function pigments(seed){
 let state=seed+1743;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 return Array.from({length:125},()=>({a:rand()*tau,r:rand(),d:300+rand()*600,y:rand()*500-250}));
}
export function paint(g,front,k,t,col,pool,plate){
 const h=ramp(t,.385,.94),hit=out(h);
 g.clearRect(0,0,g.canvas.width,g.canvas.height);
 g.save();g.scale(g.canvas.width/1600,g.canvas.height/900);
 const shake=18*(1-ramp(h,0,.52))*(h>0?1:0);
 g.translate(800+shake*sin(t*215),422+shake*cos(t*190));
 g.globalAlpha=clamp(Math.min(t*10,(1-t)*10));
 if(!front){
  for(const p of pool){
   const a=p.a,r=337+210*p.r+sin(t*23+p.d)*72-hit*110,w=p.r*.026;
   poly(g,p.r>.58?col+'a8':'#fff2ca87',r*cos(a),r*sin(a),1080*cos(a-w),1080*sin(a-w),1200*cos(a+w),1200*sin(a+w))
  }
 }
 techniques[k](g,t,h,col,front,pool);
 if(!front)plate?.(g,t,h);
 if(front&&h>0){
  for(const [i,p] of pool.entries()){
   const a=p.a+.14*h,d=91+hit*p.d;
   const x=d*cos(a),y=d*sin(a)+h*h*207*p.r;
   blade(g,x,y,a+h*(i%3),8+76*(1-h)*p.r,2+p.r*12,i%4===0?'#fff3c0':i%3?col:'#100812')
  }
  if(h<.47){arc(g,76+hit*570,29*(1-hit),col);arc(g,83+hit*593,5,'#fff4cf')}
  if(h<.16)lens(g,0,0,2.5*(1-h*5),col)
 }
 g.restore()
}
