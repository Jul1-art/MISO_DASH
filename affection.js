import {brushes} from './pixel.js';

// The button follows the drawn mascot, not viewport breakpoints. It stays
// keyboard accessible but leaves the pixels (including the hearts) on canvas.
export function petting(button, speak) {
  let last=-10,call=-10,callDuration=0,dist=0,oldX,oldY,side=0,wag=0,lean=0,joy=0;
  let hearts=[],count=0,previous=0,geometry;
  function clear(){
    last=call=-10;oldX=oldY=undefined;dist=joy=lean=wag=0;hearts=[];
  }
  function position(w,h,x,y,s){
    const key=[w,h,x,y,s].join(':');
    if(key===geometry)return;
    geometry=key;
    Object.assign(button.style,{
      left:(x-40*s)/w*100+'%',top:(y-94*s)/h*100+'%',
      width:119*s/w*100+'%',height:95*s/h*100+'%'
    });
    clear();
  }
  function stroke(x,press){
    const now=performance.now()/1000;
    const box=button.getBoundingClientRect();
    side=x==null?0:Math.max(-1,Math.min(1,((x-box.left)/box.width-.32)*3));
    last=now;
    if(!hearts.length || now-hearts.at(-1).birth>.2){
      const sign=count++%2?1:-1;
      hearts.push({birth:now,sign,offset:count%3*6});
    }
    // Give the bark and the longer meow room to decay. A silent hover
    // before browser audio unlock must not consume the next audible tap.
    if(now-call>(press?.8:1.8)){
      const duration=speak(press);
      if(duration){call=now;callDuration=duration;}
    }
  }
  button.addEventListener('pointermove',e=>{
    if(!e.isPrimary || button.disabled)return;
    const box=button.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
    if(oldX!==undefined)dist+=Math.hypot(e.clientX-oldX,e.clientY-oldY);
    oldX=e.clientX;oldY=e.clientY;
    if(dist>=Math.max(4,box.width*.023)){
      dist=0;stroke(e.clientX,false);
    }
  });
  button.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0||button.disabled)return;
    oldX=e.clientX;oldY=e.clientY;dist=0;
    stroke(e.clientX,true);
  });
  button.addEventListener('pointerleave',()=>{oldX=oldY=undefined;dist=0;});
  button.addEventListener('click',e=>{
    if(!e.detail)stroke(null,true); // Enter / Space or assistive technologies
  });
  function pose(cat){
    const now=performance.now()/1000,dt=Math.min(.075,now-previous);
    previous=now;
    const target=Math.max(0,Math.min(1,1-(now-last-.36)/.36));
    joy+=(target-joy)*(1-Math.exp(-dt*20));
    if(joy<.01 && !target){joy=0;return null;}
    // Blend away the extra wag on release, without a jump to the idle tail.
    lean+=(side-lean)*(1-Math.exp(-dt*13));
    const tau=Math.PI*2;
    if(target===1)wag=(wag+dt*(cat?6:11))%tau;
    else wag+=(Math.round(wag/tau)*tau-wag)*(1-Math.exp(-dt*12));
    const age=now-call;
    // The recorded cat opens its mouth early and trails off into a closed hum.
    const u=callDuration ? Math.min(1,age/callDuration) : 1;
    const voice=Math.sin(Math.PI*(cat ? 1-(1-u)**1.6 : u));
    return {joy,voice,side:lean,wag:wag%tau};
  }
  function draw(ctx,x,floor,s){
    const now=performance.now()/1000;
    hearts=hearts.filter(h=>now-h.birth<.94);
    if(!hearts.length)return;
    const {box:b,star}=brushes(ctx);
    for(const {birth,sign,offset} of hearts){
      const t=(now-birth)/.94;
      const dx=x+sign*s*(34+offset+8*Math.sin(t*4.7)),dy=floor-s*(78+offset*.6+36*t);
      ctx.save();ctx.translate(Math.round(dx),Math.round(dy));
      const size=s*Math.min(1,t*7,(1-t)*3.5)*(1.1+.14*Math.sin(t*9));
      if(size<.18){ctx.restore();continue;}
      // Enamel outline, highlight and a single sparkle beside the heart.
      const widths=[0,4,5,6,6,6,5,4,3,2,1,0];
      // Snap both edges of every row; rounding width alone leaves gaps.
      function strip(color,x,y,width){
        const left=Math.round(x*size),top=Math.round(y*size);
        b(color,left,top,Math.round((x+width)*size)-left,Math.round((y+1)*size)-top);
      }
      for(let j=0;j<widths.length;j++){
        const r=widths[j];
        if(!j){strip('#492039',-4,-6,3);strip('#492039',2,-6,3);continue;}
        strip('#492039',-r,j-6,2*r+1);
        if(r)strip(j>6?'#e63563':'#ff5a7a',1-r,j-6,2*r-1);
      }
      strip('#492039',-1,-5,3);strip('#492039',0,-4);
      strip('#fff2cf',-4,-3,3);strip('#fff2cf',-4,-2,1);
      star('#fffcc6',8*sign*size,-6*size,Math.round(size*(1.4+Math.sin(t*9))));
      ctx.restore();
    }
  }
  return {position,pose,draw,clear};
}
