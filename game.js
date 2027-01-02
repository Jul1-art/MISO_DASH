import { cutawayRadius, drawHouses } from './houses.js';
import { paintCover, portraits } from './cover.js';
import { mark } from './wordmark.js';
import { Runner, charge, dailyMeters, shotRange, slideDuration } from './runner.js';
import { cat, dog, drone, kibble, tracer } from './sprites.js';
import { duelKibble } from './duel.js';
import { battleScene, battleTelegraph, battleDefense, battleHazards } from './battle.js';
import { parkourAura } from './parkour.js';
import { hind } from './hind.js';
import { glint, glow, layer, rect } from './art.js';
import { scenery, roof } from './city.js';
import { daylight } from './lighting.js';

import { levels, loadTour, maxLives } from './levels.js';
import { createAtlas } from './atlas.js';
import { drawGlobe, drawCard, createGuide } from './guide.js';
import { knockout, breakAt, duration as knockoutDuration } from './knockout.js';
import { petting } from './affection.js';
import { petVoice } from './voices.js';
import { Soundtrack } from './music.js';
import { drawMenuArt } from './menuArt.js';

import { t } from './i18n.js';
import { createStory } from './story.js';
import { settings } from './settings.js';

// Only the prologue's viewed flag is versioned. Returning players see the
// revised film once; their records, wallet, tour and preferences stay intact.
const storyStorage = 'anime.directors.v1';
let seenStory = false;
const story = createStory();
const tour = loadTour();
const music = new Soundtrack();
const byId = id => document.getElementById(id);
const screen = byId('screen');
const canvas = byId('city');
const context = canvas.getContext('2d', { alpha: false });
const header = document.querySelector('header');
const companions = {dog, cat};
const companionButtons = Array.from(document.querySelectorAll('[data-companion]'));
const meter = Array.from({length: charge}, () => byId('meter').appendChild(document.createElement('i')));
const sound = byId('sound');
const petButton = byId('pet');
const affection = petting(petButton, speak);
const calls = {dog:0, cat:0};
let call;
const expand = byId('expand');
const guide = createGuide(byId('rules'));
let settingsFrom = 'ready';
let mode = 'ready';
let wallet = 0;
const upgrades = {speed: 0, magnet: 0, turbo: 0, collar: 0};
let game;
let record = 0;
let dailyRecord;
let audible = true;
let audio;
let shotSound;
let horizon;
let anchor;
let background, outside;
let freeCity = null;
let particles = [];
let clock = 0;
let signalRemaining = 0;
let tick = 0;
let remainder = 0;
let lastHud = '';
let previousFrame = 0;
let pendingFrame = null;
let retryAfter = 0;
let knockoutTime = 0;
let companion = 'dog';
let gesture = null;
let menuClock = 0, swapping = false;
const atlas = createAtlas(byId('atlas'), levels, index => start(false, index), showMenu);
function tourLabel() {
  const count = Object.keys(tour.times).length;
  byId('progress').textContent = count === levels.length ? t('20 / 20 villes · Terminé !', '20 / 20 cities · Complete!') :
    levels[tour.index].name + '  ·  ' + count + t(' / 20 villes', ' / 20 cities');
}
function saveTour() {
  save('tour', JSON.stringify(tour));
  tourLabel();
}
function openAtlas() {
  setMode('atlas');
  atlas.open(tour.index, Object.keys(tour.times).map(Number), tour.lives, game.stage?.index ?? tour.index, tour.cards, companion);
}

try {
  seenStory = localStorage.getItem('miso.' + storyStorage) === 'seen';
  record = Number(localStorage.getItem('miso.record')) || 0;
  audible = localStorage.getItem('miso.sound') !== 'off';
  dailyRecord = JSON.parse(localStorage.getItem('miso.daily'));
  const savedWallet = Number(localStorage.getItem('miso.coins'));
  wallet = Number.isFinite(savedWallet) ? Math.max(0, Math.floor(savedWallet)) : 0;
  const savedUpgrades = JSON.parse(localStorage.getItem('miso.upgrades'));
  if (savedUpgrades && typeof savedUpgrades === 'object') {
    upgrades.speed = Math.min(3, Math.max(0, Math.floor(savedUpgrades.speed) || 0));
    upgrades.magnet = Math.min(3, Math.max(0, Math.floor(savedUpgrades.magnet) || 0));
    upgrades.turbo = Math.min(2, Math.max(0, Math.floor(savedUpgrades.turbo) || 0));
    upgrades.collar = Number(savedUpgrades.collar) === 1 ? 1 : 0;
  }
} catch {}
game = new Runner(effect, null, undefined, upgrades);

try {
  const savedCompanion = localStorage.getItem('miso.companion');
  if (savedCompanion === 'dog' || savedCompanion === 'cat') companion = savedCompanion;
} catch {}

const pref = settings({
  save, onSound: setSound, onMix: (score, fx) => music.volumes(score, fx),
  sample: () => notes([523,784], .07),
  onLanguage() {
    if (game.stage) game.stage.name = levels[game.stage.index].name;
    tourLabel(); dailyLabel(); updateShop(); companionLabel(); soundLabel(); expandLabel();
    settingsLabels();
    lastHud = '';
    hud();
  }
});

function save(key, value) {
  try { localStorage.setItem('miso.' + key, String(value)); } catch {}
}

const shopPrices = {
  speed: level => 50 + level * 35,
  magnet: level => 35 + level * 30,
  turbo: level => 40 + level * 35,
  collar: () => 90
};
const upgradeCaps = {speed: 3, magnet: 3, turbo: 2, collar: 1};

function updateShop() {
  const label = byId('walletLabel');
  const unit = t(wallet === 1 ? ' croquette' : ' croquettes', ' kibble');
  const balance = wallet + unit;
  const value = wallet >= 1000000 ? wallet.toLocaleString(document.documentElement.lang, {notation:'compact',maximumFractionDigits:1}) : wallet;
  label.textContent = value + unit;
  label.classList.toggle('long-balance', label.textContent.length > 15);
  label.title = byId('shopBalance').textContent = balance;
  for (const [name, cap] of Object.entries(upgradeCaps)) {
    const level = upgrades[name];
    const capped = level >= cap;
    const price = shopPrices[name](level);
    byId(name + 'Level').textContent = name === 'collar'
      ? (capped ? t('Déjà équipé ✓', 'Equipped ✓') : t('Objet exclusif', 'Exclusive item'))
      : t('Niveau ', 'Level ') + level + ' / ' + cap + (capped ? ' · MAX' : '');
    byId(name + 'Price').textContent = capped ? t('Obtenu ✓', 'Owned ✓') : price + ' ✦';
    const button = document.querySelector('[data-upgrade="' + name + '"]');
    button.disabled = capped || wallet < price;
    button.setAttribute('aria-label', capped ? t('Objet déjà obtenu', 'Already owned') : t('Acheter ', 'Buy ') + button.querySelector('.shop-copy strong').textContent + ', ' + price + t(' croquettes',' kibble'));
  }
}

function buyUpgrade(name) {
  if (!(name in shopPrices) || upgrades[name] >= upgradeCaps[name]) return;
  const price = shopPrices[name](upgrades[name]);
  if (wallet < price) return;
  wallet -= price;
  upgrades[name]++;
  save('coins', wallet);
  save('upgrades', JSON.stringify(upgrades));
  updateShop();
  notes([523, 659, 1047]);
}

function companionLabel() {
  const pet = companion === 'cat' ? t('chat','cat') : t('chien','dog');
  petButton.setAttribute('aria-label', t('Caresser Miso le ', 'Pet Miso the ') + pet);
  byId('hunt').title = t('Croquettes pour affronter MAUS','Kibble needed to face MAUS');
  companionButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.companion === companion)));
  canvas.setAttribute('aria-label', t('Miso le ' + pet
    + ' court sur les toits et tire automatiquement sur les drones. Espace, clic ou toucher pour sauter. Flèche bas pour entrer dans un immeuble ou descendre, haut pour monter. Maj ou D pour regagner le toit ou accélérer. En duel, E ou le bouton IEM déclenche l’attaque spéciale.',
    'Miso the ' + pet + ' runs across rooftops and shoots automatically. Space, click or tap to jump. Down to enter or descend, up to climb. Shift or D to exit or dash. In a duel, press E or the EMP button to counter.'));
}

function today() {
  const date = new Date();
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function seconds(centiseconds) {
  return (centiseconds / 100).toFixed(2).replace('.', t(',','.')) + ' s';
}

function dailyLabel() {
  byId('dailyInfo').textContent = dailyRecord?.day === today()
    ? t('Record ', 'Best ') + seconds(dailyRecord.time) : dailyMeters + t(' m chrono', ' m time trial');
}

function refreshDay() {
  dailyLabel();
  const midnight = new Date().setHours(24, 0, 0, 0);
  setTimeout(refreshDay, midnight - Date.now());
}

function audioReady() {
  if (!audible) { music.enable(false); return; }
  try {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      audio.addEventListener('statechange',soundLabel);
    }
    music.connect(audio);
    music.enable(true);
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch {}
}

// Start immediately when the browser permits it. Otherwise the first
// trusted gesture unlocks both the soundtrack and Miso's voice.
function unlockMenu(event) {
  if (mode !== 'ready' || !audible || sound.contains(event.target)) return;
  if (!audio || audio.state !== 'running') audioReady();
}
for (const type of ['pointerdown','pointerup','keydown']) window.addEventListener(type,unlockMenu,true);

function quietPet() {
  affection.clear();
  if(call){call.stop();call=null;}
}
function speak(press) {
  if (mode !== 'ready' || swapping || !audible || !audio || !music.fx || call) return false;
  if (audio.state !== 'running' && !press) return false;
  const voice = call = petVoice(audio,music.fx,companion,calls[companion]++);
  voice.onended=()=>{if(call===voice)call=null;};
  return voice;
}

function notes(tones, duration = .082, volume = .045) {
  if (!audible || !audio) return;
  tones.forEach((pitch, index) => {
    const start = audio.currentTime + index * duration * .82;
    const source = audio.createOscillator();
    const level = audio.createGain();
    source.type = 'sine';
    source.frequency.value = pitch;
    level.gain.setValueAtTime(.001, start);
    level.gain.exponentialRampToValueAtTime(volume, start + .008);
    level.gain.exponentialRampToValueAtTime(.001, start + duration * 1.6);
    source.connect(level).connect(music.fx);
    source.start(start);
    source.stop(start + duration * 1.7);
  });
}

function playShot() {
  if (!audible || !audio) return;
  if (!shotSound) {
    shotSound = audio.createBuffer(1, Math.ceil(audio.sampleRate * .09), audio.sampleRate);
    const samples = shotSound.getChannelData(0);
    let noise = 0;
    for (let index = 0; index < samples.length; index++) {
      const age = index / audio.sampleRate;
      noise = noise * .72 + Math.random() * .56 - .28;
      const thump = Math.sin(age * (1260 - age * 6800)) * .045;
      samples[index] = (noise * .056 + thump * .44) * Math.exp(-age * 58);
    }
  }
  const source = audio.createBufferSource();
  source.buffer = shotSound;
  source.connect(music.fx);
  source.start();
}

function soundLabel() {
  byId('master').checked = audible;
  for (const id of ['musicVolume','fxVolume']) byId(id).disabled = !audible;
  const active = audible && audio?.state === 'running';
  sound.setAttribute('aria-pressed', String(active));
  sound.setAttribute('aria-label', active ? t('Couper le son', 'Mute sound') : t('Activer le son', 'Enable sound'));
}

function inMenu() {
  return mode === 'ready' || (mode === 'settings' && settingsFrom === 'ready') || mode === 'help' || mode === 'shop' || mode === 'atlas';
}

function sceneCover() {
  swapping = paintCover(byId('cover'),companion,menuClock,affection);
  if (petButton.disabled !== swapping) petButton.disabled = swapping;
}

function cover() {
  sceneCover();
  mark(byId('logo'),matchMedia('(max-aspect-ratio: 1/1)').matches);
}

function menuFrame(timestamp) {
  pendingFrame = null;
  if (mode !== 'ready' || document.hidden) return;
  if (!previousFrame) previousFrame = timestamp;
  if (swapping || timestamp - previousFrame >= 1000/30) {
    menuClock += Math.min(.1, (timestamp - previousFrame)/1000);
    previousFrame = timestamp;
    sceneCover();
  }
  pendingFrame = requestAnimationFrame(menuFrame);
}

function scheduleMenu() {
  if (mode === 'ready' && !document.hidden && pendingFrame === null) {
    previousFrame = 0;
    pendingFrame = requestAnimationFrame(menuFrame);
  }
}

function resize() {
  if (mode === 'atlas' || mode === 'story') return;
  if (inMenu()) return cover();
  const ratio = screen.clientWidth / screen.clientHeight;
  canvas.width = Math.round(Math.max(237, Math.min(840, 272 * ratio)));
  canvas.height = Math.round(canvas.width / ratio);
  context.imageSmoothingEnabled = false;
  horizon = Math.round(canvas.height * .788);
  anchor = Math.round(canvas.width * (ratio < 1 ? .20 : .248));
  background = scenery(canvas.width, canvas.height, game.seed, game.stage?.index ?? freeCity);
  outside = layer(canvas.width, canvas.height);
  outside.imageSmoothingEnabled = false;
  draw();
}

function duelHud(duel) {
  const hearts = byId('hearts');
  const health = byId('health');
  hearts.setAttribute('aria-label', duel.hearts + t(' sur 3 cœurs', ' of 3 hearts'));
  Array.from(hearts.children).forEach((heart, index) => heart.classList.toggle('empty', index >= duel.hearts));
  health.setAttribute('aria-valuemax', duel.maxHealth);
  health.setAttribute('aria-valuenow', duel.health);
  health.setAttribute('aria-label', t('Vie de MAUS niveau ', 'MAUS health, level ') + duel.tier);
  health.firstElementChild.style.width = duel.health / duel.maxHealth * 100 + '%';
  health.classList.toggle('rage', duel.angry);
  byId('versus').dataset.rank = String(duel.tier);
  byId('mausRank').textContent = game.stage ? 'Hind ' + (game.cleared + 1) + '/' + game.stage.bosses : t('MAUS N°', 'MAUS #') + duel.tier;
  byId('bossHp').textContent = duel.health + ' / ' + duel.maxHealth;
  const state = duel.intro ? t('Cible verrouillée', 'Target locked') : duel.victory ? t('Zone sécurisée', 'Area clear') :
    duel.shielded ? t('Blindage actif', 'Armor up') : t('Point faible exposé', 'Weak spot exposed');
  const status = byId('bossStatus');
  if (status.textContent !== state) status.textContent = state;
  byId('bossState').dataset.shield = String(duel.shielded);
  const controls = byId('battleControls');
  controls.dataset.ready = String(duel.specialReady);
  byId('energyFill').style.width = duel.energy + '%';
  byId('energy').setAttribute('aria-valuenow', Math.floor(duel.energy));
  byId('energyValue').textContent = Math.floor(duel.energy) + '%';
  byId('special').disabled = mode !== 'playing' || !duel.specialReady;
  byId('specialLabel').textContent = duel.counterReady ? t('Contre IEM !', 'EMP counter!') : duel.specialReady ? t('Décharger l’IEM', 'Fire EMP') : t('IEM en charge', 'Charging EMP');
  const tactics = byId('battleTactics');
  tactics.hidden = duel.intro || duel.victory;
  tactics.dataset.phase = duel.phase;
  tactics.dataset.attack = duel.attackKind;
  let instruction = [t('Lis les flèches', 'Watch the arrows'), t('↑ Saute au signal  ·  ↓ Reste au sol', '↑ Jump on cue  ·  ↓ Stay low')];
  if (duel.phase === 'warning') instruction = duel.attackKind === 'shockwave'
    ? [t('Onde au sol en charge', 'Shockwave charging'), t('Attends la flèche pleine.', 'Wait for the solid arrow.')]
    : [t('Barrage aérien en charge', 'Air barrage incoming'), t('Atterris : le sol sera à l’abri.', 'Land now. The ground is safe.')];
  else if (duel.phase === 'attack') instruction = duel.attackKind === 'shockwave'
    ? [t('Saute maintenant !', 'Jump now!'), t('Repère chaque vague au sol.', 'Watch each wave on the ground.')]
    : [t('Reste au sol !', 'Stay low!'), t('Laisse passer les lignes de projectiles.', 'Let the shots pass overhead.')];
  else if (duel.phase === 'exposed') instruction = [t('Point faible exposé !', 'Weak spot exposed!'), t('Saute pour viser. L’IEM prolonge l’ouverture.', 'Jump to aim. The EMP keeps the armor open.')];
  const tacticTitle = byId('tacticTitle');
  const tacticHint = byId('tacticHint');
  if (tacticTitle.textContent !== instruction[0]) tacticTitle.textContent = instruction[0];
  if (tacticHint.textContent !== instruction[1]) tacticHint.textContent = instruction[1];
  byId('tacticFill').style.width = Math.max(0, Math.min(1, duel.phaseRemaining / duel.phaseDuration)) * 100 + '%';
  byId('duelBanner').hidden = !duel.intro && !duel.victory;
  if (duel.intro || duel.victory) {
    byId('duelTitle').textContent = duel.victory ? t('Hind neutralisé !', 'Hind down!') : 'MAUS · Mi-24 Hind';
    byId('duelHint').textContent = duel.victory ? (game.stage ?
      (game.cleared + 1 === game.stage.bosses ? game.stage.name + t(' · Arrivée !', ' · Finish!') : t('Reprends la course !', 'Back to the rooftops!')) :
      t('Prochain combat à ', 'Next duel at ') + (duel.tier + 1) * duelKibble + t(' croquettes !', ' kibble!')) :
      t('↑ Saute au signal  ·  ↓ Reste au sol  ·  E Contre IEM', '↑ Jump on cue  ·  ↓ Stay low  ·  E EMP counter');
  }
}

function parkourHud() {
  const magnet = game.time < game.magnetUntil;
  const combo = game.combo || (magnet ? game.lastCombo : 0);
  byId('flowCombo').dataset.active = String(combo >= 3 || magnet);
  byId('comboValue').textContent = combo ? combo + (game.combo ? t(' en vol', ' midair') : t(' enchaînées', ' in a row')) : t('Vise les croquettes', 'Aim for the kibble');
  byId('comboStatus').textContent = magnet ? t('Aimant activé', 'Magnet on') : game.combo >= 3 ? t('Atterris pour le bonus', 'Land for the bonus') : t('3 en vol = boost + aimant', '3 in the air = boost + magnet');
  byId('comboLevel').textContent = '×' + (magnet && !game.combo ? game.flowMultiplier : game.comboMultiplier);
  const inside = !!game.house;
  const entry = !!game.entryHouse;
  const busy = mode !== 'playing' || game.dead || game.won || !!game.boost;
  const rise = byId('ascend'), lower = byId('descend'), rush = byId('dash');
  byId('parkourControls').dataset.inside = String(inside);
  byId('flowCombo').hidden = inside || (!combo && !magnet);
  byId('houseNav').hidden = !inside;
  byId('parkourControls').dataset.entry = String(entry);
  function actionLabel(button, label) {
    if (button.title === label) return;
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  actionLabel(rise, inside ? t('Monter', 'Go up') : game.jumps === 1 ? t('Double saut', 'Double jump') : t('Sauter', 'Jump'));
  actionLabel(lower, inside ? t('Descendre', 'Go down') : entry ? t('Entrer', 'Enter') : game.grounded ? t('Prendre de l’élan', 'Slide') : t('Plonger', 'Dive'));
  actionLabel(rush, inside ? t('Sortir', 'Exit') : game.dashReady ? t('Accélérer', 'Dash') : t('En recharge', 'Recharging'));
  rush.disabled = busy || !game.dashReady;
  rush.dataset.ready = String(game.dashReady);
  byId('dashFill').style.width = game.dashCharge * 100 + '%';
  lower.disabled = busy || (inside ? !game.canDescend : !entry && (game.diving || game.sliding));
  rise.disabled = busy || (inside && (game.leavingHouse || game.houseTarget === game.house.floors));
  if (!inside) return;
  const level = n => n === game.house.floors ? t('Toit', 'Roof') : [t('RDC', 'Ground'), t('1er étage', 'Floor 1'), t('2e étage', 'Floor 2')][n];
  byId('houseName').textContent = game.house.name;
  byId('houseFloor').textContent = game.houseTarget !== game.houseLevel
    ? (game.houseTarget > game.houseLevel ? '↑ ' : '↓ ') + level(game.houseTarget) : level(game.houseLevel);
}

function hud() {
  if (game.day) byId('elapsed').textContent = seconds(Math.round(game.time * 100));
  const fuel = game.boost ? Math.ceil(game.boost * charge) : game.fuel;
  const duel = game.duel;
  const key = [mode, game.stage?.index, tour.lives, game.day, game.meters, record, fuel, !!game.boost, game.destroyed, game.picked,
    duel?.tier, duel?.intro, duel?.hearts, duel?.health, duel?.phase, duel?.attackKind,
    duel?.energy, duel?.specialReady, duel?.counterReady, Math.ceil((duel?.phaseRemaining ?? 0) * 10),
    game.combo, game.lastCombo, game.comboMultiplier, game.grounded, game.dashReady, game.airDashUsed,
    Math.ceil(game.dashCharge * 20), game.dashing, game.sliding, game.diving, game.dead, game.won,
    game.time < game.magnetUntil, game.house?.start, game.houseLevel, game.houseTarget, game.leavingHouse,
    !!game.stairs, game.jumps, game.canDescend, !!game.entryHouse].join('/');
  if (key === lastHud) return;
  lastHud = key;
  byId('stats').hidden = byId('distance').hidden = !!duel;
  byId('versus').hidden = !duel;
  byId('battleControls').hidden = !duel;
  byId('battleTactics').hidden = !duel;
  byId('parkourHud').hidden = !!duel;
  byId('parkourControls').hidden = !!duel;
  document.documentElement.dataset.battle = String(!!duel);
  if (duel) return duelHud(duel);
  parkourHud();
  byId('duelBanner').hidden = true;
  byId('caught').textContent = game.picked;
  byId('hunt').hidden = !!game.day || !!game.stage;
  byId('hunt').textContent = '/' + (Math.floor(game.picked / duelKibble) + 1) * duelKibble;
  byId('best').textContent = record + ' m';
  const stage = game.stage;
  byId('meters').textContent = game.meters + (game.day || stage ? '' : ' m');
  byId('goal').hidden = !game.day && !stage;
  byId('goal').textContent = ' / ' + (stage?.meters ?? dailyMeters) + ' m';
  byId('record').hidden = !!game.day || !!stage;
  byId('journey').hidden = !stage;
  if (stage) {
    byId('lives').textContent = tour.lives;
    byId('stageName').textContent = stage.name;
    byId('journey').setAttribute('aria-label', stage.name + ', ' + tour.lives + (tour.lives === 1 ? t(' vie',' life') : t(' vies',' lives')));
  }
  byId('timer').hidden = !game.day;
  byId('stock').textContent = game.boost ? t('Turbo !', 'Turbo!') : fuel + '/' + charge;
  byId('destroyed').textContent = game.destroyed;
  meter.forEach((part, index) => {
    part.className = index < fuel ? (game.boost ? 'boost' : 'full') : '';
  });
}

function settingsLabels() {
  byId('dialogTitle').textContent = t('Paramètres', 'Settings');
  byId('resume').textContent = t('Terminé', 'Done');
}

function setMode(next) {
  const previous = mode;
  if (previous === 'help') guide.close();
  if (next === 'settings') {
    settingsFrom = previous;
    document.documentElement.dataset.from = previous;
  }
  gesture = null;
  if (mode === 'ready') quietPet();
  if (mode === 'atlas') atlas.close();
  mode = next;
  music.scene(mode, game);
  document.documentElement.dataset.mode = mode;
  const running = mode === 'playing' || mode === 'dying';
  const dialog = !running && mode !== 'ready' && mode !== 'atlas' && mode !== 'story';
  byId('story').hidden = mode !== 'story';
  const shop = mode === 'shop';
  const options = mode === 'settings';
  byId('preferences').hidden = !options;
  byId('pauseSettings').hidden = mode !== 'paused';
  byId('overlay').hidden = !dialog;
  byId('shop').hidden = !shop;
  document.querySelector('#overlay .window').classList.toggle('shop-window', shop);
  header.inert = dialog || mode === 'atlas' || mode === 'story';
  byId('signal').textContent = '';
  if (dialog) {
    const over = mode === 'over';
    const help = mode === 'help';
    if (shop) updateShop();
    if (shop || help) byId(shop ? 'shop' : 'rules').scrollTop = 0;
    byId('rules').hidden = !help;
    byId('results').hidden = !over;
    byId('home').hidden = help || shop || options;
    byId('mapBack').hidden = !game.stage || help || shop || options;
    if (over && game.duel) byId('dialogTitle').textContent = t('Duel perdu', 'Duel lost');
    else if (over) byId('dialogTitle').textContent = game.won ? t('Défi réussi !', 'Challenge complete!') : game.day ? t('Défi manqué', 'Challenge failed') : t('Fin de course', 'Run over');
    else byId('dialogTitle').textContent = shop ? t('Boutique Miso', 'Miso Shop') : help ? t('Comment jouer', 'How to play') : 'Pause';
    byId('resume').textContent = shop ? t('Retour au menu', 'Back to menu') : over && game.duel ? t('Revanche', 'Rematch') : over ? t('Rejouer', 'Play again') : help ? t('Compris', 'Got it') : t('Reprendre', 'Resume');
    if (game.stage && over) {
      const final = game.stage.index === levels.length - 1;
      byId('dialogTitle').textContent = game.won ? (final ? t('Moscou libérée !', 'Moscow saved!') : t('Étape réussie !', 'Stage clear!')) :
        !tour.lives ? t('Fin du voyage', 'End of the tour') : game.duel ? t('Duel perdu', 'Duel lost') : t('Chute !', 'You fell!');
      byId('resume').textContent = game.won ? (final ? t('Voir le monde', 'World map') : t('Étape suivante', 'Next stage')) :
        !tour.lives ? t('Repartir · 20 vies', 'Restart · 20 lives') : game.duel ? t('Revanche', 'Rematch') : t('Réessayer', 'Try again');
      if (game.won) byId('mapBack').hidden = true;
    }
    if (help) guide.open();
    if (options) {
      settingsLabels();
      byId('preferences').scrollTop = 0;
    }
    byId('resume').focus({preventScroll:true});
  } else {
    document.activeElement?.blur();
    if (mode === 'ready' && ['help','shop','settings'].includes(previous)) {
      byId(previous === 'shop' ? 'shopOpen' : previous).focus({preventScroll:true});
    }
  }
  // Stop the previous mode before scheduling a single menu or game loop.
  if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
  pendingFrame = null;
  previousFrame = 0;
  if (mode === 'atlas' || mode === 'story') return;
  if (inMenu()) {
    if (mode === 'ready') {
      cover();
      scheduleMenu();
    }
    hud();
    return;
  }
  if (!background) resize();
  else draw();
  if (running) pendingFrame = requestAnimationFrame(frame);
}

function showMenu() {
  game = new Runner(effect, null, undefined, upgrades);
  background = null;
  particles = [];
  setMode('ready');
}

// Delay *creation* of the run, including lives, clock and inputs, until the last cut.
function watchStory(onEnd = showMenu) {
  audioReady();
  setMode('story');
  // The film has one premixed soundtrack. Honour the master switch and the
  // music slider, and remember a deliberate skip just like a full viewing.
  story.open(companion === 'cat', audible ? music.musicLevel : 0, viewed => {
    seenStory = true;
    if (viewed) save(storyStorage,'seen');
    onEnd();
  });
}
byId('replayStory').onclick = () => watchStory();

function start(daily = false, index = null) {
  if (!seenStory) return watchStory(() => run(daily,index));
  run(daily,index);
}

function run(daily,index) {
  audioReady();
  let stage = null;
  if (levels[index]) {
    tour.index = index;
    if (!tour.lives) tour.lives = maxLives;
    saveTour();
    stage = {...levels[index], stamped:tour.cards.includes(index)};
  }
  // Pick once per run (not per resize). A free run or a time trial never
  // repeats its last destination, even after returning to the menu.
  if (!stage) freeCity = freeCity === null ? Math.floor(Math.random()*levels.length)
    : (freeCity + 1 + Math.floor(Math.random()*(levels.length-1))) % levels.length;
  game = new Runner(effect, daily ? today() : null, undefined, upgrades, stage);
  background = null;
  particles = [];
  clock = 0;
  tick = 0;
  remainder = 0;
  // The permanent HUD shows location and distance without an extra banner.
  setMode('playing');
}

function pause() {
  if (mode === 'playing') setMode('paused');
}

function resume() {
  if (mode === 'settings') return setMode(settingsFrom);
  if (mode === 'paused') {
    audioReady();
    setMode('playing');
  } else if (mode === 'over' && performance.now() >= retryAfter) {
    if (game.stage && game.won) return openAtlas();
    if (game.stage && (!tour.lives || !game.duel)) return start(false, game.stage.index);
    if (!game.duel) return start(!!game.day);
    audioReady();
    particles = [];
    remainder = 0;
    game.startDuel();
    setMode('playing');
  } else if (mode === 'help' || mode === 'shop') showMenu();
}

function finish() {
  byId('results').classList.toggle('record', game.won || (!game.day && !game.stage && game.meters > record));
  const elapsed = Math.round(game.time * 100);
  let result = game.meters + ' m';
  let summary;
  if (game.stage) {
    const {index, name, meters} = game.stage;
    if (game.won) {
      const previous = tour.times[index] ?? Infinity;
      tour.times[index] = Math.min(elapsed, previous);
      tour.index = index + 1 < levels.length ? index + 1 : index;
      result = name;
      const all = Object.keys(tour.times).length === levels.length;
      summary = seconds(elapsed) + ' · ' + (all ? t('20 / 20 villes !', '20 / 20 cities!') : elapsed < previous ? t('Record local !', 'Personal best!') : t('Record ', 'Best ') + seconds(previous));
    } else {
      tour.lives = Math.max(0, tour.lives - 1);
      result = name;
      summary = game.meters + ' / ' + meters + ' m · ' + tour.lives + (tour.lives === 1 ? t(' vie', ' life') : t(' vies', ' lives'));
    }
    saveTour();
  } else if (game.won) {
    result = seconds(elapsed);
    if (dailyRecord?.day !== game.day || elapsed < dailyRecord.time) {
      dailyRecord = {day: game.day, time: elapsed, splits: game.splits};
      save('daily', JSON.stringify(dailyRecord));
      dailyLabel();
      summary = t('Meilleur temps !', 'Best time!');
    } else summary = t('Record ', 'Best ') + seconds(dailyRecord.time);
  } else if (game.day) {
    if (game.meters < dailyMeters) result = game.meters + ' / ' + dailyMeters + ' m';
    summary = game.meters < dailyMeters ? seconds(elapsed) : t('Arrivée sous le toit', 'Missed the rooftop');
  } else if (game.meters > record) {
    record = game.meters;
    save('record', record);
    summary = t('Nouveau record', 'New record');
  } else {
    summary = t('Record ', 'Best ') + record + ' m';
  }
  byId('total').textContent = result;
  byId('summary').textContent = summary;
  byId('loot').textContent = game.picked + t(game.picked > 1 ? ' croquettes' : ' croquette',' kibble') + ' · '
    + game.destroyed + (game.destroyed !== 1 ? t(' drones détruits', ' drones destroyed') : t(' drone détruit', ' drone destroyed'))
    + (game.bestCombo >= 3 ? t(' · Combo record : ', ' · Best combo: ') + game.bestCombo : '')
    + (game.postcard?.taken ? t(' · Carte postale +5', ' · Postcard +5') : '')
    + (game.picked || game.postcard?.taken ? ' · +' + (game.picked + (game.postcard?.taken ? 5 : 0)) + t(' ✦ en réserve', ' ✦ banked') : '');
  // Commit the result immediately, including the life lost. Only the panel
  // is delayed, so leaving mid-animation cannot cancel or double the loss.
  if (game.dead) {
    knockoutTime = 0;
    particles = [];
    setMode('dying');
    notes([330, 294, 220, 147], .13);
  } else {
    results();
    notes([523, 659, 784, 1047, 784, 1047], .13);
  }
}

function results() {
  retryAfter = performance.now() + 240;
  setMode('over');
}

function burst(position, height, color, count, sparkle = false) {
  // Keep combo effects local and sparse, even during a chain of hits.
  const amount = Math.min(28 - particles.length, Math.ceil(count / 3));
  for (let index = 0; index < amount; index++) {
    const speed = Math.random() * 44 - 22;
    const rise = Math.random() * (sparkle ? 32 : 18);
    particles.push({position, height, speed, rise, color, sparkle: sparkle && index % 3 === 0, life: .3 + Math.random() * .12});
  }
}

function signal(text, ahead = false) {
  byId('signal').textContent = text;
  byId('signal').classList.toggle('ahead', ahead);
  signalRemaining = 1.2;
}

function effect(name, item) {
  switch (name) {
    case 'jump':
    case 'double':
      notes(name === 'jump' ? [330, 494] : [494, 740], .07);
      burst(game.position, game.height, name === 'jump' ? '#fff2c1' : '#68ffda', 9, name === 'double');
      break;
    case 'land':
      burst(game.position, game.height, '#ffebbc', 6);
      notes([115], .06, .025);
      break;
    case 'dash':
      burst(game.position - 12, game.height + 10, '#83efff', 14, true);
      notes([247, 494, 988], .045, .055);
      break;
    case 'slide':
      burst(game.position - 8, game.height + 2, '#83ffe0', 9);
      notes([185, 247], .055, .035);
      break;
    case 'house-enter':
      burst(game.position, game.height + 2, '#88ffe3', 12, true);
      notes([392, 494, 587], .085, .032);
      break;
    case 'house-floor':
      burst(game.position, game.height, '#ffedc1', 5);
      notes([[392, 494, 587][game.houseLevel]], .09, .035);
      break;
    case 'house-exit':
      burst(game.position, game.height + 2, '#fce4a0', 14, true);
      notes([587, 784], .07, .032);
      break;
    case 'dive':
      burst(game.position, game.height + 20, '#ffc577', 10, true);
      notes([740, 494, 247], .055, .045);
      break;
    case 'slam':
      burst(item.position, item.height, '#ffb357', 22, true);
      burst(item.position, item.height + 2, '#fff2c8', 10);
      signal(t('Impact !', 'Impact!'));
      notes([73, 110, 220], .07, .065);
      break;
    case 'flow':
      burst(item.position, item.height + 8, '#80ffe0', 17, true);
      signal('Combo ' + item.combo + t(' · Aimant !', ' · Magnet!'), true);
      notes([523, 784, 1047, 1568], .065, .045);
      break;
    case 'leg':
      signal('Hind ' + game.cleared + '/' + game.stage.bosses + t(' · Cap sur ', ' · Next stop: ') + game.legEnd / 10 + ' m', true);
      break;
    case 'postcard': {
      if (tour.cards.includes(game.stage.index)) break;
      tour.cards.push(game.stage.index);
      const extra = tour.lives < maxLives;
      if (extra) tour.lives++;
      saveTour();
      wallet += 5;
      save('coins', wallet);
      updateShop();
      burst(item.position, item.height, '#fff0ae', 22, true);
      notes([523, 659, 784, 1175], .07);
      signal(t('Carte postale · +5 croquettes', 'Postcard · +5 kibble') + (extra ? t(' · +1 vie', ' · +1 life') : ''), true);
      break;
    }
    case 'kibble':
      wallet++;
      save('coins', wallet);
      updateShop();
      byId('kibbleIcon').animate([{transform:'scale(1)'}, {transform:'translateY(-2px) scale(1.22)'},
        {transform:'scale(1)'}], {duration:225, easing:'ease-out'});
      burst(item.position, item.height, '#ffec6e', 11, true);
      notes([[523, 587, 659, 784, 880][game.fuel % 5]], .08, .042);
      break;
    case 'shot':
      playShot();
      break;
    case 'duel':
      gesture = null;
      particles = [];
      byId('signal').textContent = '';
      notes([110, 110, 164, 220, 330, 440, 554], .14, .08);
      break;
    case 'throw':
      notes(game.duel?.tier > 1 ? [880, 659, 494, 330] : [740, 554, 370], .08, .05);
      break;
    case 'block':
      burst(game.position + item.column - 22, item.height, '#77eaff', 3);
      notes([420, 280], .025, .014);
      break;
    case 'warning':
      notes(item.attackKind === 'shockwave' ? [147, 147, 220] : [587, 440, 587], .12, .05);
      break;
    case 'exposed':
      burst(game.position + item.column, item.height, '#7affe0', 14, true);
      notes([523, 784, 1047], .08, .04);
      break;
    case 'dodge':
      burst(game.position, game.height + 3, '#7affe0', 5, true);
      notes([880, 1175], .04, .018);
      break;
    case 'charged':
      signal(t('IEM prête !', 'EMP ready!'), true);
      notes([659, 880, 1318], .1, .05);
      break;
    case 'special':
      burst(game.position, game.height + 10, '#83ffe9', 24, true);
      burst(game.position + item.column, item.height, '#efffc5', 24, true);
      signal(t('Décharge IEM !', 'EMP fired!'), true);
      notes([110, 220, 440, 880, 1760], .075, .07);
      break;
    case 'rage':
      signal(t('MAUS passe en rage !', 'MAUS is enraged!'));
      notes([98, 147, 196, 147], .13, .065);
      break;
    case 'hurt':
      if (!game.duel.hearts) break; // The final hit has its own cue.
      burst(game.position, game.height + 10, '#ff4969', 14, true);
      notes([220, 147, 98], .09, .09);
      break;
    case 'victory':
      burst(game.position + item.column, item.height, '#ffba35', 32, true);
      burst(game.position + item.column, item.height, '#fff7ac', 18, true);
      notes([392, 523, 659, 784, 1047, 1318, 1047, 1318], .15, .075);
      break;
    case 'hit':
      if (game.duel) {
        burst(game.position + game.duel.column, game.duel.height, game.duel.angry ? '#ff554f' : '#ffb32c', 12, true);
      }
      notes([1230], .03, .025);
      break;
    case 'destroy':
      burst(item.position, item.height, '#ff6a27', 13, true);
      burst(item.position, item.height, '#ffec76', 8);
      notes([185, 92, 55], .065, .085);
      break;
    case 'turbo':
      notes([523, 659, 784, 1047, 1319, 1568]);
      signal(t('Turbo !', 'Turbo!'));
      break;
    case 'split': {
      const index = game.splits.length - 1;
      const best = dailyRecord?.day === game.day ? dailyRecord.splits?.[index] : null;
      const elapsed = game.splits[index];
      const difference = elapsed - (best ?? elapsed);
      let pace = seconds(elapsed);
      if (best) pace = difference === 0 ? t('Égalité', 'Tied') : (difference < 0 ? '−' : '+') + seconds(Math.abs(difference));
      signal(game.splits.length * 100 + ' m · ' + pace, difference < 0);
      notes([660, 784, 880], .075);
      break;
    }
    case 'end':
      finish();
      break;
  }
}

function simulate(delta) {
  remainder += delta;
  while (remainder >= 1 / 120 && mode === 'playing') {
    game.step(1 / 120);
    remainder -= 1 / 120;
  }
  if (mode !== 'playing') return;
  if (signalRemaining > 0) {
    signalRemaining -= delta;
    if (signalRemaining <= 0) byId('signal').textContent = '';
  }
  if (!game.day && !game.stage && tick < Math.floor(game.meters / 100)) {
    tick++;
    if (!game.boost && !game.duel) {
      signal(tick * 100 + ' m !');
      notes([660, 784, 880], .075);
    }
  }
  for (const particle of particles) {
    particle.life -= delta;
    particle.position += delta * particle.speed;
    particle.height += delta * particle.rise;
    particle.rise -= delta * 72;
  }
  if (particles.length) particles = particles.filter(particle => particle.life > 0);
}

function drawEffects(left, baseline) {
  for (const particle of particles) {
    const column = Math.round(particle.position + left);
    const row = Math.round(baseline - particle.height);
    context.globalAlpha = Math.min(.88, particle.life * 3);
    const size = particle.life < .14 ? 1 : 2;
    if (particle.sparkle && particle.life > .1) glint(context, column, row, size - 1, particle.color);
    else rect(context, particle.color, column, row, size, size);
  }
  context.globalAlpha = 1;
}

function shadow(context, center, floor, radius) {
  rect(context, '#39174d73', center - radius, floor, radius * 2, 2);
  rect(context, '#25154092', center - radius * .7, floor, radius * 1.4, 1);
}

function chevrons(edge, floor) {
  context.fillStyle = '#131c3b';
  context.fillRect(edge - 23, floor, 23, 9);
  context.fillStyle = '#5affcd';
  for (const start of [edge - 21, edge - 11]) {
    for (let row = -3; row <= 3; row++) {
      context.fillRect(start + 3 - Math.abs(row), floor + 4 + row, 4, 1);
    }
  }
}

function finishFlag(column, floor) {
  context.fillStyle = '#131c3b';
  context.fillRect(column - 2, floor - 55, 5, 55);
  context.fillRect(column - 4, floor - 58, 9, 8);
  context.fillRect(column, floor - 50, 28, 20);
  context.fillStyle = '#ffdb57';
  context.fillRect(column - 1, floor - 53, 2, 53);
  context.fillRect(column - 2, floor - 56, 5, 4);
  context.fillStyle = '#fff8db';
  for (let row = 0; row < 4; row++) {
    for (let tile = row % 2; tile < 6; tile += 2) {
      context.fillRect(column + 2 + tile * 4, floor - 48 + row * 4, 4, 4);
    }
  }
}

function drawShots(left, baseline) {
  for (const shot of game.shots) {
    context.globalAlpha = Math.min(1, (shotRange - (shot.position - game.position)) / 24);
    tracer(context, shot.position + left, baseline - shot.height);
  }
  context.globalAlpha = 1;
}

function drawMiso(center, baseline, time) {
  const floor = Math.round(baseline - game.height);
  if (game.dead) {
    if (mode === 'dying') knockout(context, knockoutTime, center, floor, companions[companion], upgrades.collar);
    return;
  }
  if (game.boost) glow(context, center, floor - 12, 32, '#49ffca69');
  const pose = game.boost || game.dashing ? 'fly' : !game.grounded ? 'jump' : game.duel ? 'idle' : 'run';
  parkourAura(context, center, floor, game);
  context.save();
  if (game.diving) {
    context.translate(center, floor - 12);
    context.rotate(.36);
    context.translate(-center, -floor + 12);
  }
  companions[companion](context, center, floor, time, pose, 1, {
    game, collar: upgrades.collar, holstered: !!game.house,
    slide: game.sliding ? Math.min(1, (game.slideUntil - game.time) * 7, (slideDuration - game.slideUntil + game.time) * 12) : 0,
    dash: game.dashing ? Math.min(1, (game.dashUntil - game.time) * 10) : 0,
    stride: game.position * .09,
    speed: game.velocity * .5
  });
  context.restore();
}

function drawDuel(duel, time, light) {
  const width = canvas.width;
  const scale = Math.min(width / 256, horizon / (screen.clientHeight < 470 ? 166 : 147), 2);
  const pulse = .65 + Math.sin(time * 4) * .08;
  battleScene(context, width, horizon, time, duel, light);
  context.save();
  context.translate(Math.round(width / 2 - scale * 92), horizon);
  context.scale(scale, scale);
  // Keep the boss aligned with its actual hitbox and every warning static.
  const column = duel.column;
  const row = -duel.height;
  battleTelegraph(context, duel);
  shadow(context, 0, 0, 12 - game.height * .1);
  if (!duel.victory) {
    const warning = duel.phase === 'warning' ? 1 - duel.phaseRemaining / duel.phaseDuration : 0;
    context.globalAlpha = .28 + pulse * .22 + warning * .4;
    glow(context, column - 12, row + 9, 28 + warning * 16, duel.angry || duel.tier > 1 ? '#ff3e55' : '#ffad46');
    context.globalAlpha = 1;
    shadow(context, column, 0, Math.max(0, 26 + row * .2));
    hind(context, column, row, time, false, duel.angry, duel.phase);
    // Keep the shield visible without flashing it for each automatic shot.
    battleDefense(context, column, row, duel, time);
  }
  drawShots(-game.position, 0);
  battleHazards(context, duel, game.height);
  drawEffects(-game.position, 0);
  drawMiso(0, 0, time);
  if (!game.dead && duel.time < duel.protectionUntil && !duel.victory) {
    context.globalAlpha = .7;
    for (let index = 0; index < 32; index++) {
      const angle = index * Math.PI / 16;
      rect(context, '#a4ffed', Math.cos(angle) * 19, -game.height - 12 + Math.sin(angle) * 18, 2, 2);
    }
  }
  context.restore();
}

// A fixed horizontal anchor preserves the sense of speed at the doorway.
// Pan only as far down as needed to keep the paws above the controls.
function drawCourse(time, light, center, left) {
  const width = canvas.width;
  const depth = game.house ? game.house.height - game.height : 0;
  const line = Math.round(canvas.height * .61);
  // Ease into tracking within the first floor so the camera never snaps
  // from stationary to the full vertical climbing speed.
  const limit = canvas.height * .13;
  const extra = depth < 2*limit ? depth*depth/(4*limit) : depth-limit;
  const horizon = line - Math.round(extra);
  // Reuse the actual moving skyline in the windows. Take one snapshot
  // before the buildings are painted, only when an interior is revealed.
  if (game.houses.some(h => h.open > 0)) outside.drawImage(canvas, 0, 0);
  for (const tile of game.roofs) {
    if (tile.start + left > width || tile.end + left < 0) continue;
    roof(context, tile.start + left, horizon - tile.height, tile.end - tile.start, game.seed + tile.id, time, light);
  }
  drawHouses(context, game, left, horizon, time, outside.canvas, light);
  for (const tile of game.roofs) {
    if (tile.start + left > width || tile.end + left < 0) continue;
    if (!game.house && game.position > tile.start + 8 && game.position < tile.end - 8) {
      shadow(context, center, horizon - tile.height, Math.max(3, 12 - (game.height - tile.height) * .11));
    }
    if (pref.edges) {
      // The two bright caps indicate the actual takeoff and landing edges.
      const y = Math.round(horizon - tile.height);
      for (const x of [Math.round(tile.start + left), Math.round(tile.end + left) - 11]) {
        rect(context, '#291b42', x - 1, y - 2, 13, 6);
        rect(context, '#ffcd44', x, y - 1, 11, 4);
        rect(context, '#fffde3', x, y - 1, 11, 2);
      }
    }
    if (tile.wide) chevrons(tile.end + left, horizon - tile.height);
    if (tile.end >= game.legEnd) finishFlag(game.legEnd + left, horizon - tile.height);
  }
  if (game.house && !game.stairs) shadow(context, center, horizon - game.height, 12);
  for (const item of game.drones) {
    const column = item.position + left;
    if (column < -12 || column > width + 12) continue;
    const bob = Math.sin(time * 5 + item.position) * 1.5;
    drone(context, column, horizon - item.height + bob, item.hits, game.time - item.lastHit < .08, time + item.position);
  }
  drawShots(left, horizon);
  const aperture = game.house ? cutawayRadius(game.house, game.position) : 0;
  for (const item of game.kibble) {
    const column = item.position + left;
    if (item.taken || column < -15 || column > width + 15) continue;
    if (item.house && (item.house !== game.house || Math.abs(column - center) + 10 > aperture)) continue;
    const row = Math.round(horizon - item.height);
    const scale = item.house ? Math.min(1, .72 + (aperture - Math.abs(column - center)) / 100) : 1;
    kibble(context, column, row, time * 3.2 + item.position * .035, scale);
  }
  const card = game.postcard;
  if (card && !card.taken && card.house === game.house && Math.abs(card.position - game.position) + 12 < aperture) {
    drawCard(context, card.position + left, horizon - card.height, time);
  }
  drawEffects(left, horizon);
  drawMiso(center, horizon, time);
}

function draw() {
  const time = clock;
  const light = daylight(game.time);
  const center = anchor;
  const left = Math.round(center - game.position);
  // Slow only the distant scenery. Roofs, targets and controls use world coordinates.
  background(context, (anchor - left) * .32, time, light);
  if (game.duel) {
    drawDuel(game.duel, time, light);
  } else {
    drawCourse(time, light, center, left);
  }
  hud();
}

function frame(timestamp) {
  pendingFrame = null;
  const delta = previousFrame ? Math.min(.08, (timestamp - previousFrame) / 1000) : 0;
  previousFrame = timestamp;
  // The slower clock affects decorative motion only. Physics retains its 120 Hz step.
  clock += delta * .85;
  if (mode === 'dying') {
    // Only the animation clock advances. No physics, scoring or boss AI.
    const before = knockoutTime;
    knockoutTime += delta;
    if (before < breakAt && knockoutTime >= breakAt) notes([880, 554], .065, .032);
    if (knockoutTime >= knockoutDuration) return results();
  } else {
    simulate(delta);
    if (mode !== 'playing') return; // finish() already scheduled the next frame.
  }
  draw();
  pendingFrame = requestAnimationFrame(frame);
}

function action() {
  if (mode === 'ready') openAtlas();
  else if (mode === 'playing') game.jump();
  else resume();
}

function special() {
  if (mode !== 'playing') return;
  byId('special').blur();
  audioReady();
  game.special();
}

function parkourAction(kind) {
  if (mode !== 'playing' || game.duel) return;
  byId(kind).blur();
  audioReady();
  if (kind === 'dash') game.dash();
  else if (kind === 'ascend') game.jump();
  else if (kind === 'descend') game.descend();
  hud();
}

// Fire a swipe when the finger crosses the threshold, not at the end of
// the animation. Delay a plain touch only long enough to distinguish a tap.
canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || mode !== 'playing') return;
  event.preventDefault();
  if (event.pointerType !== 'touch' || game.duel) return action();
  gesture = {id: event.pointerId, x: event.clientX, y: event.clientY};
  canvas.setPointerCapture(event.pointerId);
});
function swipe(event) {
  if (gesture?.id !== event.pointerId) return;
  const x = event.clientX - gesture.x, y = event.clientY - gesture.y;
  const distance = Math.max(18, Math.min(32, screen.clientHeight * .032));
  const threshold = distance * (pref.swipe === 'short' ? .6 : pref.swipe === 'long' ? 1.65 : 1);
  if (Math.max(Math.abs(x), Math.abs(y)) < threshold) return;
  gesture = null;
  if (Math.abs(y) >= Math.abs(x)) parkourAction(y > 0 ? 'descend' : 'ascend');
  else if (x > 0) parkourAction('dash');
}
canvas.addEventListener('pointermove', swipe);
canvas.addEventListener('pointerup', event => {
  swipe(event);
  if (gesture?.id !== event.pointerId) return;
  gesture = null;
  action();
});
canvas.addEventListener('lostpointercapture', event => {
  if (gesture?.id === event.pointerId) gesture = null;
});
byId('world').addEventListener('click', openAtlas);
byId('mapBack').addEventListener('click', openAtlas);
byId('start').addEventListener('click', () => start());
byId('daily').addEventListener('click', () => start(true));
byId('shopOpen').addEventListener('click', () => setMode('shop'));
document.querySelectorAll('[data-upgrade]').forEach(button => button.addEventListener('click', () => buyUpgrade(button.dataset.upgrade)));
byId('special').addEventListener('click', special);
for (const kind of ['dash','ascend','descend']) {
  byId(kind).addEventListener('click', () => parkourAction(kind));
}
companionButtons.forEach(button => button.addEventListener('click', () => {
  if (companion === button.dataset.companion) return;
  quietPet();
  companion = button.dataset.companion;
  save('companion', companion);
  companionLabel();
  cover();
}));
byId('help').addEventListener('click', () => setMode('help'));
byId('pause').addEventListener('click', pause);
byId('resume').addEventListener('click', resume);
byId('home').addEventListener('click', showMenu);
for (const id of ['settings','pauseSettings']) {
  byId(id).onclick = () => setMode('settings');
}
function setSound(on) {
  audible = on;
  if (!on) quietPet();
  save('sound', on ? 'on' : 'off');
  audioReady();
  soundLabel();
  notes([523, 784]);
}
sound.addEventListener('click', () => {
  // A suspended browser needs a real gesture before it can play audio.
  setSound(sound.getAttribute('aria-pressed') !== 'true');
  sound.blur();
});
expand.hidden = !document.fullscreenEnabled;
expand.addEventListener('click', async () => {
  expand.blur();
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { expand.hidden = true; }
});
function expandLabel() {
  expand.setAttribute('aria-label', document.fullscreenElement ? t('Quitter le plein écran','Exit fullscreen') : t('Plein écran','Fullscreen'));
}
document.addEventListener('fullscreenchange', expandLabel);
expandLabel();
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (mode === 'story') {
    if (event.code === 'Escape') story.finish();
    else if (event.code === 'Space' || event.code === 'KeyP') {
      if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
      event.preventDefault(); story.toggle();
    }
    return;
  }
  if (mode === 'settings' || mode === 'help') {
    // Leave arrow keys, Space and Enter to the sliders and dialog controls.
    if (event.code === 'Escape' || event.code === 'KeyP') resume();
    return;
  }
  if (mode === 'atlas') {
    if (event.code === 'Escape') showMenu();
    return;
  }
  if (event.code === 'Escape' || event.code === 'KeyP') {
    if (mode === 'playing') pause();
    else if (mode === 'paused' || mode === 'shop') resume();
    else if (mode === 'over') showMenu();
  } else if (event.code === 'KeyE' && mode === 'playing' && game.duel) {
    event.preventDefault();
    special();
  } else if (['ShiftLeft', 'ShiftRight', 'KeyD'].includes(event.code) && mode === 'playing' && !game.duel) {
    event.preventDefault();
    parkourAction('dash');
  } else if ((['ArrowDown', 'KeyS'].includes(event.code) || event.code === 'KeyE' && (game.entryHouse || game.house)) && mode === 'playing' && !game.duel) {
    event.preventDefault();
    parkourAction('descend');
  } else if (['Space','ArrowUp','KeyW','KeyZ','Enter'].includes(event.code)) {
    if (event.target instanceof HTMLButtonElement && ['Space','Enter'].includes(event.code)) return;
    event.preventDefault();
    action();
  }
});
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause();
    if (mode === 'ready') quietPet();
  } else scheduleMenu();
  music.transport();
});
window.addEventListener('resize', resize);
refreshDay();
tourLabel();
drawGlobe(byId('worldIcon'));
drawMenuArt();
portraits();
cover();
scheduleMenu();
for (const id of ['kibbleIcon','shopKibble']) kibble(byId(id).getContext('2d'), 9, 7);
drone(byId('droneIcon').getContext('2d'), 11, 7);
music.scene(mode,game);
audioReady();
soundLabel();
companionLabel();
updateShop();
hud();
