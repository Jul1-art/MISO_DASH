"""Miso's two model sheets and pose controls. Angles in radians."""
from shapes import *
from math import exp,atan2
ink='281935';cream='fff4d8';milk='fffdeb';peach='f8c6a4';rose='ff9289'
fur='ffad3a';shine='ffe081';half='ec732c';dark='b33a31';deep='772c36'
teal='119e99';shade='125473';mint='41e1bb';lime='bcffcd'

def eyes(cat,t,angry,blink,gaze):
    for s in (-1,1):
        with rig((s*3.66,.38,6.27),rot=(-.03,s*.325,0)):
            if blink>.83:
                bead(ink,[(s*x,y,.57) for x,y in [(-1.74,-.42),(-.85,.26),(0,.58),(.95,.32),(1.8,-.36)]],[.11,.24,.28,.24,.08]);continue
            with rig((0,0,0),s=(1,1-.88*blink,1)):
                ball(ink,(0,.06,.08),(2.015,2.49,.68))
                ball(cream,(0,-.14,.175),(1.88,2.34,.66))
                with rig((gaze*1.15,.03,.6)):
                    ball(ink,(0,0,0),(1.72,2.22,.58))
                    ball('278987' if cat else '91402a',(0,-.79,.33),(1.52,1.27,.33))
                    ball('7efacd' if cat else 'ffad40',(0,-1.35,.46),(1.14,.51,.24),.18)
                    ball('21182e',(0,.45,.55),(1.04 if cat else 1.31,1.54,.3))
                    ball(milk,(-.63,.95,.79),(.56,.67,.14),.38)
                    ball('ffffff',(.86,-.64,.79),.22,.26)
                bead(ink,[(s*x,y,z) for x,y,z in [(-1.95,.7,.26),(-1.27,1.97,.36),(-.64,2.37,.32),(.22,2.49,.34),(1.05,2.26,.26),(1.83,1.62,.22),(2.39,1.57,0)]],[.035,.14,.17,.18,.17,.15,.008])
                if cat:rod(ink,(1.6*s,1.2,.24),(2.48*s,1.36,.08),.16,.01)
                if angry>.015:
                    # This curved skin surface physically covers iris and glints.
                    edge=[];top=[]
                    for i in range(25):
                        x=-2.055+4.11*i/24
                        roof=.06+2.53*sqrt(max(0,1-(x/2.055)**2))
                        cut=min(roof,.49+s*.43*x+.14*(x/2.055)**2)
                        y=roof+(cut-roof)*angry
                        edge.append((x,y,1.82-.13*(x/2.055)**2))
                        top.append((x,roof+.11,1.82-.13*(x/2.055)**2))
                    for i in range(24):
                        face(fur,[edge[i],edge[i+1],top[i+1],top[i]])
                    bead(ink,edge,[.025]+[.105+.025*angry]*23+[.025])
        with rig((s*3.56,3.65-.83*angry,5.69),rot=(-.42,s*.34,s*(angry*.57-.15))):
            bead(deep if angry>.35 else cream,[(-1.62,.02,0),(-.77,.26,.25),(0,.28,.29),(.78,.22,.24),(1.56,0,0)],[.05,.19,.23,.21,.035])

def ears(cat,flap):
    for s in (-1,1):
        with rig((6.37*s,4.35,-.6),rot=(.08,-.2*s,s*(.1+flap))):
            if cat:
                bead(half,[(0,0,0),(s*1.56,3.76,-.15),(s*2.36,6.42,-.2)],[3.71,1.93,.48])
                face(fur,[(-3*s,.29,2.7),(s*2.73,6.66,.04),(s*3.49,-1.65,2.37)])
                face('9f3c45',[(-1.55*s,.24,3.99),(s*2.28,5.38,1.65),(s*3.07,-1.45,3.37)])
                face('ff8993',[(-1.05*s,.19,4.24),(s*2.20,4.67,2.02),(s*2.81,-1.38,3.63)])
                ball('ffbdac',(1.32*s,.65,2.88),(1.1,.97,.28))
            else:
                with rig((0,0,0),rot=(.08,0,s*(.44+.05*s))):
                    ball(deep,(0,-3.88,.45),(3.65,5.82,3.78))
                    ball('b84132',(.08,-3.61,.59),(3.59,5.6,3.78))
                    ball('d95824',(.19,-1.95,1.01),(3.15,3.8,3.24))
                    bead('fc8527',[(x*s,y,z) for x,y,z in [(.19,1.47,2.1),(1.17,.82,2.97),(1.93,.14,2.98),(2.57,-1.42,2.91)]],[.07,.36,.32,.06])
                    ball('ffc15a',(s*1.35,.57,3.16),.19,.1)
def head(cat,t,blink,angry,mouth,gaze,flap):
    ears(cat,flap)
    ball(fur,(0,0,0),(9.25,8.27,7.05))
    ball(fur,(0,-1.47,-.04),(9.68,6.49,6.72))
    bead(fur,[(-3.48,6.05,.3),(-1.26,7.82,.24),(1.72,9.56,-.18)],[1.89,1.62,.035])
    bead(fur,[(-.79,6.41,.29),(1.92,7.78,.73),(4.27,8.87,-.4)],[1.64,1.42,.05])
    bead(shine,[(-6.4,4.08,3.72),(-5.41,5.47,3.38),(-3.94,6.42,3.02),(-1.27,7.94,1.46),(.44,8.85,.69)],[.035,.45,.35,.34,.02])
    if cat:
        for j in [-1,0,1]:
            bead(dark,[(x*j,y,z) for x,y,z in [(2.78,7.8,1.1),(2.79,6.69,3.6-.28*j*j),(2.43,4.4+.46*abs(j),6.04-.39*abs(j))]],[.03,.69,.04])
    else:
        # The blaze follows the head surface instead of floating as beads.
        rows=[]
        for i in range(27):
            u=i/26;y=-2.2+8.96*u
            width=(1.68+.22*sin(u*pi*2))*(1-u**5)+.055
            row=[]
            for j in range(11):
                x=width*(2*j/10-1)
                z=7.05*sqrt(max(.001,1-(x/9.25)**2-(y/8.27)**2))+.045
                row.append((x,y,z))
            rows.append(row)
        for a,b in zip(rows[:-1],rows[1:]):
            for j in range(10):face(cream,[a[j],a[j+1],b[j+1],b[j]])
    ball(cream,(0,-4.22,2.23),(7.82,3.74,4.69))
    for s in [-1,1]:
        ball(cream,(s*4.52,-2.99,3.62),(4.28,2.93,2.98))
        if cat:
            for i in [0,1]:rod(fur,(s*7.6,-i*2.37-1.01,1),(s*(10.97-i*.39),-i*2.68-.34,1.56),2.04,.055)
        with rig((s*5.58,-2.28,6.47),rot=(.16,s*.26,.07*s)):
            ball(rose,(0,0,0),(1.53,.68,.175))
            for x in (-.62,0,.62):rod('ffc5a4',(x-.16,-.27,.17),(x+.09,.26,.17),.064)
            if cat:
                for i in [-1,1]:rod(ink,(.88,i*.31-.61,.23),(5.5,i*1.19-.56,.35),.104,.029)
    eyes(cat,t,angry,blink,gaze)
    for s in [-1,1]:ball(cream,(1.43*s,-2.67,6.59),(2.32,1.66,1.26))
    if mouth>.05:
        with rig((0,-2.99,7.34),s=(.72+.28*mouth,mouth,1)):
            ball(ink,(0,-.87,0),(2.06,1.84,.67))
            ball('bd4456',(0,-1.4,.34),(1.61,1.16,.36))
            ball('ff8490',(0,-1.98,.51),(1.25,.68,.27))
            ball('ffb5af',(-.38,-1.87,.76),(.48,.13,.067))
    for s in [-1,1]:
        bead(ink,[(s*x,y,z) for x,y,z in [(0,-2.29,8.02),(0,-2.71,8.02),(.71,-3.16,7.96),(1.39,-3.26,7.87),(2.24,-3.04,7.74),(2.76,-2.61,7.56)]],[.14,.18,.17,.18,.2,.07])
    with rig((0,-1.94,7.92),s=.79 if cat else 1):
        ball(ink,(0,0,0),(1.41,.91,.78));ball(ink,(0,-.47,.03),(.83,.74,.63))
        ball('635574',(-.39,.32,.56),(.67,.36,.2));ball(milk,(-.63,.39,.74),(.32,.15,.06),.1)
def scarf(t,wind):
    # Two tapered silk streamers; paired rails let the folds catch light.
    for j in [0,1]:
        def point(u,v):
            wave=sin(u*7-t*(6+wind*6)-j)
            return (-(.28+1.8*(1-wind))*u+j*u*3+.95*wave,9.7+(4+4*j)*u+wave*1.64*u+v*(1.81-.51*u)+.42*v*wave,-2.8-u*(15+wind*9+j*3)+v*.55-abs(v)*u**8*2.99)
        for k in range(14):
            a=k/14;b=(k+1)/14
            for i,(l,r) in enumerate([(-1,-.71),(-.71,.59),(.59,.77),(.77,1)]):
                face([shade,teal,lime,mint][i],[point(a,l),point(b,l),point(b,r),point(a,r)])
    with rig((0,9.36,1.38),rot=(.19,0,-.093)):
        ball(shade,(0,-.23,0),(5.79,2.02,5.31));ball(teal,(0,.37,0),(5.96,2.03,5.52))
        ball(mint,(0,1.11,0),(5.85,1.72,5.74))
    with rig((0,8.22,6.81),rot=(0,0,sin(8*t)*.26)):
        rod('a85225',(0,.16,0),(0,1.34,0),.28)
        ball('c46620',(0,-.24,0),(1.54,1.59,1.31))
        ball('ffbd1a',(0,-.11,.14),(1.53,1.56,1.28))
        ball('fff387',(-.56,.4,1.27),(.56,.58,.19),.44)
        ball(ink,(.04,-.52,1.38),(.29,.29,.1));rod(ink,(.04,-.59,1.38),(.04,-1.48,.67),.086)

def _mix(a,b,u):
    return tuple(x+(y-x)*u for x,y in zip(a,b))

def _muscle(c,a,b,width,depth,fullness=.57):
    # Overlapping ellipsoids give anatomical volumes, without tube sections.
    d=np.subtract(b,a);length=float(np.linalg.norm(d))
    with rig(_mix(a,b,.46),rot=(atan2(d[2],sqrt(d[0]*d[0]+d[1]*d[1])),0,atan2(-d[0],d[1]))):
        ball(c,(0,0,0),(width,length*fullness,depth))

def _joint(hip,foot,rear):
    # These two bones retain their length throughout the stride.
    axis=np.subtract(foot,hip);distance=float(np.linalg.norm(axis))
    distance=max(.001,min(8.399,distance));axis=axis/max(float(np.linalg.norm(axis)),.001)
    reach=(4.25**2-4.15**2+distance**2)/(2*distance)
    bend=np.array((0.,0.,1. if rear else -1.))
    bend-=axis*np.dot(bend,axis)
    if np.linalg.norm(bend)<.001:bend=np.array((1.,0.,0.))
    bend/=np.linalg.norm(bend)
    return tuple(np.array(hip)+axis*reach+bend*sqrt(max(0,4.25**2-reach**2)))

def _stride(t,phase):
    u=(t*2.67+phase)%1.
    if u<.46:
        return 3.6-7.2*u/.46,.8,0.
    u=(u-.46)/.54
    ease=u*u*(3-2*u)
    return -3.6+7.2*ease,.8+3.5*sin(pi*u)**1.3,sin(pi*u)

def _tail(t,cat,run):
    # Swept sections form one softly tapering tail, with a delayed tip.
    rings=[];count=27;sides=18
    for i in range(count):
        u=i/(count-1)
        lag=t*(4.4+run*2.4)-2.35*u
        x=-1.2*u+(1.25+1.55*run)*sin(lag)*sin(pi*u*.5)
        y=6.2+(2.3+1.1*run)*u+5.8*u*u-3*u*u*u
        z=-6.2-12.4*u+2.8*u*u*u
        centre=np.array((x,y,z))
        tangent=np.array((-.7,2.3+1.1*run+11.6*u-9*u*u,-12.4+8.4*u*u))
        tangent/=np.linalg.norm(tangent)
        right=np.cross((0.,1.,0.),tangent);right/=np.linalg.norm(right)
        up=np.cross(tangent,right)
        radius=(.88*(1-u)+1.7*sin(pi*u)**.8+.07) if not cat else (.85-.31*u)*sin(pi*(.12+.88*u))**.24+.05
        rings.append([tuple(centre+radius*(cos(j*2*pi/sides)*right+sin(j*2*pi/sides)*up)) for j in range(sides)])
    for i in range(count-1):
        color=cream if i/(count-1)>.66 else fur
        for j in range(sides):
            n=(j+1)%sides
            face(color,[rings[i][j],rings[i+1][j],rings[i+1][n],rings[i][n]])
    ball(cream,rings[-1][0],.09)

def body(t,cat,run,jump,wave,bounce=0):
    # Rib cage, chest and haunches overlap into a continuous body.
    ball(fur,(0,6.9,-.6),(4.68,4.65,7.35+run*.65))
    ball(half,(0,6.18,-5.25),(4.27,4.2,3.63))
    ball(fur,(0,7.55,3.9),(4.35,4.88,3.72))
    ball(cream,(0,7.25,5.28),(3.6,4.14,2.45))
    ball(cream,(0,4.7,1.3),(3.74,2.81,4.32))
    ball(fur,(0,10.49,2.2+run*1.3),(3.78,3.94,3.37))
    _tail(t,cat,run)
    for side in (-1,1):
        for rear in (True,False):
            hip=(side*(3.05 if rear else 2.68),6.5,-5.9 if rear else 5.2)
            phase=(.5 if side<0 else 0)+(.5 if rear else 0)
            dz,lift,flight=_stride(t,phase)
            idle=(hip[0]+side*.1,.8,hip[2]+(-.38 if rear else .65))
            step=(hip[0]+side*.1,lift,hip[2]+dz)
            foot=_mix(idle,step,run)
            tuck=(hip[0]+side*.15,3.75 if rear else 3.15,hip[2]+(-2.8 if rear else 2.7))
            foot=_mix(foot,tuck,jump)
            w=wave if side==1 and not rear else 0
            foot=_mix(foot,(hip[0]+4.65,12.2,hip[2]+3.05),w)
            # Undo body translation at the paw: stance y=.8, sole y=0.
            foot=(foot[0],foot[1]-bounce,foot[2])
            knee=_joint(hip,foot,rear)
            ball(half if rear else fur,hip,(1.76 if rear else 1.42,2.18 if rear else 1.82,1.9 if rear else 1.58))
            _muscle(half if rear else fur,hip,knee,1.63 if rear else 1.25,1.74 if rear else 1.31)
            ball(fur,knee,(1.23 if rear else 1.03,1.24,1.19))
            _muscle(fur,knee,foot,1.03 if rear else .94,1.10,.58)
            ball(cream,_mix(knee,foot,.88),(1.12,1.17,1.21))
            pitch=run*(1-jump)*flight*.28-w*1.48
            with rig(foot,rot=(pitch,0,side*.025*(1-w))):
                ball(cream,(0,0,.37),(1.51,.8,1.93))
                for x in (-.51,.51):
                    bead(peach,[(x,.30,2.14),(x,.53,1.89),(x,.63,1.49)],[.035,.047,.018])
                if w>.18:
                    ball(rose,(0,-.78,.13),(.74,.095,.72))
                    for j in (-1,0,1):ball(rose,(j*.79,-.72,1.28-abs(j)*.19),(.29,.10,.32))

def pup(t,cat=False,run=0,jump=0,wave=0,look=(0,0,0),blink=0,angry=0,mouth=.64,gaze=0):
    run=max(0,min(1,run));jump=max(0,min(1,jump));wave=max(0,min(1,wave))
    bounce=(.11*sin(t*4.8)*(1-run)+run*(-.15+.43*cos(t*2*pi*2.67*2)))*(1-jump)
    with rig((0,bounce,0)):
        body(t,cat,run,jump,wave,bounce)
        with rig((0,-.15*run,1.1*run)):
            scarf(t,run)
        with rig((0,16.55-2.6*run,1.62+run*4.8),rot=(look[0]+.035*sin(5*t)-run*.055,look[1],look[2]+.018*cos(4*t))):
            head(cat,t,blink,angry,mouth,gaze,.043*sin(5*t)+run*(.24+.14*cos(t*2*pi*2.67)))
