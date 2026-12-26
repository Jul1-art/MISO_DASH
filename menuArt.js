import { brushes } from './pixel.js';

const ink='#251b40', white='#fff9dc', sun='#ffd654';

// Far plane: a different slice of the same skyline at three times of day.
// A little negative space around the centre keeps each silhouette legible.
function backdrop(ctx, id){
  const {box:b,star}=brushes(ctx);
  const [sky,light,haze,far,near]={
    start:['#288bbb','#3dc5cf','#94f3d6','#46bbbf','#287f9f'],
    daily:['#594097','#8660cb','#e486c0','#8045a3','#55377d'],
    shopOpen:['#ee665c','#ff9662','#ffd986','#ea8170','#b65065']
  }[id];
  b(sky,0,0,72,30); b(light,0,10,72,20); b(haze,0,19,72,11);
  b('#ffffff5c',0,0,72,2); b('#ffffff2e',0,2,72,1);
  for(const [x,y,w] of [[0,15,6],[6,21,5],[11,17,9],[22,20,9],[42,18,12],[54,16,4],[59,14,7],[67,19,5]]){
    b(far,x,y,w,30-y);b(far,x+1,y-2,2,2);
    b('#fff5b98c',x+1,y+1,1,1);
  }
  if(id==='start'){
    // Long white tails curling away from the winged shoe.
    for(const [x,y] of [[-4,12],[57,17]]){
      b(white,x,y,19,2);b(white,x+3,y-2,10,2);b(white,x+5,y-4,6,2);
      b('#baf6df',x+4,y+1,12,1);
    }
    b(white,9,18,8,1);b(white,13,15,11,1);b(white,4,21,17,1);
  }else if(id==='daily'){
    for(const [x,y] of [[5,5],[21,11],[25,4],[52,17],[61,9],[68,4],[7,21],[60,5]]) b(white,x,y);
    b('#ffc6db',14,19,8);b('#ffc6db',51,12,5);
  }else{
    for(const [x,y,w] of [[1,12,7],[13,9,8],[55,18,8],[62,12,9]]){
      b('#ffebaa',x,y,w);b('#ffebaa',x+2,y-1,w-3);
    }
  }
  for(const [x,y,w] of [[0,23,11],[10,25,6],[17,23,7],[25,26,18],[44,24,10],[54,26,8],[62,21,11]]){
    b(near,x,y,w,30-y);b(near,x+2,y-1,2,1);
    for(let i=2;i<w-1;i+=3)b('#fff5bb8f',x+i,y+2,1,1);
  }
  star(white,12,7,2);star(white,57,8,2);star(sun,18,24,1);star(white,63,18,1);
  b('#21163969',0,29,72);
}

// The red high-top points in the direction of travel. The small wing has
// three distinct feather tips, and a gold stripe repeats the title colours.
function sneaker({box:b,poly:p,line:l}){
  p(ink,7,10,15,6,20,5,22,11,28,15,33,15,35,18,35,23,32,26,7,26,5,23,5,17);
  p('#a92f51',8,11,18,7,21,13,28,17,33,17,33,22,7,22,7,17);
  p('#ff5b4f',9,11,17,8,20,14,27,17,22,19,7,19);
  b('#ff8c5f',13,11,6,2);b('#ffc94f',13,16,7,2);b('#ff9549',17,18,4,1);
  p(white,8,11,16,7,19,7,19,9,10,13);
  for(let i=0;i<3;i++){
    const x=20+i*2,y=10+i*2;
    l(ink,x,y,x-2,y+2,2);l(white,x-1,y,x-3,y+2,2);
  }
  p(ink,23,21,26,16,31,15,34,17,34,22);
  p(white,25,21,27,18,29,17,32,17,34,19,34,21);
  b(white,7,21,26,2);b('#92dded',7,23,25,1);b('#4e92be',9,24,21,1);
  b(ink,7,21,15,1);b(ink,27,23,1,2);b(ink,23,23,1,2);
  p(ink,1,3,7,5,14,7,16,10,15,15,12,18,7,18,7,16,4,16,4,13,2,13,2,8,0,6);
  p('#8acbe3',2,5,12,8,14,11,13,15,9,16,6,13);
  p(white,2,5,12,8,14,11,7,10,4,9);
  b(white,4,10,4,2);b(white,7,11,5,2);b(white,7,14,5,1);b(white,9,15,3,1);
}

// Brass case, scarlet hand and a bright reflection on the glass.
function stopwatch({box:b,oval:o,line:l,star}){
  b(ink,14,1,8,5);b(ink,16,5,4,3);b(sun,15,2,6,2);b(white,15,2,4);
  for(const x of [7,25]){
    b(ink,x-1,6,5,5);b(ink,x,5,3,7);b('#ee6951',x,6,3,3);b('#ffc67b',x,6,2);
  }
  o(ink,18,17,12);o('#df633a',18,17,10);o(sun,18,16,10);
  o(white,17,15,9);o(ink,18,17,8);o('#a9d6ef',18,17,7);o(white,18,18,6);
  for(const a of [-1,1]){b(ink,17,17+a*6,2,2);b(ink,17+a*6,16,2,2);}
  l('#f24e52',18,17,21,12,2);b(ink,16,15,4,4);b('#ef5c42',17,16,2,2);
  b('#ff963c',10,22,2,1);star('#fffce3',10,10,2);star('#fff6b3',27,21,1);
}

// Red-and-cream shop awning, a lit window and a turquoise glass door.
function shop({box:b,poly:p}){
  b(ink,5,11,26,16);b('#bd5051',7,13,22,12);b('#ffbf57',7,16,22,8);
  b(ink,9,16,10,8);b(ink,21,16,7,10);b('#31a0af',10,17,8,5);
  b('#68eeea',10,17,8,3);b('#bffff2',10,17,4);b('#bffff2',10,18,2);
  b(ink,14,17,1,5);b(white,8,23,11);b('#813352',9,24,10);
  b('#217297',22,17,4,8);b('#51cad8',22,17,4,4);b('#c8f7ef',22,17,3);b(sun,22,22,1,2);
  b(ink,4,26,28,2);b('#ffcb76',20,26,9);
  p(ink,2,9,7,3,29,3,34,9,34,15,32,15,32,16,4,16,4,15,2,15);
  for(let i=0;i<5;i++){
    const x=3+i*6,t=8+i*4;
    const bright=i%2?white:'#ff5a52',shade=i%2?'#ffc680':'#b72850';
    p(bright,t,5,t+4,5,x+6,10,x+6,13,x,13,x,10);
    b(shade,x,11,6,2);b(shade,x+1,13,4);b(ink,x,13);b(ink,x+5,13);
    b(i%2?'#ffffff':'#ffad75',t,5,4);b(bright,x+1,11,3);
  }
}

// Paint once at native sprite resolution. The DOM owns the controls,
// accessible names, live records and balance; the canvases are decoration.
export function drawMenuArt(){
  for(const [id,paint] of Object.entries({start:sneaker, daily:stopwatch, shopOpen:shop})){
    const [sky,icon]=document.getElementById(id).querySelectorAll('canvas');
    backdrop(sky.getContext('2d'),id);
    paint(brushes(icon.getContext('2d')));
  }
}
