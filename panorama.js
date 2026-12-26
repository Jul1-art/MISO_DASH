import {brushes} from './pixel.js';
import {layer, randomFrom, rect, scroll} from './art.js';
import {east} from './east.js';
import {south} from './south.js';
import {europe} from './europe.js';
import {london} from './london.js';
import {americas} from './americas.js';
import {finale} from './finale.js';

// Each illustrated panorama extends to the waterline. Sky colour shows between
// every spire. Map tickets share the exact same buildings and moving details.
const painters = [east,east,east,east,east,east,south,south,south,south,south,
  europe,london,americas,americas,americas,americas,americas,finale,finale];
const sw=560, sh=182;
// Each tuple is a pool of architectural light in the original painting:
// centre, radii and colour. Feathering follows material brightness, so the
// sky, negative spaces and unlit windows don't turn into coloured rectangles.
const amber=[255,155,65], honey=[255,211,129], ice=[134,213,245],
  ivory=[240,220,201], pink=[248,100,148], aqua=[60,208,217];
const floodlights=[
  [[312,89,26,81,amber],[204,56,55,23,ice]],                       // Tokyo
  [[226,85,16,54,ice],[311,61,12,25,aqua]],                     // Séoul
  [[312,111,63,50,honey],[312,68,42,36,aqua]],                  // Pékin
  [[303,108,20,29,pink],[303,70,13,27,pink],[411,77,20,60,ice]],
  [[308,98,30,70,ice],[391,78,22,52,aqua]],                     // Victoria Harbour
  [[303,62,108,21,honey],[306,101,74,48,aqua],[128,99,36,52,pink],[443,89,33,46,pink]],
  [[317,86,123,57,ivory],[138,54,111,16,ice]],                  // Sydney
  [[312,92,73,74,ivory],[312,127,93,19,honey]],                 // Agra
  [[312,76,22,78,ice],[238,102,34,75,ivory]],                   // Dubaï
  [[300,90,93,87,amber],[212,115,55,46,honey]],                 // Gizeh
  [[306,106,141,81,amber],[112,65,46,48,ivory]],                // Rome
  [[311,106,32,105,amber],[112,85,44,42,ivory]],                // Paris
  [[292,81,34,65,honey],[181,122,146,54,amber],[384,79,46,64,ice]],
  [[300,85,37,74,aqua],[121,71,13,52,honey],[390,81,17,68,ice]],
  [[126,87,21,87,amber],[348,94,19,79,amber]],                  // Golden Gate
  [[311,57,49,64,honey],[311,128,29,61,amber]],                 // Mexico
  [[304,110,151,82,ice],[102,109,41,55,aqua]],                  // Brasília
  [[301,54,53,41,ivory],[424,86,39,50,honey]],                  // Rio
  [[314,107,98,62,honey],[239,66,19,48,pink],[424,97,27,49,aqua]],
  [[310,91,101,73,ivory],[210,97,39,42,honey]]                  // Moscou
];

// Night wash and light falloff are computed just once per level, not per frame.
function illuminate(p,city) {
  for(const [cx,cy,rx,ry,rgb] of floodlights[city]){
    for(let y=Math.max(0,cy-ry);y<Math.min(sh,cy+ry);y++){
      const dy=(y-cy)/ry;
      for(let x=Math.max(0,cx-rx);x<Math.min(sw,cx+rx);x++){
        const i=(y*sw+x)*4,dx=(x-cx)/rx;
        if(!p[i+3] || dx*dx+dy*dy>=1 || p[i]>160)continue;
        const shade=Math.min(1,(p[i]+p[i+1]+p[i+2])*.0032);
        const power=(1-dx*dx-dy*dy)*shade*shade*.74;
        for(let j=0;j<3;j++)p[i+j]+=power*(rgb[j]-p[i+j]);
      }
    }
  }
}

function afterDark(day,city,central=true) {
  const width=day.canvas.width,night=layer(width,sh);
  const img=day.getImageData(0,0,width,sh), p=img.data;
  // Preserve warm window panes & cyan LEDs; keep distinctions between
  // bright stone, reflective steel and deep shadow under the blue fill.
  const cool=[1,3,4,6,12,13,14,18,19].includes(city);
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3]) continue;
    const r=p[i],g=p[i+1],b=p[i+2],v=r*.29+g*.55+b*.16;
    if(r===255 && g===207 && b===117)continue;
    if(b>=200 && g>=213 && r<174)continue;
    p[i]=r*.27+v*(cool?.035:.11)+4;
    p[i+1]=g*.33+v*(cool?.13:.06)+6;
    p[i+2]=b*.35+v*.28+21;
  }
  if(central)illuminate(p,city);
  night.putImageData(img,0,0);
  return night.canvas;
}

// Author the sides of a wide view without mirroring the hero or a moving
// train. A quay continues the waterline and staggered buildings conceal
// the seam with the central district. Only allocated on wide monitors.
function outskirts(city,side,width,day){
  const tile=layer(width+12,sh), {box:b,oval:o,line:l}=brushes(tile);
  const next=randomFrom(2183+side+city*71), roll=n=>Math.floor(next()*n);
  const edge=side<0?width:12,bank=[135,139,149,143,141,146,137,138,137,137,146,149,144,142,144,148,149,149,140,148][city];
  const modern=[0,1,3,4,5,6,8,13,14,16,17,18,19].includes(city);
  const arid=[2,7,9,10,15].includes(city);
  const [distant,face,lit,trim,shade]=arid?
    ['#b47883','#b06364','#ea986f','#ffca7c','#5c455a']:
    [6,8,12,14,16,17,19].includes(city)?['#8885aa','#565781','#7175a2','#ffc799','#34436a']:
    ['#97799e','#634473','#926788','#ffac8b','#3f3559'];
  for(let x=-4;x<width+12;){
    const w=5+roll(12),y=bank-23-roll(31);b(distant,x,y,w,bank-y);b(trim+'85',x+w-2,y,2,bank-y);x+=w;
  }
  for(let x=-7;x<width+12;){
    const w=12+roll(15), y=bank-23-roll(modern?49:13),dark=roll(2);
    b(face,x,y,w,bank-y);b(lit,x+w*.28,y,w*.72,bank-y);b(trim,x,y,w);
    if(modern){b(face,x+3,y-4,w-8,4);b(face,x+5,y-9,1,7)}
    else {l(shade,x,y,x+4,y-6,2);b(shade,x+4,y-6,w-6,7);b(trim,x+4,y-6,w-6)}
    for(let v=y+3;v<bank-3;v+=4){
      if(dark)b(shade,x+1,v,w-2,2);
      for(let u=x+2;u<x+w-2;u+=4)b(!roll(12)?'#ffcf75':dark?face:shade,u,v,2,2);
    }
    x+=w+1;
  }
  // Anchor the edge with a local grove. The continuation samples only the
  // stationary embankment, so no duplicate boats appear at a screen edge.
  for(let x=0;x<width+12;x+=5){
    const y=bank-5-roll(6);b(shade,x,y,5,bank-y);o(shade,x,y,6,6);o(face,x+2,y-3,5,4);b(city===19?'#e0edfa':trim,x+1,y-7,4);
  }
  // Vary the reflection sample instead of cloning a single repeated motif.
  // A bridge and its cables cannot stop midway across a river.
  const start=side<0?0:edge;
  for(let x=start;x<start+width;){
    const w=Math.min(8+roll(16),start+width-x);
    const u=side<0?roll(48):sw-w-roll(48);
    tile.drawImage(day.canvas,u,bank,w,sh-bank,x,bank,w,sh-bank);x+=w;
  }
  if(city===11){
    // Continue the stone spans at full spacing, never tile a short pillar.
    for(let x=0;x<width+12;x++){
      const u=((x+(side<0?-width:sw-edge))%82+82)%82;
      b('#6b4c65',x,150,1,18-13*Math.sqrt(1-((u-41)/41)**2));
      if(u<=4||u>=78){b('#c48681',x,151,1,17);b('#ffdbac',x,150)}
    }
  }
  if(city===6&&side<0){
    b('#373464',0,102,edge+12,6);b('#f39f7f',0,101,edge+12);
    for(let u=edge-30;u>0;u-=37)b('#373464',u,106,4,31);
  }
  if(city===14){
    if(side<0){
      for(let x=0;x<width+12;x++){
        const distance=Math.max(0,width-x);
        const peak=102+Math.sin(distance*.08)*8-Math.min(19,distance*.3)+roll(2);
        b('#5a7289',x,peak,1,144-peak);b('#9ca19a',x,peak,1,1+roll(3));
      }
      b('#682a47',0,103,width+12,6);b('#e95837',0,103,width+12,3);b('#ff9a55',0,103,width+12);
    } else for(let x=0;x<width+12;x++){
      const ridge=95+Math.sin(x*.039)*8-(x*.15)+roll(4);
      b('#39325c',x,ridge,1,sh-ridge);b('#90566a',x,ridge,1,1+roll(3));
    }
  }
  if(city===17||city===15||city===10||city===7||city===11){
    const colors=city===7?['#3c5e60','#6f8265','#a89668']:city===15?['#4d3b68','#9d4e92','#ed88ac']:
      city===11?['#4a5065','#61706a','#bd9467']:['#314352','#4f6657','#908956'];
    for(let x=0;x<width+12;x+=4){
      const y=bank-6-roll(8);b(colors[0],x,y,5,bank-y);
      o(colors[0],x,y,7,6);o(colors[1],x+1,y-4,6,4);o(colors[2],x+3,y-7,3,1);
    }
  }
  if([10,15,17].includes(city)){
    const top=city===10?83:72;
    b(shade,edge-2,top,5,bank-top);
    for(let i=0;i<12;i++){
      const x=edge+roll(32)-16,y=top+roll(12)-4;
      l(shade,edge,top+24,x,y,2);o('#314352',x,y,10,7);o('#4f6657',x+1,y-4,9,5);o('#908956',x+5,y-7,4,2);
    }
  }
  return [tile.canvas,afterDark(tile,city,false)];
}

const centers=[282,278,311,352,338,308,296,311,305,318,308,313,328,303,240,312,304,349,299,285];

// Tickets are a native-resolution crop, with the whole foreground still
// visible. No night pass, wide extensions or racing objects are needed.
export function cityPortrait(card,city){
  const paint=layer(sw,sh), animate=painters[city](paint,city);
  paint.save();animate(paint,1.8,0);paint.restore();
  const center=[242,263,306,320,336,308,270,311,332,318,295,224,328,286,237,312,304,336,299,285][city];
  card.drawImage(paint.canvas,Math.round(card.canvas.width/2)-center,card.canvas.height-sh);
}

export function panorama(width,height,city){
  const day=layer(sw,sh), animate=painters[city](day,city);
  const night=afterDark(day,city), frame=layer(sw,sh);
  // Frame the actual ensemble, not simply its tallest spire. In portrait
  // London must contain the wheel, and Brasília needs both chambers.
  const portrait=width<height, narrow=portrait||width<385;
  const widths=[234,224,227,206,224,256,248,218,223,230,237,207,248,216,293,196,255,256,255,251];
  const scale=narrow?Math.max(.8,Math.min(1.25,width/widths[city],height/272)):Math.min(1,height/272);
  const w=Math.round(sw*scale),h=Math.round(sh*scale);
  const base=Math.round(height*.61);
  const clearance=[0,0,0,2,0,0,0,2,16,0,0,0,12,6,7,14,2,7,10,4];
  const y=base-Math.round((169-(height>=310?0:clearance[city]))*scale);
  // Compose around the landmarks rather than the centre of the image.
  const mix=Math.max(0,Math.min(1,(width-290)/95));
  const focus=portrait?centers[city]:centers[city]*(1-mix)+280*mix;
  const travel=narrow ? (city===14?4:10) : Math.min(32,Math.max(7,(sw-width/scale)/3));
  const extension=Math.ceil((width-w)/scale*.5+travel+Math.abs(focus-280)+2);
  const wings=extension>0?[-1,1].map(side=>outskirts(city,side,extension,day)):null;
  const wingWidth=Math.ceil(extension*scale),overlap=Math.round(12*scale);
  const lower=layer(width,height);
  // A third plane below the quays moves past the street at a different
  // speed. The gaps between the rooftops now carry a sense of depth.
  const random=randomFrom(9900+city),pick=n=>Math.floor(random()*n);
  const cool=[1,3,4,5,6,8,12,13,14,16,17,19].includes(city);
  const g=lower.createLinearGradient(0,base,0,height);
  g.addColorStop(0,cool?'#555d8d':'#90577a');g.addColorStop(1,'#201637');
  rect(lower,g,0,base,width,height-base);
  for(let i=0;i<width;){
    const top=base+2+pick(30), size=11+pick(12),block=cool?'#303862':'#52355d';
    rect(lower,block,i,top,size,height);
    rect(lower,'#171a3e84',i,top,4,height);
    rect(lower,cool?'#8fabc2':'#d18b83',i,top,size,1);
    for(let j=top+4;j<height;j+=6)for(let u=3;u<size-3;u+=5)
      rect(lower,!pick(6)?(cool?'#8bb8db':'#ffc28c'):'#201e43',i+u,j,3,2);
    i+=size+pick(4);
  }
  return (ctx,distance,time,light)=>{
    const drift=travel*(1-2*Math.exp(-distance/1150));
    const x=Math.round(width*.5-(focus+drift)*scale);
    frame.clearRect(0,0,sw,sh);
    if(light.night<1)frame.drawImage(day.canvas,0,0);
    if(light.night>0){frame.globalAlpha=light.night;frame.drawImage(night,0,0);frame.globalAlpha=1;}
    frame.save();animate(frame,time,light.night);frame.restore();
    scroll(ctx,lower.canvas,distance*.29);
    ctx.drawImage(frame.canvas,x,y,w,h);
    if(wings){
      for(let i=0;i<2;i++){
        const left=i?x+w-overlap:x-wingWidth;
        if(left>=width || left+wingWidth+overlap<=0)continue;
        if(light.night<1)ctx.drawImage(wings[i][0],left,y,wingWidth+overlap,h);
        if(light.night>0){
          ctx.globalAlpha=light.night;
          ctx.drawImage(wings[i][1],left,y,wingWidth+overlap,h);
          ctx.globalAlpha=1;
        }
      }
    }
  };
}
