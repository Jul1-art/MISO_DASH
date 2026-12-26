import { wrap } from './art.js';

export const cycleSeconds = 96;

const stages = [
  {phase: 0, sky: 'dawn'},
  {phase: .10, sky: 'day'},
  {phase: .30, sky: 'day'},
  {phase: .43, sky: 'sunset'},
  {phase: .52, sky: 'twilight'},
  {phase: .61, sky: 'night'},
  {phase: .87, sky: 'night'},
  {phase: 1, sky: 'dawn'}
];

function smoothstep(start, end, value) {
  const fraction = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return fraction * fraction * (3 - 2 * fraction);
}

export function daylight(time) {
  const phase = wrap(.38 + time / cycleSeconds, 1);
  const elevation = Math.sin(phase * Math.PI * 2);
  const next = stages.findIndex(stage => stage.phase > phase);
  const before = stages[next - 1];
  const after = stages[next];
  return {
    phase,
    night: 1 - smoothstep(-.22, .22, elevation),
    daylight: smoothstep(-.08, .55, elevation),
    warmth: smoothstep(-.22, .08, elevation) * (1 - smoothstep(.3, .88, elevation)),
    from: before.sky,
    to: after.sky,
    blend: smoothstep(before.phase, after.phase, phase)
  };
}
