// "Correspondances" — original score for Miso Dash. The same pocket
// carries a brighter harmony over the roofs and a minor ostinato for MAUS.
// Numbers represent MIDI pitches, not indices into an external sound bank.
const chords = [
  [34,53,57,60,62], [36,55,58,62,64], [33,52,55,60,64], [38,53,57,60,64],
  [31,53,57,58,62], [36,52,55,58,62], [29,52,55,57,60], [33,52,55,60,64],
  [34,53,57,60,62], [38,53,57,60,64], [36,52,55,58,62], [33,52,55,60,64],
  [31,53,57,58,62], [33,52,55,60,64], [34,53,57,60,62], [36,52,55,58,62]
];
// Each entry is [sixteenth, pitch, length]. Leave breathing room for pickups.
const themes = [
  [[2,69,2],[5,72,1],[7,74,3],[12,77,2]],
  [[1,76,4],[7,74,1],[10,72,3]],
  [[0,67,2],[4,69,1],[6,72,4],[12,76,2]],
  [[2,74,6],[11,69,2],[14,65,2]],
  [[3,67,2],[6,69,1],[8,70,2],[11,74,4]],
  [[1,72,3],[6,67,1],[8,64,3],[13,67,1]],
  [[0,69,5],[7,72,2],[11,76,2],[14,72,2]],
  [[2,67,4],[10,64,1],[13,69,2]]
];
const pursuit = [[38,53,57,60,64],[34,53,57,60,62],[31,53,55,58,62],[33,52,55,60,64]];
const tau = Math.PI * 2;

// Build short, reusable one-shots in memory. Smooth attack and exponential
// tails avoid clicks even when the transport changes gear during a fight.
function voice(ctx,kind,note) {
  const sec = {kick:.39,rim:.24,hat:.085,open:.24,bass:.63,keys:1.95,lead:1.4,bell:1.05}[kind];
  const hz = 440 * 2 ** ((note - 69) / 12);
  const rate = ctx.sampleRate, buffer = ctx.createBuffer(1,Math.ceil(rate*sec),rate);
  const data = buffer.getChannelData(0);
  let seed=71467,prev=0,lp=0;
  for(let i=0;i<data.length;i++) {
    const t=i/rate, a=tau*t*hz;
    let value;
    if(kind==='kick') {
      value=Math.sin(tau*(52*t+2.26*(1-Math.exp(-t*65))))*Math.exp(-t*12);
    } else if(kind==='hat'||kind==='open'||kind==='rim') {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      lp+=.49*(noise-lp);
      value=kind==='rim' ? (.42*Math.sin(tau*195*t)*Math.exp(-t*24)+lp*Math.exp(-t*20)) :
        (noise-prev)*Math.exp(-t*(kind==='hat'?68:23))*.6;
      prev=noise;
    } else if(kind==='bass') {
      value=(.66*Math.sin(a)+.21*Math.sin(2*a)+.1*Math.sin(3*a)*Math.exp(-12*t))*Math.exp(-t*3);
    } else if(kind==='keys') {
      const tine=1.4*Math.exp(-t*8)*Math.sin(a*2.003);
      value=(.54*Math.sin(a+tine)+.24*Math.sin(a*1.002)+.13*Math.sin(a*2))*Math.exp(-t*2.75);
    } else if(kind==='lead') {
      const vibrato=.09*Math.sin(t*30)*Math.min(1,t*4);
      value=(.59*Math.sin(a+vibrato)+.18*Math.sin(2*a+vibrato)+.14*Math.sin(a*.997))*Math.exp(-t*2.4);
    } else value=(.7*Math.sin(a)+.22*Math.sin(a*3.01)*Math.exp(-t*9))*Math.exp(-t*6);
    const attack=kind==='lead'?.019:kind==='keys'?.009:kind==='bass'?.004:.0015;
    data[i]=value*Math.min(1,t/attack,(sec-t)/.02);
  }
  return buffer;
}

export class Soundtrack {
  constructor() {this.samples=new Map();this.musicLevel=1;this.fxLevel=1;}
  volumes(score, effects) {
    this.musicLevel=score/100;
    this.fxLevel=effects/100;
    if (!this.ctx) return;
    const now=this.ctx.currentTime;
    this.fx.gain.setTargetAtTime(this.enabled ? .36*this.fxLevel : 0,now,.012);
    if(this.cue) this.mix.gain.setTargetAtTime((this.home?.45:.67)*this.musicLevel,now,.02);
  }
  connect(ctx) {
    if(this.ctx) return;
    this.ctx=ctx;
    this.fx=ctx.createGain();this.fx.gain.value=0;this.fx.connect(ctx.destination);
    // A suspended mobile context has no advancing clock. Wait for the
    // browser to unlock it before scheduling any part of the score.
    ctx.addEventListener('statechange',()=>this.transport());
  }
  scene(mode,game) {
    this.mode=mode;this.game=game;
    this.transport();
  }
  enable(on) {
    this.enabled=on;
    if(this.ctx)this.fx.gain.setTargetAtTime(on ? .36*this.fxLevel : 0,this.ctx.currentTime,.01);
    this.transport();
  }
  transport() {
    const ctx=this.ctx;
    if(!ctx)return;
    const active=this.enabled && !document.hidden && ctx.state==='running';
    const scene=this.mode==='settings' ? 'ready' : this.mode;
    const cue=active && (scene==='playing'||scene==='ready'||scene==='story') ? scene : null;
    if(cue===this.cue)return;
    this.cue=cue;
    const now=ctx.currentTime;
    // Retire the previous mix, including pre-scheduled notes and delay
    // returns. The menu should never leak into the first seconds of a run.
    if(this.timer){
      clearInterval(this.timer);this.timer=null;
      const mix=this.mix,delay=this.send;
      mix.gain.setTargetAtTime(0,now,.035);
      setTimeout(()=>{delay.disconnect();mix.disconnect();},210);
    }
    if(!cue)return;
    const home=cue==='ready';
    this.mix=ctx.createGain();this.mix.gain.value=0;this.mix.connect(ctx.destination);
    this.mix.gain.setTargetAtTime((home?.45:.67)*this.musicLevel,now,.12);
    this.send=ctx.createDelay(1);this.send.delayTime.value=home?.459:.357;
    const echo=ctx.createGain(),highcut=ctx.createBiquadFilter();
    highcut.frequency.value=2900;echo.gain.value=.19;
    this.send.connect(highcut).connect(echo).connect(this.mix);
    echo.connect(this.send);
    if(this.lastGame!==this.game || this.lastCue!==cue){
      this.lastCue=cue;
      this.step=0;this.lastGame=this.game;this.fighting=false;this.home=home;
    }
    this.next=now+.06;
    this.timer=setInterval(()=>this.pump(),40);
    this.pump();
  }
  // Schedule short phrases against the audio clock, independent of frames.
  pump() {
    const now=this.ctx.currentTime;
    if(this.next<now)this.next=now+.02;
    while(this.next<now+.16) {
      if(this.cue==='story'){
        const beat=15/128;
        this.lanterns(this.step++,this.next,beat);
        this.next+=beat;
        continue;
      }
      const boss=!this.home && !!this.game.duel;
      if(boss!==this.fighting){this.step=0;this.fighting=boss;}
      const beat=15/(this.home?98:boss?147:126);
      if(this.home)this.rooftop(this.step++,this.next,beat);
      else this.arrange(this.step++,this.next,beat,boss);
      this.next+=beat;
    }
  }
  note(kind,n,at,gain,duration,pan=0,wet=false) {
    const c=this.ctx, id=kind+n;
    if(!this.samples.has(id))this.samples.set(id,voice(c,kind,n));
    const src=c.createBufferSource(),volume=c.createGain(),balance=c.createStereoPanner();
    src.buffer=this.samples.get(id);
    balance.pan.value=pan;
    volume.gain.setValueAtTime(gain,at);
    volume.gain.setTargetAtTime(0,at+duration,.024);
    src.connect(volume).connect(balance).connect(this.mix);
    if(wet) balance.connect(this.send);
    src.start(at); src.stop(at+duration+.16);
  }
  // Lanterns: two bars per cut. The five-note call is answered an octave
  // lower in the cockpit, then picked up by the festival drums on the run.
  lanterns(step,at,beat){
    const bar=Math.floor(step/16)%10,s=step%16;
    const root=[38,43,35,33,35,38,43,45,38,45][bar];
    if(s===0||s===10){
      this.note('bass',root,at,.17,beat*4);
      for(const [i,dy] of [12,19,26].entries())this.note('keys',root+dy,at+.025*i,.105,beat*6,(i-1)*.25,true);
    }
    if(s%4===0 || s===14){
      const a=[74,76,78,81,83],id=s===14?4:s/4;
      const key=a[bar%2?4-id:id]-(bar===2||bar===3?12:0);
      this.note(bar<2||bar===5?'bell':'lead',key,at,.105,beat*(id===4?1:2.8),-.12,true);
    }
    if(!s || bar>=6&&s===8 || bar>=8&&s%4===0)this.note('kick',0,at,.26,.31);
    if(s===6||s===12||bar>=8&&s%4===2)this.note('rim',0,at,.13,.17,.12);
  }
  // A quieter title variation of the rooftop theme: roll the piano voicings,
  // leave the high register to the bells and let the bass breathe.
  rooftop(step,at,beat) {
    const bar=Math.floor(step/16)%16,s=step%16;
    const [root,...keys]=chords[bar];
    if(!s||s===10){
      this.note('bass',root+(s?12:0),at,.18,beat*(s?2:4));
      keys.forEach((n,i)=>this.note('keys',n,at+i*.024,s?.062:.104,beat*(s?4:8),i%2?.28:-.28,true));
    }
    if(s===6||s===14)this.note('keys',keys[s===6?2:1]+12,at,.056,beat*2,.35,true);
    if((bar%8)<6){
      for(const [tick,n,len] of themes[bar%8])if(tick===s)
        this.note(bar<8?'bell':'lead',n,at,.096,beat*len,-.09,true);
    }
    if(bar%8!==7){
      if(s===0||s===10)this.note('kick',0,at,.135,.29);
      if(s===4||s===12)this.note('rim',0,at,.098,.18);
      if(s%4===2)this.note('hat',0,at,.031,.08,.23);
    }
  }
  arrange(step, at, beat, boss) {
    const bar=Math.floor(step/16)%32, s=step%16;
    const [root,...keys]=boss?pursuit[bar%4]:chords[bar%16];
    const turbo=!!this.game.boost, hush=!!this.game.house&&!boss;
    const hit=(type,vol,pan=0)=>this.note(type,0,at,vol,.32,pan);
    if((boss?[0,4,8,10,12]:[0,6,10]).includes(s) || s===14 && bar%2)hit('kick',.36);
    if(s===4 || s===12)hit('rim',.2);
    if(!hush && (s%2===0||turbo||boss))hit(s===14?'open':'hat',s%4===2?.063:.027,s%4===2?.28:-.19);
    if((boss?[0,3,6,8,11,14]:[0,3,6,10,14]).includes(s)) {
      this.note('bass',root+(s===3?12:s===14?7:0),at+.008,.265,beat*(s===3||s===14?1.1:2.4));
    }
    if((boss?[0,6,10,14]:[0,7,12]).includes(s))keys.forEach((n,i)=>{
      this.note('keys',n,at+.005*i,s===0?.094:.068,beat*(boss?1.5:s===0?5:2),i%2?.34:-.34,true);
    });
    if(boss||turbo||bar%16>=8) {
      if(s%2===1)this.note('bell',keys[(s>>1)%4]+12,at+.006,.072,beat*1.5,s%4===1?.5:-.5,true);
    }
    if(!boss && bar%16<8) {
      for(const [tick,pitch,len] of themes[bar%8]) if(s===tick)
        this.note(bar>=16||hush?'bell':'lead',pitch,at+.012,hush?.09:.119,len*beat,-.07,true);
    }
    if(boss && [1,5,7,12].includes(s))this.note('lead',keys[s===1?1:s===7?2:3]+12,at,.12,beat*1.9,.08,true);
  }
}
