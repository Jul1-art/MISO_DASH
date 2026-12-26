import { brushes } from './pixel.js';
import { randomFrom, wrap } from './art.js';

// One continuous panorama per stop. The sky shines through the ironwork;
// water, wheels, light and street traffic run independently of the runner.
export function europe(ctx,index) {
  const {box:b,oval:o,line:l,poly:p}=brushes(ctx);
  const rnd=randomFrom(8338+index), r=n=>Math.floor(rnd()*n);
  const ink='#443858', dusk='#735677', lilac='#a77991', pink='#df988a', rim='#ffdbac',
    gold='#ffcf75', cream='#fff2d9', copper='#c06457';
  const cols=(x,y,n,d,h,c,w=1)=>{for(let i=0;i<n;i++)b(c,x+i*d,y,w,h)};
  function wall(x,y,w,h,col,side=dusk,light=rim){
    b(col,x,y,w,h);b(side,x,y,Math.ceil(w*.23),h);b(light,x+w-1,y,1,h);b(light,x,y,w);
  }
  function trees(y,c,shade,top,sz=6,x0=0,x1=560){
    for(let x=x0;x<x1;x+=sz-1){
      const a=y-r(sz),s=sz+r(3);
      o(shade,x,a,s,sz);o(c,x+1,a-2,s-1,sz-1);
      for(let j=0;j<5;j++)o(j%3?c:top,x+r(sz)-2,a-r(sz),2+r(3),2);
    }
  }
  function distant(c,level,span){
    for(let x=0;x<560;){
      const w=4+r(12),y=Math.round(level-r(span)-3*Math.sin(x*.09));
      b(c,x,y,w,180-y); b(c,x+1,y-2,w*.57,3);b(c,x+2,y-r(7),1,7);
      b('#ffd1ac6a',x+w-2,y,2,160-y);
      for(let i=y+2;i<143;i+=3)cols(x+1,i,w/3-1,3,1,'#37294835');
      x+=w;
    }
  }
  function river(y,base,lit){
    b(base,0,y,560,182-y);
    for(let i=0;i<1200;i++) {
      const x=r(560),v=y+r(182-y);
      b(i%4 ? '#38346435' : lit+'70',x,v,1+r(12));
    }
    for(let i=0;i<55;i++){
      const x=r(560);
      for(let j=0;j<13;j++)b(i%2?lit+'78':'#43366045',x+r(3),y+j,2+r(7));
    }
  }
  function ripples(g,t,night,y){
    g.globalAlpha=.68;
    for(let i=0;i<57;i++){
      const x=(i*137)%560,shift=2*Math.sin(t*2.75+i),v=y+Math.floor((i*13)%17);
      g.fillStyle=i%3===0 ? gold : night ? '#7ca8d4' : cream;
      g.fillRect(x+Math.round(shift),v,4+Math.round(shift),1);
    }
    g.globalAlpha=1;
  }
  function launch(g,x,y,t,night){
    const {box,poly}=brushes(g);
    g.save();g.translate(Math.round(x),Math.round(y+Math.sin(t*2)*.7));
    poly(ink,0,0,40,0,35,4,3,4);box(copper,1,1,36);box(cream,1,-1,38);
    box('#49527a',5,-5,26,4);box('#e7c6bd',4,-6,28);box(cream,25,-8,5,2);
    for(let i=0;i<6;i++)box(night>.3?gold:'#93c8d8',7+i*4,-4,3,2);
    box('#fff7ca',37,0,2);box('#fee1a7ab',-9,3,17);box('#fff5c0ab',-4,4,8);
    g.restore();
  }
  function paris(){
    // Montmartre in lavender haze, with the stepped domes of Sacré-Cœur.
    p('#d39190',0,114,53,100,116,83,152,94,210,113,316,139,0,156);
    for(let i=0;i<145;i++){
      const x=r(220),y=89+Math.round(Math.abs(111-x)*.24)+r(6);
      b(i%2?'#c58691':'#b27991',x,y,3+r(10),20);
    }
    distant('#ba7a8e',121,17);
    // The church sits on its stepped hillside, behind a darker belt of trees.
    const stone='#ffe0b8',shade='#c5838d',shadow='#965679';
    wall(90,89,47,19,stone,shade,cream);wall(85,96,53,12,'#ecae96',shade);
    function dome(x,y,w,foot){
      wall(x-w,y,w*2+1,foot-y,stone,shade,cream);
      for(let j=0;j<w+4;j++){
        const u=j/(w+3),d=Math.round(w*Math.sqrt(1-u*u));
        b(shade,x-d,y-j,2*d+1);b('#edb396',x-d*.68,y-j,d*1.66+1);
        b(stone,x-d*.3,y-j,d*1.24+1);b(cream,x+d*.48,y-j,1+d*.28);
      }
      b(shadow,x,y-w-10,1,7);b(shadow,x-2,y-w-8,5);b(cream,x+1,y-w-5,1,3);
      b(cream,x-w-1,y,2*w+3);b(shade,x-w-1,y+1,2*w+3);
      for(let u=-w+1;u<w;u+=3){b(shadow,x+u,y+3,2,6);b(cream,x+u,y+5,1,4)}
      b(cream,x-w-1,y+9,2*w+3);
    }
    dome(136,69,4,106);cols(133,81,3,3,21,shade);b(cream,130,79,12,2);
    dome(111,72,10,98);dome(94,84,5,101);dome(128,84,5,101);
    p(cream,98,96,111,82,124,96);o(shade,111,90,3);o(shadow,111,90,2);b(gold,111,90);
    b(cream,99,94,25,12);b(shade,99,94,25);b(shadow,99,105,25,3);
    for(const x of [103,111,119]){
      o(shade,x,100,3);b(shade,x-3,100,7,5);o(shadow,x,100,2);b(shadow,x-2,100,5,5);b(gold,x+1,102,1,3);
    }
    for(let j=0;j<4;j++)b(j%2?shade:stone,101-j,105+j,21+j*2);
    trees(108,'#90577c','#76506d','#cd8387',5,66,99);trees(108,'#90577c','#76506d','#cd8387',5,127,169);
    // Cream façades, continuous iron balconies and slate mansards.
    for(let x=-4;x<560;){
      const w=18+r(23),y=(x<139&&x>54?120:110)+r(13),h=145-y;
      wall(x,y,w,h,['#e4a08c','#efba9b','#ffc198'][r(3)],'#aa6c77');
      p(dusk,x-1,y,x+3,y-8,x+w-3,y-8,x+w,y);
      b('#8e758f',x+4,y-7,w-7,5);b(rim,x+4,y-8,w-6);
      for(let u=x+3;u<x+w-2;u+=5){
        b(ink,u,y-4,3,4);b(cream,u,y-4,2);b(lilac,u,y-3,1,2);
        for(let j=y+2;j<143;j+=6){b(dusk,u,j,2,4);b(r(8) ? pink:gold,u+1,j,1,2)}
      }
      b(dusk,x,y+6,w);b(rim,x,y+7,w);b(dusk,x,y+18,w);
      for(let i=0;i<2;i++){const a=x+r(w-5);b(dusk,a,y-11,3,6);b(copper,a,y-13,1,2)}
      if(x>0&&x%4===0){
        const u=x+Math.floor(w*.54);o(dusk,u,y-7,7,10);o('#847792',u+2,y-7,5,10);
        b(rim,u+2,y-16,2,11);b(ink,u,y-20,1,4);b(cream,u-7,y-2,15,2);
      }
      x+=w;
    }
    // A tapered, open lattice. Four rails and curved lower arch are drawn
    // separately to keep the negative space between the legs visible.
    const cx=311;
    function rail(d,side){return Math.round(cx+side*(1.3+d*.058+26*(d/103)**3.65))}
    for(const sign of [-1,1]){
      const x=d=>rail(d,sign),z=d=>x(d)-sign*Math.max(2,Math.round(1.5+d*.074));
      for(let i=6;i<103;i+=5){
        const end=Math.min(103,i+5);
        l(dusk,x(i),41+i,z(end),41+end);l(dusk,z(i),41+i,x(end),41+end);
        l(ink,x(i),41+i,x(end),41+end,2);l(ink,z(i),41+i,z(end),41+end,2);
        l('#e59172',x(i)+1,41+i,x(end)+1,41+end);
      }
      for(let j=0;j<=21;j++){
        const yy=142-Math.sqrt(1-(j/21)**2)*13;
        b(ink,cx+sign*j,126,1,yy-126);b(pink,cx+sign*j,yy,1);
      }
      b(dusk,x(103)-5,143,13,3);
      for(let i=0;i<6;i++)b(copper,cx+sign*(i+1)*3,128+Math.round(i*i*.15));
    }
    for(const [y,w] of [[46,4],[48,3],[102,13],[123,23]]) {
      b(ink,cx-w,y,w*2+2,4);b(rim,cx-w,y,2*w+2);cols(cx-w+1,y+2,w,2,1,copper);
    }
    b(ink,cx,36,1,11);b(cream,cx+1,39,1,7);b(ink,cx-1,41,3,4);
    b(gold,cx,36);
    trees(144,'#61706a','#4a5065','#bd9467',5);
    river(148,'#886c9b','#ffb47f');b('#68425f',0,145,560,4);b(rim,0,145,560);
    // A stone bridge reflected in the Seine.
    for(let x=0;x<560;x+=82){
      for(let j=0;j<82;j++)b('#6b4c65',x+j,151,1,17-13*Math.sqrt(1-((j-41)/41)**2));
      wall(x-4,151,9,17,'#c48681','#945769');b(ink,x-6,150,13,3);b(rim,x-6,150,13);
      for(const s of [-4,4]){b(ink,x+s,140,1,10);o(gold,x+s,140,1,2)}
    }
    b(ink,0,150,560);cols(0,148,187,3,2,dusk);b(dusk,0,147,560);
    return (g,t,n)=>{
      ripples(g,t,n,156);launch(g,wrap(t*12+195,610)-45,163,t,n);
      const {box,star}=brushes(g);
      if(n>.01){
        // Edge illumination traces both legs, the beacon itself only pulses.
        g.globalAlpha=n*.83;
        for(let i=12;i<100;i++)for(const sign of [-1,1])box('#f79042',rail(i,sign),41+i);
        for(let j=-20;j<=20;j++)box(gold,cx+j,142-Math.sqrt(1-(j/21)**2)*13);
        for(let i=0;i<42;i++){
          const d=9+i*67%92;
          g.globalAlpha=n*(.58+.42*Math.sin(t*3+i*4));box(gold,rail(d,i%2?1:-1),d+41);
        }
        for(const [v,s] of [[104,11],[125,21]])box(gold,cx-s,v,s*2+1);
        star(cream,cx,36,1+Math.round(.7*Math.cos(2*t)));g.globalAlpha=1;
      }
    };
  }
  return paris();
}
