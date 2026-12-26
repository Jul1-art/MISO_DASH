import {layer,randomFrom,glow} from './art.js';
import {brushes} from './pixel.js';
import {WIDTH,HEIGHT} from './terrain.js';

const ink='#17325c',foam='#b1f4f0';

// A rose printed into the water, not a control. Alternate lit facets so
// the longest point still stands out when the map shrinks to phone size.
function compass(ctx,x,y){
  ctx.save();ctx.translate(x,y);
  const {box:b,line:l,oval:o,poly:p}=brushes(ctx);
  o('#114477',0,0,31);o('#4089ac',0,0,30);o('#144678',0,0,29);
  for(let n=0;n<48;n++){
    const a=n*Math.PI/24,c=Math.cos(a),s=Math.sin(a),r=n%3?27:25;
    l(n%3?'#518daf':'#a8cfd2',r*c,r*s,28*c,28*s);
  }
  for(let n=0;n<4;n++){
    p('#183b6e',-7,0,-23,-23,0,-7,0,0);p('#4797b0',-6,-1,-20,-20,0,-6,0,0);
    p('#94d9d3',-20,-20,0,-6,0,0);ctx.rotate(Math.PI/2);
  }
  for(let n=0;n<4;n++){
    const y=n?-33:-38;
    p(ink,-8,0,0,y-3,8,0);p(n?'#ffe295':'#ff8560',-6,0,0,y,0,0);
    p(n?'#cb9051':'#cf4554',0,0,0,y,6,0);ctx.rotate(Math.PI/2);
  }
  o(ink,0,0,6);o('#fff0b9',0,0,4);o('#217a91',0,0,3);b('#94ecdf',-1,-2,2,2);
  // Hand-lettered north, 5 x 7
  b('#ffe7ac',-3,-50,2,8);b('#ffe7ac',2,-50,2,8);l('#ffe7ac',-2,-50,2,-44,2);
  ctx.restore();
}

// Paint the deep ocean once. Breaking each current into little stepped
// horizontal strokes keeps the water in the same pixel grid as the land.
export function seaPlate(w,h){
  const ctx=layer(w,h),{box:b}=brushes(ctx),rng=randomFrom(12077);
  const sea=ctx.createLinearGradient(0,0,0,h);
  for(const [p,c] of [[0,'#152e68'],[.22,'#1a548f'],[.49,'#1677a1'],[.72,'#1a5a99'],[1,'#212f6e']])sea.addColorStop(p,c);
  b(sea,0,0,w,h);
  for(const x of [.16,.71,.95])glow(ctx,w*x,h*(x===.71?.77:.47),h*.42,'#14bfb928');
  for(let i=0;i<w*h/3600;i++){
    const x=rng()*w,y=rng()*h,k=4+rng()*7,c=i%3?'#37d2e411':'#1c2d7117';
    for(let j=0;j<45;j++){
      const a=rng()*60;
      b(c,x+a,y+Math.sin(a*.057+x)*k+rng()*k,rng()*9+1,1);
    }
  }
  for(let x=Math.round(w/2)%88;x<w;x+=88)b('#a6f8ff11',x,0,1,h);
  for(let y=Math.round(h/2)%70;y<h;y+=70)b('#a6f8ff11',0,y,w);
  for(let i=0;i<w*h/240;i++){
    const x=Math.floor(rng()*w),y=Math.floor(rng()*h);
    b('#7eddea25',x,y,2+rng()*5);b('#53cef824',x-2,y+1,2);
  }
  compass(ctx,Math.max(55,Math.round((w-WIDTH)/4)+54),h-Math.max(64,Math.round((h-HEIGHT)/4)+54));
  return ctx;
}

// Each little cloud has a crisp sunlit rim and a narrow blue underside.
function cloud(ctx,x,y,s){
  const {oval:o,box:b}=brushes(ctx);
  b('#12266433',x-s+6,y+11,s*1.64,3);
  const spans=[[-.78,.24],[-.45,.39],[-.08,.52],[.41,.33],[.75,.21]];
  for(const [c,dy,base] of [['#406cb2',3,1],['#93cfef',2,.96],['#e4faff',0,.94],['#fff9e5',-2,.8]]){
    for(const [offset,r] of spans)o(c,x+offset*s,y+dy-(r-.22)*s,s*r*base,s*r*.57*base);
    b(c,x-s*.8,y+dy,1.59*s,2);
  }
  b('#90caef',x-s*.74,y+5,1.48*s);b('#e1ffff',x+s+2,y+2,4);b('#cdeefa',x-s-5,y,3);
}

function brig(ctx,x,y,t){
  const {box:b,poly:p,line:l}=brushes(ctx);
  b('#0a4977',x-17,y+1,34,3);b(foam,x-15,y+2,32);b('#62cdd6',x-21,y+4,14);
  b(foam,x-21-Math.sin(t*3)*4,y+1,6);b('#6fdbe3',x+6,y+5,10);
  ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(2.5*t)));
  b(ink,-5,-26,2,22);b(ink,5,-19,1,17);l(ink,-4,-23,13,-5);
  p('#ee5251',-4,-26,-14,-26+Math.sin(t*3),-4,-22);b('#ffc660',-5,-26,2,2);
  p('#d99461',-14,-21,0,-21,-1,-8,-16,-8,-14,-15);
  p('#fff1b9',-14,-21,0,-21,-2,-15,-2,-10,-16,-10,-14,-15);
  b('#fffbde',-13,-20,12,2);b('#ed654d',-15,-15,13,2);
  p('#ffc04c',5,-18,12,-8,4,-8);p('#fff3be',6,-18,12,-9,7,-9);
  p(ink,-17,-7,17,-7,10,1,-12,1);b('#ffaa51',-15,-6,29,2);b('#a04253',-13,-4,25,2);
  for(let i=-10;i<=10;i+=5)b('#ffdc95',i,-4,2,2);
  ctx.restore();
}

// A whale breaches in the Pacific. The last drops of spray fall back
// into the sea before the next breath, instead of looping continuously.
function whale(ctx,x,y,t){
  const {box:b,oval:o,poly:p,line:l}=brushes(ctx);
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  b('#0a4670',-22,1,45,3);b('#37acc6',-20,5,32);b(foam,-17,3,39);
  const up=Math.round(Math.sin(2*t)*2);
  p(ink,-6,-2,12,-4,17,up-10,12,up-12,11,up-16,18,up-15,20,up-13,25,up-17,30,up-17,27,up-10,21,up-8,19,0,-6,2);
  p('#5ea2db',1,-2,13,-3,19,up-10,14,up-12,13,up-14,20,up-11,25,up-15,28,up-15,25,up-11,20,up-9,17,-1);
  o(ink,-5,-4,14,8);o('#609ede',-5,-4,13,7);o('#a7d7eb',-8,-7,7,3);b('#ebfbff',-11,-9,5);
  b(ink,-13,-5,3,3);b('#fff',-13,-5);b('#ec85a0',-11,-2,4);b('#b2e2f7',-19,-2,5);
  b('#137ba4',-19,1,35,2);b(foam,-21,1,11);b('#68ece2',-5,1,20);
  for(let i=0;i<12;i++){
    const age=t%6-i*.043;if(age<0||age>1)continue;
    const dx=age*(i%2?1:-1)*(10+i*.65),dy=-11+age*(age*85-81+i);
    l(i%3?foam:'#68e6fa',-5+dx,dy,-5+dx*.91,dy+1,2);
  }
  ctx.restore();
}

export function currents(ctx,t){
  const {box:b,star}=brushes(ctx),mx=(ctx.canvas.width-WIDTH)/2,my=(ctx.canvas.height-HEIGHT)/2;
  // Deliberately keep moving silhouettes in the negative space around the routes.
  for(const [x,y,size] of [[30-mx*.45,179,26],[160,327,24],[340,385,18],[618,35,22],[830+mx*.5,229,24],[628,381+my*.4,28],[315,193,15]]){
    cloud(ctx,x+Math.sin(t*.22+y)*11,y+Math.sin(t*.51+x)*2,size);
  }
  whale(ctx,102+Math.sin(t*.28)*16,251+Math.sin(t*2.4),t);
  brig(ctx,423+Math.sin(t*.27)*21,314,t);
  for(let i=0;i<56;i++){
    const x=(i*237)%Math.round(880+mx*2)-mx,y=i%3?384-i%6*6+my*.35:20-my*.6;
    const s=Math.sin(t*1.45+i*3.4);
    if(s>.89)star('#9ff5ed',x,y,Math.round((s-.89)*24));
    else b('#84e8ff66',x,y,2+s);
  }
}
