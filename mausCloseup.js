// MAUS in the cockpit of his Hind. +Y is up, +Z faces the camera.
// All appendages have thickness: a camera move past the canopy reveals the
// headset rim, elbows, flight stick and the two separate levels of the dash.
const ink='#201932', slate='#384064', steel='#627895', edge='#a8cad2';
const mint='#7affe1', gold='#ffcd48', white='#fffce2', pearl='#e1fff3';
const coat='#b7a6d1', shadow='#8676ae', light='#f1e5ff', cream='#ffeacc';
const ear='#fc8994', pink='#ffd0bf', berry='#a43761', plum='#654982';
const sage='#a3bd73', fern='#638650', pine='#3b604d', deep='#284442';
const sin = Math.sin;
function ease(t, start, duration) {
  const k = Math.max(0,Math.min(1,(t-start)/duration));
  return k*k*(3-2*k);
}

function cabin(b,t) {
  // High-backed flight seat. Most of the canopy is open to the scene beyond.
  b(ink,0,-3,-8,20,23,6);
  b(slate,0,-3,-5.2,18,21,3);
  b(steel,0,7,-5,16,1,3);
  b(ink,0,13.2,-6,24,2,5);
  b(sage,0,14,-5,23,1,6);
  b(fern,0,13.45,-3,24,.8,2);
  b(mint,0,12.6,-3.2,11,.4,1);
  for(const s of [-1,1]) {
    // Armoured arch around the bubble, with chrome studs and a ghost of
    // blue glass on the side panels (the centre stays clear of the eyes).
    for(const [x,y,z,h] of [[12,12,-5,3],[15,10,-4,4],[17.5,7,-2,5],[19,3,0,6],[20,-4,2,9]]) {
      b(ink,s*x,y,z,4,h,4);
      b(pine,s*x,y,z+.3,3.7,h-.3,4.2);
      b(fern,s*x,y,z+1,2.9,h-.45,3.2);
      b(sage,s*(x-.95),y,z+2.6,.54,h-.6,.3);
      b(deep,s*(x+.42),y,z+2.65,.75,.8,.4);
      b(edge,s*(x+.42),y+.15,z+2.9,.5,.46,.14);
    }
    b('#286284',s*17.1,-2,-.6,2,13,2.2);
    b('#56bccc',s*16.55,1,.7,.65,6,.6);
    b('#7ee6db',s*17,-3,1,1.1,6,.5);
    b(pearl,s*16.58,2+sin(t*3+s),1.2,.54,2.8,.7);
    b(pearl,s*16.58,2+sin(t*3+s),1.24,1.6,.5,.7);
    b(steel,s*13,-9,-4,10,9,6);
    b(slate,s*13,-7,-3,9,7,5);
    // Olive cowling and exterior navigation lights.
    b(ink,s*20.4,-11.6,4,5,12,9);
    b(fern,s*20.75,-12,4.8,5,12,9);
    b(pine,s*21.5,-13,6,4,12,8);
    b(sage,s*20,-6.6,5,3.2,1.5,8);
    b(deep,s*20.5,-8.2,9.2,2.7,3,.9);
    b(mint,s*20.3,-8,9.68,1.35,2.2,.36);
    b(white,s*20.3,-7.6,9.93,.8,1,.18);
  }
  b(ink,0,-14,6,40,8,11);
  b(steel,0,-13.5,8,38,7.3,9);
  b(slate,0,-13.5,9,37.5,6.3,8);
  b(ink,0,-11.6,11.3,13,4,4.4);
  for(let i=-6;i<=6;i++) {
    const h=1.1+.68*sin(t*8+i);
    b(Math.abs(i)>4?gold:mint,i*.92,-11.8+h*.5,13.6,.55,h,.32);
  }
  for(const s of [-1,1]) for(let i=0;i<4;i++) {
    b(ink,s*(8+i*2.5),-11.3,12.9,2.45,1.65,.65);
    b((i+Math.floor(t*5))%4===0?gold:pine,s*(8+i*2.5),-11.2,13.25,1.75,.85,.32);
  }
}

function pilot(b,t,reach,laugh) {
  // The two ears are stepped concentric rings with a pink recessed centre.
  for (const s of [-1,1]) {
    const x=s*8.8,y=6.2+.35*sin(t*7+s)+.55*laugh;
    for (const [c,z,d,r] of [[shadow,-2,4.2,5.4],[light,-.1,1.4,5.15],[coat,.15,1.2,4.9],[berry,.49,.89,4.1],[ear,.8,.65,3.6]]) {
      b(c,x,y,z,r*1.16,r*2,d);
      b(c,x,y,z+.02,r*1.68,r*1.66,d);
      b(c,x,y,z+.04,r*2,r*1.13,d);
    }
    b(pink,x,y+2,1.25,3.4,.8,.37);
    b(pink,x-s*1.8,y+1.3,1.27,.9,.75,.4);
    b('#ec657e',x+s*.4,y-.4,1.23,2.7,1.1,.39);
    b('#ec657e',x+s*.9,y-1.1,1.27,1.5,.9,.44);
  }
  // Temples, crown and the captain's little two-point fringe.
  b(shadow,0,0,0,19.6,9,10);
  b(shadow,0,0,0,16,12,11);
  b(coat,0,.65,1.3,18.9,10.2,8.7);
  b(coat,0,.9,1.6,16,12.6,8.35);
  b(coat,0,1.2,1.1,13,13.6,8.9);
  b(light,-1,7.85,1.2,11,.6,8.9);
  b(coat,-3.2,8,3,4.7,1.4,5.7);
  b(coat,-2.3,8.8,3,2.4,1.2,5.75);
  b(coat,2.3,8.25,2.8,3.95,1.5,5.85);
  b(light,-3.3,9.15,3.4,1.1,.6,5.1);
  b(light,-4.7,8.5,5.92,1.4,.6,.34);
  b(light,1,8.9,5.76,1.4,.55,.35);
  b(light,-6,6.2,5.8,2.9,.65,.38);
  b(light,-7.5,5.5,5.7,1.7,.7,.47);
  b(light,-8.5,4.5,5.7,1,1.3,.46);
  // A cream muzzle sits forward of the cheeks.
  b('#ebafab',0,-5.3,1.8,15,3.6,9);
  b(cream,0,-4.8,3,16.2,3.5,7.5);
  b(white,0,-4.6,5.8,12.2,4.2,2.2);
  b(white,0,-2.45,5.7,6.7,1.15,2.5);
  for(const s of [-1,1]) {
    b(cream,s*6.6,-3.4,4.45,5.6,3.2,4.4);
    b(ear,s*6.45,-2.4,6.78,3.1,1.25,.45);
    b(pink,s*6.85,-2.15,7,1.1,.38,.25);
    b(ink,s*8.75,-3.3,6.7,3.9,.32,.62);
    b(ink,s*8.7,-4.31,6.7,2.9,.32,.66);
    b(ink,s*10.5,-4.71,6.7,1.2,.32,.63);
    // Flight headset with three luminous bars per earpiece.
    b(ink,s*9.9,.5,1.3,3.6,6.4,7.7);
    b(slate,s*10.5,.4,1.95,3.6,5.9,7.5);
    b(steel,s*10.5,3.25,2.1,3,1.7,5.9);
    b(edge,s*10,3.98,2.25,2.5,.51,5.55);
    b(ink,s*10.8,.61,2.89,2.15,5.6,6.45);
    for(const k of [-1,0,1]) {
      b(mint,s*10.8,.7+k*1.38,6.2,.98,.98,.43);
      b(steel,s*12.33,.55+k*1.25,1.95,.51,.64,3.35);
    }
  }
  b(ink,10.8,-3.55,5.82,.75,3.8,.8);b(ink,9,-5.45,6.55,4.3,.75,2.2);
  b(ink,6.4,-5.32,7.25,2.8,1.7,1.8);b(steel,6.4,-5.06,8,2,.64,.63);

  // A sneaky glance, determined squint and glittering eyes when he's won.
  const grin=t>2.04&&t<3.35, blink=(t>.39&&t<.49)||(t>1.54&&t<1.69);
  for (const s of [-1,1]) {
    const x=s*4.25+.65*reach, y=.82-.47*reach;
    for(let k=-1;k<2;k++) b(ink,s*(4.36+k*1.23),4.17+.44*k-.44*reach+.55*laugh,6,1.38,.86,.69);
    if (blink||grin) {
      b(ink,x,y+.62,6,grin?2.55:3.9,.9,.96);
      if(grin) for(const side of [-1,1]) {
        b(ink,x+1.4*side,y-.07,6.1,.98,1.05,1);
        b(ink,x+2*side,y-.72,6.08,.88,.86,.98);
      }
    } else {
      b(ink,x,y,6.06,3.08,4.4,1.05);
      b(ink,x,y,6.12,4,3.26,1.03);
      b(plum,x,y-1.3,6.6,2.62,1,.23);
      b(light,x+.62,y-1.41,6.73,1,.54,.19);
      if(t>1.67) {
        b(gold,x,y+.2,6.78,3.1,.95,.38);
        b(gold,x,y+.2,6.82,.94,3.2,.41);
        b(white,x,y+.2,6.99,1.24,1.23,.21);
      } else {
        b(pearl,x-.62,y+.83,6.7,1.42,1.4,.4);
        b(white,x+.82,y+.11,6.72,.62,.6,.45);
      }
    }
  }
  b(berry,0,-1.8,7.2,3.55,1.98,2.31);
  b(ear,0,-1.44,7.36,3.35,1.62,2.32);
  b(white,-.72,-1.15,8.5,1.1,.62,.24);
  const gape=grin ? .92+1.18*laugh : .3+.35*sin(t*11)**2;
  b(ink,0,-3.21,7,.53,1.25,.43);
  b(ink,0,-3.91-gape*.5,7.09,5.67,1.02+gape,.69);
  b(ink,0,-4.21-gape*.5,7.13,4.22,1+gape,.71);
  if(grin) b(ear,.23,-4-gape,7.49,2.58,.97,.29);
  for(const s of [-1,1]) {
    b(ink,s*3.26,-3.62,7.05,1.15,.78,.7);
    b(ink,s*3.91,-3.08,7.06,.68,.91,.69);
    b('#ffffff',s*.74,-4.34,7.6,1.28,1.91,.69);
  }
}

function controls(b,t,reach,impact) {
  // Little red pilot's jacket. Each sleeve follows its own control.
  b(berry,0,-10,0,13,8,10);
  b('#f24156',0,-9.49,3,12,7,6);
  b(gold,0,-8.17,6.2,2,3.5,.84);
  const stick=-12+.34*sin(t*4), button=13.6;
  b(ink,stick,-8,7,2.5,8,2.53);
  b(steel,stick,-4.45,7,3.13,1.96,2.71);
  b('#f24156',stick,-3.35,7,1.6,.66,1.72);
  b(slate,button,-10.32,8,6,3.55,5);
  b(ink,button,-8.66,8,5.4,1.53,4.74);
  b(gold,button,-8.19,8,5,.84,4.78);
  b(berry,button,-7.78-.46*impact,8,4.12,1.53,3.88);
  b(t<1.6?'#ff3340':mint,button,-7.23-.46*impact,8,3.89,1.36,3.94);
  b(white,button-.7,-6.67-.46*impact,9.94,1.41,.29,.3);
  const lift=ease(t,.64,.75)-ease(t,1.43,.17);
  for (const s of [-1,1]) {
    const x=s<0?stick:9.1+4.5*reach,y=s<0?-6.29+.28*sin(t*4):-7.33+2.34*reach+2.6*lift-.55*impact;
    b(berry,x*.7,-8,1,8,5,6);
    b('#f24156',x*.86,-7.64,3.3,5.82,4.93,6.4);
    b('#f24156',x,y-1.36,5.58,4.13,4.8,3.61);
    b(gold,x,y-.48,6.83,4.36,3.6,1.66);
    b('#e49295',x,y,8.06,4.32,3.06,2.82);
    b(pink,x,y+.3,8.47,4,2.72,2.57);
    b(ear,x-s*1.93,y+.11,9.3,1.6,1.8,2.14);
    for(let i=-1;i<=1;i++) {
      b(pink,x+i*1.31,y+.41-.24*i*i,9.61,1.18,2.48,1.25);
      b(white,x+i*1.31,y+1.3-.24*i*i,10.11,.89,.53,.39);
    }
  }
}

export function mausCloseup(box,t) {
  const reach=ease(t,.58,.72)-ease(t,1.78,.38);
  const impact=ease(t,1.53,.07)-ease(t,1.6,.22);
  const laugh=t>=2.04&&t<3.35?sin((t-2.04)*Math.PI*3)**2:0;
  cabin(box,t);
  controls(box,t,reach,impact);
  pilot((c,x,y,z,w,h,d)=>box(c,x+.74*reach+.25*sin(t*3),y+.25*sin(t*5)+.77*laugh-.5*impact,z+.5*reach,w,h,d),t,reach,laugh);
}
