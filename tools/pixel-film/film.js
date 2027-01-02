import {layer,randomFrom} from '../../art.js';
import {brushes} from '../../pixel.js';
import {hind} from '../../hind.js';
import {mark} from '../../wordmark.js';
import {hero} from './actors.js';
import {friend,bowl,drone,maus} from './props.js';
import {street,garden,rooftops} from './places.js';

// Entirely drawn in 2D. A scene is a pure, seekable function of film time.
// Native 640×360 drawings are enlarged exactly 3× at delivery: no perspective
// renderer, skeletal 3D rig, fractional camera rotation or filtered textures.
const canvas=document.querySelector('#film'),out=canvas.getContext('2d',{alpha:false});
const c=layer(640,360),{box:b,poly:p,oval:o,line:l,star}=brushes(c);
const W=640,H=360,FLOOR=300,CUT=3.75;
const INK='#30213e',LIGHT='#fff3cb',MINT='#79e7bd',GOLD='#ffd16b';
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,z,u)=>a+(z-a)*u;
const smooth=(t,a,z)=>{const u=sat((t-a)/(z-a));return u*u*(3-2*u)};
const bump=(t,a,z,h)=>t<=a||t>=z?0:Math.sin((t-a)/(z-a)*Math.PI)*h;
const gauss=(t,at,w)=>Math.exp(-(((t-at)/w)**2));
const frac=x=>x-Math.floor(x);
const logo=document.createElement('canvas');mark(logo,true);
const craft=layer(160,90);
function ship(x,y,t,scale=2.1,angry=false){
 craft.clearRect(0,0,160,90);hind(craft,38,38,t,false,angry,angry?'warning':'guard');
 c.drawImage(craft.canvas,Math.round(x-38*scale),Math.round(y-38*scale),Math.round(160*scale),Math.round(90*scale));
}
function shadow(x,y,r=43,lift=0){o('#36254055',x,y,r-lift*.22,4);o('#36254044',x+2,y,r*.65-lift*.1,2)}
function dust(age,x,y,direction=-1){
 if(age<0||age>.55)return;const u=age/.55;
 for(let i=0;i<6;i++){
  const r=Math.round((1-u)*(3+i%3));if(r<1)continue;
  o(i%2?'#f5c194':'#b8838d',x+direction*u*(20+i*7),y-u*(8+i*2),r,r*.55);
 }
}
function nuggets(x,y,t){
 p(INK,x-4,y-3,x+2,y-4,x+5,y,x+2,y+4,x-4,y+2);
 p('#c47935',x-2,y-2,x+2,y-2,x+3,y,x+1,y+2,x-2,y+1);b('#ffe599',x-2,y-2,4,1);
}
function crumbs(age,x,y,mint=false){
 if(age<0||age>.65)return;const rng=randomFrom(378),u=age/.65;
 for(let i=0;i<18;i++){
  const a=rng()*Math.PI*2,v=25+rng()*55,size=Math.round((1-u)*(2+i%3));
  if(size)b([LIGHT,mint?MINT:GOLD,'#e98279'][i%3],x+Math.cos(a)*v*u,y+Math.sin(a)*v*u+25*u*u,size,size);
 }
}
function streak(x,y,length=30){l('#1b5c72',x-length,y,x,y,6);l(MINT,x-length+3,y,x+3,y,3);star(LIGHT,x+3,y,4)}
function shotBolt(t,a,z,x,y,tx,ty){
 if(t<a||t>z)return;const u=(t-a)/(z-a),xx=mix(x,tx,u),yy=mix(y,ty,u);
 l(INK,xx+24,yy-5,xx-3,yy+1,7);l('#ed7e72',xx+23,yy-4,xx-3,yy+1,4);l('#ffe59f',xx+14,yy-2,xx-2,yy,2);
}
function ring(x,y,r,colour){
 for(let i=0;i<32;i++){const a=i/32*Math.PI*2,z=(i+1)/32*Math.PI*2;l(colour,x+Math.cos(a)*r,y+Math.sin(a)*r*.62,x+Math.cos(z)*r,y+Math.sin(z)*r*.62,2)}
}
function drawHero(x,y,t,cat,props={}){hero(c,x,y,t,{cat,phase:frac((t*264+x)/132),...props})}
function friends(t,panic=false){
 friend(c,'bunny',493,300,t,{emotion:panic?'shock':'happy',pose:panic?'panic':t>1.85&&t<2.5?'hop':t>1.4?'eat':'wave',phase:sat((t-1.85)/.65),scale:1.12,face:-1});
 friend(c,'chick',413,300,t,{emotion:panic?'shock':'happy',pose:panic?'panic':t>1.42&&t<1.9?'hop':t>1.0?'eat':'wave',phase:sat((t-1.42)/.48),scale:1.05,face:-1});
}

function delivery(t,cat){
 const distance=t*264,entry=smooth(t,0,.65),x=mix(130,224,entry);
 street(c,t,{travel:distance});shadow(x,300,46);
 drawHero(x,300,t,cat,{pose:'run',scale:1.12,emotion:'happy',phase:frac((distance+x)/132)});
 // The lantern-box wipes the wide view once; its movement has the same
 // physical direction and travel clock as the street under the paws.
 if(t>2.6&&t<3.25){const xx=750-(t-2.6)*1320;b(INK,xx,0,10,360);b('#b86878',xx+2,0,2,360);b(INK,xx-27,56,65,83);b('#eb9a80',xx-24,59,59,77);b('#ffd48f',xx-19,64,49,65);for(let k=0;k<4;k++)b('#c36b6d',xx-15,73+k*13,40,2);}
 if(t<.72)return {zoom:1.65,cx:220,cy:240};
 if(t>1.88&&t<2.6)return {zoom:1.35,cx:238,cy:235};
 return {};
}
function dinner(t,cat){
 garden(c,t);const hop=bump(t,2.50,3.08,18);
 shadow(177,300,43,hop);shadow(493,300,25);shadow(413,300,17);
 drawHero(177,300-hop,t,cat,{pose:t<1.50?'reach':hop>0?'jump':'idle',jump:sat((t-2.5)/.58),phase:smooth(t,0,.18)-smooth(t,.95,1.30),scale:1.12,emotion:t>3.15?'surprise':'happy',talk:t>3.15?.6:0});
 friends(t,t>3.15);bowl(c,321,300,t,{scale:1.03});
 // Food starts precisely at the outstretched paw, not above an idle face.
 for(let i=0;i<5;i++){
  const u=(t-.19-i*.035)/.59;if(u<0||u>1)continue;
  nuggets(mix(268,309+i*5,u),mix(246,272,u)-Math.sin(u*Math.PI)*28,t+i);
 }
 for(const [a,z,tx,ty]of [[1.10,1.52,412,275],[1.46,1.94,494,247]]){
  const u=(t-a)/(z-a);if(u>0&&u<1)nuggets(mix(322,tx,u),mix(271,ty,u)-Math.sin(u*Math.PI)*32,t);
 }
 if(t>2.98){const u=smooth(t,2.98,3.75);o('#36263e88',565-u*220,298,35+u*32,5+u*2);}
 if(t<.83)return {zoom:1.46,cx:257,cy:253};
 return {zoom:1.04,cx:320,cy:188};
}
function cockpit(t){
 rooftops(c,t,{travel:t*24});
 // Heavy stepped window framing, glass glints and a layered instrument deck.
 b('#203044',0,0,640,25);b('#203044',0,247,640,113);p('#203044',0,0,57,23,84,246,0,281);p('#203044',584,23,640,0,640,281,558,246);
 p('#3e6174',0,13,51,37,81,244,59,251,34,63,0,49);p('#82a9ae',40,49,47,52,73,236,69,236);
 p('#3e6174',640,13,589,37,560,244,581,251,607,63,640,49);l('#8cb6b5',596,53,569,235,2);
 b('#203044',315,0,9,210);b('#82a9ae',316,0,2,150);
 p('#a7dad044',72,44,182,44,205,52,75,52);p('#fcefc744',425,36,566,36,565,40,427,40);
 // Dashboard top has convincing room for the pressing hand on the right.
 p(INK,0,291,77,247,556,247,640,291,640,360,0,360);
 p('#557888',8,295,81,252,552,252,632,295,640,360,0,360);
 p('#243d56',22,300,89,262,547,262,620,301,632,360,10,360);
 for(let i=0;i<4;i++){b(INK,87+i*29,280,22,13);b(i%2?GOLD:MINT,91+i*29,284,14,4);b('#fff3cb',92+i*29,284,4,1);}
 b(INK,234,278,103,39);b('#123448',238,282,95,31);
 for(let i=0;i<29;i++){const h=6+Math.round(5*Math.sin(i*.9+t*7));b(i%4?MINT:GOLD,242+i*3,306-h,1,h);}
 const press=smooth(t,.12,.66)-smooth(t,1.08,1.35);
 p(INK,401,282,449,282,463,295,449,307,404,307,391,295);
 p('#c26a72',402,285,447,285,458,295,447,303,404,303,396,295);
 b(t>.66?MINT:'#f27c82',406,279+gauss(t,.66,.06)*3,38,14);b('#fff0b4',408,279+gauss(t,.66,.06)*3,33,2);
 maus(c,303,294,t,{mood:t>1.08?'laugh':'smirk',press,scale:1.78});
 // Lower raised lip hides the seated pilot's waist, not his active hand.
 p(INK,0,323,640,323,640,360,0,360);b('#496a7b',0,326,640,4);b('#93bcb9',35,326,179,1);
 if(t>.66&&t<1.01)crumbs(t-.66,430,279,true);
}
function antagonist(t){
 if(t<.94){rooftops(c,t,{travel:t*35});ship(603-smooth(t,0,.94)*250,150-Math.sin(t*3)*10,t,2.1);return {};}
 const u=t-.94;cockpit(u);
 if(t>1.35&&t<1.95)return {zoom:2.8,cx:425,cy:307};
 if(t>1.95)return {zoom:1.24,cx:322,cy:222};
 return {};
}
function theft(t,cat){
 garden(c,t);const lift=smooth(t,1.62,3.34)*117,escape=smooth(t,2.52,3.90),bx=321+210*escape,by=300-lift;
 const jump=bump(t,1.80,3.15,23),x=177+30*smooth(t,1.50,3.00);
 shadow(x,300,43,jump);drawHero(x,300-jump,t,cat,{pose:t<1.50?'ready':jump>0?'reach':t>=3.15&&t<3.38?'land':'run',phase:jump>0?1:frac((t*170+x)/132),jump:sat((t-3.15)/.23),scale:1.12,emotion:'surprise',talk:.4});
 friends(t,true);bowl(c,bx,by,t,{scale:1.03});
 const descend=1-smooth(t,.02,1.20),grab=smooth(t,1.20,1.44);
 drone(c,bx,by-23*1.03-36*1.32-descend*250,t,{scale:1.32,grab,cargo:true});
 drone(c,566-40*smooth(t,.2,1.8),129+Math.sin(t*4)*8,t+.3,{scale:.90,grab:.15});
 if(t>1.43&&t<1.75)crumbs(t-1.43,bx,by-24);
 dust(t-3.15,x-30,300);
 if(t<1.52)return {zoom:1.25,cx:303,cy:242};
 return {};
}
function pursuit(t,cat){
 // Following the theft, the new action is a low dodge and a near miss.
 // The creature slides beneath a foreground drone, then finds its stride.
 const distance=264*t,x=220;
 street(c,t,{travel:455+distance});
 const duck=smooth(t,.58,.82)-smooth(t,1.55,1.83),ground=300;
 shadow(x,300,46);drawHero(x,ground,t,cat,{pose:duck>.01?'slide':'run',jump:duck,phase:frac(distance/132),scale:1.12,emotion:'determined',talk:gauss(t,1.28,.15)});
 const sweep=smooth(t,.4,2.12),dx=710-sweep*900,dy=156+Math.sin(sweep*Math.PI)*9;
 shotBolt(t,.60,1.18,488,208,22,217);
 if(t<2.12)drone(c,dx,dy,t,{scale:1.5});
 for(let i=0;i<4;i++)dust(t-(.78+i*.17),x-30-i*7,300);
 const power=gauss(t,1.34,.18);if(power>.02){star(MINT,x+52,ground-(duck>.2?14:40),Math.round(power*8));star(LIGHT,x+52,ground-(duck>.2?14:40),Math.round(power*3));}
 if(t<.50)return {zoom:1.46,cx:240,cy:245};
 if(t>2.6)return {zoom:1.12,cx:250,cy:222};
 return {};
}
function finale(t,cat){
 const brake=smooth(t,2.38,2.96),u=sat((t-2.38)/.58);
 const world=t<2.38?t:2.38+.58*(u-u**3+.5*u**4);
 const travel=world*264,gap={left:Math.round(440-travel),right:Math.round(560-travel)};
 rooftops(c,t,{travel,gap});
 const jump=bump(t,.50,1.62,82),x=222-18*brake;
 if(x<gap.left||x>gap.right)shadow(x,300,43,jump);
 const carrierX=497+t*51,carrierY=117+Math.sin(t*3)*5;
 bowl(c,carrierX,carrierY,t,{scale:.58});drone(c,carrierX,carrierY-23*.58-36*.88,t,{scale:.88,grab:1,cargo:true});
 const escortX=469-t*21,escortY=203+Math.sin(t*4)*5;
 if(t<1.82)drone(c,escortX,escortY,t,{scale:1.18,hit:t>1.78});
 shotBolt(t,.73,1.12,escortX-20,escortY,32,267);
 const power=gauss(t,1.17,.14);if(power>.02){star(MINT,x+53,300-jump-53,Math.round(power*9));star(LIGHT,x+53,300-jump-53,Math.round(power*4));}
 if(t>1.18&&t<1.82){const q=(t-1.18)/.64;streak(mix(x+54,escortX,q),mix(300-jump-53,escortY,q),24+q*18);}
 if(t>=1.82&&t<2.4){const q=(t-1.82)/.58;drone(c,escortX+q*180,escortY-q*98,t,{scale:1.18-q*.2,hit:1});crumbs(t-1.82,escortX,escortY,true);}
 drawHero(x,300-jump,t,cat,{pose:t>=2.96?'ready':jump>0?'jump':t>.37&&t<.5?'ready':t>1.62&&t<1.84?'land':'run',jump:jump>0?sat((t-.50)/1.12):sat((t-1.62)/.22),phase:frac((travel+x)/132),scale:1.12,emotion:'determined',talk:.15+.5*power});
 dust(t-1.62,x-35,300);dust(t-2.70,x-42,300);
 if(t>2.35){ship(mix(774,423,smooth(t,2.35,3.18)),161+Math.sin(t*5)*3,t,2.0,true);}
 if(t>3.00){c.drawImage(logo,33,25,283,54);b('#fff0b4',37,88,47,1);b('#fff0b4',265,88,47,1);}
 return {shake:gauss(t,1.84,.055)};
}
const scenes=[delivery,dinner,antagonist,theft,pursuit,finale];
window.renderFrame=(time,cat=false)=>{
 const timeClamped=Math.max(0,Math.min(22.499,time)),index=Math.min(5,Math.floor(timeClamped/CUT)),t=timeClamped-index*CUT;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.imageSmoothingEnabled=false;
 const cam=scenes[index](t,cat)||{},zoom=cam.zoom||1,sw=Math.round(W/zoom),sh=Math.round(H/zoom);
 const sx=Math.max(0,Math.min(W-sw,Math.round((cam.cx??320)-sw/2))),sy=Math.max(0,Math.min(H-sh,Math.round((cam.cy??180)-sh/2)));
 out.setTransform(1,0,0,1,0,0);out.imageSmoothingEnabled=false;
 const shake=Math.round((cam.shake||0)*Math.sin(t*87));out.drawImage(c.canvas,sx,sy,sw,sh,-Math.abs(shake),0,W+Math.abs(shake)*2,H);
 return {shot:index,time:timeClamped,cat,width:W,height:H};
};
await document.fonts.load('17px Pixel');await document.fonts.ready;
window.renderFrame(0,false);
