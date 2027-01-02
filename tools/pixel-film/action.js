import { brushes } from '../../pixel.js';
import { layer, randomFrom } from '../../art.js';
import { drone as gameDrone } from '../../sprites.js';
import { hind } from '../../hind.js';
import { mark } from '../../wordmark.js';
import { background, roofRun, roofGap } from './sets.js';
import { miso, bowl } from './cast.js';

/**
 * Two pure 3.75-second trailer shots for the native 480 × 270 film stage.
 * Each paints a complete frame and returns the camera expected by film.js.
 * opening: enter at speed, Tokyo/train tracking shot, leap a roof duct, exit.
 * chase: gap .57–2.04, missed drone shot .72–1.08, pulse 1.18, impact 1.82,
 * landing/skid, then a left-facing Hind intercepts the right-facing hero.
 * roofRun/roofGap share the exact same clock. No persistent animation state.
 */
const W=480,H=270,FLOOR=226;
const INK='#211b3b',CREAM='#fff4d8',GOLD='#ffd654',MINT='#62e6be';
const round=Math.round;
const clamp=x=>Math.max(0,Math.min(1,x));
const mod=(x,n)=>((x%n)+n)%n;
const mix=(a,b,u)=>a+(b-a)*u;
const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const arc=(t,a,b)=>{const u=clamp((t-a)/(b-a));return 4*u*(1-u);};
let title,droneArt,bossArt;

function logo(){
  if(!title){title=document.createElement('canvas');mark(title,true);}
  return title;
}

// Completed, moving game sprites are stamped onto integer destination bounds.
// Their original silhouettes, rotor animation, pilot and colours are retained.
function drone(ctx,x,y,t,scale=2,{grab=false,damaged=false,hit=false}={}){
  if(!droneArt){droneArt=layer(48,48);droneArt.imageSmoothingEnabled=false;}
  droneArt.clearRect(0,0,48,48);
  gameDrone(droneArt,24,18,damaged,hit,t);
  if(grab){
    const {line:l}=brushes(droneArt);
    for(const s of [-1,1]){
      l(INK,24+s*7,23,24+s*7,33,2);l('#bccce1',24+s*7,23,24+s*7,33);
      l(INK,24+s*7,33,24+s*4,36,2);l(GOLD,24+s*7,33,24+s*4,36);
    }
  }
  ctx.drawImage(droneArt.canvas,round(x-24*scale),round(y-18*scale),round(48*scale),round(48*scale));
}
function boss(ctx,x,y,t,phase='guard'){
  if(!bossArt){bossArt=layer(124,68);bossArt.imageSmoothingEnabled=false;}
  bossArt.clearRect(0,0,124,68);
  hind(bossArt,38,38,t,false,false,phase);
  const scale=1.8;
  ctx.drawImage(bossArt.canvas,round(x-38*scale),round(y-38*scale),round(124*scale),round(68*scale));
}

function roofShadow(ctx,x,clock,jump=0){
  const {oval:o}=brushes(ctx),gap=roofGap(clock);
  ctx.save();ctx.beginPath();
  ctx.rect(0,0,clamp(gap.left/W)*W,H);
  const right=clamp(gap.right/W)*W;ctx.rect(right,0,W-right,H);ctx.clip();
  o('#38204366',x-18,FLOOR,round(31-jump*12),2);
  ctx.restore();
}
function dust(ctx,t,x,{strength=1,clock=t}={}){
  const {box:b}=brushes(ctx),beat=Math.floor(t*9);
  for(let n=0;n<4;n++){
    const born=(beat-n)/9,age=t-born;
    if(born<0||age<0||age>.34)continue;
    const u=age/.34,px=round(x-43-age*101-n*3),py=round(FLOOR-2-7*Math.sin(u*Math.PI));
    const gap=roofGap(clock);if(px>gap.left&&px<gap.right)continue;
    b(n%2?'#e49a8f':'#ffe3aa',px,py,Math.max(1,round((4+n%2)*(1-u)*strength)),1);
    if(n%2===0&&u<.65)b('#f3bf9b',px+3,py-2,2,1);
  }
}
function debris(ctx,age,x,y,{mint=false,big=false}={}){
  if(age<0||age>.62)return;
  const {box:b,line:l,star}=brushes(ctx),rng=randomFrom(big?913:371),u=clamp(age/.62);
  if(age<.1){
    const r=round((big?20:11)*(1-age/.1));
    star(CREAM,x,y,r);star(mint?MINT:GOLD,x,y,round(r*.55));
  }
  if(age<.3){
    const r=round(5+age*(big?105:68)),c=mint?MINT:'#ffb46e';
    for(const s of [-1,1]){
      b(c,x-r,y+s*round(r*.52),5,1);b(c,x+r-4,y+s*round(r*.52),5,1);
      b(c,x+s*round(r*.52),y-r,1,4);b(c,x+s*round(r*.52),y+r-3,1,4);
    }
  }
  for(let i=0;i<(big?24:11);i++){
    const a=rng()*Math.PI*2,travel=(12+rng()*(big?46:23))*u;
    const px=round(x+Math.cos(a)*travel),py=round(y+Math.sin(a)*travel+30*u*u);
    const c=[CREAM,mint?MINT:GOLD,'#ef846b','#b8d6dc'][i%4];
    if(i%3===0)l(c,px,py,px-round(Math.cos(a)*3*(1-u)),py-round(Math.sin(a)*3*(1-u)));
    else b(c,px,py,Math.max(1,round((1-u)*3)),i%2?1:2);
  }
}
function speed(ctx,t,{amount=6,shift=0}={}){
  const {box:b}=brushes(ctx);
  for(let i=0;i<amount;i++){
    // Keep the central face/torso band free; these belong to the moving air.
    const y=[72,91,238,247,111,259,51,232][i%8];
    const x=round(mod(71+i*83-t*(164+i*7)+shift,570)-50);
    b(i%3?'#f6bea0':'#ffe5ad',x,y,13+i%4*7,1);
  }
}
function duct(ctx,x){
  const {box:b}=brushes(ctx),u=round(x);
  b(INK,u,210,20,16);b('#8d647b',u+1,211,18,14);b('#e1a393',u+1,211,18,1);
  b('#56364f',u+4,215,13,6);for(let n=0;n<4;n++)b('#c98b8c',u+5+n*3,216,1,4);
  b(INK,u-2,207,24,4);b('#b87b87',u-1,207,22,1);b('#efb39a',u,208,20,1);
}
function nearCable(ctx,t){
  const {box:b}=brushes(ctx),pole=round(567-t*285);
  if(pole<-20||pole>500)return;
  // A single fast near plane makes the opening read as a travelling shot.
  b('#392542',pole,1,6,269);b('#9a5d77',pole,2,1,267);
  b('#392542',pole-13,31,31,3);b('#e7a598',pole-12,31,29,1);
  for(const x of [-9,-3,8,14])b('#392542',pole+x,25,2,6);
}
function carrier(ctx,t){
  // The dinner remains visibly suspended from its own fleeing carrier.
  const x=365+t*43,y=68-t*7+Math.sin(t*5)*2,scale=1.35;
  bowl(ctx,round(x),round(y+39),t,{scale:.46});
  drone(ctx,x,y,t+.4,scale,{grab:true});
}

export function opening(ctx,time,cat=false){
  const t=Math.max(0,Math.min(3.75,time));
  const {box:b,line:l}=brushes(ctx),clock=8+t;
  const x=-36+216*ease(t,0,.68)+24*ease(t,.68,2.6)+270*ease(t,2.66,3.75);
  const jump=arc(t,1.42,2.62),ground=FLOOR-46*jump;
  const runningDistance=110*t+x+36;
  const gait=runningDistance/(79*1.08*1.5);
  ctx.save();ctx.imageSmoothingEnabled=false;
  background(ctx,t+9,{pan:90+t*142,mode:'run'});roofRun(ctx,clock);
  duct(ctx,412-110*t);
  roofShadow(ctx,x,clock,jump);
  if(jump<.14)dust(ctx,t,x,{clock});
  if(t>2.58&&t<2.86)debris(ctx,t-2.58,x-20,FLOOR-1);
  miso(ctx,round(x),round(ground),jump>.1?t*1.3:gait,{cat,scale:1.08,face:-1,
    pose:jump>.1?'jump':'run',expression:'determined',voice:.12+.22*bell(t,2.75,.1)});
  speed(ctx,t,{amount:t>.45?6:3});
  // Birds bank away from the oncoming runner, rather than hovering in place.
  for(let i=0;i<3;i++){
    const bx=round(336-t*44+i*13),by=round(78-t*8+(i%2)*6),wing=round(Math.sin(t*12+i)*2);
    l('#6d4670',bx-3,by+wing,bx,by+1);l('#6d4670',bx,by+1,bx+3,by+wing);
  }
  // The narrow foreground pole crosses and leaves the frame continuously.
  nearCable(ctx,t);
  if(t<.9){
    const tagX=round(20-105*ease(t,.55,.9));
    b('#302343',tagX,28,69,14);b(GOLD,tagX,28,2,14);
    ctx.font='10px Pixel';ctx.fillStyle=CREAM;ctx.fillText('TOKYO',tagX+8,39);
  }
  ctx.restore();
  // A fast push, a wider leap and an outgoing track; all crops stay integer.
  const push=ease(t,.48,.75)-ease(t,1.10,1.4);
  return {zoom:1.03+.19*push,cx:round(240+18*ease(t,2.65,3.75)),cy:161,
    shake:.45*bell(t,2.61,.07)};
}

function chaseClock(t){
  if(t<=2.15)return t;
  const u=Math.min(.7,t-2.15);
  // Integrate a linear deceleration, then hold the actual roof still for
  // the planted confrontation. The hero never slides over a moving roof.
  return 2.15+u-u*u/1.4;
}
function hostileShot(ctx,t){
  const {box:b,line:l,star}=brushes(ctx);
  // Fixed target is a patch of roof, well below the airborne protagonist.
  const from={x:343,y:137},target={x:146,y:FLOOR};
  if(t>.38&&t<.7){
    const pulse=Math.floor(t*24)%2;
    if(pulse){b('#f16975',target.x-6,FLOOR-1,4,1);b('#f16975',target.x+3,FLOOR-1,4,1);}
    if(t>.56){star('#ffb585',from.x,from.y,2);b('#fff1b6',from.x,from.y,1,1);}
  }
  if(t>=.72&&t<1.08){
    const u=clamp((t-.72)/.36),x=mix(from.x,target.x,u),y=mix(from.y,target.y,u);
    l('#793949',x+8,y-4,x,y,4);l('#ff765d',x+7,y-3,x,y,2);b('#fff1ad',x,y,2,2);
  }
  if(t>=1.08&&t<1.48)debris(ctx,t-1.08,target.x,FLOOR-1);
}
function energy(ctx,t,x,y,targetX,targetY){
  const {box:b,line:l,star}=brushes(ctx),charge=bell(t,1.17,.12);
  const collarX=round(x+21),collarY=round(y-65);
  if(charge>.05){star(MINT,collarX,collarY,round(7*charge));star(CREAM,collarX,collarY,round(3*charge));}
  if(t<1.18||t>=1.82)return;
  const u=clamp((t-1.18)/.64),px=round(mix(collarX,targetX,u)),py=round(mix(collarY,targetY,u));
  const tailX=round(px-14),tailY=round(py-3);
  l('#125473',tailX,tailY,px,py,5);l(MINT,tailX,tailY+1,px,py+1,3);
  l(CREAM,px-7,py,px,py,1);star(MINT,px+1,py,4);star(CREAM,px+1,py,2);
  if(u>.15)b('#ccffe2',px-19,py-2,3,1);
}
function braking(ctx,t,x){
  const {box:b,line:l}=brushes(ctx);
  if(t<2.35||t>2.97)return;
  const u=(t-2.35)/.62;
  for(let i=0;i<8;i++){
    const px=round(x-44-u*(16+i*3)-i*3),py=round(FLOOR-1-Math.sin(u*Math.PI)*(2+i%3));
    b(i%2?'#f8d09f':'#df9b91',px,py,Math.max(1,round((1-u)*4)),1);
  }
  if(t<2.68){l(GOLD,x+9,FLOOR-1,x+18,FLOOR-4);b(CREAM,x+20,FLOOR-5,2,1);}
}
function bossTarget(ctx,t,x){
  if(t<2.99)return;
  const {box:b,line:l}=brushes(ctx),u=ease(t,2.99,3.31),r=round(19-5*u);
  if(Math.floor(t*12)%3===0)return;
  const y=185;
  for(const s of [-1,1]){
    b('#ef697d',x+s*r-(s<0?0:4),y-r,5,1);b('#ef697d',x+s*r,y-r,1,4);
    b('#ef697d',x+s*r-(s<0?0:4),y+r,5,1);b('#ef697d',x+s*r,y+r-3,1,4);
  }
  if(t>3.35)l('#f8bb94',x-3,y,x+3,y);
}

export function chase(ctx,time,cat=false){
  const t=Math.max(0,Math.min(3.75,time)),q=chaseClock(t);
  const {box:b,line:l,star}=brushes(ctx);
  const jump=arc(t,.57,2.04),ground=FLOOR-68*jump;
  const x=186+20*ease(t,2.04,2.85);
  const gait=(110*q+x-186)/(79*1.14*1.5);
  const escortX=352-t*11,escortY=126+Math.sin(t*4)*3;
  const hitX=352-1.82*11,hitY=126+Math.sin(1.82*4)*3;
  const bossIn=ease(t,2.38,3.12),bossX=mix(573,318,bossIn),bossY=139+Math.sin(t*5)*2;
  ctx.save();ctx.imageSmoothingEnabled=false;
  background(ctx,t+18.75,{pan:38+q*73,mode:'run'});roofRun(ctx,q);
  carrier(ctx,t);
  // The intercepting Hind is more than 220 pixels wide, at the hero's eye
  // level. Its nose faces left; Miso faces right. Neither reverses in a cut.
  if(t>2.38)boss(ctx,bossX,bossY,t+18.75,t>3.08?'warning':'guard');
  hostileShot(ctx,t);
  roofShadow(ctx,x,q,jump);
  if(jump<.12&&t<2.36)dust(ctx,t,x,{clock:q});
  braking(ctx,t,x);
  if(t>=2.04&&t<2.25){
    const k=(t-2.04)/.21;
    b('#ffe0a4',x-27-k*19,FLOOR-2,round(6*(1-k))+1,1);
    b('#e6a091',x+9+k*14,FLOOR-2,round(5*(1-k))+1,1);
  }
  const pose=t>=2.85?'ready':jump>.1?'jump':'run';
  miso(ctx,round(x),round(ground),pose==='run'?gait:t*1.5,{cat,scale:1.14,face:-1,pose,
    expression:'determined',voice:.1+.48*bell(t,1.17,.1)+.63*bell(t,3.18,.1)});
  if(t<1.82)drone(ctx,escortX,escortY,t,2.05,{damaged:t>1.76,hit:t>1.78});
  energy(ctx,t,x,ground,escortX,escortY);
  if(t>=1.82)debris(ctx,t-1.82,hitX,hitY,{mint:true,big:true});
  if(t<2.26)speed(ctx,t,{amount:jump>.25?7:5});
  bossTarget(ctx,t,round(x+3));
  if(t>3.05){
    const u=ease(t,3.05,3.43),logoX=round(122+(1-u)*370),logoY=round(13-4*Math.sin(u*Math.PI));
    ctx.drawImage(logo(),logoX,logoY);
    if(t>3.37){
      star(CREAM,134,23,2);star(GOLD,349,47,2);
      b('#ffe2a2',logoX+8,61,Math.min(216,round((t-3.37)*650)),1);
    }
  }
  ctx.restore();
  const launchZoom=1.13*(1-ease(t,.28,.6));
  const pulseZoom=.1*bell(t,1.20,.21);
  return {zoom:1+launchZoom*.12+pulseZoom,cx:240,cy:155,
    shake:1.8*bell(t,1.84,.065)+.65*bell(t,2.07,.045)};
}
