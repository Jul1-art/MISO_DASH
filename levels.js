import { t } from './i18n.js';

// Distance is measured in metres. Each interception ends a leg; Moscow
// has two checkpoints before the final encounter on the last rooftop.
// Only cities with different English names need the optional last column.
const route = [
  ['Tokyo',         35.68, 139.69,  200, 0],
  ['Séoul',         37.57, 126.98,  230, 0, 'Seoul'],
  ['Pékin',         39.91, 116.39,  250, 0, 'Beijing'],
  ['Shanghai',      31.23, 121.47,  280, 1],
  ['Hong Kong',     22.32, 114.17,  300, 0],
  ['Singapour',      1.29, 103.85,  320, 0, 'Singapore'],
  ['Sydney',       -33.87, 151.21,  350, 1],
  ['Agra',          27.18,  78.01,  380, 0],
  ['Dubaï',         25.20,  55.27,  400, 1, 'Dubai'],
  ['Le Caire',      30.04,  31.24,  420, 0, 'Cairo'],
  ['Rome',          41.90,  12.50,  450, 0],
  ['Paris',         48.86,   2.35,  480, 1],
  ['Londres',       51.51,  -0.13,  500, 0, 'London'],
  ['New York',      40.71, -74.01,  550, 1],
  ['San Francisco', 37.77,-122.42,  580, 0],
  ['Mexico',        19.43, -99.13,  600, 1, 'Mexico City'],
  ['Brasília',     -15.79, -47.88,  640, 0],
  ['Rio de Janeiro',-22.91,-43.17,  700, 1],
  ['Berlin',        52.52,  13.40,  800, 2],
  ['Moscou',        55.75,  37.62, 1200, 3, 'Moscow']
];
export const levels = route.map(([fr,lat,lon,meters,bosses,en = fr],index) => ({
  index, get name() { return t(fr, en); }, lat, lon, meters, bosses,
  seed: Math.imul(0x9e3779b1, index + 71) >>> 0,
  pace: Math.floor(index * 1.7) + (index === 19 ? 13 : 0),
  difficulty: index / (route.length - 1)
}));

// Records use city indices, independent of distance records in free play.
export const maxLives = 20;
export function loadTour() {
  const tour = {index:0, lives:maxLives, times:{}, cards:[]};
  try {
    const data = JSON.parse(localStorage.getItem('miso.tour'));
    if (!data) return tour;
    if (Number.isInteger(data.index) && levels[data.index]) tour.index = data.index;
    if (Number.isInteger(data.lives) && data.lives >= 0 && data.lives <= maxLives) tour.lives = data.lives;
    for (const {index} of levels) {
      const t = data.times?.[index];
      if (Number.isSafeInteger(t) && t > 0) tour.times[index] = t;
      if (Array.isArray(data.cards) && data.cards.includes(index)) tour.cards.push(index);
    }
  } catch { /* Storage can be unavailable in a private browser session. */ }
  return tour;
}
