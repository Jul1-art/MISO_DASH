import {brushes} from '../../pixel.js';
import {layer,randomFrom} from '../../art.js';
import {hind} from '../../hind.js';
import {drone as gameDrone} from '../../sprites.js';
import {mark} from '../../wordmark.js';
import {miso,bunny,chick,bowl} from './cast.js';
import {pilot} from './pilot.js';
import {street,lowerplaza,skyline} from './locations.js';
import {roofRun,roofGap} from './sets.js';

// A directed sequence, rather than a loop of wide side-on tableaux.
// All actors share a shot-local path, support plane and stride phase. Camera
// crops are integer rectangles and never introduce rotation or bilinear blur.
const canvas=document.querySelector('#film');
const out=canvas.getContext('2d',{alpha:false}),ctx=layer(480,270);
const {box:b,poly:p,oval:o,line:l,star}=brushes(ctx);
const INK='#201937',CREAM='#fff4d8',GOLD='#ffd654',MINT='#62e6be';
const cut=3.75,clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,z,t)=>a+(z-a)*t;
const ease=(t,a,z)=>{const u=clamp((t-a)/(z-a));return u*u*(3-2*u)};
const arc=(t,a,z,h)=>t<=a||t>=z?0:Math.sin((t-a)/(z-a)*Math.PI)*h;
const bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const logo=document.createElement('canvas');mark(logo,true);
const droneArt=layer(48,48),bossArt=layer(124,68);

function shadow(x,y,width,lift=0){
 const r=Math.max(5,width-lift*.18);
 o('#4a294c55',x,y,r,2);o('#4a294c44',x,y,r*.67,1);
}
function drone(x,y,t,scale=1.6,grab=0,hit=false){
 droneArt.setTransform(1,0,0,1,0,0);droneArt.clearRect(0,0,48,48);droneArt.imageSmoothingEnabled=false;
 gameDrone(droneArt,24,18,hit,hit,t);
 const q=brushes(droneArt);
 for(const s of [-1,1]){
  const reach=10+8*grab;
  q.line(INK,24+s*7,23,24+s*7,23+reach,2);q.line('#8da1ba',24+s*7,23,24+s*7,23+reach);
  q.line(INK,24+s*7,23+reach,24+s*(7-4*grab),26+reach,2);q.line(GOLD,24+s*7,23+reach,24+s*(7-4*grab),26+reach);
 }
 ctx.drawImage(droneArt.canvas,Math.round(x-24*scale),Math.round(y-18*scale),Math.round(48*scale),Math.round(48*scale));
}
function aircraft(x,y,t,scale=1.8,phase='guard'){
 bossArt.clearRect(0,0,124,68);bossArt.imageSmoothingEnabled=false;
 hind(bossArt,38,38,t,false,phase==='attack',phase);
 ctx.drawImage(bossArt.canvas,Math.round(x-38*scale),Math.round(y-38*scale),Math.round(124*scale),Math.round(68*scale));
}
function crumbs(age,x,y,amount=12,mint=false){
 if(age<0||age>.70)return;
 const rng=randomFrom(1347),u=age/.70;
 for(let i=0;i<amount;i++){
  const a=rng()*Math.PI*2,d=(14+rng()*31)*u;
  const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d+18*u*u;
  const size=Math.round((1-u)*(1+i%3));
  if(size)b([CREAM,mint?MINT:GOLD,'#f5a29b','#cf7658'][i%4],px,py,size,size);
 }
}
function skid(t,at,x,y=226){
 const u=(t-at)/.48;if(u<0||u>1)return;
 for(let i=0;i<7;i++){
  const r=Math.round((1-u)*(2+i%3));
  if(r)o(i%2?'#e5ae91':'#ffd5a6',x-u*(17+i*7),y-2-13*u+i%3,r,r*.55);
 }
}
function kibble(x,y,t){
 const flip=Math.floor(t*12)%2;
 p(INK,x-3,y-2,x+1,y-3,x+4,y,x+1,y+3,x-3,y+2);
 p('#be7135',x-2,y-1,x+1,y-2,x+2,y,x+1,y+2,x-2,y+1);
 b(flip?'#ffe09a':'#e9a34f',x-2,y-1,3,1);
}
function pulse(t,a,z,x,y,tx,ty){
 if(t<a||t>z)return;
 const u=(t-a)/(z-a),px=mix(x,tx,u),py=mix(y,ty,u);
 const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
 l('#125473',px-ux*16,py-uy*16,px,py,5);
 l(MINT,px-ux*15,py-uy*15,px,py,3);star(CREAM,px,py,3);
}
function bolt(t,a,z,x,y,tx,ty){
 if(t<a||t>z)return;
 const u=(t-a)/(z-a),px=mix(x,tx,u),py=mix(y,ty,u);
 l(INK,px+16,py-3,px-5,py+1,5);l('#ffab78',px+16,py-3,px-5,py+1,3);star(CREAM,px-5,py,2);
}
function hero(x,ground,t,cat,{pose='run',scale=.90,expression='determined',voice=0,speed=132,face=-1,jumpPhase,gaitPhase}={}){
 miso(ctx,Math.round(x),Math.round(ground),t,{cat,pose,scale,face,expression,voice,speed,jumpPhase,gaitPhase});
}
// The gait follows travelled ground distance, including the camera track.
// Jumps receive a single takeoff-apex-landing pose, never a looping leap.
const leapPhase=(t,a,z)=>clamp((t-a)/(z-a));
const stride=distance=>distance/44;

function roofShadow(x,clock,jump){
 const gap=roofGap(clock);ctx.save();ctx.beginPath();
 ctx.rect(0,0,clamp(gap.left/480)*480,270);const right=clamp(gap.right/480)*480;ctx.rect(right,0,480-right,270);
 ctx.clip();shadow(x,226,29,jump);ctx.restore();
}

function opening(t,cat){
 if(t<2.57){
  street(ctx,t,{pan:t*132});
  const jump=arc(t,1.52,2.14,29),x=192+11*ease(t,.65,2.4);
  shadow(x,226,29,jump);
  hero(x,226-jump,t,cat,{scale:.88,pose:jump>2?'jump':'run',expression:'happy',jumpPhase:leapPhase(t,1.52,2.14),gaitPhase:stride(t*132+x)});
  if(t<.63){
   // Start with a readable close tracking portrait: face, moving legs and
   // streaming scarf stay together before the wider street reveal.
   return {zoom:2.2,cx:188,cy:184};
  }
  // Foreground lightbox slips behind the camera, clearing the face quickly.
  if(t>.72&&t<1.17){
   const x=484-(t-.72)*1130;
   b(INK,x,0,9,270);b('#b96673',x+2,0,2,270);b(INK,x-18,19,45,45);b('#efb18f',x-15,22,39,39);
   b('#9d4e65',x-11,26,31,3);b('#fff0bb',x-9,32,27,19);b('#ba6c75',x-7,56,24,2);
  }
  return {zoom:1,cx:240,cy:135};
 }
 const u=(t-2.57)/1.18,clock=.57+u*1.47,jump=Math.sin(u*Math.PI)*61;
 skyline(ctx,t,{pan:55+t*52,ground:false});roofRun(ctx,clock);roofShadow(184,clock,jump);
 hero(184,226-jump,t,cat,{scale:.88,pose:jump>3?'jump':'run',expression:'happy',jumpPhase:u,gaitPhase:stride(clock*110+184)});
 return {zoom:1.05,cx:235,cy:145};
}

function friends(t,cat){
 lowerplaza(ctx,t,{pan:0});
 const x=139,hop=arc(t,2.45,2.97,10);
 shadow(x,226,28,hop);shadow(358,226,18);shadow(298,226,11);
 // Keep the food and faces in separate silhouette spaces, at believable scale.
 hero(x,226-hop,t,cat,{pose:t>2.44&&t<2.98?'jump':t<1.68?'wave':'idle',scale:.92,expression:t>3.05?'surprise':'happy',voice:t>3.05?.45:.12,jumpPhase:leapPhase(t,2.45,2.97),gaitPhase:stride(x)});
 if(t>=.77){
  bunny(ctx,358,226-arc(t,2.01,2.61,16),t,{scale:.88,shock:t>3.05?.55:0});
  chick(ctx,298,226-arc(t,1.79,2.22,11),t,{scale:.88,shock:t>3.05?.6:0});
 }
 const bowlX=222;
 shadow(bowlX,226,28);bowl(ctx,bowlX,225,t,{scale:.86});skid(t,.64,119);
 // A single readable arc of food, then two bites, instead of constant confetti.
 for(let i=0;i<5;i++){
  const u=(t-.12-i*.035)/.53;if(u<0||u>1)continue;
  kibble(mix(168,bowlX-8+i*4,u),mix(165,199,u)-Math.sin(u*Math.PI)*29,t+i);
 }
 for(const [a,z,tx,ty] of [[1.49,1.94,298,197],[1.68,2.18,356,190]]){
  const u=(t-a)/(z-a);if(u>0&&u<1)kibble(mix(223,tx,u),mix(201,ty,u)-Math.sin(u*Math.PI)*31,t);
 }
 // A shape crosses the meal before the next cut reveals its source.
 if(t>2.94){
  const u=ease(t,2.94,3.75);o('#33244488',372-u*144,220,26+u*16,4+u*2);
  l(INK,271,160,273,151,2);l(INK,284,164,290,157,2);
 }
 if(t<.77)return {zoom:2.10,cx:202,cy:190};
 return {zoom:1.07,cx:244,cy:153};
}

function cockpit(t){
 // The cockpit has its own close, cool lighting; no repeated sun through
 // six successive scenes. Panels are deliberately sparse and angular.
 b('#172b3d',0,0,480,270);
 p('#305267',0,23,51,0,428,0,480,32,480,190,0,190);
 p('#6e8390',26,26,67,7,406,7,456,39,446,163,29,163);
 p('#826578',38,32,76,17,400,17,444,45,434,153,42,153);
 p('#d0a0a0',42,44,85,23,393,23,438,50,430,143,45,143);
 // Distant roofs slide across a small rear window, never across MAUS' face.
 for(let i=0;i<11;i++){
  const x=((i*53-t*29)%583+583)%583-51,h=16+(i*13)%30;
  b(i%2?'#7b637e':'#8f6d89',x,143-h,45,h);b('#e1a49c',x+2,143-h,42,1);
  for(let a=0;a<4;a++)b('#f3c0a0',x+5+a*9,148-h,3,2);
 }
 p('#203448',0,156,25,14,48,0,74,0,50,158);
 p('#203448',407,0,431,0,456,17,480,157,451,158);
 b('#203448',240,0,7,139);b('#819eab',241,0,1,119);
 // The jacket is block shaded, with narrow shoulders rather than a circle.
 p(INK,163,218,174,158,199,143,258,143,286,163,300,218);
 p('#963d58',169,216,181,160,201,148,257,148,279,166,292,216);
 p('#cf5e68',181,162,204,151,253,151,272,165,276,208,178,208);
 p('#e8887c',183,163,202,151,210,151,198,204,183,204);
 l('#f6c48e',230,158,230,202,2);
 const laugh=t>2.02?Math.max(0,Math.sin((t-2.02)*17)):0;
 pilot(ctx,174,68-Math.round(laugh*3),t,t<2.02?'rage':laugh>.38?'open':'smirk',2.5);
 // Wrist traverses a clean diagonal to the button, with real contact.
 const reach=ease(t,.72,1.54)-ease(t,1.80,2.14),hx=277+reach*66,hy=172+reach*34;
 l(INK,272,163,hx,hy,14);l('#b14b63',272,161,hx,hy,10);
 p(INK,hx-11,hy-4,hx+8,hy-4,hx+13,hy+4,hx+6,hy+9,hx-9,hy+6);
 p('#d6a1bd',hx-9,hy-2,hx+6,hy-2,hx+10,hy+4,hx+5,hy+7,hx-7,hy+4);
 b('#ffdbcb',hx-7,hy-2,12,2);
 // Console top under the hand, and a few controls with intentional spacing.
 p(INK,0,225,59,191,403,191,480,225,480,270,0,270);
 p('#3b5666',12,227,63,197,400,197,467,226,480,270,0,270);
 p('#233a50',25,231,73,204,392,204,453,231,467,270,10,270);
 for(let i=0;i<4;i++){b(INK,76+i*22,218,16,9);b(i%2?GOLD:MINT,79+i*22,220,10,2);}
 b(INK,202,211,81,28);b('#152c42',205,214,75,22);
 for(let i=0;i<21;i++)b(i%3?MINT:GOLD,210+i*3,230-Math.round(4+2*Math.sin(t*6+i)),1,Math.round(4+2*Math.sin(t*6+i)));
 const down=ease(t,1.51,1.61),pop=bell(t,1.61,.08);
 p(INK,320,207,353,207,361,215,351,224,321,224,314,216);
 p('#b35f5f',321,209,351,209,357,216,349,221,323,221,317,216);
 b(down>.8?MINT:'#ed6c79',323,205+pop*3,26,10);b('#ffe7a8',325,204+pop*3,21,2);
 // Hand must be composited after the console during the press.
 if(reach>.83){o(INK,hx,hy,12,7);o('#e5b8ca',hx,hy-1,10,5);b('#ffdfd1',hx-6,hy-4,11,2);}
 if(t>1.61&&t<1.98)crumbs(t-1.61,339,204,6,true);
}
function villain(t){
 if(t<.96){
  skyline(ctx,t,{pan:156+t*71,night:.16});
  aircraft(447-ease(t,0,.96)*190,121-12*Math.sin(t*3),t,1.7+.7*ease(t,0,.96));
  return {zoom:1,cx:240,cy:135};
 }
 cockpit(t);
 if(t<2.15)return {zoom:1.83,cx:323,cy:191};
 return {zoom:1.46,cx:229,cy:116};
}

function raid(t,cat){
 lowerplaza(ctx,t,{pan:0});
 const lift=ease(t,1.67,3.57),escape=ease(t,2.34,3.84),grab=ease(t,1.20,1.43);
 const x=222+168*escape,y=225-105*lift,descent=1-ease(t,-.1,1.15);
 const leap=arc(t,1.53,2.52,46),heroX=139+72*ease(t,1.46,3.50);
 shadow(heroX,226,28,leap);
 hero(heroX,226-leap,t,cat,{pose:leap>3?'jump':t>1.46?'run':'ready',scale:.92,expression:'surprise',voice:.4,jumpPhase:leapPhase(t,1.53,2.52),gaitPhase:stride(heroX)});
 bunny(ctx,358+9*ease(t,1.1,2.1),226-arc(t,1.42,2.05,15),t,{scale:.88,shock:.7});
 chick(ctx,298+9*Math.sin(t*8)*ease(t,.2,.6),226-arc(t,1.08,1.59,12),t,{scale:.88,shock:.8});
 bowl(ctx,x,y,t,{scale:.86});
 // The moving clamp tip is registered to the rim, not to an arbitrary offset.
 drone(x,y-58-descent*126,t,1.55,grab);
 drone(411-42*ease(t,.4,2.5),99+Math.sin(t*4)*9,t+.4,1.1,.15);
 if(t>1.4&&t<1.75)crumbs(t-1.4,x,y-18,5);
 if(t<1.51)return {zoom:1.84,cx:190,cy:183};
 if(t<2.63)return {zoom:1.24,cx:229+escape*48,cy:155};
 return {zoom:1,cx:240,cy:135};
}

function resolve(t,cat){
 skyline(ctx,t,{pan:35+t*132,ground:false});roofRun(ctx,-4+t);
 if(t<.49){
  hero(199,226,t,cat,{pose:'ready',scale:1.12,expression:'determined'});
  return {zoom:2.2,cx:206,cy:188};
 }
 const jump=arc(t,.80,1.95,56),ground=226-jump,x=184+20*ease(t,2.4,3.75);
 shadow(x,226,27,jump);
 hero(x,ground,t,cat,{pose:jump>2?'jump':'run',scale:.88,
  voice:.18+.8*bell(t,1.3,.14),jumpPhase:leapPhase(t,.80,1.95),gaitPhase:stride(t*110+x)});
 // An enemy dives UNDER the jumping hero, then crosses the foreground.
 // This is an escape and a first charge, reserving the counterattack for
 // the last shot instead of repeating the same explosion twice.
 bolt(t,.66,1.19,390,151,53,204);
 const swoop=ease(t,.60,2.50),depth=Math.sin(swoop*Math.PI);
 if(t<2.50)drone(407-530*swoop,134+72*depth,t,1.02+1.3*depth,.12);
 const power=bell(t,1.30,.15);
 if(power>.05){star(MINT,x+23,ground-60,Math.round(power*7));star(CREAM,x+23,ground-60,Math.round(power*3));}
 if(t>1.12&&t<1.82)return {zoom:1.18,cx:215,cy:171};
 return {zoom:1,cx:240,cy:135};
}

function chase(t,cat){
 // Integrate velocity 1-smoothstep instead of multiplying a position by
 // easing. The roof keeps moving forwards while braking, then stops.
 const u=clamp((t-2.32)/.56);
 const world=t<2.32?t:2.32+.56*(u-u*u*u+.5*u*u*u*u);
 skyline(ctx,t,{pan:132*world,ground:false});roofRun(ctx,world);
 const jump=arc(t,.57,2.04,66),ground=226-jump;
 const brake=ease(t,2.30,2.88),x=184-18*brake;
 roofShadow(x,world,jump);
 // The stolen bowl flies past at a different depth; it remains the objective.
 const carrierX=358+t*46,carrierY=87+4*Math.sin(t*3);
 bowl(ctx,carrierX,carrierY,t,{scale:.42});drone(carrierX,carrierY-35,t,1.02,1);
 if(t<1.82)drone(350-t*8,130+Math.sin(t*4)*5,t,1.48,.2,t>1.78);
 bolt(t,.73,1.08,328,134,83,202);
 const charge=bell(t,1.17,.13);
 if(charge>.02)star(MINT,x+23,ground-60,Math.round(charge*8));
 pulse(t,1.18,1.82,x+23,ground-60,335,132);
 crumbs(t-1.82,335,132,22,true);
 hero(x,ground,t,cat,{pose:t>=2.88?'ready':jump>3?'jump':'run',scale:.88,speed:132*(1-brake),voice:.2+.4*charge,jumpPhase:leapPhase(t,.57,2.04),gaitPhase:stride(world*110+x)});
 skid(t,2.45,x-18);
 // A wide final reveal gives the antagonist visual weight and a clean title.
 if(t>2.30){
  const u=ease(t,2.3,3.12),hx=mix(584,306,u),hy=123+Math.sin(t*6)*2;
  aircraft(hx,hy,t,1.64,'warning');
  if(t>3.04){
   ctx.drawImage(logo,27,23,236,45);
   b('#f6df9c',31,75,36,1);b('#f6df9c',222,75,35,1);
  }
 }
 return {zoom:1,cx:240,cy:135,shake:bell(t,1.84,.065)*1.2};
}

const shots=[opening,friends,villain,raid,resolve,chase];
window.renderFrame=(time,cat=false)=>{
 const t=Math.max(0,Math.min(22.499,time)),index=Math.min(5,Math.floor(t/cut)),local=t-index*cut;
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;
 const cam=shots[index](local,cat)||{};
 out.imageSmoothingEnabled=false;out.setTransform(1,0,0,1,0,0);
 const zoom=cam.zoom||1,sw=Math.round(480/zoom),sh=Math.round(270/zoom);
 const sx=Math.max(0,Math.min(480-sw,Math.round((cam.cx??240)-sw/2)));
 const sy=Math.max(0,Math.min(270-sh,Math.round((cam.cy??135)-sh/2)));
 const shake=Math.round((cam.shake||0)*Math.sin(local*83));
 out.drawImage(ctx.canvas,sx,sy,sw,sh,-Math.abs(shake),0,480+Math.abs(shake)*2,270);
 return {shot:index,time:t,cat,width:480,height:270};
};
await document.fonts.load('17px Pixel');await document.fonts.ready;
window.renderFrame(0,false);
