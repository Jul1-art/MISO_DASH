import { t } from './i18n.js';
import { cut, stage } from './storyArt.js';

// Each shot runs for two bars. No simulation, input or timer from the run
// is active until finish() hands control back to the selected game mode.
function script(){
  return [
    ['Tokyo',t('Ce soir, Miso a préparé un festin pour la fête des lanternes !','Tonight, Miso made a feast for the lantern festival!')],
    ['MAUS',t('Des croquettes ! Mes drones, rapportez-moi tout le bol !','Kibble! Drones, bring me the whole bowl!')],
    [t('Mochi le lapin','Mochi the bunny'),t('Oh non, Miso ! Ils emportent notre dîner !','Oh no, Miso! They’re taking our dinner!')],
    ['Miso',t('Je vais griller leurs circuits et défier MAUS !','I’ll zap those drones and take on MAUS!')],
    ['Miso',t('Gardez-moi une place ! Je ramène les croquettes !','Save me a seat! I’ll bring the kibble back!')]
  ];
}

export function createStory({pauseSound,chime,voice}){
  const el=id=>document.getElementById(id);
  const screen=el('story'),pause=el('storyPause'),progress=screen.querySelector('i');
  const cues=[[.73,[784,988,1175]],[cut+1.6,[294,147]],[cut*2+1.42,[523,659]],
    [cut*2+2.15,[659,784,988]],[cut*3+1.28,null],[cut*4+1.22,[784,1175]],[cut*4+1.83,[988,1175,1568]]];
  let draw,next,lines,cat,shot,time,paused,prev,frame,cue;
  function display(){
    const i=Math.min(lines.length-1,Math.floor(time/cut));
    if(i!==shot){
      shot=i;
      screen.dataset.shot=i;
      el('speaker').textContent=lines[i][0];el('storyLine').textContent=lines[i][1];
    }
    progress.style.transform='scaleX('+time/(cut*lines.length)+')';
    draw(time,cat);
  }
  function tick(now){
    if(!next || paused || document.hidden)return;
    if(prev!==null)time+=Math.min(.12,(now-prev)/1000);
    prev=now;
    if(time>=cut*lines.length)return finish();
    if(cue<cues.length && time>=cues[cue][0]){
      const notes=cues[cue++][1];
      if(notes)chime(notes);else voice();
    }
    display();
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    prev=null;
    pause.setAttribute('aria-label',paused?t('Reprendre','Resume'):t('Pause','Pause'));
    screen.classList.toggle('paused',paused);
    if(!paused&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function open(isCat,callback){
    lines=script();cat=isCat;next=callback;
    time=cue=0;shot=-1;paused=false;
    draw=stage(el('storyPicture'));
    display();schedule();
  }
  function finish(){
    if(!next)return;
    cancelAnimationFrame(frame);
    const done=next;next=null;draw=null;
    done();
  }
  function toggle(){
    if(!next)return;
    paused=!paused;pauseSound(paused);schedule();
  }
  window.addEventListener('resize',()=>{if(next&&paused)display();});
  document.addEventListener('visibilitychange',()=>{if(next)schedule();});
  pause.onclick=toggle;el('storySkip').onclick=finish;
  return {open,finish,toggle};
}
