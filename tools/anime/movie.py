"""The lantern picnic. Six cuts at 128 BPM; all cues use local seconds."""
from miso import *
from temple import matsuri,_lantern,_cherry
from maus import cockpit
from drone import drone
from friends import rabbit,chick,bowl
from render import Renderer
from random import Random
import numpy as np

def ramp(x,a,b):
    u=max(0,min(1,(x-a)/(b-a)))
    return u*u*(3-2*u)

def bell(x,c,w):return exp(-((x-c)/w)**2)

def star(x,y,z,r,c='ffec73',angle=0):
    if r<.06:return
    with rig((x,y,z),rot=(0,0,angle),s=r):
        for i in range(4):
            with rig(rot=(0,0,i*pi/2)):
                face(c,[(-.24,0,0),(0,1.39 if i%2==0 else 1,0),(.24,0,0)],1)
        ball('fffbdb',(0,0,0),(.26,.26,.2),1.2)

def dusk(t,cat):
    # Track past two garlands of paper lanterns. The foreground sweeps the
    # gate while the birds and clouds travel independently beyond the pylons.
    u=ramp(t,-1,4.4);p=25-51*u
    for i in [0,1]:
        z=8+33*i
        def rope(x):return (x,26+5*i+.0029*(x+26-45*i)**2,z)
        bead(ink,[rope(x) for x in range(-93,95,6)],.142)
        for j in range(-5,6):_lantern(rope(j*15.6+3*i),1.96+i*.18,t,j*.56,i==0 and j%3==1)
    # Gently bending sakura, a fragment of the vermilion shrine gate.
    with rig((-3,-19,25),s=(-1.43,1.43,1.43)):_cherry(t)
    with rig((5,-18,34),s=1.18):_cherry(t)
    for i in range(6):
        x=-36+t*15-i*4.7;y=12+sin(t*4+i)*1.4+i%3*3;dz=-35-i*2
        for s in [-1,1]:
            f=sin(t*12-i)*1.26
            bead('55365c',[(x,y,dz),(x+s*.93,y+.36+f*.48,dz-.48),(x+s*2.15,y+f,dz-1)],[.2,.16,.016])
    for k in range(3):
        bead('36223e',[(i,-10-k*1.25+.0037*(i-2)**2,-1) for i in range(-70,80,5)],.112)
    for x in [-42,38]:
        rod('4a2943',(x,-35,0),(x,10,0),1.31,.87)
        for y in [3,6]:
            box('783644',(x,y,0),(12,.81,1.1))
            for j in [-1,1]:rod('432539',(x+j*4.5,y,0),(x+j*4.5,y+1.49,0),.41)
    return dict(eye=(p,10-5*u,88),aim=(p*.86,7-3*u,0),span=53-u*7,zoom=.91-.15*u,offset=(.081-u*.15,.038-u*.088),flare=.8+.12*sin(t*.7),focus=78,aperture=.18,roll=.048-.067*u)

def shadow(x,z,w,h):
    # A contact patch supplements the real directional shadow under fur.
    ball('783e47',(x,.018,z),(w*.76,.012,h*.73))
def banquet(t,cat,raid=False):
    m=t+3.75*raid
    matsuri(m);rnd=Random(42)
    shock=ramp(t,.17,.72) if raid else 0
    turn=ramp(t,1.68,3.25) if raid else 0
    wave=ramp(t,.38,.79)-ramp(t,1.02,1.46) if not raid else 0
    for x,z,w,h in [(-16,0,8,6),(16.44,-.5,6,4),(8.33,4,3.34,2.5)]:shadow(x,z,w,h)
    with rig((-16,0,0),rot=(0,.74+turn*.62,0)):
        pup(m,cat,wave=wave,look=(.18-.56*shock-.2*wave,-.27+.27*shock,.13*cos(t*3)-wave*.14),
            blink=max(bell(t,.83,.097),bell(t,2.79,.11)),mouth=(.68+.23*sin(t*11)) if not raid else .07+shock*.59,gaze=.22)
    with rig((16.44,0,-.5),rot=(0,-.54+.55*turn,0)):rabbit(m,shock)
    with rig((8.33,0,4),rot=(0,-.55+turn*.92,0)):chick(m,shock)
    if not raid:
        drop=1-ramp(t,.65,1.36);x=-4.8*drop;y=.12*bell(t,1.48,.07)
        with rig((x,y,5),rot=(0,.09*t,drop*.13)):bowl(t)
        for j in range(10):
            begin=1.11+.035*j
            if begin<t<begin+.28:
                r=(t-begin)/.28
                ball(['cf5e25','f1973c','fdb352'][j%3],(-4+4*r+.89*sin(j*13),6+4.6*(1-r*r),5+sin(j)),(.43,.51,.51))
        for j in range(10):
            x,y=rnd.uniform(-6,6),rnd.uniform(6.6,11)
            star(x,y+1.67*drop,9,1.23*max(bell(t,.68+j*.061,.169),bell(t,3.12+j*.032,.118)),angle=t*.39)
        u=ramp(t,-.25,2.96)
        return dict(eye=(12-21*u,26-6*u,81+6*u),aim=(-3+u,9.72+.59*u,1),span=40-3.4*u+2*ramp(t,3,3.75),zoom=.85+.035*u,offset=(.054-.08*u,-.03),roll=-.031+.056*u,flare=1.35)
    descend=1-ramp(t,-.19,1.3)
    lift=ramp(t,1.67,3.57);grab=ramp(t,1.21,1.46)
    x=38*ramp(t,2.36,4.02);y=lift*15+max(t-2.75,0)**2*7;z=5-7*turn
    with rig((x,y,z),rot=(0,.73*turn,.07*sin(13*t)*lift-.22*turn)):
        bowl(m)
        with rig((0,11+descend*26,0),rot=(0,-.43*descend,descend*.21)):drone(t,grab)
    for s in [1]:
        with rig((x+22*s+3*sin(3*t),y+20+3*sin(6*t+s)+13*descend,-6-5*turn),rot=(0,-s*.27+turn,cos(4*t)*.17),s=.58):drone(t+.7*s,.14)
    for s in [-1,1]:
        star(s*4.61,4.44,9,1.88*bell(t,1.46,.084),angle=s*.27)
    push=bell(t,1.48,.58);shake=bell(t,1.48,.11)
    return dict(eye=(7-14*turn,19-3*push+turn*17,82),aim=(x*.83,10.87-5.5*push+y*.88,3),span=37-13*push+5*turn,zoom=.88-.16*push,offset=(.043*turn,.074*lift),roll=-.095+.21*turn+.05*shake*sin(t*92),flash=.28*shake,flare=1.34)
def heist(t,cat):
    # Establish MAUS' aircraft before the switch insert and the laugh.
    # It shares the tandem canopy and olive palette of the playable boss.
    if t<1.08:
        from helicopter import hind
        u=ramp(t,-.25,1.35)
        with rig((5-10*u,.8*sin(t*3),0),rot=(.02,-.12+.12*u,-.025+.05*u)):
            hind(t)
        return dict(eye=(48-6*u,20+u*3,84),aim=(-3+2*u,1.7,0),span=45-4*u,
                    zoom=.89-.04*u,offset=(.05-.03*u,.02),roll=-.03+.04*u,
                    flare=.7,focus=95,aperture=.026)
    cockpit(t)
    tilt=sin(t*.91);hit=bell(t,1.61,.067)
    if 1.08<=t<2:
        u=ramp(t,1,2)
        for i in range(4):star(13.44+3.76*cos(i*pi/2+.3),-7.72+2.26*sin(i*pi/2+.3),10,1.28*bell(t,1.72,.1),angle=t*.5)
        return dict(eye=(20,4,35),aim=(12.13,-6.77-u*.84,8),span=15.1-u*2.41-hit*.84,roll=.17+.09*hit,focus=30,mood=.41,flash=.31*hit)
    laugh=sin((t-2.02)*pi*3)**2 if 2<t<3.3 else 0
    u=ramp(t,.03,1.14) if t<2 else 1-ramp(t,2,3.58)
    return dict(eye=(-13*cos(t*1.58),4+2*tilt,61),aim=(u*2.31,-1.67+.6*laugh,1),span=37-u*7-2*laugh,zoom=.77,offset=(.09*cos(t*1.58),.061),mood=.53,roll=.06*cos(t*2),flare=.21)
def vow(t,cat):
    # A wide-eyed reaction, a hard blink and a cutting eyeline. Cross the
    # extreme close-up on a glint, then truck past the flying bandanna.
    matsuri(t)
    pivot=ramp(t,1.96,3.64); crouch=bell(t,3.24,.28); bark=bell(t,1.35,.13)+.75*bell(t,1.66,.11)
    resolve=ramp(t,.25,.49);spark=bell(t,.65,.18);surge=ramp(t,3.35,3.89)
    angle=.18+.16*resolve+pivot*.81;h=17.03-2.52*crouch+1.4*bark
    with rig((-16+22*surge,h-17.03,1),rot=(0,angle,0)):
        pup(t,cat,look=(-.18+.26*resolve-.29*bark+.14*crouch,.1,.083-.16*resolve),blink=bell(t,.33,.082),angry=resolve*.76,mouth=.17+.79*bark if t<1.99 else .16,gaze=.03+.22*pivot)
    if t<1.11:
        # optical flare travelling over the amber iris
        star(-18.09+(t-.51)*11.1,18.41,12.54,1.18*spark,'fff8c2',t*1.74)
        return dict(eye=(-5,17,53),aim=(-13.28,17.31,6.7),span=13.36-ramp(t,0,1)*3,roll=-.075,zoom=.72,aperture=.16,flash=.14*spark,flare=.21)
    rnd=Random(4)
    for i in range(62):
        a=i*2.4;x,y=cos(a),sin(a);l=23.42+rnd.random()*14-6*bark-7*surge
        rod('ffe495' if i%2 else 'fff6cc',(-16+l*x,h+l*y*.76,-6),(-16+56*x,h+44*y,-6),.014,.15+rnd.random()*.61,g=.7)
    return dict(eye=(3-pivot*17,13.88+2*pivot,55),aim=(-16+surge*7,14.5-crouch*.87,1.8),span=23.8+9.5*ramp(t,1.1,1.97)+3*pivot-8*surge,roll=.072-.157*pivot+.03*bark,zoom=.72,offset=(-.13+.26*pivot,.08),speed=.58*bark+surge,aperture=.16,flare=1+bark+2*surge)
def dash(t,cat):
    from roofs import roofs
    roofs(t)
    rise=max(0,min(1,(t-.57)/1.49));arc=4*rise*(1-rise);y=15*arc
    jump=ramp(t,.57,.84)-ramp(t,1.77,2.04)
    end=ramp(t,2.55,3.74);fire=bell(t,1.19,.09);pop=bell(t,1.86,.14)
    if t<.69 or t>1.97:shadow(0,0,8-arc*3,4)
    with rig((0,y,0),rot=((rise-.5)*arc*.72,1.36-.21*end,(.5-rise)*arc*.47)):
        pup(t,cat,run=1,jump=jump,angry=.76,look=(-.068-.16*fire,-.19-.44*end,-.037),mouth=.19+.63*fire+.63*end,gaze=.11)
    # Trailing drone breaks formation, ahead of Miso's EMP shot.
    dx,dy,dz=32.2-2.18*t,22.42+2.54*sin(t*4)+.69*t/1.82,3.7
    if t<1.82:
        with rig((dx,dy,dz),rot=(0,-.69+t*.21,.2*cos(t*4)),s=.68):drone(t,1)
    # A charged bell casts an EMP pulse rather than firing from the mouth.
    charge=bell(t,1.12,.145)
    if charge>.018:
        with rig((6.7,y+8.6,1.4)):
            star(0,0,2,3.1*charge,'d8fff4',t*2)
            for j in range(12):
                a=j*pi/6+t*2
                ball('9affdf',(2.8*cos(a),2.8*sin(a),1),.16*charge,1.2)
    if 1.035<t<1.82:
        v=max(0,min(1,(t-1.18)/.64))
        pos=(6.7*(1-v)+v*dx, (y+8.6)*(1-v)+v*dy,1.4*(1-v)+v*dz)
        with rig(pos,rot=(0,0,-.29)):
            ball('19dacb',(0,0,0),(2.4,1.42,1.42),.9);ball('e0ffde',(.4,0,.67),(1.8,1.1,1.1),1.25)
            star(0,0,1.6,4.4*fire,'ddffff',.83)
            for i in range(6):
                a=i*1.06+t*7
                rod('67fff1',(-1,2*cos(a),2*sin(a)),(-v*10,cos(a),sin(a)),.45,.02,.81)
    if 1.82<=t<2.61:
        u=ramp(t,1.82,2.58);rnd=Random(3)
        with rig((28,25,4)):
            for j in range(22):
                a=j*2.4;x,y=cos(a),sin(a);l=rnd.uniform(6,22)*sqrt(u)
                if j%3:
                    star(x*l,y*l,2,(1-u)*rnd.uniform(1,4),['ffda3e','a6fff1','ff8c98'][j%3],a+t*5)
                else:
                    ball('fcf1da',(x*l*.51,y*l*.51,0),4*(1-u),.2)
            star(0,0,3,7.2*pop,'fcffe4',.15)
    return dict(eye=(20+end*36,11+arc*20,93),aim=(5+7*arc,11.69+arc*11.51+1.21*end,1),span=44+6*arc-5*end,roll=.04+.091*arc-.21*end,zoom=.86-.068*end,offset=(-.09+.016*t,arc*.083),speed=.51+.4*end,flash=.13*pop+.04*fire+.26*ramp(t,3.61,3.86),aperture=.046,flare=1.24+end)

shots=(dusk,banquet,heist,lambda t,cat:banquet(t,cat,True),vow,dash)
def make(animals=('dog','cat'),shot_numbers=range(6)):
    from pathlib import Path
    import time
    # Keep lossless RGB frames locally for the two codec passes. Opening and
    # cockpit are shared; identical imagery is only painted once.
    folder=Path('rushes');folder.mkdir(exist_ok=True)
    painter=Renderer(1920,1080,1.25);start=time.monotonic()
    for i in shot_numbers:
        shot=shots[i]
        for name in animals:
            path=folder/(name+str(i)+'.rgb')
            if path.exists() and path.stat().st_size==90*1920*1080*3:continue
            if name=='cat' and i in (0,2) and 'dog' in animals:
                import os
                os.link(folder/('dog'+str(i)+'.rgb'),path);continue
            with open(path,'wb') as f:
                for j in range(90):
                    reset();camera=shot(j/24,name=='cat')
                    # Absolute shutter samples keep isolated frames deterministic.
                    camera['time']=i*3.75+j/24
                    img=painter.draw(**camera)
                    if i in (3,5):
                        reset();camera=shot(min(3.749,j/24+1/72),name=='cat')
                        camera['time']=i*3.75+j/24+1/72
                        other=painter.draw(**camera)
                        img=__import__('PIL.Image',fromlist=['Image']).blend(img,other,.5)
                    f.write(img.tobytes())
            print(name,i+1,round(time.monotonic()-start,2),flush=True)

if __name__=='__main__':make()
