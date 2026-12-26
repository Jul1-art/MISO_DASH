import {layer} from './art.js';
import {brushes} from './pixel.js';

// Slanted arcade capitals on an 8 × 10 grid. Inline and stacked lockups
// have separate spacing so the wordmark stays readable on tall screens.
const type={
  M:['##....##','###..###','########','########','##.##.##','##....##','##....##','##....##','##....##'],
  I:['######','######','..##..','..##..','..##..','..##..','..##..','######','######'],
  S:['.######','#######','##.....','##.....','######.','.######','.....##','#######','######.'],
  O:['.######.','########','##....##','##....##','##....##','##....##','##....##','########','.######.'],
  D:['######.','#######','##...##','##...##','##...##','##...##','##...##','#######','######.'],
  A:['.#####.','#######','##...##','##...##','#######','#######','##...##','##...##','##...##'],
  H:['##...##','##...##','##...##','#######','#######','##...##','##...##','##...##','##...##']
};
function word(ctx,text,x,y,orange) {
  const glyphs=layer(119,45);
  let left=5;
  for(const char of text){
    const rows=type[char];
    for(const [j,row] of rows.entries())for(let i=0;i<row.length;i++)if(row[i]==='#'){
      for(let k=0;k<3;k++)glyphs.fillRect(left+i*3+Math.floor((27-j*3-k)/4),j*3+4+k,4,1);
    }
    left+=rowWidth(rows);
  }
  const pal=orange?['#fff599','#ffdf58','#ffbb38','#ff8928','#ff6327']:['#ffffff','#fffbe7','#fff0c2','#ffd48d','#ffba73'];
  const ink='#211b3b';
  function stamp(color,depth,radius){
    glyphs.globalCompositeOperation='source-in';glyphs.fillStyle=color;glyphs.fillRect(0,0,119,45);
    for(let u=-radius;u<=radius;u++)for(let v=-radius;v<=radius;v++){
      if(radius&&Math.abs(u)+Math.abs(v)>radius*2-1)continue;
      ctx.drawImage(glyphs.canvas,x+u,y+depth+v);
    }
  }
  stamp(ink,6,4); stamp(ink,3,4); stamp(ink,0,4);
  stamp('#a43143',5,0); stamp('#e34d33',3,0);
  const bands=glyphs.createLinearGradient(0,4,0,31);
  for(const [i,t] of [0,.09,.55,.79,.94].entries()){if(i)bands.addColorStop(t,pal[i-1]);bands.addColorStop(t,pal[i]);}
  stamp(bands,0,0);
}
function rowWidth(rows){return rows[0].length*3+4;}

export function mark(canvas,wide){
  canvas.width=wide?236:144; canvas.height=wide?45:77;
  const ctx=canvas.getContext('2d'),{star,poly}=brushes(ctx);
  const dx=wide?121:24,dy=wide?2:34;
  if(!wide) for(let i=0;i<3;i++){
    const x=3+4*i,y=dy+9+i*8;
    poly('#211b3b',x,y,x+30,y,x+28,y+6,x+6,y+6);
    poly(i?'#ffaf28':'#ffe470',x+4,y+2,x+28,y+2,x+28,y+4,x+6,y+4);
  }
  word(ctx,'MISO',3,2,false);word(ctx,'DASH',dx,dy,true);
  star('#fffced',17,8,5);star('#fffced',dx+94,dy+26,4);
  if(!wide){star('#fff5ae',127,17,5);star('#fff4bc',135,10,2);}
}
