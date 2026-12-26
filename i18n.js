// Gameplay modules also run in Node for the level checks. Keep DOM work
// inside translatePage, and default to French when storage is unavailable.
let current = 'fr';
try { if (localStorage.getItem('miso.language') === 'en') current = 'en'; } catch {}
export const t = (fr, en) => current === 'en' ? en : fr;

// Translate only the caption, preserving child canvases, icons and counters.
// Retain the initial French text so the switch works without a page reload.
const labels = [];
export function translatePage(lang = current) {
  current = lang === 'en' ? 'en' : 'fr';
  document.documentElement.lang = current;
  document.title = t('Miso Dash · Tour du monde', 'Miso Dash · World Tour');
  if (!labels.length) {
    for (const el of document.querySelectorAll('[data-en]')) {
      const text = [...el.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.data.trim());
      labels.push([text, text.data, el.dataset.en]);
    }
    for (const el of document.querySelectorAll('[data-en-label]')) {
      const attr = el.getAttributeNode('aria-label');
      labels.push([attr, attr.value, el.dataset.enLabel]);
    }
  }
  for (const [node, fr, en] of labels) node.nodeValue = t(fr, en);
}
