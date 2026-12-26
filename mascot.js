import { brushes } from './pixel.js';
import { layer } from './art.js';

// Box art for the title screen. The small portraits use the very same head.
const ink='#201937', cream='#fff4d8', milk='#fffdeb', peach='#f8c6a4', rose='#d48478';
const shade='#186075', green='#119e99', mint='#41e1bb', light='#bcffcd';
// A shared ginger coat. Ear shape, tabby markings and eyes distinguish them.
const fur='#ffad3a',shine='#ffe081',half='#ec732c',dark='#b33a31',deep='#772c36';

function head(ctx,cat,blink,pet) {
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
    if(pet?.joy>.28){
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
    o('#ff9780',x+(x<0?-3:5),11,4,2);b('#ffc59b',x+(x<0?-5:3),10,2);
  }
  if(cat){
    for(const x of [-39,21]){l(ink,x,10,x+15,10);l(ink,x,16,x+14,13);}
    p('#c64463',-11,6,-3,6,-7,11);b('#ff95a6',-10,6,6,2);
    if(pet?.voice>.05){
      const opening=Math.round(4*pet.voice);
      o(ink,-7,14+opening*.5,5,2+opening);
      o('#fa7388',-7,15+opening,3,opening*.5);
    }
    l(ink,-8,10,-8,12,2);l(ink,-8,12,-11,15,2);l(ink,-11,15,-15,13,2);
    l(ink,-7,12,-4,15,2);l(ink,-4,15,1,13,2);
  }else{
    o(ink,-7,7,5,3);b(ink,-10,9,7,2);b('#77667f',-10,5,4,2);
    const jaw=Math.round(3*(pet?.voice||0));
    b(ink,-8,10,2,4);o(ink,-7,15,7,4);o(ink,-7,18+jaw,5,4+jaw);
    o('#e5445a',-7,18+jaw,3,2);b('#ff8c89',-10,16+jaw,7,3);b('#cb435a',-7,16+jaw,1,2);
    l(ink,-13,14,-16,12,2);l(ink,-2,14,1,12,2);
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

function dogBody(ctx) {
  const {oval:o,box:b}=brushes(ctx);
  o(ink,6,32,26,23);o(ink,17,40,19,16);
  o(half,6,32,24,21);o(fur,17,40,17,14);
  o(ink,25,43,9,9);o(half,24,43,9,8);
  o(cream,-3,37,14,14);o(peach,0,45,12,7);
  for(const x of [-14,6,25]) {
    const y=x===25?51:54;
    if(x!==25){b(ink,x-6,37,13,15);b(fur,x-4,37,9,15);b(shine,x-4,39,2,6);}
    o(ink,x-2,y,9,6);o(peach,x-2,y,7,4);o(cream,x-3,y-1,6,3);
    b(rose,x-6,y+1,1,3);b(rose,x-2,y+1,1,3);
  }
}

function catBody(ctx) {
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
    p(ink,x-7,35,x+8,37,x+8,53,x-8,53);
    b(fur,x-5,33,11,17);b(shine,x-5,36,2,8);
    p(half,x+3,35,x+6,34,x+6,48,x+2,48);
    p(dark,x+6,39,x+6,42,x,41,x-1,39);
    b(peach,x-5,46,11,5);b(cream,x-5,45,8,5);
  }
  for(const [x,y] of [[31,52],[-18,54],[6,54]]) {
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

// Idle frames are cached by the cover. Stroke poses follow the pointer,
// so reuse just one canvas for them instead of caching every small tilt.
let petLayer, petFace;
export function mascot(cat,portrait=false,time=0,pet=null) {
  const ctx=pet?(petLayer??=layer(128,100)):portrait?layer(84,68):layer(128,100);
  if(pet)ctx.clearRect(0,0,128,100);
  ctx.save();
  // A four-second loop. The tail, head and scarf have separate rhythms; the seated paws stay put.
  const t=portrait?0:time%4;
  ctx.translate(42,36);
  if(!portrait){
    tail(ctx, cat, t*Math.PI*(cat?1.5:3)+(pet?.wag||0), false, cat?29:24, cat?45:43);
    if(cat)catBody(ctx);else dogBody(ctx);
    ctx.translate(0,-Math.round(Math.sin(t*Math.PI)));
    scarf(ctx,t*Math.PI*1.5);
  }
  if(pet){
    const nuzzle=pet.joy*(pet.side*2+Math.sin(time*9));
    ctx.translate(Math.round(nuzzle),Math.round(pet.joy*3-pet.voice*2));
    // Rotate the flattened head, not hundreds of individual pixel rows.
    // Subpixel coverage on separate rows would leave seams in the fur.
    petFace??=layer(84,68);
    petFace.clearRect(0,0,84,68);
    petFace.save();petFace.translate(42,36);
    head(petFace,cat,false,pet);petFace.restore();
    ctx.imageSmoothingEnabled=false;
    ctx.rotate(.056*nuzzle);
    ctx.drawImage(petFace.canvas,-42,-36);
  }else head(ctx,cat,t>=2.6 && t<2.76);
  ctx.restore();
  return ctx.canvas;
}
// Left-facing gallop, mirrored for the exit. The moving hip and shoulder
// stay behind the head. Paws move back exactly one ground unit per unit
// travelled during stance, then tuck under the chest for the return.
export const strideLength=79;
export function gallop(cat, cycle) {
  const ctx=layer(174,114);
  ctx.translate(49,44);
  const {oval:o,box:b,line:l}=brushes(ctx);
  const a=2*Math.PI*cycle;
  const shoulder=28+Math.round(3*Math.cos(a-1.3)), hip=44+Math.round(4*Math.sin(a-.72));
  const rump=28+Math.round(3*Math.cos(a+1.7));
  function leg(rear,far){
    const base=rear?hip:5, y=rear?rump:shoulder;
    const t=(cycle+(rear?.50:0)+(far?.18:0))%1;
    const rise=Math.max(0,(t-.4)/.6), bend=Math.sin(Math.PI*rise);
    const dx=t<.4?(t-.20)*strideLength:.20*strideLength*Math.cos(rise*Math.PI)+6*Math.sin(rise*Math.PI*2);
    const foot=Math.round((rear?45:4)+dx),sole=54-Math.round(17*bend);
    const knee=Math.round(.53*base+.47*foot+(rear?-6:5)*(1+bend));
    const joint=Math.round(.48*y+.52*sole-2);
    for(const [shade,r] of [[ink,7],[far?dark:half,5],[far?half:fur,4]]){
      for(let i=0;i<=8;i++){
        const t=i/8;
        o(shade,base+(knee-base)*t,y+(joint-y)*t,r+1);
        o(shade,knee+(foot-knee)*t,joint+(sole-joint)*t,r-1);
      }
    }
    o(ink,foot-3,sole,10,6);o(far?rose:peach,foot-3,sole,8,4);
    o(far?peach:cream,foot-5,sole-1,6,3);b(rose,foot-7,sole,1,3);
  }
  tail(ctx,cat,a,true,hip+3,rump-1);
  leg(true,true);leg(false,true);
  for(const [c,r] of [[ink,20],[half,18],[fur,16]]){
    o(c,25,shoulder,32,r);o(c,hip-1,rump,19,r-1);
  }
  o(cream,8,shoulder+7,16,9);o(peach,16,shoulder+12,10,4);
  leg(true,false);leg(false,false);
  o(fur,hip,rump,16,13);o(fur,7,shoulder+3,11,9);
  l(shine,hip-2,rump-11,hip+6,rump-8,2);
  if(cat)for(let j=0;j<2;j++)l(dark,hip+8,rump+j*6-4,hip+15,rump+j*6-3,3);
  ctx.translate(-2,shoulder-25);
  scarf(ctx,a-.72);
  head(ctx,cat,false);
  return ctx.canvas;
}
