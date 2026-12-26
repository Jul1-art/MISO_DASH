import { glow, layer, rect } from './art.js';
import { t } from './i18n.js';

// Levels are counted up from the bottom room. The roof is level “floors”.
export const floorStep = 46;
const palettes = [
  { name: 'Sakura', brick: '#884662', stone: '#c46a73', wall: '#86455f', panel: '#a55664', fabric: '#35b4ac', trim: '#86ecce' },
  { name: 'Azur', en: 'Azure', brick: '#414475', stone: '#7072a0', wall: '#35466f', panel: '#526994', fabric: '#ea7064', trim: '#ffb487' },
  { name: 'Ambre', en: 'Amber', brick: '#754156', stone: '#b96960', wall: '#745377', panel: '#996084', fabric: '#df9658', trim: '#ffe2a0' },
  { name: 'Lilas', en: 'Lilac', brick: '#38516c', stone: '#608593', wall: '#345b6b', panel: '#467584', fabric: '#b183e5', trim: '#ffdeed' }
];

export function createHouse(start, end, height, floors, index, seed) {
  const style = (seed + index) % palettes.length;
  const {name, en = name} = palettes[style];
  return {start, end, height, floors, style, get name() { return t(name, en); }, open: 0, ramps: []};
}

const ink = '#211931';
const timber = '#47304a';
const oak = '#925051';
const honey = '#d98459';
const gold = '#ffc678';
const cream = '#fff0bc';
const mint = '#79f8cc';
const artwork = new WeakMap();
const rampSprites = new Map();
const boxes = ctx => (color, x, y, w, h) => rect(ctx, color, x, y, w, h);

// The scenery and its pickups share one reveal edge in world space.
export function cutawayRadius(house, position) {
  const center = Math.round(position - house.start);
  return Math.ceil(Math.max(center, house.end - house.start - center) * house.open);
}

// The street face and cutaway share the same bounds, cornice and drainpipe.
// Cache only immutable art. The opening moves with the runner and the city
// through the windows comes from the current frame, even during a descent.
export function drawHouses(context, game, left, horizon, time = 0, outside, light) {
  const box = boxes(context);
  for (const house of game.houses) {
    const x = Math.round(house.start + left);
    const y = Math.round(horizon - house.height);
    const width = Math.round(house.end - house.start);
    if (x + width < 0 || x > context.canvas.width || y > context.canvas.height) continue;
    let art = artwork.get(house);
    if (!art) {
      art = facade(house, width - 23, game.stage?.index || 0);
      artwork.set(house, art);
    }
    const active = game.house === house;
    const open = house.open;
    context.save();
    context.translate(x, y);
    drawExterior(context, art, x, y, time, light?.night || 0);
    if (open > 0) {
      if (!art.rooms) art.rooms = paintRooms(house, art.front.width);
      // Reveal from the paws out. Clip the ramps too, so the roof reseals
      // along the same moving edge as the facade on the way back up.
      const center = Math.max(0, Math.min(width, Math.round(game.position - house.start)));
      const radius = cutawayRadius(house, game.position);
      context.save();
      context.beginPath();
      context.rect(center - radius, 0, radius * 2, house.floors * floorStep + 6);
      context.clip();
      const depth = active ? (house.height - game.height) / floorStep : 0;
      drawInterior(context, art.rooms, outside, x, depth, house.floors, time);
      for (const ramp of house.ramps) {
        const u = Math.round(ramp.start - house.start);
        const span = Math.round(ramp.end - ramp.start);
        if (x + u + span < 0 || x + u > context.canvas.width) continue;
        const top = (house.floors - Math.max(ramp.from, ramp.to)) * floorStep;
        drawRamp(context, u, top, span, ramp.from > ramp.to, time);
      }
      context.restore();
    }
    // The strip is continuous: a press anywhere on it opens a ramp. The
    // last section stays clear so the next gap can be read well in advance.
    const last = Math.floor(house.entryEnd - house.start);
    if (last >= 6 && open < 1) {
      context.globalAlpha = 1 - open;
      box('#15354e', 6, 6, last - 6, 3);
      box('#198990', 6, 6, last - 6, 1);
      for (let i = 8; i < last; i += 8) box('#39cbbb', i, 7, 4, 1);
      const count = last < 38 ? 0 : Math.max(1, Math.round((last - 6) / 124));
      for (let i = 0; i < count; i++) {
        const mark = Math.round(6 + (last - 6) * (i + .5) / count);
        marker(box, mark, time + i * .26);
      }
    }
    context.restore();
  }
}

function marker(box, x, time) {
  box(ink, x - 16, 1, 32, 8);
  box(ink, x - 9, 1, 18, 12);
  box('#164357', x - 7, 1, 14, 11);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const light = Math.sin(time * 4 + i) > .18;
      box(light ? mint : '#238b91', x - 1 + side * (10 + 2 * i), 3, 1, 3);
    }
  }
  const y = 2 + Math.round(Math.sin(time * 4));
  for (let i = 0; i < 4; i++) {
    box(mint, x - 5 + i, y + i, 2, 2);
    box(mint, x + 3 - i, y + i, 2, 2);
    box('#2da59d', x - 4 + i, y + 4 + i, 8 - i * 2, 1);
  }
  box(mint, x - 1, y + 4, 2, 1);
}

// Both the rail and the running surface follow the physics smoothstep.
// Rasterize once per direction and span instead of tessellating every frame.
function drawRamp(ctx, x, top, span, down, time) {
  const key = span + ':' + down + ':' + !top;
  let ramp = rampSprites.get(key);
  if (!ramp) {
    const c = layer(span, floorStep + 6);
    const b = boxes(c);
    const track = [];
    for (let i = 0; i < span; i++) {
      const t = (down ? i : span - 1 - i) / (span - 1);
      const v = Math.round(floorStep * t * t * (3 - 2 * t));
      track.push(v);
      // A recessed opening in the upper slab, then the back rail, rim
      // and a dark underside. Capping the risers keeps rooms legible.
      if (t < .71) b('#272037', i, 0, 1, top ? 6 : 10);
      b('#21163780', i, Math.max(0, v - 12), 1, Math.min(v, 12) + 9);
      if (v > 11) {
        if (i % 9 < 2) b('#27233e', i, v - 9, 1, 9);
        b(ink, i, v - 12, 1, 4);
        b('#438994', i, v - 11, 1, 2);
      }
      b(ink, i, v, 1, 6);
      b('#166a78', i, v + 1, 1, 4);
      b('#43c7bd', i, v + 1, 1, 2);
      b('#fff3ae', i, v, 1, 1);
    }
    ramp = {canvas: c.canvas, track};
    rampSprites.set(key, ramp);
  }
  ctx.drawImage(ramp.canvas, x, top);
  for (let i = Math.floor(time * 25) % 15; i < span; i += 15) {
    const v = ramp.track[i];
    rect(ctx, mint, x + i, top + v + 2, 2, 2);
    if (v > 11) rect(ctx, '#9df6da', x + i, top + v - 11, 2, 2);
  }
}

// Sunlit masonry, blue reflected glass and pools of light at dusk are
// separate plates. No furnished bay or reward is ever drawn on this face.
function facade(house, width, city) {
  const base = city ? streetPalette(city, house.style) : palettes[house.style];
  const floors = house.floors + 2;
  const ctx = layer(width, floors * floorStep - 4);
  const lights = layer(width, ctx.canvas.height);
  const b = boxes(ctx);
  const lit = boxes(lights);
  const details = [];
  const count = Math.max(2, Math.round((width - 8) / (61 + house.style * 3)));
  b(base.brick, 0, 0, width, ctx.canvas.height);
  // Each frontage spans two or three stacked bays: the masonry and bay
  // profile align across floors while blinds, flowers and lights stay local.
  const bays=city ? streetBays(b,base,city,house.style,width,count,ctx.canvas.height) : null;
  for (let row = 0; row < floors; row++) {
    const y = row * floorStep;
    const code = row * 7 + house.style * 3;
    b('#251b3e4a', 0, y, width, 5);
    for (let i = 0; i < width / 3; i++) {
      const u = (i * 83 + row * 11) % width;
      b(i % 4 ? '#ffd1981b' : '#2b133536', u, y + 4 + (i * 7 % 9) * 4, 6, 2);
    }
    for (let i = 0; i < count; i++) {
      const left = 4 + Math.round(i * (width - 8) / count);
      const right = 4 + Math.round((i + 1) * (width - 8) / count);
      const bay=bays?.[i], p=bay || base;
      const mid = Math.round((left + right) / 2);
      const type = (code + i * 5 + Math.floor(i / 6)) % 6;
      const warm = (code + i * 7) % 5 < 2 || type === 3;
      const bottom = y + 32;
      const h = 23, w = city ? p.span : type === 4 ? 28 : type === 2 ? 38 : 32;
      const x = mid - w / 2 - (!city && type === 4 ? 6 : 0);
      if (bay?.projecting) {
        b(ink,x-9,y+2,w+18,35);b(p.stone,x-8,y+2,w+16,34);
        b('#301f4c54',x-8,y+5,6,29);b('#ffe5c47a',x+w+4,y+4,3,30);
        b(p.trim,x-8,y+2,w+16,1);b(ink,x-10,y+34,w+20,2);
      }
      // Projecting lintels, a recessed reveal and softly striped glass.
      b('#2c173956', x - 4, bottom - h - 3, w + 9, h + 8);
      b(ink, x - 2, bottom - h - 2, w + 4, h + 4);
      b(p.stone, x - 3, bottom - h - 3, w + 6, 2);
      b('#ffe5ba6b', x - 3, bottom - h - 3, w + 6, 1);
      b('#36426b', x, bottom - h, w, h);
      b('#736799', x, bottom - h, w, 5);
      b('#595786', x, bottom - h + 5, w, 6);
      b('#46567c', x, bottom - h + 11, w, 6);
      b('#fba99180', x, bottom - h, w, 2);
      if (warm) {
        lit('#e68266', x, bottom - h, w, h);
        lit('#ffb86a', x, bottom - h, w, 13);
        lit('#ffdc88', x, bottom - h, w, 7);
        lit('#fff0af', x, bottom - h, w, 2);
      }
      for (let r = 0; r < 10; r++) {
        const lead=city ? Math.round((w-11)*r/9) : r*2;
        b('#fbbde62f', x + 1 + lead, bottom - 3 - r * 2, 5, 3);
        b('#ffdea731', x + 9 + lead, bottom - 3 - r * 2, 1, 3);
      }
      if (city) {
        b(p.glass,x,y+9,w,h);
        if ((i+row+city)%4===2) b('#381a5349',x,y+9,w,h);
        if (warm && (i+city+row)%3===1)lit(p.tint,x,y+9,w,h);
        // Side curtains leave a slit of warm interior light at dusk.
        if ((i*5+row+house.style)%7===3 && !p.projecting) {
          for (let k=0;k<6;k++) {
            const edge=k<4?7-k:3;
            for(const u of [x,x+w-edge]) {
              b(p.fabric,u,y+9+k*4,edge,k===5?3:4);
              if(warm)lit(p.fabric,u,y+9+k*4,edge,k===5?3:4);
            }
          }
        }
        if (bay.projecting) {
          b('#19234b70',x,y+9,8,h);b('#ffefa851',x+w-8,y+9,8,h);
          if(warm)lit('#953b6355',x,y+9,8,h);
        }
      }
      const pane = city ? p.panes : type === 2 ? 3 : 2;
      for (let i = 1; i < pane; i++) {
        const u = x + Math.round(w * i / pane) - 1;
        b(ink, u, bottom - h, 2, h);
        if (warm) lit(ink, u, bottom - h, 2, h);
      }
      b(ink, x, bottom - h + 7, w, 2);
      if (warm) lit(ink, x, bottom - h + 7, w, 2);
      b(ink, x - 4, bottom, w + 8, 4);
      b(p.stone, x - 3, bottom, w + 6, 2);
      b('#ffbd8f91', x - 3, bottom, w + 6, 1);
      if (city) {
        localBay(city, b, lit, warm, x, y, w, p, i, row, type, details);
      } else if (type === 0 || type === 3) {
        awning(b, x - 5, y + 3, p, type === 3);
        if (warm) awning(lit, x - 5, y + 3, p, type === 3);
        if (type === 3) details.push({kind:'lantern', x:x + w + 7, y:y + 11});
      } else if (type === 1 || type === 2) {
        // Balcony with painted rail and a box of cascading flowers.
        const rail = x - 6;
        b(ink, rail, bottom + 1, w + 12, 4);
        b(p.stone, rail, bottom + 1, w + 12, 1);
        const bars = Math.floor((w + 10) / 5);
        for (let k = 0; k <= bars; k++) {
          const u = rail + Math.round((w + 10) * k / bars);
          b(ink, u, bottom - 9, 2, 10);
          if (warm) lit(ink, u, bottom - 9, 2, 9);
        }
        b(ink, rail, bottom - 9, w + 12, 2);
        b('#ffc8ae95', rail, bottom - 10, w + 12, 1);
        if (warm) {
          lit(ink, rail, bottom - 9, w + 12, 2);
          lit('#a16968', rail, bottom - 10, w + 12, 1);
        }
        planter(b, rail + 2, bottom, i + row);
        if (warm) planter(lit, rail + 2, bottom, i + row);
      } else if (type === 4) {
        // Wall duct and a turning fan.
        const u = x + w + 5;
        b(ink, u, bottom - 10, 15, 12);
        b('#736985', u + 1, bottom - 9, 13, 10);
        b('#aea0a6', u + 1, bottom - 9, 13, 1);
        b('#332747', u + 2, bottom - 8, 8, 8);
        for (let r = 0; r < 3; r++) b(timber, u + 11, bottom - 7 + r * 2, 2, 1);
        details.push({kind:'fan', x:u + 6, y:bottom - 4});
      } else {
        details.push({kind:'cat', x:x + 10, y:bottom});
      }
      if (!city && i && (i + house.style) % 2 === 0) {
        b('#2b143a48', left - 3, y, 7, 38);
        b(p.stone, left - 2, y, 3, 38);
        for (let v = y; v < y + 38; v += 8) b(p.brick, left - 2, v, 3, 1);
      }
    }
    b(ink, 0, y + 37, width, 5);
    b(base.stone, 0, y + 37, width, 2);
    b('#ffe7c156', 0, y + 37, width, 1);
    b('#25183f75', 0, y + 42, width, 3);
    // Run each fire escape continuously across the cornice. The landings
    // alternate sides, and the steps mask the window light behind them.
    if (city===13) for(let i=1; i<count; i+=3) {
      const x=4+Math.round((i+.5)*(width-8)/count)-base.span/2-2;
      const warm=(code+i*7)%5<2 || (code+i*5+Math.floor(i/6))%6===3;
      for(let k=0;k<floorStep;k++) {
        const u=x+Math.floor((row%2 ? floorStep-1-k : k)*.62);
        for(const paint of warm ? [b,lit] : [b]) {
          paint(ink,u,y+k,2,1);paint(ink,u+8,y+k,2,1);
          if(k%4===1)paint(ink,u,y+k,10,2);
        }
      }
    }
  }
  if (bays) finishStreet(b,bays,city,width,count);
  return {front:ctx.canvas, lights:lights.canvas, details};
}

function awning(b, x, y, p, warm) {
  const shade = warm ? '#c34b5b' : p.fabric;
  const highlight = warm ? '#ffa47c' : p.trim;
  b(ink, x + 2, y, 38, 7);
  b('#26183f76', x + 1, y + 7, 40, 5);
  for (let i = 0; i < 7; i++) {
    const u = x + i * 6;
    b(i % 2 ? '#f6c193' : shade, u + 1, y + 1, 5, 6);
    b(i % 2 ? cream : highlight, u + 1, y + 1, 5, 1);
    b(i % 2 ? '#f6c193' : shade, u, y + 4, 6, 4);
    b(i % 2 ? cream : highlight, u, y + 5, 6, 1);
    b(i % 2 ? '#da936d' : shade, u + 1, y + 8, 4, 1);
  }
}

function planter(b, x, y, seed) {
  b(ink, x, y - 5, 20, 7);
  b('#ab5161', x + 1, y - 4, 18, 5);
  b('#ed9e78', x + 1, y - 4, 18, 2);
  for (let i = 0; i < 6; i++) {
    const u = x + 3 * i, v = y - 6 - (seed + i * 5) % 3;
    b('#184658', u - 1, v, 5, 3);
    b('#36887d', u, v - 2, 4, 3);
    b(i % 2 ? '#f5949c' : '#aacf82', u + 1, v - 3, 3, 2);
    if (i === 0 || i === 5) b('#3f927d', i ? u + 4 : u - 1, v + 2, 2, 7);
  }
}

// Tiny moving silhouettes break up the masonry without competing with Miso.
function drawExterior(ctx, art, x, y, time, night) {
  ctx.save();
  ctx.translate(5, 9);
  const b = boxes(ctx);
  ctx.drawImage(art.front, 0, 0);
  b('#23143b2e', 0, 0, art.front.width, art.front.height);
  if (night) {
    ctx.globalAlpha = night * .52;
    b('#14204c', 0, 0, art.front.width, art.front.height);
    ctx.globalAlpha = night * .88;
    ctx.drawImage(art.lights, 0, 0);
    ctx.globalAlpha = 1;
  }
  for (const prop of art.details) {
    const {x:u, y:v} = prop;
    if (x + u < -28 || x + u > ctx.canvas.width + 15 || y + v > ctx.canvas.height + 14) continue;
    const phase = time + u * .076 + v;
    if (prop.kind === 'lantern') {
      const dx = u + Math.round(Math.sin(phase * 2));
      b(ink, u, v - 8, 1, 9);
      b(ink, dx - 3, v, 7, 13);
      b('#871e45', dx - 4, v + 2, 9, 9);
      b('#f06255', dx - 3, v + 1, 7, 11);
      b('#ffae64', dx - 2, v + 2, 3, 9);
      for (let r = 0; r < 3; r++) b('#b5404e', dx - 3, v + 3 + r * 3, 7, 1);
      b(gold, dx, v + 13, 1, 3);
      if (night) {
        ctx.globalAlpha = night * (.8 + .16 * Math.sin(phase * 2));
        glow(ctx, dx, v + 6, 16, '#ff9b438e');
        ctx.globalAlpha = 1;
      }
    } else if (prop.kind === 'fan') {
      for (let i = 0; i < 4; i++) {
        const angle = phase * 3.2 + i * Math.PI / 2;
        b('#726a84', u - 1 + Math.cos(angle) * 2, v - 1 + Math.sin(angle) * 2, 2, 2);
      }
    } else {
      // Cat on the outside sill: tail sways, ears lift, eyes blink.
      const ear = Math.sin(phase * 2) > .86 ? 1 : 0;
      b(ink, u, v - 7, 11, 7);
      b(ink, u, v - 12, 8, 7);
      b(ink, u, v - 14 - ear, 2, 3 + ear);
      b(ink, u + 6, v - 14, 2, 3);
      if (Math.cos(phase * 1.7) > -.98) {
        b(gold, u + 1, v - 10, 1, 1);
        b(gold, u + 5, v - 10, 1, 1);
      }
      for (let i = 0; i < 7; i++) b(ink, u + 10 + i + Math.sin(phase * 3) * i * .35, v - 2 - Math.round(i * i / 6), 2, 3);
    }
  }
  ctx.restore();
}

function drawInterior(ctx, rooms, outside, x, depth, floors, time) {
  const b = boxes(ctx);
  ctx.save();
  ctx.translate(5, 0);
  ctx.beginPath();
  ctx.rect(0, 9, rooms.canvas.width, rooms.canvas.height);
  ctx.clip();
  // Glass is actually transparent. Sample a consistent strip of the real
  // scrolling skyline for each storey, keeping the horizon lower upstairs.
  if (outside) {
    // Filter only the compressed view, avoiding flicker on distant wires.
    ctx.imageSmoothingEnabled = true;
    for (let i = 0; i < floors; i++) {
      const sourceY = Math.round(outside.height * (.287 + i * .048));
      const height = Math.round(outside.height * .216);
      ctx.drawImage(outside, 0, sourceY, outside.width, height, -x - 5, i * floorStep + 8, outside.width, 34);
    }
    ctx.imageSmoothingEnabled = false;
  }
  ctx.drawImage(rooms.canvas, 0, 9);
  for (const prop of rooms.details) {
    const {x:u, y:v} = prop;
    if (x + u < -15 || x + u > ctx.canvas.width + 15) continue;
    const phase = time + u;
    if (prop.kind === 'cup') {
      for (let i = 0; i < 3; i++) {
        const age = (phase * .7 + i / 3) % 1;
        ctx.globalAlpha = (1 - age) * .54;
        b(cream, u + Math.sin(age * 7) * 2, v - age * 9, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else if (prop.kind === 'pendulum') {
      const d = Math.sin(phase * 3.5);
      b(timber, u, v, 1, 4);
      b(timber, u + d, v + 3, 1, 3);
      b(gold, u + d * 2 - 1, v + 5, 3, 3);
    } else {
      ctx.globalAlpha = .42 + Math.sin(phase * 2.5) * .2;
      b(cream, u + Math.cos(phase * 2) * 6, v + 6 + Math.sin(phase) * 3, 1, 1);
      b(cream, u - Math.sin(phase) * 5, v + 10 + Math.cos(phase) * 4, 1, 1);
      ctx.globalAlpha = 1;
    }
  }
  // A pool of light follows the character continuously through every floor.
  for (let i = 0; i < floors; i++) {
    const weight = Math.max(0, 1 - Math.abs(depth - i - 1));
    ctx.globalAlpha = .37 - .34 * weight;
    b('#160e36', 0, i * floorStep + 5, rooms.canvas.width, floorStep);
  }
  ctx.restore();
}

// Compose each cutaway once, one furnished bay at a time. The bay width adapts
// to the procedurally generated roof so no room is chopped off at an edge.
function paintRooms(house, width) {
  const palette = palettes[house.style];
  const ctx = layer(width, house.floors * floorStep + 6 - 9);
  const box = boxes(ctx);
  const details = [];
  const count = Math.max(1, Math.round((width - 8) / 136));
  box(ink, 0, 0, width, ctx.canvas.height);
  for (let depth = 1; depth <= house.floors; depth++) {
    ctx.save();
    ctx.translate(0, depth * floorStep - 9);
    box(palette.wall, 3, -41, width - 6, 41);
    for (let x = 5; x < width - 8; x += 6) {
      box('#ffc89116', x, -40, 2, 32);
      box('#ffdfb525', x + 2, -40, 1, 32);
    }
    box(palette.panel, 3, -15, width - 6, 13);
    box(timber, 3, -16, width - 6, 2);
    box('#ffcd9a90', 3, -16, width - 6, 1);
    for (let x = 5; x < width - 8; x += 10) box('#44274b56', x, -14, 2, 12);
    box(timber, 3, -4, width - 6, 4);
    box(oak, 3, -4, width - 6, 1);
    for (let i = 0; i < count; i++) {
      const x = 4 + Math.round(i * (width - 8) / count);
      const end = 4 + Math.round((i + 1) * (width - 8) / count);
      const kind = (house.style + i + 2 * depth) % 5;
      const mirror = (i + Math.floor(i / 2) + depth + house.style) % 2 === 0;
      const windowX = mirror ? x + 62 : x + 10;
      const windowWidth = end - x - 72;
      const desk = mirror ? x + 7 : end - 49;
      windowSeat(ctx, box, windowX, windowWidth, palette);
      if (kind === 1) details.push({kind:'cup', x:desk + 24, y:depth * floorStep - 19});
      if (kind === 4) upperLanding(box, desk + 20, palette);
      else furnish(box, kind, desk, palette);
      if (kind === 1 || kind === 3) plant(box, windowX + 12, 0);
      if (kind === 0) picture(box, desk + 18, -34, palette);
      if (kind === 2) {
        const cx = desk + 17;
        details.push({kind:'pendulum', x:cx, y:depth * floorStep - 22});
        box(ink, cx - 5, -33, 11, 11);
        box(ink, cx - 6, -31, 13, 7);
        box(gold, cx - 4, -32, 9, 9);
        box(cream, cx - 3, -31, 7, 7);
        box(timber, cx, -31, 1, 4);
        box(timber, cx, -28, 3, 1);
      }
      const light = mirror ? x + 54 : end - 54;
      pendant(ctx, box, light);
      details.push({kind:'lamp', x:light, y:depth * floorStep - 29});
      if (i) {
        box('#24183577', x - 1, -41, 5, 41);
        box(timber, x - 2, -41, 4, 41);
        box(oak, x - 2, -41, 1, 41);
        box(honey, x - 4, -38, 8, 1);
        box(ink, x - 4, -4, 8, 4);
        box(oak, x - 4, -4, 8, 1);
      }
    }
    box('#231a3a66', 3, -41, width - 6, 5);
    box(ink, 0, 0, width, 5);
    box(gold, 2, 0, width - 4, 1);
    box(honey, 2, 1, width - 4, 2);
    box(oak, 2, 3, width - 4, 1);
    for (let x = 7; x < width - 4; x += 13) box(oak, x, 1, 2, 2);
    ctx.restore();
  }
  return {canvas:ctx.canvas, details};
}

function picture(box, x, y, p) {
  box(ink, x - 1, y + 1, 18, 13);
  box(honey, x - 1, y, 18, 13);
  box(cream, x, y + 1, 16, 11);
  box('#ca7994', x + 1, y + 2, 14, 9);
  box(gold, x + 9, y + 3, 4, 4);
  for (let i = 0; i < 5; i++) box(p.wall, x + 4 - i, y + 6 + i, 3 + 2 * i, 1);
  for (let i = 0; i < 3; i++) box(timber, x + 9 - i, y + 8 + i, 4 + 2 * i, 1);
}

function windowSeat(ctx, box, x, width, palette) {
  box(timber, x - 2, -38, width + 4, 31);
  box(ink, x, -37, width, 28);
  ctx.clearRect(x + 1, -36, width - 2, 26);
  box('#729cdd25', x + 1, -36, width - 2, 26);
  for (let i = 1; i <= 2; i++) box(timber, x + Math.round(width * i / 3), -37, 2, 28);
  box(timber, x, -30, width, 1);
  box(gold, x - 3, -39, width + 6, 1);
  box(honey, x - 2, -10, width + 4, 2);
  for (const side of [-1, 1]) {
    const xx = x + (side < 0 ? -3 : width - 1);
    box(palette.fabric, xx, -37, 4, 27);
    box(palette.trim, xx + 1, -37, 1, 24);
    box(palette.fabric, xx - side * 2, -37, 4, 8);
    box(gold, xx, -22, 4, 2);
    box(palette.fabric, xx - side * 2, -14, 4, 5);
  }
}

function pendant(ctx, box, x) {
  box(timber, x, -42, 1, 7);
  glow(ctx, x, -30, 20, '#ffbd5b68');
  box(cream, x - 1, -32, 4, 4);
  box(oak, x - 3, -36, 7, 5);
  box(honey, x - 4, -34, 9, 3);
  box(gold, x - 5, -32, 11, 2);
}

function plant(box, x, bottom) {
  box(ink, x - 3, bottom - 6, 7, 6);
  box('#bd5059', x - 2, bottom - 5, 5, 4);
  box('#ff9d72', x - 3, bottom - 6, 7, 2);
  box('#18556a', x, bottom - 17, 1, 11);
  for (let i = 0; i < 3; i++) {
    const y = bottom - 10 - i * 3;
    const side = i % 2 ? 1 : -1;
    box('#1d696c', x - 2 + side * 2, y, 5, 3);
    box('#4ec798', x - 2 + side * 3, y - 1, 5, 2);
    box('#a8e289', x + side * 3, y - 1, 2, 1);
  }
}

function furnish(box, room, x, p) {
  const chair = (offset, y, w) => {
    box(ink, x + offset, y, w, -y - 2);
    box(p.fabric, x + offset + 1, y + 1, w - 2, -y - 4);
    box(p.trim, x + offset + 2, y + 1, w - 4, 1);
  };
  box(ink, x + 3, -5, 3, 5);
  box(ink, x + 28, -5, 3, 5);
  if (room === 0) {
    chair(2, -14, 30);
    chair(0, -10, 6);
    chair(28, -10, 6);
    box('#52244176', x + 6, -8, 22, 1);
    box(p.trim, x + 7, -7, 20, 1);
    box(cream, x + 7, -11, 6, 4);
    box(gold, x + 23, -12, 4, 5);
    plant(box, x + 39, 0);
  } else if (room === 1) {
    box(ink, x + 1, -13, 32, 4);
    box(honey, x + 2, -12, 30, 2);
    for (const offset of [3, 28]) box(oak, x + offset, -9, 3, 9);
    box(ink, x + 6, -24, 15, 10);
    box('#69acbc', x + 7, -23, 13, 8);
    box('#b0ffe6', x + 8, -22, 7, 1);
    box('#b0ffe6', x + 8, -20, 4, 1);
    box(ink, x + 12, -15, 3, 2);
    box(cream, x + 23, -17, 4, 4);
    chair(13, -10, 10);
    plant(box, x + 39, 0);
  } else if (room === 2) {
    box(timber, x + 1, -15, 3, 15);
    box(gold, x + 1, -16, 3, 2);
    box(timber, x + 4, -7, 29, 5);
    box(cream, x + 4, -10, 27, 4);
    box(cream, x + 4, -13, 7, 3);
    box(p.fabric, x + 12, -10, 20, 6);
    for (let i = 0; i < 3; i++) box(p.trim, x + 14 + i * 6, -10, 2, 6);
    box(oak, x + 34, -9, 9, 9);
    box(gold, x + 38, -16, 2, 7);
    box(cream, x + 35, -17, 8, 4);
  } else {
    box(ink, x, -16, 42, 16);
    for (let i = 0; i < 4; i++) {
      box(oak, x + 1 + i * 10, -13, 9, 12);
      box(honey, x + 2 + i * 10, -12, 7, 8);
      box(gold, x + 4 + i * 10, -11, 3, 1);
    }
    box(cream, x, -16, 42, 2);
    for (let i = 0; i < 4; i++) box(i % 2 ? '#eb6b56' : '#ffa93e', x + 7 + i * 3, -21 + i % 2, 4, 4);
    box(p.fabric, x + 6, -19, 14, 3);
    plant(box, x + 33, -16);
  }
}

function upperLanding(box, x, p) {
  box(ink, x - 21, -39, 42, 39);
  box(timber, x - 20, -38, 40, 37);
  const books = [honey, p.fabric, '#b95566', p.trim, '#eab368', '#588a94'];
  for (let row = 0; row < 3; row++) {
    const y = -4 - row * 11;
    for (let b = 0; b < 9; b++) {
      const h = 5 + (row + b * 3) % 5;
      const left = x - 18 + b * 4;
      box(books[(b + row * 3) % books.length], left, y - h, 3, h);
      box('#ffe8a0aa', left, y - 3, 3, 1);
    }
    box(honey, x - 20, y, 40, 1);
    box(oak, x - 20, y + 1, 40, 1);
  }
  box(gold, x - 22, -39, 44, 2);
}

// Local street elevations live on the same two immutable plates as the glass.
// Width and mullion spacing change the rhythm of a street, not its hitboxes.
function streetPalette(city, style) {
  const [brick,stone,fabric,trim,span,panes]=[
    null, // Tokyo uses the original facade, also shared with free play.
    ['#60516a','#a8978a','#375b66','#f4b16e',32,4], // Seoul
    ['#7e3949','#c56853','#364f59','#f7b660',34,2], // Beijing
    ['#834856','#bb796e','#315764','#f2bb7b',30,3], // Shanghai
    ['#51446a','#8d7499','#c34875','#6ff3e5',38,3], // Hong Kong
    ['#468383','#93b5a3','#316269','#ffe4ab',28,2], // Singapore
    ['#815164','#b88880','#385c74','#ffebc6',34,2], // Sydney
    ['#a4535c','#db886a','#73354c','#ffdc95',30,2], // Agra
    ['#354c77','#6e88a5','#267791','#81eeea',40,4], // Dubai
    ['#916350','#cf9266','#684052','#ffc284',32,2], // Cairo
    ['#9f5a51','#d18b6e','#355956','#ffda95',26,2], // Rome
    ['#977674','#ceb29a','#374157','#ffdca4',28,2], // Paris
    ['#793f4c','#b36a61','#4f4756','#f5d4ab',32,2], // London
    ['#673849','#ae6161','#323047','#cf8b75',32,2], // NYC
    ['#637995','#9fc1ad','#473e64','#ffe2ae',36,3], // San Francisco
    ['#a44964','#d57272','#358583','#ffcb65',28,2], // Mexico
    ['#67839b','#a7c2c4','#375982','#d5fff2',42,4], // Brasilia
    ['#357c89','#83bdc1','#264884','#fff1bb',30,2], // Rio
    ['#6d6270','#b8967b','#46445a','#f8c178',34,3], // Berlin
    ['#653f5d','#aa646f','#37586e','#c6e7ef',26,2] // Moscow
  ][city];
  const variation = style%2 ? 10 : -4;
  const tint=brick.replace(/[0-9a-f]{2}/gi,n=>(parseInt(n,16)+variation).toString(16).padStart(2,'0'));
  return {brick:tint,stone,fabric,trim,span,panes};
}

function localBay(city,b,lit,warm,x,y,w,p,i,row,type,details) {
  const {stone,fabric,trim}=p, mid=x+w/2;
  // Keep metalwork in silhouette in front of occupied windows at night.
  const mark=(c,u,v,a=1,h=1)=>{
    b(c,u,v,a,h);
    if(warm && v<y+32 && v+h>y+9)lit(c,u,v,a,h);
  };
  const variant=(p.variant+row*2)%7;
  const flower=variant===1 || variant===4;
  const shutters=()=>{
    if (variant===0 || variant===3) {
      const n=variant===0 ? Math.ceil(w*.5) : Math.floor(w*.28);
      for(const u of [x,x+w-n]) {
        mark(ink,u,y+9,n,23);mark(fabric,u+1,y+10,n-2,21);
        for(let v=0;v<6;v++)mark('#ffffff42',u+2,y+12+v*3,n-4);
        mark(stone,u+1,y+11,1,19);
      }
      return;
    }
    for(const u of [x-10,x+w+3]) {
      b(ink,u,y+8,8,25);b(fabric,u+1,y+9,6,23);
      for(let k=0;k<7;k++) b('#ffffff4b',u+2,y+10+k*3,4,1);
    }
  };
  const balcony=(curled=false)=>{
    mark(ink,x-6,y+22,w+12,2);mark(trim,x-6,y+22,w+12);
    for(let u=x-5;u<x+w+5;u+=6){
      mark(ink,u,y+23,1,10);
      if(curled){mark(ink,u+2,y+24,3);mark(ink,u+1,y+25,1,3);mark(ink,u+5,y+25,1,3);mark(ink,u+2,y+28,3);mark(ink,u+3,y+29,1,3)}
    }
    b(ink,x-7,y+32,w+14,4);b(stone,x-7,y+32,w+14,2);
  };
  const garden=()=>{planter(b,x-2,y+32,i+row);if(warm)planter(lit,x-2,y+32,i+row)};
  const shade=()=>{awning(b,mid-21,y+3,p,false);if(warm)awning(lit,mid-21,y+3,p,false)};
  const steps=()=>{
    for(let k=0;k<4;k++)mark(stone,x-4+k*3,y+6-k,w+8-k*6,2);
    mark(trim,x-2,y+5,w+4);
  };
  const arch=()=>{
    for(let a=0;a<w;a++) {
      const u=(a+.5)*2/w-1, h=Math.round(8*(1-Math.sqrt(1-u*u)));
      mark(stone,x+a,y+7,1,h+1);mark(ink,x+a,y+8+h);
    }
    mark(trim,mid-2,y+5,4,5);
  };
  // Venetian blinds are behind the balustrade but in front of the glass.
  if (!p.projecting && (variant===2 || variant===5)) {
    const depth=variant===5 ? 14 : 8;
    mark(p.stone,x,y+9,w,depth);mark(ink,x,y+9+depth,w);
    for(let v=0;v<depth;v+=3)mark('#ffdfaf91',x,y+9+v,w);
    mark(p.fabric,x,y+8+depth,w);
  }
  switch(city) {
    case 1: case 2: // Tiled eaves and wooden screens
      mark(ink,x-7,y+4,w+14,5);mark(fabric,x-6,y+4,w+12,3);
      for(let u=x-6;u<x+w+7;u+=4)mark(trim,u,y+4,2);
      for(const u of [x-8,x+w+4])mark(ink,u,y+2,4,3);
      for(let u=x+3;u<x+w;u+=4)mark(ink,u,y+9,1,city===2?22:8);
      if(city===2){mark(ink,x,y+26,w);if(i%2)details.push({kind:'lantern',x:x+w+8,y:y+10})}
      else if(flower)garden();
      break;
    case 3: // Brick shikumen lintel and fine stone joints
      steps();for(let k=0;k<5;k++)for(const u of [x-6,x+w+2])mark(stone,u,y+8+k*5,4,3);
      if(i%2) balcony(true);else shutters();break;
    case 4: // Cantilevered cages and projecting neon signs
      balcony();if(i%3===0){
        mark(ink,x-11,y+4,10,28);mark(fabric,x-10,y+5,8,26);
        for(let k=0;k<3;k++){mark(trim,x-9,y+7+k*8,6,5);mark(fabric,x-8,y+8+k*8,4,3)}
        lit(trim,x-11,y+5,1,26);
      }else if(type<3)shade();break;
    case 5: if(!p.adjoining)arch();else steps();shutters();if(flower)garden();break;
    case 6: // Cast-iron lace on terrace houses
      if(!p.projecting)balcony(true);if(flower)garden();for(let u=x-5;u<=x+w+3;u+=4){mark(trim,u,y+6,3,4);mark(ink,u+1,y+8,1,2)}break;
    case 7: case 9: // Pierced sandstone and mashrabiya
      arch();for(let u=x;u<x+w;u+=4)for(let k=0;k<4;k++)mark(fabric,u+2*(k%2),y+22+k*3,2,3);
      if(city===9)shutters();else steps();
      if(flower)garden();break;
    case 8: case 16: // Metal fins or a geometric concrete breeze-block wall
      for(let u=x-7;u<x+w+9;u+=city===8?10:7){
        if(city===8){mark(stone,u,y+2,2,35);mark(trim,u+1,y+3,1,33)}
        else{mark(trim,u,y+24,7,9);mark(fabric,u+1,y+25,5,6);mark(trim,u+1,y+25,2,3);mark(trim,u+4,y+28,2,3)}
      }
      if(city===8) {
        mark(fabric,x-5,y+28,w+10,4);
        if(variant===0)mark(trim,x-2,y+29,w*.7);
      }
      if(flower && city===16)garden();break;
    case 10: shutters();if(variant===1)shade();else if(variant>=4)garden();break;
    case 11:
      if(p.adjoining)arch();else steps();
      if(variant===0)shutters();else balcony(true);
      if(flower)garden();break;
    case 12: for(let u=x+8;u<x+w;u+=8)mark(trim,u,y+9,1,23);
      for(const v of [y+9,y+16,y+24,y+31])mark(trim,x,v,w);
      mark(trim,x-4,y+5,w+8,2);if(flower)garden();break;
    case 13:
      if(i%3===1)balcony();else if(p.adjoining)arch();else steps();
      if(i%3!==1&&flower)garden();break;
    case 14: steps();for(const u of [x-4,x+w/3-2,x+2*w/3,x+w+2])mark(trim,u,y+6,2,28);
      if(flower)garden();
      for(let u=x-5;u<x+w+5;u+=5)mark(fabric,u,y+2,3,4);break;
    case 15: case 17: // Ceramic bands and blue-on-white tile rosettes
      for(let u=x-9;u<x+w+7;u+=5) {
        const v=y+(city===15?4:33);mark(trim,u,v,5,5);mark(fabric,u+1,v+1,3,3);mark(trim,u+2,v+2);
      }
      if(city===15)balcony(true);else shutters();if(flower)garden();break;
    case 18: steps();if(i%2===0)balcony();else if(!p.projecting)shade();break;
    case 19: // Snow cap, contrasting carved surrounds
      for(const u of [x-6,x+w+2]){
        mark(trim,u,y+6,4,27);for(let k=0;k<5;k++)mark(fabric,u+1,y+9+k*5,2,3);
      }
      for(let j=0;j<5;j++)mark(trim,x-8+j*4,y+6-j,w+16-j*8,2);
      mark(fabric,x-5,y+7,w+10,2);mark(trim,x-6,y+31,w+12,2);
      if(variant===0)shutters();else if (variant===3)balcony();break;
  }
  if(type===5 && !flower && variant!==0 && ![3,6,7,9,11,13,15,16].includes(city))details.push({kind:'cat',x:mid-5,y:y+32});
}

function streetBays(b,p,city,style,width,count,height) {
  // Qualities of the reflected sky, illuminated glass and adjoining house.
  const [glass,tint,adjacent]=[
    null,
    ['#37bbbf60','#36cdca70','#935657'],['#bc413d66','#eb535288','#555b66'],
    ['#c6597466','#f2605688','#4c6079'],['#9071ec66','#ff648ca6','#39647f'],
    ['#6ccec277','#39edc181','#c07571'],['#4699cb66','#e3c37977','#476b76'],
    ['#b9524577','#ff754088','#a17964'],['#2caab866','#3cdaeeaa','#2f667c'],
    ['#cf895955','#ff883777','#876251'],['#ad765b70','#f8915277','#b77650'],
    ['#6f97ad55','#ffeacf85','#766773'],['#536a9255','#e2654781','#564e5c'],
    ['#36709957','#ff844477','#784b44'],['#2c8d9777','#f7909888','#915879'],
    ['#41bab066','#e0647588','#357d82'],['#51b7e270','#54dbe49f','#658481'],
    ['#33aca966','#eedb7288','#be6d5b'],['#72adcc66','#ee9a5488','#845844'],
    ['#5389bc77','#f5d18a66','#495675']
  ][city];
  const offset=(city*3+style)%5;
  return Array.from({length:count},(_,i)=>{
    const left=4+Math.round(i*(width-8)/count), right=4+Math.round((i+1)*(width-8)/count);
    const adjoining=(i+offset)%5<2;
    if (adjoining) b(adjacent,left,0,right-left,height);
    if (i && [0,2].includes((i+offset)%5)) {
      b('#2819396b',left-4,0,7,height);b(p.stone,left-2,0,3,height);b('#ffe5ae6b',left,0,1,height);
      for(let v=0;v<height;v+=11)b('#3522426c',left-2,v,3,1);
    }
    const rhythm=(i+offset)%4;
    const projecting=[1,3,4,6,8,9,12,14,18,19].includes(city) && rhythm===1;
    const staircase=city===13&&i%3===1;
    const span=staircase?p.span:projecting?Math.min(40,p.span+4):rhythm===3?p.span-8:p.span;
    const panes=projecting?3:span<28?2:p.panes;
    return {...p,glass,tint,projecting,span,panes,adjoining,variant:(3*i+offset)%7};
  });
}

// Ivy descends over a cornice, with occasional tiny clusters of flowers.
function finishStreet(b,bays,city,width,count) {
  if (![3,5,6,7,10,11,12,14,15,16,17,18].includes(city))return;
  for(let i=1;i<count;i++) {
    if(bays[i].adjoining===bays[i-1].adjoining || (i+city)%3===1)continue;
    const x=4+Math.round(i*(width-8)/count);
    const pink=[5,7,10,15,17].includes(city);
    for(let k=0;k<3;k++) {
      const u=x+(k-1)*4;
      for(let v=0;v<5+(i*k+city+2*k)%6;v++) {
        const a=u+Math.round(Math.cos(v*.8+k)*2),d=36+v*3;
        b('#213745',a-2,d,5,5);b('#267767',a-1,d,4,3);
        b('#94ba64',a+1,d,2,2);if (pink&&(i+v+k)%4===2)b('#ff7e95',a-2,d+1,3,2);
      }
    }
  }
}
