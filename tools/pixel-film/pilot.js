import { glow, layer } from '../../art.js';
import { brushes } from '../../pixel.js';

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

const faces=Object.fromEntries(['smirk','rage','blink','open'].map(x=>[x,captain(x)]));
export function pilot(ctx,x,y,t,mood='smirk',scale=1){
 const selected=t%3.1>2.97?'blink':mood;
 ctx.drawImage(faces[selected],Math.round(x),Math.round(y),Math.round(44*scale),Math.round(32*scale));
}
