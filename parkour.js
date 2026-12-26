import { flightHeight } from './runner.js';
import { rect, glint } from './art.js';

const ivory = '#fff5d5', mint = '#81ffdd', amber = '#ffb454';

// A few pixel clusters suggest kicked-up dust. The two steps are anchored
// to distance travelled so that a slow device never spawns extra particles.
function cloud(ctx, x, y, size, tint) {
  const r = Math.round(size);
  if (r < 1) return;
  rect(ctx, '#be745c8a', x-r-1, y, 2*r+2, 2);
  rect(ctx, tint, x-r, y-r+1, 2*r+1, r);
  rect(ctx, ivory, x, y-r, r, 1);
}

function footfalls(ctx, x, y, game) {
  if (game.stairs) return;
  const cycle = game.position * .09 / Math.PI;
  for (let i=0; i<2; i++) {
    const age = (cycle + .43*i) % 1;
    ctx.globalAlpha = (game.house ? .45 : .77) * (1-age*age);
    cloud(ctx, x - 14 - age*30, y - 1 - age*(i ? 6 : 3), (2.5-i)*(1-age), '#ffdab0');
  }
  ctx.globalAlpha = 1;
}

// The short dash leaves only two lines; the long turbo has a distinct
// comet wake with a luminous core and closely orbiting cinders.
function slipstream(ctx, x, y, game) {
  const age = game.time - game.lastDash;
  const strength = Math.max(0, Math.min(1, age*18, (game.dashUntil - game.time)*9));
  for (const side of [-1,1]) {
    const length = 58*strength;
    for (let i=0; i<length; i+=3) {
      const k = i / length;
      const row = y-17 + side*(3+k*6) + Math.sin(game.time*13-i*.09+side)*k*4;
      ctx.globalAlpha = .85*(1-k*k);
      rect(ctx, side>0 ? mint : '#34cfce', x-20-i, row, 4, 3);
      if (k < .7) rect(ctx, ivory, x-20-i, row+1, 4, 1);
    }
  }
  ctx.globalAlpha = 1;
}

// A broken oval traces the pressure front. As it slides down the body,
// the near and far tips peel off into streamers behind the paws.
function halo(ctx, x, y, age, strength) {
  const r = 17 + Math.sin(age*Math.PI)*7;
  ctx.globalAlpha = strength * Math.sin(age*Math.PI)*.84;
  for (let i=0; i<54; i++) {
    const a = i*Math.PI/27;
    if ((i+Math.floor(age*18))%18 < 3) continue;
    const x1=Math.round(x+Math.cos(a)*r*.45);
    const y1=Math.round(y+Math.sin(a)*r);
    rect(ctx,i>27?mint:'#ffe797',x1,y1,2,2);
    if (i%6<3) rect(ctx,ivory,x1,y1,2,1);
  }
}

function comet(ctx,x,y,game) {
  const {target,time,position,height}=game;
  const remain=target.end-position, run=target.length-remain;
  const intensity = Math.max(0,Math.min(1,run/38,remain/50));
  const elapsed = time-target.startTime;
  const speed = Math.max(1,game.effectiveSpeed);
  // Draw effects in the altitude occupied by the runner a few milliseconds
  // ago. This makes the wake bend through lift-off instead of sliding up
  // with the body like a decal. Never sample before the first boost step.
  const trailY = d => y-14+height-flightHeight(target,position-d,time-d/speed);
  const length=Math.min(142,x+4,run);
  const core=['#178f9e','#40f6d3','#f2fff8'];
  for(let i=9;i<length;i+=2) {
    const life = 1-i/Math.max(86,length);
    const band = life*(1.5+Math.sin(i*.18-time*13)*.14);
    const v = trailY(i) + Math.sin(i*.11-time*8)*2;
    const u = x-i;
    ctx.globalAlpha = intensity * life * .9;
    for (let j=0;j<3;j++) {
      const r=Math.round((7-j*2.8)*band);
      rect(ctx,core[j],u,v-r,2,2*r+2);
    }
    for (const s of [1,-1]) {
      const curl=Math.sin(i*.086 - time*11 + s)*3;
      const radius=8 + band*5 + curl;
      rect(ctx,s>0?'#ffac52':mint,u,v+s*radius,2,3);
      if(i<length*.8)rect(ctx,ivory,u,v+s*radius,2,1);
    }
  }
  // Start the first ring at the front of the launch, then let the
  // remaining pulses overtake the scarf at a gentler pace.
  const pulse=(elapsed*1.34)%1;
  halo(ctx,x+24-pulse*76,y-15+Math.sin(time*5)*1.5,pulse,intensity);
  for(let i=0;i<14;i++) {
    const t=(elapsed*2+i*.618)%1;
    const pos=12+t*97;
    if(pos>Math.min(x+10,run))continue;
    const v=Math.round(trailY(pos)+(i%2?1:-1)*(13+(i%4)*3+Math.sin(t*5+i)*6));
    const u=Math.round(x-pos);
    ctx.globalAlpha=intensity*Math.sin(t*Math.PI);
    if(i%3===0)glint(ctx,u,v,t<.6?2:1,i%2?mint:ivory);
    else rect(ctx,i%2?ivory:amber,u,v,3+(1-t)*6,1);
  }
  // Thin local streaks stream past the nose, never across the full screen.
  for(let n=0;n<8;n++) {
    const t=(elapsed*1.7+n*.137)%1;
    const u=Math.round(x+94-161*t);
    const v=y-15+(n%2?1:-1)*(22+n*4);
    ctx.globalAlpha=intensity*Math.sin(t*Math.PI)*.65;
    rect(ctx,n%2?ivory:mint,u,v,8+n,1);
    rect(ctx,ivory,u+12+n,v,2,1);
  }
  ctx.globalAlpha=1;
}

// Jump and landing share world-space takeoff points. The second jump leaves
// a ring and two flecks of mint suspended briefly under the somersault.
function impulse(ctx, x, y, age, double, landing) {
  if (!(age >= 0 && age < 1)) return;
  const radius = Math.round((landing ? 13 : 5) + (1-(1-age)**2)*(double ? 19 : 13));
  const tint = double ? mint : ivory;
  ctx.globalAlpha = 1-age*age;
  if (double) {
    for (let i=0; i<18; i++) {
      const a = i*Math.PI/9;
      rect(ctx, i%2 ? '#e9fffb' : mint, x-2 + Math.cos(a)*radius, y+Math.sin(a)*4, 4, 1);
    }
  }
  for (const side of [-1,1]) {
    const edge = x + side*radius;
    const top = y - 1 - age*(double ? 12 : 6);
    cloud(ctx, edge, top, (1-age)*4, tint);
    if (double) glint(ctx, Math.round(edge), Math.round(top)-6, 1, ivory);
    else rect(ctx, tint, edge-4, y-1, 9, 1);
  }
  ctx.globalAlpha = 1;
}

export function parkourAura(ctx, x, y, game) {
  ctx.save();
  if (game.boost) comet(ctx,x,y,game);
  else if (game.dashing) slipstream(ctx,x,y,game);
  else if (game.grounded && !game.duel && !game.sliding) footfalls(ctx,x,y,game);

  if (game.sliding || game.diving) {
    for (let i=0; i<6; i++) {
      const age = (game.time*4.2+i*.37)%1;
      const sign = i%2 ? -1 : 1;
      const tint = i%2 ? amber : ivory;
      ctx.globalAlpha = 1-age*age;
      if (game.diving) rect(ctx,tint,x-9+sign*(7+i),y-21-age*28,2,10-age*7);
      else rect(ctx,tint,x-20-age*38,y-1-Math.sin(age*Math.PI)*(2+i),8-age*6,2);
    }
    ctx.globalAlpha = 1;
  }

  const lift = game.takeoff;
  if (lift && lift.at > game.lastDash && !game.grounded && !game.boost && !game.diving) {
    impulse(ctx, x+lift.x-game.position, y+game.height-lift.y, (game.time-lift.at)/.31, lift.double, false);
  }
  if (game.grounded && game.lastLand > game.lastSlam) {
    impulse(ctx, x+game.lastLandPosition-game.position, y+game.height-game.lastLandHeight, (game.time-game.lastLand)/.23, false, true);
  }
  const t = (game.time - game.lastSlam) / .34;
  if (t >= 0 && t < 1) {
    ctx.globalAlpha = 1-t;
    for (const side of [-1,1]) {
      const edge = Math.round(x + game.lastSlamPosition - game.position + side*(18 + 54*(1-(1-t)**2)));
      const foot = Math.round(y + game.height - game.lastSlamHeight);
      rect(ctx,'#ffe29b',edge-7,foot-2,14,2);
      glint(ctx,edge,foot-6,2,amber);
      for (let j=0; j<3; j++) {
        const arc = Math.sin(t * Math.PI)*(8+j*6);
        rect(ctx,j === 1 ? amber : ivory,edge-j*5*side,foot-arc,3,3);
      }
    }
  }
  ctx.restore();
}
