"""Paint the festival skyline and its slower sky plate, without image assets.

Run beside temple.py. The two 2560 x 1152 plates share a world origin, so a
2048 x 1152 framing has 256 px of extra travel on each side for parallax.
"""
from math import cos, pi, sin, sqrt
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image, ImageColor, ImageDraw

W, H = 2560, 1152
SX, SY = 1290, 435
ROOT = Path(__file__).resolve().parent


def rgb(c):
    return ImageColor.getrgb(c) if isinstance(c, str) else c


def mix(a, b, t):
    t = max(0, min(1, t))
    return tuple(round(x+(y-x)*t) for x, y in zip(rgb(a), rgb(b)))


def gradient(points, width=W, height=H):
    stops = [y for y, c in points]
    channels = np.array([rgb(c) for y, c in points], dtype=float).T
    values = np.array([np.interp(np.arange(height), stops, v) for v in channels])
    return Image.fromarray(np.repeat(values.T[:, None].astype('uint8'), width, axis=1))


def glow(layer, center, radii, color, opacity):
    # Work only in the affected region, especially for small rooftop lamps.
    x, y = center
    a, b = radii
    left, right = max(0, int(x-a)), min(W, int(x+a+1))
    top, bottom = max(0, int(y-b)), min(H, int(y+b+1))
    yy, xx = np.ogrid[top:bottom, left:right]
    u = np.maximum(0, 1 - ((xx-x)/a)**2 - ((yy-y)/b)**2)
    mask = Image.fromarray((255*opacity*u**3).astype('uint8'))
    layer.paste(color, (left, top, right, bottom), mask)


def glint(d, x, y, size, c):
    d.polygon([(x, y-size*1.4), (x+1.3, y-1.3), (x+size, y), (x+1.3, y+1.3),
               (x, y+size*1.4), (x-1.3, y+1.3), (x-size, y), (x-1.3, y-1.3)], c)


def cloud(im, x, y, w, h, seed, high=False):
    """Hand-placed clouds, scalloped edges, backlit breaks and wisps."""
    rng = Random(seed)
    # Each crest has a dominant swell and several tufts of smaller scales.
    crest = rng.uniform(.29, .7)
    puffs = [(crest, .17, h, .84)]
    for n in range(22):
        u = rng.random()
        lift = max(.08, 1 - abs(crest-u)*1.9)
        puffs.append((u, rng.uniform(.035, .13), h*lift*rng.uniform(.45, 1.27), rng.uniform(.32, .84)))
    for n in range(35):
        u = n/34
        puffs.append((u, rng.uniform(.015, .06), h*(.22+.4*max(0, 1-abs(crest-u)*2))*rng.uniform(.35, .76), .48))
    ridge = []
    for i in range(0, w+1, 2):
        v = i/w
        def amplitude(a, r, peak, k):
            return 0 if abs(a-v) > r else peak*((1-k)+k*sqrt(max(0, 1-((a-v)/r)**2)))
        height = max(amplitude(*p) for p in puffs)
        height *= min(1, 8*v, 8*(1-v))
        ridge.append((x+i, y-height+rng.uniform(-1.4, 1.4)))
    base = [(x+w*.84, y+.07*h), (x+w*.42, y+.16*h), (x+w*.15, y+.08*h)]
    palette = ['#ffdbad', '#ffb594', '#d88498', '#9b6597'] if high else ['#fff6be', '#ffdc91', '#ffa584', '#dc7880']
    d = ImageDraw.Draw(im)
    side = 1 if x+w*.5 < SX else -1
    for i, (offset, scale) in enumerate([(0, 1), (.046, .975), (.08, .915), (.15, .78)]):
        profile = [(u-side*offset*h, y+(v-y)*scale+offset*h*(.6+.19*sin(u*.095))) for u, v in ridge]
        d.polygon(profile+base, palette[i])
    # Jagged skirt, little peach breaks and thin streaks outside the mass.
    for i in range(24):
        px = rng.uniform(x, x+w)
        py = y + rng.uniform(-.18, .21)*h
        r = rng.uniform(.008, .125)*w
        tint = rng.choice(palette[1:])
        d.polygon([(px-r, py), (px, py-rng.uniform(1, .048*h+1)),
                   (px+.8*r, py), (px-.15*r, py+1.5)], tint)
    for i in range(5):
        px = rng.uniform(x-w*.06, x+w*1.06)
        py = y + rng.uniform(.16, .33)*h
        r = rng.uniform(.018, .13)*w
        d.ellipse((px-r, py-1.4, px+r, py+1.4), rng.choice(palette[:3]))


def fuji(im):
    # A cut-paper mountain. The sun-facing half is rose, the shadow indigo.
    rng = Random(622)
    x, y = 1084, 334
    behind = im.copy()
    d = ImageDraw.Draw(im)
    def coords(points):
        return [(x+u, y+v) for u,v in points]
    def paint(c, points):
        d.polygon(coords(points), c)
    left = [(-810, 319),(-680, 285),(-542, 242),(-420, 212),(-322, 176),(-225, 137),(-144, 94),(-93, 60),(-49, 23),(-28, 2)]
    peak = [(-18, 5),(-12, 1),(-2, 4),(8, 0),(24, 1),(39, 13)]
    right = [(88, 50),(139, 87),(224, 136),(350, 195),(537, 254),(760, 302)]
    outline = left+peak+right
    mask = Image.new('1', im.size, 1)
    polygon = outline+[(800, 420),(-850, 420)]
    ImageDraw.Draw(mask).polygon(coords(polygon), 0)
    paint('#906095', polygon)
    paint('#e6828c', peak[2:]+right+[(560, 355),(89, 250),(31, 167),(5, 148),(14, 114),(-6, 95)])
    # Tapering gullies widen down the flanks. The snow follows those slopes.
    ridges = [(-525, 249),(-414, 229),(-338, 188),(-316, 226),(-265, 179),(-204, 148),(-183, 185),
              (-127, 208),(-88, 163),(-56, 159),(-18, 138),(35, 172),(73, 151),(122, 136),(177, 142),
              (232, 168),(285, 188),(383, 218)]
    for i,(u,v) in enumerate(ridges):
        w = rng.randint(9, 34)
        c = rng.choice(['#ad6a98','#b66f99','#7f5b91']) if u<0 else rng.choice(['#ff9e89','#ffc292','#c97792'])
        paint(c, [(u*.09, v*.11+6),(u*.46, v*.54), (u*.5+w*.2, v*.54+4),
                  (u, v),(u*.5+w, v*.56),(u*.39+w*.47, v*.42)])
    snow = [(174, 109),(127, 91),(140, 96),(108, 70),(118, 90),(92, 76),(79, 71),
            (86, 91),(48, 61),(35, 58),(34, 79),(49, 103),(30, 88),(19, 53),(6, 42),
            (1, 80),(-6, 70),(-11, 87),(-26, 107),(-14, 76),(-22, 55),(-35, 82),(-44, 82),
            (-77, 127),(-88, 132),(-66, 98),(-74, 95),(-51, 65),(-66, 71),(-83, 91),(-76, 76),
            (-99, 87),(-125, 117),(-129, 112),(-162, 129),(-137, 105),(-205, 130)]
    paint('#f6c2cb', left[5:]+peak+right[:3]+snow)
    paint('#fff3cb', left[6:]+peak+right[:3]+snow[:10]+[(46, 44),(42, 55),(9, 20),(-7, 30),
          (-8, 21),(-24, 35),(-26, 29),(-64, 58),(-50, 38),(-89, 68),(-97, 67)])
    paint('#ffe5c3', [(-11, 28),(-21, 41),(-81, 96),(-48, 60),(-18, 24)])
    im.paste(behind, mask=mask)
    # Dissolve the base into the haze over the valley.
    veil = gradient([(451, '#ffb69f'),(666, '#fb987c')])
    alpha = np.clip((np.arange(H)-430)*.86, 0, 209).astype('uint8')
    im.paste(veil, mask=Image.fromarray(np.repeat(alpha[:, None], W, axis=1)))


def sky():
    rng = Random(329)
    im = gradient([(0, '#474981'), (119, '#8a75b1'), (270, '#d98db1'),
                   (405, '#ffb48e'), (543, '#ffd786'), (745, '#f18981'), (1152, '#ac5d83')])
    glow(im, (SX, SY), (1010, 574), '#ffbb87', .63)
    glow(im, (SX, SY), (508, 349), '#fff3ad', .82)
    d = ImageDraw.Draw(im)
    for n in range(150):
        x, y = rng.randrange(W), rng.randrange(310)
        if n%11 == 0:
            glint(d, x, y, rng.uniform(3, 8), '#ffe1b6')
        else:
            d.ellipse((x, y, x+rng.randrange(1, 4), y+2), '#ffdad7')
    for n in range(43):
        x, y = rng.randint(0,W), rng.randint(110,425)
        w = rng.randint(39,215)
        d.polygon([(x, y), (x+w*.69, y-1.5), (x+w, y), (x+w*.4, y+2)],
                  mix(im.getpixel((x%W, y)), '#ffdcbe', .47))
    for i, (x, y, w, h) in enumerate([(-105,225,667,164),(304,290,524,93),
            (718,208,234,34),(1685,199,474,82),(2018,294,665,191)]):
        cloud(im,x,y,w,h,80+i,True)
    for r, c in [(147, '#ffdf92'),(144, '#fff3ab'),(138, '#fffbcf')]:
        d.ellipse((SX-r,SY-r,SX+r,SY+r),c)
    for i, (x, y, w, h) in enumerate([(-90,481,727,137), (519,413,357,64),
            (789,332,197,28), (1394,391,456,58), (1689,499,598,128), (2221,387,416,96)]):
        cloud(im,x,y,w,h,121+i)
    fuji(im)
    for i, (x, y, w, h) in enumerate([(295,553,541,68),(712,490,245,23),
            (1094,486,286,21),(1233,528,476,29),(1477,467,304,47),(1945,570,638,134)]):
        cloud(im,x,y,w,h,201+i)
    # Descending distant ridges, aerial perspective deepens with each layer.
    for i,c in enumerate(['#d47c92','#ad658c','#875789']):
        line = []
        for x in range(-5, W+15, 7):
            v = 558 + 59*i - 45*cos(.0075*x+2.73*i) + 16*sin(.027*x+i) + 8*cos(x*.055+i)
            v += 69*(1-abs(x-SX)/SX) + rng.uniform(-6,6)
            line.append((x,v))
        d.polygon(line+[(W,H),(0,H)],c)
    return im.convert('RGBA')


def _tokyo_tower(d, x, y):
    """Vermilion trusses, tapered lattice, two glowing observation decks."""
    red, amber, yellow, white = '#bf3942', '#fa6e36', '#ffdc78', '#fff1d4'
    def span(v):
        return 8 + .052*(v-100) + max(0, v-250)**2 *.00153
    def line(c, a, b, w):
        d.line((x+a[0],y+a[1],x+b[0],y+b[1]), c, w)
    def rect(c, u, v, r, h):
        d.rectangle((x+u-r,y+v,x+u+r,y+v+h), c)
    # Antenna bands and maintenance cages.
    for i in range(11):
        v = 3+i*9
        rect(red if i%2==0 else white, 0, v, 1.4+.39*i, 10)
    for r,v in [(4,25),(5,42),(8,66),(9,93)]:
        rect(red, 0, v, r, 3)
        rect(yellow, 0, v, r, 1)
    glint(d,x,y+3,8,'#fff1c3')
    # A lit central lift passes through the trusses and the city haze.
    rect('#b4474c',0,93,5,343)
    rect('#ffb15e',-2,94,2,330)
    for i in range(16):
        v=97+i*12
        line('#ffba72', (-span(v),v),(span(v),v), 2)
    steps = [95,108,122,137,153,168,181,196,212,230,249,269,291,315,340,366,394,424,458,496]
    for n, (a, b) in enumerate(zip(steps,steps[1:])):
        r, s = span(a), span(b)
        c = white if n in (1,2,6,7,9) else amber
        edge = red if c == amber else '#cc7779'
        for sign in (-1,1):
            if n < 11:
                line(edge, (sign*r,a), (-sign*s,b), 3)
                line(c, (sign*r,a), (-sign*s,b), 1)
            else:
                # Reinforced feet, separated by a gently rising central arch.
                line(edge, (sign*r,a),(sign*(s-23),b), 4)
                line(c, (sign*r,a),(sign*(s-23),b), 2)
                line(edge, (sign*(r-23),a),(sign*s,b), 4)
                line(c, (sign*(r-23),a),(sign*s,b), 2)
                line(edge, (sign*(r-23),a),(sign*(s-23),b), 5)
                line(amber, (sign*(r-23),a),(sign*(s-23),b), 3)
            line(edge, (sign*r,a),(sign*s,b), 7 if n>=11 else 5)
            line(c, (sign*r-1,a),(sign*s-1,b), 4 if n>=11 else 3)
            line(yellow, (sign*r-2,a),(sign*s-2,b), 1)
        if n<14:
            rect(red,0,b-2,s,4)
            rect(yellow,0,b-2,s,1)
    for side in (-1, 1):
        for j in range(10):
            def arch(v):
                return (side*3.58*v, 344+.61*v*v)
            line(red, arch(j), arch(j+1), 5)
            line(yellow, arch(j), arch(j+1), 2)
    for deck,r,h in [(168,21,12),(256,44,24)]:
        rect(red,0,deck,r,h)
        rect(amber,0,deck+3,r+2,3)
        rect('#994053',0,deck+4,r,h-7)
        for u in range(-r+2,r-3,7):
            rect('#ffe59a',u+2,deck+5,2,h-10)
        rect(yellow,0,deck+1,r+3,2)
        rect(white,0,deck+h-2,r+1,2)
    for sign in (-1,1):
        glint(d,x+sign*43,y+256,7,white)


def _skytree(d, x, y):
    pink, dark, amber = '#cc7999', '#87558c', '#ffc984'
    d.line((x,y,x,y+590), dark, 4)
    for i in range(11):
        d.line((x-2,y+12*i,x-2,y+12*i+7), amber, 2)
    for sign in (-1,1):
        d.line((x+sign*4,y+101,x+sign*28,y+570), dark, 8)
        d.line((x+sign*4-2,y+101,x+sign*28-2,y+570), pink, 3)
    for i in range(36):
        v=y+106+12*i
        r=6+.62*i
        d.line((x-r,v,x+r,v+12),dark,3)
        d.line((x+r,v,x-r,v+12),pink,2)
    for v,r in ((y+153,14),(y+199,24)):
        d.polygon([(x-r,v),(x+r,v),(x+r*.43,v+39),(x-r*.43,v+39)], dark)
        d.line((x-r,v,x+r,v),amber,4)
        for j in range(3):
            w=r-2-2*j
            d.line((x-w,v+6+6*j,x+w,v+6+6*j),pink if j!=1 else amber,3)
    glint(d,x,y,7,'#fff2b5')


def _block(d, rng, x, y, width, layer, kind):
    # A thinner sunward face catches the sunset. Narrow panes merge to
    # bands of glowing offices once the plates are reduced for the film.
    near = layer > 1
    if near and x < 1544 and x+width > 1354:
        y = max(y, 671+int(22*sin(x*.14)))
    shade = (['#d77986','#df8294','#c8728c','#ed978b'],
             ['#ac6388','#c1708a','#bd6987','#94558a'],
             ['#765086','#87548b','#975586','#75538b'],
             ['#554077','#563c69','#704371','#433863'],
             ['#393461','#452e5c','#433464','#503266'])[layer]
    tone = rng.choice(shade)
    sun = mix(tone,'#ff9865', .72 if layer<=1 else .47)
    dark = mix(tone,'#291f4a',.15 if layer<=1 else .38)
    edge = mix(tone,'#ffd37d', .74 if layer<3 else .55)
    a = x+width
    depth = H-y
    left = x>SX
    facet = int(width * rng.uniform(.07,.28))
    u = x+facet if left else x
    v = a if left else a-facet
    face = v-u
    d.rectangle((x, y, a, H),sun)
    d.rectangle((u, y, v, H),tone)
    d.line((x,y,a,y),edge, 2 if near else 1)
    # Little water tanks, aerials and roof access stairs catch the backlight.
    if rng.random()<.74:
        h=int(width*rng.uniform(.08,.32))
        p=x+width*rng.uniform(.13,.4)
        d.rectangle((p,y-h,p+width*.42,y-1),tone)
        d.line((p,y-h,p+width*.42,y-h),edge, 2)
        if rng.random()<.38:
            d.line((p+4,y-h,p+4,y-h-13-width*.23),tone,2)
            d.ellipse((p+3,y-h-14-width*.23,p+5,y-h-12-width*.23),'#ffab81')
    if near and rng.random()<.31:
        z = x + int(.82*width)
        d.line((z,y,z,y-32),dark,3)
        d.line((z-7,y-24,z+7,y-24),tone,2)
        d.line((z-10,y-29,z+10,y-29),tone,2)
    # Residential towers have staggered balconies, office blocks a grid of
    # lit and dark panes. Recessed floor bands break up the tall silhouettes.
    pitch = [6, 8, 10, 12, 15][layer]
    cols = max(1,int(face/pitch))
    spacing = face / cols
    color = ['#ffd89a', '#ffbb77', '#ffd683', '#ffeda5', '#ffb478', '#e78b70']
    for k, floor in enumerate(range(y+5,H,pitch+1)):
        if layer < 3 and k>34: break
        if kind==1:
            d.rectangle((u+1,floor,v-1,floor+pitch*.63),dark)
            if k%3==0:d.line((x,floor-3,a,floor-3),edge,2)
        elif kind==2 and k%6==0:
            d.rectangle((u,floor,v,floor+pitch*.52),dark)
            continue
        elif kind==3:
            d.line((u,floor,v,floor),dark,2)
        occupied = rng.random()
        for j in range(cols):
            light = rng.random()
            if light < .12 + occupied*.36:
                c = mix(rng.choice(color),tone,.21 if layer==0 else .05)
            elif light < .81:
                c = dark if kind!=1 else tone
            else:
                c = mix('#e495b0' if j%2 else '#a9c6d8',tone,.75)
            start = u + spacing*(j+.21)
            d.rectangle((start,floor+1,start+spacing*(.77 if kind==1 else .48),floor+pitch*.58), c)
        if facet>=7:
            x0=x if left else v
            d.rectangle((x0+facet*.3,floor+1,x0+facet*.73,floor+pitch*.57),
                        '#ffdb95' if rng.random()<.44 else mix(tone,sun,.65))
    if near and kind==3:
        d.line((u+3,y+3,u+3,y+depth),sun,3)
        d.line((v-4,y+3,v-4,y+depth),dark,3)
    if near and rng.random()<.18:
        glint(d, x if left else a,y,7,'#ffefa2')


def city():
    rng = Random(177)
    im = Image.new('RGBA',(W,H))
    d = ImageDraw.Draw(im)
    # The centre stays low, maintaining a bright valley below the sun. The
    # bases of the landmarks disappear naturally behind later rows of roofs.
    _skytree(d,1950,172)
    for layer,(roofs, spread, minw, maxw) in enumerate([(577,64,16,36),(615,98,23,54),
            (695,140,36,71),(754,123,45,99),(868,168,66,129)]):
        x = -56
        while x < W:
            width = rng.randrange(minw,maxw)
            hill = min(1, abs(x-SX)/534)
            y = int(roofs + rng.uniform(-1,.72)*spread - 110*hill**1.3)
            _block(d,rng,x,y,width,layer,rng.randint(0,3))
            x += width-rng.randint(0,5)
        if layer == 0:
            # Uneven stepped profiles distinguish the side districts.
            for x,y,w in [(140,331,54),(435,302,63),(701,406,59),(780,417,38),
                          (1665,438,54),(1728,388,46),(2118,353,58),(2471,316,46)]:
                _block(d,rng,x,y,w,1,1)
        if layer==1:
            _tokyo_tower(d,1449,240)
        if layer==2:
            for x,y,w in [(65,469,90),(512,455,70),(690,501,54),(865,506,73),
                          (1580,473,67),(1812,418,75),(2047,463,63),(2238,356,78),(2351,481,56)]:
                _block(d,rng,x,y,w,2,rng.choice([1,2,3]))
            # Twin split crowns echo the metropolitan government building.
            for x in (374,436):
                _block(d,rng,x,316,54,2,2)
                _block(d,rng,x+8,292,34,2,1)
            _block(d,rng,360,428,145,2,2)
    # Light bleeds down the avenue from the horizon, without giving the sky
    # plate opaque pixels at the edge of the independent parallax layer.
    alpha = im.getchannel('A')
    glow(im,(SX,587),(392,325),'#ffb373',.52)
    im.putalpha(alpha)
    return im


if __name__ == '__main__':
    sky().save(ROOT/'sky.png')
    city().save(ROOT/'city.png')
