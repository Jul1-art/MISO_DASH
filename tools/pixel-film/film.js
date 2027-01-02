import {brushes} from '../../pixel.js';
import {layer,randomFrom} from '../../art.js';
import {hind} from '../../hind.js';
import {drone as gameDrone} from '../../sprites.js';
import {mark} from '../../wordmark.js';
import {background,festival,roofRun,roofGap} from './sets.js';
import {miso,bunny,chick,bowl} from './cast.js';
import {pilot} from './pilot.js';

// This is a pixel drawing, not a downsampled 3D render. Every camera and
// sprite placement is resolved on the 480×270 drawing grid before export.
const canvas=document.querySelector('#film'),output=canvas.getContext('2d',{alpha:false});
const stage=layer(480,270), ink='#211b3b',cream='#fff4d8',gold='#ffd654',mint='#62e6be';
const logo=document.createElement('canvas');mark(logo,true);
const {box:b,poly:p,oval:o,line:l,star}=brushes(stage);
const cut=3.75;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=(t,a,z)=>{const x=clamp((t-a)/(z-a));return x*x*(3-2*x)};
const bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const mix=(a,z,u)=>a+(z-a)*u;
function shine(x,y,size,time,color=cream){
 const r=Math.round(size*(.65+.35*Math.sin(time*5+x)));
 if(r>0)star(color,Math.round(x),Math.round(y),r);
}
function particles(t,centerX,centerY,amount=12){
 const rnd=randomFrom(372),u=clamp(t/.65);
 for(let i=0;i<amount;i++){
  const a=rnd()*Math.PI*2,travel=(10+rnd()*29)*u;
  const x=centerX+Math.cos(a)*travel,y=centerY+Math.sin(a)*travel+18*u*u;
  const size=Math.max(0,Math.round((1-u)*(i%3+1)));
  if(size)star([cream,gold,mint,'#ff9caa'][i%4],x,y,size);
 }
}
function shade(x,y,r){o('#38204355',x,y,r,3);o('#38204366',x,y,r*.73,2)}
function drone(x,y,t,scale=2.25,grab=0){
 // Reuse the actual playable drone, then give its grabbers a readable reach.
 stage.save();stage.translate(Math.round(x),Math.round(y));stage.scale(scale,scale);
 stage.imageSmoothingEnabled=false;gameDrone(stage,0,0,false,false,t);
 if(grab){for(const s of [-1,1]){
  l(ink,s*6,5,s*(9-3*grab),14,2);l('#bccce1',s*6,5,s*(9-3*grab),14);
  l(ink,s*(9-3*grab),14,s*(4.5+grab),17,2);l('#ffcb48',s*(9-3*grab),14,s*(4.5+grab),17);
 }}stage.restore();
}
function garland(t){
 const cord='#37244e';
 for(let x=-20;x<501;x++)b(cord,x,15+Math.round((x-230)**2*.00025));
 for(let i=0;i<11;i++){
  const x=8+i*47+Math.round(Math.sin(t*1.5+i)*1.2),y=16+Math.round((x-230)**2*.00025);
  l(cord,x,y,x,y+4);o(cord,x,y+12,7,9);o(i%3?'#ed5260':'#ffe39a',x,y+12,6,8);
  b(i%3?'#ffae76':cream,x-4,y+6,7,3);b(i%3?'#d84158':'#ffb56b',x-5,y+15,10,2);
  b(cord,x-3,y+3,6,2);b(cord,x-3,y+20,6,2);l('#ffcb78',x,y+22,x,y+25);
 }
}
function intro(t,cat){
 background(stage,t,{pan:t*3.4,mode:'opening'});
 // A few foreground lanterns and petals pass the city at different speeds.
 garland(t);
 const u=ease(t,0,3.75);
 for(let i=0;i<4;i++){
  const x=130+((t*13+i*23)%290),y=78+i%2*9;
  const flap=Math.round(Math.sin(t*7+i)*2);l('#67426a',x-4,y+flap,x,y+2);l('#67426a',x,y+2,x+4,y+flap);
 }
 // Foreground balcony: a real support under the paws, with a near-plane
 // parapet and masonry instead of a mascot floating over the skyline.
 b(ink,294,232,186,38);b('#d77783',297,234,183,5);b('#ffd59c',297,232,183,2);
 b('#77394f',300,241,180,29);b('#b45e78',301,241,179,3);
 for(let row=0;row<3;row++)for(let i=0;i<7;i++){
  const x=302+i*31-(row%2)*15,y=247+row*9;
  b('#87435e',x,y,28,7);b('#a95670',x+1,y,26,1);
 }
 b(ink,294,206,186,3);b('#bb7b8f',295,206,185,1);
 for(let i=0;i<7;i++){b(ink,300+i*30,208,3,24);b('#b8788f',300+i*30,209,1,22);}
 // The little observer introduces the protagonist before the festival cut.
 shade(359,234,31);miso(stage,358,233,t,{cat,scale:.78,pose:'idle'});
 b('#211b3b9c',29,180,112,24);b(gold,29,180,2,24);
 stage.font='17px Pixel';stage.fillStyle=cream;stage.fillText('TOKYO',39,196);
 for(let i=0;i<4;i++)shine(31+i*23+u*5,68+i*6,1.3,t+i);
 return {};
}
function dinner(t,cat,raid=false){
 background(stage,t+cut,{pan:4,mode:'festival'});festival(stage,t+cut);
 const shock=raid?ease(t,.16,.65):0,turn=raid?ease(t,1.65,3.4):0;
 shade(122,217,35);shade(357,217,22);shade(285,217,14);
 miso(stage,125,217,t+cut,{cat,scale:1.23,pose:!raid&&t>.4&&t<1.3?'wave':'idle',expression:raid?'surprise':'happy',face:-1,voice:!raid?.42+.2*Math.sin(t*12):.55*shock});
 bunny(stage,356,217,t,{scale:1.08,shock});chick(stage,287,217,t,{scale:1.05,shock});
 if(!raid){
  const moving=1-ease(t,.62,1.37),x=228-39*moving;
  bowl(stage,x,215,t,{scale:1.3});
  // Kibble settles at 5.12s, the existing score's dish cue.
  for(let i=0;i<8;i++){
   const age=t-(1.03+i*.035);
   if(age>0&&age<.38){
    const u=age/.38;const px=x-8+i*2,py=183-11*Math.sin(u*Math.PI)+16*u;
    o('#772c36',px,py,2,2);b(i%2?'#ffb245':'#dc702b',px-1,py-1,3,2);
   }
  }
  if(t>1.2&&t<1.95)particles(t-1.2,x,192,6);
  return {};
 }
 const descend=1-ease(t,-.1,1.15),lift=ease(t,1.67,3.57),escape=ease(t,2.34,3.84),grab=ease(t,1.20,1.43);
 const x=228+168*escape,y=215-105*lift;
 bowl(stage,x,y,t,{scale:1.3});
 drone(x,y-65-descend*119,t,2.6,grab);
 drone(397-28*turn,76-descend*40-14*lift+Math.sin(t*5)*3,t+.7,1.6,.1);
 if(t>1.38&&t<1.8)particles(t-1.38,x,y-20,8);
 // A clean anticipation/close-up/release. Native pixel edges are preserved.
 const push=bell(t,1.5,.44);
 return {zoom:1+push*.36,cx:237,cy:184,shake:bell(t,1.45,.07)*1.3};
}
function cockpit(t){
 // New pixel cockpit keeps the exact playable mouse face and olive palette.
 background(stage,t,{pan:14+t*3,night:.28});
 p(ink,35,270,38,81,88,23,366,23,436,94,449,270);
 p('#3b604d',43,270,47,85,93,30,362,30,428,98,439,270);
 p('#78a46a',51,217,56,87,97,37,358,37,419,101,429,216);
 p('#22415d',67,207,67,93,103,47,353,47,407,105,416,207);
 // Three windows reveal the moving skyline, instead of a flat opaque panel.
 stage.save();stage.beginPath();stage.rect(74,55,329,140);stage.clip();stage.globalAlpha=.76;
 background(stage,t,{pan:15+t*2,night:.34});stage.restore();
 p('#59999b66',75,154,105,57,150,57,112,195);l('#bffff2',92,99,108,60,2);
 b('#243146',229,36,6,116);l('#a3bd73',231,37,231,119,2);
 // Red flight jacket and gloved paws frame the console.
 o(ink,233,195,60,58);o('#b43d58',233,191,55,53);o('#e85b5c',226,180,50,42);
 l(gold,229,170,229,215,2);o(ink,229,181,4);o(gold,228,180,3);b(cream,227,178,2,1);
 const laugh=t>2?Math.sin((t-2)*Math.PI*3)**2:0;
 pilot(stage,168,75-Math.round(laugh*4),t,t>2?'smirk':'rage',2.8);
 o(ink,174,196,16,11);o('#e8bbd1',174,194,13,9);
 const lift=(ease(t,.54,.74)-ease(t,1.39,1.6))*15,reach=ease(t,.54,1.28)-ease(t,1.83,2.3);
 const press=ease(t,1.30,1.60)-ease(t,1.72,2.0);
 const hx=321+reach*19,hy=190-lift+12*press+5*bell(t,1.61,.06);
 // Sloped panel is a series of crisp intentional planes, not a 3D oval.
 p(ink,20,217,77,191,397,191,464,220,480,270,0,270);
 p('#47606b',31,218,81,197,393,197,449,221,462,270,17,270);
 p('#243146',51,223,89,203,388,203,432,224,442,270,38,270);
 for(let i=0;i<5;i++){b(ink,83+i*20,216,15,8);b(i%2?mint:gold,85+i*20,218,10,2);b('#53687d',84+i*20,229,12,2)}
 b(ink,210,210,79,30);b('#112f44',213,213,73,23);
 for(let i=0;i<19;i++)b(i%3?mint:gold,217+i*3,233-Math.round(4+3*Math.sin(t*5+i)),2,Math.round(4+3*Math.sin(t*5+i)));
 // 9.10s: launch button bottoms out under his hand.
 const hit=bell(t,1.61,.067),down=t>=1.6;
 o(ink,343,220,20,9);o('#ed9f3f',343,218,18,8);o('#fff0a0',342,215+hit*3,15,7);
 o(down?mint:'#ff5d62',342,213+hit*4,14,6);b(cream,335,209+hit*4,8,2);
 if(t<1.9){l(ink,286,178,hx,hy,18);l('#b43d58',286,176,hx,hy,13);o(ink,hx,hy+2,15,9);o('#e7b8cc',hx,hy,13,8);
 for(let i=0;i<3;i++){b('#b384ad',hx-8+i*6,hy-1,2,7);b('#ffe1d3',hx-8+i*6,hy-5,4,2)}}
 if(t>1.62&&t<1.98)particles(t-1.62,342,207,6);
 return {};
}
function villain(t){
 if(t<1.08){
  background(stage,t,{pan:20+t*6,night:.12});
  stage.save();stage.translate(240-Math.round(t*5),128+Math.round(Math.sin(t*3)*2));stage.scale(2.3,2.3);
  hind(stage,-17,0,t,false,false,'guard');stage.restore();
  return {};
 }
 cockpit(t);
 if(t<2)return {zoom:1.55,cx:325,cy:194};
 return {zoom:1+ease(t,2,2.4)*.09,cx:228,cy:148};
}
function resolve(t,cat){
 background(stage,t,{pan:9,mode:'festival'});festival(stage,t);
 const angry=ease(t,.23,.48),launch=ease(t,3.14,3.74),bark=bell(t,1.3,.13)+.7*bell(t,1.61,.11);
 shade(188+launch*78,217,37-launch*10);
 miso(stage,188+launch*78,217-10*launch,t,{cat,scale:1.58,expression:t<.25?'surprise':'determined',pose:launch>.14?'run':t>2.66?'ready':'idle',face:-1,voice:.25+bark*.68});
 if(t<1.08){
  const flash=bell(t,.65,.12);shine(195,113,3*flash,t,gold);
  return {zoom:1.65+angry*.12,cx:191,cy:117};
 }
 // Speed marks stay in the surrounding air and never cut over his face.
 for(let i=0;i<14;i++){
  const y=51+i*13,x=(i%2?0:363)+Math.round(Math.sin(t*3+i)*2),len=19+i%4*9;
  if((t+i*.12)%1.1<.48)l(i%3?'#ffe2a1':'#f9a2a3',x,y,x+len,y,1);
 }
 return {};
}
function run(t,cat){
 background(stage,t,{pan:20+t*34,mode:'run'});roofRun(stage,t);
 const u=clamp((t-.57)/1.49),arc=4*u*(1-u),y=226-66*arc;
 // A smear is drawn as a small pixel streak, never a soft afterimage.
 if(t>.4&&t<2.1){for(let i=0;i<5;i++)b(i%2?'#ffe2a1':'#ffb06a',52+i*12,y-15-i*9,16+i*3,1)}
 // Shadows fall onto the roof, never onto empty air above the alley.
 const gap=roofGap(t);stage.save();stage.beginPath();
 stage.rect(0,0,Math.max(0,Math.min(480,gap.left)),270);
 const right=Math.max(0,Math.min(480,gap.right));stage.rect(right,0,480-right,270);
 stage.clip();shade(184,226,37-arc*14);stage.restore();
 // The carrier gets away with dinner; the following game is its pursuit.
 // Miso zaps the escort below, keeping the stolen bowl visibly distinct.
 const carrierX=386+t*34,carrierY=96+Math.round(Math.sin(t*4)*3);
 bowl(stage,carrierX,carrierY,t,{scale:.54});drone(carrierX,carrierY-45,t+.4,1.5,1);
 miso(stage,186,y,t,{cat,pose:arc>.15?'jump':'run',expression:'determined',scale:1.14,face:-1,voice:.18+.45*bell(t,1.2,.08)});
 const dx=358-t*6,dy=113+Math.sin(t*3)*6;
 if(t<1.82)drone(dx,dy,t,2.1,.2);
 // 19.94s: the scarf bell glows; an EMP disables the escort without gore.
 const charge=bell(t,1.17,.13);
 if(charge>.03){star(mint,208,y-67,Math.round(charge*8));star(cream,208,y-67,Math.round(charge*3))}
 if(t>1.18&&t<1.82){
  const f=clamp((t-1.18)/.64),px=mix(211,dx,f),py=mix(y-68,dy,f);
  l('#125473',px-15,py,px,py,5);l(mint,px-15,py-1,px,py-1,3);b(cream,px-7,py-1,9,2);
  star(mint,px+1,py,4);star(cream,px+1,py,2);
 }
 if(t>=1.82&&t<2.6)particles(t-1.82,347,110,25);
 const title=ease(t,2.77,3.46);
 if(title>0){
  // The authentic title lockup uses the same pixel glyphs as the menu.
  stage.drawImage(logo,Math.round(281+(1-title)*207),32,189,36);
  for(let i=0;i<3;i++)shine(320+i*49,79,1.5,t+i);
 }
 return {};
}
const shots=[intro,dinner,villain,(t,cat)=>dinner(t,cat,true),resolve,run];
window.renderFrame=(time,cat=false)=>{
 const t=Math.max(0,Math.min(22.499,time)),index=Math.min(5,Math.floor(t/cut)),local=t-index*cut;
 stage.setTransform(1,0,0,1,0,0);stage.globalAlpha=1;stage.imageSmoothingEnabled=false;
 stage.clearRect(0,0,480,270);const cam=shots[index](local,cat)||{};
 output.imageSmoothingEnabled=false;output.setTransform(1,0,0,1,0,0);
 const z=cam.zoom||1,sw=Math.round(480/z),sh=Math.round(270/z);
 const sx=Math.max(0,Math.min(480-sw,Math.round((cam.cx||240)-sw*.5))),sy=Math.max(0,Math.min(270-sh,Math.round((cam.cy||135)-sh*.5)));
 const shake=Math.round((cam.shake||0)*Math.sin(local*83));
 output.drawImage(stage.canvas,sx,sy,sw,sh,-Math.abs(shake),0,480+Math.abs(shake)*2,270);
 return {shot:index,time:t,cat,width:480,height:270};
};
// Native letterboxing/controls/subtitles are supplied by the game, not baked
// into either animal's raster. The standalone MP4 adds its own French text.
await document.fonts.load('17px Pixel');await document.fonts.ready;
window.renderFrame(0,false);
