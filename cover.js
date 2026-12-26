import {layer,randomFrom} from './art.js';
import {railway} from './city.js';
import {brushes} from './pixel.js';
import {mascot,gallop,strideLength} from './mascot.js';

// Keep the skyline in one cached layer; the companion and drifting petals
// have their own low-rate animation, independent of the game's physics.
function sunset(ctx,w,h,x,y,scale,rng) {
  const {box:b,oval:o,poly:p,line:l,star}=brushes(ctx);
  const gradient=ctx.createLinearGradient(0,0,0,y+24);
  for(const [t,c] of [[0,'#6164ac'],[.22,'#a688c5'],[.45,'#ed9da4'],[.64,'#ffbc87'],[.87,'#ffe196'],[1,'#ffc274']])gradient.addColorStop(t,c);
  b(gradient,0,0,w,h);
  const sunX=x-9, sunY=y-68*scale;
  const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,125*scale);
  glow.addColorStop(0,'#ffec95');glow.addColorStop(1,'#ffbd7200');
  b(glow,0,0,w,h);
  for(let i=0;i<w*.08;i++){
    const a=rng()*w,v=rng()*sunY*.8;
    if(i%7===0)star('#ffe5bd',a,v,2);else b('#ffdaf7',a,v);
  }
  o('#ffdc88',sunX,sunY,48*scale);o('#fff5bb',sunX,sunY,46*scale);
  // Successive strips carved out of a scalloped cloud bank.
  function cloud(left,base,span,depth){
    const colors=depth?['#ffc796','#fc9991','#da7897','#ad6c9e']:['#fff1ad','#ffd791','#ffac85','#ff9b89'];
    let prev=0;
    for(let i=0;i<span;i++){
      const t=i/span;
      const mass=Math.sin(Math.PI*t)**.6*(.62+.26*Math.sin(t*14)+.12*Math.cos(t*37)+.055*Math.sin(t*91));
      const v=Math.max(1,Math.round(mass*span*.22+rng()*.9));
      b(colors[0],left+i,base-v,1,v);
      if(v>2)b(colors[1],left+i,base-v+2,1,v-2);
      if(v>4)b(colors[2],left+i,base-v+4,1,v-4);
      if(v>7)b(colors[3],left+i,base-v+6+Math.round(t*2),1,v-6);
      if (v>prev+1)b(colors[0],left+i-1,base-v+1,2,1);
      prev=v;
    }
    for(let i=0;i<10;i++)b(colors[i%4],left+span*rng()-span*.1,base+Math.floor(rng()*6)-2,span*rng()*.26+2,1);
  }
  cloud(-30,y*.35,Math.min(w*.38,170),true);
  cloud(w-78,y*.39,135,true);
  cloud(w*.36,y*.39,54,false);
  cloud(w*.43,y*.52,78,false);
  cloud(w*.48,y*.56,37,false);
  cloud(x+32*scale,y*.67,120,false);
  cloud(-13,y*.62,103,false);
  for(let i=0;i<40;i++){
    const u=Math.floor(rng()*w),v=y*(.17+rng()*.65);
    b(v<y*.43?'#f5a8ad':'#fff0aa',u,v,3+rng()*29,1);
  }
  // Mountains and the soft ridge just beyond the roofs.
  for(let j=0;j<2;j++)for(let i=0;i<w;i++) {
    const v=y-(22-20*j+7*Math.cos(i*.047)+5*Math.sin(i*.126+j)+2*Math.cos(i*.23)+rng()*2)*scale;
    b(j?'#bc677e':'#ee8b80',i,v,1,h);
  }
}

function skyline(ctx,w,h,y,scale,rng){
  const {box:b,line:l,poly:p}=brushes(ctx);
  // Thin lattice signal tower, framed between the menu and the runner.
  const x=Math.round(w*.534), u=Math.round(y-104*scale), tint='#ac5072';
  const lift=z=>Math.round(u+z*scale);
  b(tint,x,u,1,27*scale);b('#ffebae',x,u,1,3);b(tint,x-1,lift(8),3,4);
  for(let i=0;i<11;i++){
    const a=Math.round((1+i*i*.17)*scale),d=Math.round((1+(i+1)**2*.17)*scale);
    const s=lift(22+i*7),t=lift(29+i*7);
    l(tint,x-a,s,x-d,t,2);l(tint,x+a,s,x+d,t,2);
    l(tint,x-a,s,x+d,t);l(tint,x+a,s,x-d,t);b(tint,x-a,s,2*a,1);
    l('#ffb381',x+a+1,s,x+d+1,t);
  }
  for(const [z,d] of [[29,5],[62,11]]){
    b('#913f64',x-d,lift(z),d*2+2,6);b('#f47c66',x-d,lift(z),d*2+2,2);
    for(let j=-d+2;j<d;j+=3)b('#ffcd80',x+j,lift(z)+3,2,1);
  }
  const palette=[['#e07e83','#ffad78','#bd647e'],['#ac617f','#fc9875','#884c78'],['#62436e','#ce6f78','#442f61'],['#34274d','#804768','#241e40']];
  for(const [i,[wall,rim,side]] of palette.entries()){
    let x=-12;
    while(x<w){
      const width=Math.floor(6+i*4+rng()*(9+i*7));
      const top=Math.round(y+(-39+22*i-rng()*(24+9*i)+Math.sin(x/14)*6)*scale);
      b(wall,x,top,width,h-top);b(side,x,top,width*.23,h-top);
      b(rim,x+1,top,width-1,1);b(rim,x+width-1,top,1,18);
      if(rng()>.4){b(wall,x+2,top-4,width*.55,4);b(rim,x+2,top-4,width*.55,1);}
      if(rng()>.62){b(side,x+5,top-11,1,10);b(side,x+2,top-8,7,1);}
      for(let a=x+Math.ceil(width*.23)+2;a<x+width-2;a+=i+4)for(let v=top+4;v<h;v+=i+5){
        b(rng()>.84?(rng()>.5?'#ffd883':rim):side,a,v,2+i*.55,2+i*.58);
      }
      x+=width-1;
    }
  }
  // Power lines curve under their own weight, away from Miso's silhouette.
  const pole=Math.round(w*.936),v=Math.round(y*.39),c='#37244e';
  for(let i=0;i<3;i++)for(let j=0;j<w-pole+2;j++)b(c,pole+j,v+10*i+j*.17-j*j*.007,1,1);
  b(c,pole-2,v-6,5,h);b('#bb6170',pole-2,v-5,1,90);
  for(let k=0;k<3;k++){
    b(c,pole-12,v+k*10,24,2);
    for(const xx of [-10,-6,6,10])b(c,pole+xx,v-3+k*10,2,3);
  }
  for(let i=0;i<3;i++)for(let j=0;j<pole;j++){
    const t=1-j/pole; b('#513059',j,v+16+i*5+Math.sin(t*Math.PI*.76)*.64*y,1,1);
  }
  b(c,pole-7,v+28,6,12);b('#a05868',pole-7,v+28,1,11);
}

function rooftop(ctx,w,h,x,y,rng){
  const {box:b,oval:o,poly:p,line:l}=brushes(ctx);
  const edge=x===0 ? 0 : Math.round(w*.534);
  // A narrow tiled balcony, cantilevered above the commuter line. Leave
  // the gaps between its braces open, including on tall phone screens.
  const ink='#322042';
  for(let i=w-12;i>=edge+7;i-=76) {
    b(ink,i-5,y+8,11,38); b('#76415c',i+1,y+9,3,36);
    for(const s of [-1,1]){
      const span=Math.min(33,s<0?i-edge:w-i);
      l(ink,i-2,y+39,i-2+s*span,y+13,5);
      l('#955069',i,y+39,i+s*span,y+14,1);
    }
    b(ink,i-4,y+44,9,h-y);b('#81435f',i+2,y+44,2,h-y);
    b('#a05562',i-5,y+42,11,2);
  }
  b(ink,edge,y+4,w-edge,16);
  b('#ffad78',edge,y,w-edge,7);b('#ffe297',edge,y,w-edge,2);
  b('#ce6464',edge,y+6,w-edge,3);b('#763654',edge,y+9,w-edge,2);
  for(let i=edge;i<w;i+=30){
    l('#893854',i+6,y,i,y+6,1);b('#592748',i,y+6,2,5);
    b('#ffd48a',i+7,y+2,5,1);b('#e57859',i+20,y+5,6,1);
    b('#5a3255',i+1,y+13,29,4);b('#8e4360',i+2,y+13,28,1);
    b('#cb696a',i+3,y+14,2,2); b('#cb696a',i+26,y+14,2,2);
  }
  // Clusters of blossoms frame the skyline.
  function blossoms(u,v,size){
    for(let i=0;i<18;i++){
      const xx=u+(rng()-.5)*size,yy=v+(rng()-.5)*size*.7;
      o('#542856',xx,yy,6,4);o('#963864',xx,yy-2,5,4);o('#df547a',xx,yy-4,4,3);
      b('#ff97a0',xx-2,yy-7,4,2);b('#ffc39f',xx-1,yy-7,2);
      b('#ff9c93',xx-6,yy-4,2,2);
    }
  }
  p('#382043',w,0,w-70,0,w-26,13,w-10,24,w,42);
  for(let i=0;i<13;i++)blossoms(w-6*i,Math.max(0,33-i*3.8)-rng()*14,24);
  for(let i=0;i<8;i++)blossoms(w-4*i,y-12+i*4,15);
  for(let i=0;i<12;i++)blossoms(i*3-6,y+13+Math.cos(i)*6,24);
  for(let i=0;i<13;i++)blossoms(w-i*4,h-i*1.4+Math.sin(i)*9,28);
  if(x===0)for(let i=0;i<11;i++)blossoms(i*5-4,h-35+i*4,32);
}

let plate, balcony, train;
const poses = [[],[]];
// Keep the two actors separate. The outgoing animal is still on stage until
// its whole tail clears the right edge. A late tap queues the return trip.
let shown, trip;
const strides=[[],[]];
function companionArt(ctx,choice,x,floor,scale,time,pet) {
  const target=Number(choice==='cat');
  const {oval,box}=brushes(ctx);
  function sit(id,squash=0,turn=false){
    const tick=Math.floor(time*16)%64;
    const pose=!trip && pet?.pose(Boolean(id));
    const frame=pose ? mascot(Boolean(id),false,time,pose) : (poses[id][tick]??=mascot(Boolean(id),false,tick/16));
    if(pose)squash=.28*pose.joy*Math.sin(time*9)-.63*pose.voice;
    const sx=scale*(1+.07*squash), sy=scale*(1-.13*squash);
    oval('#582441',x+12*scale,floor,38*scale,2);
    ctx.save();
    ctx.translate(Math.round(x+scale*(turn?33:0)),floor);
    if(turn)ctx.scale(-1,1);
    ctx.drawImage(frame,-Math.round(42*sx),-Math.round(96*sy),Math.round(128*sx),Math.round(100*sy));
    ctx.restore();
  }
  if(shown===undefined)shown=target;
  if(!trip && target!==shown)trip={start:time,from:shown};
  if(!trip){sit(shown);return false;}
  const prep=.15, gap=.055, settle=.18;
  // Both directions share a distance clock; on narrower screens both paws
  // and travel slow down together. Overscan includes the fully extended tail.
  const span=(ctx.canvas.width-x)/scale+88;
  const leg=Math.min(1.12,Math.max(.68,span/303));
  const elapsed=time-trip.start, t=elapsed-prep;
  const arrival=t-2*leg-gap;
  if(elapsed<prep){
    const u=elapsed/prep;
    sit(shown,Math.sin(Math.PI*u),u>.63);
    return true;
  }
  if(t>=leg && t<leg+gap)return true;
  const out=t<leg;
  if(!out && trip.to===undefined)trip.to=target;
  if(arrival>=0){
    shown=trip.to;
    const u=Math.min(1,arrival/settle);
    sit(shown,Math.sin(u*Math.PI)*.88);
    if(u===1)trip=null;
    return !!trip || shown!==target;
  }
  const k=out?t/leg:-arrival/leg;
  const distance=span*k*(.52+.48*k);
  const phase=((out?distance:span-distance)/strideLength)%1;
  const id=out?trip.from:trip.to, tick=Math.floor(phase*32);
  const frame=strides[id][tick]??=gallop(Boolean(id),tick/32);
  const pos=Math.round(x+scale*(distance+(out?43:0)));
  const mid=Math.round(x+scale*(distance+21));
  oval('#582441',mid,floor,Math.round((42+3*Math.cos(phase*12.57))*scale),2);
  ctx.save();ctx.translate(pos,floor);
  if(out)ctx.scale(-1,1);
  for(let i=0;i<4;i++){
    const puff=(phase*2+i*.25)%1;
    box(i%2?'#ffe9ae':'#ffc57d',(62+18*puff)*scale,-(1+9*puff)*scale,5*(1-puff),2);
  }
  ctx.drawImage(frame,-Math.round(49*scale),-Math.round(104*scale),Math.round(frame.width*scale),Math.round(frame.height*scale));
  ctx.restore();
  return true;
}

export function paintCover(canvas,choice,time=0,pet) {
  const vertical=matchMedia('(max-aspect-ratio: 1/1)').matches;
  const ratio=canvas.clientWidth/canvas.clientHeight;
  const h=vertical ? Math.round(236/ratio) : 288;
  const w=Math.round(h*ratio);
  const x=Math.round(w*(vertical?.44:.728)),y=Math.round(h*(vertical?.53:.748));
  const scale=vertical ? Math.min(1.24,h*.28/94) : Math.min(w/360,1.26);
  const ctx=canvas.getContext('2d');
  if(!plate || plate.width!==w || plate.height!==h || canvas.width!==w || canvas.height!==h) {
    canvas.width=w;canvas.height=h;ctx.imageSmoothingEnabled=false;
    const bg=layer(w,h),rng=randomFrom(64);
    sunset(bg,w,h,x,y,scale,rng);
    skyline(bg,w,h,y,scale,rng);
    const terrace=layer(w,h);
    rooftop(terrace,w,h,vertical?0:x,y,rng);
    balcony=terrace.canvas;
    train=railway(w,h,{elevation:.456-15/h,offset:.78,speed:32});
    plate=bg.canvas;
  }
  ctx.drawImage(plate,0,0);
  train(ctx,0,time,{night:.82});
  ctx.drawImage(balcony,0,0);
  const {box,line}=brushes(ctx);
  // Wing beats are out of phase so the flock banks as a group.
  for(let i=0;i<4;i++) {
    const u=w*.5 + ((time*6)%(w+74))-i*12;
    const v=y*.29+Math.sin(time*.8+i)*5+(i%2)*8;
    const tip=Math.round(2.4*Math.sin(time*5+i*.78));
    line('#67426a',u-4,v+tip,u,v+1); line('#67426a',u,v+1,u+3,v+tip);
  }
  for(let i=0;i<24;i++) {
    const v=(i*37.7 + time*(7+i%4)) % (y+12);
    const u=w*1.04 - (i*69.45 + time*11 + 4*Math.sin(time*1.8+i)+5)%(w*.68);
    box('#e95d83',u,v,2,2);box('#ffacc5',u+1,v+Math.round(Math.cos(time*3+i)),2,1);
  }
  const {star}=brushes(ctx);
  pet?.position(w,h,x,y+3,scale);
  const swapping=companionArt(ctx,choice,x,y+3,scale,time,pet);
  if(!swapping)pet?.draw(ctx,x,y+3,scale);
  if(!swapping)for(const [u,v,r] of [[-44,-66,3],[-49,-58,1],[45,-78,2],[-33,-20,2],[66,-45,3]]) {
    const reach=Math.round(r*(.72+.32*Math.sin(time*2.6+u)));
    star('#fffddd',x+u*scale,y+v*scale,reach);
  }
  return swapping;
}

export function portraits(){
  for(const name of ['dog','cat']) {
    const preview=document.querySelector('#'+name+'Preview');
    preview.width=84;preview.height=68;
    preview.getContext('2d').drawImage(mascot(name==='cat',true),0,0);
  }
}
