import { translatePage } from './i18n.js';

// Independent of the save slots: switching language or handedness must not
// reinitialise the runner or affect a daily challenge's simulation.
export function settings({ save, onLanguage, onSound, onMix, sample }) {
  const el = id => document.getElementById(id);
  const root = document.documentElement;
  const panel = el('preferences');
  const pref = {musicVolume:100, fxVolume:100, hand:'right', swipe:'normal', edges:false};
  try {
    const data = JSON.parse(localStorage.getItem('miso.settings'));
    if (data) {
      for (const id of ['musicVolume','fxVolume']) {
        if (Number.isInteger(data[id]) && data[id] >= 0 && data[id] <= 100) pref[id] = data[id];
      }
      if (data.hand === 'left') pref.hand = 'left';
      if (['short','long'].includes(data.swipe)) pref.swipe = data.swipe;
      pref.edges = data.edges === true;
    }
  } catch { /* Private browsing: preferences still work for this session. */ }
  const persist = () => save('settings',JSON.stringify(pref));
  function groups() {
    root.dataset.controls = pref.hand;
    for (const button of panel.querySelectorAll('button')) {
      const {lang, hand, swipe} = button.dataset;
      button.setAttribute('aria-pressed', String(lang === root.lang || hand === pref.hand || swipe === pref.swipe));
    }
  }
  for (const button of panel.querySelectorAll('button')) {
    button.onclick = () => {
      const {lang, hand, swipe} = button.dataset;
      if (lang) {
        translatePage(lang);
        save('language',lang);
        onLanguage();
      } else {
        if (hand) pref.hand = hand;
        if (swipe) pref.swipe = swipe;
        persist();
      }
      groups();
    };
  }
  el('master').onchange = event => onSound(event.target.checked);
  el('edges').checked = pref.edges;
  el('edges').onchange = event => { pref.edges = event.target.checked; persist(); };
  function mix() {
    for (const id of ['musicVolume','fxVolume']) {
      const input = el(id);
      const level = pref[id] + '%';
      input.value = pref[id];
      input.style.setProperty('--fill',level);
      input.setAttribute('aria-valuetext',level);
      input.nextElementSibling.value = level;
    }
    onMix(pref.musicVolume, pref.fxVolume);
  }
  for (const id of ['musicVolume','fxVolume']) {
    el(id).oninput = event => {
      pref[id] = Number(event.target.value);
      mix();
      persist();
    };
  }
  el('fxVolume').onchange = sample;
  translatePage();
  groups();
  mix();
  return pref;
}
