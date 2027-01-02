"""Paint the festival skyline and its slower sky plate, without image assets.

Run beside temple.py. The two 2560 x 1152 plates share a world origin, so a
2048 x 1152 framing has 256 px of extra travel on each side for parallax.
"""
from math import cos, pi, sin
from pathlib import Path
from random import Random

import numpy as np
import cairo
from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageFilter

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


def _curve_mask(width, height, paint):
    """Cairo supplies subpixel, cubic contours for the painted cloud shapes."""
    stride = cairo.ImageSurface.format_stride_for_width(cairo.FORMAT_A8, width)
    data = bytearray(stride * height)
    surface = cairo.ImageSurface.create_for_data(data, cairo.FORMAT_A8, width, height, stride)
    context = cairo.Context(surface)
    context.set_source_rgba(1, 1, 1, 1)
    paint(context)
    surface.flush()
    return Image.fromarray(np.frombuffer(data, np.uint8).reshape(height, stride)[:, :width].copy())


def cloud(im, x, y, w, h, seed, high=False):
    """Rounded cumulus banks: violet volume, rose glazing and a broken gold rim."""
    rng = Random(seed)
    pad = max(28, int(w*.16))
    cw, ch = int(w+pad*2), int(h*1.65+pad*2)
    baseline = h+pad
    count = max(4, round(w/h*.88))
    crest = rng.uniform(.34,.66)
    swells = []
    for n in range(count):
        center = (n+.48)/count
        envelope = max(.27, 1-abs(center-crest)*1.25)
        rx = w/count*rng.uniform(.59,.76)
        ry = h*envelope*rng.uniform(.33,.49)
        swells.append((pad+center*w,baseline-ry*.58,rx,ry))
    # One broad principal swell, several overlapping round lobes, and an
    # unbroken, curved skirt. The ellipse arcs and cubic base merge in a mask.
    swells.append((pad+w*crest,baseline-h*.46,h*.71,h*.51))
    def outline(c):
        c.move_to(pad,baseline)
        c.curve_to(pad+w*.13,baseline-h*.28,pad+w*.82,baseline-h*.31,pad+w,baseline)
        c.curve_to(pad+w*.86,baseline+h*.18,pad+w*.15,baseline+h*.20,pad,baseline)
        c.close_path()
        c.fill()
        for cx,cy,rx,ry in swells:
            c.save()
            c.translate(cx,cy)
            c.scale(rx,ry)
            c.arc(0,0,1,0,2*pi)
            c.restore()
            c.fill()
    mask = _curve_mask(cw, ch, outline)
    # A little edge diffusion lets these read as paint in a 3D scene, while
    # keeping the broad silhouette deliberate and recognisably animated.
    mask = mask.filter(ImageFilter.GaussianBlur(.65))
    if high:
        colors = [(0, '#d1a6bd'), (pad+h*.38, '#bc8fae'),
                  (pad+h*.8, '#9988a5'), (ch, '#8e819e')]
        rim_color, strength = '#f5c6b2', .62
    else:
        colors = [(0, '#ffe0ba'), (pad+h*.35, '#efb7ab'),
                  (pad+h*.82, '#bd98ae'), (ch, '#a88ba6')]
        rim_color, strength = '#ffe5af', .82
    plate = gradient(colors, cw, ch).convert('RGBA')
    # Thin light on the upper contours, interrupted by broad shadowed lobes.
    inner = Image.new('L', (cw, ch))
    inner.paste(mask, (2 if x+w*.5 < SX else -2, 3))
    rim = ImageChops.subtract(mask, inner)
    rim = rim.filter(ImageFilter.GaussianBlur(.7))
    plate.paste(rim_color, mask=rim.point(lambda a: int(a*strength)))
    texture = Image.new('RGBA', (cw, ch))
    td = ImageDraw.Draw(texture)
    for n in range(max(6, count*2)):
        px = rng.uniform(pad+w*.08, pad+w*.92)
        py = baseline-rng.uniform(.04, .34)*h
        rx, ry = rng.uniform(.035, .14)*w, rng.uniform(.025, .08)*h
        td.ellipse((px-rx, py-ry, px+rx, py+ry),
                   (*rgb(rng.choice(['#8d7c9b', '#d89faa', '#efb5ac'])), rng.randrange(22, 57)))
    texture = texture.filter(ImageFilter.GaussianBlur(max(1.4, h*.025)))
    plate = Image.alpha_composite(plate, texture)
    # A few long tapered, curved brush strokes give the underside a windward
    # direction without competing with the rounded cumulus silhouette.
    for n in range(4):
        bx = rng.uniform(pad+w*.12, pad+w*.7)
        by = baseline+rng.uniform(-.06, .06)*h
        bw = rng.uniform(.10, .27)*w
        bh = rng.uniform(.007, .022)*h+1
        def stroke(c):
            c.move_to(bx-bw, by)
            c.curve_to(bx-bw*.2, by-bh*1.8, bx+bw*.8, by-bh, bx+bw, by)
            c.curve_to(bx+bw*.1, by+bh*.5, bx-bw*.8, by+bh, bx-bw, by)
            c.fill()
        strand = _curve_mask(cw, ch, stroke)
        plate.paste('#e6b1b1' if high else '#f6c2ab', mask=strand.point(lambda a: int(a*.55)))
    im.paste(plate, (round(x-pad), round(y-h-pad)), mask)
    # Detached pearly wisps trail the bank, with ample sky between them.
    d = ImageDraw.Draw(im)
    for n in range(1):
        wx = x+w*rng.uniform(.12, .84)
        wy = y+h*(.21+n*.08)
        ww = w*rng.uniform(.08, .17)
        d.ellipse((wx, wy, wx+ww, wy+1.4), '#eac0bd' if high else '#f8c7ad')


def fuji(im):
    """A distant, quiet cone; snow and ravines share the sunset's aerial haze."""
    d = ImageDraw.Draw(im)
    ridge = [(120,683),(286,644),(448,592),(595,545),(735,492),
             (854,443),(942,395),(1006,353),(1047,319),(1067,307),
             (1080,309),(1091,306),(1107,308),(1131,324),
             (1194,367),(1282,418),(1411,480),(1579,547),
             (1765,607),(1971,666),(2110,697)]
    d.polygon(ridge+[(2110,775),(120,775)], '#9c8ba5')
    # The warm south face stays broad and legible, without cut-paper stripes.
    d.polygon(ridge[11:]+[(2110,775),(1135,703),(1092,467),(1084,386)], '#c698a5')
    d.polygon([(1091,313),(1107,308),(1131,324),(1194,367),
               (1282,418),(1411,480),(1579,547),(1484,535),
               (1300,467),(1188,410),(1117,370)], '#d5a5ab')
    d.polygon([(1067,307),(1080,309),(1091,306),(1107,308),(1131,324),
               (1194,367),(1243,394),(1205,383),(1174,377),(1162,362),
               (1149,365),(1120,343),(1113,357),(1096,335),(1087,362),
               (1077,351),(1057,372),(1048,365),(1022,387),(1018,374),
               (979,399),(1000,375),(1027,352),(1047,319)], '#f5d3c5')
    d.polygon([(1067,307),(1080,309),(1076,330),(1064,334),(1059,351),
               (1049,345),(1037,360),(1026,359),(1047,332)], '#d4bfd0')
    d.polygon([(1091,309),(1098,318),(1092,339),(1087,330),(1087,348),
               (1079,342),(1084,321)], '#d9bbce')
    # Long soft gullies are low contrast: all detail yields to the cone.
    for pts, color in [([(1061,355),(1043,402),(909,521),(978,473)], '#a18da7'),
                       ([(1031,394),(1005,431),(808,543),(907,498)], '#a68ea8'),
                       ([(1095,360),(1112,443),(1190,550),(1135,430)], '#b38fa6'),
                       ([(1138,377),(1225,446),(1384,529),(1254,451)], '#c196a5')]:
        d.polygon(pts, color)
    veil = gradient([(460, '#efbaa7'), (690, '#f8c59f'), (H, '#d3a0a7')])
    a = np.clip((np.arange(H)-438)*.94, 0, 235).astype('uint8')
    im.paste(veil, mask=Image.fromarray(np.repeat(a[:, None], W, axis=1)))


def sky():
    rng = Random(329)
    im = gradient([(0, '#59628e'), (130, '#8e8bab'), (300, '#c49db4'),
                   (430, '#edb8b0'), (560, '#fbd7ad'), (710, '#efb49f'),
                   (H, '#b286a0')])
    glow(im, (SX+90, SY+45), (1170, 570), '#ffd39a', .37)
    glow(im, (SX+90, SY+15), (432, 300), '#ffeac3', .58)
    # High cloudbanks frame a still, open centre. There are no daylight stars.
    for i, spec in enumerate([(-170,229,812,156),(219,310,450,86),
                              (1840,210,422,74),(2130,302,705,185)]):
        cloud(im, *spec, 80+i, high=True)
    # A few soft cirrus strokes, composited through a luminance mask so
    # their blurred edges retain the colour of the sunset rather than black.
    cirrus = Image.new('L', (W,H))
    cd = ImageDraw.Draw(cirrus)
    for x,y,w in [(740,125,277),(1180,161,216),(1434,113,194),
                  (910,264,142),(1563,301,186)]:
        cd.ellipse((x,y,x+w,y+2.5),110)
    im.paste('#d7b6c0',mask=cirrus.filter(ImageFilter.GaussianBlur(1.7)))
    im = im.convert('RGBA')
    d = ImageDraw.Draw(im)
    sunx, suny, radius = SX+78, SY-5, 116
    # A cream disc with a soft apricot halo, deliberately less white than the
    # character highlights that will sit in front of this plate.
    glow(im, (sunx, suny), (161, 161), '#ffddb0', .65)
    d.ellipse((sunx-radius,suny-radius,sunx+radius,suny+radius), '#ffe8b4')
    d.ellipse((sunx-radius+3,suny-radius+3,sunx+radius-3,suny+radius-3), '#fff0c4')
    for i, spec in enumerate([(-110,467,739,139),(410,439,310,49),
                              (1570,422,413,64),(1965,524,642,128)]):
        cloud(im, *spec, 121+i)
    fuji(im)
    for i, spec in enumerate([(365,565,375,35),(1502,561,300,26)]):
        cloud(im, *spec, 201+i)
    # Two low, subdued ridges separate the mountain from the inhabited valley.
    d = ImageDraw.Draw(im)
    for i, color in enumerate(['#c2a0ad', '#a58ca1']):
        line = []
        for x in range(-10, W+20, 8):
            v = 651+45*i-19*cos(.005*x+i*2.1)+6*sin(.019*x+i)
            v += 31*(1-abs(x-SX)/SX)
            line.append((x,v))
        d.polygon(line+[(W,H),(0,H)], color)
    # The tiniest luminance grain takes the digital edge off broad gradients.
    arr = np.asarray(im.convert('RGB')).astype(np.int16)
    grain = np.random.default_rng(629).normal(0, .38, (H,W,1))
    return Image.fromarray(np.clip(arr+grain,0,255).astype('uint8')).convert('RGBA')


def _tokyo_tower(d, x, y):
    """Vermilion trusses, tapered lattice, two glowing observation decks."""
    red, amber, yellow, white = '#a95556', '#e79867', '#fbd196', '#f6d8ba'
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
    """A neighbourhood's material and use determine its facade, not a light grid."""
    palettes = [
        ['#b19ba8', '#b8a1ac', '#a394a6', '#b8a0a5', '#aa9baa'],
        ['#74778f', '#7e7b91', '#6c738b', '#91828f', '#7f7d92'],
        ['#3b4864', '#48506c', '#414961', '#53536d', '#34445f'],
    ]
    tone = rng.choice(palettes[layer])
    if kind == 2:
        tone = mix(tone, '#668293', .20 if layer else .08)
    dark = mix(tone, '#202c47', [.10, .24, .33][layer])
    sun = mix(tone, '#dfb3a0', [.32, .31, .26][layer])
    edge = mix(tone, '#f6cfab', [.42, .40, .35][layer])
    right = x+width
    facet = max(3, int(width*rng.uniform(.13, .24)))
    left_lit = x > SX
    u, v = (x+facet, right) if left_lit else (x, right-facet)
    face = v-u
    d.rectangle((x,y,right,H), sun)
    d.rectangle((u,y,v,H), tone)
    d.line((x,y,right,y), edge, 1 if layer < 2 else 2)
    d.line((v,y+2,v,H), dark, 1)
    # A shallow rooftop parapet and the return of the side face sell the volume.
    if layer > 0:
        d.rectangle((u+2,y+3,v-2,y+7), dark)
        d.line((u+2,y+3,v-2,y+3), mix(tone, edge, .4), 1)
    # Haze removes tiny detail from the furthest neighbourhood.
    if layer == 0:
        if kind == 2:
            for px in range(int(u+4), int(v-2), 7):
                d.line((px,y+5,px,H), mix(tone, '#e8c1ae', rng.uniform(.05,.22)), 2)
        else:
            for py in range(int(y+9), min(H,int(y+180)), 11):
                if rng.random() < .38:
                    a = u+rng.uniform(.12,.7)*face
                    d.line((a,py,min(v-2,a+face*.2),py), mix(tone,'#f0c7a4',.48), 1)
    elif kind == 2:
        # Wide glass ribbons reflect the warm sky. Mullions are cool and quiet,
        # and a few open offices glow in short irregular clusters.
        for col in range(5):
            a = u+face*col/5
            b = u+face*(col+1)/5
            tint = mix(tone, '#b5b9bb' if col%3 else '#dcaca2', rng.uniform(.06,.20))
            d.rectangle((a+1,y+9,b-1,H), tint)
        for py in range(int(y+12), H, 13 if layer==1 else 18):
            d.line((u+2,py,v-2,py), mix(dark,tone,.63), 1)
        # Reflections taper rather than filling every floor with yellow.
        mirror_y = y+max(25,(H-y)*.11)
        d.polygon([(u+3,mirror_y),(v-2,mirror_y+face*.38),
                   (v-2,mirror_y+face*.53),(u+3,mirror_y+face*.16)],
                  mix(tone,'#e3b5a5',.30))
        d.polygon([(u+face*.18,y+10),(u+face*.32,y+10),
                   (u+face*.63,H),(u+face*.44,H)], mix(tone,'#b4c2c7',.13))
        for n in range(rng.randint(3,9)):
            py = rng.randrange(int(y+24), H-5)
            px = rng.uniform(u+4,max(u+5,v-10))
            pw = min(rng.uniform(3,11),v-px-2)
            d.rectangle((px,py,px+pw,py+3), rng.choice(['#d5b19a','#dcbf9e','#a4a0a3']))
        for px in range(int(u+9),int(v-1),12 if layer==1 else 19):
            d.line((px,y+9,px,H), mix(tone,dark,.34), 1)
    elif kind == 1:
        # Apartment blocks: recessed rooms, slab edges, opaque balcony screens,
        # occasional plants and laundry shades. Occupancy is deliberately sparse.
        pitch = 14 if layer == 1 else 22
        cols = max(2, int(face/(11 if layer==1 else 17)))
        step = face/cols
        for floor, py in enumerate(range(int(y+12), H, pitch)):
            d.rectangle((u+3,py,v-3,py+pitch*.56), dark)
            for col in range(cols):
                a = u+col*step+3
                b = min(v-4,a+step*.66)
                if rng.random() < .10:
                    d.rectangle((a,py+2,b,py+pitch*.35),
                                mix(rng.choice(['#ebbe8a','#dca67d','#f2d3a6']),tone,.22))
                elif rng.random() < .43:
                    d.rectangle((a,py+1,b,py+pitch*.38), mix(tone,sun,.25))
                if col%3 == floor%3:
                    d.rectangle((a,py+pitch*.46,b,py+pitch*.66), mix(tone,dark,.10))
                d.line((a-1,py+pitch*.39,a-1,py+pitch*.71), mix(tone,edge,.24), 1)
            d.line((u+1,py+pitch*.7,v-1,py+pitch*.7), mix(tone,edge,.28), 2 if layer==2 else 1)
            d.line((u+2,py+pitch*.78,v-2,py+pitch*.78), dark, 1)
            if layer==2 and rng.random()<.26:
                a = u+rng.uniform(.1,.8)*face
                d.rectangle((a,py+pitch*.47,a+5,py+pitch*.65),'#344b53')
    else:
        pitch = 12 if layer == 1 else 19
        cols = max(2,int(face/(10 if layer==1 else 15)))
        step = face/cols
        room_seed = [rng.random() for n in range(cols)]
        for floor, py in enumerate(range(int(y+12), H, pitch)):
            # Broad structure, rather than a regular checkerboard of lights.
            if floor%5==0:
                d.line((u+2,py-4,v-2,py-4), mix(tone,edge,.17), 1)
            for col in range(cols):
                a = u+col*step+step*.25
                b = min(v-3,a+step*.40)
                lit = rng.random() < (.055+.035*room_seed[col])
                c = mix(rng.choice(['#f4d0a0','#dfad80','#f0c894']),tone,.18) if lit else mix(dark,tone,rng.uniform(.0,.31))
                d.rectangle((a,py,b,py+pitch*.40), c)
                if layer==2:
                    d.line((a-1,py+pitch*.48,b+1,py+pitch*.48), mix(tone,edge,.19), 1)
        if kind == 3:
            # A solid circulation core breaks the floor rhythm.
            a = u+face*.69
            d.rectangle((a,y+8,min(v-2,a+face*.16),H),mix(tone,sun,.16))
            for py in range(int(y+16),H,31):
                d.rectangle((a+2,py,a+face*.09,py+8), dark)
    # The narrow side has much less information than the principal facade.
    if layer > 0 and facet > 9:
        a = x if left_lit else v
        for py in range(int(y+17),H,21 if layer==1 else 29):
            if rng.random()<.42:
                d.rectangle((a+facet*.36,py,a+facet*.63,py+5),mix(sun,dark,.35))
    # Roof access, HVAC, water tanks and TV aerials have different silhouettes.
    if rng.random()<.72:
        rw = width*rng.uniform(.22,.43)
        rx = x+width*rng.uniform(.14,.45)
        rh = min(22,width*rng.uniform(.10,.22))
        d.rectangle((rx,y-rh,rx+rw,y-1),tone)
        d.line((rx,y-rh,rx+rw,y-rh),edge,1)
        if layer>0:
            d.line((rx+rw*.7,y-rh+3,rx+rw*.7,y-2),dark,2)
    if layer>0 and width>48 and rng.random()<.37:
        rx=x+width*.73
        rh=width*.13
        d.line((rx-5,y-1,rx-5,y-rh-7),dark,2)
        d.line((rx+5,y-1,rx+5,y-rh-7),dark,2)
        d.rectangle((rx-8,y-rh-14,rx+8,y-rh-3),tone)
        d.ellipse((rx-8,y-rh-17,rx+8,y-rh-11),edge)
        d.line((rx-7,y-rh-3,rx+7,y-rh-3),dark,2)
    if layer==2 and rng.random()<.41:
        rx=x+width*.27
        d.line((rx,y-1,rx,y-38),dark,2)
        for ry, span in [(y-32,11),(y-25,16)]:
            d.line((rx-span,ry,rx+span,ry),tone,1)
    if layer==2 and kind==3 and rng.random()<.5:
        # Quiet, unlettered signs retain the scale of a lived-in city.
        a = x+width*.14
        d.rectangle((a,y+38,a+8,y+74),'#b0877d')
        d.line((a+3,y+43,a+3,y+68),'#d8b49c',1)


def _skyline_row(d, rng, layer, roof, spread, widths):
    x = -80
    while x < W:
        width = rng.randrange(*widths)
        # Believable districts: high west/east clusters and a lower central
        # residential valley leave both Fuji and Tokyo Tower air around them.
        west = max(0,1-abs(x-375)/440)
        east = max(0,1-abs(x-2240)/430)
        y = int(roof-max(west,east)*spread+rng.uniform(-.28,.32)*spread)
        if 1270 < x < 1590:
            y = max(y,[653,750,905][layer])
        # The apartment district is coherent; towers belong to office clusters.
        kind = rng.choice([0,1,1,3]) if 650<x<1700 else rng.choice([0,1,2,2,3])
        _block(d,rng,x,y,width,layer,kind)
        x += width-rng.randint(0,4)


def city():
    rng = Random(177)
    im = Image.new('RGBA',(W,H))
    d = ImageDraw.Draw(im)
    # Far city: only a suggestion of individual windows survives the haze.
    _skyline_row(d,rng,0,672,83,(18,44))
    for x,y,w,kind in [(74,522,34,0),(244,515,41,2),(566,533,48,2),
                        (690,564,36,1),(1670,569,40,0),(1768,532,38,2),
                        (2051,501,45,2),(2121,458,52,2),(2398,506,48,0),
                        (2495,539,44,1)]:
        _block(d,rng,x,y,w,0,kind)
    # A distant Skytree is subdued; the warm Tokyo Tower remains the focus.
    distant = Image.new('RGBA',(W,H))
    _skytree(ImageDraw.Draw(distant),1948,223)
    arr = np.asarray(distant).copy()
    has = arr[:,:,3]>0
    arr[has,:3] = np.array([160,148,163])*.76+arr[has,:3]*.24
    arr[:,:,3] = (arr[:,:,3]*.72).astype('uint8')
    im = Image.alpha_composite(im,Image.fromarray(arr))
    d = ImageDraw.Draw(im)
    # Middle city: a warm hazed skyline with deliberately different typologies.
    _skyline_row(d,rng,1,779,94,(36,78))
    for x,y,w,kind in [(28,564,72,2),(176,590,58,0),(497,527,58,2),
                        (610,603,55,1),(724,627,65,1),(901,665,53,3),
                        (1643,600,62,1),(1748,549,64,2),(2084,546,74,2),
                        (2211,449,81,2),(2317,564,69,0),(2443,603,83,1)]:
        _block(d,rng,x,y,w,1,kind)
    # Paired stepped crowns recall Shinjuku's metropolitan government towers.
    _block(d,rng,330,523,156,1,0)
    for x in (339,423):
        _block(d,rng,x,398,58,1,0)
        _block(d,rng,x+8,371,42,1,0)
        _block(d,rng,x+14,354,30,1,0)
    # Its generous central clearing gives the lattice a fine, readable shape.
    _tokyo_tower(d,1449,240)
    # The four storeys of FootTown anchor the tower without becoming another
    # high-rise. They sit behind the closer roofs of the residential valley.
    d.rectangle((1322,729,1576,799),'#8e8898')
    d.rectangle((1322,729,1576,734),'#c0a394')
    for py in (743,757,771,785):
        d.line((1326,py+6,1572,py+6),'#a299a1',1)
        for px in range(1330,1570,17):
            d.rectangle((px,py,px+9,py+5),'#757c90')
    # Near city: cool slate and indigo, broad silhouettes, sparse warm rooms.
    # The bottom is calmer so an orange character has a clean colour contrast.
    _skyline_row(d,rng,2,984,112,(73,141))
    for x,y,w,kind in [(-45,735,136,2),(153,789,105,1),(498,813,93,3),
                        (742,838,104,1),(938,896,88,0),(1146,910,111,1),
                        (1691,870,115,1),(1897,822,91,3),(2115,801,112,1),
                        (2364,704,139,2),(2519,819,108,0)]:
        _block(d,rng,x,y,w,2,kind)
    # Haze belongs only to existing architecture, preserving the independent
    # transparent plate and the full parallax silhouette.
    alpha = im.getchannel('A')
    glow(im,(SX+20,654),(520,213),'#f3c69e',.22)
    im.putalpha(alpha)
    return im


if __name__ == '__main__':
    sky().save(ROOT/'sky.png')
    city().save(ROOT/'city.png')
