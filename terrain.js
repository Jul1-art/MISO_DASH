import { layer, randomFrom } from './art.js';
import { brushes } from './pixel.js';

// The original 440 × 210 chart, sampled at twice its native resolution.
// Keep rounding in the same order as the pins on the chart.
export const WIDTH=880,HEIGHT=420;
export const project=(lon,lat)=>[2*Math.round(220+1.21*lon),2*Math.round(115-1.22*lat)];

// Coastlines sketched in degrees, in the same coordinate system as the levels.
const land = [
  [-168,66,-160,71,-141,70,-136,68,-120,70,-109,68,-102,69,-95,71,-90,64,-96,60,-94,56,-84,54,-81,51,-78,54,-79,60,-74,63,-67,59,-63,61,-58,55,-55,51,-64,50,-70,47,-60,47,-65,44,-70,44,-71,41,-74,40,-76,36,-82,31,-80,25,-83,26,-84,30,-90,29,-97,27,-96,20,-92,18,-90,22,-86,21,-88,17,-82,15,-84,11,-80,9,-77,9,-77,7,-83,8,-86,11,-95,16,-103,18,-108,23,-112,28,-116,32,-110,22,-114,24,-117,31,-123,37,-124,47,-128,51,-130,55,-137,59,-145,61,-151,57,-164,54,-159,59,-165,61],
  [-77,9,-71,12,-63,10,-60,8,-54,5,-51,2,-48,0,-42,-2,-35,-6,-35,-11,-39,-17,-40,-22,-48,-25,-50,-31,-57,-37,-62,-40,-65,-48,-68,-52,-64,-55,-71,-55,-75,-50,-73,-40,-71,-32,-70,-20,-76,-15,-81,-5,-79,2],
  [-17,21,-13,27,-9,30,-6,36,3,37,11,37,11,33,21,31,24,32,32,31,35,25,42,12,51,12,47,5,43,0,40,-6,40,-15,35,-20,35,-25,29,-32,20,-35,16,-29,12,-18,13,-11,10,-6,9,2,9,5,1,6,-6,5,-11,6,-17,14],
  [-10,36,-9,43,-2,44,-5,48,2,51,9,54,9,58,13,56,14,53,23,55,26,60,30,60,23,65,19,61,16,56,10,55,5,59,9,64,20,69,29,71,44,67,39,63,48,67,67,68,71,73,81,73,84,70,100,76,115,74,130,71,143,72,154,69,170,70,179,67,177,62,166,61,158,51,155,55,160,61,150,60,141,54,142,49,134,43,129,41,129,35,126,35,124,40,120,38,123,33,121,29,117,24,109,21,106,16,108,11,106,9,101,13,100,7,104,2,102,1,98,7,97,16,92,22,87,21,81,16,79,9,77,7,72,17,67,23,61,25,57,26,50,30,49,27,56,25,60,21,52,16,45,13,43,16,39,21,35,29,33,31,36,36,30,36,26,39,23,38,23,36,20,40,14,45,17,40,16,38,14,38,9,44,4,43,-1,37],
  [113,-22,116,-19,124,-15,130,-12,136,-12,140,-17,143,-12,147,-18,153,-26,151,-34,146,-39,138,-35,132,-32,123,-34,115,-34],
  [-74,77,-63,81,-44,83,-23,81,-14,76,-22,71,-26,68,-41,62,-47,60,-53,65,-55,74],
  [-88,72,-79,74,-69,71,-65,66,-67,62,-74,65,-82,69], [-120,74,-110,77,-103,74,-110,71],[-95,80,-78,82,-81,76,-92,75],
  [-8,58,-2,59,0,55,2,52,-4,50,-6,54],[-11,54,-8,56,-6,52,-10,51],[-24,66,-16,67,-13,64,-20,63],
  [130,32,134,35,139,37,141,41,143,39,140,34,135,33,131,30],[140,44,143,46,146,43,142,41],
  [48,-13,50,-16,47,-25,44,-24,44,-18],[95,5,100,3,106,-6,102,-5],[105,-6,114,-7,116,-9,108,-8],
  [109,2,117,7,119,1,116,-4,110,-3],[120,18,123,17,123,11,120,14],[123,10,126,9,126,6,123,7],
  [131,-1,139,-2,149,-6,151,-10,143,-8,134,-5],[145,-41,149,-41,147,-44],
  [173,-35,178,-38,175,-41],[173,-41,172,-45,167,-47,168,-44],[-85,22,-79,23,-74,20,-78,20]
];


// Rasterise a hand-edged coastline once. A chamfer transform gives both the
// continental shelf and the raised cliffs their staggered pixel contours.
function coastline(){
  const mask=layer(WIDTH,HEIGHT),{poly}=brushes(mask);
  const rng=randomFrom(2691);
  for(const points of land){
    const coast=[];
    for(let i=0;i<points.length;i+=2){
      const [x,y]=project(points[i],points[i+1]);
      const [u,v]=project(points[(i+2)%points.length],points[(i+3)%points.length]);
      const steps=Math.ceil(Math.hypot(u-x,v-y)/4);
      coast.push(x,y);
      for(let j=1;j<steps;j++)coast.push(x+(u-x)*j/steps+rng()*3-1.5,y+(v-y)*j/steps+rng()*3-1.5);
    }
    poly('#fff',...coast);
  }
  const n=WIDTH*HEIGHT,alpha=mask.getImageData(0,0,WIDTH,HEIGHT).data;
  const isLand=new Uint8Array(n),d=new Uint8Array(n).fill(96);
  for(let i=0;i<n;i++)isLand[i]=alpha[i*4+3]?1:0;
  for(let i=WIDTH+1;i<n-WIDTH-1;i++){
    if(i%WIDTH===0||i%WIDTH===WIDTH-1)continue;
    const a=isLand[i];
    if(a!==isLand[i-1]||a!==isLand[i+1]||a!==isLand[i-WIDTH]||a!==isLand[i+WIDTH])d[i]=0;
    else d[i]=Math.min(d[i],d[i-1]+3,d[i-WIDTH]+3,d[i-WIDTH+1]+4,d[i-WIDTH-1]+4);
  }
  for(let i=n-WIDTH-2;i>WIDTH;i--){
    if(i%WIDTH===0||i%WIDTH===WIDTH-1)continue;
    d[i]=Math.min(d[i],d[i+1]+3,d[i+WIDTH]+3,d[i+WIDTH-1]+4,d[i+WIDTH+1]+4);
  }
  for(let i=0;i<n;i++)d[i]=Math.floor(d[i]/3);
  return {isLand,d};
}

const meadow=[0xd6ed74,0xb6e563,0x89d362,0x67be65,0x4eb56d];
const steppe=[0xffe485,0xfbd76e,0xe9c164,0xb6cf61,0x96ca59];
const desert=[0xffed9a,0xffd372,0xffbd65,0xf4a459,0xe38958];
const ice=[0xffffff,0xebffff,0xd1f6ff,0xb3def8,0x93c8ef];
const taiga=[0xb4ea95,0x83d779,0x60c67b,0x46b778,0x2ba37e];
const jungle=[0xa4e858,0x7bdb5a,0x4cc865,0x28b46e,0x219b6c];

function biome(x,y,z){
  const v=y+z*4;
  if(v<68||x>275&&x<404&&v<85||y>345)return ice;
  if(v<97&&x<824)return taiga;
  if(x>391&&x<588&&v>146&&v<198||
     x>707&&v>269&&v<312||x>152&&x<212&&v>142&&v<181||
     x>597&&x<707&&v>113&&v<137)return desert;
  if(x>391&&x<578&&v>137&&v<208||x>540&&x<711&&v>102&&v<148||
     x>714&&v>259||x>465&&x<518&&v>263&&v<300||x<219&&v>133&&v<186)return steppe;
  if(v>207&&v<263&&x<572||v>189&&v<251&&x>660)return jungle;
  return meadow;
}

// Quantised broad light and dark terraces, with a soft shelf beneath the
// opaque island. The edge at the south of each landmass shows a cutaway
// of basalt, clay and turf. The sea remains fully transparent beyond it.
function relief(map,isLand,d){
  const img=map.createImageData(WIDTH,HEIGHT),p=img.data;
  const shelf=[0xe7fff9,0x92fff0,0x51edf0,0x3fdfdb,0x3fdfdb,0x24d4d4,0x24ced5,0x15b9d2,0x15b9d2,0x28c8d7,0x15a9cc];
  const fades=[255,220,198,178,156,139,111,96,81,67,56,44,34,24,13,8];
  const cliff=[0xe19d5e,0xc6785a,0xa35756,0x784561,0x513966,0x304675,0x97ffe9];
  const glacier=[0x9ddaf6,0x75c0e7,0x519dd7,0x3f7ebd,0x3563a3,0x2c5489,0xd8ffff];
  for(let i=0;i<isLand.length;i++){
    const x=i%WIDTH,y=Math.floor(i/WIDTH),depth=d[i];
    if(depth>=16&&!isLand[i])continue;
    let color,opacity=255;
    const t=Math.sin(x*.097+y*.06)+.6*Math.cos(x*.13-y*.24)+.48*Math.sin(x*.03-y*.33);
    const z=t+.25*Math.sin(x*.4+y*.25);
    const zone=biome(x,y,z);
    if(!isLand[i]){
      // Cast on the surface below, so the shelf fits the peninsula as well.
      let step=0;
      for(let j=1;j<=7;j++)if(isLand[i-j*WIDTH]){step=j;break}
      if(step){
        const shade=(x>>1)%5===0&&step<=4?1:0;
        color=(zone===ice?glacier:cliff)[step-1+shade];
      }else{
        const band=depth<3?depth:Math.max(2,depth+Math.round(t*1.6));
        color=shelf[Math.min(band,shelf.length-1)];opacity=fades[band]||0;
      }
    }else if(depth===0)color=zone===ice?0xffffff:0xfff5b6;
    else if(depth===1)color=zone===ice?0xe0ffff:0xffdd79;
    else if(depth===2&&zone!==ice)color=zone===desert?0xffc467:0xd5eb70;
    else color=zone[z< -1.4?0:z<-.6?1:z<.33?2:z<1.26?3:4];
    const k=4*i;p[k]=color>>16;p[k+1]=(color>>8)&255;p[k+2]=color&255;p[k+3]=opacity;
  }
  map.putImageData(img,0,0);
}

export function geography(){
  const map=layer(WIDTH,HEIGHT),{isLand,d}=coastline();
  const {box:b,oval:o,poly:p,line:l}=brushes(map);
  const random=randomFrom(78032),rnd=k=>Math.floor(random()*k);
  const inland=(x,y,r=4)=>isLand[y*WIDTH+x]&&d[y*WIDTH+x]>=r;
  relief(map,isLand,d);
  const riverBed='#2980aa',water='#5ae0ec';
  function river(...points){
    const path=[];
    for(let j=2;j<points.length;j+=2){
      const x=points[j-2],y=points[j-1],u=points[j],v=points[j+1];
      const steps=Math.floor(Math.hypot(u-x,v-y)/5);
      path.push(x,y);
      for(let k=1;k<steps;k++)path.push(x+(u-x)*k/steps+rnd(3)-1,y+(v-y)*k/steps+rnd(3)-1);
    }
    path.push(...points.slice(-2));
    for(const [color,dy,width] of [['#fff5a4',1,3],[riverBed,0,3],[water,0,2]]){
      for(let i=2;i<path.length;i+=2)l(color,path[i-2],path[i-1]+dy,path[i],path[i+1]+dy,width);
    }
  }
  function lake(x,y,w,h){
    o('#d4ef87',x,y+1,w+1,h+1);o(riverBed,x,y,w,h);o('#32bce1',x,y+1,w-1,h-1);
    b('#adffed',x-w*.55,y,w*.53);b('#72f2ec',x+1,y+1,w*.5);
  }
  // Major waterways and basins, from source to estuary.
  river(182,111,194,115,199,123,207,126,213,133,214,146,221,158);
  river(215,125,220,118,217,109,225,104);lake(225,114,8,4);lake(237,117,4,5);lake(218,123,3,6);
  river(257,227,270,232,281,231,289,237,303,232,315,232);
  river(283,250,284,242,290,236);river(297,221,294,227,302,232);
  river(301,273,299,284,305,289,303,297,300,314);
  river(519,226,511,216,511,195,515,184,513,169,515,155);
  river(535,209,527,208,512,196);lake(519,228,5,4);
  river(498,244,494,234,484,229,479,234,473,241,465,243);
  river(543,100,550,106,548,114,557,118,562,124);lake(565,128,5,10);lake(527,127,13,5);
  river(613,149,625,160,642,170,656,173,659,179);
  river(674,150,690,154,705,154,717,158,733,154);
  river(624,115,612,102,613,93,603,77,608,62);
  river(692,103,694,88,708,81,715,69,724,56);
  river(791,294,787,300,784,309,772,314);

  // Dune crests follow shallow arcs. The blunt scarps beneath the mesas
  // stand out against them like tiny stacks of painted sandstone.
  function dune(x,y,w){
    const h=Math.floor(w*.4),q=x+Math.floor(w*.3);
    p('#e8974a',x-w,y,q,y-h,x+w,y);
    p('#ffe291',x-w,y,q,y-h,q-2,y);
    l('#fff2ae',x-w,y,q,y-h);b('#fdb95a',x-1,y+1,w);
  }
  function mesa(x,y,w,h){
    o('#cb6d4a',x,y,w+2,2);
    p('#bc5741',x-w,y,x-w*.7,y-h,x+w*.66,y-h,x+w,y);
    p('#f78545',x-w,y,x-w*.7,y-h,x+1,y-h,x-2,y);
    b('#ac4941',x+2,y-h+2,2,h-2);b('#ffac53',x-w*.61,y-4,w*.36,2);
    o('#ffcf63',x,y-h,w*.7,2);b('#ffed83',x-w*.54,y-h-1,w);
  }
  for(const [x,y,w] of [[414,180,8],[429,176,11],[436,182,7],[468,169,9],[454,184,8],[475,186,10],[501,175,7],[558,185,9],[565,191,5],[685,125,9],[701,122,8],[754,287,7],[774,297,7],[730,305,8],[746,302,12],[485,283,7],[501,291,9]])dune(x,y,w);
  mesa(196,151,7,8);mesa(206,154,5,6);mesa(738,289,6,7);mesa(756,304,12,7);
  mesa(669,134,7,5);mesa(680,136,5,7);mesa(447,194,10,5);

  function fir(x,y,h,snow){
    const w=Math.floor(h*.38);
    o('#154b7156',x+2,y,w,1);b('#7e4562',x-1,y-3,2,4);
    const base=snow?'#568eb1':'#15705c',sun=snow?'#dcffff':'#6ddd6a';
    for(const k of [0,3]){
      const v=y-1-k,r=w-(k?1:0),u=y-h+(k?0:3);
      p(base,x-r-1,v,x,u,x+r+1,v);p(snow?'#a9dfea':'#25ac60',x-r,v,x,u,x,v);
      b(sun,x-1,u+1,2,2);b(sun,x-2,u+3,1);
    }
  }
  function broadleaf(x,y,r){
    o('#1d595f76',x+1,y,r,1);b('#553557',x-1,y-5,2,6);
    o('#146457',x,y-r,r+1,r);o('#21a656',x-1,y-r-1,r);
    o('#57d451',x-2,y-r-2,r-1);b('#bcf25e',x-2,y-2*r-1,3);
  }
  function grove(x,y,w,h,count,kind='fir'){
    const trees=[];
    for(let i=0;i<count;i++){
      const a=x+rnd(w)-Math.floor(w/2),v=y+rnd(h)-Math.floor(h/2);
      if(!inland(a,v,5))continue;
      if(trees.some(([u,b])=>Math.abs(u-a)<5&&Math.abs(v-b)<4))continue;
      trees.push([a,v]);
    }
    trees.sort((a,b)=>a[1]-b[1]);
    for(const [u,v] of trees){
      if(kind==='jungle')broadleaf(u,v,3+rnd(3));
      else fir(u,v,8+rnd(6),kind==='ice'||v<68);
    }
  }
  const forest=[
    [88,71,39,21,14],[135,71,44,26,25],[173,93,31,23,19],[192,77,34,25,12],
    [215,94,24,17,12],[263,97,32,17,15],[183,122,16,16,7],[232,136,18,17,8],
    [264,220,19,14,7],[290,221,28,17,10],[313,248,43,21,21],[283,248,18,9,6],
    [336,271,16,20,11],[456,107,16,18,7],[487,106,25,18,8],[509,91,29,22,17],
    [553,84,35,26,15],[592,91,16,23,9],[628,86,31,35,20],[682,72,47,29,21],
    [737,70,29,18,11],[784,78,37,23,20],[827,71,18,17,11],[724,138,19,19,10],
    [450,208,25,19,12],[477,221,34,18,17],[492,247,27,16,13],[544,208,12,11,5],
    [498,298,14,12,4],[552,277,13,21,8],[626,184,24,16,9],[695,184,25,24,10],
    [712,173,15,16,6],[775,275,16,13,7],[789,319,21,14,7],[718,227,19,17,7]
  ];
  for(const [x,y,w,h,n] of forest)grove(x,y,w,h,n,y>162&&y<284?'jungle':'fir');

  // Windward ridges face the light. A lower row of foothills overlaps the
  // larger peaks; snow breaks into three little fingers on the shaded face.
  function peak(x,y,h,glacial){
    const r=Math.round(h*.78),u=x+rnd(5)-2,t=y-h;
    const shadow=glacial?'#586dab':'#51457b',rock=glacial?'#718fd0':'#78639d';
    const sun=glacial?'#a2bff3':'#cf8699';
    o('#20566a5e',x+2,y,r+2,2);
    p(shadow,x-r-2,y+1,x-r*.5,t+h*.45,u-1,t-1,u+1,t-1,x+r*.45,t+h*.42,x+r+2,y+1);
    p(rock,x-r,y,x-r*.5,t+h*.48,u,t,x+r*.6,t+h*.62,x+r,y);
    p(sun,x-r,y,u,t,x-1,t+h*.6,x-4,y);
    p('#fac3aa',x-r,y,u,t,x-r*.54,y-3);
    p(shadow,x-2,y,x,t+h*.63,x+r*.35,y,x+r*.16,t+h*.46,x+r*.8,y);
    p(rock,x+r*.35,y,x+r*.42,t+h*.6,x+r,y);
    if(h>10){
      const f=glacial ? .66 : .49;
      p('#e1f5ff',x-r*f,t+h*f,u,t-1,x+r*f,t+h*f,x+2,t+h*.33,x,t+h*.51,x-2,t+h*.28);
      p('#fffdf5',x-r*f-1,t+h*f+1,u,t-1,u,t+h*.24,x-3,t+h*.29);
      p('#97c1f0',u,t+1,x+r*f,t+h*f,x+2,t+h*.33);
    }
  }
  function chain(points,size){
    const peaks=[];
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],y=points[i-1],u=points[i],v=points[i+1];
      const count=Math.ceil(Math.hypot(x-u,y-v)/(size*.64));
      for(let j=0;j<count;j++){
        const a=Math.round(x+(u-x)*j/count)+rnd(5)-2,s=Math.round(y+(v-y)*j/count)+rnd(5)-2;
        if(!inland(a,s,2))continue;
        const h=Math.floor(size*(.63+random()*.51));
        peaks.push([a,s,h]);
        if(h>12)peaks.push([a+(rnd(2)?1:-1)*Math.round(h*.52),s+3,6+rnd(4)]);
      }
    }
    peaks.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,h] of peaks)if(inland(x,y,2))peak(x,y,h,y<69||y>340);
  }
  chain([47,76,77,75,110,85,141,101,165,120,187,147],18);
  chain([155,120,159,138,168,155],10);
  chain([194,169,203,178,211,188,230,197],10);
  chain([241,142,249,130,260,122],10);
  chain([263,217,257,233,271,260,278,277,275,306,270,338,273,354],14);
  chain([287,50,329,56,353,63,372,53],21);
  chain([459,124,478,121,493,125],13);
  chain([464,86,486,73,506,69],11);
  chain([427,159,439,154,454,151],10);
  chain([511,242,520,256,514,272],10);
  chain([526,227,532,215,528,204],12);
  chain([532,119,547,124,559,128],12);
  chain([585,69,586,83,581,103],11);
  chain([786,77,813,86,830,73],17);
  chain([730,82,744,99,761,108],12);
  chain([608,137,628,144,655,156,678,155,688,165],22);
  chain([612,127,637,121,664,116],13);
  chain([673,100,683,111,691,116],11);
  chain([790,283,795,303,792,316],11);
  chain([849,343,854,331,866,320],7);
  peak(782,146,11,false);

  // Hand-placed set pieces use open patches between the route markers.
  // Their shadows share the same eastward projection as the mountains.
  const ink='#503550',clay='#b84e41',red='#fa6944',cream='#fff9c7';
  function house(x,y){
    o('#1655795c',x+2,y,6,2);
    b(ink,x-4,y-6,10,7);b(cream,x-3,y-4,5,4);b('#ffa661',x+2,y-4,3,4);
    b(ink,x-1,y-3,2,3);b(ink,x+3,y-3,1,2);
    p(clay,x-5,y-4,x-1,y-10,x+3,y-10,x+7,y-4);
    p(red,x-5,y-5,x-1,y-10,x+3,y-10,x+1,y-5);b(cream,x-1,y-10,4);
  }
  for(const [x,y] of [[121,91],[209,105],[204,111],[222,145],[284,289],[295,295],[276,321],
    [437,125],[487,109],[505,114],[558,93],[643,90],[752,94],[715,156],[532,228],[472,212],[307,228],[745,311],[757,315]])house(x,y);
  function pyramid(x,y,h){
    o('#c05d48aa',x+4,y,h+1,2);
    p('#974039',x-h,y,x,y-h-1,x+h,y,x+1,y+3);
    p('#ffdb7a',x-h,y,x,y-h,x-1,y+2);
    p('#d26936',x-1,y+2,x,y-h,x+h,y);
    l(cream,x-h,y,x,y-h);l('#ffac4c',x,y-h,x+h,y);
    for(let i=4;i<h;i+=3)b('#ed9d48',x-i,y-h+i,i,1);
    b(cream,x-1,y-h,3);
  }
  pyramid(482,178,12);pyramid(496,181,8);
  function palm(x,y,h){
    if(!inland(x,y,2))return;
    o('#86484878',x+1,y,5,1);
    l(clay,x-2,y,x,y-h,2);l('#f8bf66',x-2,y,x,y-h);
    for(const s of [-1,1]){
      p('#146451',x,y-h,x+s*5,y-h-2,x+s*8,y-h+2,x+s*4,y-h,x+s*3,y-h+4);
      l('#1c9059',x,y-h,x+s*4,y-h-4,2);b('#9fdd5c',x+3*s,y-h-4,2);
    }
  }
  lake(445,170,6,2);
  for(const [x,y,h] of [[438,171,7],[450,169,10],[481,266,10],[498,272,7],[502,212,8],[546,170,10],
    [568,183,8],[187,171,8],[321,284,9],[614,174,9],[692,206,8],[714,229,10],[780,242,7],[770,291,9]])palm(x,y,h);
  // Fortified outposts with tiny battlements and a conical watchtower.
  for(const [x,y] of [[466,110],[706,112],[276,105]]){
    o('#1545646e',x+2,y,10,2);b(ink,x-8,y-8,17,9);b(cream,x-8,y-8,16,8);
    for(let j=-8;j<=7;j+=4)b(cream,x+j,y-10,2,3);
    b(ink,x-4,y-14,9,10);b('#fbbea2',x-3,y-14,7,10);b(cream,x-3,y-14,4,10);
    p(ink,x-6,y-13,x,y-22,x+6,y-13);p(red,x-5,y-14,x,y-22,x+1,y-14);
    b(ink,x-1,y-11,2,3);b(ink,x-2,y-4,5,4);o(ink,x,y-4,2,1);
  }
  return map.canvas;
}
