import { brushes } from './pixel.js';
import { randomFrom, wrap, glow, layer } from './art.js';

const ink='#332d56',steel='#4c4976',violet='#7c6890',sand='#d39981',
  apricot='#ffbc87',gold='#ffcf75',milk='#fff0be',aqua='#83e6ec',
  copper='#257881',jade='#42ac99',snow='#f0f8ff',ice='#a3bedf';

// The two last skylines. All masonry, metalwork, foliage and reflections are
// cached by the scene; the returned functions draw only the moving details.
export function finale(ctx,index){
  const {box:b,oval:o,line:l,poly:p}=brushes(ctx);
  const random=randomFrom(index*213),roll=n=>Math.floor(random()*n);
  function district(cold){
    for(let pass=0;pass<2;pass++){
      const tones=cold?['#a293bc','#8779a5','#695f8f']:['#bc8596','#9a7295','#765e87'];
      for(let x=-8;x<560;){
        const w=6+roll(9)+pass*8,y=108+pass*9-roll(17),side=Math.ceil(w*.29);
        b(tones[pass],x,y,w,72);b(tones[pass+1],x,y,side,72);
        if(roll(2))b(tones[pass+1],x+2,y-2,w/2,4);
        if(pass){
          p(steel,x-1,y+2,x+4,y-5,x+w-4,y-5,x+w+1,y+2);
          b('#694d70',x+4,y-8,2,5);b(cold?ice:apricot,x+4,y-5,w-7);
          for(let u=2;u<w-2;u+=4)for(let v=y+5;v<134;v+=5)
            b(roll(12)?'#2b225652':gold,x+u,v,2,3);
        }
        b(cold?ice:apricot,x,y+2,w);x+=w;
      }
    }
  }
  function berlin(){
    district(false);
    const sandstone='#dc9479',rose='#ac6684',dark='#5c4061',patina='#315763';
    // Flat roofs and hoists west of the Fernsehturm.
    for(const [x,y] of [[26,81],[84,75],[150,86],[183,79],[494,85],[518,80]]){
      b(steel,x,y,23,56);b(violet,x+8,y,15,55);b(apricot,x,y,23);
      for(let i=1;i<9;i++){
        b('#47386d',x+1,y+i*5,21,3);
        for(let j=0;j<5;j++)if(!roll(7))b(gold,x+2+j*4,y+1+i*5,3,1);
      }
    }
    for(const [x,y,s] of [[55,58,1],[137,72,-1],[478,67,1]]){
      b(violet,x,y,3,61);l(violet,x,y+2,x+37*s,y+7);l(violet,x,y,x-13*s,y+7);
      b(violet,x-14*s-(s<0?52:0),y+7,53,2);b(steel,x+10*s,y+9,1,10);
      b(apricot,x-1,y+5,5,3);b(gold,x,y);
    }
    // Silver observation sphere, wraparound glazing and antenna rings.
    const tx=239;
    p(steel,tx-6,132,tx-2,61,tx+3,61,tx+6,132);
    p('#e2b39f',tx,132,tx,61,tx+3,61,tx+6,132);
    l(milk,tx+2,68,tx+5,129);
    b(steel,tx-1,30,3,35);b(milk,tx,29,2,27);
    for(let i=32;i<56;i+=5)b('#db6457',tx-1,i,3,3);
    for(const y of [49,53,56])b(steel,tx-3,y,7);
    o(steel,tx,66,10);o('#9e97af',tx+1,65,9);o('#efc5b1',tx+3,64,6,7);
    o(milk,tx+5,62,3,3);b(steel,tx-10,66,21,3);b(milk,tx-9,65,19);
    for(let k=-8;k<=9;k+=3)b(aqua,tx+k,66,2);
    b('#ba858f',tx-4,75,9,3);b(steel,tx-6,78,13);
    // Berliner Dom: oxidised copper ribs and gilded lanterns.
    function dome(x,y,r){
      b(dark,x-r,y,r*2+1,40);b(sand,x,y,r,40);
      o(patina,x,y,r,r);o(copper,x+2,y,r-2,r);o(jade,x+r*.38,y,r*.43,r*.89);
      for(let i=-2;i<3;i++){
        let last=x+i;
        for(let j=1;j<=r;j++){
          const u=x+i*.41*Math.sqrt(r*r-(r-j)*(r-j));
          l(i<0?steel:'#91ccad',last,y-r+j-1,u,y-r+j);last=u;
        }
      }
      b(rose,x-r,y,r*2+1,27);b(sand,x-2,y,r+3,27);
      for(let j=-r+2;j<r-1;j+=5){b(dark,x+j,y+4,3,10);o(dark,x+j+1,y+4,1,2);b(gold,x+j+1,y+6,1,4)}
      b(milk,x-r-1,y,r*2+3);b(gold,x-r,y+15,r*2);
      b(patina,x-2,y-r-6,5,9);b(milk,x,y-r-4,1,4);o(copper,x,y-r-6,3,2);b(apricot,x,y-r-12,1,6);
    }
    dome(424,97,18);dome(401,111,8);dome(447,111,8);
    p(steel,397,125,424,110,450,125);l(milk,424,110,450,125);
    for(let x=0;x<560;x+=5){
      const y=132-roll(10),r=3+roll(6);
      b(patina,x,y,6,25);o(patina,x,y,r);o('#4e7777',x+1,y-2,r*.7,r*.8);b('#dcbb7e',x+2,y-r,r*.48,2);
    }
    // Five passages under six fluted Doric pillars. Pairs continue into
    // the shade so the gates visibly have depth at this tiny pixel scale.
    function col(x,y,h,w){
      b(dark,x-w-3,y,w*2+2,h); b(rose,x-w,y,w*2+1,h);b(sandstone,x-1,y,w+2,h);
      b(milk,x+w,y,1,h);b(apricot,x+1,y,1,h);
      b(rose,x-w-2,y,w*2+5,3);b(milk,x-w-2,y,w*2+5);
      b(dark,x-w-1,y+3,w*2+3);b(rose,x-w-1,y+h-3,w*2+3,3);b(apricot,x-w-1,y+h-3,w*2+3);
    }
    for(const x of [230,355]){
      p(dark,x,111,x+23,101,x+46,111);b(sand,x,111,47,5);b(apricot,x,111,47);
      for(let j=0;j<5;j++)col(x+4+j*10,115,22,2);
    }
    b(dark,261,82,99,17);b(rose,266,82,94,13);b(sandstone,277,82,83,13);
    for(const x of [270,285,300,321,336,351])col(x,97,41,3);
    for(const [y,w,h,c] of [[79,48,7,sandstone],[78,49,2,apricot],[85,51,3,rose],[84,52,2,milk],[89,48,6,sand],[95,50,2,apricot]])b(c,311-w,y,w*2+1,h);
    for(let x=265;x<359;x+=5){b(dark,x,89,2,5);b(apricot,x+2,89,1,5)}
    for(let x=270;x<358;x+=12)b(rose,x,81,7,2);
    b(rose,277,75,68,10);b(sandstone,280,76,64,7);b(milk,275,74,72,2);
    for(let i=0;i<19;i++)b(rose,283+i*3,78+roll(2),2,2+roll(3));
    // Quadriga. The four horses fan outward from the central chariot.
    b(patina,295,71,32,3);b(jade,296,71,28);
    for(const s of [-1,1]){
      p(patina,311,59,311+10*s,51,311+7*s,58,311,64);
      for(const i of [5,12]){
        const x=311+s*i;
        o(patina,x,65,3,4);l(patina,x-1,66,x-2,71);l(patina,x+1,65,x+2,70);
        b(patina,x-1,59,4,8);o(patina,x+2*s,60,2,1);b(jade,x+1,60,1,6);b(patina,x,57,1,3);
      }
    }
    b(copper,309,57,5,14);o(patina,311,55,2);b(patina,314,47,1,17);o(copper,314,49,2);b(milk,314,49);
    b(rose,258,136,106,4);b(apricot,256,136,110);
    // A yellow U-Bahn on an arched steel viaduct in the near distance.
    b('#403558',0,140,560,45);b('#795671',0,142,560,5);
    for(let x=0;x<560;x+=49){
      o('#7b6c8d',x+21,178,20,16);b('#997f9a',x+2,176,39,8);
      b('#353455',x+42,161,7,21);b('#e8a082',x+47,161,1,19);
    }
    b(ink,0,154,560,7);b(apricot,0,154,560);b('#be7173',0,158,560);
    const train=layer(195,15),{box}=brushes(train);
    for(let i=0;i<5;i++){
      const u=i*39;box(ink,u,1,39,13);box('#ffae23',u,1,37,12);box('#ffcf45',u,2,37,10);box(milk,u+2,1,33);
      for(let j=1;j<36;j+=6){box(ink,u+j,4,5,5);box('#8689a6',u+j+1,5,3,3);box(milk,u+j+1,5,3)}
      for(const j of [8,26]){box(ink,u+j,3,1,9);box(ink,u+j-5,13,7,2)}
    }
    return (c,t,n)=>{
      const x=Math.round(wrap(348+42*t,824))-212;
      c.drawImage(train.canvas,x,139);c.globalAlpha=.62+.38*n;
      glow(c,x+194,149,7,'#ffd784d8');c.globalAlpha=.6+.4*Math.cos(t*2);
      glow(c,tx,29,4,'#fc8459da');c.globalAlpha=1;
    };
  }
  function moscow(){
    const brick='#ab3850',fire='#dd564e',shadow='#702f55',green='#2b526b';
    district(true);
    // Glass towers to the west, wrapped in blue haze.
    for(const [x,y,w] of [[24,81,15],[52,69,17],[71,82,11],[92,59,14],[107,70,18],[136,86,14],[491,84,15],[520,74,19]]){
      b(steel,x,y,w,70);b('#707ead',x+4,y,w-4,59);b(ice,x,y,w);
      for(let i=1;i<w;i+=4)b('#94a2bf',x+i,y+1,1,55);
      p('#eacdea6e',x,y+17,x+w,y+3,x+w,y+17,x,y+29);
    }
    // The Kremlin's snow-capped ramparts with forked merlons.
    b(shadow,0,115,560,28);b(brick,0,115,560,21);b(fire,0,115,560,5);
    for(let x=-3;x<560;x+=7){
      b(brick,x,109,5,10);b(shadow,x,109,1,9);b(snow,x,109,2,2);b(snow,x+3,109,2,2);b(ice,x,111,5);
      b(ice,x+5,114,2);b(shadow,x+2,121,3,11);b(fire,x+6,119,1,13);
    }
    for(let i=0;i<490;i++)b('#ffd1ac54',roll(560),117+roll(20),1+roll(3));
    function spire(x,y,w,clock=false){
      b(shadow,x-w,y+20,w*2+1,119-y);b(brick,x-w*.6,y+21,w*1.6,112-y);b(fire,x+3,y+21,w-3,112-y);
      p(green,x-w+2,y+22,x,y-7,x+w-2,y+22);p(copper,x,y-6,x+w-2,y+22,x,y+22);
      l(ice,x-w+2,y+22,x,y-7);l(snow,x,y-7,x+w-2,y+22);b(gold,x,y-10,1,6);o(gold,x,y-9,1);
      for(const j of [0,7,14])b(milk,x-j*.25,y+j,j*.5+1);
      for(let i=-w+3;i<=w-3;i+=4){b(ink,x+i-1,y+24,3,7);b(gold,x+i,y+25,1,5)}
      for(const d of [21,31,51]){b(shadow,x-w-2,y+d,w*2+5,3);b(snow,x-w-2,y+d,w*2+5)}
      for(const s of [-1,1]){
        const u=x+s*(w-1);b(ice,u,y+28,1,23);p(milk,u-3,y+32,u,y+20,u+3,y+32);
      }
      if(clock){
        o(gold,x,y+42,8);o(ink,x,y+42,7);
        for(let j=0;j<12;j++)b(milk,x+6*Math.cos(j*.524),y+42+6*Math.sin(j*.524));
        l(gold,x,y+42,x-3,y+40);
      }
      for(let u=x-w+3;u<x+w-2;u+=4)b(shadow,u,y+56,2,8);
    }
    spire(210,49,13,true);spire(167,70,8);spire(39,65,10);spire(462,63,9);spire(542,71,7);
    // Saint Basil's. Each onion profile uses a twisted longitude wrapped
    // around an expanding bulb, or alternating scales on the ribbed domes.
    const patterns=[
      [green,jade,milk], [shadow,'#ef4942',snow], ['#224a7a',aqua,milk],
      [brick,'#ff744e',gold], ['#8f4e45',gold,milk]
    ];
    function bulb(x,y,r,pattern){
      const [shade,tone,shine]=patterns[pattern];
      b(gold,x,y-r*2.7,1,r+2);b(milk,x-2,y-r*2.5,5);
      for(let i=0;i<r*2;i++){
        const t=i/(r*2),w=Math.max(1,Math.round(r*(t<.58?Math.sin(t*2.71)**1.65:Math.sqrt(1-(t-.58)**2*4.65))));
        const row=y-r*2+i;
        for(let j=-w;j<=w;j++){
          const a=Math.asin(j/(w+.01)),stripe=Math.floor(2.6*a+5*t);
          const scaleRow=(i+Math.round(Math.sin(a*5)*1.3))%5;
          const bright=pattern===1 ? scaleRow===0 || scaleRow===1 : pattern===4 ? j>0&&j<w*.55 : stripe%2;
          b(j===-w||j<-w*.55&&!bright?shade:bright?shine:tone,x+j,row);
        }
        b('#ffffff8c',x+w*.6,row,1);
      }
      b(snow,x-r*.65,y,r*1.3+1,2);b(shadow,x-r*.7,y+2,r*1.4+1);
    }
    function chapel(x,y,r,pattern){
      const w=r-1;
      b(shadow,x-w,y,w*2+1,137-y);b(brick,x-w+3,y,w*2-3,137-y);b(fire,x,y,w,137-y);
      for(let i=-w+1;i<=w;i+=5){
        b(ice,x+i,y+3,1,13);b(shadow,x+i+1,y+5,3,10);b(gold,x+i+2,y+6,1,6);
      }
      b(ice,x-w-1,y+15,w*2+3,2);
      for(let j=-1;j<2;j++){
        const u=x+j*(w*.73),v=y+22+Math.abs(j)*3;
        o(ice,u,v,4,4);o(brick,u,v+1,3,3);o(milk,u,v+1,1);
      }
      bulb(x,y,r,pattern);
    }
    // The tall central tent and its much smaller gilded cupola.
    p(shadow,289,110,309,48,329,110);p(fire,309,48,329,110,310,110);
    for(let y=49;y<109;y+=5){
      const w=(y-49)*.32;
      b(brick,309-w*.5,y,w,5);for(let j=-w;j<=w;j+=4)b(j>0?milk:ice,309+j,y,2,2);
      b(gold,309-w,y,w*2+1);
    }
    for(const i of [-1,-.35,.35,1])l(snow,309,48,309+18*i,104);
    bulb(309,48,6,4);
    for(const args of [[265,92,9,3],[352,85,10,0],[287,76,10,1],[331,71,11,2],
      [249,111,9,2],[370,105,9,1],[279,99,13,0],[343,100,13,3],[310,101,14,1]])chapel(...args);
    // Arcade, tiled roofs, buttresses and snowy stairways.
    b(shadow,237,124,146,14);b(fire,237,127,146,11);b(snow,235,123,151,3);
    for(let x=243;x<384;x+=12){
      o(ice,x,133,5,5);o(shadow,x,133,4,4);b(shadow,x-4,133,9,6);b(gold,x-1,132,3,5);
    }
    for(let x=0;x<560;x+=5){
      if(x>240&&x<381)continue;
      const y=139-roll(6),r=3+roll(4);o(steel,x,y,r,r);o(ice,x,y-2,r-1,r-2);b(snow,x-2,y-r,4);
    }
    b(steel,0,139,560,6);b(snow,0,139,560,2);b(ink,0,144,560,2);
    // Break the reflected bank into wind-disturbed ribbons on the Moskva.
    b('#4e6090',0,146,560,36);ctx.save();
    for(let i=0;i<36;i++){
      ctx.globalAlpha=.66-.011*i;
      ctx.drawImage(ctx.canvas,0,145-2*i,560,1,roll(2+i*.22)-i*.12,146+i,560,1);
    }
    ctx.restore();
    for(let i=0;i<310;i++)b(i%2?'#332d5679':'#b9d5e26a',roll(560),146+roll(36),2+roll(12));
    return (c,t,n)=>{
      const {line,box}=brushes(c);
      line(milk,210,91,210+5*Math.sin(t*.18),91-5*Math.cos(t*.18));
      for(let j=0;j<46;j++){
        const phase=t*1.5+j*3.51;
        c.globalAlpha=.76*(.5+.5*Math.cos(phase));
        box(j%4===0?gold:n>.4?aqua:snow,(j*139)%560+Math.sin(phase)*3,148+j*7%23,1+j%7);
      }
      for(const x of [69,145,196,231,388,425,492]){
        c.globalAlpha=.52+n*.46;
        box(ink,x,128,1,13);box(gold,x-1,127,3,4);box(milk,x,128,1,2);
        if(n>.2)glow(c,x,128,8,'#ffb44c83');
      }
      c.globalAlpha=1;
    };
  }
  return index===18?berlin():moscow();
}
