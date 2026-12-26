import { brushes } from './pixel.js';
import { glow } from './art.js';
import { dog, cat, kibble } from './sprites.js';
import { hind } from './hind.js';

const ink = '#261d42', mint = '#73ffe1';
export function drawGlobe(canvas) {
  const {oval:o,box:b} = brushes(canvas.getContext('2d'));
  o(ink,11,11,11); o('#2973ac',11,11,9); o('#48c6ea',10,10,8);
  b('#b1f894',6,5,9,3); b('#60d67c',4,7,7,3); b('#348f68',6,10,5,2);
  b('#47b86a',10,11,7,4); b('#a3ec68',10,11,6,2); b('#45b66a',12,15,3,3);
  b('#fffbd4',6,6,3,1); b('#fffbd4',4,8,2,2); b('#fffbd4',17,8,1,2);
}

export function drawCard(ctx, x, y, t) {
  const {box:b,line:l,star:s} = brushes(ctx);
  ctx.save(); ctx.translate(Math.round(x),Math.round(y+1.8*Math.sin(t*4)));
  glow(ctx,0,0,20,'#7bfbdaae');
  b(ink,-11,-8,22,16); b('#ffd475',-9,-6,18,12); b('#fff3cb',-9,-6,18,9);
  for(const side of [-1,1]) l('#d78a52',side*9,-5,0,1,2);
  b('#c2405c',-3,-1,7,4);b('#ef5860',-2,-2,5,5);b('#ffcc89',-1,-1,2,1);
  s(mint,10,-7,2+Math.sin(t*4));s('#fff29a',-10,6,1);
  ctx.restore();
}

const pages = [
  [['↑ / Espace','Saute. En plein vol, recommence pour un double saut.'],
   ['Maj / D','Accélère. Sur mobile, balaie vers la droite.'],
   ['↓ / S','Plonge en vol, glisse hors des accès turquoise.'],
   ['Turbo','16 croquettes pour décoller. 3 en un saut pour l’aimant.']],
  [['↓ / S','Prends la rampe turquoise, puis descends d’un étage.'],
   ['↑ / Espace','Remonte. Sur mobile, balaie vers le haut ou le bas.'],
   ['Maj / D','Rejoins le toit, ou laisse Miso remonter tout seul.'],
   ['Courrier','Une carte par ville : +5 croquettes et une vie, jusqu’à 20.']],
  [['↑','Saute au départ de l’onde au sol.'],['Au sol','Reste sous les projectiles du Hind.'],
   ['Cockpit','Blindage ouvert ? Saute face à MAUS. Le tir est automatique.'],
   ['E / IEM','À 100 %, brise le blindage. Contre au dernier instant pour frapper plus fort.']]
];

// Small looping demonstrations use the same sprites as the full game.
function lesson(ctx,page,runner,t) {
  const {box:b,oval:o,line:l} = brushes(ctx);
  const g=ctx.createLinearGradient(0,0,0,85);
  g.addColorStop(0,'#494789');g.addColorStop(.61,'#e78499');g.addColorStop(1,'#ffd695');
  b(g,0,0,274,86);o('#ffefae',page===2?93:207,32,21);
  for(let i=0;i<25;i++) {
    const x=i*13-12, h=39+(i*17)%26;
    b('#754879',x,h,11,50); b('#b86284',x,h,3,30);
    for(let y=h+4;y<85;y+=6)b((i+y)%3?'#543f70':'#ffd78b',x+5,y,4,3);
  }
  const slab=(x,y,w)=>{b(ink,x,y,w,36);b('#ff9a66',x,y,w,4);b('#ffdf8d',x,y,w,1)};
  const p=t%3/3, x=30+210*p;
  if (page===0) {
    slab(0,68,92);slab(177,68,98);
    const angle=u=>Math.max(0,Math.min(1,(u-60)/150))*Math.PI;
    for(const u of [96,135,174]) if(x<u-9)kibble(ctx,u,54-35*Math.sin(angle(u)),t*4);
    const v=Math.sin(angle(x));runner(ctx,x,68-35*v,t,v>.01?'jump':'run',1,{stride:t*17,holstered:true});
  } else if(page===1) {
    slab(0,37,274);b('#424569',0,44,274,42);slab(0,80,274);
    for(let i=0;i<5;i++){b('#302751',6+i*55,48,41,25);b('#a9739a',8+i*55,50,37,21);b('#ffcd9e',8+i*55,50,37,8);b(ink,24+i*55,50,2,23);}
    const ramp=u=>{const k=Math.max(0,Math.min(1,(u-65)/62,(208-u)/62));return Math.round(43*k*k*(3-2*k))};
    for(let u=65;u<=208;u++) {b('#424569',u,37,1,8);b(ink,u,37+ramp(u),1,6);b(mint,u,37+ramp(u),1,2)}
    if(x<127)drawCard(ctx,136,64,t);
    runner(ctx,x,37+ramp(x),t,'run',1,{stride:t*17,holstered:true});
  } else {
    slab(0,77,274);hind(ctx,171,40,t,false,false,'exposed');
    const v=Math.max(0,Math.sin(p*Math.PI*2));
    runner(ctx,44,77-30*v,t,v>.01?'jump':'idle',1,{});
    if(v>.75)l('#fff9a1',90+(t*124)%45,38,98+(t*124)%45,38,2);
    if(p<.48){const a=130-p*344; b(ink,a,67,9,10);b('#ff7e65',a+2,69,5,8)}
    else for(const y of [21,42])b('#ffe169',141-(p-.48)*345,y,13,4);
  }
}

let frame;
export function guide(container, companion) {
  cancelAnimationFrame(frame);
  const buttons=[...container.querySelectorAll('[data-guide]')];
  const body=container.querySelector('#lesson'), ctx=body.querySelector('canvas').getContext('2d');
  let page=0, start, prev=0;
  function select(i){
    page=i; start=performance.now();
    buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
    body.querySelector('dl').innerHTML=pages[i].map(([key,line])=>
      '<dt><kbd>'+key+'</kbd></dt><dd>'+line+'</dd>').join('');
    body.scrollTop=0;
    lesson(ctx,page,companion==='cat'?cat:dog,0);
  }
  function tick(now){
    if(container.hidden) return;
    if(now-prev>33){lesson(ctx,page,companion==='cat'?cat:dog,(now-start)/1000);prev=now;}
    frame=requestAnimationFrame(tick);
  }
  buttons.forEach((el,i)=>el.onclick=()=>select(i));
  select(0);frame=requestAnimationFrame(tick);
}
