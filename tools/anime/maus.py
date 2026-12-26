"""MAUS, the festival thief. Local +Z faces the camera, Y points up."""
from math import sin, cos, pi, sqrt
from shapes import *

# Hind's palette: lavender fur, a cherry nose and gold-brass flight controls.
INK, NAVY, STEEL, SILVER = '#231932', '#263651', '#556885', '#a3ccd9'
MINT, ICE, GOLD, GILT = '#7affe1', '#e4fffe', '#ffcf53', '#bd6939'
FUR, SHADE, LIGHT = '#b7a6d7', '#8676ae', '#eee2ff'
CREAM, PEARL, PINK = '#ffeacc', '#fffbe8', '#ffd0bf'
ROSE, BERRY, RED = '#fc8994', '#a43761', '#f54247'
OLIVE, PINE, LIME = '#72904e', '#35534d', '#bada82'


def ease(t, at, length):
    a = min(1, max(0, (t-at)/length))
    return a*a*(3-2*a)


def ear(s, t, jump):
    # A darker bowl under a rolled outer edge, lit on the lower half.
    twitch = .17*sin(9*t+s) + .32*jump
    with rig((s*9.1, 6.2+twitch, -2.4), rot=(-.11, s*.23, s*(.16+.12*twitch))):
        ball(SHADE, (0, 0, -.29), (5.76, 5.9, 2.2))
        ball(FUR, (0, .08, .15), (5.65, 5.82, 2.22))
        ball('#ae4269', (0, -.08, 1.53), (4.55, 4.6, 1.44))
        ball(ROSE, (0, -.56, 1.94), (4.35, 4.05, 1.46))
        ball('#ffb5a3', (.2*s, -1.74, 2.69), (3.68, 2.67, .84))
        bead('#ed6777', [(-1.65*s, -2.47, 3.21), (.42*s, -1.79, 3.41),
                         (1.6*s, -.63, 3.32), (.22*s, -.53, 3.28)], [.8, .7, .59, .16])
        bead(PINK, [(-2.2, 1.87, 2.89), (-1.1, 2.33, 2.96), (.47, 2.6, 2.91)], [.08,.37,.2])
        bead(LIGHT, [(-4.51, 2.61, 1), (-3.6, 3.98, .91), (-2.22, 4.93, .93),
                     (-.65, 5.31, .98), (1.1, 5.28, .9)], [.1, .31, .38, .32, .06])
        ball(PEARL, (-4.8, 1.98, 1.1), .21, .2)


def headset(s):
    # The shell curves around the ear. The luminous stripe and three brass
    # contacts remain visible even when the camera looks straight at the pilot.
    with rig((s*9.45, -.16, .95), rot=(.04, s*.65, .03*s)):
        ball(INK, (0, 0, 0), (2.8, 3.99, 2.27))
        ball(STEEL, (.27*s, .15, .64), (2.52, 3.82, 2.24))
        ball(NAVY, (.41*s, .13, 1.02), (2.36, 3.64, 2.24))
        ball('#406584', (.52*s, .14, 1.72), (2.03, 3.24, 1.81))
        ball(INK, (.52*s, .14, 2.14), (1.82, 2.94, 1.55))
        bead(MINT, [(-.27*s, -1.6, 3.25), (-.57*s, -.16, 3.39),
                    (-.4*s, 1.33, 3.27), (.07*s, 2.02, 3.2)], [.23, .32, .32, .13], .67)
        for j in range(-1, 2):
            ball(GOLD, (.88*s, .07+j*.8, 3.62-.1*j*j), .17, .2)
        ball(SILVER, (-.38*s, 2.91, 1.8), (.62, .32, .66))
    if s == 1:
        bead(INK, [(10.95, -1.26, 3.9), (11.33, -3.52, 5.05),
                   (10.23, -5.25, 6.16), (8.1, -5.59, 7.2), (6.86, -5.41, 7.86)], .24)
        ball(STEEL, (10.95, -1.26, 3.9), .59)
        ball(INK, (6.5, -5.34, 7.91), (1.48, .85, .89))
        ball(STEEL, (6.21, -5, 8.56), (.79, .18, .22))
        ball(MINT, (7.17, -5.44, 8.65), .18, .77)


def sparkle(x, y, z, r):
    # Curved four-point glints, built as two tapered diamonds.
    for dx, dy in ((.77, 0), (0, 1.11)):
        face(GOLD, [(x-a*dx*r-b*dy*r, y+a*dy*r-b*dx*r, z)
                    for a,b in ((1,0), (0,.32), (-1,0), (0,-.32))], .77)
    ball(PEARL, (x,y,z+.04), (.25*r,.25*r,.05), .95)


def eye(s, t, reach, joy, blink, jump):
    # The iris tracks the switch independently of the head. The outer rim
    # stays fixed while the lids close, then curls upward into a laugh.
    with rig((s*4.07, .94, 6.47), rot=(-.047, s*.23, s*.05)):
        shut = max(joy, blink)
        if shut < .73:
            with rig((0, -.13*shut, 0), s=(1, 1-shut, 1)):
                ball(INK, (0, .14, 0), (2.27, 2.65, .85))
                ball(PEARL, (0, -.04, .22), (2.15, 2.43, .78))
                px, py = -.14*s + .37*reach, .14-.42*reach
                with rig((px, py, .79)):
                    ball(INK, (0, 0, -.02), (1.88, 2.34, .61))
                    ball('#825096', (0, -.34, .22), (1.67, 1.92, .46))
                    ball('#f596ad', (0, -1.06, .39), (1.28, .92, .37))
                    ball(INK, (0, .41, .44), (1.39, 1.78, .47))
                    ball('#ffaa72', (.19, -1.62, .65), (.57, .18, .15), .53)
                    shine = ease(t, 1.65, .19)
                    if shine:
                        sparkle(-.03, .12, .99, shine*(1.37+.13*sin(8*t)))
                    ball('#ffffff', (-.75, 1.06, .84), (.59-.23*shine, .65-.23*shine, .15), .87)
                    ball(ICE, (.84, .45-.67*shine, .87), .24, .75)
                    ball(LIGHT, (.87, -1.14, .71), .19, .73)
                bead(INK, [(-1.94*s, 1.21, .29), (-1.14*s, 2.26, .32),
                           (.12*s, 2.61, .28), (1.5*s, 2, .3), (2.49*s, 1.68, .29)],
                     [.12, .24, .26, .37, .04])
        else:
            arch = joy*.88
            bead(INK, [(-1.93, .17-arch, .49), (-1, .21+.35*arch, .59),
                       (0, .12+.85*arch, .68), (1, .21+.35*arch, .59),
                       (1.93, .17-arch, .49)], [.19, .38, .45, .41, .19])
    h = jump*.28 + .8*joy - .38*reach
    bead(INK, [(1.76*s, 4.09+h, 6.38), (3.15*s, 4.58+h, 5.83),
               (4.93*s, 5.42+.37*h, 4.32), (6.24*s, 5.07+.18*h, 3.02)],
         [.36, .47, .38, .04])


def muzzle(t, joy, jump):
    # Soft whisker pads straddle the grin. Lower jaw follows the laugh beats.
    gape = .32+.19*sin(t*9)**2+joy*(.66+1.16*jump)
    ball(CREAM, (0, -3.87-.24*gape, 3.7), (7.94, 3.24+.14*gape, 3.44))
    ball(PEARL, (0, -2.77, 5.25), (3.94, 2.17, 2.68))
    for s in (-1, 1):
        ball(CREAM, (s*4.63, -3.31, 4.25), (4.1, 2.66, 2.5))
        ball(PEARL, (s*2.97, -2.94, 5.21), (3.2, 1.91, 2.47))
        with rig((s*6.69, -2.22, 6.41), rot=(-.04, s*.28, s*.1)):
            ball(ROSE, (0, 0, 0), (1.54, .73, .25))
            for j in (-1, 0, 1):
                rod(PINK, (j*.57-.08, -.24, .25), (j*.57+.11, .25, .25), .08)
        for u, v in ((4.48, -3.27), (5.1, -3.61), (4.36, -3.96)):
            ball('#b97570', (u*s, v, 7.25-(u-4.48)*.55-(v+3.27)**2*.42), .13)
        for j in (-1, 1):
            bead(INK, [(s*5.32, -3.72+j*.39, 7.05), (s*7.39, -3.53+j*.73, 6.8),
                       (s*9.7, -3.53+j*1.17, 6.42), (s*11.82, -3.79+j*1.49, 5.89)],
                 [.066, .112, .09, .021])
    ball(INK, (0, -4.21-.48*gape, 7.36), (2.67, .94+.52*gape, .61))
    if gape>.61:
        ball(ROSE, (.2, -4.6-.93*gape, 7.75), (1.49, .48, .25))
        ball(PINK, (-.24, -4.45-.93*gape, 7.95), (.5, .13, .08))
    for s in (-1, 1):
        bead(INK, [(0, -3.65, 7.97), (1.76*s, -3.94, 7.85), (3.03*s, -3.76, 7.65),
                   (3.87*s, -3.18, 7.54)], [.18, .23, .18, .12])
        with rig((.68*s, -4.29, 8.02), rot=(.08, s*.14, s*.07)):
            # Bevel both incisors; leave a sliver of dark mouth between.
            bead('#fffefa', [(0,.25,0), (0,-.37,0)], [.69,.59], .23)
    ball(BERRY, (0, -2.06, 8.14), (1.81, 1.26, 1.06))
    ball('#ff7b8a', (0, -1.79, 8.27), (1.71, 1.03, 1.06))
    ball('#ffeff0', (-.49,-1.31,9.18), (.56,.25,.13), .54)
    ball(PINK, (.85,-1.62,9.15), .17, .31)


def pilot(t, reach, joy, jump, blink):
    for s in (-1, 1):
        ear(s, t, jump)
    ball(FUR, (0,.14,0), (9.53, 7.99, 7.41))
    ball(FUR, (0,-1.98,.13), (10.08, 5.48, 6.8))
    # Wind-combed tufts. A second, finer tapered stroke adds the shine.
    bead(FUR, [(-2.87,6.27,1.76), (-1.76,7.49,2), (-2,8.82,1.39),
               (-3.2,9.66,.65)], [2,1.66,.9,.09])
    bead(FUR, [(-1.3,6.4,1.19), (.8,7.49,2.14), (2.81,8.48,2),
               (4.6,8.74,1.69)], [1.88,1.43,.94,.08])
    bead(LIGHT, [(-6,5.82,3.02), (-4.59,6.63,3.78), (-2.44,7.48,3.63),
                 (-2.36,8.54,2.54), (-3.14,9.48,1.02)], [.08,.33,.43,.24,.04])
    bead(LIGHT, [(.76,8.21,3.31), (1.89,8.56,2.98), (3.4,8.71,2.61)], [.11,.26,.04])
    ball(LIGHT, (-6.72,5.1,3), (.37,.31,.41))
    for s in (-1,1):
        headset(s)
        eye(s, t, reach, joy, blink, jump)
    muzzle(t, joy, jump)


def controls(t, reach, impact):
    # Flight jacket, piped cuffs and a little round brass zip pull.
    ball(RED, (0,-10.76,.37), (7.77,6.16,5.31))
    bead(GOLD, [(0,-7.13,4.87), (0,-8.96,5.55), (0,-12.3,5.45)], .19)
    ball(GILT, (0,-8.24,5.48), .73)
    ball(GOLD, (0,-8.16,5.76), .63, .22)
    ball(PEARL, (-.14,-7.98,6.35), .16, .38)
    for s in (-1,1):
        bead('#bf294f', [(5.74*s,-6.29,2.82), (3.83*s,-7.26,4.1), (.7*s,-7.87,4.83)],
             [1.39,1.19,.73])
        bead(NAVY, [(6.26*s,-7.02,3.73), (4.66*s,-9.56,4.9), (3.4*s,-12.21,5.25)], .74)
        rod(SILVER, (5.53*s,-8.54,4.48), (5.1*s,-9.19,4.77), .88)

    # The stick rocks in its socket. A thumb hooks around the trigger;
    # the free hand rises in anticipation and slaps the big launch button.
    x = -12.74+.47*sin(4*t)
    rod(NAVY, (-12.51,-11.36,8.29), (x,-4.31,8.18), 1.2, 1.32)
    ball(STEEL, (x,-4.18,8.18), (1.58,1.55,1.62))
    ball(RED, (x,-3.19,8.25), (.96,.84,.98), .27)
    ball(PINK, (x-.3,-2.62,8.84), .23, .35)
    ball(INK, (x,-4.09,9.53), (.91,.64,.44))
    ball(MINT, (x,-4.09,9.84), (.51,.28,.21), .65)

    bx, by = 13.56, -7.47
    rod(NAVY, (bx,-12,8), (bx,-8.9,8), 3.39, 2.92)
    rod(GOLD, (bx,-9.12,8), (bx,-8.14,8), 2.98, 2.7)
    rod(INK, (bx,-8.21,8), (bx,-7.97,8), 2.52)
    with rig((bx, by-.72*impact, 8)):
        button = MINT if t>=1.6 else '#ff273c'
        rod(button, (0,-1.2,0), (0,.02,0), 2.26, 2.19, .46)
        ball(button, (0,0,0), (2.19,.98,2.19), .53)
        ball(PEARL, (-.78,.61,1.46), (.58,.17,.22), .85)
    lift = ease(t,.56,.74)-ease(t,1.39,.21)
    for s in (-1,1):
        hx = x if s<0 else 9.07+(bx-9.07)*reach
        hy = (-6.86+.25*sin(t*4) if s<0 else
              -7.44+2.52*reach+2.74*lift-.97*impact)
        hz = 8.28 if s<0 else 8
        elbow = (.88*hx,-8.75+.47*lift*(s>0),2.83)
        bead(RED, [(6.21*s,-8.25,.15), elbow, (hx,hy,6.85)], [2.61,2.69,1.97])
        rod(GOLD, (hx,hy,5.68), (hx,hy,6.86), 2.12, 2.17)
        ball(PINK, (hx,hy,hz), (2.32,1.65,1.67))
        for j in (-1,0,1):
            with rig((hx+j*1.25,hy+.1-.18*j*j,hz+1.19-.21*j*j), rot=(0,.22*j,.075*j)):
                ball(PINK, (0,0,0), (.84,1.41,.89))
                ball(PEARL, (-.14,.83,.61), (.33,.24,.19), .18)
        ball(ROSE, (hx-1.84*s,hy+.27,hz+.84), (1,1.11,1.24))
        ball(PINK, (hx-1.91*s,hy+.61,hz+1.03), (.95,.93,1.1))


def cabin(t):
    # Mahogany seat behind the two shoulders; the sky stays visible through
    # the canopy. Light glides along the polished ribs as the camera turns.
    ball('#54344b', (0,-4.38,-8.29), (11.83,13.34,3.97))
    ball('#914957', (0,-3.68,-7.25), (10.75,11.82,3.62))
    def rim(a,z=0):
        return (20.76*cos(a),-3.77+18.65*sin(a),2-8.1*sin(a)+z)
    angles = [pi*i/14 for i in range(-1,16)]
    bead(PINE, [rim(a) for a in angles], 2.16)
    bead(OLIVE, [rim(a,1.19) for a in angles], 1.8)
    for i in range(1,14,2):
        a = pi*i/14
        ball(NAVY, rim(a,3), .53)
        ball(SILVER, rim(a,3.3), .37)
    for s in (-1,1):
        with rig(s=(s,1,1)):
            bead(LIME, [rim(a+.013,2.92) for a in (.24,.48,.71,.92,1.11)],
                 [.08,.18,.26,.26,.06], .19)
            bead('#2c7e93', [(18.33,-7.86,.54), (18.15,-1.91,-.44),
                             (16.86,3.46,-2.92), (13.82,7.81,-5.17)], [1.57,1.48,1.18,.38])
            bead('#78ded9', [(17.78,-4.01,1.01), (17.75,-1.67,1.06),
                             (16.56,3.19,-1.78), (15.22,5.26,-2.63)], [.08,.41,.31,.07], .39)
            ball(ICE, (17.54,-.74+sin(t*5+s),1.13), (.29,1.15,.38), .61)
            ball(PINE, (20.27,-13.98,3), (5.29,9.16,10.22))
            ball(OLIVE, (20.37,-14.21,6.48), (4.71,9.01,7.62))
            ball(LIME, (20.23,-6.92,9.81), (1.47,1.06,1.36))
            ball(NAVY, (20.12,-8.47,11.31), (1.55,1.74,1.13))
            ball(MINT, (20.12,-8.33,11.74), (.86,1.24,.92), .78)
            ball(ICE, (19.81,-8,12.58), .39, .91)
    # Rounded instrument cowl with an audio level display and signal lamps.
    ball(NAVY, (0,-15.1,7.68), (27.61,5.24,11.87))
    ball(STEEL, (0,-13.41,12.19), (22.9,3.4,5.31))
    ball(INK, (0,-11.78,12.61), (7.26,2.99,3.85))
    for i in range(-5,6):
        x = i*.91
        r = sqrt(1-(x/7.26)**2)
        def dial(a):
            return x, -11.78+3.06*r*sin(a), 12.61+3.92*r*cos(a)
        rod(MINT if abs(i)<4 else GOLD, dial(.61), dial(.96+.15*sin(t*8+i)), .25, g=.73)


def cockpit(t):
    """3.75 s, switch down at 1.60; laugh and recover on three beats."""
    reach = ease(t,.54,.74)-ease(t,1.83,.47)
    impact = ease(t,1.55,.05)-ease(t,1.6,.2)
    joy = ease(t,1.99,.13)-ease(t,3.25,.11)
    jump = joy*sin((t-2.02)*pi*3)**2
    blink = max(ease(t,b,.075)-ease(t,b+.15,.09) for b in (.28,1.47))
    cabin(t)
    controls(t, reach, impact)
    with rig((.57*reach+.23*sin(3*t), .16*sin(5*t)+.87*jump-.53*impact, .6*reach),
             rot=(.16*reach-.11*jump, .19*reach-.04*cos(t*3), -.046*reach+.037*sin(t*6))):
        pilot(t, reach, joy, jump, blink)
