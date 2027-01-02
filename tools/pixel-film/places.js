import { brushes } from '../../pixel.js';
import { layer, randomFrom } from '../../art.js';

/** Native 640×360 scenic drawings; every playable surface is y=300.
 * street(ctx,t,{travel=0}={}) scrolls foreground buildings and paving 1:1.
 * garden(ctx,t) is a sheltered temple courtyard with space x120…520 to act.
 * rooftops(ctx,t,{travel=0,gap=null}={}) draws the roof on either side of
 * gap={left,right}, exposing a fully opaque deep city inside that opening.
 * All art uses integer pixel brushes; cached plates, no transforms or blur.
 */
const W=640,H=360,FLOOR=300;
const P={ink:'#271e39',plum:'#34243b',deep:'#442a4b',purple:'#67416e',mauve:'#a15d84',rose:'#d47b91',coral:'#ee8c84',clay:'#bb655e',terracotta:'#db826a',peach:'#ffb98b',gold:'#ffd291',cream:'#fff0b5',teal:'#207c83',mint:'#61b9a3'};
const round=Math.round,mod=(n,d)=>((n%d)+d)%d;
const cache={};
function plate(width,paint){const c=layer(width,H);c.imageSmoothingEnabled=false;paint(c);return c.canvas;}
function scroll(ctx,img,d){const x=-round(mod(d,img.width));for(let u=x;u<W;u+=img.width)ctx.drawImage(img,u,0);}
function mix(a,b,u){return 'rgb('+[1,3,5].map(i=>round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u)).join(',')+')';}
function bandSky(ctx,stops){const {box:b}=brushes(ctx);for(let y=0;y<H;y++){let i=0;while(i<stops.length-2&&y>stops[i+1][0])i++;const u=Math.max(0,Math.min(1,(y-stops[i][0])/(stops[i+1][0]-stops[i][0])));b(mix(stops[i][1],stops[i+1][1],round(u*18)/18),0,y,W,1);}}
function cloud(ctx,x,y,w,h,deep=false){
 const {box:b}=brushes(ctx),col=deep?['#d8a8b4','#b582aa','#956d9e']:['#fff0b6','#ffd49d','#f3ab94'];
 for(let n=0;n<w;n+=2){const u=n/w,m=Math.sin(Math.PI*u)**.5*(.62+.22*Math.sin(u*18)+.1*Math.cos(u*39));const rise=Math.max(2,round(h*m/2)*2);b(col[0],x+n,y-rise,2,rise);if(rise>4)b(col[1],x+n,y-rise+2,2,rise-2);if(rise>10)b(col[2],x+n,y-rise+7,2,rise-7);}
 b(col[1],x+w*.13,y+3,w*.68,1);b(col[0],x+w*.31,y+6,w*.4,1);
}
function cable(ctx,x1,y1,x2,y2,sag=8,col=P.plum){const {box:b}=brushes(ctx);for(let x=0;x<=x2-x1;x++){const u=x/(x2-x1);b(col,x1+x,y1+(y2-y1)*u+4*sag*u*(1-u),1,1);}}
function windows(ctx,x,y,w,h,cols=3,rows=2,{warm=true,frame=P.plum,light='#ffd293'}={}){
 const {box:b}=brushes(ctx);b(frame,x-2,y-2,w+4,h+4);b(warm?light:'#b89aa4',x,y,w,h);b(warm?'#fff1b7':'#e6b7ad',x+1,y,w-2,2);
 for(let n=1;n<cols;n++){const u=round(x+n*w/cols);b(frame,u,y,2,h);b('#b77a78',u+2,y,1,h);}
 for(let n=1;n<rows;n++)b(frame,x,y+round(n*h/rows),w,2);
 if(warm){b('#ffe9ab',x+3,y+4,Math.max(2,round(w/cols)-5),h/rows-7);b('#e7a574',x+w-6,y+4,3,h-6);}
}
function wood(ctx,x,y,w,h,base='#6c394e'){
 const {box:b}=brushes(ctx);b(base,x,y,w,h);for(let n=0;n<w;n+=12){b(P.plum,x+n,y,1,h);b('#955368',x+n+2,y+1,1,h-2);}b('#b27177',x,y,w,1);
}
function tiledRoof(ctx,x,y,w,{body='#4a304f',lit='#a5667b',edge='#e49a85'}={}){
 const {box:b,line:l}=brushes(ctx);
 b(P.ink,x,y,w,6);b(body,x+3,y-10,w-6,10);b(body,x+8,y-17,w-16,7);b(lit,x+9,y-17,w-18,1);
 for(let u=x+7;u<x+w-4;u+=13){l(lit,u+3,y-14,u-2,y-2);b('#34243b',u+1,y-8,1,5);b(edge,u-2,y,7,1);}
 b(edge,x+2,y,w-4,2);b('#8d4e67',x+3,y+3,w-6,2);b(P.ink,x-4,y-5,8,7);b(P.ink,x+w-4,y-5,8,7);b(lit,x-3,y-4,6,1);b(lit,x+w-3,y-4,6,1);
}
function sign(ctx,x,y,w,h,{bg='#d65566',ink=P.cream,horizontal=false}={}){
 const {box:b,line:l}=brushes(ctx);b(P.ink,x-2,y-2,w+4,h+4);b(bg,x,y,w,h);b('#ffcf9a',x+1,y,w-2,1);b('#7e3757',x+w-2,y+2,2,h-2);
 const count=horizontal?Math.floor((w-18)/20):Math.floor((h-8)/16);
 for(let n=0;n<count;n++){
  const u=horizontal?x+(w-(count-1)*20)/2+n*20:x+round(w/2),v=horizontal?y+round(h/2)-3:y+8+n*16;
  if(n%3===0){b(ink,u-4,v-2,9,1);b(ink,u-4,v+2,9,1);b(ink,u-4,v+6,9,1);b(ink,u,v-4,1,13);}
  if(n%3===1){b(ink,u-4,v-3,9,1);b(ink,u-3,v-2,1,9);b(ink,u+3,v-2,1,9);b(ink,u-3,v+6,7,1);b(ink,u-2,v+1,5,1);}
  if(n%3===2){b(ink,u-4,v,9,1);b(ink,u,v-4,1,12);b(ink,u-3,v+4,7,1);l(ink,u-1,v+2,u-5,v+8);l(ink,u+1,v+2,u+5,v+8);}
 }
}
function pot(ctx,x,y,{wide=19,flower=false,seed=4}={}){
 const {box:b,line:l}=brushes(ctx),rng=randomFrom(seed);
 b(P.ink,x,y-17,wide,17);b('#a95457',x+1,y-16,wide-2,16);b('#ed9478',x+2,y-16,wide-4,3);b('#75334b',x+wide-5,y-12,3,11);b('#f3ac85',x+3,y-11,1,7);
 for(let n=0;n<7;n++){const px=round(x+2+rng()*(wide-4)),py=round(y-20-rng()*23);l('#3b515c',x+wide/2,y-17,px,py,2);b('#47776c',px-4,py,8,5);b('#7eaa86',px-4,py,5,2);if(flower){b('#d55d80',px-3,py-3,6,5);b('#ffb0a7',px-2,py-3,3,2);}}
}
function lantern(ctx,x,y,t,n=0,size=1){
 const {box:b}=brushes(ctx),u=x+round(Math.sin(t*1.5+n*.8)),w=round(13*size),h=round(19*size),r=round(w/2);
 b(P.plum,x,y,1,5);b(P.plum,u-r+2,y+4,w-4,2);b('#7b344b',u-r,y+6,w,h-3);b(n%3===1?'#ffd58b':'#ec7668',u-r+1,y+6,w-2,h-3);b('#ffe6a1',u-r+3,y+7,2,h-5);b('#c24c5f',u+r-3,y+8,1,h-7);
 b('#bf5a5c',u-r+1,y+11,w-2,1);b('#d1685f',u-r+1,y+17,w-2,1);b(P.plum,u-r+2,y+h+3,w-4,2);b('#de9877',u,y+h+5,1,4);
}
function petals(ctx,t,{seed=4,count=15,top=28}={}){const {box:b}=brushes(ctx),rng=randomFrom(seed);for(let i=0;i<count;i++){const x=mod(rng()*680-t*(8+rng()*14)+Math.sin(t*.8+i)*4,680)-20,y=top+mod(rng()*(H-top)+t*(4+rng()*6),H-top);b(i%3?'#f8a1ac':'#ffe2b4',x,y,i%5===0?2:1,1);}}
function paving(ctx,width=W,{base='#80516a',light='#d78f83',edge='#ffd19a'}={}){
 const {box:b}=brushes(ctx);b(edge,0,300,width,2);b(light,0,302,width,4);b(base,0,306,width,54);b('#50334f',0,352,width,8);b('#a56a7d',0,351,width,1);
 for(let row=0;row<4;row++){const y=308+row*11;b('#653d58',0,y,width,1);for(let x=-32+(row%2)*32;x<width;x+=64){b('#653d58',x,y,1,11);b('#9e6678',x+2,y+1,19,1);if((round((x+32)/64)+row)%4===1)b('#875970',x+3,y+3,45,5);}}
 b('#4a304a',105,333,36,10);b('#bd7b7c',106,332,34,1);for(let x=109;x<139;x+=5)b('#8e5f72',x,335,2,5);
}

function shoppingSky(ctx){bandSky(ctx,[[0,'#605a9c'],[94,'#b17da7'],[178,'#efa197'],[270,'#ffd39c'],[360,'#eaa48d']]);cloud(ctx,440,119,143,18,true);cloud(ctx,-20,142,113,20);}
function shoppingDistant(ctx){
 const {box:b,line:l}=brushes(ctx);b('#c58294',0,224,640,76);
 for(const [x,y,w]of [[0,190,39],[43,164,30],[78,183,44],[127,150,33],[165,175,47],[217,161,38],[260,185,33],[298,151,35],[338,172,49],[392,181,37],[434,163,43],[482,184,44],[532,152,33],[570,180,36],[612,163,31]]){
  b('#c27e96',x,y,w,300-y);b('#e8a997',x+1,y,w-1,1);b('#a86b8e',x,y,5,300-y);for(let a=x+10;a<x+w-4;a+=10)for(let v=y+9;v<286;v+=14)b('#a96d8d',a,v,3,6);if(w>40){b('#b77790',x+8,y-7,20,7);b('#e8a997',x+9,y-7,18,1);}}
 l('#b17a90',0,256,640,256);b('#edb297',0,273,640,2);
}
function shop(ctx,x,{variant=0,w=174,top=88}={}){
 const {box:b,line:l}=brushes(ctx),v=variant%4;
 const wall=['#c37b70','#b78b86','#935d7f','#a78286'][v];
 const edge=['#f7b78b','#eec4a0','#d59191','#edb79c'][v];
 b(P.plum,x,top,w,300-top);b(wall,x+5,top+5,w-10,295-top);b(edge,x+6,top+5,w-12,3);b('#764158',x+w-22,top+9,17,291-top);
 tiledRoof(ctx,x-5,top,w+10,{edge});
 // Upper floor: framed plaster, paper screens, a projecting wooden balcony.
 windows(ctx,x+18,top+23,w-53,54,3,2,{warm:v!==2,frame:'#573047',light:'#ffc985'});
 b('#4b2c44',x+8,top+87,w-16,12);b('#c17b77',x+10,top+87,w-20,1);
 for(let u=x+16;u<x+w-10;u+=17){b('#5a3049',u,top+79,3,20);b('#d19480',u,top+80,1,15);}
 b('#5b3048',x+4,top+100,w-8,6);b('#de937f',x+5,top+100,w-10,1);
 // Large shop fascia and alternating hand-sewn awning strips.
 const fasciaY=top+108,awningY=top+137;
 sign(ctx,x+16,fasciaY,w-35,22,{bg:v%2?'#207880':'#bc4e5b',horizontal:true});
 b(P.ink,x+1,awningY,w-2,6);b(v%2?'#57aa9b':'#f28b76',x+3,awningY,w-6,3);
 for(let u=x+4;u<x+w-6;u+=18){b(v%2?'#287c80':'#ffe0a3',u,awningY+5,16,15);b(v%2?'#195662':'#cf766b',u+14,awningY+6,2,17);b(v%2?'#3d958e':'#f3ae88',u,awningY+18,15,3);}
 const doorY=awningY+26,doorH=300-doorY-12;
 wood(ctx,x+7,doorY,w-14,300-doorY,'#61334b');
 windows(ctx,x+17,doorY+6,round(w*.34),doorH-7,3,2,{light:'#ffd38b'});
 windows(ctx,x+round(w*.48),doorY+6,round(w*.32),doorH-7,3,2,{light:v%2?'#ffdf99':'#f5b67b'});
 b('#e0a17f',x+12,289,w-26,3);b('#9a5060',x+10,292,w-22,8);b('#f6b889',x+13,292,w-28,1);
 if(v%2){sign(ctx,x+w-21,top+26,15,47,{bg:'#e2776d'});b('#ddb093',x+9,top+17,4,9);}else{sign(ctx,x+w-20,top+25,14,52,{bg:'#236f79'});}
 pot(ctx,x+w-30,300,{wide:20,flower:v===0,seed:33+v});
 // Roof duct, eave hooks, cloth stitch and a little ceramic bowl at the sill.
 b('#63405b',x+24,top-25,21,8);b('#c08b87',x+25,top-25,19,1);b(P.plum,x+29,top-31,11,6);
 b(P.cream,x+37,289,15,1);b('#ad676d',x+39,290,11,3);
 for(let u=x+7;u<x+w-5;u+=18)b('#ffd2a0',u,awningY+2,5,1);
}
function streetBlock(ctx,offset=0,alternate=false){
 const {box:b,line:l}=brushes(ctx);
 shop(ctx,offset-19,{variant:alternate?3:0,w:193,top:alternate?106:91});
 // A narrow restaurant in teal is lower, exposing an antenna and sky.
 shop(ctx,offset+196,{variant:alternate?0:1,w:158,top:alternate?84:122});
 shop(ctx,offset+383,{variant:alternate?1:2,w:197,top:alternate?113:71});
 // Little side alley and far-lit stair between the timber buildings.
 b('#4a3153',offset+174,211,22,89);b('#83536c',offset+177,214,18,86);
 for(let y=254;y<300;y+=8){b('#bf7b7d',offset+177,y,18,2);b('#5b3754',offset+177,y+2,18,5);}
 b('#5b3c5b',offset+354,178,29,122);b('#a16b7c',offset+356,182,25,118);
 b('#d49187',offset+359,210,18,21);b('#f2ba90',offset+361,212,14,17);b('#8b556d',offset+368,213,1,15);
 for(let y=268;y<300;y+=8){b('#d39783',offset+356,y,26,1);b('#74435f',offset+356,y+2,26,6);}
 // A restrained utility pole and its meter, both behind the actors.
 b(P.ink,offset+607,50,5,250);b('#9b627d',offset+608,51,1,248);b(P.ink,offset+594,69,31,3);b('#b97a88',offset+595,69,29,1);
 for(const u of [597,604,617,623]){b(P.ink,offset+u,62,2,7);b('#d49491',offset+u,62,1,2);}
 b('#52314e',offset+600,174,8,19);b('#a46e7d',offset+600,175,1,16);
 cable(ctx,offset,58,offset+610,71,19,'#704365');cable(ctx,offset,64,offset+610,77,19,'#704365');
 l('#442b46',offset+579,195,offset+606,184);l('#ad7381',offset+580,195,offset+606,185);
 pot(ctx,offset+583,300,{wide:19,seed:19});
}
function streetGround(ctx){paving(ctx,256,{base:'#75445f',light:'#c97c75',edge:'#ffd49a'});const {box:b}=brushes(ctx);b('#9d676f',13,308,49,3);b('#985f6d',183,312,46,2);b('#b87c7a',39,322,24,1);}
function getStreet(){return cache.street??={sky:plate(W,shoppingSky),cloud:plate(W,c=>cloud(c,200,69,145,24)),far:plate(W,shoppingDistant),shops:plate(1280,c=>{streetBlock(c,0);streetBlock(c,640,true);}),ground:plate(256,streetGround)};}
export function street(ctx,t,{travel=0}={}){
 const p=getStreet();ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(p.sky,0,0);scroll(ctx,p.cloud,t*.8+travel*.025);scroll(ctx,p.far,travel*.13);scroll(ctx,p.shops,travel);scroll(ctx,p.ground,travel);
 for(let base=-round(mod(travel,640));base<W;base+=640){lantern(ctx,base+181,205,t,1,.9);lantern(ctx,base+366,221,t,2,.75);lantern(ctx,base+591,249,t,3,.8);}
 petals(ctx,t,{seed:36,count:15,top:39});ctx.restore();
}

function tree(ctx,x,y,{seed=8,scale=1}={}){
 const {box:b,line:l}=brushes(ctx),rng=randomFrom(seed);
 const xx=v=>x+v*scale,yy=v=>y+v*scale;
 // Irregular forked trunk. Light picks out one side and the joints remain dark.
 l('#3e2944',xx(0),yy(185),xx(-9),yy(93),9*scale);l('#8e526d',xx(1),yy(184),xx(-8),yy(92),3*scale);
 l('#3e2944',xx(-7),yy(116),xx(-51),yy(57),6*scale);l('#3e2944',xx(-6),yy(105),xx(39),yy(40),6*scale);
 l('#3e2944',xx(-32),yy(78),xx(-93),yy(51),4*scale);l('#3e2944',xx(18),yy(71),xx(79),yy(45),4*scale);
 l('#8e526d',xx(-31),yy(77),xx(-89),yy(51),1);l('#8e526d',xx(17),yy(70),xx(76),yy(45),1);
 // Scalloped blossom islands, with grouped highlights rather than noise.
 const masses=[[-84,44,48,22],[-55,19,60,25],[-19,3,60,25],[22,13,67,29],[65,35,51,27],[-110,64,49,23],[-58,53,61,27],[-5,44,72,27],[41,66,63,25],[-76,83,53,24],[-17,81,61,27],[91,66,38,21]];
 for(const [a,z,w,h]of masses){
  const u=xx(a),v=yy(z),ww=round(w*scale),hh=round(h*scale);
  for(let n=0;n<ww;n+=2){const k=n/ww,rise=round(Math.sin(Math.PI*k)**.3*hh*(.83+.1*Math.sin(k*17)));b('#5d2d54',u+n,v+hh-rise+4,2,rise);b('#a54372',u+n,v+hh-rise+1,2,Math.max(2,rise-3));b('#db678b',u+n,v+hh-rise,2,Math.max(2,rise*.63));if(k>.15&&k<.76)b('#ff9ca7',u+n,v+hh-rise+1,2,2);}
  for(let n=0;n<3;n++){const px=u+ww*(.2+n*.24),py=v+hh*.34+rng()*3;b('#ffc6b2',px,py,round(6*scale),2);b('#ed819b',px+2,py+4,round(9*scale),2);}
 }
}
function gardenSky(ctx){bandSky(ctx,[[0,'#5a5993'],[90,'#aa7ca7'],[190,'#e89c9c'],[290,'#ffd5a7'],[360,'#e2a18f']]);cloud(ctx,307,140,150,16,true);}
function gardenShrub(ctx,x,y,w,h,{seed=3,far=false}={}){
 const {box:b}=brushes(ctx),rng=randomFrom(seed),colors=far?['#8e6c8e','#ab8d9e','#d4ada6']:['#4b3f61','#626b73','#91a88c'];
 for(let n=0;n<w;n+=2){const u=n/w,wave=Math.sin(Math.PI*u)**.3*(.71+.16*Math.sin(u*21)+.09*Math.cos(u*47)),rise=round(wave*h);b(colors[0],x+n,y-rise,2,rise);b(colors[1],x+n,y-rise+3,2,rise*.5);if(Math.sin(u*29)>.4)b(colors[2],x+n,y-rise+3,2,2);}
 for(let n=0;n<round(w/31);n++){const u=x+rng()*w,v=y-h*.24-rng()*h*.25;b(colors[1],u,v,7,2);}
}
function templeFar(ctx){
 const {box:b,line:l}=brushes(ctx);
 // Layered garden wall with a quiet temple hall far behind the acting plane.
 b('#ac8296',84,203,456,97);b('#e1af9f',85,204,454,3);b('#94708b',84,227,456,73);
 gardenShrub(ctx,110,225,137,48,{far:true,seed:82});gardenShrub(ctx,383,228,142,51,{far:true,seed:29});
 for(let x=96;x<538;x+=38){b('#ad8293',x,246,25,31);b('#c79b9c',x+1,247,23,1);}
 b('#ba8894',184,163,246,69);b('#efba9f',188,165,238,3);b('#986a83',184,202,246,30);
 for(let x=198;x<423;x+=35)windows(ctx,x,174,25,31,2,1,{warm:true,frame:'#ad8293',light:'#e8b49c'});
 tiledRoof(ctx,163,160,287,{body:'#7f6584',lit:'#ba8c9d',edge:'#edb39f'});
 b('#8e718b',238,121,124,17);b('#d7a7a3',239,121,122,1);b('#b78e9c',251,112,98,9);b('#eac0a9',252,112,96,1);
 // A deep open passage and repeating cedar columns give the hall thickness.
 b('#89647e',273,209,86,26);b('#b38b96',276,210,80,2);b('#6c536e',282,214,68,21);
 for(let x=191;x<431;x+=35){b('#8c627d',x,166,5,65);b('#d59d98',x,167,1,62);b('#b17b8c',x-3,227,11,4);}
 b('#e2ad9c',184,231,247,2);b('#956d83',179,234,256,5);b('#c99594',180,234,254,1);
 // Stone path recedes into the temple's garden opening.
 const p=brushes(ctx).poly;p('#c79a98',245,300,283,236,344,236,393,300);l('#e8b79d',246,300,284,237);l('#dfaa95',392,300,343,237);
 for(let y=248;y<300;y+=13)b('#b1828e',275-(y-248)*.4,y,80+(y-248)*.9,1);
 gardenShrub(ctx,131,291,111,38,{seed:63});gardenShrub(ctx,417,290,96,44,{seed:44});
}
function gardenDetails(ctx){
 const {box:b,line:l}=brushes(ctx);
 // Left torii: a dark tiled top over glowing vermilion and cedar joints.
 tiledRoof(ctx,-12,117,157,{body:'#3e2b49',lit:'#925b75',edge:'#df987f'});
 b(P.ink,8,124,15,176);b('#b53f50',10,125,11,174);b('#ef7864',11,126,3,170);b('#753044',18,126,3,169);
 b(P.ink,113,124,14,176);b('#b53f50',115,125,10,174);b('#f39273',116,126,3,169);
 b(P.ink,-3,153,139,10);b('#c24a52',0,154,133,7);b('#fa9e79',1,154,131,2);
 b(P.ink,58,125,22,24);b('#dfab81',60,127,18,20);b('#7a3c50',63,130,12,14);b(P.gold,67,132,4,1);b(P.gold,68,132,1,10);b(P.gold,65,137,7,1);
 b('#37253e',3,288,25,12);b('#945765',5,289,21,2);b('#37253e',108,288,24,12);b('#945765',110,289,20,2);
 cable(ctx,23,175,114,175,8,'#d2ad82');for(const x of [39,67,92]){b('#fff0c0',x,181,4,7);b('#fff0c0',x+3,187,5,5);b('#e3bd92',x+5,191,3,3);}
 // Right edge: a small teahouse, one warm window, teal cloth and stacked trays.
 b(P.plum,548,180,92,120);wood(ctx,553,187,87,113,'#67374e');tiledRoof(ctx,535,181,112,{body:'#53334e',lit:'#a86a7b',edge:'#f0ae87'});
 windows(ctx,560,199,62,38,4,2,{light:'#ffd08d'});b('#213a4c',552,247,88,4);b('#237b7f',554,251,86,18);b('#66b29f',554,251,86,2);
 for(let x=560;x<639;x+=20){b('#164b5b',x+15,253,2,17);b('#ffe1a4',x+4,257,6,1);b('#ffe1a4',x+6,255,1,8);}
 b('#f2b88b',549,279,91,3);b('#a25565',550,282,90,5);b('#432943',550,287,90,13);
 b('#ffd297',569,275,16,3);b('#a5696d',571,278,12,1);b('#b28875',600,269,20,9);b('#efd09d',600,268,20,2);
 sign(ctx,531,223,13,46,{bg:'#e5a477',ink:'#69354c'});
 // Thin balustrade is well behind the actors and catches the warm sky.
 b('#71435d',130,270,409,4);b('#dc9a84',130,270,409,1);for(let x=142;x<539;x+=43){b('#8e5c70',x,274,3,26);b('#d9947f',x,274,1,24);}
 // Low asymmetrical tree, strongest branches and darkest blossoms at right.
 tree(ctx,575,50,{seed:83,scale:1});pot(ctx,30,300,{wide:25,flower:true,seed:5});pot(ctx,505,300,{wide:22,seed:72});
 b(P.plum,154,286,43,14);b('#c68779',155,286,41,3);b('#7b475b',157,290,37,9);
}
function gardenGround(ctx){paving(ctx,W,{base:'#9b6475',light:'#cc8a7c',edge:'#ffd59a'});const {box:b}=brushes(ctx);b('#d99d85',213,304,209,3);b('#b57b7a',93,329,49,2);b('#a56b74',489,317,57,1);}
function getGarden(){return cache.garden??={sky:plate(W,gardenSky),cloud:plate(W,c=>cloud(c,99,103,132,20)),far:plate(W,templeFar),details:plate(W,gardenDetails),ground:plate(W,gardenGround)};}
export function garden(ctx,t){
 const p=getGarden();ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(p.sky,0,0);scroll(ctx,p.cloud,t*.7);ctx.drawImage(p.far,0,0);ctx.drawImage(p.details,0,0);ctx.drawImage(p.ground,0,0);
 cable(ctx,57,59,608,65,25,'#442943');for(const [n,x]of [91,166,246,328,411,490,568].entries()){const u=(x-57)/551,y=round(59+6*u+100*u*(1-u));lantern(ctx,x,y,t,n,.9);}
 lantern(ctx,139,180,t,8,.9);lantern(ctx,522,225,t,9,.8);petals(ctx,t,{seed:92,count:19,top:63});ctx.restore();
}

function citySky(ctx){const {oval:o,box:b}=brushes(ctx);bandSky(ctx,[[0,'#585a9b'],[100,'#ac7fae'],[200,'#f0a19e'],[300,'#ffd69a'],[360,'#e99b8c']]);o('#ffd98f',458,135,52,52);o('#fff0b2',458,134,49,49);b('#ffd89e',407,153,101,2);cloud(ctx,35,96,148,26,true);cloud(ctx,525,121,153,22);cloud(ctx,-20,187,161,24);}
function cityBuildings(ctx,width,level){
 const {box:b,line:l}=brushes(ctx),rng=randomFrom(774+level*91);
 const cols=[['#d88a9d','#bb7295','#ffc090'],['#a96689','#8f547d','#ec9b88'],['#694568','#4c3158','#b46c82'],['#3b2b4e','#2a223f','#88516e']][level];
 let x=-15;while(x<width){const w=round(13+level*6+rng()*(18+level*10)),y=round(211+level*21-rng()*(45+level*8)),side=Math.max(4,round(w*.21));
 b(cols[0],x,y,w,H-y);b(cols[1],x,y,side,H-y);b(cols[2],x+1,y,w-1,1);b(cols[2],x+w-1,y,1,14);
 if(rng()>.4){b(cols[0],x+4,y-6,w*.5,6);b(cols[2],x+5,y-6,w*.5-1,1);}if(rng()>.66){b(cols[1],x+7,y-15,1,15);b(cols[1],x+2,y-11,11,1);}
 for(let u=x+side+4;u<x+w-3;u+=level+7)for(let v=y+7;v<H;v+=level+10){const lit=rng()>.85;b(lit?(rng()>.5?'#ffd18a':'#ffaf92'):cols[1],u,v,level>1?4:3,level>1?5:4);if(lit)b('#ffe3a6',u,v,level>1?4:3,1);}
 if(level>1&&w>32){for(let v=y+24;v<H;v+=26){b(cols[1],x+2,v,w-4,3);b(cols[2],x+side+1,v,w-side-2,1);}if(rng()>.5){b('#37243e',x+w-11,y+16,7,27);b('#d76b7a',x+w-10,y+17,5,25);for(let n=0;n<5;n++)b('#ffd29a',x+w-9,y+20+n*4,3,1);}}
 if(level===3){b('#45304f',x+side+2,331,w-side-5,18);if(w>33){b('#d38c80',x+side+3,333,w-side-7,2);b('#ffcf87',x+side+6,339,5,9);}}
 x+=w+2;
 }
}
function tokyoTower(ctx){
 const {box:b,line:l}=brushes(ctx),x=315,y=100,c='#a6557e';b(c,x,y,1,25);b('#ffe1a1',x,y,1,3);b(c,x-1,y+12,3,6);
 for(let n=0;n<12;n++){const v=y+22+n*8,a=round(1+n*n*.14),z=round(1+(n+1)**2*.14);l(c,x-a,v,x-z,v+8,2);l(c,x+a,v,x+z,v+8,2);l(c,x-a,v,x+z,v+8);l(c,x+a,v,x-z,v+8);b(c,x-a,v,a*2+1,1);l('#f6ae8c',x+a+2,v,x+z+2,v+8);}
 for(const [v,r]of [[133,7],[168,12]]){b('#773e67',x-r,v,r*2+2,7);b('#e18a83',x-r,v,r*2+2,2);for(let n=-r+2;n<r;n+=4)b('#ffd18f',x+n,v+4,2,2);}
}
function cityRail(ctx){const {box:b,line:l}=brushes(ctx);b('#563451',0,278,W,6);b('#d88b8b',0,278,W,1);b('#ffba91',0,281,W,1);b('#36223f',0,285,W,4);for(let x=22;x<W;x+=76){b('#36223f',x,289,6,71);b('#93566f',x+4,290,1,70);l('#36223f',x+3,321,x-31,290,4);l('#8d4e68',x+4,318,x-29,290);l('#36223f',x+3,321,x+36,290,4);}}
function roofGround(ctx){const {box:b,line:l}=brushes(ctx);b('#ffe1a2',0,300,256,2);b('#e89579',0,302,256,6);b('#ae5267',0,308,256,4);b('#5c2e4b',0,312,256,4);b('#32213f',0,316,256,44);b('#96556d',0,316,256,2);for(let x=-4;x<256;x+=32){l('#a94d61',x+7,302,x+2,308);b('#733149',x+2,309,2,3);b('#ffd39b',x+11,304,9,1);b('#5a2e4d',x+3,322,29,10);b('#ba7180',x+4,322,27,1);b('#cd8b8e',x+7,325,2,2);b('#cd8b8e',x+26,325,2,2);}for(let x=24;x<256;x+=78){b('#211b31',x,335,8,25);b('#94516f',x+6,336,1,24);l('#211b31',x+4,359,x-18,337,4);l('#74415f',x+4,356,x-16,337);}}
function getRooftop(){return cache.rooftop??={sky:plate(W,citySky),cloud:plate(W,c=>cloud(c,239,143,129,23)),far:plate(1280,c=>cityBuildings(c,1280,0)),tower:plate(W,tokyoTower),middle:plate(1280,c=>cityBuildings(c,1280,1)),near:plate(1280,c=>cityBuildings(c,1280,2)),close:plate(1280,c=>cityBuildings(c,1280,3)),rail:plate(W,cityRail),ground:plate(256,roofGround)};}
function train(ctx,t,travel){const {box:b}=brushes(ctx),front=round(mod(499-t*39-travel*.2,1040)-280);for(let n=0;n<5;n++){const x=front+n*62;b('#4b3151',x+2,256,58,21);b('#f1b394',x+3,257,56,3);b('#c77f89',x+2,260,58,13);b('#ffd392',x+1,271,60,3);b('#95546e',x+1,274,60,3);for(let k=0;k<7;k++){b('#795071',x+5+k*8,261,6,7);b('#ffe2a0',x+5+k*8,261,6,5);b('#fff0bb',x+5+k*8,261,6,1);if((n+k)%3===0)b('#947088',x+7+k*8,264,2,2);}b('#34243f',x+10,277,7,3);b('#34243f',x+45,277,7,3);}}
export function rooftops(ctx,t,{travel=0,gap=null}={}){
 const p=getRooftop();ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(p.sky,0,0);scroll(ctx,p.cloud,t*.9+travel*.025);scroll(ctx,p.far,travel*.07);ctx.drawImage(p.tower,-round(travel*.08),0);scroll(ctx,p.middle,travel*.13);scroll(ctx,p.near,travel*.23);scroll(ctx,p.close,travel*.31);ctx.drawImage(p.rail,0,0);train(ctx,t,travel);
 if(gap){for(const [left,right]of [[0,Math.min(W,gap.left)],[Math.max(0,gap.right),W]]){if(right<=left)continue;ctx.save();ctx.beginPath();ctx.rect(round(left),300,round(right-left),60);ctx.clip();scroll(ctx,p.ground,travel);ctx.restore();}const {box:b}=brushes(ctx);if(gap.left>0&&gap.left<W){b('#211b31',gap.left-3,303,4,57);b('#cb8d83',gap.left-2,304,1,55);}if(gap.right>0&&gap.right<W){b('#211b31',gap.right,303,4,57);b('#c98b82',gap.right+1,304,1,55);}}
 else scroll(ctx,p.ground,travel);
 petals(ctx,t,{seed:73,count:12,top:47});ctx.restore();
}
