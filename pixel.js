// Integer scanlines keep silhouettes crisp at any device pixel ratio.
export function brushes(ctx) {
  function box(c,x,y,w=1,h=1) {
    ctx.fillStyle=c;
    ctx.fillRect(Math.round(x), Math.round(y),Math.round(w),Math.round(h));
  }
  function oval(c,x,y,rx,ry=rx) {
    rx=Math.round(rx); ry=Math.max(1,Math.round(ry));
    for (let j=-ry;j<=ry;j++) {
      const dx=Math.round(rx*Math.sqrt(1-j*j/((ry+.25)**2)));
      box(c,x-dx,y+j,dx*2+1);
    }
  }
  function line(c,x,y,u,v,s=1) {
    const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))) || 1;
    for(let i=0;i<=n;i++) box(c,x+(u-x)*i/n,y+(v-y)*i/n,s,s);
  }
  function poly(c,...coords) {
    const ys=coords.filter((_,i)=>i%2);
    for(let y=Math.floor(Math.min(...ys));y<Math.max(...ys);y++) {
      const xs=[];
      for(let i=0,j=coords.length-2;i<coords.length;j=i,i+=2) {
        const y1=coords[i+1],y2=coords[j+1];
        if ((y1>y+.5)===(y2>y+.5)) continue;
        xs.push(Math.round(coords[i]+(y+.5-y1)*(coords[j]-coords[i])/(y2-y1)));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2) box(c,xs[i],y,xs[i+1]-xs[i]);
    }
  }
  function star(c,x,y,r) {
    box(c,x-r,y,r*2+1); box(c,x,y-r,1,r*2+1);
    if(r>2) box(c,x-1,y-1,3,3);
  }
  return {box,oval,line,poly,star};
}
