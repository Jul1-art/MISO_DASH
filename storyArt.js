import { voxelStage } from './voxel.js';
import { scenery } from './city.js';
import { miso, feast, guest, bot, banquet, lantern } from './festival.js';
import { mausCloseup } from './mausCloseup.js';
import { glow, randomFrom, wrap } from './art.js';
import { brushes } from './pixel.js';

export const cut=3.75;
const {cos,sin,min,max,PI}=Math;
function ease(x){const p=min(1,max(x,0));return p*p*(3-2*p);}

// The first and third shots share a set. Returning from the cockpit, we see
// the theft from the other side: two winches descend, latch and lift together.
function festival(world,t,raid,cat){
  const lift=raid?ease((t-1.48)/1.62):0;
  const fly=raid?ease((t-2.55)/1.43):0;
  const yaw=raid?-.28+.125*t:.43-.19*t;
  world.frame(1+fly*12,raid?15+lift*8:11,0,yaw,raid?.15:.29-t*.036,92,
    raid?54+4*lift:55-9*ease(t/cut),.435);
  banquet(world,t,raid);
  const alarm=raid&&t>.62;
  miso(world,-16,.33+lift*sin(PI*lift)*4,1,.43+lift*.41,t,cat,alarm?'oh':'yum');
  guest(world,16,1,t,true,alarm);guest(world,24,5,t,false,alarm);
  const x=fly*48,y=.4+18*lift+7*fly;
  feast(world.rig(x,y,4,-.08+lift*.42));
  const b=world.rig();
  if(raid){
    const down=1-ease(t/1.36);
    for(const s of [-1,1]){
      const bx=x+s*(9+12*down),bz=4-down*13;
      bot(world,bx,y+18+down*25,bz,t,.2*-s+.72*fly,.78);
      b('#44345e',bx,y+10+down*29,bz,.65,12-down*9,.65);
      b('#ffde4b',bx,y+4+down*33,bz,2,1.5,2);
    }
    if(t>.68&&t<2.22){
      const h=sin((t-.68)*5)*.6;
      b('#ffde45',-14,31+h,4,1.9,5,2);b('#fff4ae',-14,27+h,4,1.8,1.8,2);
    }
  }else for(let i=0;i<5;i++){
    const a=t*2+i*1.26,r=.6+.55*sin(5*t+i*3);
    const px=sin(a)*9,py=12+cos(i*7+t*4)*2,pz=5+cos(a)*6;
    b('#fff383',px,py,pz,2.6*r,.62,.68);b('#fffed2',px,py,pz,.62,3.3*r,.68);
  }
}

function chase(world,t,cat){
  const jump=sin(PI*ease((t-.58)/1.35))*8;
  const zoom=ease((t-2.24)/1.5);
  world.frame(0,15,0,-.25+.08*t,.14,100,49+zoom*32,.42+zoom*.14);
  const b=world.rig(),x=-18+sin(t*3)*2-18*zoom;
  const offset=wrap(t*67,12);
  for(let i=-12;i<=12;i++){
    const dx=i*12-offset;
    b('#413756',dx,-15,0,12,30,18);
    b('#827fa3',dx,-.52,0,11.75,1,19);
    b('#ec735a',dx,-2,9.4,12,1,1);
    b('#ffce65',dx,-7,9.3,7,5,.55);
    b('#563153',dx,-7,9.7,1,5,.5);
  }
  for(let i=0;i<4;i++){
    const dx=i*48-70-wrap(t*41,48);
    b('#62314b',dx,1,-26,1.5,46,1.5);lantern(b,dx,20,-22,.78);
  }
  miso(world,x,jump,0,1.02+.25*zoom,t,cat,'run');
  const hit=t-1.82;
  if(hit<0)bot(world,17,20+sin(t*3)*2,1,t,-.95);
  const shot= ease((t-1.18)/.64);
  if(shot>0&&hit<0){
    const dx=x+10+(17-x-10)*shot;
    for(let j=0;j<6;j++)b(j?'#ffb13d':'#fff5a2',dx-j*1.5,19+j*.17,2,2.1,3.4-j*.48,1.7);
  }else if(hit>=0&&hit<1.25){
    // Pop into stars and crumbs, never show an injured animal.
    for(let i=0;i<36;i++){
      const d=(10+i%5*4)*(1-Math.exp(-hit*6)),r=(1.25-hit)*(1+i%3)*.94;
      b(['#fffcd6','#ffd34a','#fb5867','#79ffe5'][i%4],17+sin(i*5)*d-hit*18,19+cos(i*5)*d-hit*hit*16,2+sin(i)*11,r,r,r);
    }
  }
  const far=51-t*6;
  bot(world,far,29+sin(t*4)*2,-19,t,1.03,.76);
  b('#413459',far,22+sin(t*4)*2,-19,.72,9,.72);
  feast(world.rig(far,13+sin(t*4)*2,-19,-.38,.68));
}

// A painted Tokyo skyline at infinity; all the foreground geometry is rendered
// with perspective and a depth buffer. Keep the action in a 1.42:1 safe zone.
export function stage(canvas){
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const {box,poly,star}=brushes(ctx);
  let world,sky,w,h;
  return function paint(seconds,cat){
    const ratio=canvas.clientWidth/canvas.clientHeight || 16/9;
    const width=Math.round(min(640,max(268,ratio*244))), height=Math.round(min(720,width/ratio));
    if(w!==width||h!==height){
      canvas.width=w=width;canvas.height=h=height;
      world=voxelStage(ctx);sky=scenery(w,h,126,0);
    }
    const shot=Math.min(4,Math.floor(seconds/cut)),t=seconds-cut*shot;
    const rand=randomFrom(57);
    sky(ctx,shot===4?120*t:t*(shot===0?38:-32),seconds*.22+8);
    if(shot===1||shot===3){
      const pink=shot===1;
      box(pink?'#4c225dd7':'#18a6abc9',0,0,w,h);
      const ox=w/2,oy=h*.42,radius=w+h;
      for(let i=0;i<43;i++){
        const a=i*.1461+t*(pink?-.13:.14),b=a+.024+rand()*.053;
        const r= min(w,h)*(.2+rand()*.1);
        poly(pink?'#e8598d5d':'#a0ffe465',ox+cos(a)*r,oy+sin(a)*r,ox+cos(a)*radius,oy+sin(a)*radius,ox+cos(b)*radius,oy+sin(b)*radius);
      }
      glow(ctx,ox,oy,min(w,h)*.73,pink?'#fd8359aa':'#fff594bd');
    }else if(shot!==4){
      for(let j=0;j<3;j++){
        const a=wrap(.13+j*.37+t*.43,1),cx=w*(.19+j*.31),cy=h*(j===1?.155:.19);
        const r=Math.sqrt(a)*min(w,h)*.2;
        for(let i=0;i<23;i++){
          const dx=sin(PI*2*i/23)*r,dy=cos(PI*2*i/23)*r;
          box(j%2?'#fff5c3':'#ffed8f',cx+dx,cy+dy+13*a*a,2*(1-a),2*(1-a));
          box('#ffab9b',cx+dx*.81,cy+dy*.81+13*a*a,1,1);
        }
      }
    }
    if(shot===0||shot===2)festival(world,t,shot===2,cat);
    if(shot===1){
      world.frame(0,-1,0,.34-.175*t,.105,59,37-3*ease(t),.438);
      mausCloseup(world.rig(),t);
    }
    if(shot===3){
      world.frame(0,16.3,3,-.48+.2*t,.04,55,37-6*ease(t*.9)+3*ease(t-2),.43);
      miso(world,0,0,0,.08+.35*ease(t-2),t,cat,'brave');
    }
    if(shot===4)chase(world,t,cat);
    world.print();
    // Sparkles and windblown petals cross the lens at different depths.
    for(let i=0;i<38;i++){
      const x=wrap(rand()*w-seconds*(12+rand()*14+(shot===4?108:0)),w),y=wrap(rand()*h+seconds*13+cos(t*3+i)*3,h);
      if(x>w*.28&&x<w*.72&&y>h*.22&&y<h*.58)continue;
      if(i%4===0)star('#fffbc3',x,y,Math.round(2+sin(5*t+i)));
      else box(i%3?'#ffcee8':'#ff90b9',x,y,1+2*Math.abs(sin(3*t+i)),1+i%2);
    }
  };
}
