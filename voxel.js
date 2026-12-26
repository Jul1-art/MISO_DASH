// Miso's tiny software 3D stage. Project only the visible faces of each cuboid,
// then fill their scanlines using reciprocal depth (linear in screen space).
// No WebGL requirement: the whole film fits in a small, unfiltered pixel buffer.
const {sin,cos,ceil,min,max}=Math;
const shades=new Map();
function palette(hex) {
  if(shades.has(hex)) return shades.get(hex);
  const c=parseInt(hex.slice(1),16);
  const row=[.68,.83,1,1.13].map((factor,i)=>{
    const r=min(255,(c>>16)*factor+2);
    const g=min(255,(c>>8&255)*factor+1);
    const b=min(255,(c&255)*factor+max(0,2-i)*12);
    return (255<<24)|(b<<16)|(g<<8)|r;
  });
  shades.set(hex,row);
  return row;
}

export function voxelStage(ctx){
  const {width:W,height:H}=ctx.canvas;
  const zbuf=new Float32Array(W*H), left=new Int32Array(H), right=new Int32Array(H);
  const aDepth=new Float32Array(H), bDepth=new Float32Array(H);
  const px=new Float64Array(8),py=new Float64Array(8),iz=new Float64Array(8);
  let image, pixels, focal, eyeX, eyeY, eyeZ, sy,cy,sp,cp, centerY;

  // orbit, elevation and vertical field at the focus plane, in model units.
  function frame(tx,ty,tz,azimuth,elevation,distance,field,y=.45){
    sy=sin(azimuth);cy=cos(azimuth);sp=sin(elevation);cp=cos(elevation);
    eyeX=tx+sy*cp*distance;eyeY=ty+sp*distance;eyeZ=tz+cy*cp*distance;
    focal=distance*min(H,W/1.42)/field;
    centerY=H*y;
    image=ctx.getImageData(0,0,W,H);pixels=new Uint32Array(image.data.buffer);
    zbuf.fill(0);
  }
  function edge(i,j,start,end,depth){
    const y1=py[i],dy=py[j]-y1;
    if(dy<=0)return;
    const low=max(0,ceil(y1)), high=min(H,ceil(py[j]));
    for(let y=low;y<high;y++){
      const k=(y-y1)/dy,x=px[i]+k*(px[j]-px[i]);
      start[y]=ceil(x);end[y]=x;
      depth[y]=iz[i]+k*(iz[j]-iz[i]);
    }
  }
  const lx=new Float64Array(H), rx=new Float64Array(H);
  function face(a,b,c,d,color){
    const top=max(0,ceil(min(py[a],py[b],py[c],py[d])));
    const bottom=min(H,ceil(max(py[a],py[b],py[c],py[d])));
    if(top>=bottom)return;
    // The winding of these faces makes the ascending edges the left boundary.
    for(let n=0;n<4;n++){
      const i=n===0?a:n===1?b:n===2?c:d, j=n===0?b:n===1?c:n===2?d:a;
      if(py[j]>py[i])edge(i,j,left,lx,aDepth);
      else edge(j,i,right,rx,bDepth);
    }
    for(let y=top;y<bottom;y++){
      const rev=left[y]>right[y];
      const x1=max(0,rev?right[y]:left[y]),x2=min(W,rev?left[y]:right[y]);
      if(x1>=x2)continue;
      const step=(bDepth[y]-aDepth[y])/(rx[y]-lx[y]);
      let depth=aDepth[y]+step*(x1-lx[y]);
      for(let i=y*W+x1,end=y*W+x2;i<end;i++,depth+=step){
        if(depth>zbuf[i]){pixels[i]=color;zbuf[i]=depth;}
      }
    }
  }
  // A rig has its own origin, uniform scale and yaw. The directions of light
  // and the camera remain fixed in world coordinates as the models turn.
  function rig(x0=0,y0=0,z0=0,angle=0,s=1){
    const ca=cos(angle),sa=sin(angle);
    const u=(ca*(eyeX-x0)-sa*(eyeZ-z0))/s,v=(eyeY-y0)/s,w=(sa*(eyeX-x0)+ca*(eyeZ-z0))/s;
    return (hex,x,y,z,width=1,height=1,depth=1)=>{
      const colors=palette(hex);
      for(let i=0;i<8;i++){
        const a=x+((i&1)-.5)*width, b=y+(((i>>1)&1)-.5)*height, c=z+((i>>2)-.5)*depth;
        const dx=x0-eyeX+s*(a*ca+c*sa),dy=y0-eyeY+s*b,dz=z0-eyeZ+s*(c*ca-a*sa);
        const across=dx*sy+dz*cy,range=-across*cp-dy*sp;
        if(range<.25)return;
        const k=focal/range;
        px[i]=W*.5+(dx*cy-dz*sy)*k;
        py[i]=centerY-(dy*cp-across*sp)*k;
        iz[i]=1/range;
      }
      if(w>z+depth*.5)face(4,5,7,6,colors[ca-sa*.5>.4?2:1]);
      else if(w<z-depth*.5)face(0,1,3,2,colors[1]);
      if(u>x+width*.5)face(1,3,7,5,colors[sa<-.6?2:1]);
      else if(u<x-width*.5)face(0,2,6,4,colors[sa>.6?2:1]);
      if(v>y+height*.5)face(2,3,7,6,colors[3]);
      else if(v<y-height*.5)face(0,1,5,4,colors[0]);
    };
  }
  function print(){
    // One pixel of dark plum ink at depth discontinuities, like the 2D cast.
    for(let i=W;i<pixels.length-W;i++){
      const z=zbuf[i]*.938;
      if(z && (zbuf[i+1]<z || zbuf[i-1]<z || zbuf[i+W]<z || zbuf[i-W]<z)){
        pixels[i]=0xff180c10+((pixels[i]>>>1)&0x007f7f7f);
      }
    }
    ctx.putImageData(image,0,0);
  }
  return {rig,frame,print};
}
