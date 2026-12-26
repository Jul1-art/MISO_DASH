import {glow, layer, rect} from './art.js';
import {brushes} from './pixel.js';

// A single timeline for the last heart, a missed roof and a fall. Timings
// are in seconds of presentation, never added to the player's race time.
export const breakAt = .51;
export const duration = 1.12;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x*x*(3-2*x);
const out = x => 1 - (1-x)**3;
const mix = (a,b,t) => a+(b-a)*t;
const ink = '#1b173d';

// The zigzag seam belongs to the two pieces. When the heart opens, the
// newly exposed edges get a dark rim and a thin stripe of raspberry red.
const heart = [
  '..####...####..',
  '.#rrrr#.#rrrr#.',
  '#rwwrrr#rrrrrr#',
  '#rwrrrrrrrrrrr#',
  '#rrrrrrrrrrrrr#',
  '#rrrrrrrrrrrrd#',
  '.#rrrrrrrrrrd#.',
  '..#rrrrrrrrd#..',
  '...#rrrrrrd#...',
  '....#rrrrd#....',
  '.....#rrd#.....',
  '......#d#......',
  '.......#.......'
];
const seam = [7,7,8,8,7,6,7,8,9,8,7,7,7];
function enamel(side) {
  const c=layer(15,13);
  const colors={'#':ink,w:'#fff9cc',r:'#ff4962',d:'#b82150'};
  heart.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
      const ch=row[x],edge=x-seam[y];
      if(ch==='.' || (side<0 && edge>=0) || (side>0 && edge<0))continue;
      const border=side && edge===(side<0?-1:0);
      rect(c,border?ink:colors[ch],x,y,1,1);
    }
  });
  return c.canvas;
}
const whole=enamel(0),halves=[enamel(-1),enamel(1)];

function lostHeart(ctx,t,x,y,size){
  const appear=clamp((t-.2)/.18);
  if(!appear||t>1.01)return;
  const split=clamp((t-breakAt)/.5);
  const s=size*(.24+.76*out(appear)+.23*Math.sin(appear*Math.PI)+.13*clamp((t-.43)*13));
  ctx.save();ctx.translate(Math.round(x),Math.round(y+(1-appear)*20));
  ctx.globalAlpha=appear*(1-ease(clamp((split-.6)/.4)));
  if(t<breakAt){
    glow(ctx,0,0,18*s,'#ff4f788a');
    ctx.scale(s,s);ctx.drawImage(whole,-7,-6);
    if(t>.43){
      const end=Math.floor(13*(t-.43)/.08);
      for(let i=2;i<end;i++)rect(ctx,'#961d46',seam[i]-7,i-6,1,1);
    }
  }else{
    [-1,1].forEach((side,i)=>{
      ctx.save();ctx.translate(side*out(split)*size*23, size*split*(split*53-33));
      ctx.rotate(side*split*1.45);ctx.scale(s,s);
      ctx.drawImage(halves[i],-7,-6);ctx.restore();
    });
  }
  ctx.restore();
}

// Tiny outlined lozenges and four-point stars read on bright windows as
// well as on the night sky. No random draws during an animation or resize.
function sparks(ctx,x,y,progress,size,count){
  if(progress<=0||progress>=1)return;
  const {star,line}=brushes(ctx);
  ctx.save();ctx.globalAlpha=1-ease(clamp((progress-.55)/.45));
  for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count+.11,dx=Math.cos(a),dy=Math.sin(a);
    const r=(12+out(progress)*(22+(i*13)%21))*size;
    const u=x+dx*r,v=y+dy*r*.73+size*progress*(24*progress-15);
    const color=['#fffac8','#ffcf50','#81ffe1','#ff8d66'][i%4];
    if(i%3===0){
      const radius=Math.max(1,Math.round(size*(1.7+Math.sin(i+progress*8))));
      star(ink,u,v+1,radius+1);star(color,u,v,radius);rect(ctx,'#fffdec',u,v,1,1);
    }else{
      const length=size*(1-progress)*6;
      line(ink,u,v+1,u-dx*length,v-dy*length+1,2);
      line(color,u,v,u-dx*length,v-dy*length,2);
    }
  }
  ctx.restore();
}

// Work in canvas pixels so a hit in the scaled duel arena and a fall past
// the last roof share the same framing. Keep the real point of impact.
export function knockout(ctx,t,center,floor,animal,collar) {
  const {width:w,height:h}=ctx.canvas;
  const m=ctx.getTransform();
  const x0=center*m.a+m.e, y0=(floor-15)*m.d+m.f;
  const rise=clamp((t-.065)/.42), drop=clamp((t-.55)/.55);
  const hit=Math.sin(Math.PI*clamp(t/.15));
  const peak=Math.max(h*.33,Math.min(h*.47,y0-h*.23));
  const span=Math.min(w,h);
  const punch=Math.min(2.1,Math.max(1.62,h/225));
  const apexX=mix(x0,w*.5,.57);
  const x=mix(x0,apexX,ease(rise))+span*.1*drop;
  const y=mix(y0,peak,1-(1-rise)**2)+hit*4+(h+62-peak)*drop*drop;
  const k=mix(m.a,punch,ease(rise))*(1-.2*drop);
  ctx.save();ctx.resetTransform();
  // Shade the skyline, not the character. One local punch, no white flash.
  rect(ctx,'rgba(20,14,54,'+(.48*ease(clamp(t/.34)))+')',0,0,w,h);
  sparks(ctx,x0,y0,t/.4,m.a,12);
  glow(ctx,x,y,41*k,'#ffb66150');
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.rotate(-.37*Math.sin(rise*Math.PI)+.09*Math.sin(18*t)+.79*drop*drop);
  const stretch=.13*Math.sin(Math.PI*rise)-.26*hit+.12*drop;
  ctx.scale(k*(1-stretch*.7),k*(1+stretch));
  animal(ctx,0,15,t,'ko',1,{holstered:true,collar});
  ctx.restore();
  // Hold the heart in the air for a beat while Miso drops away.
  const heartY=peak-36*punch;
  lostHeart(ctx,t,apexX,heartY,punch);
  sparks(ctx,apexX,heartY,(t-breakAt)/.49,punch*.89,14);
  ctx.restore();
}
