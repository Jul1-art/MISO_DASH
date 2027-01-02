import { brushes } from '../../pixel.js';
import { layer, randomFrom } from '../../art.js';

/**
 * MISO DASH — native 480 × 270, integer-pixel scenic plates.
 * background(ctx,t,{pan=0,mode='festival',night=0}={}): full opaque plate.
 * pan is a distance in native pixels; all parallax moves by integer steps.
 * festival(ctx,t): walking surface y=217, rail y=194. Left torii ends at x=95;
 * right stall begins at x=382. Actors have x=100…340, y=151…216 free.
 * roofRun(ctx,t): scrolling roof, surface y=226. roofGap(t) returns the exact
 * bounds of the moving jump gap. All movement derives from t, never a clock.
 * Static scenery and carriage art are cached. No smoothing or filters.
 */
const W=480,H=270;
const C={ink:'#2b203f',dark:'#392749',purple:'#60416d',plum:'#885276',rose:'#c7728b',coral:'#ed8a91',peach:'#ffb28d',gold:'#ffd18b',cream:'#fff2b5',pale:'#ffddaa',red:'#be4659',redLight:'#f77c68',teal:'#269d9c',tealLight:'#79d9bb',wood:'#77394f'};
const round=Math.round;
const mod=(v,n)=>((v%n)+n)%n;
let plates;
function paint(w,h,draw){const c=layer(w,h);c.imageSmoothingEnabled=false;draw(c);return c.canvas;}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function blend(a,b,u){const x=rgb(a),y=rgb(b);return 'rgb('+x.map((v,i)=>round(v+(y[i]-v)*u)).join(',')+')';}

function cloud(ctx,x,y,width,seed,deep=false){
  const {box:b}=brushes(ctx),rng=randomFrom(seed);
  const shades=deep?['#f5b2ae','#dc91ac','#bc7da2','#a773a0']:['#fff2b5','#ffdc9b','#ffbd8f','#f49a94'];
  // Scalloped cloud banks in stepped, square pixels with a crisp lit edge.
  for(let k=0;k<width;k+=2){
    const u=k/width,wave=Math.sin(Math.PI*u)**.65;
    const crown=wave*(.61+.23*Math.sin(u*17)+.12*Math.cos(u*34));
    const rise=Math.max(0,round(crown*width*.24/2)*2);
    if(rise<2)continue;
    b(shades[0],x+k,y-rise,2,rise);
    if(rise>3)b(shades[1],x+k,y-rise+2,2,rise-2);
    if(rise>7)b(shades[2],x+k,y-rise+5,2,rise-5);
    if(rise>11)b(shades[3],x+k,y-rise+8,2,rise-8);
  }
  for(let k=0;k<9;k++)b(shades[k%4],x+round(rng()*width),y+round(rng()*5),round(4+rng()*width*.18),1);
  b(shades[1],x+round(width*.13),y+3,round(width*.52),1);
}
function sky(ctx){
  const {box:b,oval:o,star}=brushes(ctx);
  const stops=[[0,'#6963a7'],[52,'#a386b8'],[103,'#e39dad'],[154,'#ffbd94'],[203,'#ffd393'],[270,'#ffba86']];
  for(let y=0;y<H;y++){
    let i=0;while(i<stops.length-2&&y>stops[i+1][0])i++;
    const u=(y-stops[i][0])/(stops[i+1][0]-stops[i][0]);
    b(blend(stops[i][1],stops[i+1][1],round(u*24)/24),0,y,W,1);
  }
  // The title screen's big, flat, butter-yellow setting sun.
  o('#ffd793',337,112,57,57);o('#ffe6a0',337,111,55,55);o('#fff0b1',337,110,53,53);
  b('#ffe8a4',281,119,111,1);b('#ffdb99',284,134,105,2);
  const rng=randomFrom(6408);
  for(let i=0;i<46;i++){
    const x=round(rng()*W),y=round(5+rng()*118);
    if(i%13===0)star('#fff0c5',x,y,2);
    else if(i%3===0)b('#f9c0c8',x,y,1,1);
    else if(i%5===0)b('#f7bac7',x,y,round(3+rng()*12),1);
  }
  cloud(ctx,-28,69,111,121,true);cloud(ctx,391,76,124,343,true);
  cloud(ctx,180,101,91,47);cloud(ctx,214,119,80,39);cloud(ctx,23,121,109,33);
  cloud(ctx,361,136,126,52);cloud(ctx,-12,150,94,79);
  b('#ffdaa6',291,154,68,1);b('#ffedb1',298,157,40,1);
  for(let x=0;x<W;x++){const y=round(157+3*Math.sin(x*.057)+2*Math.cos(x*.14));b('#e89591',x,y,1,H-y);}
}
function tower(ctx,x=263){
  const {box:b,line:l}=brushes(ctx),ink='#a25b81',light='#ffbb95';
  b(ink,x,74,1,19);b(light,x,75,1,3);b(ink,x-1,84,3,5);
  for(let n=0;n<10;n++){
    const y=91+n*6,a=round(1+n*n*.13),z=round(1+(n+1)**2*.13);
    l(ink,x-a,y,x-z,y+6);l(ink,x+a,y,x+z,y+6);
    l(ink,x-a,y,x+z,y+6);l(ink,x+a,y,x-z,y+6);
    b(ink,x-a,y,a*2+1,1);l(light,x+a+1,y,x+z+1,y+6);
  }
  for(const [y,r]of [[100,4],[123,8]]){
    b('#8c4b74',x-r-1,y,r*2+3,5);b('#e88b87',x-r-1,y,r*2+3,2);
    for(let j=-r+1;j<r;j+=3)b('#ffce94',x+j,y+3,2,1);
  }
  b('#8e4d75',x-16,151,33,3);b('#ffc18e',x-15,151,31,1);
  l('#a15a7c',x-11,148,x-18,165,2);l('#a15a7c',x+11,148,x+18,165,2);
}
function cityPlane(ctx,width,level){
  const {box:b,line:l}=brushes(ctx),rng=randomFrom(991+level*447);
  const palettes=[['#d88c9e','#b87596','#ffc19d'],['#a3678c','#8e557f','#f3a398'],['#6e4a77','#573a65','#ba7290'],['#493357','#352745','#99516f']];
  const [wall,shade,light]=palettes[level];
  let x=-20;
  while(x<width){
    const bw=round(9+level*4+rng()*(11+level*5)),top=round(143+level*14-rng()*(28+level*6)),side=round(bw*.24);
    b(wall,x,top,bw,H-top);b(shade,x,top,side,H-top);b(light,x+1,top,bw-1,1);b(light,x+bw-1,top,1,8);
    if(rng()>.53){b(wall,x+3,top-4,bw*.55,4);b(light,x+3,top-4,bw*.55,1);}
    if(rng()>.65){b(shade,x+5,top-10,1,10);b(shade,x+2,top-8,7,1);}
    for(let a=x+side+2;a<x+bw-2;a+=level+5)for(let y=top+4;y<H;y+=level+6){
      const lit=rng()>(level===3?.83:.9);
      b(lit?(rng()>.4?'#ffd78e':'#f5b89f'):shade,a,y,level>1?3:2,3);
      if(lit&&level>1)b('#f7a88b',a,y+2,3,1);
    }
    if(level>1&&bw>22){
      for(let y=top+15;y<239;y+=17){b(shade,x+1,y,bw-2,2);b(light,x+side,y,bw-side-1,1);}
      if(rng()>.5){b(shade,x+3,top+4,4,14);b('#db888d',x+4,top+5,2,11);}
    }
    if(level>1&&rng()>.52){
      const tx=x+bw*.55;
      b(shade,tx,top-9,7,9);b(light,tx+1,top-9,5,1);b(wall,tx+1,top-7,5,5);b(light,tx+1,top-7,1,5);b(shade,tx-1,top-10,9,2);
    }
    if(level===3&&rng()>.75){b('#744767',x+bw-7,top+12,5,20);b('#e8a0a2',x+bw-6,top+13,3,1);for(let n=0;n<3;n++)b('#ffc18d',x+bw-6,top+17+n*4,2,2);}
    x+=bw+2;
  }
  if(level===2)for(let a=18;a<width;a+=63){b('#382c50',a,203,36,18);b('#b9778a',a+1,203,34,2);b('#ffcb89',a+5,209,7,8);b('#ef9b8d',a+17,209,11,2);}
  if(level===3)for(let a=0;a<width;a+=88){l('#342644',a,238,a+41,220);l('#a3617d',a+1,238,a+42,220);}
}
function cable(ctx,x1,y1,x2,y2,sag,color=C.ink){
  const {box:b}=brushes(ctx),n=Math.max(1,Math.abs(round(x2-x1)));
  for(let i=0;i<=n;i++){const k=i/n;b(color,x1+(x2-x1)*k,y1+(y2-y1)*k+4*sag*k*(1-k),1,1);}
}
function wires(ctx){
  const {box:b}=brushes(ctx);
  b('#352542',447,78,5,139);b('#a36679',447,79,1,123);
  for(let n=0;n<3;n++){
    const y=87+n*10;b('#352542',436,y,25,2);b('#bd8190',437,y,24,1);
    for(const x of [439,444,455,459]){b('#352542',x,y-4,2,4);b('#d89398',x,y-4,1,2);}
    cable(ctx,-20,115+n*6,449,y+2,38-n*5,'#5d3a62');cable(ctx,451,y,500,y+8,2,'#432c50');
  }
  b('#352542',440,111,7,11);b('#a56b83',440,111,1,10);
  b('#352542',17,117,3,100);b('#9c657b',17,118,1,80);b('#4d3158',10,123,16,2);b('#cf8b95',11,123,14,1);
  cable(ctx,18,126,136,147,13,'#53365d');cable(ctx,18,131,180,151,18,'#53365d');
}
function blossom(ctx,x,y,rng,size=14){
  const {box:b}=brushes(ctx);
  for(let n=0;n<15;n++){
    const px=round(x+(rng()-.5)*size),py=round(y+(rng()-.5)*size*.65);
    b('#4d294f',px-3,py-1,7,5);b('#6d3359',px-4,py,8,3);b('#ae426e',px-3,py-3,6,5);b('#d9547c',px-2,py-4,5,4);
    b('#f77e95',px-2,py-4,3,2);b('#ffb1ac',px-1,py-4,2,1);if(n%3===0)b('#ffc1aa',px+2,py-1,2,1);
  }
}
function cornerBranches(ctx){
  const {box:b,line:l}=brushes(ctx),rng=randomFrom(840);
  l('#39233f',479,0,424,23,5);l('#61304d',478,1,428,23,2);l('#39233f',464,7,443,40,3);l('#39233f',453,13,412,10,3);
  for(let n=0;n<13;n++)blossom(ctx,478-n*4,Math.max(-2,18-n*1.6)+(n%3)*2,rng,18);
  for(let n=0;n<5;n++)blossom(ctx,458-n*2,19+n*4,rng,13);
  blossom(ctx,2,4,rng,20);blossom(ctx,13,-3,rng,19);b('#ffb9ae',421,29,2,1);b('#ffb9ae',429,34,1,2);
}
function trainCar(index){
  return paint(53,19,ctx=>{
    const {box:b}=brushes(ctx);
    b('#392a4f',2,3,48,13);b('#392a4f',0,6,52,9);b('#9a6687',8,0,12,3);b('#d58ca0',8,0,12,1);
    b('#ffd59f',4,3,45,1);b('#e8a19c',2,4,48,3);b('#d67d90',1,7,50,8);b('#f6bb9c',1,7,50,1);
    b('#f9d594',1,12,50,2);b('#ac5578',1,14,50,2);
    for(let n=0;n<6;n++){
      const x=3+n*8;if(n===1||n===4){b('#825274',x-1,6,7,9);b('#f1b6a0',x,7,5,6);}
      b('#684963',x,7,5,4);b('#ffe5a3',x,7,5,3);b('#fff2be',x,7,5,1);if((index+n)%3===0)b('#876b81',x+1,9,2,2);
    }
    b('#3a2a4b',7,16,7,3);b('#3a2a4b',36,16,7,3);b('#9c7188',8,16,5,1);b('#9c7188',37,16,5,1);b('#3a2a4b',51,13,2,3);
    if(index===0){b('#fff0ba',0,10,3,2);b('#ffe4a1',-1,10,1,2);}if(index===3)b('#f5718e',48,11,3,2);
  });
}
function railTrack(ctx){
  const {box:b,line:l}=brushes(ctx);
  b('#4a315a',0,193,W,7);b('#d990a0',0,193,W,1);b('#ffbb9d',0,195,W,1);b('#2d2345',0,199,W,4);
  for(let x=-28;x<W;x+=58){b('#3d2a50',x+26,201,5,38);b('#a46180',x+29,202,1,33);l('#3d2a50',x,202,x+27,225,3);l('#8b5475',x+1,203,x+27,226);l('#3d2a50',x+56,202,x+30,225,3);}
  b('#6b456c',0,171,W,1);for(let x=29;x<W;x+=112){b('#624064',x,165,1,29);b('#624064',x-5,168,12,1);}
}
function init(){
  if(plates)return plates;
  plates={
    sky:paint(W,H,sky),far:paint(960,H,c=>cityPlane(c,960,0)),tower:paint(W,H,tower),
    middle:paint(960,H,c=>cityPlane(c,960,1)),near:paint(960,H,c=>cityPlane(c,960,2)),close:paint(960,H,c=>cityPlane(c,960,3)),
    wires:paint(W,H,wires),branches:paint(W,H,cornerBranches),railway:paint(W,H,railTrack),
    cars:Array.from({length:4},(_,i)=>trainCar(i)),terrace:paint(W,H,terrace),stall:paint(W,H,stall),torii:paint(W,H,torii),roof:paint(192,H,roofTile)
  };
  return plates;
}
function scroll(ctx,canvas,shift){
  const start=-round(mod(shift,canvas.width));
  for(let x=start;x<W;x+=canvas.width)ctx.drawImage(canvas,x,0);
}
function petals(ctx,t,count=22,front=false){
  const {box:b}=brushes(ctx),rng=randomFrom(front?1697:435);
  for(let n=0;n<count;n++){
    const sx=rng()*510,sy=rng()*286,speed=7+rng()*7,phase=rng()*6.283;
    const x=round(mod(sx-t*speed+Math.sin(t*.6+phase)*5,510)-15),y=round(mod(sy+t*(3+rng()*5)+Math.sin(t*1.1+phase)*3,286)-8);
    b(n%3===0?'#ffdab5':front?'#ff9ca9':'#f8b6bd',x,y,n%4===0?2:1,1);if(n%5===0)b('#e67f9e',x+1,y+1,1,1);
  }
}
export function background(ctx,t,{pan=0,mode='festival',night=0}={}){
  const p=init(),{box:b,line:l}=brushes(ctx);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(p.sky,0,0);
  scroll(ctx,p.far,pan*.075);ctx.drawImage(p.tower,-round(pan*.09),0);scroll(ctx,p.middle,pan*.13);scroll(ctx,p.near,pan*.23);scroll(ctx,p.close,pan*.32);
  ctx.drawImage(p.railway,0,0);const tx=round(mod(399-t*29-pan*.39,W+280)-240);p.cars.forEach((car,i)=>ctx.drawImage(car,tx+i*53,174));
  ctx.drawImage(p.wires,-round(pan*.035),0);
  for(let i=0;i<4;i++){
    const x=round(mod(181+t*5-i*13,W+32)-16),y=round(61+Math.sin(t*.7+i)*3+(i%2)*8),wing=round(Math.sin(t*5+i*.7)*2);
    l('#765076',x-3,y+wing,x,y+1);l('#765076',x,y+1,x+3,y+wing);
  }
  petals(ctx,t,19);if(mode!=='roof'&&mode!=='run'&&mode!=='rooftop')ctx.drawImage(p.branches,0,0);
  const shade=Math.min(1,Math.max(0,night));if(shade){ctx.globalAlpha=shade*.45;b('#292749',0,0,W,H);ctx.globalAlpha=1;}ctx.restore();
}
function terrace(ctx){
  const {box:b,line:l}=brushes(ctx),rng=randomFrom(181);
  b('#392440',0,194,W,3);b('#f5ad91',0,194,W,1);b('#8e4964',0,197,W,1);
  for(let x=9;x<W;x+=37){b('#392440',x,197,3,20);b('#c1707b',x,198,1,18);b('#392440',x-2,207,7,2);}
  b('#ffd598',0,217,W,2);b('#ee9a7b',0,219,W,4);b('#b95e68',0,223,W,3);b('#5e2e4b',0,226,W,3);b('#31213d',0,229,W,41);b('#895069',0,229,W,2);
  for(let x=-8;x<W;x+=27){
    l('#9a4c5d',x+7,218,x+2,223);b('#72334f',x+2,223,2,3);b('#ffe3a3',x+10,219,8,1);b('#d77c6e',x+18,222,5,1);
    b('#50304e',x+3,232,23,8);b('#b16b7c',x+4,232,21,1);b('#bb6c77',x+5,235,2,2);b('#bb6c77',x+22,235,2,2);
  }
  for(let x=24;x<W;x+=75){b('#211b33',x,239,8,31);b('#90506b',x+5,240,2,30);l('#211b33',x+3,267,x-23,242,5);l('#91506d',x+4,264,x-21,242);l('#211b33',x+5,267,x+34,242,5);l('#6d3a5c',x+6,264,x+33,242);}
  for(let n=0;n<23;n++)b(n%2?'#e98a80':'#ffe0a2',rng()*W,220+rng()*3,1+rng()*3,1);
  for(let n=0;n<5;n++)blossom(ctx,n*9-8,257+n*3,rng,21);
  for(let n=0;n<5;n++)blossom(ctx,483-n*8,259+n*2,rng,20);
}
function torii(ctx){
  const {box:b}=brushes(ctx),rng=randomFrom(9911);
  b('#2d203b',2,111,94,5);b('#2d203b',7,116,84,4);b('#2d203b',0,107,8,7);b('#2d203b',90,107,8,7);
  b('#ef826e',4,112,90,2);b('#ffd39a',5,112,88,1);b('#ad3e54',10,116,78,3);b('#e06361',11,116,77,1);
  b('#3a223e',18,119,8,98);b('#3a223e',73,119,8,98);b('#c54a59',19,120,6,96);b('#e88070',19,120,2,94);b('#a94355',74,120,6,96);b('#f1987b',74,120,2,93);
  b('#35213c',13,137,72,6);b('#cc5a60',15,137,68,4);b('#fa9a7d',16,137,66,1);b('#3a223e',16,207,13,10);b('#3a223e',70,207,14,10);b('#845064',18,207,9,2);b('#845064',72,207,10,2);
  b('#302039',43,120,13,13);b('#dd9a78',44,121,11,11);b('#573247',46,123,7,7);b('#ffcb90',48,124,3,1);b('#ffcb90',49,125,1,4);b('#ffcb90',47,127,4,1);
  cable(ctx,26,145,73,145,3,'#e7bd8d');for(const x of [34,48,62]){b('#fff0c3',x,148,3,4);b('#fff0c3',x+2,151,3,3);b('#ffcb9c',x+3,154,2,2);}
  b('#30213b',10,182,2,35);b('#ffbd91',5,181,12,2);b('#74354f',6,183,10,15);b('#b65a65',7,184,8,12);b('#ffbf90',8,185,6,1);
  for(let n=0;n<5;n++)blossom(ctx,n*5-4,209+Math.sin(n)*3,rng,16);
}
function stall(ctx){
  const {box:b}=brushes(ctx);
  b('#2b203c',382,157,96,4);b('#2b203c',389,153,82,4);b('#2b203c',394,150,72,3);b('#ed857c',386,157,89,3);b('#ffd39c',393,154,76,1);
  b('#35223d',386,160,89,14);
  for(let x=388;x<474;x+=14){b('#f7b898',x,160,12,9);b('#ed8b85',x,168,12,4);b('#a54c64',x+10,161,2,11);}
  b('#ffe2a8',389,160,83,1);b('#6f3650',386,173,90,3);b('#2b203c',390,175,5,42);b('#b77576',391,175,2,40);b('#2b203c',467,175,5,42);b('#cf8b83',468,175,1,39);b('#472a43',395,176,72,22);b('#895164',396,176,70,1);
  for(let n=0;n<4;n++){const x=399+n*16;b('#238e91',x,176,14,15);b('#5fc7b7',x,176,14,1);b('#1b667b',x+12,178,2,13);}
  for(let n=0;n<3;n++){
    const x=404+n*17;b('#fff0b6',x,180,5,1);b('#fff0b6',x+2,179,1,8);b('#fff0b6',x,184,5,1);
    if(n===1)b('#fff0b6',x,182,5,1);else b('#fff0b6',x+4,181,1,5);
  }
  b('#38213c',386,198,90,5);b('#ffd097',387,198,89,1);b('#bd6f70',387,199,89,3);b('#5b3049',394,203,73,14);b('#8f4c5c',395,204,71,12);
  for(let x=399;x<467;x+=13){b('#632e48',x,204,1,13);b('#c27570',x+1,205,1,11);}b('#352039',385,215,92,2);
  b('#32213a',400,191,14,7);b('#d49894',401,191,12,6);b('#ffe0b0',400,190,14,2);b('#e8b09d',403,189,8,1);
  b('#fff0be',418,194,9,1);b('#c78e8c',419,195,7,3);b('#733b50',420,197,5,1);b('#ffdc9d',434,195,21,2);b('#ad6573',435,197,19,1);
  for(const x of [436,443,450]){b('#af634e',x,192,5,3);b('#ffc776',x,192,4,2);b('#ffdf99',x,192,2,1);}
  b('#39213c',473,175,4,36);b('#ffc283',475,176,1,32);b('#33213b',377,180,10,29);b('#f1ba94',378,181,8,27);b('#ad6c73',379,182,6,25);
  for(let n=0;n<4;n++){b('#ffe3ac',380,185+n*5,4,1);b('#ffe3ac',381,184+n*5,1,3);}
  b('#713448',427,155,11,1);b('#713448',428,156,9,1);b('#713448',430,157,5,1);
}
function lantern(ctx,x,y,t,index=0,small=false){
  const {box:b}=brushes(ctx),sway=round(Math.sin(t*1.4+index*.8)*1.3),w=small?7:9,h=small?11:13,u=x+sway;
  b('#38203c',x,y,1,4);b('#3b233f',u-2,y+3,w-2,1);b('#5d2b43',u-3,y+4,w,h-2);b(index%3===1?'#ffc58f':'#ef8a81',u-2,y+4,w-2,h-2);
  b('#ffdd9e',u-1,y+5,2,h-4);b('#cb596c',u+w-6,y+5,1,h-4);b('#8a3c52',u-2,y+7,w-2,1);b('#c65a65',u-2,y+11,w-2,1);
  b('#38203c',u-2,y+h+1,w-2,1);b('#d29083',u+1,y+h+2,1,3);if(!small){b('#85384d',u+1,y+7,2,4);b('#ffdd9c',u+1,y+8,1,1);}
}
export function festival(ctx,t){
  const p=init(),{box:b}=brushes(ctx);ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(p.terrace,0,0);ctx.drawImage(p.torii,0,0);ctx.drawImage(p.stall,0,0);
  cable(ctx,83,118,390,138,10,'#38233f');
  for(const [i,x]of [107,153,202,252,302,351].entries()){
    const k=(x-83)/307,y=round(118+20*k+40*k*(1-k));lantern(ctx,x,y,t,i,true);
  }
  lantern(ctx,88,143,t,7);lantern(ctx,371,160,t,8);
  for(let n=0;n<4;n++){const x=400+n*16,dy=round(Math.sin(t*1.9+n*.6));b('#57b8aa',x,189+dy,11,1);b('#1c717d',x+11,187+dy,2,3);}
  for(let n=0;n<3;n++){
    const age=mod(t*.42+n*.31,1),x=round(406+Math.sin(age*6+n)*2),y=round(189-age*12);
    if(age<.8)b(age<.4?'#f3c9af':'#dbaaa6',x,y,1,3);
  }
  petals(ctx,t,13,true);ctx.restore();
}
function roofTile(ctx){
  const {box:b,line:l}=brushes(ctx),rng=randomFrom(401);
  b('#ffe2a5',0,226,192,2);b('#f0a082',0,228,192,5);b('#b8616f',0,233,192,3);b('#442741',0,236,192,3);b('#32213d',0,239,192,31);b('#81506b',0,239,192,1);
  for(let x=-4;x<192;x+=24){
    l('#a75b66',x+6,228,x+1,233);b('#75364f',x+1,233,2,3);b('#ffd59b',x+8,229,8,1);b('#d47e75',x+17,232,4,1);
    b('#59314e',x+3,242,21,8);b('#bb7180',x+4,242,20,1);b('#d38689',x+6,244,2,2);b('#d38689',x+20,244,2,2);
  }
  for(let x=29;x<192;x+=77){b('#261d34',x,251,8,19);b('#a3617a',x+6,252,1,18);l('#261d34',x+4,269,x-17,252,4);l('#754461',x+4,266,x-15,252);}
  for(let n=0;n<12;n++)b('#e8927d',rng()*192,230+rng()*3,2,1);
}
/** The hero's paws span x=130…200. At t=.57 the takeoff lip is x=208;
 * at t=2.04 the landing lip has reached x=126, under every landing paw.
 * The 80 px gap and both platforms scroll together at 110 native px/s.
 */
export function roofGap(t){const left=round(208-(t-.57)*110);return {left,right:left+80,y:226};}
export function roofRun(ctx,t){
  const p=init(),{box:b,line:l}=brushes(ctx),gap=roofGap(t);ctx.save();ctx.imageSmoothingEnabled=false;
  for(const [left,right]of [[-1,Math.min(W,gap.left)],[Math.max(0,gap.right),W+1]]){
    if(right<=left)continue;
    ctx.save();ctx.beginPath();ctx.rect(round(left),226,round(right-left),44);ctx.clip();scroll(ctx,p.roof,t*110);ctx.restore();
  }
  if(gap.left>=0&&gap.left<W){b('#211b31',gap.left-3,229,4,41);b('#e79986',gap.left-2,229,1,10);b('#9a5871',gap.left-2,240,1,30);}
  if(gap.right>0&&gap.right<W){b('#211b31',gap.right,229,4,41);b('#b6747e',gap.right+1,229,1,40);b('#ffce9a',gap.right,226,4,2);}
  const vent=round(752-t*110);
  if(vent>-42&&vent<510){
    b('#2f243e',vent,211,29,15);b('#88607b',vent+1,212,27,13);b('#cc9498',vent+1,212,27,1);b('#573b59',vent+4,216,20,6);
    for(let x=0;x<5;x++)b('#ac7b8b',vent+5+x*4,217,1,4);b('#33243e',vent+4,207,21,4);b('#b17e8d',vent+5,207,19,1);
  }
  const pipe=round(673-t*110);
  if(pipe>-30&&pipe<500){b('#2e223b',pipe,201,8,25);b('#9a7182',pipe+1,202,5,24);b('#d5a193',pipe+1,203,1,22);b('#35233d',pipe-4,199,15,4);b('#a16f80',pipe-3,199,13,1);}
  for(let n=0;n<4;n++){const x=round(mod(43+n*137-t*110,548)-34);if(x<gap.left-10||x>gap.right+4)b('#ffe7b1',x,227,7,1);}
  petals(ctx,t,12,true);ctx.restore();
}
