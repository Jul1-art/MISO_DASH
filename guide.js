import { brushes } from './pixel.js';
import { glow } from './art.js';
import { t } from './i18n.js';

const ink = '#261d42', mint = '#73ffe1';
export function drawGlobe(canvas) {
  const {oval:o,box:b} = brushes(canvas.getContext('2d'));
  o(ink,11,11,11); o('#2973ac',11,11,9); o('#48c6ea',10,10,8);
  b('#b1f894',6,5,9,3); b('#60d67c',4,7,7,3); b('#348f68',6,10,5,2);
  b('#47b86a',10,11,7,4); b('#a3ec68',10,11,6,2); b('#45b66a',12,15,3,3);
  b('#fffbd4',6,6,3,1); b('#fffbd4',4,8,2,2); b('#fffbd4',17,8,1,2);
}

export function drawCard(ctx, x, y, t) {
  const {box:b,line:l,star:s} = brushes(ctx);
  ctx.save(); ctx.translate(Math.round(x),Math.round(y+1.8*Math.sin(t*4)));
  glow(ctx,0,0,20,'#7bfbdaae');
  b(ink,-11,-8,22,16); b('#ffd475',-9,-6,18,12); b('#fff3cb',-9,-6,18,9);
  for(const side of [-1,1]) l('#d78a52',side*9,-5,0,1,2);
  b('#c2405c',-3,-1,7,4);b('#ef5860',-2,-2,5,5);b('#ffcc89',-1,-1,2,1);
  s(mint,10,-7,2+Math.sin(t*4));s('#fff29a',-10,6,1);
  ctx.restore();
}

// The video files are real runs replayed by tools/capture.cjs. Keep the
// instructions outside the recording so language and device can change.
function lessons(touch) {
  const jump = touch ? t('Toucher','Tap') : t('↑ / Espace','↑ / Space');
  const dash = touch ? t('Glisser →','Swipe →') : t('Maj / D','Shift / D');
  const down = touch ? t('Glisser ↓','Swipe ↓') : '↓ / S';
  return [
    ['course', 'Paris', [
      [jump, t('Saute, puis saute à nouveau en vol.', 'Jump. Do it again in midair to double jump.')],
      [dash, t('Fonce au sol ou en plein saut.', 'Dash on the ground or in midair.')],
      [down, t('Plonge en vol ou glisse sur le toit.', 'Dive in midair or slide on a rooftop.')],
      ['Turbo', t('16 croquettes : turbo. 3 en vol : aimant.', 'Collect 16 to fly. Grab 3 in one jump for a magnet.')]
    ]],
    ['building', 'Tokyo', [
      [down, t('Entre par la rampe turquoise. Répète pour descendre.', 'Enter at the turquoise ramp. Repeat to go down.')],
      [touch ? t('Glisser ↑','Swipe ↑') : jump, t('Remonte d’un étage.', 'Go up one floor.')],
      [dash, t('Rejoins directement le toit.', 'Head straight back to the roof.')],
      [t('Courrier','Mail'), t('Une carte par ville : +5 croquettes et une vie (max. 20).', 'One postcard per city: +5 kibble and a life (max. 20).')]
    ]],
    ['duel', 'Shanghai', [
      [jump, t('Saute quand l’onde au sol se déclenche.', 'Jump as the shockwave starts.')],
      [t('Au sol','Stay low'), t('Laisse passer les tirs au-dessus de toi.', 'Let the shots pass overhead.')],
      ['Cockpit', t('Blindage ouvert ? Saute face à MAUS. Le tir est automatique.', 'Armor open? Jump to aim at MAUS. Miso fires automatically.')],
      [t('E / IEM','E / EMP'), t('À 100 %, brise le blindage. Contre juste avant l’impact.', 'At 100%, break the armor. Counter just before impact.')]
    ]]
  ];
}

// Seconds from the first frame of each take. Highlight the matching
// instruction on the media clock, also when scrubbing or watching at 0.5×.
const cues = [
  [[.77,1.45,0],[1.87,2.45,1],[3.92,4.21,0],[4.29,5.04,0]],
  [[.56,1.13,0],[1.25,1.85,0],[2.05,2.72,1],[3.57,4.22,1]],
  [[1.62,2.24,0],[2.3,4,1],[4,4.7,2],[4.86,5.6,2]]
];

export function createGuide(container) {
  const buttons = [...container.querySelectorAll('[data-guide]')];
  const body = container.querySelector('#lesson');
  const video = body.querySelector('video');
  const play = body.querySelector('#playClip'), speed = body.querySelector('#clipSpeed');
  const scrub = body.querySelector('#scrub'), error = body.querySelector('#clipError');
  let rate = 1, page = -1, frame, active, request, url;
  const highlight = () => {
    if (page < 0) return;
    const time = video.currentTime;
    const cue = cues[page].find(([start,end]) => time >= start && time < end);
    if (cue !== active) {
      active = cue;
      body.querySelectorAll('dt').forEach((el,i) => el.classList.toggle('cue',i === cue?.[2]));
    }
    if (video.duration) {
      scrub.value = Math.round(1000 * time / video.duration);
      scrub.style.setProperty('--fill', scrub.value / 10 + '%');
    }
  };
  function tick() {
    highlight();
    if (!video.paused && page >= 0) frame = requestAnimationFrame(tick);
  }
  const update = () => {
    play.dataset.paused = String(video.paused);
    play.title = video.paused ? t('Lire la vidéo','Play video') : t('Pause vidéo','Pause video');
    play.setAttribute('aria-label', play.title);
    speed.textContent = rate === 1 ? '1×' : t('0,5×','0.5×');
    speed.title = rate === 1 ? t('Ralenti','Slow motion') : t('Vitesse normale','Normal speed');
    speed.setAttribute('aria-label',speed.title);
  };
  const start = () => {
    video.defaultPlaybackRate = video.playbackRate = rate;
    // A browser can require a direct tap. Keep the play control available.
    video.play().catch(update);
  };
  play.onclick = () => video.paused ? start() : video.pause();
  video.onclick = play.onclick;
  video.onplay = () => { update(); cancelAnimationFrame(frame); tick(); };
  video.onpause = () => { update(); cancelAnimationFrame(frame); };
  video.onseeked = highlight;
  speed.onclick = () => {
    rate = rate === 1 ? .5 : 1;
    video.playbackRate = rate;
    update();
  };
  video.ontimeupdate = () => {
    if (!video.duration) return;
    scrub.setAttribute('aria-valuetext', Math.round(scrub.value / 10) + '%');
  };
  scrub.oninput = () => {
    if (video.duration) video.currentTime = video.duration * scrub.value / 1000;
  };
  function release() {
    request?.abort();
    cancelAnimationFrame(frame);
    video.onerror = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (url) URL.revokeObjectURL(url);
    url = null;
  }
  // Fetch just the selected short take. A blob is seekable even on static
  // servers with no byte ranges. Never let a late response replace a new tab.
  async function load(name, formats) {
    release();
    play.disabled = scrub.disabled = true;
    const ext = formats.shift();
    if (!ext) { error.hidden = false; return; }
    request = new AbortController();
    const {signal} = request;
    try {
      const res = await fetch(new URL(name + '.' + ext, import.meta.url), {signal});
      if (!res.ok) throw Error('Clip unavailable');
      const bytes = await res.arrayBuffer();
      if (signal.aborted) return;
      url = URL.createObjectURL(new Blob([bytes], {type:'video/' + ext}));
      video.onerror = () => { if (!signal.aborted) load(name, formats); };
      video.muted = true;
      video.src = url;
      play.disabled = scrub.disabled = false;
      start();
    } catch {
      if (!signal.aborted) load(name, formats);
    }
  }
  function select(i) {
    const [name, city, rows] = lessons(matchMedia('(pointer:coarse)').matches)[i];
    page = i;
    active = null;
    buttons.forEach((el,j) => el.setAttribute('aria-pressed', String(i === j)));
    body.querySelector('dl').innerHTML = rows.map(([key,line]) =>
      '<dt><kbd>'+key+'</kbd></dt><dd>'+line+'</dd>').join('');
    body.scrollTop = 0;
    body.querySelector('#clipLocation').textContent = city;
    video.setAttribute('aria-label', city + ' · ' + buttons[i].textContent);
    error.hidden = true;
    scrub.value = 0;
    scrub.style.setProperty('--fill', '0%');
    // Relative to this versioned module, including on the private deployment.
    const webm = !!video.canPlayType('video/webm; codecs="vp9"');
    load(name, webm ? ['webm','mp4'] : ['mp4','webm']);
    update();
  }
  buttons.forEach((el,i) => el.onclick = () => select(i));
  return {
    open() { rate = 1; select(0); },
    close() {
      page = -1;
      release();
    }
  };
}
