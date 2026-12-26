from math import sin,cos,sqrt,pi
import numpy as np
from contextlib import contextmanager
from functools import lru_cache

items={};polys=[]
base=np.eye(4)

def reset():
    items.clear();polys.clear()

@lru_cache(None)
def rgb(c):
    h=c.lstrip('#')
    if len(h)==3:h=''.join(x*2 for x in h)
    return tuple(int(h[i:i+2],16)/255 for i in [0,2,4])

def vector(s):return (s,s,s) if np.isscalar(s) else s

@contextmanager
def rig(pos=(0,0,0),rot=(0,0,0),s=1):
    global base
    a,b,c=rot;X,Y,Z=cos(a),cos(b),cos(c);x,y,z=sin(a),sin(b),sin(c)
    mat=np.array([[Y*Z,x*y*Z-X*z,X*y*Z+x*z,pos[0]],[Y*z,X*Z+x*y*z,X*y*z-x*Z,pos[1]],[-y,Y*x,X*Y,pos[2]],[0,0,0,1]],dtype=float)
    mat[:3,:3]*=vector(s)
    prev=base;base=base@mat
    try:yield
    finally:base=prev

def item(kind,c,p,r,g):
    x,y,z=vector(r);m=base
    a,b,d=base[:3,:3]@p+base[:3,3]
    items.setdefault(kind,[]).append((m[0,0]*x,m[0,1]*y,m[0,2]*z,a,m[1,0]*x,m[1,1]*y,m[1,2]*z,b,m[2,0]*x,m[2,1]*y,m[2,2]*z,d,*rgb(c),g))

def ball(c,p,r,g=0):
    a=vector(r);item(0 if max(a)>.82 else 1,c,p,a,g)

def box(c,p,d,g=0):item(2,c,p,d,g)

def rod(c,a,b,r,r2=None,g=0):
    if r2 is None:r2=r
    x,y,z=b[0]-a[0],b[1]-a[1],b[2]-a[2];l=sqrt(x*x+y*y+z*z)
    if l<.00001:return
    if abs(y)<l*.999:m=sqrt(x*x+z*z);u,v,w=z/m,0,-x/m
    else:m=sqrt(y*y+z*z);u,v,w=0,z/m,-y/m
    fac=max(r,r2,.00001)
    mat=base[:3]@np.array([[fac*u,x,fac*(v*z-w*y)/l,a[0]],[fac*v,y,fac*(w*x-u*z)/l,a[1]],[fac*w,z,fac*(u*y-v*x)/l,a[2]],[0,0,0,1]])
    items.setdefault((3,round(r/fac,2),round(r2/fac,2)),[]).append((*mat.ravel(),*rgb(c),g))

def face(c,points,g=0):
    p=np.asarray(points)@base[:3,:3].T+base[:3,3]
    for b,d in zip(p[1:-1],p[2:]):
        n=np.cross(b-p[0],d-p[0]);n/=max(np.linalg.norm(n),1e-8)
        polys.extend([(*v,*n,*rgb(c),g) for v in (p[0],b,d)])

def bead(c,points,radii,g=0):
    rr=[radii]*len(points) if np.isscalar(radii) else radii
    for i,(p,r) in enumerate(zip(points,rr)):
        if r>.001:ball(c,p,r,g)
        if i:rod(c,points[i-1],p,rr[i-1],r,g)
