import { glow, layer } from './art.js';
import { brushes } from './pixel.js';

// Hind in profile. The local origin is at the centre of the two canopies,
// on the same target as duel.js. The extended tail stays inside the arena
// even at the right-most point of the hover on portrait screens.
export const hindWidth = 124;
export const hindCenter = 38;
const height = 68, centerY = 38;
const ink = '#18192d', navy = '#243146', steel = '#47606b', tint = '#b5ccd3';
const white = '#fffce2', mint = '#7affe1', teal = '#105578', gold = '#ffcd48';
const coat = '#b7a6d1', shadow = '#8676ae', cream = '#ffeacc', light = '#f1e5ff';
const ear = '#fc8994', pink = '#ffd0bf', berry = '#a43761';
const sage = '#a3bd73', fern = '#638650', pine = '#3b604d', deep = '#284442';

// Separate the backing and the armoured rims so the pilot can lean into
// the controls without intersecting the canopy. Bake both lighting states.
function airframe(rage) {
  const back = layer(hindWidth, height);
  const front = layer(hindWidth, height);
  const lamp = rage ? '#ff764f' : mint, rim = rage ? '#ffbd5a' : '#eff599';
  const {box:b, oval:o, poly:p, line:l} = brushes(back);
  // Swept fin, tapering boom, tailplane and hazard bands.
  p(ink,60,28,97,27,107,13,116,12,113,36,102,38,76,46,63,47);
  p(pine,77,29,98,29,108,15,114,14,111,34,99,37,78,44);
  p(fern,78,29,100,28,109,16,113,15,108,33,78,39);
  p(deep,86,30,96,29,94,37,87,38,89,35);
  l(sage,78,30,100,29,2); l(sage,100,29,109,16,2); b(rim,109,15,4);
  for(const x of [96,101]) {l(ink,x,29,x-2,36,3);l(gold,x,29,x-2,35);}
  p(ink,99,35,112,34,118,40,108,40); b(fern,105,36,8,2); b(lamp,113,37,3,2);
  b(ink,107,12,7,4); b(lamp,109,12,4,2);

  // Main shaft, swashplate, powerplant and flared exhaust.
  b(ink,58,3,8,17); b(steel,60,4,4,15); b(tint,60,5,1,12);
  l(ink,54,7,58,16,2); l(ink,69,7,65,16,2);
  b(ink,53,11,18,4); b(steel,54,12,16,2); b(tint,55,12,9);
  p(ink,40,26,47,16,54,14,71,14,78,17,83,25,88,32,83,45,71,56,39,54);
  p(pine,45,27,53,16,70,16,77,19,81,26,86,33,82,43,71,53,45,52);
  p(fern,50,26,56,16,70,16,75,18,79,23,78,27);
  b(sage,53,16,18,2); b(rim,54,16,10); b(ink,64,19,11,3);
  for(let i=65;i<75;i+=3)b(steel,i,19,1,3);
  b(ink,58,22,23,9); b(fern,57,23,20,7); b(sage,58,23,17,2);
  o(ink,59,24,7,8); o(sage,59,24,6,6); o(ink,59,24,5); o(steel,59,24,3);
  for(let x=57;x<=61;x+=2)b(navy,x,22,1,5);
  b(rim,57,18,5);b(tint,56,21,2);b(ink,72,25,10,6);b(tint,73,25,8,2);
  o(ink,82,28,4,5);o(steel,82,28,3,4);o(navy,83,28,2,3);b(lamp,84,27,1,3);
  for(const x of [66,69])l(pine,x,26,x+1,29);

  // Rear bubble raised above the front observer's glass. The two shells
  // deliberately do not share an outline along the roof, creating a step.
  o(ink,38,31,19,19); o(sage,38,31,17,17); o(ink,38,32,16,17);
  o('#387f93',38,32,15,16); o('#22415d',38,34,15,14);
  p(ink,34,21,50,22,54,41,28,43); b(steel,46,23,4,12);
  b(rim,33,13,10); l(white,26,20,32,15);b(mint,32,15,5);
  // Bubble reflections and the gimbal sight in the nose.
  o(ink,18,39,13,14);o(fern,18,39,11,12);o(ink,18,39,10,11);
  o('#1e4a61',18,38,9,9); o('#4297a0',17,36,8,7);
  p('#7ddfd9',10,40,11,34,16,29,21,29,14,40);
  l(white,11,35,15,31,2);b(white,16,30,5);b('#98eef1',20,38,2,3);
  l(ink,22,29,25,42,2);b(ink,8,41,19,3); b('#337481',13,40,7,2);

  const q = brushes(front);
  // Recessed chin turret and the short landing wheels distinguish an
  // attack helicopter from skids. Keep barrels near the cue at x = −26.
  for (const [x,r] of [[26,4],[68,5]]) {
    q.line(ink,x,51,x-3,59,4);q.line(tint,x+1,53,x-2,59,1);
    q.oval(ink,x-1,60,r);q.oval(steel,x-1,60,r-2);q.oval(ink,x-1,60,1);
  }
  q.oval(ink,14,52,7,6);q.oval(steel,14,52,5,4);q.oval(navy,14,52,4,3);
  q.box(ink,1,51,15,5);q.box(tint,2,52,10);q.box(steel,2,53,10);
  q.box(ink,0,50,6,7);q.box(lamp,1,51,2,5);q.box(white,1,51,1,3);
  // Underbelly, cockpit sill, olive camouflage and side doors.
  q.poly(ink,5,41,23,41,28,37,47,37,54,29,75,29,86,34,81,46,70,56,50,58,25,55,7,50);
  q.poly(navy,8,44,24,44,29,39,49,39,54,31,76,31,83,35,79,45,69,54,50,56,23,52,9,49);
  q.poly(pine,8,43,24,42,29,39,49,39,55,30,76,31,84,35,79,43,68,52,49,54,24,51,9,48);
  q.poly(fern,9,43,25,42,29,39,49,39,55,30,76,31,83,34,78,40,64,46,32,50,9,46);
  q.poly(deep,18,43,29,39,35,39,34,42,29,44,27,49,18,48,21,46);
  q.poly(deep,41,39,48,39,52,34,59,35,57,41,49,43,48,49,40,49,44,43);
  q.poly(sage,32,42,40,42,41,45,35,45);
  q.line(sage,55,30,77,31);q.line(sage,49,39,55,30,2);
  q.line(sage,23,42,29,38,2);q.box(sage,8,42,15,2);q.box(sage,28,38,21,2);
  q.box(rim,31,38,10);q.box(rim,9,42,10);q.line('#85e1d2',49,36,51,32);
  // A narrow curve on the near side, barely catching the light.
  q.line('#9ffde7',25,22,30,17);q.box(white,28,19,1,2);q.box('#b2f4e6',50,28,2,3);
  q.box(ink,7,44,10,5);q.box(lamp,9,45,7,3);q.box(white,9,45,4);
  q.box(tint,16,50,6);q.box(steel,25,52,12);q.line(tint,38,52,50,54);
  q.box(ink,30,46,7,3);q.box(lamp,31,47,5,1);
  for(let x=39;x<=46;x+=3)q.line(ink,x,45,x-1,47);
  for(let x=20;x<51;x+=5)q.box('#c1d989',x,49);
  // Passenger portholes behind the cockpit, in a row under the engine.
  for(const x of [55,62,69]) {
    q.box(ink,x,32,6,7);q.box('#336275',x+1,33,4,5);q.box('#8eddd4',x+1,33,4,2);
    q.box('#ddfff2',x+1,33,2);q.box(steel,x,40,6);
  }
  q.line(ink,76,33,76,41);q.box(lamp,78,34,3,2);
  // Foreshortened, anhedral stub wing, high-visibility tip and pod.
  q.poly(ink,48,40,69,39,80,51,74,54,53,50);
  q.poly(fern,51,41,67,41,76,49,72,51,54,48);
  q.poly(pine,51,44,60,44,63,46,69,46,72,50,52,48);
  q.box(sage,52,41,16);q.line(rim,67,41,74,47);
  q.box(ink,69,48,14,6);q.box(steel,69,49,12,3);q.box(lamp,78,49,4,3);
  q.box(ink,54,47,16,10);q.box(pine,54,48,14,8);q.box(fern,55,48,12,4);
  q.box(sage,56,48,11);q.box(navy,65,49,2,7);
  q.oval(ink,53,52,6);q.oval(tint,53,52,4);q.oval(steel,53,52,3);
  for(const dx of [-2,1])for(const dy of [-2,1])q.box(ink,53+dx,52+dy,2,2);
  q.box(gold,60,49,2,6);
  return {back:back.canvas,front:front.canvas};
}

// His ear rims, bent brows, rose snout, two incisors and tiny flight headset
// stay readable at 1:1. Draw to a local grid with the nose pointing left.
function captain(mood) {
  const face = layer(44,32);
  const {box:b, oval:o, poly:p, line:l} = brushes(face);
  const fury = mood === 'rage';
  for (const [x,y,r] of [[10,9,8],[33,10,9]]) {
    o(ink,x,y,r); o(shadow,x,y,r-1); o(light,x,y-1,r-2);
    o(berry,x,y,r-3); o(ear,x,y+1,r-4); b(pink,x-2,y-3,4);
    b('#e05b76',x-2,y,4,3);
  }
  o(ink,21,17,14,12); o(ink,19,21,15,8);
  o(shadow,21,17,13,11); o(coat,19,16,11,10); o(coat,19,21,14,7);
  p(ink,13,8,16,3,19,3,20,5,25,3,28,8);
  p(coat,14,9,17,5,18,5,19,7,24,5,27,9);
  p(light,9,14,11,10,16,8,17,5,18,5,18,8,23,6,23,8,16,10,12,12);
  p(shadow,24,8,28,9,32,14,33,21,30,23,31,18,28,14);
  // The hood cups the near ear; a boom mic ends below the cheek.
  o(ink,34,18,5,6); o(steel,34,18,4,5); o(navy,34,18,3,4);
  b(fury?gold:mint,33,16,2,5); b(white,34,16,1,2);
  l(ink,34,22,31,26,2); b(ink,27,26,6,2); b(ink,26,25,4,3); b(tint,27,26,2);
  // Soft white muzzle, swept whiskers and open grin.
  o(cream,18,23,12,5); o(white,14,21,8,4);
  b(ear,25,21,5,2); b(pink,25,21,3);
  for(const [x,y,u,v] of [[1,20,7,21],[2,25,8,23],[26,23,32,22],[27,24,32,25]]) l(ink,x,y,u,v);
  for (const x of [10,21]) {
    if (mood === 'blink') { b(ink,x,16,5,2); continue; }
    o(ink,x+2,16,2,3); b(ink,x,15,5,3);
    b(fury?'#ff743c':'#784b86',x+1,18,3); b(white,x+1,14,2,2);
    if (fury) b(gold,x+2,17,2);
  }
  if (mood === 'open') {
    l(ink,9,12,12,10); l(ink,21,10,24,11);
  } else {
    l(ink,9,11,14,13,2); l(ink,20,13,26,10,2);
    if (fury) { b(ink,12,13,4,2); b(ink,19,13,4,2); }
  }
  o(ink,12,20,4,3); o(berry,12,20,3,2); b(ear,9,19,5,2); b(white,10,19,2);
  if (mood === 'open') {
    o(ink,18,24,3); b(ear,17,25,3);
  } else {
    b(ink,12,22,2,2); b(ink,13,23,10,2); b(ink,22,22,2,2);
    b(ink,15,24,7,4); b(white,16,24,2,3); b(white,19,24,2,3);
  }
  return face.canvas;
}

const aircraft = [airframe(false), airframe(true)];
const expressions = {smirk:captain('smirk'), rage:captain('rage'), blink:captain('blink'), open:captain('open')};
const frame = layer(hindWidth,height);
const {box,oval,line} = brushes(frame);

function rotors(time, lamp) {
  // Five slim main blades seen nearly edge-on. Motion arcs soften the
  // strobing of individual pixel tips without ever washing out the pilot.
  oval('#b2dbff36',62,5,59,3);
  for (let i=0;i<5;i++) {
    const a = time*6.7+i*Math.PI*.4;
    const dx = Math.round(Math.cos(a)*59), y = 5+Math.round(Math.sin(a)*3);
    if (Math.abs(dx)<4) continue;
    const left = 62+Math.min(0,dx);
    box(ink,left,y-1,Math.abs(dx),3);box(tint,left,y,Math.abs(dx));
    box(gold,dx>0?62+dx-4:62+dx,y,4);
  }
  box(ink,54,3,16,5);box(steel,56,4,12,2);box(tint,57,4,6);
  box(ink,58,1,8,3);box(tint,59,2,6);
  oval('#b1e5eb42',110,21,12);
  for(let i=0;i<3;i++) {
    const a=time*11+i*2*Math.PI/3;
    const x=Math.round(110+11*Math.cos(a)), y=Math.round(21+11*Math.sin(a));
    line(ink,109,20,x-1,y-1,3);line(tint,110,21,x,y,1);box(gold,x-1,y-1,2,2);
  }
  oval(ink,110,21,3);oval(steel,110,21,2);box(lamp,109,20,2,2);
}

export function hind(context, center, middle, time, hit=false, angry=false, phase='guard') {
  const body=aircraft[Number(angry)];
  const aiming=phase==='warning', firing=phase==='attack', exposed=phase==='exposed';
  const mood=hit || time%2.9>2.8?'blink':exposed?'open':angry||firing?'rage':'smirk';
  const lamp=angry?'#ff8859':mint;
  frame.clearRect(0,0,hindWidth,height);
  frame.imageSmoothingEnabled=false;
  frame.drawImage(body.back,0,0);
  const lean=aiming?-2:exposed?2:firing?1:0;
  const recoil=firing?Math.round(Math.sin(time*15)):0;
  // The head and gripping paw shift inside the reinforced bubble.
  frame.drawImage(expressions[mood],21+lean+recoil,15+Math.round(Math.sin(time*6)*.75),34,25);
  frame.drawImage(body.front,0,0);
  const hand=41+lean;
  oval(ink,hand,38,4,3);oval(cream,hand,38,3,2);box(shadow,hand-1,38,1,2);box(shadow,hand+1,38,1,2);
  for(let i=0;i<5;i++) {
    const age=(time*1.65+i*.2)%1;
    frame.globalAlpha=(1-age)*.7;
    box(i%2?lamp:white,86+age*19,26-age*6+Math.sin(time*4+i)*1.7,4-age*3,1);
  }
  frame.globalAlpha=1;
  if(aiming||firing) {
    glow(frame,4,52,firing?12:9+Math.sin(time*8)*2,'#ffb65cd9');
    box(white,1,52,5,2);
  }
  if (angry) {
    glow(frame,72,48,20,'#fd6429af');
    glow(frame,82,27,14,'#ff5e3a8c');
  }
  rotors(time,lamp);
  context.drawImage(frame.canvas,Math.round(center)-hindCenter,Math.round(middle)-centerY);
}
