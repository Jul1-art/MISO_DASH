"""The last cut: a continuous side tracking shot over lantern-lit Tokyo."""

from math import ceil
from random import Random

from shapes import ball, bead, box, rig, rod


_speed = 54
_near, _far = _speed * .70, _speed * 1.94
_ink = '#312441'
_plum = '#5c3558'
_steel = '#3d4369'
_brass = '#f69653'
_gold = '#ffcb69'


def _window(x, tint, wide):
    """A pair of shoji panes, tucked under the deep eave."""
    box(_ink, (x, -4.65, 3.27), (wide+.5, 5.6, .46))
    box(tint, (x, -4.65, 3.54), (wide, 5, .18), g=.38 if tint[1]=='f' else .025)
    box(_plum, (x, -4.65, 3.71), (.21, 5, .18))
    box(_plum, (x, -3.18, 3.71), (wide, .19, .19))
    for s in (-1, 1):
        box('#925068', (x+wide*.36*s, -4.65, 3.73), (.13, 5, .13))
    box('#93607b', (x, -7.13, 3.67), (wide+.91, .31, .65))


def _building(a, b, tile_color, wall_color):
    """Local x coordinates already include the tracking offset.

    The bearings for the two ledges are exactly a and b. Neither an end
    cap nor a gutter projects into the gap. The flat top is at y = 0.
    """
    if a > 62 or b < -64:
        return
    mid, width = (a+b)/2, b-a
    box(wall_color, (mid, -17, -4.47), (width-1.8, 31, 15.65))
    box(_ink, (mid, -1.01, -4.16), (width-.26, 1.52, 16.78))
    box(tile_color, (mid, -.23, -4.32), (width, .46, 17.35))
    # Long edges turn to honey in the dusk. Clay ridge caps along the
    # street side echo the amber running line in the playable course.
    box('#fb9e57', (mid, -.22, 4.35), (width, .44, .31))
    box('#ffd98a', (mid, -.046, 4.51), (width, .092, .08), g=.32)
    box('#9e4556', (mid, -.99, 4.19), (width-.2, .31, .69))
    rod('#472b45', (a+.12, -1.42, 4.31), (b-.12, -1.42, 4.31), .31)
    rod('#b16359', (a+.11, -1.28, 4.58), (b-.11, -1.28, 4.58), .108)
    # Raised rear ridge. Narrow grooves catch sunlight across the roof.
    box(_plum, (mid, .32, -12.32), (width, 1, .78))
    rod(tile_color, (a, .86, -12.33), (b, .86, -12.33), .43)
    for z in (-8.6, -4.6, -.6):
        box('#964860', (mid, .007, z), (width-.08, .014, .19))
    n = ceil(width/7.6)
    stride = width/n
    glass = ('#ffba64', '#67729c', '#ffd380', '#f99d5b', '#70648e', '#fab86b', '#8c698c')
    for i in range(n):
        x = a+(i+.5)*stride
        # Allocate only bays that could enter the overscanned frustum.
        if x < -65 or x > 62:
            continue
        _window(x, glass[(i*5+int(width))%len(glass)], stride-2)
        box(_ink, (x-stride*.5, -5.1, 3.54), (.36, 7.6, .58))
        for side in (-1,1):
            u = x+side*stride*.25
            box('#883752', (u, -.65, 4.29), (.42,.52,.68))
            ball('#f4a952', (u, -.62, 4.68), (.15, .15, .066), g=.08)
            box('#9c505c', (u, .009, -4.42), (.13, .018, 16.57))
            box('#ef9663', (u+.15, .011, -4.42), (.15, .022, 16.57))
        if i%3 == 1:
            # Cast iron rainwater pipe, elbows and brass clamp.
            bead(_steel, [(x-stride*.5, -1.35, 4.48), (x-stride*.5, -2.04, 4.48),
                          (x-stride*.5, -2.66, 3.98), (x-stride*.5, -12.9, 3.98)], .213)
            rod(_brass, (x-stride*.5, -3.42, 3.98), (x-stride*.5, -3.81, 3.98), .272)
    # Tile end grain and moulded copper flashing along the alley edge.
    for end, side in ((a, 1), (b, -1)):
        if abs(end)>60:
            continue
        box(_gold, (end+side*.26, -.34, -4.17), (.52, .68, 17.26))
        for z in (-11,-7,-3,1):
            box('#aa4751', (end+side*.52,-1.09,z), (.88,.83,.55))
            box('#f9914b', (end+side*.12,-1.14,z), (.2,.37,.47))
        for z in (-9,-3,1.3):
            box(_ink, (end+side*.85,-4.88,z), (.34,5.5,2.81))
            box('#ffb866', (end+side*.65,-4.88,z), (.08,5,2.3), g=.22)


def _electric_line(offset):
    """Concrete utility poles, porcelain insulators and sagging wires."""
    metal = '#58406a'
    # Keep the cables below Miso's face, even at the low camera angle.
    points = [(-141, 11), (-51, 13), (34, 11.8), (119, 12), (215, 13), (305, 11)]
    z = -47
    for x,h in points:
        x -= offset
        if abs(x)>92:
            continue
        rod(metal, (x,-16,z), (x,h,z), .87, .51)
        rod('#946186', (x,h-1,z), (x,h+.45,z), .61)
        for y in (h-1.2,h-3.9):
            box(metal, (x,y,z), (6.3,.39,.65))
            for side in (-1,1):
                a = x+side*2.46
                rod(metal, (a,y,z), (a,y+1,z), .13)
                rod('#d88e90', (a,y+.61,z), (a,y+1,z), .31)
                rod(metal, (x,y-1.53,z), (a,y,z), .14)
        for side in (-1,1):
            a = x+1.5*side
            rod('#94607e', (a,h-8.55,z), (a,h-5.49,z), .88)
            rod(metal, (a,h-5.85,z), (a,h-5.31,z), .98)
            box(metal, (a,h-8.46,z), (3.06,.56,1.07))
        ball('#ff9761', (x,h+.54,z), .31, g=.46)
    for (a,h),(b,k) in zip(points,points[1:]):
        if b-offset < -94 or a-offset > 92:
            continue
        for side,drop,sag in [(-2.46,.13,5.5),(2.46,.13,6.76),(2.46,2.82,6.5)]:
            cable = [(a+side+(b-a)*u-offset, h+(k-h)*u-drop-4*sag*u*(1-u), z)
                     for u in (j/12 for j in range(13))]
            bead('#65466f', cable, .102)


def _railway(offset):
    """The illuminated commuter line glimpsed on the title screen."""
    with rig((0, -4.75, -67)):
        box(_plum, (0, -.86, 0), (210, 1.7, 8.5))
        box('#e98483', (0, -.2, 4.32), (210, .44, .38))
        box('#362849', (0, -1.57, 4.32), (210, .57, .69))
        for i in range(-3, 11):
            x = 31*i-offset
            if abs(x)>100:
                continue
            box(_plum, (x, -10, 0), (2.5, 20, 6.9))
            for s in (-1,1):
                rod(_plum, (x, -5.8, 2.7), (x+5*s, -1.53, 2.7), .63)
            box('#da7985', (x,-4,3.55), (1.82,.6,.1))


def _commuter(t):
    # The train runs opposite to Miso. The front arrives on the beat as the
    # first eave disappears, giving the jump a second, slower depth cue.
    with rig((91-84*t, -4.75, -67)):
        for i in range(7):
            x=25*i
            if abs(91-84*t+x)>118:
                continue
            box('#db8e94', (x, 3.14, 0), (24.4,5.28,5.69))
            box('#6a4164', (x, 1.2, 0), (25.1,1.44,5))
            rod('#f4aa99', (x-12.2,5.56,0), (x+12.2,5.56,0), 2.79, 2.79)
            box('#663962', (x,4.56,2.92), (24.32,3.17,.22))
            box('#d73e5a', (x,2.12,2.92), (24.4,.9,.36))
            box('#ffdfa2', (x,2.68,2.98), (24.4,.28,.34), g=.21)
            for j in range(7):
                u=x-10.19+j*3.36
                box('#ffdc87' if (i+j)%3 else '#fcab69', (u,4.52,3.1), (2.51,1.92,.17), g=.27)
                if j in (1,5):
                    box('#794464', (u,3.73,3.24), (.16,4.32,.14))
            for s in (-1,1):
                box('#a66580', (x+s*6,8.3,0), (6,.78,3.44))
            if i==0:
                box('#804066', (x-12.32,4.8,0), (.34,3.59,5.93))
                box('#ffda7d', (x-12.61,4.65,0), (.31,2.25,5.13), g=.46)
                for s in (-1,1):
                    ball('#ffea97', (x-12.5,2.27,2.2*s), .48, g=.82)


def _distant_houses(offset):
    """TV aerials and narrow apartment towers behind the train."""
    rng = Random(30)
    for i in range(-5,17):
        x = 22*i+5-offset
        h = rng.uniform(.23,8.35)
        w = rng.uniform(15.5,21.5)
        tint = rng.choice(['#8d557e','#784b77','#a35d82'])
        lights = [rng.random() for _ in range(21)]
        if abs(x)>115: continue
        box(tint, (x,h-13,-83), (w,26,12))
        box('#e68d82', (x,h,-83), (w+.58,.66,12.4))
        box('#854e7a', (x-3,h+1.38,-82), (5,2.73,6.5))
        for j in range(3):
            y=h-2.58-4.15*j
            box('#623f69', (x,y,-76.87), (w-.72,2.77,.33))
            for k in range(7):
                if lights[j*7+k]>.43:
                    box('#f3a077', (x+(k-3)*w/7.5,y,-76.62), (w/11,1.95,.34), g=.064)
        if i%3==1:
            rod(_plum, (x+2,h,-81), (x+2,h+5.64,-81), .18)
            for y in (h+4.49,h+5.29):
                box(_plum, (x+2,y,-81), (4.9,.19,.26))


def roofs(t):
    """World travels left; the actor stays at x=0, z=0. Time is continuous."""
    offset = t * _speed
    _building(-76-offset, _near-offset, '#cd6758', '#513354')
    _building(_far-offset, 268-offset, '#dc7054', '#343657')
    _electric_line(offset)
    _railway(offset)
    _commuter(t)
    _distant_houses(offset)
