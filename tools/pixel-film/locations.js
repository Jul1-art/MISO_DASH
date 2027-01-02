import { brushes } from '../../pixel.js';
import { layer, randomFrom } from '../../art.js';

/**
 * Three separate, opaque 480 × 270 pixel locations, floor at y=226.
 * street(ctx,t,{pan=0}={}): a sunset shopping lane, framed by timber shops.
 * lowerplaza(ctx,t,{pan=0}={}): a secluded lantern garden for the dinner.
 * skyline(ctx,t,{pan=0,night=0,ground=true}={}): Tokyo Tower panorama.
 * Set ground:false before roofRun, so its open gap reveals the city below.
 *
 * Paint actors after the complete location. Street shops pass behind them
 * during the running track; the plaza and roof keep their centre open.
 * Pan is a travel distance: street shops and paving scroll one pixel per
 * pixel of pan, while its distant ward advances at 12% of that speed. Each location is
 * cached independently; all small movement is an explicit function of t.
 */
const W=480,H=270,FLOOR=226;
const INK='#34243b',DARK='#442743',PURPLE='#66416f',MAUVE='#b2809f';
const PEACH='#ffc39b',CREAM='#ffe6ae',GOLD='#ffd18c',CORAL='#e98e8e';
const round=Math.round,mod=(v,n)=>((v%n)+n)%n;
const cache={};

function plate(draw,width=W){const c=layer(width,H);c.imageSmoothingEnabled=false;draw(c);return c.canvas;}
function blend(a,b,k){
  const parts=[1,3,5].map(i=>{const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);return round(x+(y-x)*k);});
  return 'rgb('+parts.join(',')+')';
}
function skyBands(ctx,stops){
  const {box:b}=brushes(ctx);
  for(let y=0;y<H;y++){
    let i=0;while(i<stops.length-2&&y>stops[i+1][0])i++;
    const k=Math.min(1,Math.max(0,(y-stops[i][0])/(stops[i+1][0]-stops[i][0])));
    b(blend(stops[i][1],stops[i+1][1],round(k*12)/12),0,y,W,1);
  }
}
function move(ctx,img,distance,margin=12){
  // Slow parallax stays continuous and bounded in these composed locations.
  // Extend the edge pixel rather than wrapping one shop across the other.
  const dx=round(Math.tanh(distance/(margin*3))*margin);
  ctx.drawImage(img,-dx,0);
  if(dx>0)ctx.drawImage(img,W-1,0,1,H,W-dx,0,dx,H);
  if(dx<0)ctx.drawImage(img,0,0,1,H,0,0,-dx,H);
}
function repeat(ctx,img,distance){
  const first=-round(mod(distance,img.width));
  for(let x=first;x<W;x+=img.width)ctx.drawImage(img,x,0);
}
function stepCloud(ctx,x,y,w,h,palette){
  const {box:b}=brushes(ctx);
  const levels=[.08,.28,.52,.76,1,.84,.6,.4,.2];
  const step=w/levels.length;
  for(let n=0;n<levels.length;n++){
    const rise=round(h*levels[n]/2)*2,u=round(x+n*step),wide=round(step+1);
    b(palette[0],u,y-rise,wide,rise);
    if(rise>3)b(palette[1],u,y-rise+2,wide,rise-2);
    if(rise>7)b(palette[2],u,y-rise+6,wide,rise-6);
  }
  b(palette[1],x+round(w*.12),y+2,round(w*.76),1);
  b(palette[0],x+round(w*.30),y+5,round(w*.44),1);
}
function sag(ctx,x1,y1,x2,y2,depth,color){
  const {box:b}=brushes(ctx),span=round(x2-x1);
  for(let i=0;i<=span;i++){const u=i/span;b(color,x1+i,y1+(y2-y1)*u+4*depth*u*(1-u),1,1);}
}
function simpleWindows(ctx,x,y,cols,rows,{warm=false,shade='#74516d',step=10}={}){
  const {box:b}=brushes(ctx);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const lit=warm&&(col+row*3)%5===0;
    b(lit?'#ffd596':shade,x+col*step,y+row*(step+2),3,5);
    if(lit)b('#ffe9b3',x+col*step,y+row*(step+2),3,1);
  }
}
function roofRidge(ctx,x,y,w,{tile='#69445f',edge='#d38a8b',dark=INK}={}){
  const {box:b}=brushes(ctx);
  b(dark,x,y,w,3);b(edge,x+2,y,w-4,1);b(tile,x+3,y+1,w-6,1);
  b(dark,x-3,y-3,6,4);b(dark,x+w-3,y-3,6,4);
  b(edge,x-2,y-2,5,1);b(edge,x+w-3,y-2,5,1);
}
function boardSign(ctx,x,y,w,h,c,ink='#573246'){
  const {box:b,line:l}=brushes(ctx);
  b(INK,x-1,y-1,w+2,h+2);b(c,x,y,w,h);b(CREAM,x+1,y,w-2,1);
  const mid=round(x+w/2);
  // Small brushlike sign marks, assembled as pixel strokes.
  for(let n=0;n<Math.floor((h-5)/12);n++){
    const v=y+5+n*12;
    b(ink,mid-4,v,8,1);b(ink,mid,v-2,1,8);b(ink,mid-3,v+3,6,1);
    l(ink,mid-2,v+4,mid-4,v+7);l(ink,mid+1,v+4,mid+4,v+7);
  }
}
function lantern(ctx,x,y,t,index=0,scale=1){
  const {box:b}=brushes(ctx),sway=round(Math.sin(t*1.25+index*.9));
  const u=x+sway,w=round(9*scale),h=round(13*scale),half=round(w/2);
  b('#3f2841',x,y,1,4);b('#3f2841',u-half+1,y+3,w-2,1);
  b('#682d49',u-half,y+4,w,h-1);b(index%3===1?'#ffe393':'#f57d69',u-half+1,y+4,w-2,h-2);
  b('#fff0ab',u-half+2,y+5,2,h-4);b('#b54761',u+half-2,y+6,1,h-5);
  b('#d75d63',u-half+1,y+8,w-2,1);b('#dc6860',u-half+1,y+12,w-2,1);
  b('#3f2841',u-half+1,y+h+2,w-2,1);b('#ce7b6d',u,y+h+3,1,3);
}
function leafMass(ctx,x,y,w,h,palette,seed=4){
  const {box:b}=brushes(ctx),rng=randomFrom(seed);
  // Each wide crown has a scalloped contour, with a flat, coloured shadow.
  // The variation is in its outline, not in a carpet of little leaf pixels.
  const offset=rng()*3;
  for(let n=0;n<w;n+=2){
    const u=n/w,envelope=Math.sin(Math.PI*u)**.3;
    const crown=(.67+.14*Math.sin(u*22+offset)+.08*Math.cos(u*49))*envelope;
    const rise=Math.max(3,round(h*crown/2)*2);
    b(palette[0],x+n,y-rise,2,rise);
    b(palette[1],x+n,y-rise+3,2,Math.max(1,rise*.47));
    if(Math.sin(u*21+offset)>.55)b(palette[2],x+n,y-rise+3,2,2);
  }
}
function petals(ctx,t,{seed=16,count=9,top=34,bottom=234,wind=10}={}){
  const {box:b}=brushes(ctx),rng=randomFrom(seed);
  for(let n=0;n<count;n++){
    const x=mod(rng()*510-t*(wind+rng()*5)+Math.sin(t+n)*3,510)-15;
    const y=top+mod(rng()*(bottom-top)+t*(3+rng()*3),bottom-top);
    b(n%3===0?'#ffddbd':'#f4b1b4',x,y,n%4===0?2:1,1);
  }
}
function pavement(ctx,{base='#8b6378',top='#ffd0a0',shadow='#745066',quiet=false,width=W}={}){
  const {box:b,line:l}=brushes(ctx);
  b(top,0,FLOOR,width,2);b(base,0,FLOOR+2,width,H-FLOOR-2);
  // Three broad bands and a near curb give the shallow ground plane depth.
  b(blend(base,top,.15),0,228,width,5);
  b(blend(base,shadow,.08),0,246,width,11);
  b(blend(base,shadow,.23),0,258,width,8);
  b(shadow,0,266,width,4);b(blend(base,top,.2),0,265,width,1);
  for(let row=0;row<3;row++){
    const y=233+row*12;
    b(shadow,0,y,width,1);
    for(let x=-30+(row%2)*32;x<width;x+=64){
      b(shadow,x,y,1,12);
      if(!quiet){
        b(blend(base,top,.13),x+2,y+1,19,1);
        if((round((x+30)/64)+row)%3===1)b(blend(base,top,.07),x+3,y+3,46,5);
      }
    }
  }
  if(quiet){
    l('#d6a08d',45,229,25,265);l('#b48386',431,229,449,266);
    b('#e2a58d',184,245,23,1);b('#bd8585',334,258,17,1);
  }else{
    // A recessed drain and a repaired slab repeat once per three paving bays.
    b(blend(base,shadow,.35),107,251,31,9);b(shadow,107,251,31,1);
    for(let x=110;x<136;x+=5)b(shadow,x,253,2,5);
    b(blend(base,top,.12),43,247,34,7);b(blend(base,shadow,.26),43,254,34,1);
    b(blend(base,top,.2),44,247,32,1);
  }
}

function streetSky(ctx){
  skyBands(ctx,[[0,'#7061a0'],[73,'#c285aa'],[153,'#ffba96'],[226,'#ffe0aa'],[270,'#ffc394']]);
  stepCloud(ctx,174,64,96,14,['#ffe6b4','#f7bdab','#d99eac']);
  stepCloud(ctx,277,105,84,10,['#ffdfae','#f9b5a1','#e79ba1']);
  stepCloud(ctx,70,108,58,8,['#ffddad','#efb3a8','#d79ba7']);
}
function streetFar(ctx){
  const {box:b,line:l}=brushes(ctx);
  // The lane opens onto a warm ward: pale, quiet facades and empty air above.
  for(const [x,y,w,h,c]of [[99,141,34,85,'#d7959f'],[134,153,33,73,'#df9b9e'],[169,130,30,96,'#d697a5'],[201,147,36,79,'#e4aaab'],[239,135,29,91,'#d49aa6'],[270,151,34,75,'#df9da3'],[306,139,31,87,'#ca8fa3'],[339,158,35,68,'#d3949c']]){
    b(c,x,y,w,h);b('#f1b4a9',x+1,y,w-1,1);b('#b77e98',x,y,4,h);
    simpleWindows(ctx,x+9,y+10,Math.floor((w-8)/10),3,{shade:'#b47e97',step:10});
    b('#cc8b9b',x+5,y-4,w-10,4);
  }
  // Tiny vanishing-point awnings and receding street edges.
  b('#b97e94',157,190,168,22);b('#f4b99f',164,191,154,2);
  for(let x=166;x<318;x+=22){b('#c48793',x,196,18,12);b('#f7c7a6',x+3,198,5,8);}
  l('#daa397',124,226,191,205);l('#f6d0a8',125,226,191,206);
  l('#d79c95',363,226,293,205);l('#f4c8a2',362,226,293,206);
  b('#d8a399',192,207,101,19);
}
function streetMid(ctx){
  const {box:b,line:l}=brushes(ctx);
  // Left plaster-and-cedar shop: broad paper windows and a fabric awning.
  b('#50304c',-6,82,101,144);b('#dda17f',0,88,86,62);b('#ffd5a1',0,88,84,2);
  b('#9a5d6b',77,89,9,61);b('#60334f',0,149,95,77);
  roofRidge(ctx,-4,83,105,{tile:'#59334f',edge:'#edac8a'});
  b('#34243b',6,99,64,39);b('#ffc988',8,101,60,35);
  for(let x=8;x<69;x+=12){b('#794659',x,101,2,35);b('#e5a073',x+2,102,1,33);}
  b('#794659',8,118,60,2);b('#fff0af',11,104,8,12);b('#fff0af',47,122,8,12);
  b('#34243b',-3,153,101,5);b('#e96d67',0,151,95,5);b('#ffbc88',0,151,95,1);
  for(let x=0;x<95;x+=16){b('#be5360',x,157,14,14);b('#f88e75',x,157,14,2);b('#79344f',x+13,159,1,12);}
  b('#34243b',4,174,72,52);b('#543046',7,177,62,49);
  b('#ffd58f',10,178,26,34);b('#d4936c',39,178,26,34);
  for(let x=10;x<66;x+=9)b('#815064',x,178,1,34);
  b('#70445a',10,194,55,1);b('#fff3b3',12,180,5,11);
  b('#945364',5,216,70,10);b('#eba57f',6,216,69,1);
  boardSign(ctx,75,173,15,37,'#ffc985');
  // Right shop is cooler, taller, with a red vertical sign and teal noren.
  b('#432942',386,58,94,168);b('#985c7b',390,63,90,89);b('#cb8893',390,63,90,2);
  roofRidge(ctx,382,59,104,{tile:'#5d3c5e',edge:'#e9988d'});
  for(const x of [399,437]){
    b('#432942',x,79,28,50);b('#e5ac85',x+2,81,24,46);
    for(let u=x+3;u<x+26;u+=8)b('#80546b',u,82,1,44);
    b('#80546b',x+2,104,24,1);
  }
  b('#34243b',386,142,94,7);b('#efa786',387,142,93,1);
  b('#177b83',388,150,92,21);b('#4fb8a6',388,150,92,2);
  for(let x=390;x<480;x+=18){b('#214958',x+15,152,2,19);b('#ffe5a3',x+5,157,5,1);b('#ffe5a3',x+7,155,1,8);}
  b('#34243b',390,174,90,52);b('#593249',397,177,83,49);
  b('#bf7e6c',404,177,23,38);b('#ffcf8b',406,179,19,34);b('#da956d',408,180,2,33);
  for(let x=434;x<480;x+=15){b('#ad6c67',x,177,12,35);b('#ffcf8b',x+2,179,8,28);}
  b('#87445d',393,216,87,10);b('#e6a077',394,216,86,1);
  boardSign(ctx,371,93,16,47,'#df5b69','#ffe5a2');
  // Low side benches and clipped planters stay outside the actor rectangle.
  b('#34243b',10,219,61,7);b('#ba756d',10,218,61,2);
  b('#4e3048',454,205,19,21);b('#9d6266',455,206,17,20);
  leafMass(ctx,449,208,27,20,['#3e4660','#607c77','#a2af8b'],12);
  l('#5b3454',93,153,127,169);l('#d09b94',94,153,128,169);
  l('#5b3454',385,151,350,169);l('#d6a79c',384,151,349,169);
}
function streetNear(ctx){
  const {box:b}=brushes(ctx);
  b('#34243b',23,0,5,81);b('#98647e',24,0,1,80);
  b('#34243b',13,24,26,2);b('#c58f9b',14,24,24,1);
  sag(ctx,26,26,426,23,18,'#583452');sag(ctx,26,32,426,29,17,'#6b426a');
  b('#34243b',427,0,4,57);b('#bd8b9b',428,0,1,56);
  // Thin downpipe at the seam joins successive, different timber facades.
  b('#34243b',478,57,2,169);b('#97617d',478,58,1,167);
}
function getStreet(){
  return cache.street??={sky:plate(streetSky),far:plate(streetFar),mid:plate(streetMid),near:plate(streetNear),ground:plate(c=>pavement(c,{base:'#9a6378',shadow:'#72475f',top:'#ffc48e',width:192}),192)};
}

export function street(ctx,t,{pan=0}={}){
  const p=getStreet();ctx.save();ctx.imageSmoothingEnabled=false;
  // The lane is a real travelling shot: near shops and the footing share
  // the distance clock, with no easing or saturation of the running speed.
  ctx.drawImage(p.sky,0,0);repeat(ctx,p.far,pan*.12);repeat(ctx,p.mid,pan);repeat(ctx,p.ground,pan);repeat(ctx,p.near,pan);
  // A lantern attached to each near shop, swaying in the air above the lane.
  for(let x=-round(mod(pan,W));x<W;x+=W){
    lantern(ctx,x+99,132,t,1,.9);lantern(ctx,x+365,150,t,2,.95);
    const {box:b}=brushes(ctx);
    b('#c88c7c',x+17,230,56,2);b('#c88c7c',x+403,230,65,2);
  }
  petals(ctx,t,{seed:111,count:7,top:67,bottom:225,wind:12});ctx.restore();
}

function plazaSky(ctx){
  skyBands(ctx,[[0,'#7562a0'],[76,'#bd82a4'],[158,'#eea79f'],[226,'#ffd0a6'],[270,'#d89298']]);
  stepCloud(ctx,113,68,75,8,['#edc6bc','#d6abaf','#bc96aa']);
  stepCloud(ctx,273,83,109,9,['#f0ccc0','#ddafb2','#c399ad']);
}
function plazaFar(ctx){
  const {box:b,line:l}=brushes(ctx);
  // The plaza looks into a garden, not another city skyline.
  leafMass(ctx,-5,182,129,64,['#5c506d','#7a7e88','#acaa9a'],60);
  leafMass(ctx,316,187,169,70,['#63516f','#83818d','#b3ab9c'],31);
  leafMass(ctx,96,192,238,36,['#a18098','#ba97a5','#d4b0aa'],49);
  // Pale temple roofs glimpsed through foliage at the far rear of the garden.
  b('#ac788f',163,154,130,35);b('#e1b19f',169,156,118,31);
  b('#97647f',153,151,149,4);b('#c99094',161,149,134,2);b('#eab79b',174,147,107,2);
  for(let x=179;x<285;x+=20){b('#b28191',x,161,14,20);b('#f5cb9e',x+2,163,10,15);b('#cc9d99',x+6,163,1,16);}
  b('#ba8c91',168,185,120,3);
  for(let x=132;x<354;x+=24){b('#a27c8d',x,192,4,13);b('#d7ac99',x+1,192,2,10);}
  b('#c79797',128,193,230,2);b('#af8491',128,202,230,1);
  l('#c3a29f',136,226,184,203);l('#c3a29f',348,226,301,203);
}
function cherryCanopy(ctx,x,y,flip=1){
  const {box:b,line:l}=brushes(ctx);
  l('#57304d',x,y+86,x+flip*19,y+23,5);l('#87506c',x+1,y+80,x+flip*20,y+23,2);
  l('#57304d',x+flip*10,y+47,x+flip*53,y+17,3);l('#57304d',x+flip*14,y+39,x-flip*20,y+6,3);
  const clusters=[[0,9,37,12],[23,4,32,13],[45,15,35,14],[-19,23,37,13],[8,25,43,15],[36,35,38,11],[2,43,33,11]];
  for(const [xx,yy,w,h]of clusters){
    const u=x+flip*xx-(flip<0?w:0),v=y+yy;
    b('#713052',u+5,v+3,w-10,h+2);b('#a7476c',u+2,v+1,w-4,h);b('#a7476c',u,v+4,w,h-6);
    b('#dd7c94',u+5,v,w-10,h-3);b('#dd7c94',u+2,v+3,w-4,h-7);b('#ffada5',u+8,v,w-16,3);
    b('#ffada5',u+4,v+3,6,2);b('#ffd2b6',u+10,v+1,5,1);b('#c36386',u+w-9,v+5,5,3);
  }
}
function plazaMid(ctx){
  const {box:b,line:l}=brushes(ctx);
  // An open low balustrade delineates the calm acting space.
  b('#80506c',0,206,W,3);b('#efb38e',0,206,W,1);b('#b37885',0,209,W,1);
  for(let x=13;x<W;x+=44){b('#936278',x,210,3,16);b('#dd9d84',x,210,1,15);}
  // Left shrine corner, warm paper screens and dark cedar beams.
  b('#4a2944',-4,130,88,96);b('#895063',0,135,78,91);b('#bf7f7c',0,135,77,2);
  b('#34243b',0,152,66,58);b('#ffd28f',4,156,58,47);
  for(let x=7;x<62;x+=13)b('#a46d6e',x,157,2,45);
  b('#a46d6e',4,179,58,2);b('#fff1b2',11,160,8,16);
  b('#34243b',67,136,7,90);b('#bb7776',68,137,2,87);
  roofRidge(ctx,-4,129,94,{tile:'#59334f',edge:'#e59b82'});
  b('#34243b',2,212,73,14);b('#d79276',3,212,72,2);
  // A small stall at the other edge has one clear silhouette, no tiny noise.
  b('#49304a',397,153,83,73);b('#84445e',402,169,78,57);
  b('#34243b',393,155,87,6);b('#f4a27d',393,154,87,2);
  for(let x=395;x<480;x+=17){b('#ffcf8d',x,161,15,14);b('#d87872',x,172,15,3);}
  b('#34243b',399,177,81,25);b('#d39478',404,180,76,16);
  b('#177982',406,180,70,12);b('#52b29f',407,180,69,1);
  for(let x=410;x<475;x+=17){b('#244652',x+12,181,2,11);b('#ffe5a4',x+4,183,4,1);b('#ffe5a4',x+6,182,1,5);}
  b('#ffcf8c',397,203,83,2);b('#b26470',397,205,83,5);b('#6e3c55',402,211,78,15);
  for(let x=413;x<480;x+=20)b('#4d2d46',x,211,1,15);
  b('#ffd18d',410,198,12,3);b('#82505e',412,201,8,2);b('#d9a478',443,196,15,7);b('#ffe0a1',443,195,15,2);
  boardSign(ctx,382,177,12,32,'#ffcb8b');
  // Garden frames stay at the edges and never enter the acting rectangle.
  cherryCanopy(ctx,20,68,1);cherryCanopy(ctx,459,74,-1);
  b('#57334d',82,210,13,16);b('#ad786f',83,210,11,2);
  for(const [x,y]of [[85,203],[90,194],[82,199]]){l('#3d6160',x,211,x,y,2);b('#8ea582',x-2,y,5,4);}
}
function plazaNear(ctx){
  const {box:b}=brushes(ctx);
  b('#34243b',20,0,4,66);b('#a0657e',21,0,1,65);
  b('#34243b',457,0,4,64);b('#a0657e',458,0,1,63);
  sag(ctx,22,45,459,43,18,'#51314d');
}
function getPlaza(){
  return cache.plaza??={sky:plate(plazaSky),far:plate(plazaFar),mid:plate(plazaMid),near:plate(plazaNear),ground:plate(c=>pavement(c,{base:'#b67d7e',shadow:'#925c70',top:'#ffce96',quiet:true}))};
}
export function lowerplaza(ctx,t,{pan=0}={}){
  const p=getPlaza();ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(p.sky,0,0);move(ctx,p.far,pan*.1,3);move(ctx,p.mid,pan*.28,5);ctx.drawImage(p.ground,0,0);ctx.drawImage(p.near,0,0);
  for(const [i,x]of [51,111,176,242,307,372,433].entries()){
    const u=(x-22)/437,y=round(45-2*u+72*u*(1-u));lantern(ctx,x,y,t,i,1);
  }
  lantern(ctx,88,155,t,8,.8);lantern(ctx,372,153,t,9,.8);
  petals(ctx,t,{seed:73,count:10,top:82,bottom:226,wind:5});ctx.restore();
}

function panoramaSky(ctx){
  const {box:b,oval:o}=brushes(ctx);
  skyBands(ctx,[[0,'#5c5598'],[73,'#a47dae'],[146,'#ed9eaa'],[205,'#ffd09d'],[270,'#f4b18f']]);
  // A small sun, far left, leaves a clean open central sky for flying actors.
  o('#ffd59c',79,94,22,22);o('#ffe4ac',79,93,20,20);b('#edb5aa',56,103,46,2);
  stepCloud(ctx,136,72,111,10,['#e5c0bc','#bb9bb2','#a58ca9']);
  stepCloud(ctx,306,108,102,12,['#f6ccaf','#dfadb0','#be90a6']);
  stepCloud(ctx,-16,142,145,11,['#ffd8af','#edb3a5','#d496a0']);
  b('#f0c5b3',257,51,39,1);b('#dab5b6',266,54,28,1);
}
function tower(ctx,x,y){
  const {box:b,line:l}=brushes(ctx),ink='#9f6c8b',light='#eeb09c';
  b(ink,x,y,1,18);b(light,x,y,1,2);b(ink,x-1,y+11,3,6);
  for(let n=0;n<10;n++){
    const top=y+18+n*7,a=round(1+n*n*.13),z=round(1+(n+1)**2*.13);
    l(ink,x-a,top,x-z,top+7);l(ink,x+a,top,x+z,top+7);
    l(ink,x-a,top,x+z,top+7);l(ink,x+a,top,x-z,top+7);b(ink,x-a,top,a*2+1,1);
    l(light,x+a+1,top,x+z+1,top+7);
  }
  for(const [v,r]of [[y+31,5],[y+57,9]]){
    b('#835877',x-r,v,r*2+1,5);b('#d38f91',x-r,v,r*2+1,2);
    for(let a=-r+2;a<r;a+=3)b('#f8c99f',x+a,v+3,2,1);
  }
}
function panoramaFar(ctx){
  const {box:b}=brushes(ctx);
  // Quiet pale volumes behind the recognisable tower. No window wallpaper.
  const blocks=[[0,172,31],[34,155,23],[61,165,34],[98,151,22],[123,163,35],[162,143,29],[195,164,26],[225,154,32],[261,168,26],[290,149,32],[326,164,27],[359,153,25],[389,168,31],[425,148,26],[454,162,30]];
  for(const [x,y,w]of blocks){b('#dea0ad',x,y,w,H-y);b('#ffd0ad',x+1,y,w-1,1);b('#c08caa',x,y,4,H-y);if(w>27)simpleWindows(ctx,x+10,y+9,2,3,{shade:'#c38fab',step:9});}
  tower(ctx,344,66);
  b('#edb29f',0,198,W,H-198);
}
function panoramaMid(ctx){
  const {box:b,line:l}=brushes(ctx);
  const blocks=[[0,188,45],[49,176,39],[92,196,36],[132,183,49],[185,191,33],[222,173,45],[271,195,44],[319,179,41],[364,190,48],[417,170,32],[454,184,32]];
  for(const [i,[x,y,w]]of blocks.entries()){
    b(i%2?'#654364':'#795273',x,y,w,H-y);b('#d08b95',x+1,y,w-1,1);b('#4c3357',x,y,6,H-y);
    simpleWindows(ctx,x+12,y+10,Math.floor((w-10)/11),3,{warm:true,shade:'#4f3359',step:11});
    if(i%3===1){b('#533958',x+8,y-6,14,6);b('#d08b95',x+9,y-6,12,1);}
  }
  // A slim viaduct lies low in the composition, below the flying action.
  b('#51314f',0,209,W,4);b('#e5a593',0,209,W,1);b('#3d2946',0,214,W,3);
  for(let x=15;x<W;x+=83){b('#4e3150',x,217,4,9);l('#4e3150',x,225,x-10,217,2);l('#b97b87',x+1,224,x-8,217);}
}
function panoramaGround(ctx){
  const {box:b,line:l}=brushes(ctx);
  b('#ffda9e',0,FLOOR,W,2);b('#dc8d79',0,228,W,6);b('#9b4f65',0,234,W,3);b('#34243b',0,237,W,33);
  for(let x=0;x<W;x+=32){
    l('#a95669',x+7,228,x+2,233);b('#63324e',x+2,234,1,3);b('#ffc28d',x+10,230,9,1);
    b('#4e2d49',x+3,242,28,10);b('#b4657c',x+4,242,26,1);
  }
  b('#291f36',0,256,W,14);b('#7c405f',0,256,W,1);
  for(let x=21;x<W;x+=77){b('#211b31',x,258,6,12);b('#9b526f',x+4,258,1,12);}
}
function panoramaNear(ctx){
  const {box:b,line:l}=brushes(ctx);
  // Equipment is off to the edges, never across the hero's running space.
  b('#34243b',-5,204,41,22);b('#74506c',-4,205,38,20);b('#ce8d8b',-4,205,37,1);
  b('#4a2e4b',0,210,28,9);for(let x=2;x<28;x+=5)b('#9f6982',x,211,2,7);
  b('#34243b',1,199,29,5);b('#ce8d8b',2,199,27,1);
  b('#34243b',456,192,8,34);b('#945e7c',457,193,5,33);b('#d99a8a',457,194,1,31);
  b('#34243b',452,190,16,4);b('#bf7b89',453,190,14,1);
  b('#34243b',473,123,3,103);b('#ae6c88',473,124,1,98);
  b('#34243b',465,132,15,2);b('#bb8991',466,132,14,1);
  sag(ctx,391,156,474,135,7,'#5d3b61');
}
function getSkyline(){
  return cache.skyline??={sky:plate(panoramaSky),far:plate(panoramaFar),mid:plate(panoramaMid),ground:plate(panoramaGround),near:plate(panoramaNear)};
}
function train(ctx,t){
  const {box:b}=brushes(ctx),x=round(mod(395-t*29,760)-220),y=198;
  for(let n=0;n<4;n++){
    const u=x+n*42;
    b('#5d3a60',u,y,40,11);b('#ffc58f',u+1,y,38,2);b('#c97b89',u+1,y+2,38,7);b('#ffda96',u+1,y+7,38,2);
    for(let k=0;k<5;k++){b('#493252',u+3+k*7,y+3,5,3);b('#fff0ac',u+3+k*7,y+3,5,2);}
    b('#392743',u+7,y+10,5,2);b('#392743',u+29,y+10,5,2);
  }
}
export function skyline(ctx,t,{pan=0,night=0,ground=true}={}){
  const p=getSkyline();ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(p.sky,0,0);move(ctx,p.far,pan*.12,5);move(ctx,p.mid,pan*.29,8);train(ctx,t);if(ground)ctx.drawImage(p.ground,0,0);move(ctx,p.near,pan*.63,10);
  const shade=Math.max(0,Math.min(1,night));if(shade){const {box:b}=brushes(ctx);ctx.globalAlpha=.4*shade;b('#302e55',0,0,W,H);ctx.globalAlpha=1;}
  petals(ctx,t,{seed:361,count:6,top:45,bottom:220,wind:15});ctx.restore();
}
