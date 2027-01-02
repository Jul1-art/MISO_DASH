"""Lantern parade / Le festin de Miso — 12 bars for Miso Dash.

python3 tools/pixel-film/score.py [path/to/game]  (numpy, scipy, soundfile, FFmpeg)
Everything below is generated except the two existing embedded pet voices.
Keep the film edit in seconds and the score in quarter notes. No time stretching.
"""
from pathlib import Path
from math import pi
from functools import lru_cache
import base64, re, sys, subprocess, json
import numpy as np
from numpy import sin, cos, exp, sqrt, tanh, interp
from scipy import signal, ndimage
import soundfile as sf

HERE = Path(__file__).parent.resolve()/'renders'
HERE.mkdir(exist_ok=True)
GAME = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
SR=48000; DURATION=22.5; N=int(SR*DURATION); beat=60/128; tau=pi*2
rng=np.random.default_rng(49503)
def times(duration): return np.arange(round(SR*duration))/SR
def clip(u): return np.clip(u,0.,1.)
def amp(db): return 10**(db/20)
def hz(n): return 440*2**((n-69)/12)
def env(t,a=.003,r=.04): return clip(t/a)*clip((t[-1]-t)/r)
def osc(f): return tau*np.cumsum(f)/SR
def filt(x,lo,hi):
    if not lo: kind,corner='lowpass',hi
    elif not hi: kind,corner='highpass',lo
    else: kind,corner='bandpass',(lo,hi)
    return signal.sosfilt(signal.butter(2,corner,btype=kind,fs=SR,output='sos'),x,axis=0)
def noise(t,lo,hi): return filt(rng.normal(size=len(t)),lo,hi)
def peak(x): return x/max(1e-8,np.max(abs(x)))
def rms(x): return np.sqrt(np.mean(x*x))

def bus(): return np.zeros((N,2))
music,drums,foley,air,send=[bus() for _ in range(5)]
# Gain denotes loudest short-term RMS. Constant-power panning, compact stereo
# for the leads, wider for the ranks and passing objects. All sums in float.
def place(x,start,db,pan=0,wet=.2,dest=music,room=send):
    at=round(start*SR);n=min(len(x),N-at)
    if n<=0:return
    chunk=1920
    sq=x*x
    ref=np.max(np.add.reduceat(sq,np.arange(0,len(x),chunk)))/chunk
    level=amp(db)/sqrt(ref+1e-16)
    p=(np.linspace(*pan,n) if isinstance(pan,tuple) else pan)*pi/4+pi/4
    stereo=x[:n,None]*level*np.array([cos(p),sin(p)]).T
    dest[at:at+n]+=stereo
    if wet:room[at:at+n]+=stereo*wet

def swept(t,f0,f1,decay=.05):
    return tau*(t*f1+(f0-f1)*decay*(1-exp(-t/decay)))

# Short silk-string pluck: dispersive partials and detuned polarizations,
# fret pressure on selected notes, body modes excited by the pick.
def koto(at,n,db=-27,pan=-.39,bend=0,short=False):
    f=hz(n);t=times(.49 if short else 1.51)
    p=osc(f*(1+.006*exp(-55*t)+bend*.05946*clip((t-.07)*8)*exp(-4*abs(t-.21))))
    x=np.zeros_like(t);length=2.15 if short else 1
    for i in range(1,min(14,int(13800/f))):
        q=p*i*sqrt(1+.000103*i*i)
        a=sin(i*.69)*i**-.82
        x+=a*(sin(q)+.53*sin(q*1.0016))*exp(-length*t*(3.2+i*.94))
    pick=peak(noise(t,1900,8100))*.5+sum(.06*sin(tau*t*h) for h in (193,495,1020))
    x=(x+pick*exp(-64*t))*env(t,.0013,.06)
    place(x,at*beat,db,pan,.33)

# Breath, fingering transient, tiny scoop into the centre; the reed patch
# borrows the breath articulation, with a hollow odd-harmonic sound for MAUS.
def pipe(at,n,d,db=-21,pan=.12,reed=False,drop=0):
    f=hz(n);t=times(d*beat+.12)
    vibrato=sin(tau*(5.24*t+.09*cos(t*5)))*.005*clip((t-.07)*4)
    p=osc(f*(1+vibrato-.025*exp(-t*56)-drop*clip((t-t[-1]+.17)*6)))
    attack=exp(-t*11)
    if reed:
        x=sin(p)+.14*sin(2*p)+.62*sin(3*p)+.24*sin(5*p)+.14*sin(7*p)
    else:
        x=sin(p)+(.3+.22*attack)*sin(2*p+.5)+.105*sin(3*p)+.047*sin(4*p)+.018*sin(5*p)
        x+=peak(noise(t,1100,6100))*(.08+.62*attack)
        x+=peak(noise(t,430,1200))*.098*sin(p)
    x*=env(t,.025 if reed else .043,.132)*(.86+.15*attack+.035*sin(30*t))
    place(x,at*beat,db,pan,.32)

# Four bow positions. Build a bandlimited wavetable per note with different
# body formants for the cello and the violins. Vibrato is independent per bow.
@lru_cache(None)
def bowtable(n,player):
    f=hz(n);phase=np.arange(2049)*tau/2048
    x=np.zeros_like(phase); spread=(.97,1.035,1.00,1.06)[player]
    for i in range(1,min(52,int(10400/f))):
        fr=f*i/spread
        body=.54+sum(level*exp(-((fr-c)/w)**2) for c,w,level in [(307,86,.69),(501,110,.66),(950,300,.72),(2200,650,.8)])
        x+=sin(i*phase+.15*sin(i*.79))*body*i**(-1.18)*exp(-fr/4200)
    return x

def strings(at,n,d,db,pan=0,short=False):
    dur=d*beat;t=times(dur+(.11 if short else .32));f=hz(n)
    for j in range(3):
        vib=.005*sin(tau*t*(4.82+j*.38)+rng.uniform(-pi,pi))
        cycle=np.cumsum(f*(1+vib+(.0031*(j-1))-.005*exp(-24*t)))/SR
        a=(cycle%1)*2048;i=a.astype(int);k=a-i;table=bowtable(n,j)
        x=table[i]*(1-k)+table[i+1]*k
        x*=env(t,.022 if short else .145,.137 if short else .35)*(.88+.12*sin(pi*t/t[-1]))
        place(x,at*beat+j*.009,db-6,pan+(j-1)*.29,.26)

# Festival skin, shell and wooden rim. Deep drum, shime-daiko and clappers
# have separate pitch/decay curves; accents change where the stick strikes.
def taiko(at,db=-23,small=False,pan=0):
    t=times(.38 if small else .96);scale=1.88 if small else 1
    f=(166 if small else 65)*rng.uniform(.98,1.02);p=swept(t,f*2.08,f,.029)
    x=sum(g*sin(p*ratio)*exp(-t*scale*k) for g,ratio,k in [(1,1,5.7),(.48,1.54,9.8),(.41,2.16,11),(.22,3.25,19),(.17,4.71,17)])
    x+=peak(noise(t,145,1400))*.7*exp(-t*23*scale)+peak(noise(t,2200,6600))*.83*exp(-112*t)
    place(tanh(x*1.06)*env(t,.0017,.045),at*beat,db,pan,.29,drums)

def wood(sec,db=-30,pan=-.45,f=725):
    t=times(.19);p=tau*f*t
    x=(sin(p)+.73*sin(p*1.53)+.43*sin(2.64*p))*exp(-40*t)+peak(noise(t,2000,6200))*exp(-126*t)
    place(x*env(t,.001,.035),sec,db,pan,.28,drums)

def bell(sec,n,db=-28,pan=.35,glass=False):
    t=times(1.62);p=tau*hz(n)*t
    modes=[1,2.011,3.01,4.2] if not glass else [1,2.69,4.08,5.43]
    x=sum(a*sin(m*p)*exp(-t*(3.4+m)) for m,a in zip(modes,[1,.31,.16,.07]))
    place(x*env(t,.003,.06),sec,db,pan,.47,foley if glass else music)

def pizz(at,n,db=-26,pan=.1):
    t=times(.6);p=swept(t,hz(n)*1.042,hz(n),.021)
    x=sum((1/i)**.84*sin(i*p)*exp(-t*(6.1+2.9*i)) for i in range(1,12))
    x+=.19*peak(noise(t,125,1700))*exp(-t*27)
    place(x*env(t,.005,.09),at*beat,db,pan,.22)

# Sequence: a 5-note call and response over a descending bass. During the raid
# the same shape falls backwards; its second leap resolves only in the coda.
def score():
    for at,d,bass,chord,db in [
        (0,4,38,[57,62,66,76],-34),(4,4,37,[57,61,64,71],-33),
        (8,4,35,[54,57,62,66],-31),(12,2,31,[55,59,62,69],-32),
        (14,1.88,33,[55,57,61,64],-32),
        (16,3,35,[54,59,62],-35),(19,1,42,[54,58,61],-35),
        (20,3.65,35,[54,59,62],-36),(24,2,35,[54,59,62],-33),
        (26,2,31,[55,59,62,69],-32),(28,2,40,[55,59,64,66],-31),
        (30,1.65,33,[52,57,61,67],-30),
        (32,4,31,[50,55,59,66],-31),(36,2,33,[52,57,62,64],-30),
        (38,2,33,[52,55,61,64],-29),
        (40,2.9,38,[54,57,62,66],-28),(43,2,31,[55,59,62,69],-29),
        (45,1,33,[52,57,61,67],-28),(46,2,38,[54,57,62,66],-28)]:
        strings(at,bass,d,db+3,-.03)
        for j,n in enumerate(chord):strings(at,n,d,db+(.9 if j==2 else 0),[.24,-.3,.21,-.31][j])
        pizz(at,bass,-27 if at<24 else -25)
    # The koto calls from the left, a soft mallet answers on the right.
    for start,phrase in [(0,[62,69,74,76,78,76,74,69]),(4,[61,64,69,71,76,73,71,69]),
                         (8,[59,66,71,74,78,74,71,66]),(12,[55,62,67,71,57,64,69,73])]:
        for i,n in enumerate(phrase):koto(start+i*.5,n,(-25 if start==0 else -29)+(i%4==0)*2,-.46,.48 if i==4 else 0)
    for at,n,d in [(1,69,.41),(1.5,71,.42),(2,74,1.32),(3.5,76,.45),
                   (4,76,1.28),(5.5,73,.43),(6,71,.75),(7,69,.7),
                   (8,74,.75),(9,76,.43),(9.5,78,1.3),(11,81,.8),
                   (12,79,.94),(13,78,.45),(13.5,74,.4),(14,76,1.55)]:
        pipe(at,n,d,-22 if at<8 else -21)
    for at,n in [(0,81),(2,86),(4,88),(8,86),(11,90),(12,91),(14,88)]:bell(at*beat,n,-31)
    # MAUS tiptoes down through the strings, then a bass clarinet sneers.
    for i,n in enumerate([35,54,62,59,42,57,58,49,35,47,54,62,59,54,47,42]):
        pizz(16+i*.5,n,-24-(i%2)*4,.24 if i%2 else -.1)
    for a,n,d in [(16,66,.35),(16.5,64,.28),(17,62,.65),(18,59,.36),(18.5,54,.3),(19,58,.34),
                  (22.5,54,.39),(23,59,.25),(23.5,62,.22)]:pipe(a,n,d,-23,.08,True,.078)
    # Sweeping bowed ostinato and syncopated koto: chase, determination, run.
    for at,figure in [(24,[47,54,59,62]),(26,[43,50,55,59]),(28,[52,55,59,64]),(30,[45,52,57,61]),
                      (36,[45,52,57,62]),(38,[45,52,57,61]),(40,[50,57,62,66]),(42,[50,57,62,66]),
                      (44,[43,50,55,59]),(46,[50,57,62,66])]:
        for j,n in enumerate(figure):
            if at==42 and j>=2:n=[55,59][j-2]
            if at==44 and j>=2:n=[57,61][j-2]
            strings(at+j*.5,n,.24,-26+(at>=36)*2,-.1,True)
            koto(at+j*.5,n+12,-29 if at<32 else -26,-.44,short=True)
            if at>=36:koto(at+j*.5+.25,n+19,-32,.46,short=True)
    for a,n,d in [(24,71,.64),(25,69,.44),(25.5,66,.42),(26,67,1.36),(27.5,69,.35),
                  (28,71,1.38),(29.5,74,.42),(30,73,1.5),(32,74,1.86),
                  (34.5,71,1.3),(36,69,.44),(36.5,71,.42),(37,74,.68),(38,76,.68),(39,81,.75),
                  (40,78,.85),(41,81,.73),(42,78,.44),(42.5,76,.4),(43,74,.94),(44,79,.83),
                  (45,81,.95),(46,86,1.77)]:
        strings(a,n,d,-24 if a<36 else -22,-.26)
        if a>=36:pipe(a,n,d,-21,.19)
    for j,n in enumerate([55,62,67,69,71,74,78]):koto(32+j*.097,n,-24+j*.48,-.46+j*.11)
    for j,n in enumerate([74,76,78,81,86,88,90,93]):bell((46+j*.236)*beat,n,-27-j*.67,-.57+j*.155)
    # Chōchin procession, interrupted by the cockpit. Rim taps answer the bass.
    for a in [0,3,4,6.5,8,10.5,12,14,16,19.5,24,25.5,26,28,29,30,31.5,32,36,37.5,38,39,40,41.5,42,43,44,45,45.5,46,47.5]:
        taiko(a,(-29 if a<16 else -25 if a<32 else -22)+(2 if not a%4 else -1))
    for a in [1.5,2.5,5.5,7,7.5,9.5,11,13.5,15,17.5,18.5,23.5,24.75,25,26.5,27.5,28.75,29.75,30.5,31,36.5,37,38.5,39.25,39.5,39.75,40.5,41,42.5,43.5,44.5,45.25,45.75,46.5,47,47.75]:
        taiko(a,-30 if a<32 else -26,True,.34 if a%1 else -.34)
    for a in [1,3,5,7,9,11,13,15,16.5,18,22.5,23,25,27,29,37,39,41,43,45,47]:wood(a*beat,-32,-.47,675 if a%2 else 875)

# Foley, in seconds. Ambient beds and salient sync hits have separate buses.
def swell(start,dur,db,low=220,high=4500,pan=(-.65,.55),apex=.65):
    t=times(dur);u=t/dur
    shape=interp(u,[0,apex,1],[0,1,0])**1.38
    x=noise(t,low,high);x=peak(x)+peak(noise(t,low*.51,high*.27))*1.7
    place(x*shape*env(t),start,db,pan,.19,air)

def hit(start,db,f=84,pan=0,bright=1):
    t=times(.42);p=swept(t,f*3.2,f,.023)
    skin=.82*sin(p)+.46*sin(p*1.39)+.24*sin(p*2.09)
    x=skin*exp(-18*t)+bright*(peak(noise(t,280,6200))*2*exp(-65*t)+peak(noise(t,280,1010))*exp(-35*t))
    place(x*env(t,.001,.02),start,db,pan,.22,foley)

def bend(start,dur,db,notes,pan=0,wet=.17):
    t=times(dur);pitch=interp(t,np.linspace(0,dur,len(notes)),notes)
    p=osc(pitch);x=sin(p)+.14*sin(2*p+.2*sin(p))+.08*sin(3*p)
    place(x*env(t,min(.014,dur*.15),dur*.45),start,db,pan,wet,foley)

def festival():
    for side in (-1,1):
        t=times(7.54)
        gust=.35+.65*sin(t*1.93+side)**2
        x=peak(noise(t,160,1300))+.33*peak(noise(t,900,6200))
        place(x*gust*env(t,.3,.38),0,-39,.86*side,0,air)
        # Far-off babble: moving formants sum into a crowd, without any words.
        chatter=np.zeros_like(t)
        for j in range(12):
            m=22;grid=np.linspace(0,t[-1],m)
            f=rng.uniform(145,345)*interp(t,grid,rng.uniform(.78,1.18,m))
            vowel=interp(t,grid,rng.uniform(.01,1,m))**4
            p=osc(f)
            chatter+=vowel*(sin(p)+.64*sin(2*p)+.35*sin(3*p)+.27*sin(4*p))
        place(filt(chatter,370,1450)*env(t,.24,.46),0,-40,side*.67,.49,air)
    for sec,pan in [(.56,-.55),(1.99,.6),(6.39,-.72)]:
        bend(sec,.163,-36,[2260,3150,2780],pan)
        bend(sec+.195,.14,-37,[2812,2973,2072],pan*.84)
        if sec<1:bend(sec+.36,.107,-37,[2325,2900,2740],pan*.7)
    # Fūrin, paper streamers in the tracking shot, glints over the feast.
    for sec,n,p in [(.14,90,.62),(1.31,93,-.62),(1.42,86,-.5),(3.15,88,.55)]:bell(sec,n,-35,p,True)
    swell(.02,1.78,-31,97,3900,(-.68,.29))
    swell(3.19,.79,-29,170,3900,(.66,-.5))
    for i,n in enumerate([74,78,81,86,90]):bell(4.37+.082*i,n,-28-i*.85,-.3+.12*i,True)
    # Bowl settles, then a last spoonful of dry kibble tumbles into place.
    hit(5.12,-29,282,.08,.8)
    for i in range(10):wood(4.43+.035*i+rng.uniform(0,.016),-36-i*.5,.12,rng.uniform(630,1360))
    for j,n in enumerate([86,90,93]):bell(6.91+.06*j,n,-34-j,.4,True)
    swell(7.01,.56,-23,80,2900,(.5,-.52),.85)

def cockpit():
    hit(7.5,-21,60,-.03)
    t=times(3.8);p=osc(88.2+2.1*cos(t*7))
    x=sin(p)+.32*sin(3*p)+peak(noise(t,170,1250))*(1.4+.53*sin(tau*t*17))
    place(x*env(t,.12,.33),7.47,-36,-.12,.05,air)
    swell(7.99,.82,-33,610,4000,(.05,.4))
    swell(8.91,.27,-29,310,3800,(0,.27))
    hit(9.10,-18,163,.2,1.42);wood(9.124,-23,.25,1129);wood(9.19,-28,.23,643)
    bend(9.157,.088,-27,[739,740],.24);bend(9.262,.144,-28,[1108,1109],.23)
    # The pilot starts laughing at9.52s in film.js. A glottal
    # excitation through three vowel resonances makes four comic 'neh he ha'.
    for i,f in enumerate([390,447,417,353]):
        t=times(.286);u=t/t[-1]
        pitch=f*interp(u,[0,.24,.44,.63,1],[.75,1,1.04,.99,.67])*(1+.012*sin(t*71))
        p=osc(pitch);h=sin(p)+.48*sin(2*p)+.25*sin(3*p)+.21*sin(4*p)+.13*sin(5*p)+.075*sin(6*p)
        breath=peak(noise(t,350,4800))*(.22+1.84*exp(-18*t))
        x=(h*clip((t-.039)/.048)+breath)
        a=filt(x,430+i*59,910+i*58);b=filt(x,1720-i*163,2480-i*146);c=filt(x,2870,3950)
        voice=(a+.61*b+.22*c+.14*x)*sin(pi*clip(u))**.87
        place(voice,9.52+i/3,[-22,-21,-21,-23][i],.03,.16,foley)
    swell(10.83,.69,-25,160,2600,(-.47,.78),.6)

def robbery():
    # Twin rotor banks: individual counter-rotating blades plus wind, a little
    # pitch drift, overspeed at latch and a sharp Doppler drop on departure.
    for side in (-1,1):
        t=times(4.06);a=interp(t,[0,.8,1.4,1.62,2,3.45,4.06],[.05,.72,.91,.77,.84,1,0])
        pitch=interp(t,[0,.79,1.55,1.83,2.7,3.5,4.06],[168,139,107,130,151,178,90])
        p=osc(pitch*(1+.036*side+.015*sin(t*16)))
        rotation=1+.33*sin(.164*p)+.18*sin(.311*p)
        rush=peak(noise(t,200,2270))*2.7
        motor=sin(p)+.48*sin(p*2.014)+.18*sin(p*4.01)+.105*sin(7.2*p)
        place((motor+rush)*rotation*env(t,.19,.49)*a,10.97,-28,side*.47,.13,air)
    for i in range(9):wood(12.08+.068*i,-38+i*.5,-.29+i*.06,1120-i*47)
    hit(12.68,-19,188,0,1.55);wood(12.708,-24,-.26,653);wood(12.765,-25,.27,1090)
    bell(12.71,86,-27,.11,True);bend(12.796,.16,-27,[450,630,830],.16)
    swell(13.02,1.94,-24,110,3200,(-.5,.85),.81)
    for i,n in enumerate([71,74,78]):bell(13.78+i*.12,n,-33,.29+i*.17,True)
    swell(14.59,.42,-24,214,3300,(.54,-.29),.86)

def dash():
    hit(15,-20,76,0,.65)
    swell(15.04,1.25,-31,250,3400,(-.61,.47))
    for j,n in enumerate([78,83,86]):bell(15.51+j*.083,n,-29-j*.7,-.3+j*.28,True)
    # The animal cue at 16.28 s is added independently to each mix.
    swell(17.23,1.74,-24,191,4870,(-.74,.64),.86)
    for j in range(8):taiko(38+j*.25,-36+j*1.3,True,.12)
    for s in (-1,1):
        swell(18.74,3.91,-32,182,4300,(s*.75,-s*.8),.48)
    for i,start in enumerate([18.77,18.87,19.04,19.13,19.29,20.71,20.79,20.98,21.065,21.24,21.346,21.56,21.63,21.84,21.94,22.11,22.19,22.36]):
        hit(start,-30 if i%2 else -26,205+i%2*65,-.22+i%2*.15,1.06)
    hit(19.25,-23,156,-.27);wood(20.37,-25,-.2,690);swell(19.26,.58,-24,305,3600,(-.23,.16),.37)
    bend(19.326,.26,-25,[362,442,669,854],-.24)
    # A plosive energy bolt, a rubbery burst, and fragments ringing in D.
    hit(19.93,-20,282,-.19,1.4)
    bend(19.93,.33,-21,[1590,998,448,309,237,177],(-.15,.45),.36)
    swell(19.93,.64,-26,430,4600,(-.31,.59),.28)
    hit(20.57,-18,114,.38,1.5);bend(20.57,.119,-21,[311,388,879,1469],.36)
    for j,n in enumerate([81,86,90,93,86,90]):
        bell(20.59+j*.06,n,-26-j,.35+sin(j*5)*.4,True)
        wood(20.63+j*.04,-29-j,-.3+.142*j,911+j*142)
    swell(21.55,1.11,-25,241,5910,(-.56,.58),.71)

# Extra quiet, synchronous foley for the action cut. These events follow the
# re-blocked travel, brake, dodge and reply; the original musical bars stay put.
def trailer_foley():
    swell(.03,.70,-34,340,4500,(-.72,.54),.52)
    for at in [1.00,1.15,1.31,1.44,2.67,2.83,3.0,3.17,3.34,3.5,3.96,4.11,4.27]:
        wood(at,-36,.04,680)
    swell(4.17,.42,-32,390,4200,(-.32,.05),.35)
    for at,n,p in [(5.91,83,.14),(6.01,86,.43),(6.51,81,-.28)]:
        bell(at,n,-33,p,True)
    swell(13.04,.44,-29,580,6400,(.57,-.57),.26)
    swell(15.48,.41,-31,300,4800,(-.6,.4),.34)
    swell(15.63,.56,-29,540,6700,(.58,-.54),.24)
    bend(16.35,.49,-27,[1230,960,547,332],(-.20,.52),.18)
    swell(16.65,.35,-26,290,3500,(.4,-.7),.18)
    swell(21.12,1.13,-29,170,3200,(.74,-.19),.84)

def pet(cat):
    # Existing game samples, not remote fetches. CC0 recording credits in
    # bark.js (cribbler) and meow.js (Sadiquecat). Same pitch as first pet.
    name='meow.js' if cat else 'bark.js'
    encoded=re.findall(chr(96)+'([^'+chr(96)+']+)'+chr(96),(GAME/name).read_text())[0]
    x=np.frombuffer(base64.b64decode(encoded),dtype='<i2')/32768
    x=signal.resample_poly(x,3000,945 if cat else 960)
    dry,wet=bus(),bus()
    place(x,16.28,-16.5 if cat else -15.5,0,.20,dry,wet)
    return dry,wet

# Auditorium with lateral early reflections and frequency-dependent damping.
def impulse():
    t=times(1.93); ir=[]
    for j in (0,1):
        z=noise(t,130,3800)*exp(-t*5.3)+noise(t,4300,10700)*exp(-t*9.4)*.6
        z*=clip((t-.026)/.032);z*=.78/np.linalg.norm(z)
        for i,early in enumerate([.019,.031,.052,.082]):
            z[int(SR*(early+j*.006*rng.random()))]+=[.48,-.33,.25,.21][i]
        ir.append(z)
    return np.stack(ir,axis=1)

def reverb(stereo,ir):
    cross=.33*stereo[:,::-1]+.79*stereo
    return signal.fftconvolve(cross,ir,axes=0)[:N]

def meter(x):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar','48000','-ac','2','-i','-',
        '-af','loudnorm=print_format=json','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True)
    m=json.loads(r.stderr[r.stderr.rindex(b'{'):]);return float(m['input_i']),float(m['input_tp'])

def smooth(x,n):return ndimage.uniform_filter1d(x,n,mode='nearest')

def master(x):
    t=times(DURATION)
    x=filt(x,32,17100)*env(t,.022,.086)[:,None]
    # Gentle stereo-linked levelling. Then set gain on the whole mix, not
    # per-cut, to keep a real crescendo. Peak handling includes a lookahead.
    power=sqrt(np.maximum(1.e-10,smooth(np.mean(x*x,axis=1),8100)))
    x*=smooth((1+(power/.081)**3)**(-.135),1900)[:,None]
    db,tp=meter(x);x*=amp(-15.96-db)
    for _ in range(3):
        loud,true_peak=meter(x)
        if true_peak < -2.04 and abs(loud+16)<.15:break
        cap=amp(-2.36)
        maxi=ndimage.maximum_filter1d(np.max(abs(x),axis=1),1051)
        gain=smooth(smooth(np.minimum(1,cap/np.maximum(maxi,.0001)),440),344)
        x*=gain[:,None]; y,p=meter(x);x*=amp(min(-15.99-y,-2.12-p))
    assert np.max(abs(x))<1
    return x

def render():
    score();festival();cockpit();robbery();dash();trailer_foley()
    ir=impulse();t=times(DURATION)
    # Carve a space in the orchestra for the switch, the laugh, the clamp,
    # Miso's voice, and the two hits of the final shot.
    duck=np.zeros_like(t)
    for at,end,amount in [(9.08,10.67,2.2),(12.62,12.85,1.9),(16.23,16.9,3.6),(19.92,20.23,2.8),(20.54,20.81,3.2)]:
        duck+=amount*clip((t-at+.056)/.056)*clip((end+.134-t)/.134)
    base=(music+1.14*drums)*amp(-duck)[:,None]+foley+air+reverb(send,ir)
    for name in ('dog','cat'):
        v,room=pet(name=='cat');mix=master(base+v+reverb(room,ir))
        path=HERE/(name+'.wav');sf.write(path,mix,SR,subtype='PCM_24')
        audio,sr=sf.read(path);assert sr==SR and audio.shape==(N,2)
        print(name,meter(audio),'LUFS/dBTP; sections dBFS:',[round(float(20*np.log10(rms(x))),1) for x in np.split(audio,6)],flush=True)
if __name__=='__main__':render()
