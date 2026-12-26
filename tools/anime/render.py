"""Offscreen ink and paint renderer, world Y up, colours supplied in sRGB."""
import moderngl as gl
import numpy as np
from PIL import Image
from shapes import items,polys
from math import sin,cos,pi
from pathlib import Path

def mesh(key):
    out=[]
    def quad(a,b,c,d):out.extend([a,b,c,a,c,d])
    if key==2:
        for i in range(3):
            for s in (-1,1):
                n=np.eye(3)[i]*s
                quad(*[(*np.roll([s*.5,a,b],i),*n) for a,b in ((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))])
    elif key==1 or key==0:
        u,v=(16,10) if key==1 else (44,30)
        def point(i,j):
            x=i*pi*2/u;y=(j/v-.5)*pi
            p=(cos(x)*cos(y),sin(y),sin(x)*cos(y))
            return p+p
        for i in range(u):
            for j in range(v):quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1))
    else:
        _,a,b=key
        def side(i,j):
            x,z=cos(i*pi/16),sin(i*pi/16);r=b if j else a
            return x*r,j,z*r,x,a-b,z
        for i in range(32):
            quad(side(i,0),side(i+1,0),side(i+1,1),side(i,1))
            for j in (0,1):
                n=(0,j*2-1,0)
                out.extend([(0,j,0,*n),(*side(i,j)[:3],*n),(*side(i+1,j)[:3],*n)])
    return np.array([(*v,1,1,1,0) for v in out],'f4')

VERT='''#version 330
in vec3 pos,norm;
in vec4 col,A,B,C,D;
uniform mat4 proj;
out vec4 pigment;
out vec3 N,world;
void main(){
    mat3 m=transpose(mat3(A.xyz,B.xyz,C.xyz));
    world=m*pos+vec3(A.w,B.w,C.w);
    N=transpose(inverse(m))*norm;
    pigment=vec4(col.rgb*D.rgb,col.a+D.a);
    gl_Position=proj*vec4(world,1);
}'''
FRAG='''#version 330
in vec3 N,world;
in vec4 pigment;
uniform vec3 eye;
uniform float mood;
layout(location=0) out vec4 ink;
layout(location=1) out vec2 geom;
void main(){
    vec3 n=normalize(N),v=normalize(eye-world);
    if(dot(n,v)<0)n=-n;
    float light=dot(n,normalize(vec3(-.6,.83,.53)));
    float m=smoothstep(-.08,-.035,light);
    float b=smoothstep(.68,.72,light);
    vec3 paint=pigment.rgb;
    vec3 c=paint*mix(vec3(.84,.65,.78),vec3(1.01,.975,.96),m)+vec3(.016,.002,.04)*(1.-m);
    c+=b*vec3(.048,.044,.024)*smoothstep(.15,.72,paint.r);
    c+=light*vec3(.028,.019,.01);
    float rim=smoothstep(.59,.66,dot(n,normalize(vec3(-.72,.65,-.44))))*(1.-smoothstep(.17,.51,dot(n,v)));
    c+=rim*vec3(.55,.42,.2);
    c=mix(c,paint*(1.+pigment.a*.32),clamp(pigment.a*2.,0.,1.));
    c=mix(c,c*vec3(.70,.71,.96)+vec3(.013,.005,.045),min(1.,mood)*(1.-clamp(pigment.a*2.,0.,1.)));
    ink=vec4(c,1.);
    geom=vec2(1./gl_FragCoord.w,max(rim*.6,pigment.a));
}'''
QUAD='''#version 330
out vec2 uv;
void main(){
    uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(uv*2.-1.,0.,1.);
}'''
POST='''#version 330
in vec2 uv;
uniform sampler2D scene,depth,sky,city;
uniform vec2 pix,offset;
uniform float zoom,aperture,focus,flare,mood,flash,speed;
out vec4 final;
void main(){
    vec2 pt=(uv-.5)*vec2(.8,1.)*zoom+.5;
    vec4 town=texture(city,pt+offset);
    vec3 bg=mix(texture(sky,pt+offset*.68).rgb,town.rgb,town.a);
    bg=mix(bg,bg*vec3(.48,.46,.74),mood);
    vec2 dp=texture(depth,uv).rg;
    vec4 c=texture(scene,uv);
    float line=0., edge=0.;vec3 halo=vec3(0);
    float defocus=clamp(abs(dp.r-focus)*aperture,0.,7.);
    for(int i=0;i<12;i++){
        float a=float(i)*2.4;
        vec2 unit=vec2(sin(a),cos(a))*pix;
        vec2 p=uv+unit*1.50;
        float d=texture(depth,p).r;
        line=max(line,smoothstep(.6,2.,dp.r-d));
        edge=max(edge,smoothstep(2.,4.,d-dp.r));
        vec2 w=uv+unit*(3.+float(i)*1.94);
        halo+=texture(scene,w).rgb*texture(depth,w).g;
        c+=texture(scene,uv+unit*defocus*sqrt(float(i)/11.));
    }
    c/=13.;
    vec3 im=mix(bg,c.rgb,c.a);
    float ink=max(line*.82,edge*.53)*(1.-smoothstep(.5,4.,defocus));
    im=mix(im,vec3(.137,.071,.175)+im*.09,ink*(1.-.8*min(1.,dp.g)));
    im+=halo*.032;
    vec2 q=(uv-.5)*vec2(1.778,1.);
    im*=1.042-.145*dot(q,q);
    im+=vec3(1.,.55,.18)*flare*pow(max(0.,1.-length(uv-vec2(.16,1.17))*.89),3.);
    im+=vec3(.04,.006,.05)*pow(1.-uv.y,4.);
    if(speed>0.){
        float s=(uv.y-.5)*560.;
        float d=fract(sin(floor(s)*34.6)*732.1);
        im+=speed*smoothstep(.93,.993,d)*(1.-fract(s))*smoothstep(.11,.52,abs(uv.y-.5))*vec3(.55,.77,.92);
    }
    final=vec4(mix(im,vec3(1.,.985,.9),flash),1.);
}'''

class Renderer:
    def __init__(self,w=1280,h=720,ss=1.5):
        ctx=self.ctx=gl.create_standalone_context(backend='egl')
        self.size=w,h; hi=(int(w*ss),int(h*ss));self.cache={}
        self.output=ctx.simple_framebuffer((w,h),components=3)
        self.frame=ctx.framebuffer([ctx.texture(hi,4),ctx.texture(hi,2,dtype='f2')],ctx.depth_renderbuffer(hi))
        self.pr=ctx.program(vertex_shader=VERT,fragment_shader=FRAG)
        post=self.p=ctx.program(vertex_shader=QUAD,fragment_shader=POST)
        self.flat=ctx.vertex_array(post,[])
        tex=list(self.frame.color_attachments)
        for name,color in [('sky',(255,177,153,255)),('city',(0,0,0,0))]:
            img=Image.open(name+'.png').convert('RGBA') if Path(name+'.png').exists() else Image.new('RGBA',(2,2),color)
            tex.append(ctx.texture(img.size,4,img.transpose(Image.Transpose.FLIP_TOP_BOTTOM).tobytes()))
        self.textures=tex
        for i,name in enumerate(['scene','depth','sky','city']):
            tex[i].repeat_x=tex[i].repeat_y=False;tex[i].use(i);post[name]=i
        post['pix']=(1/1280,1/720)
    def draw(self,eye=(0,4,60),aim=(0,-1,0),span=32,roll=0,offset=(0,0),zoom=.95,flare=.6,mood=0,focus=None,aperture=.035,flash=0,speed=0):
        ctx=self.ctx;pr=self.pr
        z=np.subtract(eye,aim);dist=np.linalg.norm(z);z=z/dist
        x=np.cross([sin(roll),cos(roll),0],z);x/=np.linalg.norm(x)
        R=np.stack([x,np.cross(z,x),z]);V=np.eye(4);V[:3,:3]=R;V[:3,3]=-R@eye
        f=2*dist/span
        P=np.array([[f*9/16,0,0,0],[0,f,0,0],[0,0,-1.001,-.50025],[0,0,-1,0]])
        pr['proj'].write((P@V).T.astype('f4').tobytes());pr['eye']=eye;pr['mood']=mood
        self.frame.use();self.frame.clear();ctx.enable(gl.DEPTH_TEST)
        for kind,rows in items.items():
            if kind not in self.cache:
                vb=ctx.buffer(mesh(kind));data=ctx.buffer(reserve=4096*64)
                vao=ctx.vertex_array(pr,[(vb,'3f 3f 4f','pos','norm','col'),(data,'4f 4f 4f 4f /i','A','B','C','D')]);self.cache[kind]=(vao,data)
            vao,data=self.cache[kind];data.write(np.array(rows,'f4'));vao.render(instances=len(rows))
        if polys:
            vb=ctx.buffer(np.array(polys,'f4'));data=ctx.buffer(np.array([1,0,0,0,0,1,0,0,0,0,1,0,1,1,1,0],'f4'))
            vao=ctx.vertex_array(pr,[(vb,'3f 3f 4f','pos','norm','col'),(data,'4f 4f 4f 4f /i','A','B','C','D')])
            vao.render();vao.release();vb.release();data.release()
        ctx.disable(gl.DEPTH_TEST);self.output.use()
        for name,val in dict(focus=focus or dist,aperture=aperture,offset=offset,zoom=zoom,flare=flare,mood=mood,flash=flash,speed=speed).items():self.p[name]=val
        self.flat.render(vertices=3)
        return Image.frombytes('RGB',self.size,self.output.read(components=3)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)

if __name__=='__main__':
    from shapes import reset
    from maus import cockpit
    from temple import matsuri
    r=Renderer();cockpit(2.13);r.draw(mood=.3).save('steal.png')
    reset();matsuri(1.5);r.draw((0,26,85),(0,11,0),43).save('stage.png')
