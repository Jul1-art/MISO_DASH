import { brushes } from './pixel.js';
import { randomFrom, wrap, glow } from './art.js';

// Five hand-composed 560 × 182 panoramas. Render masonry, glass and water
// once; only the moving details are painted on top of the day/night blend.
const milk='#fff1d0', amber='#ffcf75', sun='#ffa56d', frost='#91e0df',
      ink='#39325c', steel='#56507b', haze='#a57991', teal='#357486';

export function americas(ctx,index) {
  const rng=randomFrom(149+index), pick=xs=>xs[Math.floor(rng()*xs.length)];
  const {box:b,oval:o,line:l,poly:p}=brushes(ctx);
  // Face planes and fingers need exact pixel placement even on a narrow screen.
  function detail(x,y,pattern,palette){
    pattern.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]!=='.')b(palette[row[i]],x+i,y+j);
    });
  }
  const motion=[];
  const pools=[];
  // Terraces of windows drawn to different scales for the three spaces
  // between the observer and the horizon. Small lit rooms survive night tint.
  function block(x,y,w,end,wall,shade,edge,step=3) {
    const split=Math.ceil(w*.34);
    b(wall,x,y,w,end-y);b(shade,x,y,split,end-y);
    b(edge,x,y,w);b(edge,x+w-1,y,1,end-y);
    for(let j=y+2;j<end-1;j+=step) {
      for(let i=x+1;i<x+w-1;i+=step){
        const lit=rng();
        b(lit<.085?amber:lit<.135?frost:i<x+split?'#25184388':'#372b664d',i,j,step-2,step-1);
      }
    }
  }
  function skyline(left,right,base,height,spread,colors,step=3) {
    for(let x=left;x<right;){
      const w=Math.round((2+rng()*4)*step), y=base-height-Math.round(rng()*spread);
      const wall=pick(colors);
      if(step===2) {
        b(wall,x,y,w,base-y);b('#ffd8928a',x,y,w);
        b('#ffdb9869',x+w-2,y,2,base-y);
      } else block(x,y,w,base,wall,'#33285946','#f6a577',step);
      if(rng()<.65)b(wall,x+2,y-2,w*.45,2);
      if(rng()<.24)b(wall,x+4,y-5,1,5);
      x+=w-1;
    }
  }
  function grove(x1,x2,base,tall,colors){
    for(let x=x1;x<x2;x+=3) {
      const y=Math.round(base-tall*(.4+.6*rng())),r=2+Math.round(rng()*3);
      const c=pick(colors);
      b(c,x-r,y,r*2+1,base-y);o(c,x,y,r,r-1);
      b('#ffd68762',x+1,y-r+1,r-1);
    }
  }
  function water(h,base,line){
    b(base,0,h,560,182-h);
    // Mirror individual bands from above the waterline; the shoreline
    // remains legible even when painted only a few pixels tall on a phone.
    ctx.save();ctx.globalAlpha=.39;
    for(let y=h+1;y<182;y++) {
      const offset=Math.round((rng()-.5)*(3+(y-h)*.42));
      ctx.drawImage(ctx.canvas,0,h-1-Math.round((y-h)*1.44),560,1,offset,y,560,1);
    }
    ctx.restore();
    b(line,0,h,560);
    for(let i=0;i<360;i++) {
      const x=rng()*560,y=h+1+rng()*(180-h);
      b(pick(['#28235239','#fff4c161','#ffa97668']),x,y,2+rng()*9);
      if(i<50)pools.push([x,y,rng()*8]);
    }
  }
  function beacon(x,y,tint=amber) {
    motion.push(({box},t,n)=>{
      if(Math.sin(t*2.6+x)>.52)box(n?milk:tint,x,y,2);
    });
  }
  function sail(u,v,speed){
    motion.push(({box,poly},t)=>{
      const x=Math.round(wrap(u+t*speed+15,590))-15,y=v+Math.round(Math.sin(t*2+u));
      box(ink,x,y-11,1,11);poly(milk,x+1,y-11,x+7,y-1,x+1,y-1);
      poly('#ffa772',x-1,y-7,x-5,y-1,x-1,y-1);
      box(ink,x-6,y,13);box(milk,x-4,y+1,9);box('#fff0ad88',x-11,y+2,11);
    });
  }
  function manhattan() {
    skyline(0,560,138,26,30,['#b68999','#af8198','#ce9294'],2);
    skyline(0,560,139,17,28,['#826e97','#836087','#79689b']);
    // Midtown: Empire State setbacks and the Chrysler Building's sunbursts.
    function setback(x,y,w,h){
      block(x-w,y,w*2+1,h,'#ba8589',steel,'#ffd7a1');
      for(let i=x-w+1;i<x+w;i+=3)b('#ffd7a17f',i,y+1,1,h-y-1);
    }
    b(steel,122,36,1,26);b(sun,123,37,1,23);b(steel,121,48,3,12);
    for(const [bottom,half,height] of [[54,3,60],[60,5,67],[67,8,96],[96,13,130]])setback(122,bottom,half,height);
    beacon(122,36);
    for(let i=5;i>=0;i--){
      o('#584e83',178,66+4*i,2+i,6);o('#ffc59e',179,66+4*i,1+i,5);
      b('#6c5381',177-i,65+4*i,2*i+2,2);
    }
    b(steel,178,50,1,15);block(170,84,17,135,'#a77e99','#62517a','#ffe6b3');
    // Downtown: blue glass counterposed triangles of One World Trade Center.
    b(steel,387,25,1,26);b(milk,388,29,1,22);beacon(387,25);
    b(ink,384,44,7,6);
    p('#4190a8',377,49,397,49,406,135,369,135);
    p('#515581',377,49,386,133,369,133);p('#fba987',397,49,406,135,388,135);
    p('#85c3cc',377,49,397,49,387,118);
    for(let j=52;j<132;j+=3)b('#3857896a',377-(j-49)*.09,j,21+(j-49)*.18);
    l('#ffe19e',377,49,397,49);l(frost,377,49,387,127);l(milk,397,49,406,135);
    for(const [x,y,w,shade] of [[36,78,24,steel],[69,89,15,haze],[195,83,21,steel],[217,74,12,'#5086a2'],[349,84,21,'#7085a8'],[403,67,19,'#715a83'],[425,85,21,teal],[513,78,21,haze]]){
      block(x,y,w,135,shade,ink,'#fdad86');b(steel,x+3,y-3,w-7,3);
      for(let j=x+2;j<x+w-1;j+=6)b('#eeba9b6e',j,y,1,130-y);
    }
    skyline(0,560,140,13,18,['#45507d','#5b5d88','#644f79','#86546b']);
    grove(0,560,140,5,['#354169','#243656']);
    // The East River viaduct and the twin pointed portals of Brooklyn Bridge.
    for(let x=428;x<=560;x++){
      const y=75+29*(1-Math.min(1,Math.abs(x-500)/72)**2);
      b(ink,x,y);b(sun,x,y+1);
      if(x%5===0)b('#5c476c',x,y+2,1,111-y);
    }
    b(ink,400,112,160,5);b('#e28775',400,112,160);
    for(const x of [415,559]){
      for(let i=0;i<3;i++)block(x+i*10,72,5,141,'#af776f','#624563',sun);
      b('#83536a',x,71,25,7);b(amber,x,71,25);
      for(const dx of [2,12])for(const s of [-1,1])l('#8d6577',x+dx+5,77,x+dx+5+s*5,85,2);
    }
    b(ink,0,139,560,3);water(142,'#547da1','#ffd38a');
    // Liberty Island. Deliberate breaks between crown, torch and drapery
    // keep the silhouette recognisable in the narrow portrait composition.
    const green='#449291',mint='#9ee1c4',deep='#205873',verdigris='#67bbac';
    b(ink,257,145,89,3);grove(260,340,145,5,[deep,teal]);
    for(const [y,r,h] of [[137,27,8],[130,20,8],[120,15,11],[115,19,6]]){
      b('#cc887a',304-r,y,r*2,h);b('#604166',304-r,y,r*.81,h);b('#ffce8a',304-r,y,r*2);
      for(let i=306-r;i<303+r;i+=5)b(ink,i,y+2,2,h-3);
    }
    // Raised sleeve and the broad sash crossing the folds of her tunic.
    const patina='#357d7e',lit='#b0edd2';
    p(deep,286,115,292,97,291,87,287,84,282,69,282,57,287,56,294,73,299,76,311,75,317,78,321,92,315,96,320,113,322,115);
    p(green,289,114,295,94,292,84,287,79,283,60,287,57,296,74,303,76,316,78,313,93,319,114);
    p(verdigris,287,59,293,73,289,77,285,68);l(lit,286,58,290,68);
    p(deep,284,69,291,67,295,75,290,85,288,82);
    l(verdigris,286,70,291,68);l(mint,289,76,292,71);
    p(mint,292,80,299,75,306,78,311,75,302,86,303,80);
    l(patina,294,79,299,84);l(lit,298,85,296,90);
    p(deep,289,114,296,98,294,103,297,90,312,77,308,88);
    p(verdigris,293,114,309,85,309,114,305,114,305,104,300,114);
    p(patina,296,114,305,93,303,103,299,114);
    p(mint,310,90,316,113,312,111);l(mint,305,96,298,111);
    l(lit,296,96,309,81);l(patina,302,114,308,98);l(deep,309,100,311,114);
    // Tablet and the hand folded over its lower edge.
    p(deep,308,84,321,77,325,91,313,97);p(verdigris,309,84,320,79,323,90,313,95);
    l(lit,309,84,320,78);l(mint,320,79,323,89);
    for(let i=0;i<3;i++)l(patina,313,85+i*2,319,82+i*2);
    l(deep,316,95,324,90,2);l(mint,317,93,323,89,2);b(green,321,88,3);
    b(deep,301,68,7,9);b(verdigris,305,72,3,5);
    for(let i=0;i<7;i++){
      const a=i*Math.PI/6;
      p(deep,302,64,304+17*Math.cos(a),63-16*Math.sin(a),306,66);
      l(teal,304,65,304+17*Math.cos(a),63-16*Math.sin(a));
    }
    detail(296,60,[
      '.....dddddd.....',
      '...ddgllmmgdd...',
      '.ddglmmmmmmmgdd.',
      '.dlmdmdmdmdmmlg.',
      '.dmmggggggggggd.',
      '.dddddgggmllgdd.',
      '..dddggmmlmmlgd.',
      '..dgdgddgmddmgd.',
      '..dgdgggmlmmmgd.',
      '..dgdgggdlgmggd.',
      '..dgdgggmmmlggd.',
      '..dddgggddmgdd..',
      '...dddgmmmmgd...',
      '.....ddgglgd....',
      '.......ddd......'
    ],{d:deep,g:green,m:mint,l:lit});
    b(deep,283,49,4,10);b(mint,286,50,1,7);b(deep,279,47,12,4);b(verdigris,280,48,10);
    for(let j=280;j<291;j+=3)b(mint,j,49);
    b(deep,281,54,7,5);b(green,282,53,5,6);b(mint,286,53,2,5);
    b(verdigris,281,54,3);b(verdigris,281,56,4);b(mint,282,58,3);
    p(sun,281,47,280,42,285,37,289,34,288,41,289,45,286,47);o(amber,285,44,3,2);
    motion.push(({box},t,n,scene)=>{
      glow(scene,285,43,9+2*Math.sin(6*t)+n*5,'#ffad55aa');box(milk,285,42+Math.sin(t*7),2,4);
      const x=Math.round(wrap(t*9+133,610))-35,y=154+Math.round(Math.sin(t*1.8));
      box('#fff3c980',x-16,y+2,24);box(ink,x,y-5,30,6);box('#fc7640',x,y-4,30,3);
      box(milk,x+5,y-8,20,3);box(ink,x+12,y-10,4,3);
      for(let i=6;i<26;i+=4)box(ink,x+i,y-7,2);
    });
    sail(428,152,4);
  }

  // Ridge profiles use two scales of erosion to avoid perfectly smooth hills.
  function ridge(points,end,tint,edge) {
    for(let i=2;i<points.length;i+=2) {
      const [x0,y0,x1,y1]=points.slice(i-2,i+2);
      for(let x=x0;x<x1;x++){
        const q=(x-x0)/(x1-x0),y=Math.round(y0+(y1-y0)*q+Math.sin(x*.23)*1.4+rng()*2);
        b(tint,x,y,1,end-y);b(edge,x,y,1,1+rng()*3);
      }
    }
  }
  function goldenGate(){
    ridge([0,80,75,109,154,92,249,115,330,87,377,81,445,103,528,78,560,98],144,'#9f869c','#d89b8c');
    skyline(0,368,141,14,11,['#7b769b','#847b98','#9798ae'],2);
    // Rounded Salesforce crown and Transamerica Pyramid.
    o('#6576a4',125,75,9,11);block(115,76,21,133,'#7888a5','#535c86',frost);
    for(let i=70;i<123;i+=3)b('#a9dfdf88',117,i,16);
    p(steel,186,55,173,132,198,132);p('#ffcd96',186,55,182,132,198,132);
    for(let i=78;i<124;i+=3)b('#945f69',185-(i-78)*.1,i,4+(i-78)*.24);
    b(steel,176,84,3,39);b(haze,193,84,3,39);beacon(186,55);
    skyline(22,260,142,13,24,['#826e87','#5c668a','#a2798a']);
    ridge([0,102,55,113,93,133,191,138,299,130,331,115,378,112,453,82,494,68,560,94],144,'#5a7289','#9ca19a');
    p('#365674',345,141,453,86,451,103,494,70,549,131,560,144);
    p('#a96d69',422,123,494,71,475,98,467,101,451,132);
    p('#6a6770',463,127,495,71,511,96,496,90,508,119,481,119);
    p('#a37770',482,105,495,72,513,93,489,91);
    for(let i=0;i<18;i++){
      const x=rng()*560,y=94+20*rng();b('#ebd8d957',x,y,50+rng()*90,1+rng()*5);
    }
    water(144,'#3b8593','#ffd28b');
    // Main cables and deck converge into the Marin headlands.
    const rust='#983b50',red='#e95837',peach='#ff9a55',shade='#682a47';
    const road=x=>103+x*.036;
    for(let x=0;x<560;x++) {
      const curve=x<126?37+65*(1-(x/126)**2):x<348?37+15*(x-126)/222+53*(1-((x-237)/111)**2):52+66*(1-((x-535)/187)**2);
      b(rust,x,curve,1,3);b(peach,x,curve);
      if(x%6===0)b(rust,x,curve+2,1,Math.max(0,road(x)-curve-2));
      b(shade,x,road(x),1,6);b(red,x,road(x),1,3);b(peach,x,road(x));
      if(x%6===2)b(sun,x,road(x)+4,2);
    }
    for(const [x,y,a] of [[126,34,12],[348,49,10]]){
      const foot=x===126?153:146;
      for(let j=0;j<6;j++) {
        const h=y+4+j*(foot-y-13)/5;
        b(shade,x-a,h,a*2,7);b(red,x-a,h,a*2,4);b(peach,x-a,h,a*2);
        b(rust,x-a+3,h+2,2*a-6);
      }
      for(const s of [-1,1]){
        const u=x+s*a;
        b(shade,u-4,y,8,foot-y);b(red,u-2,y,5,foot-y);b(peach,u+3,y,1,foot-y);
        b(rust,u-1,y+2,1,foot-y-4);b(rust,u-3,y-2,6,2);b(amber,u-3,y-2,6);beacon(u,y-3);
      }
      b(ink,x-a-7,foot-4,2*a+14,6);b(haze,x-a-7,foot-4,2*a+14,2);
    }
    for(let j=pools.length-1;j>=0;j--)if(pools[j][0]>414)pools.splice(j,1);
    ridge([424,159,449,140,467,117,491,109,514,108,560,93],182,ink,'#90566a');
    motion.push(({box},t)=>{
      for(let i=0;i<28;i++) {
        const x=wrap(i*79+t*(i%2?19:-14),610)-20,y=road(x);
        if(x<70||x>455||Math.abs(x-126)<19||Math.abs(x-348)<17)continue;
        box(i%2?milk:steel,x,y-2,i%4?4:7,2);box(amber,x+4,y-1);
      }
      for(let i=0;i<6;i++)box('#ffe9f03a',wrap(93*i-t*3,750)-170,93+4*i,110+8*i,1+i%3);
    });
    sail(222,156,3);sail(392,152,-2);
  }

  function reforma(){
    // Valley of Mexico: icy volcanic crest in mauve air beyond Reforma.
    ridge([0,90,49,68,105,83,158,59,199,94,254,99,305,107,356,95,400,78,453,48,468,50,510,87,560,102],142,'#9882ab','#dcc2bb');
    p('#d6b9b5',405,85,452,49,467,51,505,86,464,65,459,74,452,61,429,81,436,65);
    p(milk,431,63,451,49,466,50,484,66,466,56,459,62,456,56,446,60,448,55);
    ridge([0,96,110,72,160,96,222,79,330,116,404,103,510,83,560,100],145,'#88658c','#b88c93');
    skyline(0,560,145,23,17,['#996c88','#ae7f80','#956381'],2);
    // The slanted corner and external diagonal framing of Torre Reforma.
    p(steel,151,61,176,43,188,55,195,138,151,138);
    p('#478199',152,62,176,44,180,138,152,138);p('#847593',176,45,188,55,195,138,182,138);
    l(amber,152,61,176,43);l(sun,176,43,188,55);l(amber,188,55,195,138);
    for(let i=60;i<132;i+=3)b('#a6c5c6',152,i,24+(i-60)*.05);
    for(let i=61;i<126;i+=17){l(ink,152,i,177,i+17);l(ink,152,i+17,177,i);}
    block(206,69,24,136,teal,'#3f4970',frost);block(102,84,21,139,'#705577',ink,sun);
    for(let i=0;i<5;i++)b('#91d9d899',209+4*i,70,1,66);
    b(ink,415,52,1,37);b(steel,413,70,5,16);beacon(415,52);
    for(const [x,y,w] of [[410,80,10],[406,87,18],[402,94,26]])block(x,y,w,135,teal,steel,frost);
    skyline(0,560,143,16,16,['#b16569','#915273','#de9069','#e7ab73'],4);
    grove(0,560,148,19,['#44375e','#394967','#476575']);b(steel,0,148,560,36);
    // Jacarandas, amethyst shadows with pink blossoms on the sunny face.
    for(let i=0;i<29;i++){
      const x=i*21,y=128+rng()*11;b(ink,x-1,y,3,151-y);
      for(let j=0;j<9;j++){
        const u=x+(rng()-.5)*24,v=y-rng()*10;
        o(pick(['#603571','#834189','#ac589d']),u,v,7,5);b('#f697c2',u+1,v-4,4,2);b('#d76cae',u+5,v-2,3);
      }
    }
    b(ink,0,150,560,4);b(sun,0,150,560);
    // Ángel de la Independencia. A garland held high above the fluted shaft.
    const gold='#ffbc32',ochre='#bb5e22';
    for(const [y,r,h] of [[145,44,14],[139,34,9],[129,23,11],[120,14,10],[73,8,47],[68,12,6],[64,10,5]]){
      b('#7c4a59',311-r,y,r*2,h);b('#e8a268',310-r*.33,y,r*1.33,h-1);
      b('#ffdd9f',311+r*.48,y,r*.5,h-1);b(milk,311-r,y,r*2);b('#bd755b',311-r,y+2,r*2);
    }
    for(let j=76;j<119;j+=4){b('#aa674b',306,j,2,2);b('#e2a578',314,j,1,2);}
    const bronze='#86412a',lemon='#ffe175';
    // Two different foreshortenings of the feathers create a slight turn.
    for(const s of [-1,1]){
      const x=311+s*22;o(ink,x,125,3,4);o('#524055',x,133,5,7);b(sun,x+2,126,1,9);
      const tip=s<0?31:25;
      p(bronze,311,55,311+s*15,52,311+s*26,tip,311+s*11,tip+8,311,44);
      for(let i=0;i<6;i++){
        const x=311+s*(26-i*2),y=tip+i*4;
        p(i%2?gold:ochre,311+s*5,44, x,y, x-s*3,y+5,311+s*6,51);
        l(lemon,311+s*6,45+i,x,y);
      }
      l(milk,311+s*5,42,311+s*23,tip+2);
    }
    // Windswept gown, laurel and the broken chain in her lowered hand.
    p(bronze,303,64,308,54,306,47,304,43,314,41,316,51,328,61,315,59,313,64);
    p(gold,304,64,310,51,308,45,315,43,314,52,324,60,313,56,312,64);
    p(lemon,307,64,311,54,314,52,312,61);l(milk,309,47,314,44);
    l(ochre,308,51,316,49);l(lemon,312,52,323,59);l(bronze,311,56,309,63);
    detail(305,34,[
      '...boooo.',
      '..boyyygo',
      '.boyyyygo',
      'boyggyyob',
      'booyboygb',
      'boyyoyggb',
      'booygggb.',
      '.bogbggb.',
      '..boggo..',
      '...boo...'
    ],{o:ochre,g:gold,y:lemon,b:bronze});
    l(bronze,306,44,294,36,3);l(gold,307,44,294,35,2);l(lemon,307,43,294,34);
    l(gold,294,36,293,32,2);o(ochre,293,27,6);o(gold,293,27,5);o('#986783',293,27,4);
    for(let i=0;i<12;i++)b(lemon,293+5*Math.cos(i*.524),27+5*Math.sin(i*.524),2);
    l(bronze,315,45,324,53,3);l(lemon,315,45,324,53,2);l(gold,324,53,329,49,2);
    b(ochre,330,50,1,5);b(gold,329,52,3);b(gold,330,55,2);
    // Concentric stone apron and the avenue's receding lane markers.
    b(ink,0,165,560,18);b('#a47085',0,164,560);
    for(let x=0;x<560;x+=39)b('#de9a7d',x,174,15);
    for(let x=0;x<560;x+=16)if(x<260||x>357)b('#8d6a86',x,158,7);
    for(const [y,r] of [[156,47],[159,51],[162,56]]){
      b('#7c506a',311-r,y,2*r,3);b('#e7a576',311-r,y,2*r);
    }
    motion.push(({box,star},t)=>{
      if(Math.sin(t*2)>.71)star(milk,295,22,2);
      for(let i=0;i<17;i++)box('#ffa3cb',wrap(33*i-t*8+4*Math.sin(i+t),560),119+wrap(t*6+i*13,36),2);
    });
  }

  function palm(x,y,k,bottom=148) {
    l(ink,x-k,bottom,x,y,3);l('#b77269',x+2-k,bottom-1,x+2,y);
    for(const s of [-1,1])for(let j=0;j<4;j++) {
      const u=x+s*(9+j*3),v=y-16+j*9;
      p(j%2?ink:'#2e5661',x,y,u-s*6,v-5,u,v,u+s*2,v+6,u-s*3,v+1,x,y+3);
      l('#629677',x,y,u-s*6,v-5);
    }
  }
  function capital(){
    skyline(0,560,134,9,13,['#ba9a94','#90829a','#a98090'],2);
    grove(0,560,136,11,['#497570','#346374','#516689']);
    b('#508376',0,136,560,14);
    // The cathedral's crossing concrete ribs flare towards the sun.
    const pale='#b3d7ce';
    p(teal,73,132,97,93,107,93,130,132);
    for(let j=-5;j<=5;j++) {
      let lastX;
      for(let y=78;y<133;y++) {
        const x=Math.round(102+j*(1.37+(y-98)**2*.0043));
        if(lastX!=null)l(j<0?pale:milk,lastX,y-1,x,y,2);lastX=x;
      }
    }
    l(teal,102,84,102,78);
    b(steel,102,69,1,16);b(steel,99,72,7);b(milk,70,132,64,2);
    // Glass curtain walls, white edge piers and the recessed skybridge.
    block(283,81,47,96,teal,steel,pale);
    for(const x of [273,308]){
      b(milk,x,36,28,94);b('#557c95',x,37,6,92);b('#32677f',x+8,38,17,89);
      for(let i=39;i<125;i+=3){
        b('#6babb9',x+8,i,17);b('#8db9bb',x,i,6);
        if(rng()<.37)b(amber,x+9+12*rng(),i+1,3);
      }
      for(let j=10;j<25;j+=4)b('#a9e2dc80',x+j,38,1,86);
      b(amber,x,36,28);b(milk,x+27,36,1,93);
    }
    // National Congress: the Senate dome and the inverted Chamber shell.
    o(milk,224,124,36,24);o(pale,220,125,33,24);o('#69a5b1',207,126,20,20);
    for(let i=0;i<27;i++){
      const r=Math.round(48*Math.sqrt(1-(i/27)**2));
      b(milk,394-r,97+i,2*r);b(pale,394-r,97+i,1.38*r);b('#76a8b2',394-r,97+i,r*.77);
    }
    b(milk,343,95,102,3);b(amber,344,95,100);
    b('#25546e',171,124,283,15);b(milk,170,122,285,4);
    for(let i=174;i<454;i+=5){b('#5a9ca5',i,126,4,11);b(pale,i+3,126,1,12);}
    b(milk,166,138,294,2);b('#409582',179,140,281,9);
    water(149,'#479ba9',pale);
    p('#6894a8',280,122,297,122,267,182,212,182);p(milk,280,122,287,122,229,182,212,182);
    p(milk,298,122,303,122,273,182,262,182);l('#ebbb80',276,132,291,132);
    for(const x of [26,53,151,471,505,539])palm(x,94+rng()*18,x%7-3);
    // Congress lights: bands of offices, warm colonnade and blue pools
    // along the perimeter of the reflecting basin, after dusk only.
    const offices=Array.from({length:52},(_,i)=>[282+(i%2)*35+(i%4)*4,40+3*Math.floor(rng()*26),i*.92]);
    motion.push(({box},t,n,scene)=>{
      if(!n)return;
      for(const [x,y,u] of offices){
        scene.globalAlpha=n*(.5+.38*Math.sin(t*.46+u));
        box(u%3<1?frost:amber,x,y,3,2);
      }
      scene.globalAlpha=n*.8;
      for(let x=174;x<452;x+=10){
        if(x<272||x>303)box((x-174)%30?amber:frost,x,127,3,2);
      }
      for(const x of [189,222,312,359,391,426]){
        glow(scene,x,143,10,'#64cce799');box(milk,x,143,2);
        box(frost,x+Math.sin(t*2+x),152,3);
        box('#99f4ff99',x-1+Math.cos(t*3+x),155,4);
      }
      scene.globalAlpha=1;
    });
    for(const x of [193,423])motion.push(({box},t)=>{
      for(let i=-4;i<=4;i++) {
        const f=wrap(t*1.25+i*.3,1);
        box('#cff6ef',x+i*3*f,160-(18-Math.abs(i)*3)*4*f*(1-f),1,2);
      }
    });
  }
  function corcovado(){
    ridge([0,77,72,108,119,74,176,96,205,79,263,108,354,98,411,79,458,101,499,89,560,109],145,'#957c9b','#d7a098');
    ridge([0,98,49,61,64,60,98,102,130,114,206,92,265,111,376,101,408,111,499,74,560,107],144,'#566d91','#98b4b7');
    // Sugarloaf granite and the cableway above the forest.
    o('#516385',426,107,31,50);o('#758594',433,109,25,49);
    p('#d29a82',431,59,444,66,452,88,456,119,440,108,444,97);
    // Fractured granite: short, staggered veins follow the round rock face.
    function granite(x,y,rad,depth){
      for(let i=0;i<rad*4;i++){
        const bias=rng()*2-1,u=x+bias*rad,v=y+Math.abs(bias)**2*9+rng()*depth;
        const c=pick(['#334f6971','#abc0b650','#e8b78b4d']);
        for(let j=0;j<1+rng()*6;j++)b(c,u+j*bias*.6+Math.sin(j*.84+u),v+j,1+rng()*1.6,2);
      }
    }
    granite(426,67,21,42);
    grove(413,438,66,6,['#325365','#346775']);b(steel,423,52,10,6);b(milk,424,52,9);
    l(ink,428,54,532,90);l(steel,428,56,532,92);
    motion.push(({box},t)=>{
      const q=.5+.47*Math.sin(t*.22);
      for(const f of [q,1-q]){
        const x=428+f*104,y=55+f*36;box(ink,x,y,1,4);box(ink,x-4,y+4,10,6);box(amber,x-3,y+5,8,4);box(teal,x-3,y+5,8,2);
      }
    });
    ridge([0,121,75,97,168,127,223,115,273,89,290,82,313,81,342,102,367,122,412,113,456,122,495,103,539,74,560,65],147,'#295269','#5e8c76');
    // The crag and its irregular rainforest canopy are separate planes.
    p('#426f7e',278,93,298,81,311,84,315,99,327,118,317,136,259,132);
    p('#6c8b8b',292,86,309,84,314,98,311,105,319,119,303,109,301,103,294,102,288,114);
    granite(297,88,20,34);
    for(const side of [-1,1]){
      for(let i=0;i<82;i++){
        const x=300+side*(14+i*1.25),y=86+Math.min(43,i*.89)+Math.sin(i*.46)*1.8+Math.sin(i*.22)*2;
        const c=pick(['#23506a','#315768','#23676c','#29716c']);
        o(c,x,y+5,4+rng()*5,6);
        for(let j=0;j<5;j++){
          const u=x+rng()*6-3,v=y+rng()*9;
          o(pick(['#427875','#416f66','#326169']),u,v,2,2);
          b('#98ac7e',u,v-2,2);
        }
      }
    }
    // Soapstone statue. Open palms, fluted sleeves, neck and two separate
    // panels of drapery share a warm rim and cool recesses.
    const shadow='#31536a',blue='#69999c',silk='#b5d5c9',edge='#fff2cf';
    b(ink,286,78,31,7);b('#d18972',292,74,19,7);b(milk,291,74,21,2);
    b('#9c5651',292,76,6,5);b(ink,300,77,3,4);b('#ffd78a',307,76,2,5);
    for(const side of [-1,1]){
      const x=dx=>301+dx*side;
      p(shadow,x(2),40,x(29),41,x(29),47,x(13),52,x(8),56,x(1),51);
      p(blue,x(1),40,x(28),41,x(28),46,x(12),51,x(5),48);
      p(silk,x(3),40,x(28),41,x(28),44,x(19),46,x(12),45,x(8),49);
      l(edge,x(5),40,x(28),41,2);l(blue,x(13),43,x(19),46);
      l(shadow,x(10),46,x(15),50);l(silk,x(10),46,x(14),47);
      l(shadow,x(27),42,x(26),46);l(edge,x(28),42,x(27),46);
      l(blue,x(29),43,x(34),43,2);l(edge,x(29),42,x(34),42);
      l(edge,x(30),41,x(32),40);l(shadow,x(30),45,x(34),44);b(edge,x(35),42);
    }
    p(shadow,287,74,291,53,287,43,295,40,306,40,314,45,311,55,315,74);
    p(blue,289,73,293,54,289,44,295,40,305,40,312,45,309,52,313,73);
    p(silk,291,73,294,53,292,43,296,40,304,41,311,45,309,52,313,73);
    p(edge,295,73,300,50,297,44,305,41,310,43,308,50,313,73,307,73,304,56,303,73);
    p(blue,292,72,298,51,296,68);p(blue,301,73,302,55,304,69);
    l(shadow,291,45,295,50);l(blue,308,48,306,51);l(silk,305,58,309,72);
    l(shadow,295,43,300,47);l(blue,306,43,300,47);b(blue,300,48,1,3);
    detail(295,28,[
      '....dddd....',
      '..ddbbbsdd..',
      '..dbbsssesd.',
      '.ddbsseesbd.',
      '.ddbbsssebd.',
      '.ddbddsddbd.',
      '.ddbbsessbd.',
      '.ddbdbessbd.',
      '.ddbbddssbd.',
      '.dddbssbbdd.',
      '.dbddbbddbd.',
      'dbbdddddbbbd',
      'dbsbbddbsssd',
      '..sbbsbsse..',
      '...sbbbs....'
    ],{d:shadow,b:blue,s:silk,e:edge});
    skyline(0,247,146,11,14,['#d99383','#8ba0ad','#e5ab8d'],3);
    skyline(195,560,146,8,12,['#6d91a2','#c98d77','#f4c298'],4);
    grove(0,560,148,6,['#315666','#246363','#4c8c72']);
    b('#efbb82',0,148,560,3);water(151,'#32a3a6',milk);sail(368,161,-2);sail(146,158,3);
    for(const x of [33,71,161,513,543])palm(x,105+rng()*15,x%15-8,150);
  }
  [manhattan, goldenGate, reforma, capital, corcovado][index-13]();
  return (scene,time,night)=>{
    const pen=brushes(scene);
    for(const [x,y,u] of pools){
      if(Math.cos(time*2+u)>.28)pen.box(night>.45?'#a8f6fd83':'#ffe19aaf',x+Math.sin(time+u)*3,y,4);
    }
    for(const paint of motion)paint(pen,time,night,scene);
  };
}
