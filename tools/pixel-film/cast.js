import { brushes } from '../../pixel.js';
import { layer } from '../../art.js';

// Film actors for the native 480 x 270 stage. The Miso drawing below is
// copied from the real home mascot, including its exact coat and scarf palette.
// Original mascot registration: head (42, 36), bottom of paws y=96.
// Miso cache: 224 x 152; head (68,64), anchor/ground (68,124).
// Bunny: 96 x 112, anchor (44,104). Chick: 72 x 72, anchor (34,66).
// Bowl: 96 x 48, anchor (48,44). All sizes are native logical pixels.
// Actors are composed once into integer rasters, then mirrored/scaled as a whole.
// Canvas transforms only translate on whole pixels and mirror; drawImage scales
// the completed raster into whole-pixel bounds with smoothing disabled.
const ink='#201937', cream='#fff4d8', milk='#fffdeb', peach='#f8c6a4', rose='#d48478';
const shade='#186075', green='#119e99', mint='#41e1bb', light='#bcffcd';
// A shared ginger coat. Ear shape, tabby markings and eyes distinguish them.
const fur='#ffad3a',shine='#ffe081',half='#ec732c',dark='#b33a31',deep='#772c36';

function head(ctx,cat,blink,pet,expression='happy') {
  const {poly:p,oval:o,box:b,line:l}=brushes(ctx);
  // Ear tips and cheek tufts. The face turns slightly towards the left.
  if(cat){
    for(const side of [-1,1]){
      ctx.save(); ctx.scale(side,1);
      p(ink,5,-18,25,-34,29,-34,31,-29,30,-4,12,-3);
      p(fur,8,-17,26,-31,28,-31,29,-8,12,-4);
      p(shine,9,-16,26,-31,28,-31,28,-28,23,-26,18,-18);
      p(deep,14,-14,26,-27,27,-6);
      p('#ff8694',16,-16,26,-26,26,-12,24,-14,23,-8);
      p('#ffbdac',23,-21,26,-26,26,-18);
      ctx.restore();
    }
  }else{
    o(ink,-25,-3,13,17);o(deep,-25,-3,11,15);
    p(dark,-35,0,-35,-11,-30,-17,-22,-18,-28,4,-31,8);
    l(half,-34,-10,-30,-15,2);
  }
  o(ink,0,0,31,26);o(ink,0,8,33,19);
  o(fur,0,0,29,24);o(fur,0,8,31,17);
  p(ink,-12,-21,-5,-29,2,-29,0,-26,10,-28,15,-21);
  p(fur,-13,-19,-5,-27,-2,-27,-4,-24,6,-26,11,-19);
  p(shine,-27,-7,-24,-14,-15,-21,-10,-21,-5,-26,-3,-26,-5,-23,1,-23,-6,-20,-15,-18,-21,-13);
  p(half,5,-22,15,-19,24,-13,30,-3,30,11,17,11,21,5,20,-8,16,-16);
  if(cat){
    for(const i of [-1,0,1]){
      const x=-5+i*8;
      p(dark,x-3,-21,x+2,-22,x+2,-15,x,-11-Math.abs(i)*2,x-2,-14);
    }
    for(const s of [1,-1]){
      ctx.save();ctx.scale(s,1);
      p(ink,25,0,36,3,32,7,36,12,25,18);
      p(fur,24,0,32,4,29,7,33,11,22,15);
      p(dark,30,2,23,4,29,6);p(dark,31,9,24,10,28,12);ctx.restore();
    }
  }
  // Vanilla blaze, deep shadow under the chin, and a fluffy white muzzle.
  p(cream,-13,8,-10,-6,-9,-15,-5,-19,-2,-18,-1,-11,1,-1,10,8);
  o(peach,0,13,28,12);o(cream,-2,12,27,11);
  o(cream,-19,10,11,6);o(cream,13,10,14,7);
  o(milk,-6,9,12,8);o(milk,9,11,10,5);
  if(!cat){
    p(ink,14,-18,21,-20,29,-18,37,-10,40,-2,40,10,36,16,30,18,24,15,19,0);
    p(deep,16,-16,23,-18,30,-14,36,-7,38,-1,38,9,34,14,29,15,26,13,21,-3);
    p(dark,16,-15,23,-18,31,-13,36,-6,37,4,34,9,30,10,26,5,23,-7);
    p(half,17,-16,23,-17,30,-13,34,-7,29,-10,27,-9,24,-13);
    b('#ffb946',22,-16,4,2);
  }
  for(const x of [-20,8]) {
    if(expression==='surprise' && !blink){
      o(ink,x,0,7,9);o(cat?'#14b097':'#b54a2c',x,4,4,4);
      b(ink,x-2,-2,4,6);b(cat?'#6bffce':'#ffb245',x-2,6,4,2);
      b(milk,x-4,-5,4,4);b(milk,x+2,1,2,2);
      l(ink,x-5,-13,x+4,-14,2);
    }else if(pet?.joy>.28){
      // Closed crescent eyes, rosy cheeks and the pale strokes on the fur.
      l(ink,x-6,3,x-3,0,3);b(ink,x-3,0,7,3);l(ink,x+2,0,x+5,3,3);
      o('#ff8c77',x+(x<0?-2:3),10,6,3);
      for(let i=-3;i<=3;i+=3)l('#ffc398',x+i,9,x+i-1,11);
    }else if(blink){
      b(ink,x-6,2,3,2);b(ink,x-4,3,8,2);b(ink,x+3,2,3,2);
    }else{
      o(ink,x,1,6,8);o(ink,x-1,0,5,7);
      o(cat?'#14b097':'#b54a2c',x,4,4,3);b(ink,x-2,0,4,5);
      b(cat?'#6bffce':'#ffb245',x-2,6,4);b('#fff',x-4,-4,4,4);b('#fff',x+2,2,2,2);
    }
    b(shine,x-3,-11,5,2);b(shine,x-4,-10,6,2);
    if(expression==='determined'){
      if(x<0)l(ink,x-6,-8,x+5,-4,3);
      else l(ink,x-5,-4,x+5,-8,3);
    }
    o('#ff9780',x+(x<0?-3:5),11,4,2);b('#ffc59b',x+(x<0?-5:3),10,2);
  }
  if(cat){
    for(const x of [-39,21]){l(ink,x,10,x+15,10);l(ink,x,16,x+14,13);}
    p('#c64463',-11,6,-3,6,-7,11);b('#ff95a6',-10,6,6,2);
    if(expression==='surprise'){
      o(ink,-7,17,5,6);o('#c64463',-7,19,3,2);
    }else if(pet?.voice>.05){
      const opening=Math.round(4*pet.voice);
      o(ink,-7,14+opening*.5,5,2+opening);
      o('#fa7388',-7,15+opening,3,opening*.5);
    }
    l(ink,-8,10,-8,12,2);
    if(expression!=='surprise'){
      l(ink,-8,12,-11,15,2);l(ink,-11,15,-15,13,2);
      l(ink,-7,12,-4,15,2);l(ink,-4,15,1,13,2);
    }
  }else{
    o(ink,-7,7,5,3);b(ink,-10,9,7,2);b('#77667f',-10,5,4,2);
    const jaw=Math.round(3*(pet?.voice||0));
    b(ink,-8,10,2,4);
    if(expression==='surprise'){
      o(ink,-7,18,6,7+jaw);o(deep,-7,18,4,5+jaw);
      o('#ff8c89',-7,22+jaw,3,2);
    }else if(expression==='determined' && jaw===0){
      l(ink,-15,15,-10,18,2);b(ink,-10,17,10,2);l(ink,-1,17,2,14,2);
      b(cream,-9,16,6,1);
    }else{
      o(ink,-7,15,7,4);o(ink,-7,18+jaw,5,4+jaw);
      o('#e5445a',-7,18+jaw,3,2);b('#ff8c89',-10,16+jaw,7,3);b('#cb435a',-7,16+jaw,1,2);
      l(ink,-13,14,-16,12,2);l(ink,-2,14,1,12,2);
    }
  }
}

// Each point follows its neighbour with a lag, so the tip keeps moving
// after the hips reverse. The dog has a shorter, thicker curled brush.
function tail(ctx, cat, phase, running, hipX, hipY) {
  const {oval:o}=brushes(ctx);
  const chain=[];
  for(let i=0;i<=22;i++) {
    const u=i/22, lag=phase-u*(cat?2.25:1.32);
    const wag=Math.sin(lag)+.2*Math.cos(lag*2);
    let x,y;
    if(running){
      x=hipX+u*(cat?50:38)+u*u*3*Math.cos(lag);
      y=hipY+u*((cat?-7:-12)+9*wag)+Math.sin(u*Math.PI)*3;
    }else if(cat){
      x=hipX+u*42+u*u*(4*Math.cos(lag)-1);
      y=hipY+6*Math.sin(Math.PI*u)-16*u*u+u*11*wag;
    }else{
      x=hipX+u*27+Math.sin(Math.PI*u)*10+7*u*wag;
      y=hipY-15*u*u+4*Math.sin(u*Math.PI)+u*4*Math.cos(lag);
    }
    const radius=cat?6.6-.8*u:7+2*Math.sin(Math.PI*u);
    chain.push([Math.round(x),Math.round(y),Math.round(radius)]);
  }
  for(const [x,y,r] of chain)o(ink,x,y,r+2);
  // Paint each colour along the entire spline before adding the next.
  // Overlapping discs must not leave a stack of rings on the cream tip.
  for(let pass=0;pass<2;pass++) for(const [i,[x,y,r]] of chain.entries()){
    const band=cat && (i===8 || i===9 || i===13 || i===14);
    const pale=i>=(cat?18:16);
    const col=pale?(pass?cream:peach):band?dark:(pass?fur:half);
    o(col,x,y-pass,r-pass);
  }
  for(let i=17;i<22;i++){
    const [x,y,r]=chain[i];
    o(i<19&&cat?peach:milk,x,y-r+2,2,1);
  }
}

function dogBody(ctx,pose='idle') {
  const {oval:o,box:b}=brushes(ctx);
  o(ink,6,32,26,23);o(ink,17,40,19,16);
  o(half,6,32,24,21);o(fur,17,40,17,14);
  o(ink,25,43,9,9);o(half,24,43,9,8);
  o(cream,-3,37,14,14);o(peach,0,45,12,7);
  for(const x of [-14,6,25]) {
    if(pose==='wave' && x===-14)continue;
    const y=x===25?51:54;
    if(x!==25){b(ink,x-6,37,13,15);b(fur,x-4,37,9,15);b(shine,x-4,39,2,6);}
    o(ink,x-2,y,9,6);o(peach,x-2,y,7,4);o(cream,x-3,y-1,6,3);
    b(rose,x-6,y+1,1,3);b(rose,x-2,y+1,1,3);
  }
}

function catBody(ctx,pose='idle') {
  const {poly:p,oval:o,box:b,line:l}=brushes(ctx);
  // A low, broad stance and a cream bib joining the forelegs under the bell.
  o(ink,12,37,35,20);o(fur,12,37,33,18);
  o(half,13,43,30,12);o(peach,-1,42,17,11);
  p(cream,-19,28,13,25,17,39,11,46,11,43,3,49,3,46,-3,51,-10,46,-10,49,-20,40);
  o(ink,32,43,15,14);o(half,32,43,13,12);
  o(fur,31,38,13,10);l(shine,26,30,34,30,2);
  p(dark,44,34,45,38,36,38,32,36);
  p(dark,45,42,45,46,39,45,36,42);
  for(const x of [-16,8]) {
    if(pose==='wave' && x===-16)continue;
    p(ink,x-7,35,x+8,37,x+8,53,x-8,53);
    b(fur,x-5,33,11,17);b(shine,x-5,36,2,8);
    p(half,x+3,35,x+6,34,x+6,48,x+2,48);
    p(dark,x+6,39,x+6,42,x,41,x-1,39);
    b(peach,x-5,46,11,5);b(cream,x-5,45,8,5);
  }
  for(const [x,y] of [[31,52],[-18,54],[6,54]]) {
    if(pose==='wave' && x===-18)continue;
    o(ink,x,y,11,6);o(peach,x,y,9,4);o(cream,x-1,y-1,8,3);
    b(milk,x-6,y-3,6,2);b(rose,x-4,y+1,1,3);b(rose,x+1,y+1,1,3);
  }
}

function scarf(ctx,wind) {
  const {poly:p,oval:o,box:b,line:l,star}=brushes(ctx);
  // Move the two tips independently while keeping the folds tied at the neck.
  // Shift polygon vertices on the pixel grid, not the canvas or its texture.
  function wave(x) {
    const t=Math.max(0,(x-24)/55);
    return Math.round(t*(3*Math.sin(wind)+(1-t)*5*Math.sin(2*wind)));
  }
  function silk(c,...points) {
    for(let i=0;i<points.length;i+=2) points[i+1]+=wave(points[i]);
    p(c,...points);
  }
  ctx.save();
  ctx.translate(0,Math.round(2*Math.sin(wind*2/3)));
  p(ink,12,24,32,12,51,14,70,5,63,17,72,19,53,27,32,25,18,32);
  p(shade,14,25,33,14,52,16,65,10,60,18,67,19,53,25,33,23,18,30);
  p(mint,15,24,33,14,52,16,65,10,59,18,50,21,32,19);
  ctx.restore();
  silk(ink,17,22,37,11,47,-1,63,-7,78,-5,69,0,79,6,61,5,50,14,34,21,22,29);
  silk(green,20,23,39,12,48,0,63,-5,72,-4,65,0,72,4,60,3,49,12,37,18,21,27);
  silk(mint,22,22,39,12,48,0,63,-5,72,-4,62,-1,49,6,43,13);
  l(light,46,4+wave(46),54,-2+wave(54),2);l(light,55,-3+wave(55),63,-5+wave(63));l(cream,60,-4+wave(60),62,2+wave(62),2);
  o(ink,1,23,25,12);o(shade,1,23,23,10);o(mint,0,22,23,8);
  p(green,-21,25,-11,29,2,29,17,23,24,22,21,28,8,32,-14,31);
  l(light,-19,26,-13,28,2);o(ink,-6,33,7);o('#e27828',-6,33,5);
  o('#ffcd3f',-7,32,4);b('#ffffb2',-9,30,3,2);b(ink,-7,34,3,2);b(ink,-6,36,1,2);
  star(cream,-11,30,2);
}

const TAU=Math.PI*2;
const frames=new Map();
const mod=(n,d)=>(n%d+d)%d;
const unit=n=>Math.max(0,Math.min(1,Number(n)||0));

function cached(key,width,height,paint){
  if(frames.has(key))return frames.get(key);
  const c=layer(width,height);
  c.imageSmoothingEnabled=false;
  paint(c);
  if(frames.size>=384)frames.delete(frames.keys().next().value);
  frames.set(key,c.canvas);
  return c.canvas;
}

// Fractional scale is supported, as on the home screen. Keep its proportion
// while rounding every destination edge of the completed raster to a pixel.
function stamp(ctx,canvas,x,ground,anchorX,anchorY,scale,face=1){
  const requested=Number(scale);
  const s=Number.isFinite(requested)&&requested>0?requested:1;
  const mirror=face<0?-1:1;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(x),Math.round(ground));
  ctx.scale(mirror,1);
  ctx.drawImage(canvas,-Math.round(anchorX*s),-Math.round(anchorY*s),
    Math.max(1,Math.round(canvas.width*s)),Math.max(1,Math.round(canvas.height*s)));
  ctx.restore();
}

function raisedPaw(ctx,cat,phase){
  const {oval:o,box:b}=brushes(ctx);
  const lift=Math.round(4*Math.sin(phase*2));
  const sway=Math.round(3*Math.cos(phase*2));
  const joints=[[-14,39],[-26,25],[-38+sway,10+lift],[-40+sway,1+lift]];
  for(const [c,r] of [[ink,8],[half,6],[fur,5]]){
    for(let j=1;j<joints.length;j++){
      const a=joints[j-1],z=joints[j];
      for(let i=0;i<=8;i++)o(c,Math.round(a[0]+(z[0]-a[0])*i/8),Math.round(a[1]+(z[1]-a[1])*i/8),r);
    }
  }
  const x=-40+sway,y=1+lift;
  o(ink,x,y,10,11);o(peach,x,y,8,9);o(cream,x-1,y-2,7,7);
  o(rose,x,y+2,4,3);o('#f3a89b',x-1,y+1,3,2);
  for(const dx of [-5,0,5]){o(rose,x+dx,y-5,2,2);b(milk,x+dx-1,y-7,2,1);}
  if(cat)b(dark,x+4,y+7,3,2);
}

// Directors-cut locomotion. The face drawing above is the home source;
// only its completed raster is posed. Four articulated legs use distinct
// near/far timing, a lifted belly and separate shoulder/pelvis landmarks.
// Sixteen master spine poses are sampled at 24Hz. A 3Hz gallop necessarily
// displays eight instants/cycle in a 24fps movie; gaitPhase can select all16.
export const gallopStride=96;
const SPINE=[
  [8,28,58,24],[8,30,55,25],[9,32,51,25],[10,32,47,24],
  [12,30,44,22],[13,27,45,21],[13,24,49,23],[12,22,55,27],
  [10,22,62,30],[8,23,66,31],[6,25,68,30],[5,27,68,28],
  [5,28,67,25],[6,28,65,23],[7,27,62,22],[8,27,60,23]
];
// elbow, wrist, toe: x offsets from the shoulder, y offsets until the toe.
const FRONT=[
  [-10,11,-23,22,-28,55],[-1,10,-7,20,-9,55],
  [10,12,19,22,18,55],[16,12,23,13,17,42],
  [15,14,8,10,2,35],[3,11,-8,11,-18,37],
  [-12,9,-28,16,-34,45],[-14,10,-30,21,-32,51]
];
// knee, hock, toe. The hock folds backwards independently of the knee.
const REAR=[
  [-11,8,-5,20,-10,55],[-10,10,7,21,7,55],
  [1,8,21,19,27,55],[10,9,23,12,26,43],
  [-2,12,9,18,6,39],[-16,11,-7,22,-18,46],
  [-22,8,-24,19,-33,50],[-18,8,-16,21,-22,53]
];
function lerp(a,b,u){return a+(b-a)*u;}
function sample(table,phase,loop=true){
  const at=(loop?mod(phase,1):unit(phase))*(loop?table.length:table.length-1);
  const i=Math.floor(at),u=at-i;
  const a=table[Math.min(i,table.length-1)],b=table[loop?(i+1)%table.length:Math.min(i+1,table.length-1)];
  return a.map((v,j)=>lerp(v,b[j],u));
}
function limb(ctx,points,{rear=false,far=false,cat=false}={}){
  const {oval:o,poly:p,box:b,line:l}=brushes(ctx);
  const radii=rear?[cat?8:9,5,4]:[cat?6:7,4.5,4];
  for(const pass of [0,1,2]){
    const color=pass===0?ink:pass===1?(far?deep:half):(far?dark:fur);
    for(let seg=0;seg<3;seg++){
      const a=points[seg],z=points[seg+1];
      const steps=Math.max(1,Math.ceil(Math.hypot(z[0]-a[0],z[1]-a[1])));
      for(let n=0;n<=steps;n++){
        const u=n/steps,base=lerp(radii[seg],seg===2?2.5:radii[seg+1],u);
        const radius=Math.max(1,Math.round(base+(pass===0?1:pass===2?-1:0)-(far?1:0)));
        o(color,Math.round(lerp(a[0],z[0],u)),Math.round(lerp(a[1],z[1],u)),radius);
      }
    }
  }
  const toe=points[3],x=Math.round(toe[0]),y=Math.round(toe[1]);
  const w=far?7:9,h=far?4:5;
  p(ink,x-w+2,y-h,x+3,y-h,x+5,y-1,x+4,y+5,x-w,y+5,x-w-1,y+1);
  p(far?rose:peach,x-w+3,y-h+2,x+2,y-h+1,x+3,y,x+2,y+2,x-w+1,y+2,x-w+1,y);
  p(far?peach:cream,x-w+3,y-h+1,x+1,y-h+1,x+2,y,x-1,y+1,x-w+2,y+1);
  if(!far){b(milk,x-w+3,y-h+1,3,1);l(rose,x-3,y+1,x-3,y+2);}
}
function legPoints(body,phase,rear,far){
  const [sx,sy,hx,hy]=body,root=rear?[hx,hy]:[sx,sy];
  const q=sample(rear?REAR:FRONT,phase+(rear?.5:0)+(far?.135:0));
  const side=far?4:0,depth=far?-3:0;
  return [[root[0]+side,root[1]+depth],
    [root[0]+q[0]+side,root[1]+q[1]+depth],
    [root[0]+q[2]+side,root[1]+q[3]+depth],
    [root[0]+q[4]+side,q[5]+depth]];
}
function torso(ctx,cat,body,arch=0){
  const {poly:p,line:l}=brushes(ctx),[sx,sy,hx,hy]=body;
  const mx=(sx+hx)*.5,my=(sy+hy)*.5;
  // Plush home proportions: a deep chest, full haunches and a waist that
  // folds with the spine. The silhouette bends; its volume does not vanish.
  p(ink,sx-15,sy-10,sx-6,sy-17,sx+9,sy-18,mx,my-14-arch,
    hx-3,hy-17,hx+12,hy-12,hx+18,hy-3,hx+17,hy+8,
    hx+9,hy+17,hx-4,hy+17,mx+3,my+8,sx+14,sy+18,
    sx-4,sy+19,sx-15,sy+10);
  p(half,sx-13,sy-9,sx-5,sy-15,sx+9,sy-16,mx,my-12-arch,
    hx-2,hy-15,hx+10,hy-10,hx+16,hy-2,hx+15,hy+7,
    hx+8,hy+15,hx-3,hy+14,mx+3,my+6,sx+13,sy+16,
    sx-3,sy+17,sx-13,sy+9);
  p(fur,sx-13,sy-9,sx-5,sy-15,sx+9,sy-16,mx,my-12-arch,
    hx-2,hy-15,hx+10,hy-10,hx+14,hy-2,hx+11,hy+8,
    hx+2,hy+10,mx+1,my+1,sx+11,sy+10,sx-7,sy+12,sx-13,sy+6);
  p(shine,sx+3,sy-13,mx-1,my-11-arch,hx-2,hy-13,
    hx+7,hy-9,mx,my-7-arch,sx+8,sy-10);
  p(cream,sx-14,sy-6,sx-5,sy-10,sx+6,sy-4,sx+11,sy+7,
    sx+7,sy+15,sx-3,sy+17,sx-12,sy+10,sx-16,sy+1);
  p(milk,sx-12,sy-5,sx-5,sy-8,sx+2,sy-2,sx+3,sy+9,
    sx-3,sy+13,sx-10,sy+8,sx-14,sy+1);
  if(cat){
    p(dark,hx,hy-14,hx+6,hy-12,hx+5,hy-5,hx-1,hy-4);
    p(dark,hx+13,hy-6,hx+15,hy-2,hx+6,hy+2,hx+2,hy);
    p(dark,hx+13,hy+5,hx+11,hy+10,hx+5,hy+8,hx+2,hy+5);
  }
  l(shine,sx+16,sy-9,sx+20,sy-9,2);
}
function streamTail(ctx,cat,phase,hipX,hipY,power=1){
  const {oval:o}=brushes(ctx),chain=[];
  for(let i=0;i<=32;i++){
    const u=i/32,lag=phase-u*3.7;
    const length=cat?53:43,curve=Math.sin(u*Math.PI);
    const curl=cat?0:Math.max(0,(u-.61)/.39);
    const x=hipX+u*length-curl*curl*9;
    const y=hipY-8*u-7*curve+Math.sin(lag)*u*(cat?5:4)*power-curl*curl*9;
    const r=Math.max(2,Math.round((cat?4.7:5.4)+(cat?-.8:1)*curve-u*1.8));
    chain.push([Math.round(x),Math.round(y),r]);
  }
  for(const [x,y,r]of chain)o(ink,x,y,r+1);
  for(const [i,[x,y,r]]of chain.entries()){
    const pale=i>(cat?26:24),band=cat&&((i>=13&&i<16)||(i>=20&&i<22));
    o(pale?peach:band?dark:half,x,y,r);
  }
  for(const [i,[x,y,r]]of chain.entries()){
    const pale=i>(cat?26:24),band=cat&&((i>=13&&i<16)||(i>=20&&i<22));
    o(pale?cream:band?dark:fur,x,y-1,Math.max(1,r-1));
  }
  for(let i=27;i<32;i++){const [x,y,r]=chain[i];o(milk,x,y-r+1,1,1);}
}
function streamScarf(ctx,phase){
  const {poly:p,oval:o,box:b,line:l,star}=brushes(ctx);
  function ribbon(offset,length,width,lag){
    const top=[],bottom=[],innerTop=[],innerBottom=[];
    for(let i=0;i<=16;i++){
      const u=i/16,x=Math.round(14+u*length);
      const y=Math.round(21+offset-26*u-5*Math.sin(u*Math.PI)+Math.sin(phase-u*5+lag)*u*6);
      const w=Math.max(2,Math.round(width*(1-u*.4)));
      top.push(x,y-w);bottom.unshift(y+w);bottom.unshift(x);
      innerTop.push(x,y-w+2);innerBottom.unshift(y+w-2);innerBottom.unshift(x);
    }
    const tipX=top[top.length-2],tipY=(top[top.length-1]+bottom[1])*.5;
    p(ink,...top,tipX-6,Math.round(tipY),...bottom);
    p(offset?shade:green,...innerTop,tipX-7,Math.round(tipY),...innerBottom);
    for(let i=1;i<top.length-2;i+=2){
      if(i>top.length-8)continue;
      l(offset?green:mint,top[i-1]+1,top[i]+2,top[i+1],top[i+2]+2,2);
    }
    const end=top.length-2;
    l(offset?mint:light,top[end-4],top[end-3]+2,top[end-2],top[end-1]+2);
  }
  ribbon(10,57,5,1.8);ribbon(0,75,6,0);
  // Home scarf knot/collar and bell: retain their exact pixel shapes.
  o(ink,1,23,25,12);o(shade,1,23,23,10);o(mint,0,22,23,8);
  p(green,-21,25,-11,29,2,29,17,23,24,22,21,28,8,32,-14,31);
  l(light,-19,26,-13,28,2);o(ink,-6,33,7);o('#e27828',-6,33,5);
  o('#ffcd3f',-7,32,4);b('#ffffb2',-9,30,3,2);b(ink,-7,34,3,2);b(ink,-6,36,1,2);
  star(cream,-11,30,2);
}
function posedHead(ctx,cat,blink,expression,voice,x,y,pitch){
  const face=cached(['face',+cat,+blink,expression,voice].join(':'),96,80,c=>{
    c.translate(44,38);head(c,cat,blink,{voice},expression);
  });
  x=Math.round(x);y=Math.round(y);
  // Discrete pitch on the finished source raster: exact source colours,
  // no vector rotation, filtered sampling, fractional placement or eye edits.
  for(let col=0;col<96;col++){
    const drop=Math.round((col-44)*pitch);
    ctx.drawImage(face,col,0,1,80,x+col-44,y-38+drop,1,80);
  }
}
function running(ctx,cat,cycle,blink,expression,voice){
  const body=sample(SPINE,cycle),[sx,sy,hx,hy]=body;
  const arch=Math.max(0,Math.sin(cycle*TAU))*3;
  streamTail(ctx,cat,cycle*TAU,hx+9,hy-4);
  limb(ctx,legPoints(body,cycle,true,true),{rear:true,far:true,cat});
  limb(ctx,legPoints(body,cycle,false,true),{far:true,cat});
  torso(ctx,cat,body,arch);
  limb(ctx,legPoints(body,cycle,true,false),{rear:true,cat});
  limb(ctx,legPoints(body,cycle,false,false),{cat});
  const headX=Math.round((sx-8)*.36),headY=Math.max(-4,Math.min(4,Math.round((sy-28)*.8)));
  ctx.save();ctx.translate(headX,headY);
  streamScarf(ctx,cycle*TAU-.8);
  posedHead(ctx,cat,blink,expression,voice,0,0,Math.max(-.045,Math.min(.045,(hy-sy)*.004)));
  ctx.restore();
}
const AIR_FRONT=[
  [-9,6,-23,3,-32,28],[9,12,3,18,-8,42],[3,10,-14,16,-25,53]
];
const AIR_REAR=[
  [2,9,18,20,27,54],[-16,11,-6,21,-17,43],[-13,8,1,20,9,49]
];
function airLeg(body,phase,rear,far){
  const root=rear?body.slice(2):body.slice(0,2),q=sample(rear?AIR_REAR:AIR_FRONT,phase+(far?.09:0),false);
  const side=far?5:0,depth=far?-3:0;
  return [[root[0]+side,root[1]+depth],
    [root[0]+q[0]+side,root[1]+q[1]+depth],
    [root[0]+q[2]+side,root[1]+q[3]+depth],
    [root[0]+q[4]+side,q[5]+depth]];
}
function jumping(ctx,cat,phase,wind,blink,expression,voice){
  const gather=Math.sin(phase*Math.PI),body=[8,25+phase*3,62-gather*13,24+phase*3];
  streamTail(ctx,cat,wind,body[2]+9,body[3]-3,.6);
  limb(ctx,airLeg(body,phase,true,true),{rear:true,far:true,cat});
  limb(ctx,airLeg(body,phase,false,true),{far:true,cat});
  torso(ctx,cat,body,gather*5);
  limb(ctx,airLeg(body,phase,true,false),{rear:true,cat});
  limb(ctx,airLeg(body,phase,false,false),{cat});
  const headY=Math.round(-4+phase*6),pitch=lerp(.035,-.035,phase);
  ctx.save();ctx.translate(1,headY);streamScarf(ctx,wind);
  posedHead(ctx,cat,blink,expression,voice,0,0,pitch);ctx.restore();
}
function ready(ctx,cat,phase,blink,expression,voice){
  const breath=Math.round(Math.sin(phase)*.8),body=[10,34+breath,52,28+breath];
  streamTail(ctx,cat,phase*.6,61,24,.5);
  const rear=[[52,28],[40,38],[62,47],[60,55]];
  const front=[[10,34],[0,43],[-14,48],[-22,55]];
  for(const [points,isRear]of [[rear,true],[front,false]]){
    limb(ctx,points.map(([x,y])=>[x+7,y-3]),{rear:isRear,far:true,cat});
  }
  torso(ctx,cat,body,2);
  limb(ctx,rear,{rear:true,cat});limb(ctx,front,{cat});
  ctx.save();ctx.translate(-2,4+breath);streamScarf(ctx,phase*.65);
  posedHead(ctx,cat,blink,expression,voice,0,0,-.025);ctx.restore();
}

/**
 * Draw Miso; face=1 is the original left-facing home mascot.
 * gaitPhase: optional explicit cycle fraction; use scene distance/stride.
 * speed: optional scene px/s, tunes cadence from3Hz at132px/s (default).
 * It controls animation energy; gaitPhase is the explicit distance lock.
 * jumpPhase: optional normalized takeoff0 / gathered apex.5 / landing1.
 * Run/jump/ready use a padded224×152 cache, anchor(68,124), head origin(68,64).
 * Idle/wave preserve the home drawing and its original ground registration.
 */
export function miso(ctx,x,ground,t,{cat=false,pose='idle',expression='happy',scale=1,face=1,voice=0,gaitPhase,speed,jumpPhase}={}){
  t=Number.isFinite(t)?t:0;
  const frame=mod(Math.floor(t*12),48),phase=frame/48*TAU;
  const tick=Math.floor(t*24),clock=tick/24;
  const cadence=Number.isFinite(speed)?3*Math.abs(speed)/132:3;
  const gait=mod(Number.isFinite(gaitPhase)?gaitPhase:clock*cadence,1);
  const cycle=Math.round(gait*64)/64;
  const air=Number.isFinite(jumpPhase)?Math.round(unit(jumpPhase)*32)/32:
    Math.round((.42+.16*Math.sin(clock*TAU*1.5))*32)/32;
  const wind=mod(tick,96)/96*TAU*6;
  const blinkFrame=mod(Math.floor(t*60),240),blink=blinkFrame>=156&&blinkFrame<162;
  const talk=Math.round(unit(voice)*4)/4;
  const kind=['idle','wave','ready','run','jump'].includes(pose)?pose:'idle';
  const mood=['happy','surprise','determined'].includes(expression)?expression:'happy';
  const detail=kind==='run'?cycle:kind==='jump'?[air,mod(tick,96)].join(','):
    kind==='ready'?mod(tick,96):frame;
  const canvas=cached(['m',+cat,kind,mood,detail,+blink,talk].join(':'),224,152,c=>{
    c.translate(68,64);
    if(kind==='run'){running(c,cat,cycle,blink,mood,talk);return;}
    if(kind==='jump'){jumping(c,cat,air,wind,blink,mood,talk);return;}
    if(kind==='ready'){ready(c,cat,mod(tick,96)/96*TAU*2,blink,mood,talk);return;}
    tail(c,cat,phase*(cat?3:6),false,cat?29:24,cat?45:43);
    if(cat)catBody(c,kind);else dogBody(c,kind);
    if(kind==='wave')raisedPaw(c,cat,phase);
    c.translate(0,-Math.round(Math.sin(phase*2)));scarf(c,phase*3);
    head(c,cat,blink,{voice:talk},mood);
  });
  stamp(ctx,canvas,x,ground,68,124,scale,face);
}

function littleScarf(ctx,x,y,phase,red=false){
  const {poly:p,box:b,line:l}=brushes(ctx);
  const darkRed='#a72b48',redCloth='#e5445a',redLight='#ff8c89';
  const base=red?redCloth:green,shadow=red?darkRed:shade,shine=red?redLight:mint;
  const flick=Math.round(2*Math.sin(phase*2));
  p(ink,x+7,y-3,x+23,y-7+flick,x+19,y,x+25,y+4+flick,x+11,y+8,x+5,y+2);
  p(base,x+8,y-1,x+19,y-4+flick,x+16,y,x+20,y+3+flick,x+11,y+5,x+7,y+1);
  l(shine,x+10,y,x+17,y-2+flick,2);
  p(ink,x-17,y-5,x-8,y-1,x+8,y-2,x+15,y-5,x+17,y+1,x+10,y+7,x-8,y+8,x-18,y+2);
  p(shadow,x-15,y-3,x-7,y+1,x+8,y,x+14,y-3,x+14,y+1,x+8,y+5,x-8,y+6,x-16,y+1);
  p(base,x-15,y-3,x-7,y+1,x+8,y,x+14,y-3,x+13,y+1,x+7,y+3,x-8,y+4,x-16,y);
  b(shine,x-13,y,5,2);
}

/** White rabbit, native 96 x 112; x is the centre and ground is paw baseline. */
export function bunny(ctx,x,ground,t,{shock=0,scale=1}={}){
  t=Number.isFinite(t)?t:0;
  const frame=mod(Math.floor(t*12),48),phase=frame/48*TAU;
  const scared=Math.round(unit(shock)*3);
  const blink=mod(Math.floor(t*60)+47,240)<6 && scared===0;
  const canvas=cached(['b',frame,scared,+blink].join(':'),96,112,c=>{
    c.translate(44,104);
    const {poly:p,oval:o,box:b,line:l}=brushes(c);
    const bob=Math.round(Math.sin(phase*2)),ear=Math.round(2*Math.sin(phase));
    const lift=scared>0?2:0;
    o(ink,24,-14,10,10);o('#d9dce9',25,-14,8,8);o(milk,23,-16,7,6);
    p(ink,-20,-25,-10,-34,12,-34,23,-22,23,-8,17,-2,-19,-2,-24,-9);
    p('#d9dce9',-18,-24,-9,-31,11,-31,20,-21,20,-8,15,-4,-17,-4,-21,-10);
    o(milk,-2,-18,19,16);o(cream,7,-14,11,11);
    for(const [px,py] of [[-15,-4],[13,-4]]){
      o(ink,px,py,13,5);o('#d9dce9',px,py,11,3);o(milk,px-2,py-1,9,3);
      b(rose,px-3,py+1,1,2);b(rose,px+2,py+1,1,2);
    }
    c.save();c.translate(0,bob-lift);
    p(ink,-24,-52,-29+ear,-76-scared,-24+ear,-86-scared,-18+ear,-88-scared,-13+ear,-82-scared,-10,-54);
    p(milk,-21,-54,-26+ear,-76-scared,-22+ear,-83-scared,-19+ear,-84-scared,-16+ear,-80-scared,-13,-53);
    p('#f8c6cf',-21,-57,-23+ear,-75-scared,-20+ear,-81-scared,-18+ear,-79-scared,-16,-55);
    p('#ffb9c6',-20,-59,-21+ear,-75-scared,-19+ear,-79-scared,-18,-59);
    p(ink,4,-55,4-ear,-81-scared,9-ear,-91-scared,15-ear,-92-scared,20-ear,-87-scared,20-ear,-76-scared,16,-51);
    p(milk,7,-55,7-ear,-80-scared,11-ear,-88-scared,14-ear,-89-scared,17-ear,-85-scared,17-ear,-76-scared,13,-53);
    p('#f8c6cf',10,-57,10-ear,-79-scared,13-ear,-86-scared,15-ear,-83-scared,14-ear,-75-scared,12,-57);
    o(ink,-3,-42,28,24);o('#d9dce9',-3,-42,26,22);
    o(milk,-5,-44,25,21);p(cream,10,-61,20,-54,23,-43,21,-31,12,-25,11,-31,16,-42);
    p(milk,-19,-59,-9,-66,-3,-67,1,-64,-8,-62,-15,-56);
    o(cream,-5,-30,18,8);o(milk,-11,-31,11,7);o(milk,4,-31,9,6);
    for(const ex of [-15,8]){
      if(blink){l(ink,ex-4,-41,ex+4,-41,2);}
      else{
        o(ink,ex,-43,4,scared?7:6);o('#6d526c',ex,-40,3,3);
        b(ink,ex-1,-44,2,5);b(milk,ex-2,-47,3,3);b(milk,ex+1,-41,1,1);
      }
      o('#f3a5af',ex+(ex<0?-2:3),-33,4,2);
      if(scared)l(ink,ex-4,-54,ex+3,-55,2);
    }
    p('#c64463',-8,-35,-2,-35,-5,-31);b('#ffb9c6',-7,-35,4,1);
    if(scared){o(ink,-5,-26,4,5);o('#e5445a',-5,-24,2,2);}
    else{l(ink,-5,-31,-5,-28);l(ink,-5,-28,-10,-26);l(ink,-5,-28,0,-26);}
    littleScarf(c,-2,-21,phase,true);
    for(const side of [-1,1]){
      const px=side*(scared?24:16),py=scared?-28:-15;
      o(ink,px,py,6,9);o('#d9dce9',px,py,4,7);o(milk,px-1,py-2,4,6);
      l('#c0c1d2',px-1,py+3,px-1,py+6);
    }
    c.restore();
  });
  stamp(ctx,canvas,x,ground,44,104,scale);
}

/** Yellow chick with a teal bib, native 72 x 72. */
export function chick(ctx,x,ground,t,{shock=0,scale=1}={}){
  t=Number.isFinite(t)?t:0;
  const frame=mod(Math.floor(t*12),48),phase=frame/48*TAU;
  const scared=Math.round(unit(shock)*3);
  const blink=mod(Math.floor(t*60)+103,240)<6 && scared===0;
  const canvas=cached(['c',frame,scared,+blink].join(':'),72,72,c=>{
    c.translate(34,66);
    const {poly:p,oval:o,box:b,line:l}=brushes(c);
    const bob=Math.round(Math.sin(phase*2)),flap=Math.round(2*Math.sin(phase*3));
    for(const px of [-8,8]){
      b(ink,px-2,-9,4,7);b(half,px-1,-8,2,5);
      l(ink,px-5,-2,px+5,-2,2);l(ink,px,-3,px-4,0,2);
      l(fur,px-4,-2,px+4,-2);b(shine,px-2,-2,3,1);
    }
    c.save();c.translate(0,bob);
    p(ink,13,-19,25,-23-flap,23,-16,29,-14,18,-9,10,-12);
    p(half,14,-18,23,-21-flap,20,-16,25,-14,18,-12,12,-13);
    o(ink,0,-20,20,17);o(fur,0,-20,18,15);o(shine,-3,-23,16,13);
    p(ink,-17,-36,-21,-42,-11,-42,-8,-51,-2,-49,1,-54,7,-52,9,-44,18,-39,21,-29,18,-18,-17,-19,-23,-28);
    p(shine,-16,-35,-17,-40,-9,-39,-6,-48,-3,-46,2,-50,5,-49,7,-41,16,-37,18,-28,15,-20,-15,-21,-20,-28);
    p('#fff2b3',-18,-30,-15,-37,-9,-37,-7,-44,-5,-44,-6,-36,1,-41,5,-40,3,-34,-7,-32);
    p(fur,11,-37,17,-32,18,-26,13,-19,7,-20,11,-26);
    for(const ex of [-11,7]){
      if(blink)l(ink,ex-3,-29,ex+3,-29,2);
      else{
        o(ink,ex,-30,3,scared?6:5);b(milk,ex-1,-33,2,2);b('#b54a2c',ex,-28,2,2);
      }
      if(scared)l(ink,ex-3,-39,ex+3,-40,2);
    }
    o('#f8a35d',-16,-23,4,2);o('#f8a35d',12,-23,4,2);
    p(ink,-8,-25,1,-25,5,-21,-1,-17,-8,-19,-11,-22);
    p(half,-7,-24,0,-24,2,-21,-2,-19,-7,-20,-9,-22);
    l(shine,-7,-23,0,-23,2);
    if(scared)b(ink,-6,-21,7,2);else l(deep,-7,-21,0,-21);
    p(ink,-14,-18,-5,-14,9,-17,13,-10,8,-4,-3,-2,-14,-8);
    p(shade,-12,-16,-4,-12,8,-15,10,-10,6,-6,-3,-4,-12,-9);
    p(mint,-12,-16,-4,-12,8,-15,8,-12,3,-9,-4,-8,-12,-11);
    b(light,-9,-13,3,2);b(cream,-4,-7,3,3);
    const wy=scared?-27-flap:-16+flap;
    p(ink,-16,-23,-25,wy-4,-25,wy+4,-20,wy+8,-12,-9,-10,-17);
    p(fur,-16,-20,-22,wy-2,-22,wy+3,-19,wy+5,-14,-11,-12,-17);
    l(shine,-19,wy,-19,wy+4,2);
    c.restore();
  });
  stamp(ctx,canvas,x,ground,34,66,scale);
}

/** A red enamel bowl, gold trim and individually shaded crunchy croquettes. */
export function bowl(ctx,x,floor,t,{scale=1}={}){
  t=Number.isFinite(t)?t:0;
  const frame=mod(Math.floor(t*4),8);
  const canvas=cached('bowl:'+frame,96,48,c=>{
    c.translate(48,44);
    const {poly:p,oval:o,box:b,line:l,star}=brushes(c);
    p(ink,-36,-20,36,-20,32,-7,25,0,-25,0,-32,-7);
    p('#9b2949',-33,-18,33,-18,29,-7,23,-3,-23,-3,-29,-8);
    p('#e5445a',-30,-17,29,-17,25,-6,20,-4,-20,-4,-26,-8);
    p('#ff7380',-28,-16,-20,-13,9,-12,25,-15,23,-11,8,-8,-19,-10,-25,-13);
    p('#ffd05a',-30,-7,-24,-3,23,-3,29,-7,27,-4,23,-1,-24,-1,-29,-4);
    l('#fff2b3',-23,-3,20,-3);
    o(ink,0,-20,37,10);o('#ba702f',0,-20,35,8);
    o('#ffe081',0,-21,34,7);o('#6d3431',0,-20,30,6);
    o('#8f4932',0,-20,27,5);
    const bites=[[-23,-22,0],[-15,-25,1],[-6,-26,2],[4,-25,1],[15,-24,0],[24,-21,2],[-22,-17,1],[-12,-19,2],[-2,-20,0],[9,-20,2],[19,-17,1],[-4,-15,1],[7,-16,0]];
    for(const [kx,ky,shape] of bites){
      if(shape===0){
        p('#442d35',kx-4,ky-2,kx,ky-4,kx+4,ky-1,kx+3,ky+3,kx-2,ky+3,kx-4,ky);
        p('#b96732',kx-3,ky-1,kx,ky-3,kx+3,ky-1,kx+2,ky+2,kx-2,ky+2);
        b('#f5ba65',kx-2,ky-1,3,2);b('#e7933d',kx+1,ky,2,1);
      }else if(shape===1){
        b('#442d35',kx-4,ky-2,8,5);b('#442d35',kx-2,ky-4,4,9);
        b('#cd7e3d',kx-3,ky-1,6,3);b('#cd7e3d',kx-1,ky-3,2,7);
        b('#ffcd78',kx-2,ky-1,3,1);b('#f5ba65',kx-1,ky-2,2,2);
      }else{
        p('#442d35',kx-4,ky-3,kx+3,ky-3,kx+4,ky+2,kx,ky+4,kx-4,ky+1);
        p('#a85730',kx-3,ky-2,kx+2,ky-2,kx+3,ky+1,kx,ky+2,kx-3,ky);
        b('#e8a154',kx-2,ky-2,3,2);b('#f7bf73',kx-2,ky-2,2,1);
      }
    }
    // Front lip occludes the bottom edges of the food pile.
    p(ink,-36,-20,-30,-15,-16,-11,0,-10,17,-11,31,-15,36,-20,35,-15,27,-10,10,-7,-12,-7,-29,-11,-35,-16);
    p('#ffcd3f',-34,-18,-28,-14,-14,-11,0,-10,16,-11,29,-14,34,-18,32,-14,25,-11,10,-9,-12,-9,-28,-12);
    l('#ffffb2',-25,-13,-15,-11);l('#fff2b3',12,-10,23,-12);
    o('#fff2b3',0,-7,4,3);o('#fff2b3',-5,-11,2,2);o('#fff2b3',0,-13,2,2);o('#fff2b3',5,-11,2,2);
    if(frame===1||frame===2)star(milk,-27,-17,frame===1?2:1);
    if(frame===5)star('#ffffb2',25,-13,1);
  });
  stamp(ctx,canvas,x,floor,48,44,scale);
}
