"""Lantern festival. All dimensions are in the same stage space as the cast."""

from shapes import *
from math import atan2, cos, hypot, pi, sin, tau
from random import Random


# The wood, shrine and kiosk share the same warm lacquer and brass trim.
_ink = '#36233b'
_lacquer = '#8d253b'
_vermilion = '#df3925'
_coral = '#fb6732'
_gold = '#ffb543'
_silk = '#ffeab0'
_indigo = '#272e53'
_pine = '#1d5663'


def _bloom(pos, radius, color, spin=0, g=0):
    """The stall's five-leaf crest also grows on the real branches."""
    with rig(pos, rot=(0, 0, spin), s=radius):
        for j in range(5):
            a = tau * j / 5
            with rig((-.57*sin(a), .57*cos(a), .02*j), rot=(0, 0, a)):
                ball(color, (0, 0, 0), (.32, .46, .145), g=g)
        ball(_gold, (0, 0, .17), (.23, .23, .14), g=.3)


def _deck():
    # Staggered cypress boards beneath the characters. A fine glint along
    # the bevel and a few long, soft strokes suggest reflected evening sky.
    rng = Random(227)
    cedar = ['#a45344', '#a94f3b', '#b05a44', '#be6245', '#ad553e']
    box('#50283b', (0, -.65, 10), (112, .55, 60))
    for row in range(15):
        z = -18 + 4 * row
        splits = [-56, -18 + rng.uniform(-13, 3), 14 + rng.uniform(-8, 12), 56]
        for a, b in zip(splits, splits[1:]):
            x, w = (a+b)*.5, b-a
            box(rng.choice(cedar), (x, -.24, z), (w-.085, .48, 3.91))
            if abs(x) > 40 or z > 30:
                continue
            box('#e99565', (x, .009, z-1.86), (w-.3, .018, .13))
            for k in range(2):
                length = w * rng.uniform(.10, .31)
                cx = x + w * rng.uniform(-.26, .26)
                cz = z + (1 if k else -1) * rng.uniform(.45, 1.45)
                ball('#904039' if k else '#ce704d', (cx, .012, cz),
                     (length, .015, rng.uniform(.06, .18)))

    # Low pierced rail, leaving a wide view through to the city.
    box('#683043', (0, .029, -18.09), (101, .02, 1.3))
    for h, r, c in [(1, .52, _lacquer), (3.9, .45, _vermilion), (4.5, .32, _ink)]:
        box(c, (0, h, -19), (102, r*2, r*2.55))
    for i in range(-5, 6):
        x = i * 9.6
        box(_vermilion, (x, 2.55, -19), (1, 5.1, 1))
        box(_ink, (x, 5, -19), (1.25, .42, 1.25))
        rod(_gold, (x, 5.12, -19), (x, 5.68, -19), .48, .28)
        ball(_gold, (x, 5.61, -19), .34)
        for u in (2.4, 4.8, 7.2):
            box(_lacquer, (x + u, 2.5, -19), (.32, 2.35, .4))


def _cloth():
    # Silk furoshiki. Flat enough for the bowl and paws to sit on the deck;
    # the long side borders catch more light than the woven centre.
    with rig((0, .04, 5), rot=(0, -.075, 0)):
        box(_indigo, (0, 0, 0), (18.3, .08, 11.2))
        box('#b73149', (0, .047, 0), (16.9, .035, 10.45))
        for side in (-1, 1):
            box(_gold, (side*8.1, .07, 0), (.26, .02, 10.35))
            box(_silk, (0, .07, side*4.96), (16.45, .02, .22))
            for i in range(10):
                z = -4.9 + 1.07*i
                rod(_gold if i%2 else _silk, (side*9.05, .04, z),
                    (side*9.75, .045, z+.13), .1, .17)
            for j in (-1, 1):
                with rig((side*6.5, .082, j*3.3), rot=(-pi/2, 0, 0)):
                    _bloom((0, 0, 0), 1.1, '#ffb886', .6*j)


def _torii(t):
    with rig((-29.2, 0, -15.4), rot=(0, .12, 0)):
        # The pillars lean in towards their saddles. Black metal sleeves
        # protect the lower ends of the timbers from the weather.
        for s in (-1, 1):
            x = 9.3*s
            ball('#813841', (x+.59, .03, .31), (3.08, .034, 2.65))
            ball('#4d2534', (x+.28, .045, .15), (2.55, .042, 2.34))
            rod('#553549', (x, 0, 0), (x, .82, 0), 2.28, 2.03)
            rod(_ink, (x, .82, 0), (x, 4.1, 0), 1.74, 1.52)
            rod(_gold, (x, 3.69, 0), (x, 4.02, 0), 1.6)
            rod(_vermilion, (x, 4, 0), (s*8.3, 27, 0), 1.45, 1.25)
            rod(_lacquer, (s*8.32, 25.2, 0), (s*8.3, 26.3, 0), 1.44, 1.94)
            box(_coral, (s*8.3, 26.28, 0), (4.15, .73, 3.55))
            box(_gold, (s*8.3, 26.66, 0), (4.3, .18, 3.68))
        box(_vermilion, (0, 22.8, 0), (25, 1.74, 1.78))
        box(_coral, (0, 23.71, 0), (25.25, .23, 1.91))
        for s in (-1, 1):
            box(_ink, (s*12.38, 22.8, 0), (.35, 1.74, 1.85))
            ball(_gold, (s*8.52, 22.82, 1.25), (.47, .47, .2))

        # Five tangent spans give the lintel its upturned horn silhouette.
        profile = [(-15.5, 29), (-12, 27.93), (-8, 27.46), (8, 27.46), (12, 27.93), (15.5, 29)]
        for (a, h), (b, k) in zip(profile, profile[1:]):
            with rig(((a+b)*.5, (h+k)*.5, 0), rot=(0, 0, atan2(k-h, b-a))):
                w = hypot(b-a, k-h)
                box(_vermilion, (0, 0, 0), (w+.25, 1.45, 3.38))
                box(_gold, (0, .72, 0), (w+.24, .16, 3.55))
                box(_ink, (0, 1.18, 0), (w+.37, .8, 4.1))
        box(_gold, (0, 25.15, 1.02), (3.96, 4.46, .85))
        box(_indigo, (0, 25.15, 1.48), (3.38, 3.97, .22))
        _bloom((0, 25.17, 1.65), 1.38, _silk, .04)

        # A straw shimenawa with folded paper streamers, stirred by the wind.
        curve = lambda x: 19.4 + 1.62 * (x / 8.7)**2
        bead('#efa456', [(x, curve(x), 1.51) for x in range(-9, 10, 2)], .255)
        for x in (-6.3, -3.15, 0, 3.15, 6.3):
            with rig((x, curve(x), 1.56), rot=(0, 0, .08 + .13*sin(t*3+x))):
                for i in range(4):
                    with rig((.39, -.4-.73*i, .04*i), rot=(0, 0, -.79 if i%2 else .79)):
                        box('#fff1c1' if i%2 else '#fff8df', (0, 0, 0), (.53, 1.28, .09), g=.18)


def _lantern(anchor, size, t, phase, warm=False):
    """Pleated paper chōchin. Pivot around the hook rather than the body."""
    swing = .092*sin(2.42*t + phase) + .023*cos(4.1*t + .3*phase)
    emission = .80 + .06*sin(3*t + phase)
    with rig(anchor, rot=(.042*cos(t*2 + phase), 0, swing), s=size):
        rod(_ink, (0, 0, 0), (0, -.66, 0), .058)
        rod(_ink, (0, -.61, 0), (0, -.96, 0), .59)
        rod(_ink, (0, -3.67, 0), (0, -4.02, 0), .59)
        hues = ('#ffb747', '#ffda79', '#fff0a4') if warm else ('#f33627', '#ff5430', '#ff8338')
        with rig((0, -2.31, 0)):
            radii = [.56, .95, 1.11, 1.17, 1.11, .95, .56]
            for i, (a, b) in enumerate(zip(radii, radii[1:])):
                y = (i-3)*.49
                rod(hues[min(i, 5-i)], (0, y, 0), (0, y+.49, 0), a, b, g=emission)
                if i in (1, 5):
                    rod('#ffc85a' if not warm else '#fc7839', (0, y-.05, 0), (0, y+.05, 0), 1, g=.56)
        rod(_gold, (0, -4, 0), (0, -4.38, 0), .084, .13, g=.4)
        rod('#ff4532', (0, -4.36, 0), (0, -4.95, 0), .11, .22)


def _garland(t):
    # Lift the cable in the corners to lead the eye back to the skyline.
    def path(x):
        return (x, 31.14 + .005*(x-4)**2, -10 + .035*x)
    bead(_ink, [path(x) for x in range(-25, 36, 4)], .115)
    for n in range(7):
        x = -10.25 + 6.45*n
        _lantern(path(x), 1.18 + .13*(n%2), t, n*.95, n in (1, 4))


def _yatai(t):
    """Bamboo kiosk: a lit shoji screen behind a hand-dyed split curtain."""
    with rig((31.28, 0, -15.4), rot=(0, -.13, 0), s=.943):
        # Cart and shelves. The larger wheel is on the right, where the
        # foreground players are less likely to obscure its spokes.
        ball('#763343', (.5, .032, 1.2), (13.25, .035, 5.3))
        ball('#57253c', (.18, .048, .7), (11, .05, 4.42))
        box('#78363b', (0, 4.6, 0), (19, 7.8, 6.5))
        for i in range(-8, 9):
            box('#aa5239' if i%2 else '#9d4536', (i*1.09, 4.6, 3.31), (1.03, 7.68, .23))
        box(_ink, (0, 1, 3.54), (19.8, .8, .7))
        box('#ffad54', (0, 8.7, .54), (22, .72, 8.8))
        box('#c75028', (0, 8.24, 3.81), (21.7, .42, 1.8))
        for side in (-1, 1):
            x = side*6.5
            ball('#502339', (x+.4, .063, 4), (3, .053, 1.26))
            rod(_ink, (x, 2.78, 3.67), (x, 2.78, 4.13), 2.78)
            rod('#773341', (x, 2.78, 4.14), (x, 2.78, 4.24), 2.24)
            for j in range(8):
                a = j*tau/8
                rod('#d97d42', (x, 2.78, 4.29), (x+2.13*sin(a), 2.78+2.13*cos(a), 4.29), .12)
            ball(_gold, (x, 2.78, 4.39), (.47, .47, .22))

        # Light shines through the paper; plaster-yellow seams between
        # wooden slats make the booth read at a distance without lettering.
        box('#ffbe55', (0, 14.4, -3.21), (18.5, 12.8, .26), g=.77)
        for j in range(-4, 5):
            box('#a34c28', (2.12*j, 14.4, -3), (.21, 12.8, .22))
        for y in (10.7, 13.1, 15.5, 17.9):
            box('#934032', (0, y, -2.95), (18.6, .21, .22))
        for side in (-1, 1):
            for dep in (-3, 3):
                x = side*9.3
                rod('#99442d', (x, 8.9, dep), (x, 20.6, dep), .39)
                for y in (9.9, 15.8, 18.2):
                    rod(_gold, (x, y, dep), (x, y+.31, dep), .43)

        # Underside, striped cotton roof and its rounded valance.
        box(_ink, (0, 20.4, 0), (22.5, .86, 9.6))
        for side in (-1, 1):
            with rig((0, 22.31, side*2.55), rot=(side*.56, 0, 0)):
                for j in range(-6, 7):
                    c = _vermilion if j%2 == 0 else '#ffcc77'
                    box(c, (j*1.86, 0, 0), (1.873, .47, 6.4))
                    if side == 1:
                        ball(c, (j*1.86, -.12, 3.2), (.933, .37, .91))
        rod('#692939', (-12.48, 24.15, 0), (12.48, 24.15, 0), .42)
        rod(_gold, (-11.67, 20.22, 4.44), (11.67, 20.22, 4.44), .18)
        for side in (-1, 1):
            ball(_gold, (side*12.38, 24.14, 0), .55)
            _lantern((side*10.24, 20.27, 4.42), 1.61, t, side*1.15)

        for i in range(-2, 3):
            sway = -.12 + .08*sin(2.1*t + .87*i)
            with rig((i*3.36, 20.1, 4.38), rot=(sway, 0, .022*cos(t+i))):
                c = _pine if i%2 else _indigo
                box(c, (0, -2.37, 0), (3.24, 4.73, .15))
                box(_gold, (0, -4.37, .09), (3.22, .15, .05))
                _bloom((0, -2.27, .105), 1.07, _silk, .3*i, .1)

        # Glazed pottery and bamboo utensils on the glowing sill.
        for i, scale in enumerate((.76, .56, 1, .68)):
            with rig((7-i*1.52, 9.06, 2.88), s=scale):
                c = _pine if i%2 else _silk
                ball(c, (0, 1.05, 0), (.82, 1.2, .82))
                rod(c, (0, 1.7, 0), (0, 2.93, 0), .47, .34)
                rod('#da5d33', (0, 2.69, 0), (0, 2.96, 0), .46)
        rod(_indigo, (-6, 9, 3.3), (-6, 11, 3.3), .73, 1)
        for i in range(-3, 4):
            rod(_gold if i%2 else _coral, (-6+i*.2, 10.84, 3.3), (-6+i*.49, 13.55+.5*cos(i*2), 3.3), .106)


def _cherry(t):
    # Dark strokes at frame left lead from the near corner into the torii.
    bead('#553046', [(-40, 0, 1), (-36.7, 6, -.5), (-38, 12, -1),
                     (-34, 18, -1), (-33, 23, -2), (-28, 29, -1)],
         [2.22, 1.93, 1.4, 1.18, .59, .21])
    bead('#633248', [(-37.2, 12, -1), (-32.6, 15.5, -.4), (-29, 16.8, .51),
                     (-25, 19.65, 0)], [1.2, .88, .44, .12])
    bead('#643443', [(-34.7, 17.2, -1), (-36, 22, -2), (-40, 26, -4)], [1, .6, .21])
    bead('#613246', [(-34.5, 27.7, 1.2), (-29, 28.3, -1), (-26, 31, -2),
                     (-20, 32, -3)], [.68, .61, .39, .15])
    # Three tones per cloud, broken up with individual cream-pink blossoms.
    rng = Random(37)
    clusters = [(-38, 24.4, 2, 3.5), (-34.5, 26.1, 1, 3), (-30, 28.8, .7, 2.9),
                (-25.4, 31.3, -.5, 3.14), (-21, 32.3, -1, 2.35),
                (-32, 16.1, -.3, 2.34), (-28.1, 18.4, 0, 2.15), (-25.5, 19.54, 0, 1.32)]
    for i, (x, y, z, size) in enumerate(clusters):
        with rig((x+.12*sin(t*2 + i*.55), y, z), rot=(0, 0, .12*cos(i) + .03*sin(t*2)), s=size):
            ball('#c73767', (0, -.22, 0), (1.35, .73, .86))
            for j in range(7):
                dx = (j-3)*.34
                dy = .26 - .39*dx*dx + .49*sin(j*2+i)
                hue = '#ffa1b2' if dy > .2 else '#f26490'
                ball(hue, (dx, dy, .44), (.57, .48 + rng.random()*.27, .5))
            for j in (-1, 0, 1):
                _bloom((j*.75+rng.uniform(-.16, .16), rng.uniform(-.5, .64), .97),
                       rng.uniform(.23, .4), '#ffe2d7' if j else '#ffb6bf', j+i, .1)


def _petals(t):
    # Keep the drifting blossoms behind the actors. A handful have already
    # settled on the deck and the asymmetry leaves the furoshiki legible.
    rng = Random(42)
    for j in range(47):
        x = rng.uniform(-33, 30)
        z = rng.uniform(-9, 19)
        if abs(x) < 10 and -1 < z < 11:
            continue
        with rig((x, .056, z), rot=(0, rng.random()*pi, 0)):
            ball('#ffb3bf' if j%2 else '#ffe0ca', (0, 0, 0), (.44, .052, .21), g=.12)
    for j in range(16):
        x = rng.uniform(-39, 27) + 2.8*t + sin(j+t*2)
        y = (rng.uniform(0, 33) - t*rng.uniform(2.2, 4.7)) % 33
        with rig((x, y, -8 - 1.95*sin(j)), rot=(t+j, 1.3*t-j, 2.4*t+j)):
            ball('#ffabba' if j%2 else '#fff0d8', (0, 0, 0), (.49, .245, .09), g=.34)


def matsuri(t):
    """A fixed festival layout with time-driven wind, light and petals."""
    _deck()
    _cloth()
    _torii(t)
    _yatai(t)
    _garland(t)
    with rig((-3.4, 0, .7)):
        _cherry(t)
    _petals(t)
