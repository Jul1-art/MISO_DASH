import {brushes} from '../../pixel.js';
import {background,festival} from './sets.js';
import {miso,bunny,chick,bowl} from './cast.js';

// The 3.75-second feast is blocked as an action beat, on the native 480×270
// stage. No elapsed clock, mutable simulation, random state or held group pose.
const INK='#201937',CREAM='#fff4d8',MILK='#fffdeb';
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,u)=>a+(b-a)*u;
const smooth=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const progress=(t,a,b)=>clamp((t-a)/(b-a));
const hop=(t,a,b,height)=>t<=a||t>=b?0:Math.sin((t-a)/(b-a)*Math.PI)*height;
const round=Math.round;

function hero(t){
  const enter=smooth(t,0,.57),brake=hop(t,.48,.88,12);
  const x=-68+221*enter+brake-5*smooth(t,.87,1.13)+8*smooth(t,2.34,3.22);
  const first=hop(t,1.48,1.99,15),catching=hop(t,2.38,3.08,27);
  let pose='wave';
  if(t<.49)pose='run';
  else if(t<.88)pose='ready';
  else if(first||catching)pose='jump';
  else if(t>=2.21&&t<2.38)pose='ready';
  const reaction=hop(t,.58,.91,1);
  return {x,y:217-first-catching,pose,
    expression:reaction>.3?'surprise':'happy',
    voice:t<.5?.1:.2+.5*Math.max(0,Math.sin(t*15))};
}
function rabbit(t){
  const bounce=hop(t,.37,.72,9)+hop(t,1.75,2.42,28)
    +hop(t,2.68,3.08,12)+hop(t,3.23,3.72,15);
  return {x:344-9*smooth(t,1.76,2.3)+5*smooth(t,2.68,3.6),
    y:217-bounce,shock:t>1.42&&t<2.4?.7:0};
}
function bird(t){
  const bounce=hop(t,.71,1.04,8)+hop(t,1.76,2.28,19)
    +hop(t,2.42,2.81,10)+hop(t,2.96,3.34,13)+hop(t,3.42,3.77,8);
  return {x:283+7*smooth(t,1.65,2.18)-4*smooth(t,2.4,3.6),
    y:217-bounce,shock:t>1.42?.8:0};
}

function dust(ctx,t,start,duration,x,dir=1){
  const age=(t-start)/duration;if(age<=0||age>=1)return;
  const {box:b,oval:o}=brushes(ctx),fade=1-age;
  for(let i=0;i<6;i++){
    const drift=age*(12+i*7),r=round((3+i%3)*fade);
    if(!r)continue;
    const px=round(x+dir*drift-i*4),py=round(213-age*(6+i%2*4));
    o('#a45d72',px,py,r+1,Math.max(1,r-1));
    o(i%2?'#ffd4a0':'#eeaa8b',px,py-1,r,Math.max(1,r-1));
    b('#fff0b1',px-r,py-2,Math.max(1,r),1);
  }
}
function pop(ctx,t,at,x,y,color='#ffe081'){
  const age=(t-at)/.26;if(age<=0||age>=1)return;
  const {line:l,star}=brushes(ctx),r=3+round(age*11),size=round((1-age)*2);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    const px=round(x+Math.cos(a)*r),py=round(y+Math.sin(a)*r);
    if(size)star(i%2?CREAM:color,px,py,size);
    else l(color,px,py,px+round(Math.cos(a)*2),py+round(Math.sin(a)*2));
  }
}
function snack(ctx,x,y,phase,size=1){
  const {poly:p,box:b}=brushes(ctx),px=round(x),py=round(y);
  // Two alternating cut faces give the tiny biscuit a readable pixel tumble.
  if(Math.floor(phase*12)%2){
    p(INK,px-3,py-3,px+2,py-3,px+4,py,px+1,py+4,px-3,py+2);
    p('#be7135',px-2,py-2,px+1,py-2,px+3,py,px+1,py+2,px-2,py+1);
    b('#ffcf79',px-2,py-2,3,2);b('#e69443',px+1,py,2,1);
  }else{
    b(INK,px-3,py-2,6,5);b(INK,px-1,py-3,3,7);
    b('#b96732',px-2,py-1,4,3);b('#db9546',px,py-2,1,5);
    b('#ffe09a',px-2,py-1,3,1);
  }
  if(size>1)b('#fff0b1',px-1,py-1,2,1);
}
function flight(ctx,t,start,end,from,to,height,seed=0){
  if(t<start||t>=end)return;
  const u=progress(t,start,end),x=mix(from.x,to.x,u);
  const y=mix(from.y,to.y,u)-Math.sin(u*Math.PI)*height;
  const {box:b}=brushes(ctx);
  // Small detached pixels show direction without smearing the drawing.
  if(u>.08){
    const last=Math.max(0,u-.07),lx=mix(from.x,to.x,last);
    const ly=mix(from.y,to.y,last)-Math.sin(last*Math.PI)*height;
    b('#ffd18b',lx,ly,2,1);
  }
  snack(ctx,x,y,t*1.7+seed);
}
function shadow(ctx,x,y,r,lift=0){
  const {oval:o}=brushes(ctx),width=Math.max(8,round(r-lift*.19));
  o('#65334e',round(x),y,width,2);o('#8d4c61',round(x),y,width-4,1);
}

function bunnyEyes(ctx,t,state,target){
  const {oval:o,box:b}=brushes(ctx),animation=t*1.5;
  const blink=((Math.floor(animation*60)+47)%240+240)%240<6&&state.shock===0;
  if(blink)return;
  const frame=((Math.floor(animation*12)%48)+48)%48;
  const bob=round(Math.sin(frame/48*Math.PI*4)),lift=state.shock?2:0;
  const headY=state.y+bob-lift,lookX=round(Math.max(-2,Math.min(2,(target.x-state.x)/33)));
  const lookY=round(Math.max(-2,Math.min(2,(target.y-(headY-43))/23)));
  for(const ex of [-15,8]){
    const x=round(state.x+ex),y=round(headY-43);
    o(INK,x,y,4,state.shock?7:6);o('#6d526c',x+lookX,y+3+lookY,3,3);
    b(INK,x+lookX-1,y-1+lookY,2,5);
    b(MILK,x+lookX-2,y-4+lookY,3,3);b(MILK,x+lookX+1,y+2+lookY);
  }
}
function chickWings(ctx,t,state){
  const {poly:p,line:l}=brushes(ctx);
  const flap=round(Math.sin(t*32)*9),x=round(state.x),y=round(state.y);
  for(const side of [-1,1]){
    p(INK,x+side*13,y-26,x+side*24,y-26-flap,
      x+side*29,y-21-flap,x+side*22,y-13-flap,x+side*12,y-13);
    p('#ffad3a',x+side*15,y-24,x+side*23,y-23-flap,
      x+side*26,y-21-flap,x+side*21,y-16-flap,x+side*14,y-15);
    l('#ffe081',x+side*18,y-23-flap,x+side*23,y-22-flap,2);
  }
}

/** Animated feast beat. Pass shot-local t in seconds, 0…3.75. */
export function snacks(ctx,t,cat=false){
  t=Number.isFinite(t)?Math.max(0,Math.min(3.75,t)):0;
  background(ctx,t+3.75,{pan:7+smooth(t,0,3.75)*12,mode:'festival'});
  festival(ctx,t+3.75);
  const {box:b,line:l,poly:p,oval:o}=brushes(ctx);
  const h=hero(t),r=rabbit(t),c=bird(t);
  const plateX=232-111*(1-smooth(t,.1,.7))+hop(t,.66,.94,5);
  const plateY=217-hop(t,.59,.87,5)-hop(t,1.64,1.84,3);

  shadow(ctx,h.x,217,32,217-h.y);shadow(ctx,r.x,217,22,217-r.y);
  shadow(ctx,c.x,217,14,217-c.y);shadow(ctx,plateX,217,34);
  // Fast entrance, then a visible skid in front of the feast.
  if(t<.52){
    for(let i=0;i<4;i++){
      const x=h.x-45-i*12,y=175+i*9;
      l(i%2?'#ffd18b':'#fff4d8',x-13,y,x,y,1+i%2);
    }
  }
  dust(ctx,t,.09,.5,h.x-43,-1);dust(ctx,t,.48,.59,142,-1);
  dust(ctx,t,.66,.4,plateX+16,-1);

  // Friends anticipate the serve, follow the flying bites and leave the floor.
  bunny(ctx,r.x,r.y,t*1.5,{shock:r.shock,scale:1});
  const follow=t<1.56?{x:190,y:123}:t<2.25?
    {x:mix(235,331,progress(t,1.61,2.25)),y:155-hop(t,1.61,2.25,45)}:
    {x:h.x+8,y:h.y-52};
  bunnyEyes(ctx,t,r,follow);
  if(t>.45)chickWings(ctx,t,c);
  chick(ctx,c.x,c.y,t*2.3,{shock:c.shock,scale:1.05});
  miso(ctx,h.x,h.y,t*1.35,{cat,pose:h.pose,expression:h.expression,
    scale:1.16,face:-1,voice:h.voice});

  // The bowl is on the terrace: it skims to a stop and gives one small bounce.
  bowl(ctx,plateX,plateY,t,{scale:1.18});
  if(t>.92&&t<1.3){
    const toss=progress(t,.92,1.3);
    // A few pixels bridge the raised paw and the first biscuit of the throw.
    const x=h.x+44,y=round(h.y-69);
    l('#fff4d8',x+4,y-3,x+10+toss*4,y-8,2);
    l('#ffe081',x+2,y-9,x+4,y-15,1);
  }
  for(let i=0;i<9;i++){
    const at=1.01+i*.038,end=at+.55+i%3*.025;
    const source=hero(at);
    flight(ctx,t,at,end,{x:source.x+45,y:source.y-70},
      {x:232+(i%5-2)*6,y:193+i%2*3},35+i%3*9,i);
    if(i%3===0)pop(ctx,t,end,232+(i%5-2)*6,190,'#ffcf79');
  }

  // Two ricochets become a caught treat for each friend. Their landing
  // points follow the same pure pose functions as the actor drawing above.
  const rabbitCatch=rabbit(2.26),chickCatch=bird(2.16),heroCatch=hero(2.76);
  flight(ctx,t,1.64,2.26,{x:237,y:188},
    {x:rabbitCatch.x-5,y:rabbitCatch.y-27},57,3);
  flight(ctx,t,1.7,2.16,{x:234,y:186},
    {x:chickCatch.x-4,y:chickCatch.y-24},37,6);
  flight(ctx,t,2.25,2.76,{x:229,y:187},
    {x:heroCatch.x+8,y:heroCatch.y-54},38,8);
  pop(ctx,t,2.26,rabbitCatch.x-5,rabbitCatch.y-27,'#ff9fb7');
  pop(ctx,t,2.16,chickCatch.x-4,chickCatch.y-24,'#ffe081');
  pop(ctx,t,2.76,heroCatch.x+8,heroCatch.y-54,'#41e1bb');
  dust(ctx,t,1.99,.31,h.x-15,-1);dust(ctx,t,2.42,.3,r.x,1);
  dust(ctx,t,3.08,.3,h.x-10,-1);

  // A swallowed biscuit, happy crumbs and two final hops keep the last
  // second alive, ready for the cut into the next trailer event.
  if(t>2.26&&t<2.53){
    const u=progress(t,2.26,2.53);
    for(let i=0;i<3;i++)b('#ffd18b',r.x-9+i*5,r.y-25+u*(9+i*3),2,2);
  }
  if(t>2.76&&t<3.03){
    const u=progress(t,2.76,3.03);
    for(let i=0;i<3;i++)b('#ffcf79',h.x+7+i*4,h.y-52+u*(12+i*3),2,2);
  }
  if(t>3.04){
    const sparkle=hop(t,3.04,3.47,1);
    if(sparkle>.1){
      const x=round(r.x-22),y=round(r.y-101-sparkle*4);
      p('#c64463',x-4,y-3,x-1,y-3,x,y-1,x+1,y-3,x+4,y-3,x+5,y,x,y+5,x-5,y);
      b('#ffb9c6',x-3,y-2,2,2);
    }
  }
  return {zoom:1+smooth(t,.82,3.6)*.055,cx:239,cy:158,
    shake:hop(t,.55,.73,.65)};
}
