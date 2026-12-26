import { brushes } from './pixel.js';
import { randomFrom, glow, wrap } from './art.js';

// A view across the Thames, from the Victoria Tower end of Parliament
// to the South Bank. Keep the clock and the Eye together for portrait play.
export function london(ctx,index) {
  const {box:b,oval:o,line:l,poly:p}=brushes(ctx);
  const rand=randomFrom(1834+index),r=n=>Math.floor(n*rand());
  const ink='#393257', slant='#57425d', lead='#446579',
    stone='#de9268', plum='#975967', bright='#ffd391', gold='#ffcf75',
    pale='#fff3d4', mint='#8cdfda', glass='#6f94b1', dusk='#78668a';
  const clock=292, clockY=79, wheel=384, hub=77, radius=40;

  // Behind the river: the City in three bands of haze. Leave a pocket
  // between the clock and wheel for a clear silhouette against the sky.
  for(let tier=0;tier<3;tier++) {
    for(let x=-2;x<560;){
      const w=5+r(9)+tier*4,y=96+tier*14-r(11)-Math.round(4*Math.cos(x/25));
      const wall=['#be95a1','#987b95','#645879'][tier];
      b(wall,x,y,w,142-y);b(wall,x+2,y-2,w/2,2);
      b('#fcd8a346',x+w*.7,y,w*.3,142-y);b('#fde9bd88',x,y,w);
      if(r(3)) b(wall,x+3,y-r(9),1,9);
      for(let i=x+1;i<x+w-1;i+=3)for(let j=y+2;j<141;j+=4)
        b(r(14)?'#4427495e':gold,i,j,1,2);
      x+=w;
    }
    if(tier===0){
      // Jagged glass blades of the Shard and the Gherkin's diagonal bands.
      p(dusk,472,31,456,110,487,110);p('#8fbac8',472,31,473,110,458,110);
      p('#f7bea0',475,42,474,106,485,106);
      for(let j=54;j<110;j+=3)b('#4b57886a',472-(j-31)*.18,j,(j-31)*.31);
      l('#ffe6bb',472,31,457,109);l('#afa9c3',475,42,486,110);
      o(lead,520,92,12,31);o(glass,523,91,8,28);
      for(let i=0;i<7;i++) {
        const y=68+i*5,dx=Math.round(11*Math.sqrt(1-((y-92)/31)**2));
        l('#a1c7ce',520-dx,y+3,520+dx,y+14);l('#4c5c7b',520-dx,y+12,520+dx,y+2);
      }
      // Dome, lantern and colonnade of St Paul's Cathedral.
      o(dusk,47,91,15,19);o('#b08a9b',51,91,11,18);
      b(dusk,44,68,7,8);b(dusk,46,62,2,9);b(dusk,44,64,6);
      for(let j=0;j<4;j++)b(bright,46+j,69,1,4);
      b(dusk,30,90,35,16);b(bright,30,90,35);b('#f4b594',30,93,35);
      for(let i=31;i<=63;i+=3)b('#d8a794',i,94,1,11);
    }
  }

  // Westminster's tracery: narrow stone ribs, alternating lancets and
  // pinnacles catch the setting sun. Deep recesses read at game scale.
  function ashlars(x,y,w,h){
    b(plum,x,y,w,h);b(stone,x+Math.ceil(w*.25),y,Math.floor(w*.75),h);
    b(bright,x+w-1,y,1,h);b(bright,x,y,w);b('#79475c',x,y+2,w);
  }
  function lancets(x,y,num,height){
    for(let i=0;i<num;i++){
      const u=x+4*i;
      b(slant,u,y,3,height);b(slant,u+1,y-1);b(bright,u+3,y-1,1,height+1);
      b(r(3)?'#995d60':gold,u+1,y+1,1,height-2);
      if(height>6)b(stone,u,y+4,3);
    }
  }
  function pinnacle(x,y,h){
    b(slant,x-1,y+4,3,h-4);b(bright,x+1,y+4,1,h-4);b(plum,x,y,1,5);
    b(stone,x-2,y+5,5);b(bright,x,y+2);
  }
  function turret(x,y,w){
    ashlars(x,y,w,140-y);
    for(let j=y+6;j<135;j+=15){
      lancets(x+3,j,Math.floor((w-5)/4),10);
      b(bright,x,j+11,w);b(plum,x,j+12,w);
    }
    for(let i=2;i<w-2;i+=4)b(stone,x+i,y-3,2,3);
    pinnacle(x,y-10,150-y);pinnacle(x+w-1,y-10,150-y);
    b(ink,x-2,y+1,w+4,2);b(bright,x-2,y+1,w+4);
  }
  p(lead,96,112,113,90,266,90,279,112);b('#806572',113,92,153,5);
  for(let x=115;x<264;x+=10){
    b(ink,x,88,3,14);b(bright,x,88,1,12);b('#cb7870',x-1,88,5);
  }
  p(ink,189,99,203,56,217,99);p(lead,203,56,204,99,217,99);
  l(bright,203,56,216,97);b(ink,203,48,1,11);b(gold,202,48,3);
  turret(192,83,22);
  for(let x=84;x<278;x+=24){
    ashlars(x,102,24,40);pinnacle(x,94,48);pinnacle(x+12,98,8);
    for(let j=0;j<3;j++){
      lancets(x+2,107+j*11,5,8);b(bright,x+1,116+j*11,22);
    }
  }
  turret(89,69,31);turret(134,93,17);turret(247,91,16);
  b(ink,104,47,1,23);b(gold,103,46,3,2);
  // Pennant cut to three folds rather than a national flag.
  p('#ad4252',104,50,97,52,90,50,84,51,83,57,91,56,98,58,104,56);
  b('#ff8b69',90,51,7);b('#ff8b69',100,51,4);

  // Elizabeth Tower: patinated roof, louvred belfry, gilded clock stage.
  ashlars(273,78,34,64);
  for(let i=274;i<306;i+=4){
    b(i<282?'#673d52':'#934c4e',i,83,2,54);b(bright,i+2,83,1,54);
    for(let j=90;j<136;j+=12)b(i%3?ink:gold,i,j,1,5);
  }
  for(const y of [80,98,119,136]){
    b(plum,272,y,36,3);b(bright,272,y,36);b(ink,271,y+3,38);
  }
  ctx.save();ctx.translate(0,clockY-68);
  b(ink,270,56,39,25);b(plum,271,56,9,23);b('#b57052',280,56,28,23);
  for(let i=272;i<307;i+=3)b(bright,i,57,1,21);
  o(ink,275,68,4,10);o('#b28481',275,68,3,8);
  o(ink,clock,68,12);o(gold,clock,68,11);o(ink,clock,68,10);o(pale,clock,68,9);
  for(let i=0;i<12;i++)b(ink,clock+8*Math.cos(i*Math.PI/6),68+8*Math.sin(i*Math.PI/6));
  b(ink,269,54,41,3);b(bright,269,54,41);b(bright,269,79,41);
  p(ink,270,54,278,41,301,41,308,54);p(lead,282,53,284,41,301,41,307,53);
  for(let i=0;i<5;i++)l('#80a69b',284+i*4,44,282+i*5,52);
  b(ink,278,36,23,8);b(stone,278,36,23);b(gold,277,43,25);
  for(let i=279;i<301;i+=4)b(stone,i,38,2,4);
  p(ink,276,36,289,18,303,36);p(lead,286,36,289,18,303,36);l(bright,289,18,303,36);
  b(ink,289,14,1,7);b(gold,288,15,3);
  for(const x of [271,307])pinnacle(x,43,13);
  ctx.restore();

  // Stone embankment with trees and a few lanterns in the foreground.
  for(const [lo,hi] of [[0,89],[310,560]]){
    for(let x=lo;x<hi;x+=5){
      const y=118+r(13);
      o('#3e465e',x,y,6,8);o('#565674',x+2,y-4,5,4);
      b(ink,x-4,y+3,9,139-y);b('#bb7772',x+2,y-8,3);
    }
  }
  b(ink,0,139,560,5);b(bright,0,139,560);b('#956170',0,141,560);
  for(let x=6;x<560;x+=17){
    b(ink,x,134,1,6);b(gold,x-1,134,3,2);b(bright,x-2,139,5);
  }

  // The Eye: a stationary A-frame and hub. Each capsule is translated
  // around the rim without rotating the cabin floor.
  const ring=(radius,style)=>{
    for(let i=0;i<320;i++)b(style,wheel+Math.sin(i*Math.PI/160)*radius,hub+Math.cos(i*Math.PI/160)*radius);
  };
  ring(radius+1,ink);ring(radius,pale);ring(radius-2,glass);
  for(const s of [-1,1]){
    l(ink,wheel-1,hub,wheel+s*16,122,3);
    l(bright,wheel+1,hub,wheel+1+s*16,122);
  }
  o(ink,wheel,hub,5,5);o(mint,wheel+1,hub,3,3);

  // Westminster Bridge: green cast-iron spandrels and granite piers.
  for(let x=312;x<560;x+=63){
    for(let i=0;i<63;i++){
      const y=128+Math.round(15*(1-Math.sqrt(1-((i-31)/32)**2)));
      b('#275469',x+i,123,1,y-120);b('#64a298',x+i,y);
      if(i%4===0)b(ink,x+i,124,1,y-125);
    }
    b(ink,x-4,123,9,25);b('#734962',x-2,127,6,19);b('#ce8878',x+3,124,2,21);
    b(ink,x-6,124,13,3);b(bright,x-6,124,13);
    b(ink,x,110,2,14);
    for(let i=-1;i<=1;i++){
      l(ink,x,115,x+3*i,112);b(ink,x+3*i-1,108+Math.abs(i)*2,3,4);
      b(pale,x+3*i,109+Math.abs(i)*2,1,2);
    }
  }
  b(ink,309,120,251,5);b('#669f93',310,121,250,2);b('#cccf9d',310,124,250);
  b('#426588',0,144,560,38);
  ctx.save();ctx.globalAlpha=.52;
  for(let y=145;y<182;y++)ctx.drawImage(ctx.canvas,0,143-Math.round((y-145)*1.5),560,1,r(7)-3,y,560,1);
  ctx.restore();
  for(let j=0;j<650;j++){
    b(j%3?'#3124404a':'#ffd69273',r(560),144+r(38),2+r(10));
    if(j<24)b('#ffcf7581',clock-7+r(15),144+r(38),2+r(7));
  }

  return (scene,t,night)=>{
    const {box,line,oval}=brushes(scene);
    // Time-lapse clock; both hands share the same mechanism.
    glow(scene,clock,clockY,15,'#ffd48155');
    for(const [angle,length] of [[-2.62+t*.015,5],[-.55+t*.18,7]]){
      line(ink,clock,clockY,clock+length*Math.cos(angle),clockY+length*Math.sin(angle));
      line(ink,275,clockY,275+length*.31*Math.cos(angle),clockY+length*.82*Math.sin(angle));
    }
    box(ink,clock-1,clockY-1,2,2);
    for(let i=0;i<32;i++){
      const angle=i*Math.PI/16+t*.058,dx=Math.cos(angle),dy=Math.sin(angle);
      const x=wheel+(radius+2)*dx,y=hub+(radius+2)*dy;
      if(y>116)continue;
      if(i%2===0)line(night>.5?'#99d8ff89':'#51457870',wheel+dx*4,hub+dy*4,x,y);
      oval(ink,x,y,2,1);box(i%4?night>.5?mint:bright:pale,x-1,y,3);
    }
    // Red double-decker coming from the south bank, passing behind lamps.
    const x=Math.round(599-wrap(198+t*14,399));
    if(x>283){
      scene.save();scene.beginPath();scene.rect(309,106,251,15);scene.clip();
      box(ink,x,108,25,11);box('#b62c42',x,109,24,9);box('#fb5038',x+1,108,23,2);
      box('#ff9170',x+2,107,21);box('#ff6643',x,113,24);
      for(let i=0;i<6;i++)for(const y of [110,114])box(night>.4?gold:ink,x+i*4,y,3,2);
      box(pale,x,117,2);box(ink,x+3,118,4,2);box(ink,x+18,118,4,2);
      for(let i=312;i<=560;i+=63)if(x<=i+4&&x+25>i-4){
        box(ink,i,111,2,9);box(gold,i,109,1,2);box(gold,i-3,111,1,2);box(gold,i+3,111,1,2);
      }
      scene.restore();
    }
    for(let i=0;i<38;i++){
      const y=144+i*7%37,phase=t*2+i;
      if(Math.cos(phase)>-.2)box(i%3?night>.55?'#77bce78b':'#f4ddd88b':gold,i*169%560+Math.sin(phase)*3,y,2+i%5);
    }
  };
}
