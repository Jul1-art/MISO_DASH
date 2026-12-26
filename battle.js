import { glow, layer, rect } from './art.js';
import { roof } from './city.js';
import { airLanes } from './duel.js';
import { brushes } from './pixel.js';

const ink = '#151532', mint = '#67efc7', gold = '#ffd05b', white = '#fff9d7';

// Keep the skyline and time of day. Two runway beacons frame the duel,
// leaving the middle of the arena free of moving background highlights.
export function battleScene(context, width, horizon, time, duel, light) {
  const {box,poly,line} = brushes(context);
  context.save();
  const shade = context.createLinearGradient(0, 0, 0, horizon);
  shade.addColorStop(0, '#14133280');
  shade.addColorStop(.63, '#211b44bc');
  shade.addColorStop(1, '#151633e8');
  box(shade, 0, 0, width, horizon);
  const accent = duel.angry && !duel.victory ? '#ff8663' : '#9eafea';
  for (const side of [-1,1]) {
    const x = Math.round(width * (side < 0 ? .04 : .96));
    const y = horizon - Math.min(104, Math.round(horizon * .44));
    const sweep = Math.sin(time*.81 + side*.7);
    const end = x - side * Math.round(width * (.13+.08*sweep));
    poly(accent+'16', x-5,y, x+5,y, end+26,0, end-26,0);
    poly(accent+'0d', x-3,y, x+3,y, end+12,0, end-12,0);
    box(ink,x-4,y,9,horizon-y);
    box('#393458',x-2,y,5,horizon-y);
    for (let j=y+14; j<horizon; j+=8) line(ink,x-2,j,x+2,j+4,2);
    box(ink,x-7,y-7,15,19); box(ink,x-9,y-4,19,2);
    box('#655682',x-6,y-6,13,2); box('#393458',x-6,y+8,13,2);
    glow(context,x,y+2,19+4*sweep,accent+'40');
    for(let i=0;i<3;i++) {
      box(accent,x-5,y-2+i*3,11,2);
      box('#ffffff8a',x-1+3*sweep,y-2+i*3,3,2);
    }
  }
  roof(context, -12, horizon, width+24, 2, time, light);
  box(ink,0,horizon,width,16); box('#353257',0,horizon+5,width,8);
  box('#9ce5e7',0,horizon,width,2); box('#395c82',0,horizon+2,width);
  for(let x=-8;x<width;x+=17) {
    const lit = Math.cos(x*.09-time*4) > .84;
    for(let j=0;j<7;j++) box(lit ? '#f5b359' : '#c98a59',x-j,horizon+5+j,7);
    box('#756093',x+5,horizon+14,2);
  }
  context.restore();
}

// Hollow arrow = prepare. The current tile fills at the instant of launch.
// Both orientation and colour carry meaning so a colour cue is never required.
function arrow(context, x, y, up, color, solid) {
  context.save();
  context.translate(x,y);
  if (!up) context.scale(1,-1);
  for (let i=0;i<5;i++) {
    const span = solid ? 1+i : 1;
    rect(context,color,-i,-4+i,span,2);
    rect(context,color,i-span+1,-4+i,span,2);
  }
  rect(context,color,-1,1,solid ? 3 : 1,4);
  if (!solid) rect(context,color,1,1,1,4);
  context.restore();
}

function score(context, duel) {
  const left = 43 - duel.pattern.length * 9;
  rect(context,ink,left-3,2,duel.pattern.length*18+6,20);
  for (let i=0; i<duel.pattern.length; i++) {
    const x = left + i*18;
    const up = duel.pattern[i] === 'shockwave';
    const selected = i === duel.beat;
    const launched = selected && duel.phase === 'attack';
    const color = i < duel.beat ? '#605680' : up ? gold : mint;
    rect(context,selected ? color : '#3e395f',x+1,4,16,15);
    if (!launched) rect(context,ink,x+2,5,14,13);
    arrow(context,x+9,11,up,launched ? ink : color,launched);
    if (selected && duel.phase === 'warning') {
      rect(context,white,x+1,19,16*(1-duel.phaseRemaining/duel.phaseDuration),2);
    }
  }
}

export function battleTelegraph(context, duel) {
  if (duel.intro || duel.victory || duel.phase === 'exposed') return;
  score(context,duel);
  if (duel.phase === 'guard') return;
  const up = duel.attackKind === 'shockwave';
  const fired = duel.phase === 'attack';
  const color = up ? gold : mint;
  const progress = fired ? 1 : 1-duel.phaseRemaining/duel.phaseDuration;
  const muzzle = duel.column-26;
  if (up) {
    rect(context,'#ff854522',-28,-15,muzzle+28,15);
    for(let x=-27;x<muzzle-4;x+=10) rect(context,'#ffa55099',x,-4,6,1);
    if (!fired) {
      glow(context,muzzle,-7,14+progress*8,'#ffb35266');
      for(let i=0;i<5;i++) {
        const h = (14-4*Math.abs(i-2))*progress;
        rect(context,gold,muzzle-6+i*3,-h,2,h);
      }
    }
  } else {
    rect(context,'#73f4d31c',-22,-14,muzzle+22,14);
    for (const lane of airLanes) {
      for (let x=-24; x<muzzle-5; x+=11) rect(context,'#f7977b99',x,-lane,6,1);
      if (!fired) rect(context,'#ffb265',muzzle-3,-lane-1,6*progress,2);
    }
  }
  // An eye-level instruction beside Miso, not on top of the muzzle or lanes.
  const x = 49, y = up ? -26 : -19;
  rect(context,ink,x-8,y-8,17,16);
  rect(context,color,x-7,y-7,15,14);
  if (!fired) rect(context,ink,x-6,y-6,13,12);
  arrow(context,x,y,up,fired ? ink : color,fired);
  if (!fired) rect(context,white,x-7,y+7,15*progress,1);
}

export function battleDefense(context, column, row, duel) {
  if (duel.intro || duel.victory) return;
  const {box,line} = brushes(context);
  // Keep the glass anchored to the cockpit. A glint traces its edge and a
  // short ripple fans out on deflection, without flashing the whole shield.
  if (duel.shielded) {
    const cyan = '#75dffd';
    for (const side of [-1,1]) {
      const x = column-46;
      const y = row+side*8;
      line('#22698d', x+2,y, x+6,y+side*11,2);
      line(cyan, x+1,y, x+5,y+side*11);
      line(cyan, x+6,y+side*12, x+13,y+side*18);
      box('#c4f7ff',x+13,y+side*18,3,2);
      const t = (duel.time*1.1) % 1;
      box('#eefeff',x+1+4*t,y+side*11*t,2,2);
      const hit = (duel.time-duel.lastBlockEvent)/.22;
      if (hit < 1) box(mint,x-3-hit*5,row+side*(3+9*hit),3-hit*2,2);
    }
    box('#276b93',column-47,row-5,3,11);
    box(cyan,column-47,row-5,1,11);
    box('#d8fbff',column-48,row-1,3,3);
  } else {
    const k = Math.sin(duel.time*6);
    for (const sx of [-1,1]) for (const sy of [-1,1]) {
      const x=column+sx*(29+k), y=row+sy*(19+k);
      const left=x-(sx > 0 ? 6 : 0), top=y-(sy > 0 ? 5 : 0);
      box(ink,left-1,y-1,10,4); box(ink,x-1,top-1,4,9);
      box(mint,left,y,8,2); box(mint,x,top,2,7);
    }
    // A shrinking opening indicator helps time a last jump before the
    // shield returns, including after the player extends the window.
    box(ink, column-19, row-45, 38, 4);
    box(mint, column-18, row-44, 36*duel.phaseRemaining/duel.phaseDuration, 2);
  }
}

// Compact cheese wedges with narrow exhaust trails. The space between
// the three lanes keeps the player and the cockpit visible through a salvo.
function wedge() {
  const tile=layer(26,15);
  const {box,poly,oval}=brushes(tile);
  box('#f67a4444',13,5,13,5); box('#ff893a',14,7,9,2); box(white,15,7,5);
  poly(ink, 0,6,11,0,14,0,17,6,17,13,15,15,1,15,0,14);
  poly(gold,1,7,12,1,13,1,16,7,16,12,15,13,1,13);
  box('#eb6e32',1,8,15,5); box(white,1,7,15); box('#ffad34',1,8,15,3);
  oval('#c35224',5,10,2); oval('#db5930',12,9,1); oval('#ef7931',10,4,1);
  return tile.canvas;
}

function wave() {
  const tile=layer(28,16);
  const {box,poly}=brushes(tile);
  box('#fb7a4559',8,11,20,5); box('#ff9f40',12,14,10);
  poly(ink,0,16,1,10,6,0,11,0,9,6,17,2,17,8,13,12,19,11,16,16);
  poly('#ff7a36',1,16,3,10,7,1,9,1,7,9,15,5,11,14,16,13,15,16);
  poly(gold,2,16,4,10,7,5,6,12,12,8,9,16);
  box(white,4,12,2,4); box(white,5,10,1,2); box(white,6,14,3,2);
  return tile.canvas;
}
const cheese = wedge();
const impact = wave();

// A single pulse reaches the hull and splits into fragments. Draw in arena
// coordinates so the shockwave is identical at mobile and desktop scales.
function discharge(context, duel, t, height) {
  const {line, box} = brushes(context);
  const reach = Math.min(1, t*3);
  const x = duel.column, y = -duel.height;
  context.save();
  context.globalAlpha = 1-t*t;
  const sourceY = -height-12;
  let fromX = 9, fromY = sourceY;
  for (let i=1; i<=11; i++) {
    const u = i/11 * reach;
    const endX = 9 + u * (x-9);
    const endY = sourceY + u * (y-sourceY) + Math.sin(i*14 + t*6)*5*Math.sin(u*Math.PI);
    line('#13929a',fromX,fromY-1,endX,endY-1,3);
    line('#c5ffeb',fromX,fromY,endX,endY);
    fromX = endX; fromY = endY;
  }
  if (reach === 1) {
    const r = 20 + t*32;
    for (let i=0; i<20; i++) {
      const a = i*Math.PI/10 + t*.4;
      box(i%2 ? mint : white,x+r*Math.cos(a),y+r*.74*Math.sin(a),2,2);
    }
  }
  context.restore();
}

function confetti(context, duel, t) {
  const colors = [mint, gold, '#ff887e', white, '#b4dcff'];
  context.save();
  context.globalAlpha = Math.min(1,(1.6-t)*2.5);
  for (let i=0; i<34; i++) {
    const angle = i*2.4;
    const radius = t*(34+i%6*12);
    const x = duel.column+Math.cos(angle)*radius;
    const y = -duel.height+Math.sin(angle)*radius*.62+t*(56*t-61);
    const w = Math.abs(Math.sin(i+t*8));
    rect(context,colors[i%5],x,y,1+w*3,4-w*2);
  }
  context.restore();
}

export function battleHazards(context, duel, height = 0) {
  const pulse = (duel.time-duel.lastSpecial)/.51;
  if (pulse >= 0 && pulse < 1) discharge(context,duel,pulse,height);
  const celebration = duel.time-duel.lastHit;
  if (duel.victory && celebration < 1.6) confetti(context,duel,celebration);
  for (const item of duel.cheeses) {
    const jet = Math.sin(duel.time*18+item.height);
    rect(context, '#ffb15d', item.column+10, -item.height, 8+4*jet, 1);
    rect(context, '#ffe593', item.column+22+4*jet, -item.height+jet*3, 2, 1);
    context.drawImage(cheese,Math.round(item.column)-8,-item.height-7);
  }
  for (const item of duel.shockwaves) {
    glow(context,item.column,-7,15,'#ff933556');
    for (let i=0; i<3; i++) {
      const t = (duel.time*4+i/3)%1;
      rect(context, i%2 ? gold : '#ff9146', item.column+3+t*16, -4-9*Math.sin(t*Math.PI), 2, 2);
    }
    context.drawImage(impact,Math.round(item.column)-8,-16);
  }
  // The counter bonus only appears while armed and a shot is in range.
  if (duel.counterReady) {
    rect(context,mint,-18,-1,36,2);
    for (const x of [-18,16]) rect(context,mint,x,-5,2,5);
  }
}
