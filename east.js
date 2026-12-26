import { brushes } from './pixel.js';
import { randomFrom, rect, wrap, glow } from './art.js';

// Six hand-composed skylines. Paint detail only at scene creation; small
// separate motion layers use a shared clock so pause freezes them in place.
const plum='#4c4473', navy='#343362', lilac='#896e99', dusk='#b67391',
  coral='#ed6757', red='#a83857', gold='#ffcf75', ivory='#fff1c5',
  peach='#fba482', sky='#80e6ed', blue='#386187', sea='#438d9f';

export function east(ctx,index){
  const rng=randomFrom(491+index*197);
  const {box:b,oval:o,line:l,poly:p}=brushes(ctx);
  const rnd=n=>Math.floor(rng()*n);
  const moving=[];
  // Independent lighting seed: decorating a lit floor must not shift the
  // next tower. Rows cut into the glass before any foreground occlusion.
  const rooms=randomFrom(21931+index);
  function lamps(x,y,w,h=1,chance=.35){
    const tint=rooms()<.61?gold:sky;
    for(let u=0;u<w-1;u+=3)if(rooms()<chance)b(tint,x+u,y,2,h);
  }
  function beacon(x,y,shade=gold){
    moving.push((c,t,n)=>{
      c.globalAlpha=.45+.52*(.5+.5*Math.sin(t*3+x));
      if(n>.15)glow(c,x,y,4,shade+'be');
      rect(c,shade,x,y,2,1);c.globalAlpha=1;
    });
  }
  // A stippled slope and a second range in atmosphere. User-defined
  // ridgelines do the important work; jitter only breaks up long diagonals.
  function ridge(points,body,glint,rough=2){
    for(let i=2;i<points.length;i+=2){
      const a=points[i-2],y=points[i-1],z=points[i],v=points[i+1];
      for(let x=a;x<z;x++){
        const h=y+(v-y)*(x-a)/(z-a)+rnd(rough);
        b(body,x,h,1,182);if(v>y&&rnd(3))b(glint,x,h,1,1+rnd(4));
      }
    }
  }
  function tower(x,y,w,body,shadow,rim,type=0){
    const side=Math.ceil(w*.3);
    b(body,x,y,w,182);b(shadow,x,y,side,182);b(rim,x,y,w);b(rim,x+w-1,y,1,182);
    if(type===2){
      for(let col=side+1;col<w-1;col+=3)b(shadow,x+col,y+1,1,182);
      p('#ffd8bc67',x+side,y+8,x+w-1,y+1,x+w-1,y+10,x+side,y+17);
      for(let j=y+4;j<149;j+=4)lamps(x+2,j,w-3,1,.3);
    }else for(let row=y+3;row<155;row+=4){
      if(type===1)b(shadow,x+side,row,w-side-1,2);
      for(let col=1;col<w-2;col+=3){
        if(!rnd(7))b(rnd(2)?gold:sky,x+col,row,2);
        else if(!type&&rnd(3))b('#292c5b78',x+col,row,2,2);
      }
      lamps(x+1,row,w-2,1,rooms()<.24 ? .51 : .16);
    }
  }
  function blocks(base,alt,width,body,side,rim,detail=0,start=0,end=560){
    for(let x=start;x<end;){
      const w=4+rnd(width),y=base-rnd(alt);
      if(detail)tower(x,y,w,body,side,rim,rnd(3));
      else{
        b(body,x,y,w,182);b(side,x,y,Math.ceil(w*.35),182);b(rim,x+w-1,y,1,182);
        if(w>8)b(side,x+2,y-3,w-5,3);
        for(let row=y+3;row<132;row+=4)lamps(x+1,row,w-2,1,.2);
      }
      if(!rnd(4))b(side,x+3,y-6,1,6);
      x+=w;
    }
  }
  // Tree canopies with a warm rim above the darker cluster.
  function grove(x,z,y,colors,size=6){
    b(colors[0],x,y,z-x,182);
    for(let u=x;u<z;u+=4){
      const r=2+rnd(size),v=y-rnd(size);
      o(colors[0],u,v,r,r*.75);o(colors[1],u+1,v-2,r*.8,r*.5);
      b(colors[2],u,v-2-r*.5,r*.64);b(colors[2],u+r*.6,v-r*.4,r*.26);
    }
  }
  function water(y,hue,shade,bands){
    b(hue,0,y,560,182);b(shade,0,y,560,3);
    // Break the mirrored lights into small horizontal ribbons. This is
    // cached, unlike the much sparser moving speculars below.
    ctx.save();
    for(let i=1;i<182-y;i++){
      ctx.globalAlpha=.53-i*.009;
      ctx.drawImage(ctx.canvas,0,y-2-i*2,560,1,Math.round((rooms()-.5)*(i*.45+3)),y+i,560,1);
    }
    ctx.restore();
    for(const [x,w,color] of bands){
      for(let d=2;d<182-y;d+=1+rnd(3)){
        const u=x+rnd(5)-3; b(color,u,y+d,w*.5+rnd(w));
      }
    }
    for(let i=0;i<300;i++)b(rnd(2)?'#fffad94f':'#30285366',rnd(560),y+2+rnd(36),1+rnd(13));
    moving.push((c,t,n)=>{
      if(n>0){
        for(const [x,w] of bands)for(let i=0;i<4;i++){
          const a=t*1.6+i*4.6+x;
          c.globalAlpha=n*(.32+.21*Math.cos(a));
          rect(c,x%3===0?sky:gold,x+w*.25+2*Math.sin(a),y+2+i*3,w*.38+2*Math.sin(a),1);
        }
      }
      for(let i=0;i<52;i++){
        const a=t*.38+i*.381,k=a%1;
        c.globalAlpha=.7*Math.sin(k*Math.PI);
        rect(c,n>.5?sky:ivory,wrap(i*131+k*9,560),y+4+(i*11)%20,1+5*Math.sin(k*Math.PI),1);
      }
      c.globalAlpha=1;
    });
  }
  function tokyo(){
    // Fuji seen beyond a low layer of haze, snow gullies dipping down its flank.
    ctx.save();ctx.translate(13,0);
    p('#9a7da1',20,126,104,95,156,70,182,50,193,51,197,50,203,54,233,74,282,94,367,126);
    p('#da92a5',188,58,194,51,201,53,233,74,282,94,352,126,237,98);
    p('#ffd8c2',142,77,158,68,182,50,193,51,197,50,204,54,234,75,248,81,213,71,228,80,207,70,200,62,201,69,190,59,187,69,182,71,184,62,166,80,177,62,159,75,164,69);
    p('#fff4cf',188,53,197,50,204,54,222,67,201,57,199,60);
    for(let i=0;i<7;i++)b('#ffcbaf91',85+rnd(151),78+rnd(12),24+rnd(67),1+rnd(2));
    ctx.restore();
    ridge([0,90,42,81,80,102,161,92,189,95,252,87,345,103,421,84,556,94,560,94],'#a47198','#d48796');
    blocks(123,22,9,'#b27793','#a3698c','#eb9595');
    blocks(137,28,15,'#81628c','#725982','#f59988',1);
    tower(53,72,22,lilac,plum,peach,1);tower(78,79,13,lilac,plum,peach,2);
    tower(443,83,16,lilac,plum,peach,1);tower(460,73,18,lilac,plum,peach,2);
    // Rooftop cooling towers and the red arch of a neighbourhood shrine.
    for(const x of [115,137,374,399]){
      const y=x%7+91;
      tower(x,y,17,plum,navy,peach,1);b(lilac,x+3,y-6,10,6);b(peach,x+4,y-6,9);
      for(let j=0;j<3;j++)b(plum,x+4,y-5+j*2,7);
      b(navy,x+5,y-12,1,8);b(gold,x+5,y-12);
    }
    // Tokyo Tower. Splayed feet and tapered truss sections linked by two decks.
    const x=312;
    b(red,x-1,39,3,37);b(ivory,x,40,1,32);
    for(let j=42;j<72;j+=5)b(coral,x-1,j,3,3);
    for(let dy=0;dy<4;dy++)b(ivory,x-2,56+dy*4,5);
    const legs=[[68,2],[78,3],[92,5],[104,7],[115,10],[123,14],[131,20],[140,25]];
    for(let i=1;i<legs.length;i++){
      const [u,a]=legs[i-1],[v,z]=legs[i];
      for(let side of [-1,1]){
        const color=side>0?coral:red;
        l(color,x+a*side,u,x+z*side,v,2);l(peach,x+a*side+1,u,x+z*side+1,v);
        if(v<=123)l(i===2||i===4?ivory:color,x+a*side,u,x-z*side,v);
        else l(color,x+(a-5)*side,u,x+(z-5)*side,v,2);
      }
      if(v<=123)b(i===2||i===4?ivory:coral,x-z,v,z*2+2,2);
    }
    for(const [y,r] of [[71,5],[96,10]]){
      b(red,x-r,y,r*2+1,6);b(peach,x-1,y,r+2,4);b(ivory,x-r,y,r*2+1);
      b(plum,x-r,y+2,r*2+1,2);for(let j=-r+1;j<r;j+=3)b(gold,x+j,y+2,2);
    }
    beacon(x,38,'#ff715b');
    // Low temple at the edge of the park, a wall of blossom and a commuter line.
    grove(0,224,134,[plum,'#984f84','#f3a3a5']);
    for(let i=0;i<5;i++){
      const y=92+i*10,w=13+i*2,u=222;
      if(!i){b(red,u,69,1,18);for(let j=71;j<81;j+=2)b(gold,u-1,j,3)}
      b(red,u-w+7,y,w*2-13,12); for(let j=-w+9;j<w-6;j+=4)b(gold,u+j,y+2,2,5);
      p(navy,u-w,y-3,u-8,y-4,u,y-11,u+8,y-4,u+w,y-3,u+w-3,y+2,u-w+3,y+2);
      l(peach,u,y-11,u+8,y-4);b(coral,u-w+3,y+1,w*2-6);
      for(const s of [-1,1])l(peach,u+(w-4)*s,y+1,u+w*s,y-4);
    }
    blocks(159,17,14,plum,navy,dusk,1);
    for(const u of [93,386]){
      for(const i of [-10,10]){b(red,u+i,122,4,25);b(peach,u+i+2,122,2,25)}
      b(navy,u-16,120,35,3);b(coral,u-15,123,33,2);b(coral,u-13,129,29,2);
      for(const i of [-16,17])b(navy,u+i,118,2,4);
      b(gold,u,124,3,5);
    }
    for(const [a,z] of [[0,81],[117,209],[242,283],[332,419],[460,560]])grove(a,z,147,['#713e71','#c66491','#ffaaa3']);
    b(navy,0,159,560,6);b(peach,0,159,560);for(let j=0;j<560;j+=41)b(navy,j,164,6,18);
    moving.push((c,t,n)=>{
      const x=Math.round(wrap(t*49+250,746))-163;
      for(let i=0;i<5;i++){
        const u=x+i*32;rect(c,n>.4?blue:'#f8c5b1',u,150,31,9);
        rect(c,coral,u,155,31,2);rect(c,plum,u,158,31,1);
        for(let j=2;j<29;j+=4)rect(c,n>.4?gold:plum,u+j,152,3,2);
      }
      rect(c,ivory,x+158,156,2,2);
    });
  }
  function seoul(){
    ridge([0,108,51,82,74,95,117,73,151,89,168,83,207,105,285,88,326,91,393,103,478,79,536,94,560,80],'#9888ac','#dea6af');
    blocks(128,25,17,'#a483a2','#867ba6','#f5abb0');
    ridge([0,100,54,94,141,117,193,101,260,99,277,91,306,86,321,86,346,95,357,95,397,114,484,93,560,99],'#676592','#aa729e',3);
    // The Namsan ridge, observation decks and revolving restaurant.
    b(plum,309,63,5,26);b('#f7ccba',311,63,3,26);b(ivory,313,63,1,26);
    b(plum,311,36,2,24);for(let y=39;y<57;y+=4)b(coral,311,y,2,2);
    for(const [y,r] of [[46,2],[53,4],[57,7],[60,10],[64,9]]){
      b(plum,311-r,y,r*2+1,4);b('#d796a1',311,y,r+1,3);b(ivory,311-r,y,2*r+1);
      if(r>4)for(let x=312-r;x<311+r;x+=3)b(y===60?gold:sky,x,y+1,2,2);
    }
    beacon(311,35);b(plum,295,80,2,9);b(coral,295,77,2,3);
    for(let i=0;i<22;i++){
      const x=248+i*5,y=89+Math.abs(x-314)*.23+rnd(4);
      b('#555280',x-2,y,5,30);o('#555280',x,y,5,3);b('#9c789e',x,y-2,3);
      b('#b889a8',x+2,y+4,2);b('#756595',x-1,y+9,3,3);
    }
    // Lotte World Tower: inward-curving glass ribs and an open crown.
    for(let y=54;y<136;y++){
      const a=(y-54)/82,r=Math.round(4+7*Math.sqrt(a)+3*a);
      b(blue,228-r,y,r*2+1);b('#86aec2',228,y,r);b(ivory,227+r,y);
      b('#537695',223,y,3);b(peach,228+r*.58,y);
      if(y%4===0)b('#47447766',228-r,y,r*2);
      if(y%4===2)lamps(229-r,y,2*r-2,1,.33);
      if(y%13===7)b(sky,229,y,r-2);
      if(a<.16)b('#efa2a9',227,y,2);
    }
    // Namsan's cable car follows the same catenary as its cable.
    const sag=t=>87+24*t+12*t*(1-t);
    b(plum,288,85,10,5);b(peach,287,85,12);b(gold,290,87,5);
    for(let i=0;i<=46;i++)b(navy,290-i,sag(i/46));
    b(navy,244,111,2,15);
    moving.push((c,t,n)=>{
      const f=.5+.45*Math.cos(t*.47),x=290-f*46,y=sag(f);
      rect(c,navy,x,y,1,4);rect(c,navy,x-4,y+3,9,6);
      rect(c,coral,x-3,y+6,7,2);rect(c,n>.25?gold:ivory,x-3,y+4,7,2);
      rect(c,navy,x,y+4,1,2);
    });
    blocks(136,18,14,'#69598a',plum,'#d796a1',1);
    for(const x of [32,56,80,144,166,364,423,445,467,489])tower(x,88+rnd(24),17,'#75698c','#514e7b',peach,1);
    // Hanok roofs climbing the hillside and a double-eaved gate below.
    function tiled(x,y,w){
      b('#984061',x-w+4,y,w*2-7,10);
      for(let i=6;i<2*w-5;i+=4){b(navy,x-w+i,y,3,9);b(gold,x-w+i,y+3,2,3)}
      p(navy,x-w,y-3,x-w*.5,y-4,x-w*.29,y-8,x+w*.29,y-8,x+w*.5,y-4,x+w,y-3,x+w-3,y+1,x-w+3,y+1);
      b('#8a8eaa',x-w*.29,y-8,w*.58);b('#72abb1',x-w+3,y,w*2-5);
      for(const s of [-1,1]){l(peach,x+s*w,y-4,x+s*(w-4),y);l('#806c91',x+w*.25*s,y-7,x+w*.55*s,y-2)}
    }
    for(const x of [105,133,152,188,257,279,301,330,348,381,403])tiled(x,121+Math.round(3*Math.cos(x)),14);
    tiled(312,108,21);tiled(312,118,27);
    b(lilac,289,128,47,12);b(ivory,288,127,49);
    for(const x of [297,312,327])o(navy,x,136,4,6);
    grove(0,560,139,[navy,'#444675','#856295'],4);
    for(let x=3;x<560;x+=15){b(navy,x,132,1,8);b(gold,x-1,131,3);b('#eeb3a2',x,138,12)}
    water(139,'#827ca8','#434677',[[217,15,'#ffc9ac'],[298,10,'#dd9db3'],[357,39,'#ffb384'],[150,22,'#544774']]);
    // The long steel trusses of a Han crossing, streams of headlamps in both directions.
    for(let x=-16;x<560;x+=64){
      b(navy,x-3,157,7,21);b('#e49291',x+2,157,2,21);b(plum,x-6,158,13,4);
      l(red,x,154,x+12,145);b(coral,x+12,145,41);l(red,x+52,145,x+64,154);
      for(let j=0;j<5;j++)l(red,x+12+j*8,j%2?154:146,x+20+j*8,j%2?146:154);
      for(let j=0;j<3;j++)b(gold,x+12+j*20,145,2);
      b(blue,x,157,62);b(sky,x+1,157,9);
    }
    b(navy,0,154,560,4);b(peach,0,155,560);
    moving.push((c,t,n)=>{
      for(let i=0;i<26;i++){
        const x=wrap(i*131+(i%2?-19:17)*t,560);
        rect(c,i%2?'#ff6969':ivory,x,152+i%2,3,1);
        if(n>.32)rect(c,i%2?'#ff696989':'#fff1c589',x+2,167+i%5,4,1);
      }
    });
  }
  function beijing(){
    ridge([0,94,67,74,96,85,119,71,162,89,227,78,319,96,403,87,444,76,483,83,508,76,560,90],'#c08590','#efa089');
    blocks(117,22,14,'#af647b','#975f7e','#ffb074');
    // Concave waist of the CITIC tower and stepped CBD blocks.
    for(let y=57;y<121;y++){
      const r=6+Math.pow((y-86)/17,2);
      b(lilac,148-r,y,2*r);b(plum,148-r,y,4);b(peach,147+r,y);
      if(y%5===0)b(dusk,148-r,y,2*r);
    }
    tower(166,78,10,lilac,plum,peach,2);tower(137,88,7,lilac,plum,peach,1);
    grove(0,560,122,['#59395d','#865074','#eb8b7a'],11);
    function tiles(x,y,w,h,face,glaze){
      for(const s of [-1,1]){
        p(face,x,y-h,x+s*w*.52,y-h*.39,x+s*w,y-2,x+s*(w-4),y+3,x,y+5);
        for(let j=1;j<10;j++)l('#ffffff27',x+s*j*w*.024,y-h*.72,x+s*j*w*.1,y);
        l(glaze,x,y-h,x+s*w*.52,y-h*.39);l(glaze,x+s*w*.52,y-h*.39,x+s*w,y-3);
        l(gold,x+s*(w-5),y+1,x+s*(w+1),y-5);
      }
      b(plum,x-w+4,y+1,w*2-7,4);b(glaze,x-w+3,y,w*2-5);
      for(let j=7;j<2*w-6;j+=4)b(gold,x-w+j,y+2,2);
    }
    // Small lookout towers and the layered galleries of the side halls.
    for(const x of [78,206,423,515]){
      b(red,x-12,88,25,27);tiles(x,86,17,12,blue,peach);
      for(let j=-9;j<=9;j+=6)b(gold,x+j,91,3,6);
      tiles(x,99,24,9,red,gold);b(gold,x,67,1,8);o(gold,x,72,2,2);
    }
    for(const x of [0,77,154,231,393,470,547]){
      b(red,x-33,121,67,24);
      for(let a=-29;a<32;a+=7){
        b('#632e54',x+a,121,5,17);b(gold,x+a,124,4);b(gold,x+a+2,124,1,4);
      }
      tiles(x,118,44,17,'#c65749',gold);
    }
    // Temple of Heaven: circular triple roof and its white marble terraces.
    for(let j=0;j<3;j++){
      const u=26+9*j,y=71+j*18;
      b(red,312-u+9,y,2*u-17,20);b(coral,315,y,u-11,20);
      for(let x=312-u+11;x<312+u-10;x+=6){b(navy,x,y+5,4,14);b(gold,x+4,y+5,1,14);b(peach,x,y+8,4)}
      tiles(312,y,u,j?23:26,blue,'#7ad9cf');
    }
    o('#ba5f42',312,43,4,4);o(gold,313,42,3,3);b(ivory,312,35,1,6);
    for(let k=0;k<3;k++){
      const y=127+k*8,w=44+k*12;
      b(lilac,312-w,y,w*2,9);b('#ffd5b8',312-w,y,w*2,3);
      for(let j=0;j<2*w;j+=5)b(ivory,312-w+j,y-3,2,6);
    }
    p(dusk,304,126,320,126,337,153,287,153);for(let i=0;i<12;i++)b(peach,304-i,127+i*2,16+i*2);
    for(const [x,z] of [[0,259],[365,560]])grove(x,z,148,[navy,'#50416b','#bc5e6d'],10);
    b('#833f59',0,154,560,28);b(red,0,157,560,3);b(gold,0,155,560);
    // Silk lanterns hung between lamp posts, swaying in the breeze.
    for(let x=-32;x<560;x+=94){
      b(navy,x,122,3,39);b(gold,x-1,121,5);
      for(let j=0;j<94;j++)b(navy,x+j,124+10*Math.sin(j/94*Math.PI));
    }
    moving.push((c,t,n)=>{
      for(let x=15;x<560;x+=94){
        const u=x+Math.sin(t*1.5+x)*1.2;
        rect(c,red,u,134,1,16);rect(c,coral,u-3,136,7,8);rect(c,gold,u-1,135,3,10);rect(c,ivory,u,138,1,4);
        if(n>.2)glow(c,u,140,11,'#ff652985');
      }
    });
  }
  function shanghai(){
    blocks(122,36,12,'#9979ac','#8b73a4','#d691ab');
    blocks(132,28,20,'#6b6297','#52487b','#f494a2',1);
    // Pudong from across the Huangpu. The indicated blue slit is open sky.
    tower(374,67,24,'#437493',plum,sky,1);
    b(blue,374,52,3,22);b(blue,395,52,3,22);b(blue,374,52,23,4);b(sky,374,52,23);
    l(sky,397,52,384,126);l(sky,374,52,374,125);b('#6cccd8',377,66,19);
    for(let j=0;j<9;j++)tower(352-j,66+j*6,7+j*2,blue,plum,peach,1);
    b(blue,355,57,2,12);beacon(355,56);
    // Glass ribbon of the Shanghai Tower. Highlight rotates around the facade.
    for(let y=37;y<132;y++){
      const r=Math.min(1,(y-36)*.2),s=(y-37)/94,w=(16+s*13)*r,x=411-w*.5+2*Math.sin(6*s);
      b(blue,x,y,w);b('#599ab0',x+w*.42,y,w*.58);b('#99cad5',x+w*.77,y,w*.23);
      b('#f8c6ba',x+w*(.72+.21*Math.cos(3.8*s)),y,2);
      if(y%4===1)b('#46337545',x,y,w);
      if(y%4===2)lamps(x+1,y,w-4,1,.26);
      if(y%19===17)b(plum,x,y,w);
    }
    b(ivory,405,38,11);beacon(414,37);
    // Oriental Pearl observation spheres: bands, facets, three sloping legs.
    for(const x of [79,153,206,257,455,486])tower(x,80+rnd(21),15+rnd(9),lilac,plum,peach,1);
    b(plum,301,36,3,98);b(peach,302,36,2,97);beacon(302,35);
    for(let y=41;y<64;y+=4)b(red,301,y,3,2);
    for(const s of [-1,1]){
      b(plum,302+s*4,70,3,66);b(ivory,304+s*4,70,1,66);
      l(plum,302,102,302+s*19,135,4);l(peach,305,102,305+s*19,135);
    }
    for(const [y,r] of [[57,4],[73,10],[88,5],[95,5],[110,15]]){
      o(plum,303,y,r);o('#a23c74',304,y,r-1);o('#df4f7a',305,y-1,r-2);o(peach,303+r*.33,y-r*.39,r*.4,r*.33);
      for(let j=-r*.6;j<r*.6;j+=3)b('#ffe0b55c',303+j,y-r*.56,1,r*1.15);
      b(navy,303-r,y,r*2+1,3);b(ivory,303-r,y-1,r*2+1);
      for(let k=-r+2;k<r;k+=3)b(gold,303+k,y,2);
    }
    blocks(139,15,12,blue,navy,sky,1);
    // A reach of the Bund opposite the glass towers: arcades, stone
    // balustrades, a low copper dome and the Custom House clock tower.
    for(const [x,w,y] of [[51,26,118],[78,36,113],[115,24,119],[140,37,115],[178,28,117],[207,58,118],[266,17,120]]){
      b('#c08583',x,y,w,140-y);b('#95577b',x,y,5,140-y);b(gold,x-1,y,w+1);
      for(let u=3;u<w-2;u+=5){
        b(plum,x+u,y+3,3,15);o(plum,x+u+1,y+4,1,2);b(gold,x+u,y+4,2,3);
        b(peach,x+u-1,y+2,1,16);b(gold,x+u+1,133,2,3);
      }
      b(peach,x,129,w);b(ivory,x,131,w);
    }
    o(blue,237,111,11,9);o(sea,240,110,6,6);b(plum,235,99,5,6);b(gold,236,98,3);
    b('#c08583',225,111,25,7);for(let i=0;i<6;i++)b(gold,226+4*i,112,2,4);
    p(dusk,221,120,236,112,252,120);l(gold,221,120,236,112);l(gold,236,112,252,120);
    b(plum,179,96,16,25);b(peach,182,96,13,25);b(gold,178,95,19);b(peach,181,92,12,3);
    b(blue,184,87,7,5);b(gold,187,81,1,7);o(gold,187,104,5);o(navy,187,104,4);
    b(ivory,187,101,1,4);b(ivory,187,104,3);b(peach,177,111,20,2);
    b(plum,0,140,560,4);b(peach,0,139,560);
    water(143,'#646197',navy,[[88,18,'#ed887b'],[149,10,'#cc75b0'],[210,18,'#879fc3'],[290,19,'#fb6b92'],[370,30,'#ddb0b7'],[402,20,'#aaadcf']]);
    moving.push((c,t,n)=>{
      for(let j=0;j<10;j++)rect(c,n>.4?sky:gold,302+Math.sin(t*1.8+j*.6)*13,110,2,1);
      const x=wrap(298-t*14,650)-76;
      rect(c,navy,x,156,68,5);rect(c,peach,x+5,148,58,8);rect(c,plum,x+10,144,14,4);
      for(let i=0;i<2;i++)for(let j=0;j<13;j++)rect(c,n>.5?gold:blue,x+7+j*4,149+i*4,3,2);
      rect(c,ivory,x+67,158,11,1);rect(c,ivory,x+70,161,14,1);
    });
  }
  function hongkong(){
    // The steep rise of Victoria Peak directly behind the waterfront.
    ridge([0,108,72,80,109,87,169,70,206,78,269,58,304,68,378,56,401,63,434,58,484,87,560,76],'#75689e','#b9779c');
    ridge([0,123,61,93,122,104,209,80,231,86,285,72,314,80,351,68,382,76,437,65,492,98,560,88],'#504c83','#94749f');
    for(let x=0;x<560;x+=6){const y=117-31*Math.sin(Math.PI*x/560)+rnd(11);b(lilac,x,y,5,27);b('#ec94ad',x,y,5);b(gold,x+3,y+3,2)}
    blocks(133,34,13,'#635589',plum,'#ae93c7',1);
    for(const x of [24,52,81,127,164,191,228,261,348,414,452,479,500])tower(x,72+rnd(27),12+rnd(12),blue,navy,sky,rnd(3));
    // IFC's terraced, silver crown.
    for(let i=0;i<5;i++)tower(389-i*2,38+i*3,9+i*4,'#657fb3',plum,'#9ed5e6',2);
    for(let i=0;i<4;i++)b(sky,387+i*4,39,1,6);
    // Bank of China: stacked triangulated planes taper toward the two masts.
    for(const x of [295,307]){b(navy,x,38,1,31);beacon(x,37)}
    p(navy,293,51,309,64,309,77,325,93,325,138,293,138);
    p(blue,294,54,308,65,308,77,294,93);
    p(sea,294,93,309,77,324,93,309,109);
    p('#6275ab',294,93,324,123,294,123);
    for(let y=71;y<135;y+=3)b('#15164255',294,y,y<93?14:30);
    for(let y=69;y<130;y+=4)lamps(295,y,y<93?12:28,1,.20);
    l(sky,293,51,309,64);l(sky,309,64,309,77);l(sky,293,51,293,127);
    for(const x of [293,325]){l(ivory,x,93,309,77);l(ivory,x,93,618-x,125);b(sky,x,93,1,40)}
    b(sky,309,77,1,58);
    blocks(143,20,13,blue,navy,peach,1);
    // Suspended double-sided neon signs over the waterfront. The pictograms
    // show a bowl of noodles and the cups of a tea room, not lettering.
    for(const [x,y,tea] of [[54,111,1],[123,103,0],[229,105,1],[344,107,0],[472,102,1]]){
      const color=tea?gold:sky;
      b(navy,x-7,y+2,10,2);b(navy,x-7,y+20,10,2);b(navy,x,y,13,25);
      b(tea?'#c04972':'#2e9fae',x+1,y+1,11,23);b(plum,x+2,y+2,9,21);
      b(color,x+2,y+1,9);b(color,x+2,y+23,9);
      if(tea){
        b(color,x+3,y+10,6,5);b(color,x+8,y+11,3,3);b(plum,x+8,y+12,2);
        b(color,x+4,y+15,4);b(color,x+3,y+17,7);
        l(color,x+5,y+8,x+4,y+5);l(color,x+8,y+8,x+7,y+5);
      }else{
        b(color,x+3,y+12,7);b(color,x+4,y+13,5,3);b(color,x+5,y+16,3);
        l(color,x+4,y+10,x+8,y+5);l(color,x+6,y+11,x+10,y+6);
      }
      moving.push((c,t,n)=>{
        if(!n)return;
        c.globalAlpha=n*(.53+.19*Math.sin(t*1.6+x));
        glow(c,x+6,y+12,18,tea?'#ff4e8b9a':'#57f6e297');
        c.globalAlpha=1;
      });
    }
    water(141,'#574d8a',navy,[[4,33,'#ce7389'],[67,35,'#708bbe'],[144,11,'#ce7ead'],[203,25,'#fd8684'],[297,21,'#729fbe'],[372,28,'#6aaeca'],[487,29,'#e18099']]);
    // Traditional red-sailed junk. Batten spacing and hull bob together.
    moving.push((c,t,n)=>{
      const x=Math.round(wrap(t*8+267,645))-31,y=159+Math.round(Math.sin(t*1.7));
      const {box,line,poly}=brushes(c);
      for(const [j,h,w] of [[0,23,10],[12,34,15],[27,18,9]]){
        box(navy,x+j,y-h,1,h);
        poly(n>.4?red:coral,x+j,y-h,x+j+w-1,y-h*.72,x+j+w,y-7,x+j,y-4);
        for(let i=0;i<4;i++)line(red,x+j,y-h+3+i*h*.2,x+j+w-1,y-h*.72+2+i*h*.13);
      }
      poly(navy,x-9,y-4,x+14,y-1,x+43,y-5,x+37,y+3,x-2,y+3);
      box(gold,x,y-1,25);box(ivory,x-14,y+1,10);box(coral,x+3,y+5,21);
    });
  }
  function singapore(){
    blocks(128,33,12,'#8c8daa','#72769f','#ffc497');
    for(const x of [15,56,81,99,125,157,178,199,228,410,459,491,529])tower(x,63+rnd(29),12+rnd(21),sea,blue,sky,rnd(3));
    blocks(141,29,17,'#416b8d',plum,peach,1);
    // Marina Bay Sands: curved fins framing reflective tower facades,
    // interrupted by the two vertical voids below the long sky park.
    for(const x of [255,298,341]){
      p(plum,x+7,62,x+35,62,x+27,140,x-3,140,x+3,110);
      p('#5194ad',x+14,62,x+35,62,x+27,140,x+3,140,x+9,106);
      p('#ced8c5',x+7,62,x+11,62,x+6,114,x,140,x-4,140,x+2,115);
      for(let y=66;y<140;y+=3){
        const u=x-(y-62)*.101;
        b('#29416b83',u+8,y,26);b('#ffc2b288',u+14,y+1,11);b(ivory,u+34,y,2,3);
        if(!rnd(3))b(gold,u+13+rnd(14),y+1,3);
        lamps(u+9,y+1,22,1,.25);
      }
      l('#f5bb94',x+18,63,x+9,135);l('#9edcde',x+31,63,x+24,135);
    }
    p(plum,241,54,388,50,377,61,352,67,274,67,252,63);
    p('#e49a84',241,54,388,50,381,58,260,62);
    l(gold,240,54,389,50,2);l(ivory,257,59,382,55);
    b(blue,263,50,113,3);b('#b9e8d8',297,48,32,5);b(sea,298,50,31,3);
    for(const x of [257,264,280,286,340,356,374,377]){
      const y=44+rnd(4); b(plum,x,y,1,7);o(blue,x,y,4,2);b('#95ca9e',x,y-2,4);
    }
    // ArtScience Museum petals surround the central oculus.
    b(plum,217,128,33,13);
    for(const s of [1,-1,.4,-.4]){
      p('#b4d9d8',233,134,233+s*24,129,233+s*35,111,233+s*30,107,233+s*11,114);
      p(blue,233,134,233+s*24,129,233+s*35,111,233+s*20,123);
      l(ivory,233+s*30,107,233+s*35,111);
    }
    // Gardens by the Bay. The luminous lattices follow the funnel curve.
    for(const [x0,x1,y0,y1] of [[80,128,110,90],[128,170,90,102],[398,443,101,90],[443,483,90,108]]){
      for(let x=x0;x<x1;x++){
        const f=(x-x0)/(x1-x0),y=y0+f*(y1-y0)+6*Math.sin(f*Math.PI);
        b(navy,x,y,1,3);b(x%5===0?gold:peach,x,y);
      }
    }
    for(const [x,y,r] of [[80,102,13],[128,77,21],[170,94,16],[398,90,18],[443,73,23],[483,101,14]]){
      b(plum,x-3,y+18,7,45);b(dusk,x+1,y+15,3,50);
      o(plum,x,y,r,5);o('#bf6686',x,y-1,r-2,3);b(peach,x-r+4,y-2,r*2-7);
      for(let j=-r+4;j<r-3;j+=4)b(j%3?sky:gold,x+j,y+2,2);
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const u=x+s*(r-i*6);
        l(red,u,y,x+s*(r*.45-i*2),y+9);l(dusk,x+s*(r*.45-i*2),y+9,x-s*i,y+23);
        l(peach,u,y-3,x-s*4,y+15);
      }
      beacon(x,y,'#ff97b4');
    }
    grove(0,560,143,['#255373','#387283','#80b6a0'],4);
    water(146,'#5289a3','#354464',[[69,13,'#bf6c91'],[109,26,'#bf6c91'],[253,29,'#9cc6bf'],[295,30,'#b3cfc3'],[349,25,'#e8c3a3'],[433,21,'#c37b91']]);
    // Fountain jets sweep in phase along the promenade.
    moving.push((c,t,n)=>{
      for(let j=0;j<12;j++){
        const q=4+Math.round((1+Math.sin(t*1.5+j*.52))*4);
        for(let k=0;k<q;k++)rect(c,n>.5?(j%2?sky:'#ff9dcf'):'#def5e4b8',264+j*9+k*k*.027,149-k,1,1);
      }
    });
  }
  [tokyo,seoul,beijing,shanghai,hongkong,singapore][index]();
  return (c,t,n)=>{for(const f of moving)f(c,t,n)};
}
