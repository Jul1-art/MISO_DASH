import {brushes} from '../../pixel.js';
import {layer} from '../../art.js';

// All supporting characters use the same two-pixel plum silhouette and
// deliberately limited material ramps as Miso. Positions are foot anchors.
const C={ink:'#30213e',shadow:'#81546b',cream:'#fff1cb',white:'#fffbe5',pink:'#f99b9d',rose:'#c55b79',teal:'#159f9d',mint:'#7fe3bd',gold:'#ffcf64'};
const unit=x=>Math.max(0,Math.min(1,x));
function limb(ctx,x,y,u,v,c,width=5){const {line:l}=brushes(ctx);l(C.ink,x,y,u,v,width+3);l(c,x+1,y,u+1,v,width);}

function drawFriend(ctx,kind,x,ground,t,{pose='idle',emotion='happy',phase=0,scale=1,face=1}={}){
 ctx.save();ctx.translate(Math.round(x),Math.round(ground));ctx.scale(face*scale,scale);
 const {box:b,poly:p,oval:o,line:l}=brushes(ctx);
 const jump=pose==='hop'?Math.sin(unit(phase)*Math.PI):0;
 const breath=Math.round(Math.sin(t*2.3)*.6),panic=emotion==='shock'||pose==='panic';
 ctx.translate(0,-Math.round(jump*(kind==='bunny'?26:16)));
 if(kind==='bunny'){
  // Ears follow the landing a little later than the torso. The angular
  // light/shadow split keeps a white rabbit readable against a pale sky.
  const lag=Math.round(Math.sin(t*4)*1.2+4*jump);
  o(C.ink,-18,-24,12,14);o('#b6a4ba',-18,-24,10,12);o(C.cream,-20,-26,7,9);
  p(C.ink,-16,-43,-18,-73,-15,-92,-9,-95,-5,-91,-3,-67,-2,-45);
  p('#c9b8c9',-14,-44,-16,-72,-13,-90,-9,-92,-7,-88,-5,-66,-4,-45);
  p(C.white,-13,-49,-14,-72,-11,-88,-9,-87,-8,-65,-7,-49);
  p('#e98ba0',-11,-54,-12,-74,-10,-83,-8,-66,-7,-54);
  p(C.ink,4,-47,5+lag,-74,14+lag,-89,20+lag,-89,23+lag,-83,18,-60,17,-45);
  p('#c9b8c9',6,-47,7+lag,-73,15+lag,-86,19+lag,-86,20+lag,-82,16,-59,15,-46);
  p(C.white,9,-50,10+lag,-73,16+lag,-83,18+lag,-82,14,-60,13,-49);
  p('#e98ba0',11,-51,12+lag,-71,17+lag,-81,17+lag,-77,14,-58);
  o(C.ink,0,-22+breath,22,23);o('#b6a4ba',0,-22+breath,20,21);
  o(C.cream,3,-25+breath,17,18);o(C.white,5,-25+breath,11,14);
  const wave=pose==='wave'||pose==='panic';
  const wag=wave?Math.round(Math.sin(t*12)*4):0;
  limb(ctx,-13,-28,-23,-17-wave*18+wag,C.cream,6);limb(ctx,16,-30,27,-20-wave*17-wag,C.cream,6);
  o(C.ink,-12,-4,12,6);o('#c9b0ba',-12,-4,10,4);o(C.white,-14,-5,8,3);
  o(C.ink,13,-4,12,6);o('#c9b0ba',13,-4,10,4);o(C.white,11,-5,8,3);
  o(C.ink,1,-54+breath,27,22);o('#b9a6bf',1,-54+breath,25,20);
  p(C.cream,-22,-63,-16,-71,-1,-74,14,-70,24,-60,24,-48,14,-36,-7,-35,-21,-45);
  p(C.white,-20,-61,-14,-69,-2,-72,13,-68,18,-57,15,-44,-4,-40,-19,-48);
  o('#f9c9b1',-15,-48,5,3);o('#f9c9b1',18,-48,5,3);
  for(const ex of [-10,12]){
   if(pose==='eat'){l(C.ink,ex-3,-53,ex,-56,2);l(C.ink,ex,-56,ex+3,-53,2);}
   else{o(C.ink,ex,-55,4,panic?6:5);b('#a56d87',ex,-53,2,3);b(C.white,ex-2,-58,2,2);}
  }
  p(C.rose,0,-49,7,-49,4,-45);b(C.pink,1,-49,4,1);
  if(panic){o(C.ink,4,-40,4,5);o(C.rose,4,-38,2,2);}
  else{l(C.ink,4,-45,2,-42);l(C.ink,2,-42,-2,-43);l(C.ink,4,-45,7,-42);l(C.ink,7,-42,10,-43);}
  // Short tied scarf rather than a floating band around the face.
  p(C.ink,-18,-35,19,-35,17,-27,-7,-24,-19,-28);p('#cc5471',-16,-33,17,-33,15,-29,-8,-27,-17,-29);
  p(C.ink,-10,-27,-3,-25,-4,-13,-12,-17);p('#f68385',-9,-26,-5,-25,-6,-17,-10,-19);
 }else{
  const flap=pose==='panic'?Math.round(Math.sin(t*21)*9):pose==='wave'?7:Math.round(Math.sin(t*3));
  o(C.ink,0,-23,21,23);o('#d47a35',0,-23,19,21);o('#ffc84f',-2,-26,17,18);o('#ffe591',-5,-31,12,10);
  p(C.ink,-10,-43,-6,-55,0,-50,4,-56,9,-44);p('#ffcf64',-8,-43,-5,-50,0,-46,4,-51,7,-43);
  limb(ctx,-16,-24,-25,-17-flap,'#ffce65',6);limb(ctx,15,-24,24,-17-flap,'#ffce65',6);
  for(const ex of [-7,9]){
   if(pose==='eat'){l(C.ink,ex-3,-29,ex,-31,2);l(C.ink,ex,-31,ex+3,-29,2);}
   else{o(C.ink,ex,-30,3,panic?5:4);b(C.white,ex-1,-32,2,2);}
  }
  o('#ec8a5a',-13,-23,4,2);o('#ec8a5a',15,-23,4,2);
  p(C.ink,-1,-24,8,-24,11,-20,4,-16,-2,-20);p('#ed8550',0,-23,7,-23,8,-20,4,-18,0,-20);b('#ffe591',1,-23,6,1);
  p(C.ink,-15,-14,16,-14,10,-2,-9,-3);p(C.teal,-13,-13,14,-13,9,-4,-8,-5);p(C.mint,-11,-12,11,-12,7,-8,-8,-8);
  l(C.ink,-8,-2,-11,2,3);l(C.ink,8,-2,12,2,3);b('#f6af63',-14,0,8,2);b('#f6af63',8,0,9,2);
 }
 ctx.restore();
}

function drawBowl(ctx,x,y,t,{scale=1,fill=1}={}){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
 const {box:b,poly:p,oval:o,line:l}=brushes(ctx);
 p(C.ink,-44,-23,44,-23,39,-7,27,0,-27,0,-39,-7);
 p('#8e3556',-41,-22,41,-22,36,-8,26,-3,-26,-3,-36,-8);
 p('#e86773',-39,-21,36,-21,31,-7,-27,-7,-34,-11);
 p('#ffb18c',-36,-18,33,-18,31,-14,-34,-14);
 o(C.ink,0,-23,44,10);o('#ffc77e',0,-24,41,7);o('#8d4a35',0,-24,36,5);
 if(fill>0)for(let i=0;i<18;i++){
  const xx=-32+(i*19)%65,yy=-24-(i%3)*3;
  p('#633449',xx-4,yy-3,xx+2,yy-4,xx+5,yy,xx+2,yy+4,xx-4,yy+2);
  p('#d78a3f',xx-2,yy-2,xx+2,yy-2,xx+3,yy,xx+1,yy+2,xx-2,yy+1);b('#ffe49b',xx-2,yy-2,3,1);
 }
 b('#fff4c7',-28,-19,14,1);b('#ffcf8f',-27,-5,52,1);
 // A tiny raised paw seal makes it a pet bowl at a glance.
 o('#ffdf9c',0,-10,5,3);for(const u of [-5,0,5])o('#ffdf9c',u,-15,2,2);
 ctx.restore();
}

function drawDrone(ctx,x,y,t,{grab=0,hit=0,scale=1,cargo=false}={}){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
 const {box:b,poly:p,oval:o,line:l}=brushes(ctx);
 const pulse=Math.round(Math.sin(t*49)*4),g=unit(grab);
 for(const s of [-1,1]){
  b(C.ink,s<0?-34:18,-12,18,4);b('#718caa',s<0?-32:20,-12,14,1);
  b(C.ink,s<0?-39:15,-16,26,3);b('#b7d2ce',s<0?-37:17,-16,22,1);
  b('#e4f3c3',s<0?-30-pulse:24-pulse,-16,7,1);
  if(cargo){
   l(C.ink,s*14,8,s*37,27,4);l('#91b9c0',s*14,8,s*37,27,2);
   l(C.ink,s*37,27,s*(44-10*g),36,4);l('#f2d589',s*37,27,s*(44-10*g),36,2);
  }else{
   l(C.ink,s*14,8,s*18,17,3);l('#91b9c0',s*14,8,s*18,17);
   b(C.ink,s<0?-23:15,17,9,3);b('#f2d589',s<0?-21:16,17,6,1);
  }
 }
 p(C.ink,-23,-8,-16,-14,16,-14,23,-8,21,9,12,14,-12,14,-21,9);
 p('#345b75',-21,-7,-15,-12,15,-12,21,-7,19,8,11,12,-11,12,-19,8);
 p('#79a6ae',-17,-10,15,-10,19,-6,15,-2,-16,-2,-20,-6);
 b('#cce6cf',-12,-10,22,2);b('#172e4b',-16,-1,32,9);
 b(hit?'#fff3be':'#ef6b75',-12,1,9,3);b(hit?'#fff3be':'#ef6b75',5,1,9,3);b('#ffdac7',-10,1,4,1);
 b('#f1ce77',-4,9,8,2);b('#8bc5be',-17,4,2,3);
 ctx.restore();
}

function drawMaus(ctx,x,y,t,{mood='smirk',press=0,scale=1}={}){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
 const {box:b,poly:p,oval:o,line:l}=brushes(ctx),laugh=mood==='laugh';
 p(C.ink,-31,0,-28,-32,-18,-42,19,-42,31,-31,34,0);
 p('#943953',-28,0,-25,-31,-17,-39,17,-39,28,-29,31,0);
 p('#cf6070',-23,-1,-22,-29,-13,-36,13,-36,22,-29,24,-1);
 p('#ffb18e',-18,-31,-11,-35,-4,-32,-9,-17);
 p('#762d4c',6,-33,18,-36,23,-29,16,-16,7,-21);p('#e8847d',8,-31,16,-33,20,-29,15,-21,9,-23);
 p('#e8847d',-20,-10,-6,-5,-2,-1,-23,-1);l('#f5b48b',-21,-9,-8,-5);
 l('#ffd68a',0,-29,0,-5,2);for(let i=0;i<3;i++){b('#4d3555',8,-25+i*8,3,3);b('#f5c48e',8,-25+i*8,2,1);}
 l('#732e4b',-23,-27,-24,-11,2);l('#f4ad8b',-20,-26,-19,-14);
 p(C.ink,-14,-41,13,-41,16,-32,5,-27,-2,-31,-9,-27,-17,-34);
 p('#38536c',-13,-40,12,-40,13,-34,5,-30,-2,-34,-9,-30,-14,-35);
 const handX=30+unit(press)*38,handY=-15+unit(press)*11;
 limb(ctx,23,-29,handX,handY,'#b44867',9);o(C.ink,handX,handY,9,6);o('#c9b3da',handX,handY-1,7,4);b('#f4d8df',handX-4,handY-4,8,1);
 const headY=-58-Math.round(laugh?Math.sin(t*21)*1.5:0);
 for(const s of [-1,1]){o(C.ink,s*22,headY-17,14,15);o('#9d82b5',s*22,headY-17,12,13);o('#efa1b2',s*22,headY-17,8,9);o('#ffd0c3',s*22-2,headY-20,4,4);}
 p(C.ink,-26,headY-14,-17,headY-28,-4,headY-32,13,headY-29,26,headY-16,29,headY+6,19,headY+18,-12,headY+19,-27,headY+9);
 p('#a88abd',-24,headY-13,-16,headY-26,-3,headY-30,12,headY-27,24,headY-15,26,headY+5,18,headY+16,-11,headY+17,-24,headY+8);
 p('#d0b8da',-21,headY-13,-14,headY-24,-3,headY-27,8,headY-25,14,headY-11,10,headY+12,-10,headY+14,-21,headY+6);
 p('#f3d9df',-17,headY-16,-12,headY-23,-3,headY-26,3,headY-24,-5,headY-18);
 o('#f9dfca',0,headY+9,22,8);o('#fff2d3',-6,headY+6,14,5);
 // One high eyebrow and one low eyebrow make the smirk asymmetric.
 for(const ex of [-12,11]){
  o(C.ink,ex,headY-4,4,6);b('#694164',ex,headY-2,2,3);b('#fff6dd',ex-1,headY-7,2,2);
  l(C.ink,ex-6,headY-(ex<0?14:11),ex+5,headY-(ex<0?10:14),2);
 }
 o(C.ink,2,headY+3,5,3);o('#e67696',2,headY+2,3,2);b('#ffb6b4',0,headY+1,3,1);
 if(laugh){const jaw=2+Math.round(Math.max(0,Math.sin((t-1.08)*19))*4);o(C.ink,-2,headY+11+jaw*.5,7,jaw);o('#b04470',-2,headY+12+jaw,4,2);}
 else{l(C.ink,-11,headY+10,-6,headY+15,2);b(C.ink,-6,headY+14,16,2);l(C.ink,10,headY+14,14,headY+9,2);}
 b('#fffbe3',-4,headY+10,4,6);b('#fffbe3',1,headY+10,4,6);
 for(const s of [-1,1])for(let i=0;i<2;i++)l(C.ink,s*18,headY+8+i*4,s*33,headY+6+i*7);
 // Headset and microphone tie the pilot to the real game antagonist.
 o(C.ink,27,headY-2,7,12);o('#456a7d',27,headY-2,5,10);b('#81d8c1',26,headY-6,2,8);
 l(C.ink,28,headY+7,20,headY+15,3);b('#172c48',15,headY+14,8,3);b('#a9dbca',16,headY+14,3,1);
 ctx.restore();
}

// Draw in native integer rasters before any placement/scaling. Canvas
// fillRect under fractional transforms would soften small eyes and fur;
// nearest-neighbour stamping keeps the same crisp grid as the game.
const frames=new Map();
function cachedProp(ctx,kind,x,y,t,options,draw){
 const clock=Math.floor(t*24)/24,key=kind+':'+clock+':'+JSON.stringify(options);
 let raster=frames.get(key);
 if(!raster){
  const q=layer(256,224);draw(q,128,160,clock,{...options,face:1,scale:1});raster=q.canvas;
  if(frames.size>=240)frames.delete(frames.keys().next().value);frames.set(key,raster);
 }
 const s=options.scale??1,face=options.face??1;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(face<0?-1:1,1);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(raster,-Math.round(128*s),-Math.round(160*s),Math.round(256*s),Math.round(224*s));ctx.restore();
}
export function friend(ctx,kind,x,y,t,options={}){cachedProp(ctx,kind,x,y,t,options,(c,a,b,time,opts)=>drawFriend(c,kind,a,b,time,opts));}
export function bowl(ctx,x,y,t,options={}){cachedProp(ctx,'bowl',x,y,0,options,drawBowl);}
export function drone(ctx,x,y,t,options={}){cachedProp(ctx,'drone',x,y,t,options,drawDrone);}
export function maus(ctx,x,y,t,options={}){cachedProp(ctx,'maus',x,y,t,options,drawMaus);}
