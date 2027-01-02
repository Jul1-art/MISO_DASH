import { t } from './i18n.js';

// Six shots, two 4/4 bars each at 128 BPM. Resolve both the current language
// and the selected animal on every opening, including a replay from the menu.
const cut = 3.75;
function script() {
  return [
    ['Tokyo', t('Une fête. Des amis. Un festin.', 'A festival. Friends. A feast.')],
    ['Miso', t('La soirée s’annonce parfaite…', 'The perfect night begins…')],
    ['MAUS', t('Jusqu’à l’arrivée d’un invité surprise.', 'Until an unexpected guest drops in.')],
    [t('Mochi le lapin', 'Mochi the bunny'), t('Hé ! Rendez les croquettes !', 'Hey! Bring our kibble back!')],
    ['Miso', t('Pas touche à mes amis !', 'Leave my friends alone!')],
    ['Miso', t('Vingt villes. Un dîner à sauver.', 'Twenty cities. One dinner to save.')]
  ];
}

export function createStory() {
  const el = id => document.getElementById(id);
  const screen = el('story'), video = el('storyPicture'), pause = el('storyPause');
  const caption = screen.querySelector('.caption'), progress = screen.querySelector('.reelTrack i');
  let next, lines, shot, frame, paused, fallback, attempt = 0;

  // Media time is the only clock. Buffering, background tabs and seeks cannot
  // move subtitles ahead of a frame or start a run before playback ends.
  function display() {
    if (!next) return;
    const time = video.currentTime;
    const i = Math.min(lines.length - 1, Math.floor(time / cut));
    if (i !== shot) {
      screen.dataset.shot = shot = i;
      el('speaker').textContent = lines[i][0];
      el('storyLine').textContent = lines[i][1];
    }
    progress.style.transform = 'scaleX(' + Math.min(1, time / (cut * lines.length)) + ')';
  }
  function tick() {
    cancelAnimationFrame(frame);
    display();
    if (next && !video.paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function button() {
    const stopped = video.paused || paused;
    screen.classList.toggle('paused', stopped);
    pause.setAttribute('aria-label', stopped ? t('Reprendre', 'Resume') : t('Pause', 'Pause'));
  }
  function play() {
    if (!next || paused || document.hidden) return;
    const id = ++attempt;
    video.play().catch(error => {
      // A new source, a manual pause or a skip cancels a pending play().
      if (id !== attempt || error.name === 'AbortError') return;
      if (error.name === 'NotSupportedError') return failed();
      // Some browsers demand another user gesture after switching codecs.
      paused = true;
      button();
    });
    button();
  }
  function toggle() {
    if (!next) return;
    paused = !video.paused;
    if (paused) {
      attempt++;
      video.pause();
      button();
    } else play();
  }
  function load(file) {
    fallback = file === 'intro.mp4';
    // The MP4 has French captions baked in; don't obscure them with a
    // second text layer. The primary WebM clips have no burned-in text.
    caption.hidden = fallback;
    screen.classList.add('loading');
    video.src = new URL(file, import.meta.url).href;
    if (paused || document.hidden) video.load();
    else play();
  }
  function failed() {
    if (!next) return;
    if (!fallback) load('intro.mp4');
    else finish(false); // No supported codec or offline: still allow the run.
  }
  function open(isCat, volume, callback) {
    next = callback;
    lines = script();
    shot = -1;
    paused = false;
    video.volume = volume;
    video.muted = volume === 0;
    const webm = video.canPlayType('video/webm; codecs="vp9, opus"');
    load(webm ? (isCat ? 'cat-intro.webm' : 'dog-intro.webm') : 'intro.mp4');
    display();
  }
  function finish(viewed = true) {
    if (!next) return;
    const done = next;
    next = null;
    attempt++;
    cancelAnimationFrame(frame);
    video.pause();
    video.removeAttribute('src');
    video.load(); // Cancel any outstanding byte ranges and release the decoder.
    done(viewed);
  }

  video.onloadeddata = () => {
    if (!next) return;
    screen.classList.remove('loading');
    display();
  };
  video.onplaying = () => { button(); tick(); };
  video.onpause = () => { button(); tick(); };
  video.ontimeupdate = video.onseeked = display;
  video.onended = () => { if (video.ended) finish(); };
  video.onerror = () => { if (video.error) failed(); };
  document.addEventListener('visibilitychange', () => {
    if (!next || paused) return;
    if (document.hidden) video.pause();
    else play();
  });
  pause.onclick = video.onclick = toggle;
  el('storySkip').onclick = () => finish();
  return {open, finish, toggle};
}
