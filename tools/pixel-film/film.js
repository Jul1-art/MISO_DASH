import {brushes} from '../../pixel.js';
import {layer,randomFrom} from '../../art.js';
import {hind} from '../../hind.js';
import {drone as gameDrone} from '../../sprites.js';
import {mark} from '../../wordmark.js';
import {background,festival,roofRun,roofGap} from './sets.js';
import {miso,bunny,chick,bowl} from './cast.js';
import {pilot} from './pilot.js';
import {opening,chase} from './action.js';
import {snacks} from './friends.js';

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
// The robbery is staged as a failed interception, not four held portraits.
function raid(t,cat){
 background(stage,t+cut,{pan:4+t*2,mode:'festival'});festival(stage,t+cut);
 const first=clamp((t-.38)/1.05),second=clamp((t-2.53)/1.10);
 const jump=4*first*(1-first)*41+4*second*(1-second)*34;
 const x=154+29*ease(t,.38,1.0)+75*ease(t,1.50,3.75);
 const panic=bell(t,.66,.26)+bell(t,1.87,.24);
 shade(x,217,35-jump*.18);
 miso(stage,x,217-jump,t+cut,{cat,scale:1.14,pose:jump>3?'jump':'run',expression:'surprise',face:-1,voice:.35+.4*panic});
 // Friends duck away from the rotor wash, then follow the stolen dinner.
 const bunnyHop=23*bell(t,.88,.25)+11*bell(t,2.16,.28);
 bunny(stage,356+8*ease(t,.5,1.2),217-bunnyHop,t,{scale:1.08,shock:ease(t,.2,.6)});
 chick(stage,287+17*ease(t,.4,1.1)+8*Math.sin(t*10),217-5*Math.abs(Math.sin(t*7)),t,{scale:1.05,shock:ease(t,.15,.5)});
 const descend=1-ease(t,-.1,1.15),lift=ease(t,1.67,3.57),escape=ease(t,2.34,3.84),grab=ease(t,1.2,1.43);
 const bx=228+168*escape,by=215-105*lift;
 bowl(stage,bx,by,t,{scale:1.3});drone(bx,by-65-descend*119,t,2.6,grab);
 const dx=410-91*ease(t,.9,2.7),dy=79+20*Math.sin(t*3);
 drone(dx,dy,t+.7,1.65,.1);
 // A warning bolt cuts the air after Miso's first leap. It passes over the
 // terrace: the rabbit ducks and the dog immediately starts another jump.
 if(t>1.82&&t<2.28){
  const f=(t-1.82)/.46,px=mix(dx-10,28,f),py=mix(dy+8,157,f);
  l(ink,px+19,py-2,px-4,py,5);l('#ff8d74',px+18,py-2,px-4,py,3);star(cream,px-4,py,3);
 }
 if(t>1.38&&t<1.8)particles(t-1.38,bx,by-20,8);
 const push=bell(t,1.5,.44);
 return {zoom:1+push*.28,cx:237+escape*34,cy:177-lift*13,shake:bell(t,1.45,.07)*1.3};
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
 pilot(stage,168,75-Math.round(laugh*4),t,t>2?(laugh>.45?'open':'smirk'):'rage',2.8);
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
  stage.save();stage.translate(Math.round(361-145*ease(t,0,1.08)),132-Math.round(t*13)+Math.round(Math.sin(t*8)*3));const approach=1.62+ease(t,0,1.08)*1.05;stage.scale(approach,approach);
  hind(stage,-17,0,t,false,false,'guard');stage.restore();
  return {};
 }
 cockpit(t);
 if(t<2)return {zoom:1.55,cx:325,cy:194};
 if(t>2.52)return {zoom:1.12+ease(t,2.52,3.75)*.43,cx:230,cy:129};
 return {zoom:1.09,cx:228,cy:148};
}
// A rapid close-up leads into a complete rooftop dodge. The same exact
// mascot geometry is re-posed every 1/12 second, on top of continuous travel.
function resolve(t,cat){
 background(stage,t+15,{pan:35+t*72,mode:'run'});
 // Start four seconds before the next gap so the dog has room to accelerate.
 roofRun(stage,-4+t);
 if(t<.48){
  miso(stage,195,226,t,{cat,scale:1.4,expression:'determined',pose:'ready',face:-1,voice:.25});
  return {zoom:1.88+ease(t,0,.48)*.12,cx:205,cy:122};
 }
 const enter=ease(t,.48,.92),spring=clamp((t-.98)/1.12),jump=4*spring*(1-spring)*47;
 const x=118+enter*63+28*ease(t,2.4,3.75),ground=226-jump;
 shade(x,226,35-jump*.18);
 miso(stage,x,ground,t+18,{cat,pose:jump>3?'jump':'run',expression:'determined',scale:1.12,face:-1,voice:.18+.78*bell(t,1.30,.13)+.4*bell(t,1.61,.1)});
 const dx=358-28*Math.sin(t*2),dy=118+8*Math.sin(t*4);
 if(t<1.86)drone(dx,dy,t,2.1,.2);
 if(t>.62&&t<1.20){
  const u=(t-.62)/.58,px=mix(dx-12,61,u),py=mix(dy+9,195,u);
  l(ink,px+18,py,px-4,py,5);l('#ff9c83',px+18,py,px-4,py,3);star(cream,px-4,py,2);
 }
 // A bark at16.28s charges the bell; its short pulse knocks aside the drone.
 const charge=bell(t,1.3,.14);
 if(charge>.02){star(mint,x+24,ground-67,Math.round(charge*8));star(cream,x+24,ground-67,Math.round(charge*3));}
 if(t>1.35&&t<1.86){
  const u=(t-1.35)/.51,px=mix(x+25,dx,u),py=mix(ground-68,dy,u);
  l('#125473',px-16,py,px,py,5);l(mint,px-15,py-1,px,py-1,3);star(cream,px,py,3);
 }
 if(t>=1.86&&t<2.38){
  const u=(t-1.86)/.52;drone(dx+u*146,dy-u*89+20*u*u,t*2,2.1*(1-u*.25),0);
  particles(t-1.86,dx,dy,14);
 }
 // Foreground struts create parallax without hiding the actor's face.
 for(let i=0;i<3;i++){const px=480-((t*157+i*179)%660);if(px<40||px>320)b('#31243f',px,245,8,25);}
 return {zoom:1.05,cx:240+10*Math.sin(t),cy:142,shake:bell(t,1.86,.09)*1.4};
}
const shots=[(t,cat)=>opening(stage,t,cat),(t,cat)=>snacks(stage,t,cat),villain,raid,resolve,(t,cat)=>chase(stage,t,cat)];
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
