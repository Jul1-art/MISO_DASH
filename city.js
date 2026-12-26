import { brushes } from './pixel.js';
import { glow, layer, randomFrom, rect, wrap } from './art.js';
import { atmosphere } from './sky.js';
import { daylight } from './lighting.js';
import { panorama } from './panorama.js';

// Each entry defines a horizon tone, a light reflection and a night wash.
const climates = [
  ['#ed78a1','#ffab87','#455580'], ['#7c9ecf','#88f6ff','#3c428e'],
  ['#d45249','#ffb352','#812e5c'], ['#997acf','#99eaff','#5145b6'],
  ['#486ec3','#de8cff','#78207c'], ['#26a590','#ffd77f','#145b62'],
  ['#268cc2','#7df6dc','#294f86'], ['#ec9780','#ffcf7e','#8a416e'],
  ['#dd8654','#67dddd','#144e87'], ['#e59941','#ffbd61','#873d5d'],
  ['#bf6246','#ffc583','#7d3a5b'], ['#ac71ae','#ff8f9c','#463274'],
  ['#487693','#c8edfb','#25466c'], ['#3a64ab','#8aedff','#214fa0'],
  ['#b9666e','#7cd5da','#3b416d'], ['#d45182','#ffb247','#9e4373'],
  ['#3089ad','#94ffcc','#156390'], ['#2ca27d','#fcc369','#1e6974'],
  ['#496d78','#ed8957','#3e3c74'], ['#5c7aab','#e0faff','#344d9a']
];

// An elevated rail line between the two closest planes. The deck and cars
// are tiled canvas sprites so adding passengers, doors and bogies is cheap.
export function railway(width, height, route) {
  const rail = Math.round(height * (.544 + route.elevation));
  const count = width > 360 ? 4 : 3;
  const span = 52;
  const truss = layer(72, height - rail + 21);
  const ink='#553767', bright='#ce829a';
  const {box, line}=brushes(truss);
  box(ink,0,21,72,4); box('#faafa3',0,21,72); box('#955076',0,24,72);
  box(ink,33,25,6,height); box('#9b5b80',37,25,2,height);
  box(ink,26,25,20,3);box('#91527e',29,26,15,1);
  line(ink,18,25,34,38,2); line(ink,53,25,38,38,2);
  box(ink,35,1,1,21); box(ink,34,2,9);box('#f7a6aa',35,1,6);
  const cars = Array.from({length:count},(_,i)=>{
    const shell=layer(span,18), cabin=layer(span,18);
    const {box}=brushes(shell);
    const cab=i===0, rear=i===count-1;
    box(ink,2,4,46,13);box(ink,0,7,50,9);
    box('#a16b8b',5,2,18,2);box(bright,6,2,16,1);
    box('#fcba9e',3,4,44,1);box('#da8292',2,5,46,2);
    box('#f07888',1,12,48,2);box('#ffc782',1,12,48,1);
    box('#9a597b',1,14,48,1);
    if(!rear) box(ink,49,12,3,3);
    for(const x of [6,37]) box(ink,x,16,6,2);
    for(let j=0;j<6;j++) {
      const x=2+j*8, wide=(cab&&j===0)||(rear&&j===5);
      if(j===1||j===4) box('#99597c',x-1,6,7,9);
      box(wide?'#8e91b6':'#bb81a1',x,7,6,4);
      box('#efaca5',x,7,6,1);
      rect(cabin,wide?'#9ec8ef':'#ffd190',x,7,6,4);
      rect(cabin,'#fff4ba',x,7,6,1);
      if((i+j)%3===1) rect(cabin,ink,x+2,9,2,2);
    }
    return [shell.canvas, cabin.canvas];
  });
  return (context, distance, time, light)=>{
    const track=Math.round(distance * .23);
    const front=Math.round(wrap(width * route.offset - time * route.speed - track,
      width + count*span + 170)) - count*span;
    for(let x=-track%72;x<width;x+=72) context.drawImage(truss.canvas,x,rail-21);
    rect(context,'#653a6850',0,rail-16,width,1);
    cars.forEach(([car,windows],i)=>{
      const x=front+i*span;
      context.drawImage(car,x,rail-18);
      context.globalAlpha=.11+light.night*.89;
      context.drawImage(windows,x,rail-18);
      context.globalAlpha=1;
    });
    context.globalAlpha=.2+light.night*.8;
    glow(context,front,rail-5,14,'#ffcb88da');
    context.globalAlpha=1;
    rect(context,'#fff8c6',front,rail-6,3,2);
    rect(context,'#ff7277',front+count*span-5,rail-6,3,2);
  };
}

export function scenery(width, height, seed = 0, cityIndex = 0) {
  const city = climates[cityIndex] ? cityIndex : 0;
  const random = randomFrom((seed + 6719) >>> 0);
  const backdrop = panorama(width,height,city);
  const snow=city===19, rain=city===12, blossom=city===0||city===1;
  const density=snow ? 7 : rain ? 6 : blossom ? 26 : 45;
  const petals=Array.from({length:Math.ceil(width/density)},()=>({
    across:random()*width, down:random()*height, rate:1+random()*.5
  }));
  const sky = atmosphere(width, height, seed, city, climates[city]);
  return (context, distance, time, light = daylight(time)) => {
    sky(context, distance, time, light);
    backdrop(context,distance,time,light);
    // Loose petals and weather cross the frame, never a detached branch.
    context.globalAlpha=rain ? .44 : snow ? .79 : blossom ? 1-light.night*.45 : .68;
    for (let index = 0; index < petals.length; index++) {
      const {across,down,rate}=petals[index], age=time*rate;
      const column=wrap(across-age*14-distance*.61+Math.cos(age*2)*5,width+8)-4;
      const row=wrap(down+age*(rain?116:snow?23:10)+7*Math.sin(age),height+4)-2;
      if(rain||snow) {
        const size=snow&&index%4===0?2:1;
        rect(context,'#f0fbff',column,row,size,rain?4:size);
      } else {
        const tilt=Math.round(Math.sin(age*4+index));
        rect(context,blossom?'#ff9abc':climates[city][1],column,row,2,1);
        rect(context,'#ffe6da',column+1,row+tilt,1,1);
      }
    }
    context.globalAlpha = 1;
  };
}

export function roof(context, left, top, width, seed, time, light = daylight(time)) {
  const height = context.canvas.height - top;
  const end = left + width;
  const edge = '#191638';
  const bricks = ['#342554','#1c315e','#3b2b56','#2a2751'][seed % 4];
  const neon = .22 + light.night * .78;
  rect(context, edge, left + 2, top + 1, width - 4, height);
  rect(context, bricks, left + 5, top + 13, width - 10, height);
  rect(context, '#704263', end - 9, top + 13, 4, height);
  context.globalAlpha = light.night * .35;
  rect(context, '#172b59', left + 2, top + 1, width - 4, height);
  context.globalAlpha = light.warmth * .22 + light.daylight * .08;
  rect(context, '#ffc38c', left + 5, top + 13, width - 10, height);
  context.globalAlpha = 1;
  rect(context, edge, left, top, width, 9);
  rect(context, '#fff5a8', left + 1, top, width - 2, 2);
  rect(context, '#ff9858', left + 1, top + 2, width - 2, 3);
  rect(context, '#c6584e', left + 1, top + 5, width - 2, 2);
  rect(context, '#8b3453', left + 1, top + 7, width - 2, 1);
  rect(context, '#573255', left + 4, top + 10, width - 8, 1);
  for (let column = left + 5; column < end - 10; column += 14) {
    rect(context, '#aa4342', column, top + 2, 2, 4);
    rect(context, '#ffc06a', column + 2, top + 2, 2, 3);
    rect(context, '#fe7856', column + 6, top + 4, 5, 1);
  }
  context.globalAlpha = light.night * .8;
  rect(context, '#b6e4f5', left + 1, top, width - 2, 2);
  rect(context, '#6c80bc', left + 1, top + 2, width - 2, 3);
  context.globalAlpha = 1;
  for (let row = top + 16; row < top + height; row += 7) {
    for (let column = left + 7 + (row - top) % 4; column < end - 15; column += 16) {
      if ((column - left + (row - top) * 3) % 7 < 2) rect(context, '#414064', column, row, 7, 3);
    }
  }
  for (let column = left + 16; column < end - 30; column += 32) {
    if (column < -30 || column > context.canvas.width + 10) continue;
    for (let row = top + 22; row < top + height; row += 40) {
      // Use coordinates local to this facade: window occupancy and brick
      // patterns must not change as the camera follows a ramp vertically.
      const room = (column - left + ((row - top - 22) / 40)*3 + seed);
      const occupied = room % 5 < 2;
      const windowLight = occupied ? Math.max(0, Math.min(1, (light.night - (seed % 4) * .12) * 1.5)) : 0;
      rect(context, edge, column, row, 19, 24);
      rect(context, '#634569', column - 2, row - 2, 23, 2);
      rect(context, '#324779', column + 2, row + 2, 15, 19);
      rect(context, '#516094', column + 2, row + 2, 15, 6);
      rect(context, '#435486', column + 2, row + 10, 15, 6);
      rect(context, '#7380ac', column + 2, row + 2, 15, 2);
      if (windowLight > 0) {
        context.globalAlpha = windowLight;
        rect(context, '#fd7959', column + 2, row + 2, 15, 19);
        rect(context, '#ffcf89', column + 2, row + 2, 15, 6);
        rect(context, '#ff975b', column + 2, row + 10, 15, 6);
        rect(context, '#fff0aa', column + 2, row + 2, 15, 2);
        context.globalAlpha = 1;
      }
      for (let step = 0; step < 5; step++) {
        rect(context, '#1c154a32', column + 2 + step * 2, row + 15 - step * 2, 2, 6);
      }
      rect(context, edge, column + 8, row, 2, 22);
      rect(context, edge, column, row + 8, 18, 2);
      rect(context, edge, column - 2, row + 23, 23, 2);
      rect(context, '#493963', column - 1, row + 22, 21, 1);
      if (windowLight > 0) {
        context.globalAlpha = windowLight;
        glow(context, column + 9, row + 8, 18, '#ffaf563d');
        context.globalAlpha = 1;
      }
    }
  }
  rect(context, edge, end - 17, top + 9, 7, height);
  rect(context, '#47567a', end - 15, top + 10, 2, height);
  for (let row = top + 16; row < top + height; row += 18) {
    rect(context, '#13152f', end - 18, row, 9, 3);
    rect(context, '#685484', end - 17, row, 6, 1);
  }
  if (width > 85 && seed % 3 !== 1) {
    const sign = end - 56;
    rect(context, edge, sign - 2, top + 13, 34, 33);
    rect(context, '#65334f', sign, top + 15, 30, 29);
    context.globalAlpha = neon;
    rect(context, '#ad415d', sign, top + 15, 30, 29);
    rect(context, '#fc6576', sign + 1, top + 16, 28, 26);
    rect(context, '#752e55', sign + 3, top + 18, 24, 22);
    const ink = '#fff7b7';
    for (const [column, row] of [[6,25],[11,21],[17,21],[21,25]]) rect(context, ink, sign + column, top + row, 3, 4);
    rect(context, ink, sign + 11, top + 28, 8, 7);
    rect(context, ink, sign + 9, top + 31, 12, 5);
    rect(context, '#752e55', sign + 14, top + 35, 2, 2);
    rect(context, '#ffb291', sign + 2, top + 16, 26, 1);
    context.globalAlpha = (.74 + Math.sin(time * 3 + seed) * .25) * (.1 + light.night * .9);
    glow(context, sign + 15, top + 27, 28, '#ff466c9e');
    context.globalAlpha = 1;
  } else if (width > 82) {
    const sign = left + 14;
    rect(context, edge, sign, top + 16, 28, 32);
    rect(context, '#244c5e', sign + 1, top + 17, 26, 29);
    context.globalAlpha = neon;
    rect(context, '#118491', sign + 1, top + 17, 26, 29);
    rect(context, '#5fffd3', sign + 2, top + 18, 24, 26);
    rect(context, '#202c55', sign + 4, top + 20, 20, 22);
    for (let step = 0; step < 5; step++) {
      rect(context, '#76ffde', sign + 6 + step, top + 30 + step * 2, 16 - 2 * step, 2);
      rect(context, '#b4ffdf', sign + 9 + step * 2, top + 27 + Math.sin(time * 4 + step) * 1.5, 1, 3);
    }
    rect(context, '#d5fff4', sign + 5, top + 30, 18, 2);
    context.globalAlpha = .1 + light.night * .9;
    glow(context, sign + 14, top + 30, 26, '#44f9d568');
    context.globalAlpha = 1;
  }
}
