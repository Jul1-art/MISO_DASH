import {brushes} from '../../pixel.js';
import {layer} from '../../art.js';

// New, unified film drawing, native640×360. No mascot/cast sprite is imported.
// Registration: x is the body centre, ground is the bottom of planted paws.
// Dog idle~140×104; cat idle~162×113. Extended run dog~158×112, cat~180×121.
// Cache208×152, anchor(104,132). Whole rasters mirror with face=-1.
const C={ink:'#39263e',fur:'#f5a341',light:'#ffd27c',shade:'#d47737',
  deep:'#a9513b',cream:'#fff0cd',milk:'#fff9e8',peach:'#eac09a',
  teal:'#169d96',mint:'#66daba',tealDark:'#236571',pink:'#e58f8b',
  nose:'#633649',gold:'#ffd060'};
const TAU=Math.PI*2,round=Math.round;
const mod=(v,n)=>((v%n)+n)%n,clamp=v=>Math.max(0,Math.min(1,v));
const mix=(a,b,u)=>a+(b-a)*u;
const cache=new Map();

function frame(key,draw){
  if(cache.has(key))return cache.get(key);
  const c=layer(208,152);c.imageSmoothingEnabled=false;c.translate(104,132);draw(c);
  if(cache.size>320)cache.delete(cache.keys().next().value);
  cache.set(key,c.canvas);return c.canvas;
}
function sample(keys,phase,loop=true){
  const q=(loop?mod(phase,1):clamp(phase))*(loop?keys.length:keys.length-1);
  const i=Math.floor(q),u=q-i,a=keys[Math.min(i,keys.length-1)];
  const b=keys[loop?(i+1)%keys.length:Math.min(i+1,keys.length-1)];
  return a.map((v,n)=>mix(v,b[n],u));
}
function strip(ctx,color,points,width){
  const {oval:o}=brushes(ctx);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
    for(let k=0;k<=steps;k++){const u=steps?k/steps:0;o(color,mix(a[0],b[0],u),mix(a[1],b[1],u),width);}
  }
}
function paw(ctx,x,y,far=false){
  const {oval:o,box:b}=brushes(ctx);x=round(x);y=round(y);
  o(C.ink,x,y-5,far?8:10,5);o(far?'#dca66d':C.cream,x,y-5,far?6:8,4);
  o(far?C.cream:C.milk,x+1,y-6,far?5:7,3);
  if(!far){b('#d9ad7f',x+4,y-4,1,2);b('#d9ad7f',x,y-3,1,2);b(C.milk,x-4,y-8,4,1);}
}
function leg(ctx,points,{rear=false,far=false,cat=false}={}){
  const {oval:o,line:l}=brushes(ctx),r=rear?[cat?8:9,6,4]:[cat?6:7,5,4];
  for(let pass=0;pass<3;pass++){
    const col=pass===0?C.ink:pass===1?(far?C.deep:C.shade):(far?C.shade:C.fur);
    for(let n=0;n<3;n++){
      const a=points[n],raw=points[n+1],b=n===2?[raw[0],raw[1]-6]:raw;
      const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
      for(let k=0;k<=steps;k++){
        const u=steps?k/steps:0,radius=mix(r[n],n===2?3:r[n+1],u)+(pass===0?1:pass===2?-1:0)-(far?1:0);
        o(col,mix(a[0],b[0],u),mix(a[1],b[1],u),Math.max(2,round(radius)));
      }
    }
  }
  const end=points[3];paw(ctx,end[0],end[1],far);
  if(!far)l(C.light,points[1][0]-2,points[1][1]-3,points[2][0]-2,points[2][1]-3,2);
}
function body(ctx,shoulder,hip,cat=false,arch=0){
  const {poly:polygon,oval:o,line:l}=brushes(ctx),[sx,sy]=shoulder,[hx,hy]=hip;
  const mx=(sx+hx)*.5,my=(sy+hy)*.5;
  function p(color,...points){
    if(cat)for(let i=1;i<points.length;i+=2)points[i]=round(my+(points[i]-my)*.9);
    polygon(color,...points);
  }
  p(C.ink,hx-16,hy-11,hx-9,hy-19,hx+5,hy-20,mx,my-18-arch,
    sx+3,sy-21,sx+16,sy-13,sx+21,sy+1,sx+14,sy+17,sx+1,sy+20,
    mx+2,my+11,hx-1,hy+17,hx-13,hy+12,hx-19,hy+1);
  p(C.shade,hx-14,hy-10,hx-8,hy-17,hx+5,hy-18,mx,my-16-arch,
    sx+3,sy-19,sx+14,sy-12,sx+19,sy+1,sx+13,sy+15,sx+1,sy+18,
    mx+2,my+9,hx-1,hy+15,hx-12,hy+10,hx-17,hy+1);
  p(C.fur,hx-14,hy-10,hx-8,hy-17,hx+5,hy-18,mx,my-16-arch,
    sx+3,sy-19,sx+14,sy-12,sx+17,sy,sx+10,sy+10,sx,sy+12,
    mx,my+4,hx-3,hy+9,hx-13,hy+6,hx-16,hy);
  p(C.light,hx-9,hy-15,hx+4,hy-16,mx,my-14-arch,sx+3,sy-17,
    sx+10,sy-13,mx,my-10-arch,hx+1,hy-12);
  p(C.cream,sx-3,sy-17,sx+11,sy-12,sx+17,sy,sx+12,sy+13,
    sx+3,sy+16,sx-6,sy+9,sx-9,sy-1);
  p(C.milk,sx+1,sy-15,sx+9,sy-10,sx+13,sy-1,sx+8,sy+10,sx+2,sy+11,sx-4,sy+5);
  if(cat){
    p(C.deep,hx-12,hy-12,hx-7,hy-16,hx-3,hy-8,hx-5,hy-2,hx-9,hy-5);
    p(C.deep,hx-17,hy-3,hx-14,hy-7,hx-7,hy-1,hx-6,hy+4,hx-12,hy+2);
  }
  l(C.light,hx+6,hy-13,hx+12,hy-13,2);
}
function tail(ctx,x,y,t,cat,energy=1){
  const {oval:o}=brushes(ctx),chain=[];
  for(let i=0;i<=26;i++){
    const u=i/26,lag=t*8-u*3,curve=Math.sin(u*Math.PI);
    const px=x-u*(cat?50:35)+Math.max(0,u-.76)*19;
    const py=y-u*(cat?10:13)-curve*(cat?5:8)+Math.sin(lag)*u*5*energy;
    const r=cat?4.4-u*2.2:6.5+curve*1.6-u*3;chain.push([px,py,r]);
  }
  for(const[x,y,r]of chain)o(C.ink,x,y,r+1);
  for(const[i,[x,y,r]]of chain.entries())o(cat?(i>20?C.shade:(i>10&&i<14)||(i>17&&i<20)?C.deep:C.shade):i>20?C.peach:C.shade,x,y,r);
  for(const[i,[x,y,r]]of chain.entries())o(cat?(i>23?C.light:(i>10&&i<14)||(i>17&&i<20)?C.deep:C.fur):i>20?C.cream:C.fur,x,y-1,Math.max(1,r-1));
}
function scarf(ctx,x,y,t,energy=1){
  const {poly:p,oval:o,box:b,line:l}=brushes(ctx);
  for(const[dy,len,w,lag]of [[6,36,4,1.8],[0,47,6,0]]){
    const top=[],bottom=[];
    for(let i=0;i<=18;i++){
      const u=i/18,px=round(x-10-len*u);
      const arc=-27*Math.sin(u*Math.PI*.85)+4*u*u;
      const py=round(y+dy+arc+Math.sin(t*8-u*4+lag)*u*3*energy);
      const width=Math.max(1,round(w*(1-.38*u)));
      top.push(px,py-width);bottom.unshift(py+width);bottom.unshift(px);
    }
    const tx=top[top.length-2],ty=round((top[top.length-1]+bottom[1])*.5);
    p(C.ink,...top,tx+5,ty,...bottom);
    const topIn=top.map((v,i)=>i%2?v+1:v),bottomIn=bottom.map((v,i)=>i%2?v-1:v);
    p(dy?C.tealDark:C.teal,...topIn,tx+6,ty,...bottomIn);
    for(let i=0;i<top.length-2;i+=2)l(dy?C.teal:C.mint,top[i],top[i+1]+2,top[i+2],top[i+3]+2);
  }
  p(C.ink,x-15,y-5,x-4,y-2,x+10,y-6,x+16,y-1,x+12,y+7,x-2,y+9,x-17,y+3);
  p(C.tealDark,x-14,y-3,x-4,y,x+10,y-4,x+14,y,x+10,y+5,x-2,y+7,x-15,y+2);
  p(C.teal,x-14,y-3,x-4,y,x+10,y-4,x+13,y,x+7,y+3,x-3,y+4,x-15,y+1);
  l(C.mint,x-11,y-1,x-4,y+2,2);
  o(C.ink,x+4,y+8,5,5);o(C.gold,x+4,y+8,3,3);b(C.milk,x+2,y+6,2,1);b(C.deep,x+4,y+9,1,2);
}
function head(ctx,x,y,t,{cat=false,emotion='happy',talk=0,tilt=0}={}){
  const {poly:p,oval:o,box:b,line:l}=brushes(ctx);
  x=round(x);y=round(y);ctx.save();ctx.translate(x,y);
  const flick=round(Math.sin(t*8+1)*1.5),mood=emotion;
  // New profile-three-quarter head: visible neck and muzzle, smaller cranium.
  if(cat){
    p(C.ink,-22,-12,-22,-34,-17,-38,-4,-23,9,-23,24,-36,28,-34,26,-9);
    p(C.fur,-20,-12,-20,-32,-17,-35,-5,-21,10,-21,24,-33,25,-31,24,-9);
    p(C.pink,-18,-27,-17,-32,-8,-21,-16,-18);p(C.pink,16,-22,23,-30,23,-17);
    p(C.light,-20,-26,-17,-35,-9,-26,-13,-25);
  }else{
    p(C.ink,-19,-18,-28,-17,-34,-6,-33,9+flick,-26,15+flick,-17,7,-13,-10);
    p(C.deep,-20,-16,-27,-14,-31,-5,-30,8+flick,-26,12+flick,-20,5,-16,-9);
    p(C.shade,-22,-14,-27,-11,-29,0,-25,5,-21,-3,-18,-11);
  }
  p(C.ink,-24,-13,-16,-25,-3,-29,12,-26,23,-18,29,-6,27,10,
    19,20,5,25,-9,24,-22,16,-28,4);
  p(C.shade,-22,-12,-15,-23,-3,-27,11,-24,21,-16,27,-5,25,9,
    18,18,5,23,-8,22,-20,14,-26,4);
  p(C.fur,-22,-12,-15,-23,-3,-27,11,-24,21,-16,24,-4,21,9,
    14,16,1,19,-10,18,-22,10,-25,3);
  p(C.light,-20,-12,-13,-22,-3,-25,8,-23,13,-19,0,-20,-10,-16,-17,-7);
  p(C.cream,1,-23,8,-20,8,-11,13,-1,20,9,9,15,-3,10,-5,-1,-2,-15);
  if(cat){
    p(C.deep,-8,-25,-3,-27,0,-18,-3,-12,-6,-18);
    p(C.deep,-16,-21,-12,-23,-9,-16,-11,-12,-14,-16);
    p(C.deep,4,-25,8,-24,9,-18,5,-12,4,-17);
    p(C.ink,-25,3,-31,6,-27,10,-31,13,-20,16,-12,12);
    p(C.fur,-24,4,-28,6,-24,10,-27,12,-19,14,-14,11);
  }else{
    p(C.ink,-17,-22,-9,-25,-3,-20,-4,-8,-7,4,-15,12+flick,-23,8+flick,-24,-1);
    p(C.deep,-16,-20,-10,-23,-5,-19,-6,-8,-9,3,-15,9+flick,-21,6+flick,-22,-1);
    p(C.shade,-15,-20,-10,-22,-7,-18,-9,-8,-14,1,-17,2,-19,-3);
    l(C.light,-14,-20,-10,-20,2);
  }
  // Two eyes retain room to act at this smaller head scale.
  const blinking=mod(Math.floor(t*60)+17,218)<5;
  for(const[ex,ey,rx]of [[-1,-4,3],[17,-5,4]]){
    if(blinking){l(C.ink,ex-3,ey+1,ex+4,ey,2);continue;}
    if(mood==='joy'){l(C.ink,ex-4,ey+1,ex,ey-2,2);l(C.ink,ex,ey-2,ex+4,ey+1,2);}
    else{
      o(C.ink,ex,ey,rx,mood==='surprise'?8:7);
      o(cat?'#1d968b':'#a35c32',ex+1,ey+3,3,3);
      b(C.ink,ex,ey-2,3,5);b(C.milk,ex-2,ey-4,3,3);b(C.milk,ex+2,ey+2,1,1);
      if(mood==='determined'||mood==='angry')l(C.ink,ex-4,ey-8,ex+4,ey-5,2);
      if(mood==='surprise')l(C.ink,ex-3,ey-11,ex+3,ey-12,1);
    }
  }
  o(C.pink,-5,8,4,2);
  const opening=round(clamp(talk)*4),mouthY=18;
  if(cat){
    // A short feline nose sits between two rounded whisker pads.
    o(C.ink,11,13,11,9);o(C.ink,23,12,9,9);
    o(C.cream,11,12,10,8);o(C.cream,23,11,8,8);
    o(C.milk,12,11,8,6);o(C.milk,23,11,6,6);
    p(C.ink,17,6,25,6,27,9,22,13,17,10);p('#d87c89',18,7,24,7,25,9,22,11,19,9);
    b('#ffc5b9',19,7,3,1);l(C.nose,22,12,22,15);
    if(opening||mood==='surprise'){
      o(C.ink,21,19,4,mood==='surprise'?5:3+opening);o(C.pink,21,21,3,2);
    }else{l(C.nose,22,15,18,19);l(C.nose,18,19,14,17);l(C.nose,22,15,25,18);l(C.nose,25,18,29,16);}
    for(const[ax,ay,bx,by]of [[7,12,-10,9],[7,16,-9,19],[26,12,41,9],[27,16,41,19]])l(C.ink,ax,ay,bx,by);
  }else{
    p(C.ink,8,4,21,3,33,8,34,14,25,21,10,22,1,17,2,10);
    p(C.peach,9,5,21,5,31,9,32,13,24,19,10,20,3,16,4,11);
    p(C.cream,9,5,21,5,30,9,30,13,22,17,10,18,4,15,5,10);
    p(C.milk,10,6,21,6,27,9,25,13,15,14,7,12);
    p(C.ink,26,5,34,6,36,10,32,13,26,11,23,8);
    b(C.nose,27,7,6,3);b('#bc8492',27,6,3,1);
    if(mood==='surprise'){o(C.ink,22,19,4,5);o(C.pink,22,21,2,2);}
    else if(opening||mood==='joy'){
      p(C.ink,13,mouthY,27,mouthY-2,25,mouthY+5+opening,19,mouthY+7+opening,14,mouthY+3);
      p(C.pink,16,mouthY+3,24,mouthY+3,22,mouthY+5+opening,18,mouthY+5+opening);
      b(C.milk,15,mouthY,7,2);
    }else{l(C.ink,14,mouthY+1,20,mouthY+3);l(C.ink,20,mouthY+3,27,mouthY);}
  }
  ctx.restore();
}

// Each limb describes two bones and a wrist/hock. The near and far pairs
// are offset by .11cycle; the rear pair pushes after the fore pair lands.
const FRONT=[
  [11,13,28,23,35,-5],[3,13,10,27,9,0],[-10,13,-23,26,-25,0],
  [-18,10,-25,15,-19,-15],[-11,11,-4,21,3,-22],[2,12,18,16,29,-17]
];
const REAR=[
  [14,9,5,23,14,0],[8,11,-10,23,-20,0],[-5,10,-25,18,-34,-5],
  [-14,12,-18,16,-20,-21],[2,13,-7,22,3,-22],[18,8,22,22,31,-13]
];
const SPINE=[
  [25,-45,-29,-46],[24,-42,-24,-45],[23,-41,-18,-45],
  [22,-44,-15,-44],[22,-49,-22,-42],[24,-49,-30,-43],
  [25,-46,-35,-45],[26,-44,-39,-47],[26,-45,-40,-49],
  [26,-47,-38,-49],[25,-48,-36,-48],[25,-47,-33,-47]
];
function runLeg(shoulder,hip,phase,rear,far){
  const root=rear?hip:shoulder,q=sample(rear?REAR:FRONT,phase+(rear?.46:0)+(far?.11:0));
  const side=far?-5:0,depth=far?-3:0;
  return[[root[0]+side,root[1]+depth],[root[0]+q[0]+side,root[1]+q[1]+depth],
    [root[0]+q[2]+side,root[1]+q[3]+depth],[root[0]+q[4]+side,q[5]+depth]];
}
function idleLeg(shoulder,hip,rear,far,bend=0){
  const root=rear?hip:shoulder,x=root[0]+(far?-6:0),depth=far?-3:0;
  return rear?[[x,root[1]],[x+10,root[1]+16],[x-3-bend,-13+depth],[x+2-bend,depth]]:
    [[x,root[1]],[x-2,root[1]+18],[x+1+bend,-12+depth],[x+8+bend,depth]];
}
function airLeg(shoulder,hip,j,rear,far){
  const root=rear?hip:shoulder,keys=rear?
    [[12,12,-8,25,-27,-3],[16,12,-2,24,7,-20],[10,13,-5,26,-10,-6]]:
    [[12,12,28,20,37,-17],[-4,12,-13,24,0,-25],[8,13,15,30,22,-3]];
  const q=sample(keys,clamp(j+(far?.045:0)),false),side=far?-5:0,dy=far?-3:0;
  return[[root[0]+side,root[1]+dy],[root[0]+q[0]+side,root[1]+q[1]+dy],
    [root[0]+q[2]+side,root[1]+q[3]+dy],[root[0]+q[4]+side,q[5]+dy]];
}
function drawHero(ctx,t,{cat,pose,phase,jump,emotion,talk}){
  const a=phase*TAU,sleep=Math.sin(t*3),air=pose==='jump'||pose==='hang';
  let shoulder=[22,-43],hip=[-27,-42],headAt=[31,-75],arch=0;
  if(pose==='run'){
    const q=sample(SPINE,phase);shoulder=q.slice(0,2);hip=q.slice(2);
    headAt=[shoulder[0]+10,shoulder[1]-33+Math.sin(a-1)*1.5];arch=Math.max(0,Math.sin(a))*4;
  }else if(air){
    const tuck=Math.sin(jump*Math.PI);shoulder=[23,-47+3*jump];hip=[-32+9*tuck,-46+2*jump];
    headAt=[34,-79+5*jump];arch=tuck*5;
  }else if(pose==='slide'){
    const u=clamp(jump),q=sample(SPINE,phase);
    shoulder=[mix(q[0],28,u),mix(q[1],-28,u)];hip=[mix(q[2],-33,u),mix(q[3],-24,u)];
    headAt=[mix(q[0]+10,47,u),mix(q[1]-33,-45,u)];arch=-3*u;
  }else if(pose==='ready'||pose==='land'){
    const squash=pose==='land'?9*(1-jump):6;shoulder=[24,-43+squash];hip=[-27,-42+squash*.55];
    headAt=[35,-75+squash];arch=-1;
  }else if(pose==='reach'){
    const u=clamp(phase);shoulder=[22,mix(-43,-47,u)];hip=[mix(-27,-26,u),-42];
    headAt=[mix(31,39,u),mix(-75,-79,u)];
  }
  else if(pose==='wave'){shoulder=[20,-43];headAt=[32,-75+round(sleep)];}
  else headAt[1]+=round(sleep);
  if(cat){hip[0]-=3;arch+=2;}
  const moving=pose==='run'||air?1:.6;tail(ctx,hip[0]-11,hip[1]-7,t,cat,moving);
  const limbs=[];
  for(const far of[true,false])for(const rear of[true,false]){
    let points=pose==='run'?runLeg(shoulder,hip,phase,rear,far):air?airLeg(shoulder,hip,jump,rear,far):
      idleLeg(shoulder,hip,rear,far,pose==='ready'||pose==='land'?9:0);
    if(pose==='slide'){
      const dx=far?-6:0,dy=far?-3:0;
      const target=rear?[[hip[0]+dx,hip[1]+dy],[-16+dx,-6+dy],[-53+dx,-10+dy],[-62+dx,dy]]:
        [[shoulder[0]+dx,shoulder[1]+dy],[43+dx,-20+dy],[58+dx,-12+dy],[64+dx,dy]];
      const rest=runLeg(shoulder,hip,phase,rear,far);
      points=rest.map((point,i)=>point.map((value,j)=>mix(value,target[i][j],clamp(jump))));
    }
    if((pose==='reach'||pose==='wave')&&!rear&&!far){
      const wave=pose==='wave'?Math.sin(t*13)*4:0;
      if(pose==='wave')points=[shoulder,[50,-43],[69,-62+wave],[77,-82+wave]];
      else{
        const rest=idleLeg(shoulder,hip,false,false),extended=[shoulder,[44,-44],[64,-44],[81,-48]];
        points=rest.map((point,i)=>point.map((value,j)=>mix(value,extended[i][j],clamp(phase))));
      }
    }
    if(pose==='hang'&&!rear){
      points=far?[[shoulder[0]-6,shoulder[1]],[17,-62],[6,-85],[5,-104]]:
        [[shoulder[0],shoulder[1]],[55,-58],[70,-81],[69,-104]];
    }
    limbs.push({points,far,rear});
  }
  for(const limb of limbs.filter(l=>l.far))leg(ctx,limb.points,{...limb,cat});
  body(ctx,shoulder,hip,cat,arch);
  for(const limb of limbs.filter(l=>!l.far))
    if(!((pose==='reach'||pose==='wave'||pose==='hang')&&!limb.rear))leg(ctx,limb.points,{...limb,cat});
  // A short visible neck joins head and shoulder, using the same coat mass.
  const {poly:p}=brushes(ctx);
  p(C.ink,headAt[0]-17,headAt[1]+13,headAt[0]+15,headAt[1]+19,
    shoulder[0]+16,shoulder[1]+1,shoulder[0]-6,shoulder[1]-2);
  p(C.cream,headAt[0]-14,headAt[1]+14,headAt[0]+12,headAt[1]+20,
    shoulder[0]+12,shoulder[1]-1,shoulder[0]-3,shoulder[1]-4);
  scarf(ctx,headAt[0]-3,headAt[1]+27,t,moving);
  head(ctx,headAt[0],headAt[1],t,{cat,emotion,talk});
  if(pose==='reach'||pose==='wave'||pose==='hang'){
    for(const arm of limbs.filter(l=>!l.far&&!l.rear))leg(ctx,arm.points,{...arm,cat});
  }
}

/**
 * Unified new pixel actor for a native640×360 scene. face=1 looks RIGHT.
 * phase: distance-linked gallop cycle0…1. jump: takeoff0/tuck.5/landing1.
 * land uses jump as recovery0(compressed)…1(standing). scale may be fractional.
 * Suggested run stride132px/cycle. Fore stance≈phase.08–.25, rear≈.5–.68.
 * Default mouth=(x+53,ground-54); reach paw=(x+81,ground-48).
 * Wave paw=(x+77,ground-82±4); face=-1 mirrors these offsets.
 * Poses idle/run/jump/land/ready/reach/hang/wave/slide; pure time, no persistent state.
 */
export function hero(ctx,x,ground,t,{cat=false,pose='idle',face=1,scale=1,phase=0,jump=0,emotion='happy',talk=0}={}){
  t=Number.isFinite(t)?t:0;phase=pose==='reach'?clamp(Number(phase)||0):mod(Number(phase)||0,1);jump=clamp(Number(jump)||0);
  const kind=['idle','run','jump','land','ready','reach','hang','wave','slide'].includes(pose)?pose:'idle';
  const tick=Math.floor(t*24),time=tick/24,cycle=round(phase*96)/96,air=round(jump*32)/32;
  const voice=round(clamp(Number(talk)||0)*4)/4;
  const key=[+cat,kind,tick,cycle,air,emotion,voice].join(':');
  const raster=frame(key,c=>drawHero(c,time,{cat,pose:kind,phase:cycle,jump:air,emotion,talk:voice}));
  const requested=Number(scale),s=Number.isFinite(requested)&&requested>0?requested:1;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(round(x),round(ground));
  ctx.scale(face<0?-1:1,1);
  ctx.drawImage(raster,-round(104*s),-round(132*s),round(208*s),round(152*s));
  ctx.restore();
}
