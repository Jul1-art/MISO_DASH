import { layer } from './art.js';
import { postcardSky } from './sky.js';
import { cityPortrait } from './panorama.js';

// Cache only the flattened snapshot. One source of art for play and the
// tour album, without keeping 20 sets of animated scene layers in memory.
const album=new Map();
export function postcard(canvas,level){
  const {index,seed}=level;
  if(!album.has(index)){
    const paint=layer(448,192);
    postcardSky(paint,index,seed);
    cityPortrait(paint,index);
    album.set(index,paint.canvas);
  }
  const picture=album.get(index);
  canvas.width=picture.width;
  canvas.height=picture.height;
  canvas.getContext('2d').drawImage(picture,0,0);
}
