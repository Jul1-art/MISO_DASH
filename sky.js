import { brushes } from './pixel.js';
import { glint, glow, layer, randomFrom, rect, scroll, wrap } from './art.js';

const palettes = {
  dawn: ['#34336c','#6867ac','#b18bca','#efadc3','#ffd3a9','#fff0c3'],
  day: ['#225da0','#3283bb','#59add0','#8ed4dc','#c3e9dc','#f5edbf'],
  sunset: ['#27245c','#544491','#a25fb4','#f47eaa','#ffa16e','#ffdc85'],
  twilight: ['#141735','#29244f','#4f3977','#845487','#bb7196','#e6a397'],
  night: ['#080e24','#101b3d','#202958','#344671','#47668a','#678da1']
};

const cloudPalettes = {
  dawn: ['#7774aa','#a38ab9','#d1a8ce','#f7cada','#fff0cb'],
  day: ['#6e9fbf','#a2c7d6','#cde3e3','#edf3e0','#fff6cf'],
  sunset: ['#a65da0','#d36aa5','#f584a6','#ffa994','#ffe2a4'],
  twilight: ['#343558','#514367','#75557e','#a57897','#d5a2b2'],
  night: ['#172847','#25395a','#354c70','#506988','#7892aa']
};

function disc(context, center, middle, radius, style) {
  const night = style === 'moon';
  const warm = style === 'sunset';
  const tone = night ? '#95dcff' : warm ? '#ff9957' : '#ffef94';
  glow(context, center, middle, radius * 3.9, tone + '81');
  glow(context, center, middle, radius * 1.6, tone + 'dc');
  const cuts = new Set([.26, .4, .53, .56, .7, .73, .86, .89, .92].map(value => Math.round(value * radius)));
  for (let offset = -radius; offset <= radius; offset++) {
    const side = Math.round(Math.sqrt(radius * radius - offset * offset));
    if (!night && cuts.has(offset)) continue;
    const tint = night ? (offset < 0 ? '#e6fff7' : '#cbfbff') : warm ?
      (offset < 0 ? '#fff2bc' : offset < radius * .4 ? '#ffd58a' : '#ff9a65') :
      (offset < 0 ? '#fffedb' : offset < radius * .4 ? '#fff5a9' : '#ffe384');
    rect(context, tint, center - side, middle + offset, 2 * side + 1, 1);
  }
  if (night) {
    for (const [across, down, size] of [[-.45,.13,4],[-.32,.25,2],[-.5,-.45,2],[.42,-.4,3],[.3,.58,2]]) {
      rect(context, '#9ce5ff91', center + radius * across, middle + radius * down, size, size - 1);
    }
  }
}

// Independent dusk ramps: lacquer red in Beijing, salt haze in Sydney,
// terracotta in Rome, a smoky Thames and pale winter light over Moscow.
const dusk = [
  ['#403881','#8961b5','#ee829f','#ffa36f','#ffdd97'],
  ['#464f9a','#817ac6','#da97b3','#ffc09e','#ffd69a'],
  ['#662f58','#b54854','#ff8057','#ffb057','#ffde8a'],
  ['#323687','#7055c4','#d97dd5','#ff9984','#ffc190'],
  ['#162e70','#384abd','#846acd','#ec77b0','#ffa789'],
  ['#09457c','#158b9f','#52cdc2','#ffcb8a','#ff9a66'],
  ['#214c9c','#257fc7','#68c8e7','#b7f2ee','#ffdc9b'],
  ['#753980','#bf5d95','#ff9392','#ffbd8e','#ffe5ac'],
  ['#3d508a','#9376a0','#eba279','#ffcc7b','#f9dfaa'],
  ['#673559','#b5484b','#fa7334','#ffad43','#ffdf82'],
  ['#533564','#9a4e72','#e87b66','#ffad62','#ffdf91'],
  ['#493179','#8860ae','#e490b4','#ffc099','#ffda94'],
  ['#263761','#546989','#8299ab','#b4b9be','#ffd7a5'],
  ['#1d356e','#3752ae','#9361ac','#fb8d7f','#ffc45c'],
  ['#364d84','#697fab','#e79397','#ffb17b','#ffce83'],
  ['#582374','#a6499a','#ef7ba4','#ffaa6e','#ffe295'],
  ['#2250a3','#258cd0','#7fd9dc','#ffcca2','#fc9373'],
  ['#134577','#248d9c','#5cb7ac','#ffbb68','#ffdb81'],
  ['#354367','#70597b','#c58176','#ffa672','#ffda93'],
  ['#253675','#546fc2','#a197d5','#e7b8e5','#ffebe2']
];
function sky(width, height, stage, city) {
  const context = layer(width, height);
  const gradient = context.createLinearGradient(0, 0, 0, height * .7);
  const colors=stage==='sunset'?dusk[city]:palettes[stage];
  colors.forEach((color,index)=>gradient.addColorStop(index/(colors.length-1),color));
  rect(context, gradient, 0, 0, width, height);
  return context.canvas;
}

function starfield(width, height, seed) {
  const context = layer(width, height);
  const random = randomFrom((seed + 104) >>> 0);
  for (let index = 0; index < width * height / 640; index++) {
    const column = Math.floor(random() * width);
    const row = Math.floor(random() * height * .58);
    rect(context, ['#ffe7d3a1','#bbeeff77','#ffffffde'][index % 3], column, row, 1, 1);
  }
  return context.canvas;
}

function celestialBody(width, height, style) {
  const night = style === 'moon';
  const radius = Math.max(4, Math.round(Math.min(width * .105, height * .14) * (night ? .48 : 1)));
  const center = radius * 4;
  const context = layer(center * 2, center * 2);
  disc(context, center, center, radius, style);
  return (scene, phase, opacity) => {
    if (opacity <= 0) return;
    const angle = (phase + (night ? .5 : 0)) * Math.PI * 2;
    const column = width * (.5 - Math.cos(angle) * .38);
    const row = height * (.64 - Math.sin(angle) * .44);
    scene.globalAlpha = opacity;
    scene.drawImage(context.canvas, Math.round(column) - center, Math.round(row) - center);
    scene.globalAlpha = 1;
  };
}

function clouds(width, height, stage, seed) {
  const context = layer(width, height);
  const random = randomFrom((seed + 321) >>> 0);
  const layout = randomFrom((seed + 1997) >>> 0);
  // A cloud can cross either edge of the scrolling texture. Paint each
  // wrapped scanline before the next cloud so overlap stays consistent.
  function stripe(tint,x,y,w,h) {
    const u=wrap(Math.round(x),width);
    rect(context,tint,u,y,w,h);
    if (u+w>width) rect(context,tint,u-width,y,w,h);
  }
  function bank(left, base, size, elevation) {
    const colors = stage !== 'sunset' ? cloudPalettes[stage] : base < height * .32 ?
      ['#664fb0','#865fbc','#aa72cb','#d58ada','#ffadca'] : base < height * .46 ?
      ['#b767ba','#d46bb4','#f580af','#ff9f9e','#ffdaa6'] :
      ['#ed7594','#ff8891','#ff9a83','#ffb278','#ffe293'];
    const lobes = [];
    for (let index = 0; index < 16; index++) {
      const center = random() * size;
      const radius = size * (.04 + random() * .15);
      const rise = (.5 + random() * .5) * Math.sin(Math.PI * center / size) * elevation;
      lobes.push({center, radius, rise});
    }
    for (let step = 0; step < size; step += 2) {
      let peak = 1;
      for (const puff of lobes) {
        const dist = Math.abs(step - puff.center) / puff.radius;
        if (dist < 1) peak = Math.max(peak, puff.rise * (.3 + .7 * Math.sqrt(1 - dist * dist)));
      }
      const rise = Math.round(peak + random());
      const column = step + left;
      const bottom = Math.floor(Math.sin(Math.PI * step / size) * 3);
      stripe(colors[0], column, base - rise, 2, rise + bottom);
      stripe(colors[1], column, base - rise, 2, Math.max(1, rise * .26));
      stripe(colors[2], column, base - rise, 2, 1);
      if (rise >= 4 && left + step < width * .76) stripe(colors[3], column, base - rise, 1, 1);
      const trim = Math.round((.28 + .19 * Math.sin(step * .24)) * rise);
      stripe(colors[2], column, base - trim, 2, trim + bottom);
      stripe(colors[3], column, base + bottom - 2, 2, 2);
      stripe(colors[4], column, base + bottom, 2, 1);
    }
    for (let index = 0; index < size / 6; index++) {
      const column = left + random() * size * 1.1 - size * .12;
      const row = base - random() * 5 + 2;
      stripe(colors[index % 2 + 3], column, row, 2 + random() * size * .19, 1);
    }
    stripe(colors[4], left + size * .23, base + 5, size * .33, 1);
  }
  for (const [across, down, size, rise] of [[-.07,.275,.30,.095],[.72,.21,.22,.063],[.95,.255,.18,.045],
    [.16,.39,.19,.041],[.61,.364,.2,.04],[.85,.426,.26,.095],[-.02,.438,.18,.102],
    [.16,.52,.22,.065],[.375,.57,.25,.044],[.62,.534,.12,.018],[.835,.575,.19,.04]]) {
    const span = size * (.8 + layout() * .45);
    const elevation = rise * (.8 + layout() * .4);
    bank(Math.round(width * (across + (layout() - .5) * .16)), Math.round(height * (down + (layout() - .5) * .07)),
      Math.min(165, width * span), Math.min(42, width * span * .24, height * elevation));
  }
  return context.canvas;
}

// Air-mail service. Paint the balloon once; its gondola lights switch on,
// the propeller turns and two loose swallowtails respond to the wind.
function airship(width, height, seed) {
  const skin = layer(64, 31);
  const { box, oval, poly, line } = brushes(skin);
  const plum = '#6f4071', coral = '#c75175', cream = '#fff0c6';
  const random = randomFrom((seed + 819) >>> 0);
  const origin = width * ((width<height?.274:.268) + .052 * random());
  const altitude = height * ((width<height?.18:.12) + random() * .027);
  const phase = random() * 6;
  const span = width + 200;
  const speed = span / 27;
  // Twin fins, spars and cabin, with the bow pointing left.
  poly(plum, 39,11,50,0,57,0,53,11,53,16,57,26,50,26,39,15);
  poly(coral, 44,10,51,1,56,1,52,11,52,16,56,25,51,25,44,16);
  line(cream,50,3,54,3); line(cream,50,23,54,23);
  line(plum,12,19,18,27); line(plum,42,17,30,27);
  box(plum,16,23,16,5); box(plum,18,27,12,2);
  box('#c44d69',17,26,14); box('#54a0ab',18,24,12,2);
  oval(plum,25,13,24,11); oval('#ac4876',25,12,23,10);
  oval('#ee7464',24,11,22,9); oval('#ffb16a',24,9,20,6);
  oval('#ffdb92',24,7,16,4); oval(cream,20,5,7,1);
  // Small scallops on the cloth and a mint postal sash.
  for (const x of [12,37]) {
    for (let dy=-8;dy<=8;dy++) {
      const u = x + Math.sign(x - 25) * (1 - dy * dy / 30);
      box('#b738704f',u,13+dy,1,1);
      box('#fff1b861',u+1,13+dy,1,1);
    }
  }
  box(coral,2,13,45,4); box('#ffcea0',2,12,44); box('#ffbc92',4,17,40);
  oval('#a34969',24,13,8); oval(cream,24,13,7); oval('#368b98',24,13,6);
  box(cream,21,14,7,2); box(cream,22,13,5,4);
  box(cream,20,11,1,2); box(cream,22,9,2,3); box(cream,25,9,2,3); box(cream,28,11,1,2);
  box(plum,46,12,7,3); box('#ffbd92',47,12,5,1); box(plum,53,13,3,1);
  return (ctx, distance, time, night) => {
    const x = Math.round(wrap(origin + 130 - distance * .047 - time * speed, span)) - 130;
    if (x > width || x < -89) return;
    const y = Math.round(altitude + Math.sin(phase + time * 1.25) * 3);
    ctx.globalAlpha = .88 - .39 * night;
    ctx.drawImage(skin.canvas,x,y);
    const prop = Math.round(Math.sin(time * 15) * 5);
    rect(ctx,plum,x+55,y+13-Math.abs(prop),1,Math.abs(prop)*2+1);
    for (let i=0;i<24;i++) {
      const offset = Math.round(Math.sin(phase + time*4 - i*.35) * i * .085);
      rect(ctx,i%6===4 ? '#ffeec7' : coral,x+56+i,y+1+offset,1,3);
      if (i<14) rect(ctx,'#ffb666',x+56+i,y+4+offset,1,1);
    }
    ctx.globalAlpha = .3 + night * .7;
    for (let i=0;i<3;i++) rect(ctx,cream,x+18+i*5,y+24,3,2);
    glow(ctx,x+24,y+25,9,'#ffb66165');
    ctx.globalAlpha = .62+.32*Math.sin(time*3);
    rect(ctx,'#fffccb',x+2,y+14,2,1);
    ctx.globalAlpha = 1;
  };
}

// Four kinds of movement at cloud height. Keep each silhouette well above
// the runner, with light touches of motion instead of full-screen effects.
function skyTraffic(w,h,seed,city) {
  const type=[0,3,3,1,0,1,3,3,1,2,2,2,1,1,0,2,1,3,0,1][city];
  if(!type)return airship(w,h,seed);
  const sprite=layer(48,35);
  const {box:b,oval:o,poly:p,line:l}=brushes(sprite);
  const ink='#573e71',red='#dc5a60',gold='#ffbf61',cream='#fff5cb',blue='#308097';
  if(type===1) { // Passenger plane with separate vapour trail
    p(ink,1,13,10,10,34,10,40,3,44,3,41,14,32,16,7,16);
    b(cream,6,11,32,3);b(red,4,14,32);b(blue,8,11,4,2);
    p(ink,15,12,26,2,29,2,23,13);p(cream,15,14,29,24,33,24,23,14);
    for(let x=24;x<35;x+=3)b(ink,x,12);
    b(red,40,3,4,3);b(blue,27,21,4,2);
  } else if(type===2) { // Copper and saffron striped gas envelope
    l(ink,8,20,12,31);l(ink,21,20,17,31);
    for(const [radius,c] of [[13,ink],[12,red],[9,cream],[6,gold],[3,red]]) {
      o(c,15,13,radius,12);p(c,15-radius,15,15+radius,15,17,27,13,27);
    }
    b(ink,12,26,7,2);b(ink,12,31,7,4);b(gold,13,31,5,2);b(cream,10,5,5);
  } else { // Split-colour paper kite and a tail of tiny bows
    p(ink,2,9,15,1,24,13,10,28);p(red,4,9,15,3,22,13,10,26);
    p(gold,4,9,13,11,10,26);p(cream,15,3,13,11,22,13);l(ink,10,26,15,2);
    l(ink,3,9,23,13);
  }
  // Start in a free pocket of sky, clear of domes and tall buildings.
  const start=[0,.34,.39,.38,0,.35,.72,.35,.34,.32,.36,.41,.45,.44,0,.44,.44,.34,0,.26][city];
  const span=w+135;
  return (ctx,distance,time,night)=>{
    const x=Math.round(wrap(w*(w<h?.36:start)+63-distance*.042-time*span/(type===1?16:27),span))-63;
    const y=Math.round(h*(w<h?.229:.138)+Math.sin(time*(type===3?1.65:.6))*(type===3?9:4));
    ctx.globalAlpha=.81-.35*night;
    ctx.drawImage(sprite.canvas,x,y);
    if(type===1) {
      for(let j=0;j<13;j++) {
        ctx.globalAlpha=.6*(1-j/13);
        rect(ctx,cream,x+43+j*6,y+13,6,1+j*.17);
      }
      ctx.globalAlpha=.7+.3*Math.sin(time*4);
      rect(ctx,cream,x+4,y+13,2,1);
    } else if(type===2) {
      ctx.globalAlpha=.52+.4*Math.sin(time*3);
      glow(ctx,x+15,y+25,9,'#ffd461');
    } else {
      for(let j=0;j<25;j++) {
        const offset=Math.sin(time*4-j*.38)*j*.24;
        rect(ctx,ink,x+10+j,y+27+j*.68+offset,1,2);
        if(j%6===4)rect(ctx,j%4?gold:red,x+8+j,y+27+j*.68+offset,5,2);
      }
    }
    ctx.globalAlpha=1;
  };
}

export function postcardSky(ctx,city,seed){
  const {width,height}=ctx.canvas;
  ctx.drawImage(sky(width,Math.round(height*1.22),'sunset',city),0,0);
  const x=[.78,.78,.78,.19,.23,.23,.82,.76,.84,.8,.77,.29,.76,.29,.63,.71,.73,.25,.8,.78][city];
  disc(ctx,Math.round(width*x),79,30,'sunset');
  ctx.globalAlpha=.66;
  ctx.drawImage(clouds(width,height,'sunset',seed),0,0);
  ctx.globalAlpha=1;
}

export function atmosphere(width, height, seed = 0, city = 0, climate) {
  const skies = Object.fromEntries(Object.keys(palettes).map(stage => [stage, sky(width, height, stage, city)]));
  const vapor = Object.fromEntries(Object.keys(palettes).map(stage => [stage, clouds(width, height, stage, seed)]));
  const stars = starfield(width, height, seed);
  const sun = celestialBody(width, height, 'sun');
  const sunset = celestialBody(width, height, 'sunset');
  const moon = celestialBody(width, height, 'moon');
  const courier = skyTraffic(width,height,seed,city);
  const random = randomFrom((seed + 616) >>> 0);
  const flock = {across: .15 + random() * .7, down: .38 + random() * .1, phase: random() * Math.PI * 2};
  const cloudSpeed = 1.2 + random() * 1.2;
  const meteorPhase = random() * 13;
  const sparks = Array.from({length: Math.floor(width / 17)}, () => ({
    column: Math.floor(width * random()), row: Math.floor(height * random() * .4), phase: random() * 7
  }));
  return (context, distance, time, light) => {
    const {phase, night, warmth, from, to, blend} = light;
    context.drawImage(skies[from], 0, 0);
    if (from !== to && blend > 0) {
      context.globalAlpha = blend;
      context.drawImage(skies[to], 0, 0);
      context.globalAlpha = 1;
    }
    const starlight = night * night;
    if (starlight > 0) {
      context.globalAlpha = starlight;
      context.drawImage(stars, 0, 0);
      context.globalAlpha = 1;
    }
    sun(context, phase, 1 - night);
    sunset(context, phase, warmth * (1 - night));
    moon(context, phase, night);
    context.globalAlpha = starlight;
    for (const spark of sparks) {
      const bright = Math.sin(time * 2.4 + spark.phase);
      if (bright > -.3) glint(context, spark.column, spark.row, bright > .91 ? 2 : 1, bright > .5 ? '#fffad8' : '#ffdee894');
    }
    const streak = wrap(time + meteorPhase, 13);
    if (starlight > .1 && streak < 1.25) {
      const column = width * .8 - streak * 97;
      const row = height * .056 + streak * 31;
      context.globalAlpha = starlight * Math.sin(streak / 1.25 * Math.PI);
      for (let part = 0; part < 36; part++) rect(context, part < 9 ? '#fff6cf' : '#ffd7ef70', column + part, row - part * .32, 1, 1);
      glint(context, Math.round(column), Math.round(row), 1, 'white');
    }
    context.globalAlpha = 1;
    const drift = distance * .022 + time * cloudSpeed;
    const cloudBlend = from === to ? 0 : blend;
    scroll(context, vapor[from], drift);
    if (cloudBlend > 0) {
      context.globalAlpha = cloudBlend;
      scroll(context, vapor[to], drift);
    }
    context.globalAlpha=1;
    if(city && climate) {
      context.globalAlpha=.16*(1-night);
      rect(context,climate[0],0,0,width,height);
      context.globalAlpha=night*.22;
      rect(context,climate[2],0,0,width,height);
      context.globalAlpha=1;
    }
    courier(context, distance, time, night);
    context.globalAlpha = 1 - night * .94;
    for (let index = 0; index < 3; index++) {
      const left = wrap(width * (flock.across + index * .039) - time * 5 - distance * .035, width + 20) - 5;
      const top = height * (flock.down + [0,-.031,-.015][index]) + Math.sin(time * 1.4 + index + flock.phase) * 2;
      const wing = Math.round(Math.sin(time * 6 + index + flock.phase));
      rect(context, '#623565', left, top, 3, 1);
      rect(context, '#623565', left - 1, top + wing, 1, 1);
      rect(context, '#623565', left + 3, top + wing, 1, 1);
    }
    context.globalAlpha = 1;
  };
}
