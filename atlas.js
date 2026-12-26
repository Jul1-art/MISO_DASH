import {layer,wrap} from './art.js';
import {brushes} from './pixel.js';
import {postcard} from './landmarks.js';
import {geography,project,WIDTH,HEIGHT} from './terrain.js';
import {flyer} from './voyage.js';
import {seaPlate,currents} from './tides.js';
import {t} from './i18n.js';

// Offset the numbered badges in crowded areas, with short leaders to the
// true coordinates. Distances between centres also allow for touch input.
const stops=[[824,128],[773,100],[713,93],[772,156],[718,189],[686,241],[821,322],
  [625,155],[571,188],[517,173],[470,138],[410,138],[391,78],[264,132],[120,144],
  [178,193],[289,259],[350,300],[455,68],[529,82]];
const ink='#1a2148';

// Control points bend longer flights around headlands. Index = arrival.
const bends={3:[715,145],6:[787,225],7:[592,366],13:[311,56],14:[179,81],
  16:[240,200],18:[311,155]};
function route(ctx,i,color){
  const [x,y]=stops[i-1],[u,v]=stops[i];
  const [a,b]=bends[i]||[(x+u)/2,(y+v)/2-10];
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(a,b,u,v);
  ctx.lineCap='round';ctx.setLineDash([3,7]);
  ctx.strokeStyle='#132349b0';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();ctx.setLineDash([]);
}
function ocean(map,w,h,levels,visited) {
  const ctx=seaPlate(w,h),{box:b,line:l}=brushes(ctx);
  ctx.translate(Math.round((w-WIDTH)/2),Math.round((h-HEIGHT)/2));
  ctx.drawImage(map,0,0);
  for(let i=1;i<stops.length;i++)route(ctx,i,visited.has(i-1)&&visited.has(i)?'#64ffd4':'#fff4d3');
  stops.forEach(([u,v],i)=>{
    const [x,y]=project(levels[i].lon,levels[i].lat);
    l('#1a2148ba',x-1,y-1,u-1,v-1,3);l('#ffdfa5',x,y,u,v);
    b(ink,x-2,y-2,6,6);b('#fff4be',x,y,2,2);
  });
  return ctx.canvas;
}

// Each landing has a clear spot for the biplane, including in western
// Europe and around the Sea of Japan. Avoid covering the next stop.
const parking=[[850,174],[809,49],[706,36],[827,191],[715,143],[631,220],[848,270],
  [636,106],[573,135],[520,224],[459,193],[350,143],[392,28],[321,158],[65,142],
  [125,211],[233,275],[373,347],[455,23],[529,31]];

// A light cut-paper border, one pixel around the moving silhouette.
// Build it by dilation on a tiny transparent sprite, not on the whole map.
const plane=layer(56,42),decal=layer(56,42);
function pilotSticker(ctx,x,y,time,right,pilot){
  plane.clearRect(0,0,56,42);
  flyer(plane,28,20,time,right?1:-1,pilot);
  decal.clearRect(0,0,56,42);
  for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1],[0,2]])decal.drawImage(plane.canvas,dx,dy);
  decal.globalCompositeOperation='source-in';
  decal.fillStyle='#fff6d8';decal.fillRect(0,0,56,42);
  decal.globalCompositeOperation='source-over';decal.drawImage(plane.canvas,0,0);
  ctx.drawImage(decal.canvas,x-28,y-20);
}
function position(time,index,from,start){
  const [x,y]=from,[u,v]=parking[index];
  const duration=Math.min(1.12,.4+Math.hypot(x-u,y-v)/800);
  const t=Math.max(0,Math.min(1,(time-start)/duration)),s=t*t*(3-2*t);
  const lift=Math.min(80,Math.max(0,Math.min(y,v)-21),Math.hypot(x-u,y-v)*.28);
  return [x+(u-x)*s,y+(v-y)*s-lift*4*s*(1-s)];
}
function animate(ctx,time,index,from,start,pilot){
  currents(ctx,time);
  if(index)route(ctx,index,'#ffcc45');
  const [x,y]=position(time,index,from,start),[u,v]=parking[index];
  const right=u===from[0]?u<440:u>from[0];
  const {box:b}=brushes(ctx);
  for(let i=1;i<10;i++){
    const [a,c]=position(time-i*.026,index,from,start);
    if(Math.hypot(x-a,y-c)>24)b(i>5?'#b9f6ff80':'#fff7c6',a,c+2,5-i*.36,3-i*.2);
  }
  pilotSticker(ctx,Math.round(x),Math.round(y+Math.sin(time*3)*2),time,right,pilot);
}

const arrow='<svg viewBox="0 0 12 16" aria-hidden="true"><path fill="currentColor" d="M7 0h5v3H9v3H6v4h3v3h3v3H7v-2H5v-2H3v-2H1V6h2V4h2V2h2z"/></svg>';
const heart='<svg viewBox="0 0 16 14" aria-hidden="true"><path fill="#fc6268" d="M2 0h4v2h4V0h4v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2V8H0V2h2z"/><path fill="#ffe8bd" d="M2 2h3v2H4v2H2z"/></svg>';
const flag='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="#ffcf57" d="M0 0h2v16H0zM3 1h12v9H3z"/><path fill="#fff4c9" d="M3 1h3v3H3zm6 0h3v3H9zM6 4h3v3H6zm6 0h3v3h-3zM3 7h3v3H3zm6 0h3v3H9z"/></svg>';
const loupe='<svg viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M3 0h8v2h2v2h1v6h-2v1h2v2h2v2h2v3h-3v-2h-2v-2h-2v-2h-1v2H4v-1H2v-2H0V3h2V2h1zM4 2v2H2v6h2v2h6v-2h2V4h-2V2z"/><path fill="currentColor" d="M4 6h6v2H4z"/><path class="at-plus" fill="currentColor" d="M6 4h2v6H6z"/></svg>';
const stamp='<svg viewBox="0 0 84 44" aria-hidden="true">'+
  '<g stroke="currentColor" stroke-width="1.5" fill="none"><circle cx="61" cy="22" r="21"/><circle cx="61" cy="22" r="17"/>'+
  '<path d="M1 14q6-4 12 0t12 0t12 0t12 0M1 21q6-4 12 0t12 0t12 0t12 0M1 28q6-4 12 0t12 0t12 0t12 0"/></g>'+
  '<path fill="currentColor" d="M52 17h4v5h-4zM57 13h4v6h-4zM63 13h4v6h-4zM68 17h4v5h-4zM56 25h2v-2h2v-2h4v2h2v2h2v5h-4v-1h-4v1h-4z"/></svg>';
const label=i=>String(i+1).padStart(2,'0');
export function createAtlas(container, levels, onPlay, onBack) {
  container.setAttribute('role','dialog');
  container.setAttribute('aria-modal','true');
  container.setAttribute('aria-labelledby','atlasTitle');
  container.innerHTML=
    '<div class="at-heading"><button id="atlasBack">'+arrow+'<span></span></button>'+
    '<h2 id="atlasTitle"></h2><div class="at-stats">'+flag+'<span id="atlasScore"></span>'+heart+'<span id="atlasLives"></span></div></div>'+
    '<div class="at-main"><div id="atlasSea"><div class="at-sheet"><canvas aria-hidden="true"></canvas><div class="at-pins" role="group"></div></div><span id="atlasHint" aria-hidden="true" hidden></span>'+
    '<button id="atlasZoom" aria-pressed="false">'+loupe+'</button></div>'+
    '<div id="atlasIndex" role="group"></div></div>'+
    '<div class="at-footer"><div class="at-ticket"><button id="atlasPrev">'+arrow+'</button>'+
    '<div class="at-print"><canvas id="atlasArt" width="448" height="192" aria-hidden="true"></canvas>'+
    '<span id="atlasStamp" role="img" hidden>'+
      '<svg viewBox="0 0 18 15"><path fill="#322343" d="M0 0h18v15H0z"/><path fill="#ffe7aa" d="M1 1h16v12H1z"/>'+
      '<path fill="#ec6253" d="M1 2h2v2H1zM5 2h2v2H5zM9 2h2v2H9zM13 2h2v2h-2z"/>'+
      '<path fill="#299e94" d="M3 6h5v5H3z"/><path fill="#925270" d="M10 7h5v1h-5zM10 10h4v1h-4z"/></svg></span></div>'+
    '<div class="at-city" aria-live="polite" aria-atomic="true"><div id="atlasNumber"></div><h3 id="atlasCity"></h3><div id="atlasStats"></div></div>'+
    '<div class="at-strip" aria-hidden="true">'+stamp+'</div>'+
    '<button id="atlasNext">'+arrow+'</button></div>'+
    '<div class="at-actions"><button id="atlasRandom"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ce94b6" d="M2 6h20v14h-2v2H4v-2H2z"/><path fill="#fff3cc" d="M2 4h2V2h16v2h2v12h-2v2H4v-2H2z"/><path fill="#c44464" d="M5 5h4v3H5zm10 0h4v3h-4zm-5 4h4v3h-4zm-5 4h4v3H5zm10 0h4v3h-4z"/></svg><span></span></button><button id="atlasToggle" aria-controls="atlasIndex" aria-expanded="false"><svg viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M0 0h6v6H0zM8 0h6v6H8zM0 8h6v6H0zM8 8h6v6H8z"/></svg><span></span></button>'+
    '<button id="atlasPlay"><svg viewBox="0 0 12 16" aria-hidden="true"><path fill="currentColor" d="M0 0h3v2h3v2h3v2h3v4H9v2H6v2H3v2H0z"/></svg><span></span></button></div></div>';
  const get=id=>container.querySelector('#atlas'+id);
  const sea=get('Sea'), chart=sea.querySelector('canvas'),ctx=chart.getContext('2d');
  let selected=0,completed=new Set(),collected=new Set(),refill=false,frame,plate,map,openList=false;
  let plateWidth,plateHeight;
  let elapsed=0,last=0,from=parking[0],start=-2,pilot='dog';
  const pins=[],rows=[];
  const narrow=matchMedia('(max-aspect-ratio:1/1)');
  function toggleList(value){
    hint.hidden=true;openList=value;
    container.classList.toggle('at-list',value);
    get('Toggle').querySelector('span').textContent=value?t('Carte','Map'):t('Villes','Cities');
    get('Toggle').setAttribute('aria-expanded',value);
    if(value)scrollToSelection();
  }
  // Place the name above or below the marker inside the visible area,
  // independent of the image's zoom. The label never captures a tap.
  const hint=get('Hint');
  function showHint(i){
    const rect=pins[i].getBoundingClientRect(),frame=sea.getBoundingClientRect();
    hint.textContent=levels[i].name;hint.hidden=false;
    const x=rect.left+rect.width/2-frame.left-hint.offsetWidth/2;
    hint.style.left=Math.max(5,Math.min(sea.clientWidth-hint.offsetWidth-6,x))+'px';
    const y=rect.top-frame.top-hint.offsetHeight-13;
    hint.style.top=(y>5?y:rect.bottom-frame.top+8)+'px';
  }
  const pinGroup=sea.querySelector('.at-pins');
  levels.forEach((_,i)=>{
    const pin=document.createElement('button'),row=document.createElement('button');
    pin.className='at-pin';pin.textContent=i+1;
    pin.onclick=()=>{hint.hidden=true;choose(i);};
    pin.onpointerenter=e=>{if(e.pointerType==='mouse'&&!e.buttons)showHint(i);};
    pin.onfocus=()=>{if(pin.matches(':focus-visible'))showHint(i);};
    pin.onpointerleave=pin.onblur=()=>{hint.hidden=true;};
    pinGroup.append(pin);pins.push(pin);
    row.innerHTML='<canvas aria-hidden="true"></canvas><span>'+label(i)+'</span><strong></strong>';
    row.onclick=()=>{ choose(i); if(!narrow.matches) {toggleList(false);get('Play').focus({preventScroll:true});} };
    get('Index').append(row);rows.push(row);
  });
  // Settings can change while the atlas is closed. Relabel the existing
  // controls when opening it, keeping the illustrated thumbnails intact.
  function localize(){
    const die=get('Random');
    die.title=t('Choisir une ville au hasard','Choose a random city');
    die.setAttribute('aria-label',die.title);
    die.querySelector('span').textContent=t('Au hasard','Surprise');
    get('Title').textContent=t('Tour du monde','World Tour');
    get('Back').querySelector('span').textContent=t('Retour','Back');
    get('Back').setAttribute('aria-label',t('Retour à l’accueil','Back to main menu'));
    pinGroup.setAttribute('aria-label',t('Carte du monde','World map'));
    get('Index').setAttribute('aria-label',t('Toutes les villes','All cities'));
    get('Prev').setAttribute('aria-label',t('Ville précédente','Previous city'));
    get('Next').setAttribute('aria-label',t('Ville suivante','Next city'));
    get('Stamp').title=t('Carte postale trouvée','Postcard collected');
    get('Stamp').setAttribute('aria-label',get('Stamp').title);
    levels.forEach(({name},i)=>{
      pins[i].setAttribute('aria-label',label(i)+' · '+name);
      rows[i].querySelector('strong').textContent=name;
    });
  }
  function scrollToSelection(){
    const list=get('Index'), row=rows[selected];
    if(!list.clientHeight)return;
    const top=row.offsetTop;
    if(top<list.scrollTop+3 || top+row.offsetHeight>list.scrollTop+list.clientHeight-3)
      list.scrollTop=top-(list.clientHeight-row.offsetHeight)/2;
  }
  function choose(index){
    hint.hidden=true;
    index=wrap(index,levels.length);
    const level=levels[index];
    if(index!==selected){from=position(elapsed,selected,from,start);start=elapsed;}
    selected=index;
    get('City').textContent=level.name;
    get('Number').textContent=t('NIVEAU ','LEVEL ')+label(index)+
      (completed.has(index)?t('  ·  TERMINÉ','  ·  CLEARED'):index===19?'  ·  FINALE':'');
    get('Stats').textContent=level.meters+' m'+(level.bosses?'  ·  '+level.bosses+' duel'+(level.bosses>1?'s':''):'');
    get('Stamp').hidden=!collected.has(index);
    get('Play').setAttribute('aria-label',(refill?t('Repartir avec 20 vies à ','Restart with 20 lives in '):t('Jouer à ','Play in '))+level.name);
    for(const group of [pins,rows])group.forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(i===index));el.classList.toggle('at-done',completed.has(i));
      el.tabIndex=i===index?0:-1;
    });
    postcard(get('Art'),level);scrollToSelection();
    if(zoom>1)centerOnStop();
  }
  // Only the sheet zooms; the lens control and boarding pass stay put.
  // Clamp the pan to the chart, including after a change of orientation.
  const sheet=sea.querySelector('.at-sheet'), lens=get('Zoom');
  let zoom=1,panX=0,panY=0,drag=null;
  function pan(x,y){
    hint.hidden=true;
    panX=Math.round(Math.min(0,Math.max(sea.clientWidth*(1-zoom),x)));
    panY=Math.round(Math.min(0,Math.max(sea.clientHeight*(1-zoom),y)));
    sheet.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')';
  }
  function centerOnStop(){
    const pin=pins[selected];
    pan(sea.clientWidth*.5-zoom*pin.offsetLeft,sea.clientHeight*.55-zoom*pin.offsetTop);
  }
  function setZoom(on){
    zoom=on?(sea.clientWidth<750?2.5:1.85):1;
    lens.setAttribute('aria-pressed',on);
    lens.title=on?t('Vue d’ensemble','Zoom out'):t('Agrandir la carte','Zoom in');
    lens.setAttribute('aria-label',lens.title);
    sea.classList.toggle('at-detail',on);centerOnStop();
  }
  lens.onclick=()=>setZoom(zoom===1);
  sheet.addEventListener('pointerdown',e=>{
    if(zoom===1||!e.isPrimary||e.button!==0)return;
    hint.hidden=true;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:panX,top:panY,panning:false};
  });
  sheet.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId||!e.buttons)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.panning){
      if(Math.hypot(x,y)<5)return;
      sheet.setPointerCapture(e.pointerId);sheet.classList.add('at-drag');drag.panning=true;
    }
    pan(drag.left+x,drag.top+y);
  });
  function drop(e){
    // On touch, moving capture to the sheet releases the pressed pin's
    // implicit capture first. Its bubbling event is not the end of the pan.
    if(e.type==='lostpointercapture'&&e.target!==sheet)return;
    if(drag?.id!==e.pointerId)return;
    sheet.classList.remove('at-drag');drag=null;
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])sheet.addEventListener(type,drop);
  function reframe(){
    const w=sea.clientWidth,h=sea.clientHeight;
    if(!h||!w||container.hidden)return;
    if(plate&&plateWidth===w&&plateHeight===h)return;
    plateWidth=w;plateHeight=h;
    map??=geography();
    const scale=Math.min(w/WIDTH,h/HEIGHT);
    chart.width=Math.round(w/scale);chart.height=Math.round(h/scale);
    const dx=Math.round((chart.width-WIDTH)/2),dy=Math.round((chart.height-HEIGHT)/2);
    plate=ocean(map,chart.width,chart.height,levels,completed);
    sea.style.setProperty('--pin', Math.min(44,Math.max(16,37*scale))+'px');
    pins.forEach((pin,i)=>{
      pin.style.left=(dx+stops[i][0])/chart.width*100+'%';
      pin.style.top=(dy+stops[i][1])/chart.height*100+'%';
    });
    centerOnStop();paint();scrollToSelection();
  }
  function paint(){
    if(!plate)return;
    ctx.drawImage(plate,0,0);
    ctx.save();ctx.translate(Math.round((chart.width-WIDTH)/2),Math.round((chart.height-HEIGHT)/2));
    animate(ctx,elapsed,selected,from,start,pilot);ctx.restore();
  }
  // Fill the album progressively while the map is open. Give the next
  // input event priority over painting another thumbnail.
  let illustrated=0;
  function tick(now){
    if(container.hidden)return;
    if(illustrated<levels.length){
      postcard(rows[illustrated].firstElementChild, levels[illustrated]);
      illustrated++;
    }
    if((!openList||narrow.matches)&&now-last>=1000/30){elapsed+=Math.min(.1,(now-last)/1000);last=now;paint();}
    frame=requestAnimationFrame(tick);
  }
  const resize=new ResizeObserver(reframe);
  get('Back').onclick=onBack; get('Play').onclick=()=>onPlay(selected);
  get('Prev').onclick=()=>choose(selected-1);get('Next').onclick=()=>choose(selected+1);
  get('Random').onclick=()=>{
    if(openList) toggleList(false);
    // Uniformly choose one of the other pins. Playing still needs confirmation.
    choose(selected+1+Math.floor(Math.random()*(levels.length-1)));
  };
  get('Toggle').onclick=()=>toggleList(!openList);
  container.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key==='Tab') {
      const focusable=[...container.querySelectorAll('button')].filter(el=>el.tabIndex>=0&&el.offsetWidth>0);
      if(event.target===(event.shiftKey?focusable[0]:focusable.at(-1))) {
        event.preventDefault();(event.shiftKey?focusable.at(-1):focusable[0]).focus({preventScroll:true});
      }
    }
    const stride=rows.includes(event.target)?getComputedStyle(get('Index')).gridTemplateColumns.split(' ').length:1;
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-stride,ArrowDown:stride,Home:-selected,End:levels.length-1-selected}[event.key];
    if(typeof step!=='number')return;
    event.preventDefault();choose(selected+step);
    if(rows.includes(event.target))rows[selected].focus({preventScroll:true});
    if(pins.includes(event.target))pins[selected].focus({preventScroll:true});
  });
  return {
    open(index,cleared,lives,previous=index,stamps=[],companion='dog'){
      cancelAnimationFrame(frame);localize();container.hidden=false;
      completed=new Set(cleared);collected=new Set(stamps);
      selected=previous;from=parking[previous];start=-2;pilot=companion;
      plate=null;setZoom(false);
      refill=!lives;
      get('Play').querySelector('span').textContent=refill?t('Repartir','Restart'):t('Jouer','Play');
      get('Play').classList.toggle('at-refill',refill);
      get('Score').textContent=completed.size+'/'+levels.length;
      get('Lives').textContent=lives;
      get('Lives').setAttribute('aria-label',lives+(lives===1?t(' vie',' life'):t(' vies',' lives')));
      toggleList(false);choose(index);reframe();resize.observe(sea);
      get('Play').focus({preventScroll:true});last=performance.now();frame=requestAnimationFrame(tick);
    },
    close(){cancelAnimationFrame(frame);resize.disconnect();container.hidden=true;}
  };
}
