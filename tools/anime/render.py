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
# Directional soft shadows share a world-space matrix across every cut.
SHADOW_VERT='''#version 330
in vec3 pos;
in vec4 A,B,C;
uniform mat4 proj;
void main(){
    vec3 world=transpose(mat3(A.xyz,B.xyz,C.xyz))*pos+vec3(A.w,B.w,C.w);
    gl_Position=proj*vec4(world,1.);
}'''
SHADOW_FRAG='''#version 330
void main(){}'''
FRAG='''#version 330
in vec3 N,world;
in vec4 pigment;
uniform vec3 eye;
uniform float mood;
uniform sampler2D shadowMap;
uniform mat4 sunMatrix;
layout(location=0) out vec4 ink;
layout(location=1) out vec2 geom;
float shadow(vec3 n){
    vec4 clip=sunMatrix*vec4(world,1.);
    vec3 p=clip.xyz/clip.w*.5+.5;
    if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;
    float bias=.00021+.0008*(1.-max(0.,dot(n,normalize(vec3(-.52,.82,.47)))));
    float sum=0.;
    for(int i=0;i<16;i++){
        float a=float(i)*2.399963;
        vec2 d=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/16.)*2.7/2048.;
        sum+=p.z-bias<=texture(shadowMap,p.xy+d).r?1.:0.;
    }
    return sum/16.;
}
void main(){
    vec3 n=normalize(N),v=normalize(eye-world);
    if(dot(n,v)<0.)n=-n;
    vec3 sun=normalize(vec3(-.52,.82,.47));
    float ndl=dot(n,sun),cast=shadow(n);
    // Continuous painted light keeps volumes legible in the shadows.
    float key=.62*smoothstep(-.16,.23,ndl)+.38*smoothstep(.32,.91,ndl);
    vec3 paint=pigment.rgb;
    float hemi=.5+.5*n.y;
    vec3 ambient=mix(vec3(.37,.37,.53),vec3(.58,.58,.70),hemi);
    vec3 c=paint*(ambient+vec3(.58,.48,.34)*key*(.13+.87*cast));
    float rim=pow(1.-max(0.,dot(n,v)),3.)*smoothstep(-.23,.65,dot(n,normalize(vec3(-.72,.53,-.44))));
    c+=rim*vec3(.31,.21,.095);
    float brush=sin(world.x*4.8+sin(world.y*1.7))*sin(world.z*4.3+world.y*2.1);
    c+=brush*.0038;
    c=mix(c,paint*(1.+pigment.a*.14),clamp(pigment.a*1.5,0.,1.));
    c=mix(c,c*vec3(.76,.81,1.03)+vec3(.004,.004,.015),mood*(1.-clamp(pigment.a*2.,0.,1.)));
    ink=vec4(c,1.);
    geom=vec2(1./gl_FragCoord.w,max(rim*.15,pigment.a));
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
uniform float zoom,aperture,focus,flare,mood,flash,speed,time;
out vec4 final;
void main(){
    vec2 pt=(uv-.5)*vec2(.8,1.)*zoom+.5;
    vec4 town=texture(city,pt+offset);
    vec3 bg=mix(texture(sky,pt+offset*.68).rgb,town.rgb,town.a);
    bg=mix(bg,bg*vec3(.48,.50,.74),mood);
    vec2 dp=texture(depth,uv).rg;
    vec4 c=texture(scene,uv);
    float line=0.,edge=0.;vec3 halo=vec3(0.);
    float defocus=clamp(abs(dp.r-focus)*aperture,0.,5.5);
    for(int i=0;i<16;i++){
        float a=float(i)*2.399963;
        vec2 unit=vec2(sin(a),cos(a))*pix;
        float d=texture(depth,uv+unit*1.05).r;
        line=max(line,smoothstep(.8,2.8,dp.r-d));
        edge=max(edge,smoothstep(2.5,5.5,d-dp.r));
        vec2 w=uv+unit*(2.+float(i)*1.35);
        halo+=texture(scene,w).rgb*min(1.8,texture(depth,w).g);
        c+=texture(scene,uv+unit*defocus*sqrt((float(i)+.5)/16.));
    }
    c/=17.;
    vec3 im=mix(bg,c.rgb,c.a);
    float ink=max(line*.57,edge*.27)*(1.-smoothstep(.5,4.,defocus));
    im=mix(im,vec3(.15,.095,.19)+im*.07,ink*(1.-.8*min(1.,dp.g)));
    im+=halo*.012;
    vec2 q=(uv-.5)*vec2(1.778,1.);
    im*=1.025-.112*dot(q,q);
    // A restrained sun veil avoids washing the entire frame orange.
    float sun=pow(max(0.,1.-length((uv-vec2(.19,1.13))*vec2(1.,.8))),4.);
    im+=vec3(1.,.62,.29)*min(flare,2.)*.105*sun;
    if(speed>0.){
        float s=(uv.y-.5)*560.;
        float d=fract(sin(floor(s)*34.6)*732.1);
        im+=speed*smoothstep(.985,.998,d)*(1.-fract(s))*smoothstep(.19,.52,abs(uv.y-.5))*vec3(.28,.41,.50);
    }
    float grain=fract(sin(dot(floor(uv/pix)+vec2(time*11.7,time*5.1),vec2(12.9898,78.233)))*43758.5453)-.5;
    im+=grain/320.;
    final=vec4(mix(im,vec3(1.,.985,.9),flash),1.);
}'''


def view_matrix(eye,aim,roll=0):
    z=np.subtract(eye,aim);dist=np.linalg.norm(z);z=z/dist
    x=np.cross([sin(roll),cos(roll),0],z);x/=np.linalg.norm(x)
    R=np.stack([x,np.cross(z,x),z]);V=np.eye(4);V[:3,:3]=R;V[:3,3]=-R@eye
    return V,dist


class Renderer:
    """Instanced geometry, shadow pass, bloom, optical blur and film grain.

    Geometry and time are supplied explicitly; repeated isolated frames are
    identical. The OpenGL context never relies on an accumulated simulation.
    """
    def __init__(self,w=1280,h=720,ss=1.5):
        ctx=self.ctx=gl.create_standalone_context(backend='egl')
        self.size=w,h;hi=(int(w*ss),int(h*ss));self.cache={}
        self.output=ctx.simple_framebuffer((w,h),components=3)
        self.frame=ctx.framebuffer([ctx.texture(hi,4),ctx.texture(hi,2,dtype='f2')],ctx.depth_renderbuffer(hi))
        self.pr=ctx.program(vertex_shader=VERT,fragment_shader=FRAG)
        self.sp=ctx.program(vertex_shader=SHADOW_VERT,fragment_shader=SHADOW_FRAG)
        self.shadow=ctx.depth_texture((2048,2048));self.shadow.compare_func=''
        self.shadow.repeat_x=self.shadow.repeat_y=False
        self.sf=ctx.framebuffer(depth_attachment=self.shadow)
        sun,_=view_matrix((-120,200,140),(0,7,0))
        ortho=np.array([[1/138,0,0,0],[0,1/112,0,0],[0,0,-2/420,-1],[0,0,0,1]],'f4')
        light=(ortho@sun).T.astype('f4').tobytes()
        self.sp['proj'].write(light);self.pr['sunMatrix'].write(light);self.pr['shadowMap']=4
        post=self.p=ctx.program(vertex_shader=QUAD,fragment_shader=POST)
        self.flat=ctx.vertex_array(post,[])
        tex=list(self.frame.color_attachments)
        for name,color in [('sky',(255,177,153,255)),('city',(0,0,0,0))]:
            img=Image.open(name+'.png').convert('RGBA') if Path(name+'.png').exists() else Image.new('RGBA',(2,2),color)
            tex.append(ctx.texture(img.size,4,img.transpose(Image.Transpose.FLIP_TOP_BOTTOM).tobytes()))
        self.textures=tex
        for i,name in enumerate(['scene','depth','sky','city']):
            tex[i].repeat_x=tex[i].repeat_y=False;tex[i].filter=(gl.LINEAR,gl.LINEAR);post[name]=i
        post['pix']=(1/hi[0],1/hi[1])

    def _geometry(self):
        calls=[]
        for kind,rows in items.items():
            if kind not in self.cache:
                vb=self.ctx.buffer(mesh(kind));data=self.ctx.buffer(reserve=8192*64)
                vao=self.ctx.vertex_array(self.pr,[(vb,'3f 3f 4f','pos','norm','col'),(data,'4f 4f 4f 4f /i','A','B','C','D')])
                svao=self.ctx.vertex_array(self.sp,[(vb,'3f 28x','pos'),(data,'4f 4f 4f 16x /i','A','B','C')])
                self.cache[kind]=(vao,svao,data)
            vao,svao,data=self.cache[kind]
            data.write(np.asarray(rows,'f4'));calls.append((vao,svao,len(rows)))
        disposable=[]
        if polys:
            vb=self.ctx.buffer(np.asarray(polys,'f4'))
            data=self.ctx.buffer(np.array([1,0,0,0,0,1,0,0,0,0,1,0,1,1,1,0],'f4'))
            vao=self.ctx.vertex_array(self.pr,[(vb,'3f 3f 4f','pos','norm','col'),(data,'4f 4f 4f 4f /i','A','B','C','D')])
            svao=self.ctx.vertex_array(self.sp,[(vb,'3f 28x','pos'),(data,'4f 4f 4f 16x /i','A','B','C')])
            calls.append((vao,svao,1));disposable=[vao,svao,vb,data]
        return calls,disposable

    def draw(self,eye=(0,4,60),aim=(0,-1,0),span=32,roll=0,offset=(0,0),zoom=.95,flare=.6,mood=0,focus=None,aperture=.035,flash=0,speed=0,time=0):
        ctx=self.ctx;pr=self.pr
        V,dist=view_matrix(eye,aim,roll)
        f=2*dist/span
        P=np.array([[f*9/16,0,0,0],[0,f,0,0],[0,0,-1.001,-.50025],[0,0,-1,0]])
        pr['proj'].write((P@V).T.astype('f4').tobytes());pr['eye']=eye;pr['mood']=mood
        calls,disposable=self._geometry()
        ctx.enable(gl.DEPTH_TEST)
        self.sf.use();self.sf.clear(depth=1.)
        for _,svao,count in calls:svao.render(instances=count)
        self.shadow.use(4)
        self.frame.use();self.frame.clear()
        for vao,_,count in calls:vao.render(instances=count)
        for item in disposable:item.release()
        ctx.disable(gl.DEPTH_TEST);self.output.use()
        for i,tex in enumerate(self.textures):tex.use(i)
        for name,val in dict(focus=focus if focus is not None else dist,aperture=aperture,offset=offset,zoom=zoom,flare=flare,mood=mood,flash=flash,speed=speed,time=time).items():self.p[name]=val
        self.flat.render(vertices=3)
        return Image.frombytes('RGB',self.size,self.output.read(components=3)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)

if __name__=='__main__':
    from shapes import reset
    from maus import cockpit
    from temple import matsuri
    r=Renderer();cockpit(2.13);r.draw(mood=.3).save('steal.png')
    reset();matsuri(1.5);r.draw((0,26,85),(0,11,0),43).save('stage.png')
