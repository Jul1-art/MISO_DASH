// Voxel puppets for the lantern festival. +Y is up, noses point along +Z.
const {sin,cos,abs,max}=Math;
const cream='#fff3d8',ink='#271b39',milk='#fffdef',pink='#ff8293',coat='#ffa634',ear='#b44133',dark='#752d42';
export function miso(world,x,y,z,angle,t,cat,pose){
  const running=pose==='run', surprised=pose==='oh', brave=pose==='brave';
  const pace=t*19, bob=running?abs(sin(pace))*1.9:.38*sin(5*t);
  const b=world.rig(x,y+bob,z,angle), blink=(t%2.8>2.59 && t%2.8<2.71);
  // Curling tail and fluttering ends of the festival scarf.
  for(let i=0;i<7;i++){
    b(i>4?cream:i%3===2&&cat?ear:coat,1+sin(t*7+i*.28)*i*.76,6+1.3*i,-5-2*sin(i*.72)-.5*i,cat?2:3,3,3);
    b(i===6?'#ffe26b':i%3?'#17c2a3':'#1da693',-4-i*.54,10+sin(i*.88-8*t)*1.55,-4-i*2,3,1.7,2.6);
  }
  b(coat,0,6,-.9,10,8,12);b(cream,0,5,4,8,5,3);
  for(const side of [-1,1])for(const foot of [-1,1]){
    const stretch=running?sin(pace)*foot*side:0;
    const lift=running?max(0,cos(pace)*foot*side)*1.9:0;
    b('#ea782f',side*3.3,3.2+lift,foot*4+stretch,3.6,4.5,3.8);
    b(cream,side*3.3,1.25+lift,foot*4+.5+stretch*3,3.75,2.5,4.1);
  }
  b('#118989',0,8.6,1,12,2.8,12);b('#21d9ae',0,9.4,1.3,12.4,1.8,12);
  b('#ffbd2c',0,7.5,7.8,2.7,2.6,2);b('#fff1a2',0,8,8.9,1.5,.6,.4);
  const tilt=(running?-.03:sin(t*2.5)*.1);
  const f=world.rig(x+3.6*sin(angle),y+15.8+bob+(brave?sin(t*6)*.45:0),z+3.6*cos(angle),angle+tilt);
  f(coat,0,0,0,16,12,12);f(coat,0,1,-.5,14,12,13);f(coat,0,2,.4,11,11,12);
  f('#ffbb44',0,7.5,.5,4,1.4,6);f('#ffd377',-1,8,2.6,3,1.2,3);
  f(cream,0,-4,.6,14,5,13.2);f(cream,0,-3,5,16.5,3.8,4.2);
  f(cream,0,1,6.35,2.4,6,.5);f(cream,0,-.5,6.5,3.6,3,.5);
  for(const side of [-1,1]){
    if(cat){
      for(let j=0;j<4;j++){
        const cx=(5.8+j*.6)*side;
        f(coat,cx,5+j*1.7,.4,6-j,2.3,5-j*.55);
        if(j<3)f('#ff9089',cx,5.7+j*1.5,2.9-j*.2,4-j,1.7,.8);
      }
      f(ear,side*3.1,5.4,6.1,1.45,3,.7);
      f(ear,side*7.5,.1,6,.9,1,.6);
      f(cream,side*8.3,-2.1,5,2,2,3.3);
      for(const a of [-1,1])f(dark,side*7,-2.6+a*.8,7.5,4,.34,.5);
    }else{
      const flap=(running?sin(pace)*1.45:cos(t*5)*.38);
      f(ear,side*7,4.1,.9,4.8,4.8,8.8);
      f(ear,side*8.9,1.35+flap,1,4.9,7.6,8.6);
      f(dark,side*9.4,-2.1+flap,1.2,4.25,3.6,7.5);
      f('#de5b2e',side*9.4,3+flap,5.35,2.4,3,.55);
    }
    const ex=side*4.45;
    if(blink){f(ink,ex,.4,6.75,3,.66,.5);}
    else{
      f(ink,ex,.5,6.64,2.6,3.65,.7);f(ink,ex,.6,6.7,3.22,2.75,.6);
      f('#884046',ex,-.63,7.06,1.88,.67,.32);
      f(milk,ex-.46,1.36,7.1,1.15,1.17,.36);f(milk,ex+.65,.1,7.1,.51,.47,.3);
    }
    f(brave?dark:cream,ex,brave?2.83:3.9,6.5,1.84,.84,.58);
    if(brave)f(dark,ex-side*1.14,2.45,6.5,1.1,.71,.6);
    f(pink,side*5.66,-1.98,7.3,2.65,1.1,.55);
    f(milk,side*1.36,-2.1,7.26,3,2.6,2.15);
    f(ink,side*1.22,-3.41,8.15,1.62,.5,.46);
  }
  f(cat?'#a83849':ink,0,-1.1,8.34,cat?1.65:2.35,1.35,1.25);
  f(cat?pink:'#856781',-.44,-.72,9,.74,.36,.22);
  f(ink,0,-1.94,8.46,.82,.65,.57);
  f(ink,0,-3.11,8.45,1.18,.62,.44);
  const bark=brave&&t>1.3&&t<1.65;
  if(!brave || bark){
    f(dark,0,-4.1,7.4,surprised?1.7:3.15,bark?3.6:2.15,1.16);
    if(!surprised)f(pink,0,bark?-5.25:-4.87,7.95,2.1,1.38,.6);
  }
}

// Two guests wait beside the bowl. The rabbit's ears lower as the drones leave.
export function guest(world,x,z,t,bunny,lost){
  const jump=lost?0:max(0,sin(5*t+x))*2.65;
  const b=world.rig(x,jump,z,-.62);
  const fur=bunny?milk:'#ffdf51',shade=bunny?'#f4ced5':'#ffa038';
  b(fur,0,4,0,8,6,7);b(fur,0,8,0,10,7,8);b(fur,0,8,0,8,8,9);
  b('#e34e65',0,4.32,0,9.25,1.2,9.4);
  for(const s of [-1,1]){
    b(shade,s*2.2,.82,.75,3,1.75,4);b(fur,s*4.3,3,2.8,2.6,3.1,3.2);
    b(ink,s*2.3,8,4.9,1.45,2.28,.65);
    b(milk,s*2.3-.24,8.61,5.3,.59,.64,.22);b(pink,s*3.5,6.65,5,1.5,.85,.45);
    if(lost)b('#77dbfb',s*2.45,6.55,4.8,.85,1.4,.4);
    if(bunny){
      b(fur,s*2.9,12.6,0,3,lost?3:6,4);
      b(fur,s*(lost?5:3.1),lost?13:15.8,0,3,4,3);
      b(pink,s*3,lost?12.3:14,2,1.2,lost?2:5,.55);
    }
  }
  if(!bunny)b('#ffad2b',0,12.5,0,2,2,3);
  b(bunny?dark:'#f97930',0,7.1,5,bunny?1.36:3.2,1,bunny?.7:1.9);
}

export function feast(b){
  b('#902641',0,.68,0,11,1.4,10);
  b('#e63746',0,2.25,0,15,2.6,12);b('#ee3f42',0,4,0,17,3,14);
  b('#ffae34',0,5.45,0,18,1.25,15);b('#ffe181',0,6.1,0,18.2,.48,15.2);
  b('#fff3cb',0,3,7.25,2.5,1.45,.36);
  for(const s of [-1,1])b('#fff3cb',1.5*s,4.23,7.3,.88,.86,.3);
  // Toasted cubes with a shiny upper crust, stacked into a small mountain.
  for(let i=0;i<45;i++){
    const a=i*2.4,r=7*Math.sqrt(i/45),x=sin(a)*r,z=cos(a)*r*.8,y=9.95-r*.5+sin(37*i)*.61;
    b(i%2?'#be6329':'#da7525',x,y,z,2.66,2.05,2.45);
    b(i%3?'#ffa62c':'#ffc044',x,y+1,z,2.45,.53,2.2);
  }
}

export function bot(world,x,y,z,t,angle,s=1){
  const b=world.rig(x,y,z,angle,s);
  b(ink,0,0,0,10,5,6);b('#6569a2',0,2.4,0,8,1.25,5);
  b('#b71957',0,0,3.2,6,2.5,.65);b('#ff5842',0,0,3.8,4,2,.72);b('#ffeb85',0,.12,4.3,2,1.5,.35);
  for(const side of [-1,1]){
    b('#996590',side*5,0,0,4,1.5,3);b(ink,side*7,1.5,0,2.5,3,3);
    b('#ffd04e',side*7,2.6,0,2.75,1,3.2);
    for(let i=-3;i<=3;i++) b('#484477',side*7+i*cos(t*37),3.8,i*sin(t*37),1.5,.85,1.5);
    b(ink,side*3,-3,0,1,2.2,2);b('#ffd04e',side*2.7,-4,0,1.6,.6,2);
  }
}

export function lantern(b,x,y,z,s=1){
  b('#422546',x,y,z,5*s,9*s,5*s);b('#f14346',x,y,z,7*s,7*s,6*s);
  for(let j=-1;j<=1;j++)b(j?'#ff733f':'#ffa13b',x,y+j*1.98*s,z,7.2*s,1.65*s,6.28*s);
  b('#ffe081',x-1.74*s,y+.55*s,z+3.18*s,1*s,3*s,.34*s);
  b('#ffaf32',x,y-5.5*s,z,1.35*s,2.5*s,1.35*s);
}

export function shrine(b,x,y,z,s){
  for(const i of [-1,1]){
    b('#ce3450',x+i*14*s,y+15*s,z,4*s,30*s,4*s);
    b('#412447',x+i*14*s,y+4*s,z,4.8*s,8*s,4.8*s);
    b('#ffbb47',x+i*14*s,y+8*s,z,5*s,1*s,5*s);
    b('#2f2449',x+i*24*s,y+32*s,z,7*s,3*s,6*s);
  }
  b('#e64447',x,y+23*s,z,43*s,2.6*s,3*s);b('#fd6042',x,y+28.7*s,z,49*s,4*s,5*s);
  b('#342249',x,y+31*s,z,50*s,3*s,6.5*s);b('#ffbd41',x,y+25*s,z+1*s,5*s,7*s,2*s);
  b('#643355',x,y+25*s,z+2*s,3.6*s,5.7*s,.7*s);
}

export function banquet(world,t,raid){
  const b=world.rig();
  // A vermilion deck on the hill, a torii and a tiered pagoda on either side.
  shrine(b,-53,-5,-50,1.8);
  for(let k=0;k<4;k++){
    const y=k*14-6,w=37-k*4;
    b('#bf3e55',54,y,-61,w-7,16,20);b('#ffad60',54,y,-50,w-9,7,3);
    for(let i=-2;i<=2;i++)b('#893454',54+(w-11)*i*.25,y,-48,1.6,11,2);
    for(let j=0;j<4;j++)b(j?'#403459':'#2b2449',54,y+5+j*2,-61,w+9-j*5,2.5,33-j*4);
    for(const s of [-1,1])b('#423356',54+s*(w*.5+3),y+7,-61,5,2,33);
  }
  b('#f9bb59',54,57,-61,2,18,2);
  for(let i=-6;i<=6;i++){
    b('#a03251',i*12,4,-19,2,11,2);b('#fec157',i*12,10,-19,2.7,2.3,2.7);
    const y=(raid?46:32)+i*i*.38;
    b('#342240',i*12-3,y,-18,12.2,.83,.9);
    if(!raid||Math.abs(i)>2)lantern(b,i*12,y-4.5+sin(t*3+i)*.27,-18+sin(t*2+i),.91);
  }
  for(const y of [4,8])b('#ea5344',0,y,-19,146,1.7,2.3);
  for(let i=-5;i<=8;i++){
    b(i%2?'#c86151':'#d97652',0,-1.11,i*4,160,2.2,3.93);
    b('#a84649',0,-.62,i*4-2,160,1,1);
  }
  for(const x of [-37,37]){
    b('#9f3542',x,15,-9,2,57,2);b('#f6b04a',x,34,-8,4,4,4);
    lantern(b,x,27,-5,1.55);
  }
  // A fascia and uprights keep the deck grounded in the portrait crop.
  b('#792f47',0,-5.7,32,161,7.2,4);b('#ffad51',0,-3.2,34,161,.54,1);
  for(let x=-72;x<=72;x+=12){
    b('#61324b',x,-22,31,3,34,3);b('#ffba50',x,-5.8,34,1.2,1.2,1.2);
  }
  // Festival picnic mat and its woven border.
  b('#953451',0,.1,1,61,.18,23);b('#d74456',0,.24,1,60,.16,22);
  for(const s of [-1,1])b('#ffad51',0,.36,1+s*9.75,60,.12,.68);
  for(const [x,z,w,d] of [[-16,2,14,13],[16,1,10,9],[24,5,10,8],[0,4,16,11]]){
    b('#ab344d',x,.345,z,w,.04,d-2);b('#ab344d',x,.345,z,w-3,.04,d);
  }
}
