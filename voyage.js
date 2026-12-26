import { brushes } from './pixel.js';

// Miso Mail. The airframe is fixed to the map's flight path. Inside it the
// pilot, ears, double silk scarf and foreshortened prop have separate clocks.
const ink='#221937', tyre='#4a3a5d', chrome='#98a4c6', cream='#fff7db',
      red='#ed3943', coral='#ff7660', maroon='#932445', ruby='#c11f37',
      gold='#ffbb37', straw='#ffed8f', jade='#059995', mint='#4de5be';
const coat={k:ink,d:'#762839',a:'#bc402e',o:'#eb6b22',f:'#ffac35',l:'#ffdf80',
  c:cream,p:'#ffc79d',r:'#ff8995',b:'#593548',w:'#ffffff'};

// At this size a scaled portrait loses the forehead blaze and tiny nose.
// Build both drawings directly on the map's pixel grid instead. Eyes are
// painted separately to let Miso close them against a gust of wind.
const dog=[
  '.........kk.kk.......',
  '......kkkllklfkk.....',
  '....kkfollllllfokk...',
  '...kaoffffffflllfakk.',
  '..kaoofffffcfffffoak.',
  '.kaaoofffffccfffffok.',
  'kdaaaofffffccfffffok.',
  'kdaaaofllffccffllfok.',
  'kdaaaoofffccccffffok.',
  'kddaaofffcccccffffok.',
  '.kddaforrccckkkcrrpk.',
  '..kkkpcccccwckccccpk.',
  '....kkpcccckkkkccpk..',
  '......kkpcckrrkppk...',
  '........kkpppppkk....',
  '..........kkkkk......'
];
const cat=[
  '....kk...........kk..',
  '....klkk........klk..',
  '....klflkkkkkkkklfk..',
  '....kfrroflflflorfk..',
  '....kfrfffafafaffok..',
  '...kofffflafcflfffok.',
  '...kofffffffccffffok.',
  '..kofffflffccfffffok.',
  '.kofaofffffccfffffaok',
  '..koffffcfccccffffok.',
  '.kofaofrrcccrrrcrraok',
  '..kopfccccccckccccpk.',
  '....kkpcccckkckkcpk..',
  '......kkppcccccppk...',
  '........kkpppppkk....',
  '..........kkkkk......'
];

function pilot(ctx,t,isCat){
  const {box:b,line:l,oval:o,poly:p}=brushes(ctx);
  const bounce=Math.round(.78*Math.sin(t*5.6));
  const lean=Math.round(.62*Math.sin(t*2.8-.6));
  const gust=t*9;
  // Each ribbon follows the knot, with increasing wavelength and lag.
  for(const strand of [1,0]){
    const tips=[];
    for(let i=0;i<=18-strand*3;i++){
      const u=i/(18-strand*3),wave=gust-6*u+strand;
      tips.push(Math.round(16+bounce+u*(-11+strand*5+2.7*Math.sin(wave)+.8*Math.cos(11*u-gust))));
    }
    // Outline the full ribbon first; avoid seams at the crests of the wave.
    for(let i=0;i<tips.length;i++)b(ink,18-i,tips[i]-1,3,5-strand);
    for(let i=0;i<tips.length;i++){
      b(strand?'#197485':jade,19-i,tips[i],1,3-strand);
      const stripe=!strand && i===13;
      b(stripe?cream:strand?jade:mint,19-i,tips[i],1,stripe?3:1);
    }
  }
  o(ink,23+lean,18+bounce,8,6);o(coat.f,23+lean,18+bounce,7,5);o(cream,25+lean,19,3,4);
  o(ink,22+lean,16+bounce,7,3);o(jade,22+lean,16+bounce,6,2);
  b(mint,17+lean,16+bounce,11);b(cream,20+lean,16+bounce,3);
  b(ink,24+lean,18+bounce,4,3);b(gold,25+lean,18+bounce,2,2);
  ctx.save();ctx.translate(11+lean,1+bounce);
  if(!isCat){
    const flick=Math.round(Math.sin(gust));
    p(ink,6,3,1,4,-2,7+flick,-1,11+flick,4,10);
    p(coat.a,4,4,1,5,-1,7+flick,0,10+flick,4,9);
  }
  (isCat?cat:dog).forEach((row,y)=>{
    for(let x=0;x<row.length;x++)if(row[x]!=='.')b(coat[row[x]],x,y);
  });
  for(const x of [8,16]){
    if((t+.15)%3.8>3.64){
      b(ink,x-1,8,3);b(ink,x-2,7);
    }else{
      b(ink,x-1,6,3,4);b(ink,x,5);b('#fff',x+1,6);b(isCat?mint:gold,x,9);
      b(isCat?jade:coat.a,x-1,9);
    }
  }
  if(isCat){
    l(ink,2,10,6,11);l(ink,2,13,6,12);b(ink,18,11,5);l(ink,18,12,22,13);
  }
  ctx.restore();
}

export function flyer(ctx,x,y,time,dir,companion){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir<0?-1:1,1);ctx.translate(-26,-17);
  const {box:b,line:l,poly:p,oval:o}=brushes(ctx);
  // Fin, elevator and far side wheel first.
  p(ink,2,13,8,13,15,21,10,24,4,22);p(ruby,3,14,7,14,14,21,5,21);
  b(coral,4,14,4);b(cream,4,16,6,2);b(ink,1,19,12,3);b(red,2,20,10);
  l(ink,35,27,39,31,2);o(ink,40,31,2);b(chrome,40,31);
  b(ink,11,23,2,3);b(tyre,12,26,3,2);
  // Two spinner blades seen almost edge-on. Their tips sweep an ellipse;
  // a trailing, translucent pass carries the spin through the short axis.
  const phase=time*16;
  o('#bbfbff29',49,22,3,11);
  b('#e9ffff97',48,11,3);b('#e9ffff97',48,33,3);
  for(let pass=2;pass>=0;pass--){
    const a=phase-pass*.32;
    for(const s of [-1,1]){
      const u=49+s*2.25*Math.sin(a),v=22+s*11*Math.cos(a);
      if(pass)l('#b5efff63',49,22,u,v);
      else{
        l(ink,48,21,u-1,v-1,2);l(chrome,49,22,u,v);
        b(straw,u-1,v-1,2,2);b(cream,u,v-1);
      }
    }
  }
  // Far wing and windscreen, then Miso sitting in the open cockpit.
  b(ink,32,6,15,4);b(red,32,7,14,2);b(coral,34,7,10);
  l(ink,43,9,39,19,2);l(ink,35,9,40,19);
  b(ink,10,18,33,6);o(ink,39,22,6,5);
  b(ink,31,13,4,6);b(ink,34,15,3,4);b('#72d4ee',32,14,2,5);b(cream,32,14,2);
  pilot(ctx,time,companion==='cat');
  // Lacquer fuselage: the bright belly stripe helps it stand out against
  // coastlines. A folded postal envelope sits on the side of the tail.
  p(ink,4,19,21,20,32,18,43,17,46,19,46,26,41,29,26,29,6,23);
  p(red,6,20,23,21,35,19,44,18,45,25,40,28,27,28,7,22);
  p(maroon,11,22,31,26,42,25,40,28,27,28);
  l(cream,7,21,27,24);b(coral,28,20,13);b(straw,33,19,8);
  b(maroon,12,19,9,6);b(cream,13,20,7,4);
  l(red,13,20,16,22);l(red,16,22,19,20);
  // The near paw follows the slight pitch of the passenger, the other grips.
  for(const u of [21,28]){
    const v=19+(u===21?Math.round(.65*Math.sin(time*5.6-.85)):0);
    o(ink,u,v,3,2);o(cream,u,v,2,1);b(coat.p,u,v+1,2);
  }
  // Open V-struts, a full upper airfoil and shorter lower wing.
  l(ink,33,10,39,24);l(ink,42,10,36,24);l(straw,34,11,38,20);
  p(ink,30,8,34,5,47,5,48,8,45,11,31,11);
  p(red,31,8,34,6,46,6,47,8,44,10,32,10);
  b(coral,33,7,12);b(cream,34,6,10);b(maroon,33,9,12);
  // Glowing brass hub and the engine cooling slots.
  b(ink,41,16,5,12);b(ink,44,18,4,8);b(gold,42,17,3,10);b(straw,43,17,2,6);
  b(red,45,18,1,8);b(tyre,46,19,1,6);
  for(let i=0;i<3;i++)b(ink,39,20+i*2,2);
  o(ink,49,22,3,2);b(gold,48,21,4,2);b(cream,48,21,2);
  // Tyre, spokes and landing gear tucked under a cream wing stripe.
  l(ink,25,27,30,32,2);l(ink,36,27,31,32,2);
  o(ink,31,32,3);o(tyre,31,32,2);b(chrome,30,31,2,2);b(cream,30,31);
  p(ink,15,27,31,23,42,23,40,27,28,30,15,30);
  p(red,16,28,31,24,40,24,39,26,27,29,16,29);
  l(coral,19,27,32,24);l(cream,24,27,36,24);b(maroon,16,28,10);
  ctx.restore();
}
