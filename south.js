import { brushes } from './pixel.js';
import { randomFrom, wrap, glow } from './art.js';

// Each view is a continuous waterfront or landscape. These colours describe
// planes, not materials: every sun-facing edge catches the same late light.
const ink='#373464',steel='#564d7e',slate='#78678d',haze='#ba869c',gold='#ffcf75',
  cream='#fff0b7',peach='#f39f7f',ivory='#fff5d3',ice='#92f3ef';

export function south(ctx,index) {
  const {box:b,oval:o,line:l,poly:p}=brushes(ctx), r=randomFrom(337*index);
  const range=(a,d)=>Math.floor(a+r()*(d-a));
  function hills(y,height,shade,detail) {
    for(let x=0;x<560;x++) {
      const k=y+height*(.6*Math.sin(x*.027)+.32*Math.cos(x*.059)+.1*Math.cos(x*.09))+r()*2;
      b(shade,x,k,1,182-k);
      if(r()<.32) b(detail,x,k+2,1,range(1,4));
    }
  }
  // Broken scanline reflections reproduce the exact silhouette above the water.
  function water(y,light,dark) {
    const grad=ctx.createLinearGradient(0,y,0,182);
    grad.addColorStop(0,light);grad.addColorStop(1,dark);b(grad,0,y,560,182-y);
    for(let i=0;i<182-y;i++) {
      ctx.globalAlpha=.46-i*.004;
      ctx.drawImage(ctx.canvas,0,y-1-i*2,560,1,range(-5,6),y+i,560,1);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<420;i++) b([dark+'6e',light+'aa','#fff4bc9c'][i%3],range(0,560),range(y,182),range(1,14));
    b(light,0,y,560);
  }
  function shimmer(c,t,n,y) {
    const {box}=brushes(c);
    for(let i=0;i<68;i++) {
      const phase=t*1.6+i*1.37;
      c.globalAlpha=.64*(.5+.5*Math.sin(phase));
      box(i%4===0?gold:n>.55?ice:ivory,(i*113)%560+3*Math.sin(phase*.8),y+(i*17)%(182-y),2+i%7);
    }
    c.globalAlpha=1;
  }
  function coast(islandA,islandB,sky,ground) {
    for(let x=0;x<560;){
      const w=range(5,17),y=range(x>islandA&&x<islandB?sky+14:sky,ground-7);
      b(steel,x,y,w,ground-y);b('#e892956b',x+w*.71,y,w*.29,ground-y);
      b(peach,x,y,w);if(r()<.45)b(slate,x+1,y-3,w-3,3);
      for(let u=x+2;u<x+w-1;u+=3)for(let v=y+3;v<ground;v+=4)
        if(r()<.7)b(r()<.2?gold:'#afa0bc',u,v,2,1);
      x+=w+range(0,5);
    }
  }
  function sail(c,x,y,side=1) {
    const {box,poly,line}=brushes(c);
    line(ink,x,y,x+side*2,y-18);poly(cream,x+side*2,y-17,x+side*8,y-3,x+side,y-3);
    poly(ivory,x+side,y-13,x-7*side,y-3,x-1*side,y-3);
    box(ink,x-8,y-1,17,2);box(peach,x-6,y-1,12);box(ice,x-6,y+2,17);
  }
  function sydney() {
    hills(116,12,'#ad8aab','#dda493');coast(228,404,88,135);
    // The Harbour Bridge: parabolic lattice, paired sandstone pylons and hung deck.
    for(let i=0;i<28;i++) {
      const x=12+i*9, y=x=>45+72*((x-138)/126)**2;
      const h=y(x),k=y(x+9);
      l(steel,x,h+11,x,103);l(ink,x,h,x,h+11);l(ink,x,h,x+9,k+11);l(slate,x,h+11,x+9,k);
      l(ink,x,h,x+9,k,2);l(ink,x,h+11,x+9,k+11,2);l(peach,x,h,x+9,k);
      if(i%3===0)b(gold,x,h);
    }
    b(ink,0,102,285,6);b('#b08597',0,103,285);b(peach,0,101,285);
    for(const x of [15,251]) {
      p(steel,x,70,x+13,70,x+16,136,x-3,136);b(haze,x+7,71,6,63);
      b(peach,x+12,70,1,63);b(ink,x-1,69,15,3);b(cream,x,69,14);b(ink,x+1,77,4,8);
    }
    for(const x of [129,143])b(steel,x,35,1,11);
    // Tile ribs follow the family of circular arcs of each opera-house sail.
    function shell(x,y,w,h) {
      const edge=(u)=>y-h*(1-u*u), sign=Math.sign(w);
      for(let i=0;i<Math.abs(w);i++){
        const t=i/Math.abs(w),top=edge(t),foot=y-h*Math.max(0,1-t*1.68)**1.7;
        const c=t<.19?'#d9b7bc':t<.37?'#e9ced0':t<.7?'#fff1cb':ivory;
        b(c,x+i*sign,top,1,Math.ceil(foot-top)+1);b(ivory,x+i*sign,top);
        b('#8b7797',x+i*sign,foot,1,Math.round(y-foot));
      }
      for(let j=1;j<7;j++) l('#deb8afad',x+w*.57,y,x+w*j/7,edge(j/7));
      l(cream,x,y-h,x+w*.57,y,1);
      p(steel,x+w*.1,y-h*.55,x+w*.42,y,x,y);
    }
    b(ink,241,109,150,18);for(let x=246;x<388;x+=4){b('#a397b2',x,111,1,15);b(gold,x,119,2,3)}
    shell(313,111,-51,48);shell(297,114,-48,39);shell(352,112,-63,52);
    shell(389,113,-48,41);shell(271,118,61,60);shell(304,118,62,46);shell(336,118,61,32);
    shell(249,118,40,31);shell(228,119,42,22);
    for(let i=0;i<5;i++){b(i%2?steel:'#a87489',238-i*5,121+i*3,158+i*9,3);b(i%2?peach:cream,238-i*5,121+i*3,158+i*9)}
    b(ink,0,133,560,4);for(let i=0;i<560;i+=9)b(gold,i,133,2);
    water(137,'#8bc5ce','#2c658e');
    return (c,t,n)=>{
      shimmer(c,t,n,138);
      const {box,poly}=brushes(c);
      sail(c,wrap(490-t*5,600)-15,144,-1);
      const x=wrap(170+t*11,640)-60;
      poly(ink,x-2,149,x+44,149,x+39,154,x+3,154);box('#2c8b8b',x,149,42,2);
      box(gold,x+4,142,33,7);box(cream,x+2,142,37);box(steel,x+12,138,16,4);box(cream,x+11,138,18);
      for(let j=0;j<7;j++)box(ink,x+7+j*4,144,3,3);
      box(ivory,x+40,149,3);box(ice,x-11,154,18);box(cream,x-17,155,9);
      for(let i=0;i<5;i++)box(gold,wrap(228+t*18-i*7,248),100,3);
    };
  }
  // Travertine and marble share a half-lit round drum; Iranian arches are
  // deliberately pointed while Rome's are drawn with circular vaults below.
  function onion(x,y,w,h,base=ivory,shade='#ba95a5') {
    for(let i=0;i<=h;i++) {
      const u=i/h,R=w*(u<.3?Math.pow(u/.3,.78)*.64:Math.sqrt(1-((u-.69)/.51)**2));
      b(shade,x-R,y+i,2*R+1);b('#f1c5ac',x-R*.7,y+i,R*1.66);
      b(base,x-R*.22,y+i,R*1.2+1);b('#ffffffa1',x+R*.46,y+i,R*.17);
    }
    b(steel,x,y-w*.49,1,w*.49+1);b(gold,x-1,y-2,3,2);b('#aa747e',x-w,y+h,w*2+1);
  }
  function portal(x,y,w,h,c=steel) {
    p(c,x-w,y+h,x-w,y+w,x-w*.78,y+w*.55,x,y,x+w*.78,y+w*.55,x+w,y+w,x+w,y+h);
    b('#e38878',x-w+1,y+w,1,h-w);b('#664469',x-w+2,y+w,1,h-w);
  }
  function agra(){
    hills(108,6,'#cc8992','#bb7589');hills(117,8,'#a17189','#ed9782');
    for(let x=0;x<560;x+=4){const y=range(116,124);o('#5c6274',x,y,7,6);o('#829079',x+1,y-3,4,3)}
    // Mosque and jawab frame the marble tomb, red sandstone visible in the shade.
    for(let i=0;i<560;i+=12){
      b('#b4555a',i,111,12,20);portal(i+6,114,5,17,'#75405f');b(peach,i,111,12);b(cream,i,110,2);
    }
    for(const x of [198,426]){
      b('#894162',x-35,101,71,28);b('#d57669',x-34,103,69,23);
      for(const j of [-1,1]) {
        onion(x+22*j,92,9,10);b('#8f3e56',x+33*j-2,92,4,35);b(peach,x+33*j,91,2,31);
        onion(x+33*j,87,3,5);portal(x+23*j,106,6,18);
      }
      onion(x,81,14,16);b('#983e59',x-14,95,29,32);b(peach,x-12,96,25,30);
      portal(x,100,10,25,'#743553');portal(x,108,5,17);b('#512b52',x-35,125,71,6);
    }
    for(const dx of [-76,-54,54,76]) {
      const x=312+dx,y=Math.abs(dx)===76?66:75;
      b('#b18b9a',x-3,y,7,130-y);b(ivory,x,y,4,130-y);
      onion(x,y-8,4,5);b(steel,x-3,y-3,7,5);for(let a=-3;a<=3;a+=3)b(cream,x+a,y-3,1,5);
      for(let k=0;k<3;k++){
        const j=Math.round(y+3+k*(126-y)/3);b('#9e6884',x-5,j,11,2);b(cream,x-5,j,11);
      }
    }
    const x=312;
    b('#b88a9a',x-21,69,43,19);b(ivory,x-6,69,27,19);
    onion(x,43,24,29);b(steel,312,31,1,13);b(gold,311,33,3,2);
    for(let i=0;i<3;i++)b(peach,x+1,36+3*i,2,1);
    for(const s of [-1,1]){
      const c=x+s*32;onion(c,65,9,11);
      b('#cf9ca3',c-10,76,21,11);
      for(let i=-9;i<=9;i+=6){b(ivory,c+i,76,2,10);b(steel,c+i+2,79,3,8)}
      b('#e8bca9',c-12,85,25,45);b(ivory,c,86,13,42);b(cream,c-13,86,27,2);
      for(let i=0;i<3;i++) {
        const k=x+(21+i*12)*s;
        b(cream,k,82,2,47);b(steel,k,77,1,7);b(gold,k-1,79,3,2);
        if(i<2)for(let j=0;j<2;j++)portal(k+s*6,91+j*18,4,14,'#915e77');
      }
    }
    b('#b37c8e',x-20,78,41,53);b(ivory,x-19,79,39,50);b('#e2ad96',x-17,81,35,48);
    b('#ffe0b8',x-16,82,33,47);portal(x,85,15,43,'#a56880');portal(x,87,13,42,'#744b73');
    b(peach,x-12,107,25);portal(x,111,6,18,ink);b(gold,x,98,1,6);b(cream,x-2,102,5);
    b('#a96378',220,129,185,9);b(ivory,221,129,183,2);b(peach,221,133,183);
    for(let i=223;i<406;i+=5)b(steel,i,134,2,3);
    for(let i=0;i<320;i++) {
      const k=range(0,560);if(k>223&&k<402)continue;
      const h=range(125,139);o('#3c5e60',k,h,10,7);o('#6f8265',k,h-2,9,5);o('#a89668',k+4,h-5,4,3);
    }
    b('#466569',0,138,560,47);p('#df906b',298,138,326,138,412,182,212,182);
    p('#8bd5ce',302,138,322,138,391,182,233,182);
    for(let i=0;i<44;i++){
      const w=7+i*1.18;b(r()<.4?'#bfacc1':'#f3c2ac',312-w+range(-2,3),138+i,w*2);
    }
    for(const s of [-1,1]) {
      for(let i=0;i<17;i++){
        const d=1+i*i/20,k=x+s*(24+d*4.7),h=138+d*2.4;
        o('#284b59',k,h-8-d,3+d*.34,9+d*1.23);o('#467564',k+1,h-10-d,2+d*.25,8+d*.9);
        b('#efac65',k+2,h-12-d,1,4);
      }
      for(let i=0;i<160;i++) {
        const u=range(0,42);b(i%2?'#8BA15D':'#d58567',x+s*(33+u*2.42+r()*140),140+u,range(1,5));
      }
    }
    return (c,t,n)=>{
      const {box,line}=brushes(c);
      if(n>.02) {
        c.globalAlpha=n*.69;
        for(const dx of [-76,-54,-24,0,24,54,76])glow(c,312+dx,127,dx?11:16,'#ffb860');
        c.globalAlpha=1;
      }
      for(let i=0;i<12;i++)box(n>.6?gold:ivory,306+(i%5)*3+Math.sin(t+i)*4,140+i*2,2+i%4);
      for(let i=0;i<4;i++) {
        const x=wrap(t*11+173-i*8,610)-20,y=68+7*Math.cos(t*.74+i*.5)+i*2,d=Math.sin(t*7+i)*2;
        line(steel,x-3,y+d,x,y+1);line(steel,x,y+1,x+3,y+d);
      }
    };
  }
  function dubai(){
    hills(121,4,'#cb867f','#ffb587');
    const cobalt='#33618a',tint='#628eab';
    function highrise(x,y,w,kind) {
      const h=134-y,blue=[cobalt,steel,'#5960a3','#427e91'][kind];
      b(blue,x,y,w,h);b('#363b6c',x,y,Math.floor(w*.37),h);b(peach,x+w-2,y,2,h);
      if(kind===0) {
        p(blue,x,y,x+w,y-9,x+w,y);b(gold,x+w-1,y-11,1,14);
      } else if(kind===1) {
        b(steel,x+3,y-5,w-6,7);b(ivory,x+4,y-6,w-6);b(gold,x+w*.5,y-12,1,7);
      } else if(kind===2){
        o(blue,x+w/2,y,w/2,4);b(ice,x+w*.44,y-3,3);
      }
      for(let i=0;i<h-2;i+=3){
        b('#ffffff4b',x+1,y+i,w-3);
        if(r()<.6)b(r()<.5?gold:ice,x+range(1,w-5),y+i,3);
      }
      if(kind!==2)b(tint,x+3,y,1,h);
    }
    for(let x=-8;x<560;) {
      const w=range(8,24),y=range(x>201&&x<362?96:70,117);
      highrise(x,y,w,range(0,4));x+=w+range(0,6);
    }
    highrise(115,58,17,1);highrise(135,58,17,1);highrise(362,66,13,2);
    highrise(393,69,18,0);highrise(501,52,16,1);
    coast(270,330,105,135);
    // Burj Khalifa: receding setbacks, three reflective wings, needle spire.
    b(steel,312,17,1,77);b(cream,313,17,1,39);b('#ffe6c5',311,35,3,29);
    for(let i=0;i<12;i++){
      const y=39+i*8,rad=2+Math.floor(.91*i+i*i*.085),x=312-rad;
      b(cobalt,x,y,rad*2,134-y);b('#6aa1b5',312,y,rad,134-y);
      b('#4c83a2',x+2,y,rad*.46,134-y);b(ice,x,y,rad);b(cream,312,y,rad);
      b('#ffbd9a',312+rad-1,y,1,134-y);b(steel,x,y,1,134-y);
      for(let j=2;j<8;j+=2) {
        b('#c4e9e9b0',x+1,y+j,rad*2-2);if(i>1)b(gold,x+range(1,rad),y+j,2);
      }
      if(i>1){b(cobalt,x+rad*.48,y+1,2,8);b(ice,x+rad*.48,y,1,8);b(cream,312+rad*.6,y,1,8)}
    }
    // Behind the marina, the Dubai Frame with perforated gold cladding.
    for(const x of [426,469]){b('#a85a56',x,71,8,64);b(peach,x+3,72,5,63);b(cream,x+7,71,1,64)}
    b('#bd7160',426,70,51,9);b(gold,429,70,48,6);b(ivory,427,70,50);
    for(let i=0;i<11;i++){b('#c97958',430+i*4,73,3);for(const x of [428,471])b(gold,x,76+i*5,4,3)}
    // The hotel sail curves in both directions around the external bracing.
    b(steel,244,52,3,82);b(ivory,244,52,1,82);
    for(let i=0;i<71;i++) {
      const t=i/71,d=Math.round(t*(1-t)*63+9*t);
      b(cream,245-d,63+i,d+1);b('#7999b1',245-d,63+i,Math.round(d*.3));
      b(steel,247,63+i,t*13+1);b(ice,247+t*13,63+i,2);
      if(i%4===0)b('#cd927a',249,63+i,t*13);
    }
    for(let j=0;j<3;j++){const y=75+j*17;l(steel,244,y,229,y+9);l(cobalt,229,y+9,244,y+17)}
    b(ivory,248,74,15,3);o(ice,258,74,6,1);b(cream,219,77,17,2);
    b(ink,0,131,560,6);b(peach,0,131,560);for(let x=0;x<560;x+=6)b(gold,x,133,3);
    water(137,'#90dad9','#3d638c');
    return (c,t,n)=>{
      shimmer(c,t,n,138);
      const {box,line}=brushes(c);
      // Two waves of fountain jets and their reflections in the lagoon.
      for(let i=0;i<41;i++){
        const x=215+i*5,h=3+15*(.5+.5*Math.sin(i*.34+t*2.3))**2;
        c.globalAlpha=.5+.35*n;
        const a=i%3?ice:cream;
        line(a,x,147,x-2,147-h*.72);box(ivory,x-3,147-h,1,Math.round(h*.28));box(a,x-3,145-h);
        c.globalAlpha=.27;box(a,x,149,2,h*.5);
      }
      c.globalAlpha=.6+.4*Math.cos(t*3);glow(c,312,17,5,'#ff936c');box(cream,312,17);
      c.globalAlpha=1;sail(c,wrap(t*5+93,620)-30,155);
    };
  }
  function cairo(){
    hills(104,10,'#dc877c','#ffbf87');hills(114,8,'#b36b78','#d97670');
    function pyramid(x,y,w) {
      const h=128-y;
      for(let i=0;i<h;i++) {
        const edge=x-i*w/h,ridge=x+Math.floor(i*.31),end=x+i*w/h;
        b(i%4?'#b36561':'#a7595a',edge,y+i,ridge-edge+1);
        b(i%4?'#ed9b63':'#dd845b',ridge,y+i,end-ridge+1);b('#ffd082',end,y+i,2);
        if(i%4===1){
          for(let a=edge+2;a<end-3;a+=range(5,13)) {
            const lit=a>=ridge;
            b(lit?'#ffd185':'#d37765',a,y+i,3);b(lit?'#c9774e':'#904e57',a,y+i,1,2);
          }
        }
      }
      p('#ffdd9a',x,y,x+13,y+12,x+4,y+12);p('#cf8a74',x,y,x+4,y+12,x-12,y+12);
    }
    pyramid(425,83,66);pyramid(212,69,86);pyramid(307,42,105);
    for(let i=0;i<290;i++) {
      const x=range(0,560),y=range(122,136);b(i%2?'#d88256':'#f3a459',x,y,range(4,18),14);
      b('#ffcc7b',x,y,7);
    }
    // Cairo's limestone skyline steps down towards the plateau of Giza.
    for(let x=0;x<560;x+=10) {
      if(x>170&&x<429)continue;
      const y=range(101,123);b('#a35460',x,y,12,38);b('#d47d63',x+4,y,8,38);b(cream,x,y,12);
      for(let j=y+5;j<134;j+=6){b(steel,x+2,j,2,3);b(r()<.6?gold:ink,x+7,j,2,3)}
    }
    for(const x of [85,152,463,515]){
      b('#813f5e',x,87,9,50);b(peach,x+6,87,3,50);b('#944460',x+2,73,5,16);b(cream,x+5,72,2,15);
      p(steel,x+1,73,x+4,60,x+8,73);b('#90485c',x+4,56,1,9);
      for(const y of [73,87,100]){b(steel,x-2,y,13,4);b(gold,x-1,y,12)}
      o('#90485c',x-20,110,17,16);o('#cf7759',x-16,108,12,13);b(steel,x-20,87,1,9);
      b('#8b4958',x-39,110,40,23);b(peach,x-39,110,40);
      for(let j=x-34;j<x-3;j+=9)portal(j,114,3,11);
    }
    // Sphinx, seen in profile: tapered nemes, lion's haunches and long paws.
    p('#a45451',303,132,310,124,331,118,353,119,356,103,348,95,352,88,365,85,377,92,377,98,380,102,377,103,377,110,370,111,371,123,392,126,396,132);
    p('#dc8151',317,127,328,120,355,120,365,103,364,89,377,92,376,98,380,102,375,103,376,109,368,110,368,126,393,128,394,130);
    p('#ffbf6e',354,89,366,85,378,92,367,94,361,107,349,96);
    l('#e58b52',350,95,366,92,2);l('#bc674f',352,99,365,96);l('#bc674f',354,102,363,100);
    b('#ffca71',368,96,9);b(ink,371,97,4,2);b('#a45451',374,105,3);b(cream,368,125,20);b('#ed985b',336,127,24,2);
    b('#633e58',0,132,560,6);b('#ffbc6e',0,132,560);
    function palm(x,y,dx){
      l('#603558',x+dx,136,x,y,3);l('#9d4d58',x+dx+2,135,x+2,y);
      for(const s of [-1,1]){
        p('#404860',x,y,x+s*9,y-6,x+s*15,y-4,x+s*10,y-3,x+s*6,y+1,x+s*14,y+2,x+s*18,y+10,x+s*10,y+6,x+s*5,y+4,x+s*6,y+11,x,y+4);
        l('#59715d',x,y,x+s*9,y-4);l('#98965b',x,y,x+s*13,y+3);
      }
    }
    for(const x of [9,35,121,144,183,205,224,418,428,479,536,550])palm(x,range(95,119),range(-7,7));
    water(137,'#e6a781','#486990');
    return (c,t,n)=>{
      shimmer(c,t,n,138);
      const {box,poly,line}=brushes(c);
      if(n>.02) {
        c.globalAlpha=n*.61;
        for(let j=0;j<12;j++){
          const u=161+j*23;
          glow(c,u,127,17,'#ff9a4b');box(gold,u,131,2,1);
        }
        c.globalAlpha=1;
      }
      const x=wrap(228+t*6,640)-45;
      line(steel,x,151,x-4,121);line(steel,x-19,115,x+5,144);
      poly(cream,x-18,117,x+3,142,x-15,146,x-17,135);line(peach,x-16,125,x-5,139);
      box(ink,x-19,149,31,2);box(gold,x-15,148,23);box(steel,x-15,151,23);box(ivory,x+9,148,3);
      sail(c,wrap(500-t*4,600)-20,146,-1);
    };
  }
  function rome(){
    hills(102,9,'#c8828f','#dd947e');hills(109,9,'#a46d87','#db887c');
    // Blue-green copper lanterns over the terracotta roofs of the old city.
    for(const [x,y,w] of [[123,59,28],[454,87,15],[32,85,18]]) {
      b('#915b78',x-w,y+23,w*2,47);b('#d48675',x,y+23,w,43);
      for(let j=-w+2;j<w-3;j+=6){b(cream,x+j,y+23,2,18);b(steel,x+j+2,y+25,2,14)}
      const dome='#565986';o(dome,x,y+22,w,w);o('#7480a1',x+6,y+22,w-6,w-1);
      for(let j=-w;j<=w;j+=5)for(let i=0;i<w;i++){
        b(i%2?'#9bb7ad':'#e0a48e',x+Math.sin(Math.acos(i/w))*j,y+22-i);
      }
      b(steel,x-5,y+12-w,11,12);b(peach,x+1,y+12-w,5,11);b(steel,x,y+4-w,1,9);b(steel,x-2,y+7-w,5);
      b('#935772',x-w-1,y+22,2*w+3,4);b('#ffd78c',x-w,y+22,2*w);
    }
    for(let x=-8;x<560;){
      const w=range(17,31),y=range(95,132);
      b('#9e5161',x,y,w,182-y);b(r()<.4?'#bf6664':'#de8266',x+4,y,w-4,182-y);
      p('#903c52',x-2,y,x+5,y-6,x+w-4,y-6,x+w+2,y);b('#ee956a',x,y,w);b('#ffc783',x+4,y-5,w-9);
      b('#723f62',x+7,y-10,4,8);b(peach,x+9,y-10,2,8);
      for(let j=y+4;j<180;j+=9)for(let a=x+3;a<x+w-4;a+=6){
        b(ink,a,j,4,6);b(r()<.25?gold:'#847094',a+1,j+1,2,4);b('#ffbb80',a-1,j+6,6);
      }
      x+=w;
    }
    // The Colosseum's ellipse: narrowing openings towards each lateral edge.
    // Its outer wall collapses into the second ring, exposing the upper tiers.
    function gallery(x,y,w,h,shadow) {
      const radius=Math.floor(w*.5),c=shadow?'#4e3857':'#703850';
      o(c,x,y+radius,radius,radius);b(c,x-radius,y+radius,2*radius+1,h-radius);
      b('#332c50',x-radius,y+radius,radius,h-radius);b('#e79568',x+radius,y+radius,1,h-radius);
      if(w>6){b('#e28b69',x+radius-2,y+radius,1,h-radius);b('#ffce8a',x+radius+1,y+radius,1,h-radius)}
    }
    const broken=[3,3,3,3,3,3,3,3,3,3,3,3,3,2,2,1,1,1,1];
    o('#553353',312,132,105,14);o('#8b4c5a',312,93,96,24);
    for(let x=227;x<404;x+=11)gallery(x,76+((x-314)/26)**2,6,14,true);
    for(let i=0;i<19;i++) {
      const a=Math.sin((i/19-.5)*2.94),d=Math.sin(((i+1)/19-.5)*2.94);
      const x=Math.round(312+101*a),w=Math.round(312+101*d)-x;
      const y=Math.round(140-11*a*a),shade=i<6?'#a4555c':i<11?'#d57a5b':'#f9aa66';
      const h=broken[i]*22+1;
      b(shade,x,y-h,w,h+2);
      if(i<12) {
        const top=y-h-18;b(shade,x,top,w,18);b('#964959',x,top,w,2);b(cream,x,top,w);
        b('#aa5151',x,top+2,w,2);b('#ffb771',x,top+5,2,13);
        if(i%2===0)b('#763b50',x+w*.35,top+7,Math.round(w*.3),7);
        for(let j=0;j<3;j++)b('#8f4e55',x+2+Math.floor(j*w*.27),top-2,1,3);
      } else { for(let u=0;u<w;u++)b(shade,x+u,y-h-12+Math.floor(12*u/w)+range(-2,2),1,15) }
      for(let j=0;j<broken[i];j++) {
        const bottom=y-j*22,top=bottom-22;
        b('#8d4053',x,top,w,3);b('#ffcc84',x,top,w);b('#ffba72',x,top+4,2,18);
        if(w>4)gallery(x+Math.floor(w*.55),top+5,w-5,17,i<6);
        b('#ffdb8d',x,top+10,3);b('#a25150',x,top+11,2);
      }
      b('#572d50',x,y,w,2);b('#ffb47a',x,y,w);
    }
    b('#6c4457',0,146,560,38);b('#e79364',0,146,560);
    for(let j=0;j<160;j++)b(j%2?'#a8514e':'#b66659',range(0,560),range(148,182),range(4,21),2);
    // Umbrella pines, with the largest crowns extending over the edge of the arena.
    for(const [x,y] of [[13,84],[57,110],[167,93],[204,116],[428,112],[476,91],[546,105]]) {
      b('#472e4e',x,y,5,148-y);b('#ab5b58',x+4,y,1,147-y);
      for(let k=0;k<12;k++) {
        const u=x+range(-23,24),v=y+range(-5,5);
        l('#3a2d51',x,y+23,u,v,2);o('#314352',u,v,12,7);o('#4f6657',u+1,v-4,11,5);o('#908956',u+6,v-7,5,2);
      }
    }
    return (c,t,n)=>{
      const {box,line}=brushes(c);
      for(let i=0;i<6;i++) {
        const x=wrap(411-i*7-t*12,644)-20,y=50+5*Math.cos(i*1.4+t*.58)+5*i,k=2*Math.sin(i+t*6);
        line(steel,x-3,y+k,x,y+1);line(steel,x,y+1,x+3,y+k);
      }
      for(let i=0;i<14;i++) {
        const x=214+i*15,y=139+6*Math.sin(Math.PI*i/14);
        c.globalAlpha=.35+.65*n;box(gold,x,y,2,2);if(n>.1)glow(c,x,y,7,'#ff9b43');
      }
      c.globalAlpha=1;
    };
  }
  return [sydney,agra,dubai,cairo,rome][index-6]();
}
