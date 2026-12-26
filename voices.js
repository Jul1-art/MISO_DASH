import { meow } from './meow.js';

// Cache the recorded mew and the three synthesized barks per AudioContext.
const bank = new WeakMap();
const turn = 2 * Math.PI;

function smooth(a,b,x) {
  const u = Math.max(0,Math.min(1,(x-a)/(b-a)));
  return u*u*(3-2*u);
}

// A pair of damped poles; opposite taps give zero response at DC and Nyquist.
// Retain the pole history as the jaw moves between vowels.
function formant(rate,width) {
  const r = Math.exp(-Math.PI*width/rate);
  let y1=0, y2=0;
  return (pulse,hz)=>{
    const angle = turn * Math.min(hz/rate,.44);
    const y = (1-r)*pulse + 2*r*Math.cos(angle)*y1 - r*r*y2;
    y2=y1; y1=y;
    return y;
  };
}

function bark(data,rate,variant,start,duration,pitch,level) {
  const a=formant(rate,420), b=formant(rate,580), c=formant(rate,690);
  const count=Math.round(rate*duration),offset=Math.round(rate*start);
  let seed=975+variant*31+offset,phase=0,last=0,before=0,flutter=0,wind=0,dc=0;
  const cutoff=1-Math.exp(-turn*90/rate);
  for(let i=0;i<count;i++) {
    const t=i/rate, u=i/(count-1);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    flutter+=Math.min(1,550/rate)*(noise-flutter);
    wind+=Math.min(1,15000/rate)*(noise-wind);
    // A little dog's 'wuff': a fast scoop up, rough voiced release, then
    // a soft puff of breath. The pitch falls faster than the air pressure.
    const jaw=smooth(.018,.18,u)*(1-smooth(.20,.68,u));
    const hz=(224+220*smooth(0,.18,u)-180*smooth(.20,.61,u)-92*smooth(.56,.91,u))
      *(1+.026*Math.sin(145*t)+.62*flutter);
    const env=smooth(0,.036,u)*(.43+.57*smooth(0,.14,u))*(1-.64*smooth(.25,.76,u))*(1-smooth(.55,1,u));
    const breath=.135+.21*smooth(.43,.85,u)+.16*(1-smooth(.04,.11,u));
    const throat=.18+.11*(1-jaw);
    phase+=turn*hz*pitch/rate;
    const sine=Math.sin(phase),open=.5+.5*Math.cos(phase);
    // The derivative of a rounded pulse train: no discontinuous saw edges.
    // Alternate strong and weak closures in the bark (a little subharmonic).
    const fold=open*open*open, rough=1+.31*Math.cos(phase*.5)+.12*Math.sin(232*t);
    const voiced=1-smooth(.47,.82,u);
    const pressure=3.8*sine*fold*fold*rough*voiced+breath*(noise*.65+wind);
    const pulse=pressure-before;
    before=last; last=pressure;
    const low=a(pulse,510+560*jaw);
    const middle=b(pulse,1010+830*jaw);
    const high=c(pulse,2640+450*jaw);
    const body=throat*sine*voiced;
    const voice=body+low+.78*middle+.46*high;
    // Remove the small low-frequency bias of the asymmetric vocal pulse
    // before applying the envelope, so each bark ends at exactly zero.
    const shaped=Math.tanh(voice*1.32);
    dc+=cutoff*(shaped-dc);
    data[offset+i]=env*level*(shaped-dc);
  }
}

function dogVoice(ctx,variant) {
  // The last bark has a smaller anticipatory yap.
  const duration=[.239,.204,.222][variant];
  const pitch=[1,1.135,.924][variant];
  const pickUp=variant===2 ? .198 : 0,rate=Math.min(ctx.sampleRate,48000);
  const buf=ctx.createBuffer(1,Math.ceil(rate*(pickUp+duration))+1,rate);
  const data=buf.getChannelData(0);
  if(pickUp)bark(data,rate,variant,0,.149,1.21,.72);
  bark(data,rate,variant,pickUp,duration,pitch,1);
  // Match call energy rather than peaks. The game's shared effects bus
  // attenuates this by a further 0.36 and owns the mute control.
  let power=0,peak=0;
  for(const v of data){power+=v*v;peak=Math.max(peak,Math.abs(v));}
  const gain=Math.min(.55/peak,.12*Math.sqrt(data.length/power));
  for(let i=0;i<data.length;i++)data[i]*=gain;
  return buf;
}

export function petVoice(ctx,output,companion,variant=0) {
  let voices=bank.get(ctx);
  if(!voices){voices={};bank.set(ctx,voices);}
  const cat=companion==='cat',v=((variant|0)%3+3)%3;
  const source=ctx.createBufferSource();
  if(cat){
    source.buffer=voices.meow??=meow(ctx);
    // Subtle changes of pace keep the same individual cat and natural vowels.
    source.playbackRate.value=[.945,1,.91][v];
  }else{
    source.buffer=voices[v]??=dogVoice(ctx,v);
  }
  source.connect(output);
  source.start();
  return source;
}
