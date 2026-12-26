export const duelKibble = 50;
export const hindHealth = 38;

const ground = 'shockwave';
const air = 'barrage';
export const airLanes = [35, 58, 81];
const gap = .21;
function ignoreEvent() {}

// One letter per decision, not per projectile. The first pair teaches both
// responses; later phrases deliberately break the alternating rhythm.
const phrases = ['GA', 'GG', 'AG', 'GA', 'AG', 'GG'];
const fury = ['GGA', 'AGG', 'GAG', 'AAG', 'GAG', 'GGA'];

export class Duel {
  constructor(tier = 1) {
    this.tier = Math.max(1, Math.floor(tier));
    this.rank = Math.min(5, this.tier - 1);
    this.maxHealth = hindHealth + this.rank * 4;
    this.time = -2.2;
    this.column = 123;
    this.height = 49;
    this.health = this.maxHealth;
    this.hearts = 3;
    this.lastHit = this.lastHurt = this.lastBlock = this.lastBlockEvent = -10;
    this.lastDodge = this.lastSpecial = this.protectionUntil = -10;
    this.energy = 0;
    this.phase = 'guard';
    this.phaseDuration = this.phaseRemaining = .74;
    this.attackCount = 0;
    this.nextThrow = Infinity;
    this.throws = 0;
    this.cheeses = [];
    this.shockwaves = [];
    this.resolved = false;
    this.plan();
  }

  get angry() { return this.health <= this.maxHealth / 2; }
  get intro() { return this.time < 0; }
  get victory() { return this.health === 0; }
  get specialReady() { return this.energy >= 100 && !this.intro && !this.victory && this.hearts > 0; }
  get shielded() { return this.phase !== 'exposed' && !this.victory; }
  get throwInterval() { return gap; }
  get throwSpeed() { return (this.column - 26) / this.flightTime; }

  // Keep the time to impact predictable despite the aircraft's movement.
  // At launch a single jump clears the entire collision interval: Miso is
  // above 15px between .081s and .757s. The last wave edge passes by .70s.
  get flightTime() { return .60 - .016 * this.rank - (this.angry ? .055 : 0); }
  get counterReady() {
    const close = item => !item.passed && item.column > 11 && item.column - 11 <= item.speed * .25;
    return this.specialReady && (this.shockwaves.some(close) || this.cheeses.some(close));
  }

  plan() {
    const score = this.angry ? fury : phrases;
    const index = (this.attackCount + this.rank * 2) % score.length;
    let phrase = score[index];
    if (this.rank >= 2) phrase += phrase.endsWith('G') ? 'A' : 'G';
    this.pattern = Array.from(phrase, symbol => symbol === 'G' ? ground : air);
    this.beat = 0;
    this.attackKind = this.pattern[0];
  }

  charge(amount, event) {
    const previous = this.energy;
    this.energy = Math.min(100, this.energy + amount);
    if (previous < 100 && this.energy === 100) event('charged', this);
  }

  hit(column, height, event = ignoreEvent) {
    if (this.intro || this.victory || !this.hearts) return false;
    // The weak point is the cockpit, not an invisible box around the tail.
    if (((column - this.column) / 27) ** 2 + ((height - this.height) / 16) ** 2 > 1) return false;
    if (this.shielded) {
      this.lastBlock = this.time;
      if (this.time - this.lastBlockEvent > .22) {
        this.charge(1, event);
        this.lastBlockEvent = this.time;
        event('block', this);
      }
      return true;
    }
    this.damage(1, event);
    this.charge(2, event);
    return true;
  }

  damage(amount, event) {
    const wasAngry = this.angry;
    this.lastHit = this.time;
    this.health = Math.max(0, this.health - amount);
    if (!wasAngry && this.angry && !this.victory) event('rage', this);
  }

  setPhase(phase, duration, event) {
    this.phase = phase;
    this.phaseDuration = this.phaseRemaining = duration;
    if (phase === 'warning' || phase === 'exposed') event(phase, this);
  }

  warn(event) {
    this.attackKind = this.pattern[this.beat];
    // The short inter-beat rests still let a single jump land before an
    // airborne salvo. An unnecessary double jump is a real commitment.
    const rest = this.beat ? .78 : 1.02;
    this.setPhase('warning', rest - .032 * this.rank - (this.angry ? .12 : 0), event);
  }

  advancePhase(event) {
    if (this.phase === 'guard') {
      this.warn(event);
    } else if (this.phase === 'warning') {
      this.throws = 0;
      this.nextThrow = this.time;
      this.salvos = this.attackKind === ground ? 1 : this.angry || this.rank ? 3 : 2;
      this.setPhase('attack', this.flightTime + (this.salvos - 1) * gap + .16, event);
    } else if (this.phase === 'attack') {
      if (this.beat + 1 < this.pattern.length) {
        this.beat++;
        this.warn(event);
      } else {
        this.setPhase('exposed', 1.68 - .05 * this.rank - (this.angry ? .21 : 0), event);
      }
    } else {
      this.attackCount++;
      this.plan();
      this.setPhase('guard', this.angry ? .35 : .58, event);
    }
  }

  special(event = ignoreEvent) {
    if (!this.specialReady) return false;
    // Spend early for safety, time a counter for damage, or stretch an
    // existing opening to fit another aimed jump. Never shorten that window.
    const power = this.counterReady ? 6 : 4;
    const opening = this.shielded ? 1.96 : this.phaseRemaining + 1.18;
    this.energy = 0;
    this.lastSpecial = this.time;
    this.protectionUntil = this.time + 1.1;
    this.cheeses.length = this.shockwaves.length = 0;
    this.nextThrow = Infinity;
    this.damage(power, event);
    this.setPhase('exposed', opening, event);
    event('special', this);
    return true;
  }

  hurt(event) {
    if (this.time < this.protectionUntil || this.time - this.lastHurt <= .95 || !this.hearts) return false;
    this.lastHurt = this.time;
    this.hearts--;
    // A hit disrupts the capacitor. Avoiding a barrage is more valuable
    // than repeatedly jumping into it just to farm charge off the shield.
    this.energy = Math.max(0, this.energy - 24);
    event('hurt');
    return true;
  }

  throw(event) {
    const start = this.column - 26;
    const shot = {column: start, speed: this.throwSpeed, passed: false};
    if (this.attackKind === ground) {
      this.shockwaves.push(shot);
    } else {
      // All three lanes share one outcome: getting hit in the middle lane
      // must not also count as two successful dodges on the other lanes.
      const group = {settled: false};
      for (const height of airLanes) {
        this.cheeses.push({...shot, height, fall: 0, kind: air, group});
      }
    }
    this.throws++;
    this.nextThrow += this.throwInterval;
    event('throw', this);
  }

  advanceHazard(item, delta, playerHeight, event) {
    const previousColumn = item.column;
    item.column -= item.speed * delta;
    if (item.passed) return;
    const overlaps = item.group ? Math.abs(playerHeight + 10 - item.height) <= 12 : playerHeight < 15;
    if (overlaps && item.column < 11 && previousColumn > -11) {
      if (item.group) item.group.settled = true;
      item.passed = true;
      if (this.hurt(event)) item.column = -100;
    } else if (item.column <= -11) {
      item.passed = true;
      if (item.group?.settled) return;
      if (item.group) item.group.settled = true;
      this.charge(item.group ? 7 : 13, event);
      this.lastDodge = this.time;
      event('dodge', this);
    }
  }

  step(delta, playerHeight, event = ignoreEvent) {
    this.time += delta;
    if (this.intro || this.victory || !this.hearts) return;
    this.column = 123 + 7 * Math.sin(this.time * 1.73);
    this.height = 49 + 9 * Math.sin(this.time * 2.13);
    this.phaseRemaining = Math.max(0, this.phaseRemaining - delta);
    if (!this.phaseRemaining) this.advancePhase(event);
    if (this.phase === 'attack' && this.throws < this.salvos && this.time >= this.nextThrow) this.throw(event);
    for (const wave of this.shockwaves) this.advanceHazard(wave, delta, playerHeight, event);
    for (const cheese of this.cheeses) this.advanceHazard(cheese, delta, playerHeight, event);
    this.shockwaves = this.shockwaves.filter(wave => wave.column > -50);
    this.cheeses = this.cheeses.filter(cheese => cheese.column > -50);
  }
}
