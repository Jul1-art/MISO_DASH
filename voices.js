import { meow } from './meow.js';
import { barks } from './bark.js';

// Both animals use embedded mono PCM. Decode on first contact, so even the
// first tap plays immediately, without a fetch or an async decoder callback.
const bank = new WeakMap();
function decode(ctx, pcm) {
  const bytes = atob(pcm);
  const buffer = ctx.createBuffer(1, bytes.length / 2, 16000);
  const data = buffer.getChannelData(0);
  for (let i = 0, j = 0; i < data.length; i++, j += 2) {
    const sample = bytes.charCodeAt(j) | (bytes.charCodeAt(j + 1) << 8);
    data[i] = (sample >= 32768 ? sample - 65536 : sample) / 32768;
  }
  return buffer;
}

// The softer call leads into a slightly louder answer. Keep them on one
// source: muting or switching companions also cancels the second syllable.
function doubleBark(ctx, first, second) {
  const pause = Math.round(.022 * first.sampleRate);
  const out = ctx.createBuffer(1, first.length + pause + second.length, first.sampleRate);
  const samples = out.getChannelData(0);
  samples.set(first.getChannelData(0));
  samples.set(second.getChannelData(0), first.length + pause);
  for (let i = 0; i < samples.length; i++) samples[i] *= i < first.length ? .78 : .89;
  return out;
}

export function petVoice(ctx,output,companion,variant=0) {
  let voices=bank.get(ctx);
  if(!voices){voices={};bank.set(ctx,voices);}
  const cat=companion==='cat',v=((variant|0)%3+3)%3;
  const source=ctx.createBufferSource();
  if(cat){
    source.buffer=voices.meow??=decode(ctx, meow);
    // Subtle changes of pace keep the same individual cat and natural vowels.
    source.playbackRate.value=[.945,1,.91][v];
  }else{
    const take = i => voices[i] ??= decode(ctx, barks[i]);
    source.buffer = v === 2 ? (voices.pair ??= doubleBark(ctx, take(1), take(0))) : take(v);
    source.playbackRate.value = [.96, 1, .985][v];
  }
  source.connect(output);
  source.start();
  return source;
}
