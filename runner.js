import { Duel, duelKibble } from './duel.js';
import { randomFrom } from './art.js';
import { createHouse, floorStep } from './houses.js';

// Integrate the impulse rather than sampling its leading edge. Both moves
// cover the original distance, but the last few steps ease back to a run.
export const dashDuration = .24;
export const slideDuration = .65;
function surge(remaining, duration, extra, dt) {
  const u = Math.max(0, Math.min(1, 1 - remaining / duration));
  if (!dt) return 1 + extra * (1.5 - 1.5 * u * u);
  const end = Math.min(1, u + dt / duration);
  return 1 + extra * duration / dt * (end - u) * (1.5 - .5 * (end * end + end * u + u * u));
}

const gravity = 492;
const launch = 206;
export const charge = 16;
export const initialSpeed = 112;
export const maxSpeed = 184;
const turboSpeed = 1.82;
const lowestRoof = -19;
// A pass through a floor always advances by exactly one flight's run.
// Reserve enough roof beyond the last flight to line up the next jump.
const run = 58;
const roofApron = 82;
// Even a last-second entry guarantees a short flat stretch between the
// ramps, then a clear runway to line up the jump to the next building.
const entryReserve = 2 * run + 24 + roofApron;
export const dailyMeters = 300;
export const shotRange = 175;

function createDrone(position, height) {
  return {position, height, hits: 0, lastHit: -1};
}

let seedSequence = globalThis.crypto?.getRandomValues(new Uint32Array(1))[0]
  ?? Math.floor(Math.random() * 4294967296);

function nextMapSeed() {
  seedSequence = (seedSequence + 2654435769) >>> 0;
  return seedSequence;
}

// The trail samples the same curve a few pixels behind Miso.
export function flightHeight(target, position, time) {
  const {height, end, length, startHeight} = target;
  const remaining = end - position;
  const smooth = u => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
  const cruise = 80 + Math.sin(time * 5) * 2.5;
  const lift = startHeight + (cruise - startHeight) * smooth((length - remaining) / 88);
  return height + (lift - height) * smooth(remaining / 93);
}

export class Runner {
  constructor(event, day = null, seed = nextMapSeed(), upgrades = {}, stage = null) {
    this.event = event;
    this.day = day;
    this.stage = stage;
    this.goal = stage ? stage.meters * 10 : day ? dailyMeters * 10 : Infinity;
    this.cleared = 0;
    this.legEnd = this.goal / (stage?.bosses || 1);
    this.postcard = null;
    this.baseSpeed = initialSpeed + (stage?.pace || 0);
    this.splits = [];
    this.won = false;
    this.duel = null;
    this.seed = seed >>> 0;
    // Route and contents use separate streams. Picking up a postcard or
    // recoloring a building never consumes the next rooftop's random roll.
    this.random = randomFrom(Math.imul(this.seed, 0x9e3779b1));
    this.details = randomFrom(Math.imul(this.seed ^ 0x3912b, 0x85ebca6b));
    this.upgrades = upgrades;
    this.section = null;
    this.sectionRemaining = 0;
    this.time = 0;
    this.position = 0;
    this.furthest = 0;
    // Every start has room for an immediate three-floor dive and a safe
    // return, but the roof line, first gap and rewards change each run.
    this.height = Math.round(this.random() * 24) - 10;
    this.velocity = 0;
    this.speed = this.baseSpeed;
    this.grounded = true;
    this.jumps = 0;
    this.grace = 0;
    this.buffer = 0;
    this.target = null;
    this.picked = 0;
    this.dead = false;
    this.roofs = [{start: -46 - Math.floor(this.random() * 138),
      end: 540 + Math.floor(this.random() * 157), height: this.height, id: 0}];
    this.kibble = [];
    this.houses = [];
    this.clearHouse();
    this.houseCount = 0;
    this.drones = [];
    this.addHouse(this.roofs[0]);
    this.patrol(this.roofs[0]);
    this.destroyed = 0;
    this.shots = [];
    this.lastShot = -1;
    this.nextShot = 0;
    this.bestCombo = 0;
    this.resetParkour();
    this.extend();
  }

  get meters() { return Math.floor(this.furthest / 10); }
  get fuel() { return this.picked % charge; }
  get boost() { return this.target ? (this.target.end - this.position) / this.target.length : 0; }
  get dashing() { return !this.duel && this.time < this.dashUntil; }
  get sliding() { return !this.duel && this.grounded && this.time < this.slideUntil; }
  get diving() { return !this.duel && this.diveActive; }
  get dashReady() {
    if (this.house) return !this.leavingHouse && this.houseTarget !== this.house.floors;
    return !this.dead && !this.won && !this.duel && !this.boost && !this.diving &&
      !this.airDashUsed && this.time >= this.dashCooldownUntil;
  }
  get dashCharge() { return this.house ? Number(!this.leavingHouse) : Math.max(0, Math.min(1, 1 - (this.dashCooldownUntil - this.time) / 1.4)); }
  get comboMultiplier() { return Math.min(4, 1 + Math.floor(this.combo / 2)); }
  get onStairs() { return !!this.stairs || this.houseTarget !== this.houseLevel; }
  get entryHouse() {
    if (this.house || !this.grounded || this.boost || this.duel || this.dead || this.won) return null;
    return this.houses.find(h => this.position >= h.start + 6 && this.position <= h.entryEnd) || null;
  }
  // Account for the active flight, any queued descent and the whole climb back.
  get canDescend() {
    if (!this.house || this.leavingHouse || !this.houseTarget) return false;
    const level = this.stairs?.to ?? this.houseLevel;
    const target = this.houseTarget - 1;
    const flights = Math.abs(target - level) + this.house.floors - target;
    return (this.stairs?.end ?? this.position) + flights * run + 16 <= this.house.end - roofApron;
  }
  get pace() { return this.paceDuring(0); }
  paceDuring(delta) {
    if (this.boost) return turboSpeed * (1 + (this.upgrades.turbo || 0) * .055);
    if (this.dashing) return surge(this.dashUntil - this.time, dashDuration, .9, delta);
    if (this.sliding) return surge(this.slideUntil - this.time, slideDuration, .2, delta);
    return this.time < this.flowUntil ? 1.18 : 1;
  }
  get effectiveSpeed() {
    if (this.duel || this.dead || this.won) return 0;
    return this.speed * this.pace;
  }

  resetParkour() {
    this.combo = this.lastCombo = 0;
    this.flowMultiplier = 1;
    this.lastLand = this.lastDash = this.lastSlam = -10;
    this.takeoff = null;
    this.lastSlamPosition = this.position;
    this.lastSlamHeight = this.height;
    this.dashUntil = this.slideUntil = this.flowUntil = this.magnetUntil = -10;
    this.dashCooldownUntil = this.time;
    this.airDashUsed = this.diveActive = false;
  }

  // Alternate distinct skyline rhythms instead of inserting one long
  // apartment at fixed intervals. The runner always telegraphs a wide gap.
  extend(landing = 0) {
    let last = this.roofs.at(-1);
    const difficulty = this.stage?.difficulty || 0;
    while (last.end < this.legEnd && (last.end < this.position + 730 || last.start < landing)) {
      if (!this.sectionRemaining) {
        const options = ['flow', 'climb', 'descent', 'precision', 'terrace'].filter(n => n !== this.section);
        this.section = options[Math.floor(this.random() * options.length)];
        this.sectionRemaining = 2 + Math.floor(this.random() * 3);
      }
      this.sectionRemaining--;
      const {section, speed} = this;
      const warmup = last.id < Math.ceil(2 - difficulty * 2);
      const wide = !warmup && this.random() < (section === 'precision' ? .38 : .16) + difficulty * .21;
      const rise = warmup ? this.random() * 23 - 11
        : section === 'climb' ? 8 + this.random() * 13
        : section === 'descent' ? -8 - this.random() * 16
        : section === 'terrace' ? (last.height > 0 ? -1 : 1) * (13 + this.random() * 8)
        : this.random() * 28 - 14;
      const height = Math.round(Math.max(lowestRoof, Math.min(24, last.height + (wide ? Math.min(10, rise) : rise))));
      // Measure the gap in seconds at the slowest possible speed. On an
      // uphill jump the falling arc meets the roof sooner. Keep ~0.2 s of
      // takeoff margin even if Miso never earns a speed or combo boost.
      const flight = (launch + Math.sqrt(launch ** 2 - 2 * gravity * (height - last.height))) / gravity;
      const seconds = warmup ? .31 + this.random() * .2 : wide ? .78 + this.random() * .2
        : section === 'flow' ? .28 + this.random() * .18 : .36 + this.random() * .26;
      const gap = Math.round(speed * (wide ? seconds : Math.min(seconds, flight - .2)));
      const start = last.end + gap;
      if (start > this.legEnd - 90) {
        last.end = this.legEnd + 730;
        break;
      }
      last.wide = wide;
      const count = wide ? 4 : 3;
      const arch = (wide ? 30 : 20) + this.details() * 8;
      for (let index = 0; index < count; index++) {
        const fraction = index / (count - 1);
        const position = last.end - 9 + (gap + 18) * fraction;
        const lift = (wide ? 35 : 29) + Math.sin(fraction * Math.PI) * arch;
        this.kibble.push({position, height:last.height + (height - last.height) * fraction + lift});
      }
      // Give short clusters a breathing space; longer residences have
      // room for two or three flights, collectibles and multiple drones.
      const size = this.random();
      const quick = !(last.short && this.roofs.at(-2)?.short) &&
        size < (section === 'precision' ? .72 : section === 'flow' ? .18 : .37);
      const frontage = Math.round(quick ? 204 + this.random() * 115
        : size > .71 ? 490 + this.random() * 157 : 353 + this.random() * 123);
      last = {start, end:start + frontage, height, id:last.id + 1, short:quick};
      this.roofs.push(last);
      this.addHouse(last);
      this.patrol(last);
      if (last.end >= this.legEnd) last.end = this.legEnd + 730;
    }
  }

  patrol(roof) {
    const begin = Math.max(this.position, roof.start);
    const end = Math.min(this.legEnd, roof.end) - 45;
    const first = begin + (roof.id === 0 ? 130 : 42);
    if (end <= first || this.details() < (roof.id === 0 ? .12 : .22)) return;
    const pair = end - first > 270 && this.details() < .44;
    const span = (end - first) / (pair ? 2 : 1);
    for (let i = 0; i < (pair ? 2 : 1); i++) {
      const position = first + Math.round(span * (i + .1 + this.details() * .8));
      const lane = [14, 16, 36, 55, 72][Math.floor(this.details() * 5)];
      const overlap = this.kibble.some(k => !k.house && Math.abs(k.position - position) < 22 &&
        Math.abs(k.height - roof.height - lane) < 17);
      this.drones.push(createDrone(position, roof.height + (overlap ? 74 : lane)));
    }
  }

  addHouse(roof) {
    const end = Math.min(roof.end, this.legEnd);
    const begin = Math.max(0, roof.start);
    const width = end - roof.start;
    if (width < entryReserve + 24) return;
    // Fit every accessible floor and the entire return climb before the
    // last landing. A single-story shortcut is possible on a small roof.
    const capacity = Math.min(3, Math.floor((width - roofApron - 30) / (2 * run)));
    const floors = this.houseCount === 0 ? 3 : capacity === 3 && this.details() < .25 ? 2 : capacity;
    const style = Math.floor(this.details() * 4);
    const house = createHouse(roof.start, end, roof.height, floors, style, this.seed);
    this.houseCount++;
    house.entryEnd = end - entryReserve;
    this.houses.push(house);
    // Keep the postcard's floor tied to its city. Its exact spot varies,
    // but the ramp can always finish before the automatic climb starts.
    if (this.stage && this.houseCount === 1) {
      const depth = 1 + this.stage.index % 3;
      const limit = Math.min(begin + 356, end - roofApron - depth * run - 24);
      const position = begin + 228 + Math.round((limit - begin - 228) * this.details());
      if (!this.stage.stamped) this.postcard = {house, position, height:roof.height - depth * floorStep + 16};
    }
    const spacing = 76 + Math.floor(this.details() * 39);
    for (let x = begin + run + 12; x < end - roofApron; x += spacing) {
      for (let depth = 1; depth <= floors; depth++) {
        const position = x + Math.floor(this.details() * 31);
        const height = roof.height - depth * floorStep + 20;
        if (position < begin + depth * run - 12 || position > end - roofApron - depth * run) continue;
        if (this.postcard?.house === house && Math.abs(height - this.postcard.height) < 22 &&
          Math.abs(position - this.postcard.position) < 25) continue;
        this.kibble.push({position, height, house, level:floors - depth});
      }
    }
    // Alternate low treats with small arches; leave the takeoff zone clear.
    const stride = 145 + Math.round(this.details() * 57);
    for (let x = begin + 84 + Math.round(this.details() * 65); x < end - 80; x += stride) {
      const arch = this.details() < .24;
      if (arch) this.kibble.push({position:x - 34, height:roof.height + 26});
      this.kibble.push({position:x, height:roof.height + (arch ? 49 : 15)});
      if (arch) this.kibble.push({position:x + 34, height:roof.height + 26});
    }
  }

  jump() {
    if (this.house) return this.changeFloor(1);
    if (this.dead || this.won || this.boost || this.duel?.victory) return;
    if (this.jumps === 2) {
      this.buffer = this.duel ? .1 : .14;
      return;
    }
    this.slideUntil = this.dashUntil = this.time;
    this.diveActive = false;
    this.jumps++;
    this.takeoff = {x:this.position, y:this.height, at:this.time, double:this.jumps === 2};
    this.grace = 0;
    this.grounded = false;
    this.velocity = this.jumps === 1 ? launch : launch * .91;
    if (this.jumps === 2) this.nextShot = this.time + .36;
    this.event(this.jumps === 1 ? 'jump' : 'double');
  }

  dash() {
    if (!this.dashReady) return false;
    if (this.house) {
      this.leavingHouse = true;
      this.houseTarget = this.house.floors;
      return true;
    }
    this.lastDash = this.time;
    this.dashUntil = this.time + dashDuration;
    this.dashCooldownUntil = this.time + 1.4;
    this.airDashUsed = !this.grounded;
    this.slideUntil = this.time;
    this.velocity = 0;
    this.event('dash');
    return true;
  }

  descend() {
    if (this.house) return this.changeFloor(-1);
    const entry = this.entryHouse;
    if (entry) return this.enterHouse(entry);
    if (this.dead || this.won || this.duel || this.boost || this.diving || this.sliding) return false;
    this.dashUntil = this.time;
    if (this.grounded) {
      this.slideUntil = this.time + slideDuration;
      this.event('slide');
    } else {
      this.diveActive = this.airDashUsed = true;
      this.jumps = Math.max(1, this.jumps);
      this.grace = 0;
      this.velocity = Math.min(this.velocity, -280);
      this.event('dive');
    }
    return true;
  }

  destroyDrones(predicate) {
    this.drones = this.drones.filter(drone => {
      if (!predicate(drone)) return true;
      this.destroyed++;
      this.event('destroy', drone);
      return false;
    });
  }

  updateShots(delta, speed) {
    while (this.drones.length && this.drones[0].position < this.position - 240) this.drones.shift();
    for (const shot of this.shots) shot.position += (speed + 320) * delta;
    if (this.time >= this.nextShot && this.height >= lowestRoof) {
      this.shots.push({position: this.position + 37, height: this.height + 10});
      this.lastShot = this.time;
      this.nextShot = this.time + .105;
      this.event('shot');
    }
    this.shots = this.shots.filter(shot => {
      if (shot.position > this.position + shotRange) return false;
      if (this.duel) {
        const health = this.duel.health;
        if (!this.duel.hit(shot.position - this.position, shot.height, this.event)) return true;
        if (this.duel.health < health) this.event('hit', shot);
        return false;
      }
      if (this.roofs.some(roof => shot.height <= roof.height && shot.position >= roof.start && shot.position <= roof.end)) return false;
      const index = this.drones.findIndex(drone => (shot.position - drone.position) ** 2 + (shot.height - drone.height) ** 2 <= 10 ** 2);
      if (index < 0) return true;
      const drone = this.drones[index];
      drone.lastHit = this.time;
      drone.hits++;
      if (drone.hits === 2) {
        this.drones.splice(index, 1);
        this.destroyed++;
        this.event('destroy', drone);
      } else this.event('hit', drone);
      return false;
    });
  }

  startDuel() {
    this.resetParkour();
    const tier = this.stage ? Math.min(6, 1 + Math.floor(this.stage.index / 6) + this.cleared)
      : Math.floor(this.picked / duelKibble);
    this.duel = new Duel(tier);
    this.target = null;
    this.dead = false;
    this.height = this.velocity = this.jumps = this.grace = this.buffer = 0;
    this.grounded = true;
    this.shots = [];
    this.lastShot = -1;
    this.nextShot = this.time;
    this.roofs = [{start: this.position - 320, end: this.position + 250, height: 0, id: 0}];
    this.kibble = [];
    this.houses = [];
    if (!this.stage) this.addHouse(this.roofs[0]);
    this.clearHouse();
    this.drones = [];
    this.event('duel');
  }

  resolveDuel() {
    const duel = this.duel;
    if (!duel?.victory || duel.resolved) return;
    duel.resolved = true;
    this.shots = [];
    duel.cheeses = [];
    duel.shockwaves = [];
    this.buffer = 0;
    this.event('victory', duel);
  }

  special() {
    if (this.dead || this.won || !this.duel?.special(this.event)) return false;
    this.shots = [];
    this.nextShot = this.time + .18;
    this.resolveDuel();
    return true;
  }

  fight(delta) {
    const duel = this.duel;
    this.time += delta;
    this.buffer = Math.max(0, this.buffer - delta);
    this.physics(delta);
    duel.step(delta, this.height, this.event);
    if (duel.intro) return;
    if (!duel.hearts) {
      this.dead = true;
      this.event('end');
    } else if (duel.victory) {
      if (duel.time - duel.lastHit >= 1.7) {
        this.duel = null;
        this.resetParkour();
        if (this.stage) {
          this.cleared++;
          if (this.cleared === this.stage.bosses) {
            this.won = true;
            this.event('end');
            return;
          }
          this.legEnd = this.goal * (this.cleared + 1) / this.stage.bosses;
          this.roofs = [{start:this.position - 65, end:this.position + 465, height:0, id:0}];
          this.addHouse(this.roofs[0]);
          this.event('leg');
        }
        this.extend();
      }
    } else {
      this.updateShots(delta, 0);
      this.resolveDuel();
    }
  }

  turbo() {
    this.dashUntil = this.slideUntil = this.time;
    this.diveActive = false;
    const landing = this.position + this.speed * turboSpeed * 2.35 + 75;
    this.extend(landing);
    const roof = this.roofs.find(tile => tile.start >= landing);
    const turboDuration = (this.upgrades.turbo || 0) * this.speed * .14;
    const end = roof ? Math.min(roof.end - 12, roof.start + 14 + turboDuration) : this.legEnd + 93;
    this.target = {end, length:end - this.position, height:roof?.height ?? this.roofs.at(-1).height,
      startHeight:this.height, startTime:this.time};
    this.grounded = false;
    this.velocity = 0;
    this.event('turbo');
  }

  // Shape takeoff and touchdown by distance, so upgrades change speed but
  // never make the flight snap from ankle height to the upper lane.
  fly() {
    this.height = flightHeight(this.target, this.position, this.time);
    if (this.position >= this.target.end) {
      this.target = null;
      this.land();
    }
  }

  land() {
    this.lastLand = this.time;
    this.lastLandPosition = this.position;
    this.lastLandHeight = this.height;
    const slam = this.diving;
    const combo = this.combo;
    const multiplier = this.comboMultiplier;
    this.lastCombo = combo;
    this.combo = 0;
    this.diveActive = this.airDashUsed = false;
    this.dashUntil = this.time;
    this.jumps = 0;
    this.velocity = 0;
    this.grace = 0;
    this.grounded = true;
    this.event('land');
    if (!this.duel && slam) {
      this.lastSlam = this.time;
      this.lastSlamPosition = this.position;
      this.lastSlamHeight = this.height;
      this.destroyDrones(drone => Math.abs(drone.position - this.position) < 75 &&
        drone.height >= this.height - 12 && drone.height < this.height + 45);
      this.event('slam', {position: this.position, height: this.height});
    }
    if (!this.duel && combo >= 3) {
      this.flowMultiplier = multiplier;
      this.flowUntil = this.time + .65 + multiplier * .1;
      this.magnetUntil = this.time + 1 + multiplier * .2;
      this.event('flow', {position: this.position, height: this.height, combo, multiplier});
    }
    if (this.buffer > 0) {
      this.buffer = 0;
      this.jump();
    }
  }

  physics(delta, wasDashing = false) {
    const floor = this.roofs.find(roof => this.position >= roof.start - 5 && this.position <= roof.end + 5);
    const floorHeight = floor?.height;
    if (this.grounded && !floor) {
      this.grounded = false;
      this.grace = this.duel ? .09 : .12;
      this.slideUntil = this.time;
    }
    if (this.grounded) return;
    if (this.grace > 0) {
      this.grace -= delta;
      if (this.grace <= 0) this.jumps = 1;
    }
    if (wasDashing) return;
    const previous = this.height;
    this.height += this.velocity * delta - gravity * delta * delta / 2;
    this.velocity -= gravity * delta;
    if (floor && this.velocity <= 0 && previous >= floorHeight && this.height <= floorHeight) {
      this.height = floorHeight;
      this.land();
    }
    if (this.height < -85) {
      this.dead = true;
      this.event('end');
    }
  }

  clearHouse() {
    this.house = this.stairs = this.houseReward = null;
    this.houseLevel = this.houseTarget = 0;
    this.leavingHouse = false;
  }

  enterHouse(house) {
    this.house = house;
    if (house.open === 0) house.ramps.length = 0;
    this.houseLevel = house.floors;
    this.houseTarget = house.floors - 1;
    this.shots.length = 0;
    this.buffer = this.velocity = this.jumps = 0;
    this.event('house-enter', house);
    this.startFlight();
    return true;
  }

  startFlight() {
    const from = this.houseLevel;
    const to = from + Math.sign(this.houseTarget - from);
    this.stairs = {start:this.position, end:this.position + run, from, to};
    this.house.ramps.push(this.stairs);
  }

  changeFloor(direction) {
    if (this.leavingHouse || (direction < 0 && !this.canDescend)) return false;
    const next = this.houseTarget + direction;
    if (next < 0 || next > this.house.floors) return false;
    this.houseTarget = next;
    if (!this.stairs) this.startFlight();
    return true;
  }

  // Keep horizontal momentum. The cubic ramp meets both floors at zero
  // slope so consecutive changes of level don't jerk the runner or camera.
  runInside() {
    const h = this.house;
    if (this.stairs) {
      const {from,to,start,end} = this.stairs;
      const t = Math.min(1,(this.position-start)/(end-start));
      const progress = t * t * (3 - 2 * t);
      this.height = h.height - (h.floors - from - (to-from)*progress)*floorStep;
      if (t < 1) return;
      this.stairs = null;
      this.houseLevel = to;
      if (to === h.floors) {
        // An opposite input during the last climb can queue another dive.
        // Keep the cutaway open and defer the reward until the true exit.
        if (this.houseTarget < to) return this.startFlight();
        const reward = this.houseReward;
        this.clearHouse();
        this.event('house-exit', h);
        if (reward === 'duel') this.startDuel();
        else if (reward === 'turbo') this.turbo();
        return;
      }
      this.event('house-floor', h);
    }
    if (this.position + (h.floors - this.houseLevel)*run >= h.end - roofApron) {
      this.leavingHouse = true;
      this.houseTarget = h.floors;
    }
    if (this.houseLevel !== this.houseTarget) this.startFlight();
  }

  trackProgress(previous, delta) {
    this.furthest = Math.max(this.furthest, this.position);
    const checkpoint = (this.splits.length + 1) * 1000;
    if (this.day && !this.dead && checkpoint < this.goal && previous < checkpoint && this.position >= checkpoint) {
      const crossing = this.time - (this.position - checkpoint) * delta / (this.position - previous);
      this.splits.push(Math.round(crossing * 100));
      this.event('split');
    }
  }

  step(delta) {
    if (this.dead || this.won) return;
    if (this.duel) return this.fight(delta);
    const previousPosition = this.position;
    const virtualKibble = this.picked + (this.upgrades.speed || 0) * 5;
    const targetSpeed = Math.min(maxSpeed,
      this.baseSpeed * (maxSpeed / this.baseSpeed) ** (Math.min(virtualKibble, 60) / 60));
    this.speed = Math.min(targetSpeed, this.speed + 18 * delta);
    const wasDashing = this.dashing;
    const speed = this.speed * this.paceDuring(delta);
    delta = Math.min(delta, (this.legEnd - this.position) / speed);
    this.time += delta;
    this.position += speed * delta;
    this.buffer = Math.max(0, this.buffer - delta);
    if (this.house) this.runInside();
    else if (this.target) this.fly();
    else this.physics(delta, wasDashing);
    // Transition in simulation time so pausing or changing refresh rate
    // never reveals a room early. Closing continues after the exit ramp.
    for (const h of this.houses) {
      if (h === this.house) h.open = Math.min(1, h.open + delta / .19);
      else if (h.open > 0) h.open = Math.max(0, h.open - delta / .26);
    }
    this.trackProgress(previousPosition, delta);
    if (this.duel) return;
    if (this.position >= this.legEnd && !this.dead) {
      if (this.stage?.bosses && this.height >= this.roofs.at(-1).height) return this.startDuel();
      this.won = this.height >= this.roofs.at(-1).height;
      this.dead = !this.won;
      this.event('end');
      return;
    }
    while (this.houses.length && this.houses[0].end < this.position - 340) this.houses.shift();
    while (this.roofs[0].end < this.position - 340) this.roofs.shift();
    this.extend();
    while (this.kibble.length && this.kibble[0].position < this.position - 240) this.kibble.shift();
    if (!this.dead) {
      if (wasDashing && !this.house) this.destroyDrones(drone => drone.position >= previousPosition - 16 &&
        drone.position <= this.position + 25 && Math.abs(drone.height - this.height - 12) < 24);
    }
    if (!this.dead && !this.house) this.updateShots(delta, speed);
    if (!this.boost && !this.dead) this.collect(delta);
  }

  collect(delta) {
    const card = this.postcard;
    if (card && !card.taken && this.house === card.house && Math.abs(card.position - this.position) < 16 &&
        Math.abs(card.height - this.height - 12) < 16) {
      card.taken = true;
      this.event('postcard', card);
    }
    for (const item of this.kibble) {
      // Use the actual contact point along a ramp, even when the next
      // ramp was queued. The vertical radius can't reach adjacent floors.
      if ((item.house ?? null) !== this.house) continue;
      if (!this.house && !item.taken && this.time < this.magnetUntil &&
        Math.hypot(item.position - this.position, item.height - this.height - 10) < 65 + this.flowMultiplier * 10 + (this.upgrades.magnet || 0) * 10) {
        const attraction = 1 - Math.exp(-delta * 14);
        item.position += (this.position - item.position) * attraction;
        item.height += (this.height + 10 - item.height) * attraction;
      }
      if (item.taken || Math.abs(item.position - this.position) > 15 || Math.abs(item.height - this.height - 10) > 17) continue;
      item.taken = true;
      this.picked++;
      if (!this.grounded) {
        this.combo++;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
      }
      this.event('kibble', item);
      // A reward must never pull the player off a ramp. Resolve it on the roof.
      if (this.house) {
        if (!this.day && !this.stage && this.picked % duelKibble === 0) this.houseReward = 'duel';
        else if (this.fuel === 0 && !this.houseReward) this.houseReward = 'turbo';
      } else if (!this.day && !this.stage && this.picked % duelKibble === 0) {
        this.startDuel();
        break;
      } else if (this.fuel === 0) {
        this.turbo();
        break;
      }
    }
  }
}
