"""MAUS' flying helpers: red cyclops lens, twin propellers and brass claws."""
from math import sin, cos, pi
from shapes import *

INK, SHADE, STEEL, SILVER = '#1b163c', '#39405a', '#697997', '#bccce1'
RUBY, RED, ROSE = '#961e4f', '#ff3948', '#ff8794'
GOLD, LEMON, WHITE = '#f59815', '#ffdc39', '#fffcdf'


def engine(s, t):
    # Outrigger, engine nacelle and glowing jet. Blades spin in opposite
    # directions so the silhouette changes even at perfectly mirrored angles.
    rod(SHADE, (4.1*s,0,0), (7.59*s,.37,0), 1.24, .85)
    rod(STEEL, (4.81*s,.91,0), (7.43*s,.82,0), .47)
    with rig((7.59*s,0,0)):
        ball(SHADE, (0,0,0), (1.93,2.26,1.96))
        ball(STEEL, (0,.66,0), (1.85,1.91,1.89))
        ball(SILVER, (0,.89,0), (1.66,1.79,1.76))
        for j in (-1,0,1):
            with rig((j*.52,1.38,1.62-.09*j*j), rot=(-.17,0,.18*s)):
                ball(SHADE, (0,0,0), (.13,.45,.13))
        ball(INK, (0,-.09,1.49), (1.32,.92,.77))
        ball(RUBY, (0,-.09,1.78), (1.19,.67,.62))
        ball(RED, (0,-.04,2.02), (.99,.51,.46), .56)
        ball(WHITE, (-.38,.12,2.43), (.26,.1,.1), .92)
        rod(INK, (0,-1.27,0), (0,-2.3,0), 1.64, 1.27)
        rod(GOLD, (0,-1.91,0), (0,-2.17,0), 1.46, 1.39)
        flare = .31*sin(t*22+s)
        ball(GOLD, (0,-2.35,0), (1,1.12+flare,1), .69)
        ball(WHITE, (0,-2.44,.43), (.66,.86+flare,.68), .94)
        exhaust = (t*4.2+s*.4)%1
        ball(LEMON, (.21*sin(t*16),-3.42-exhaust,.06), .22*(1-exhaust)+.025, .89)
        rod(STEEL, (0,2.16,0), (0,3.3,0), .54, .32)
        ball(INK, (0,3.19,0), (.8,.53,.8))
        ball(GOLD, (0,3.42,0), (.57,.39,.57))
        with rig((0,3.14,0), rot=(.15,0,.04*s)):
            for j in range(3):
                with rig(rot=(0,s*15.4*t+2*pi*j/3+.48*s,0)):
                    ball(SHADE, (1.81,0,0), (1.64,.17,.62))
                    ball(SILVER, (1.88,.08,-.12), (1.33,.13,.48))
                    ball(LEMON, (3,.02,0), (.52,.17,.39), .24)


def claw(s, lock):
    # Bowl radius 4.5 at y=-7. The moving elbow keeps the fingers clear of
    # the rim until the soft pads have passed below the lip of the bowl.
    base = (s*2.35,-2.51,0)
    elbow = (s*(6.72-1.52*lock),-4.42-.69*lock,0)
    wrist = (s*(7.31-2.29*lock),-6.41-.75*lock,0)
    tip = (s*(6.81-2.48*lock),-6.62-.85*lock,0)
    rod(SHADE, base, elbow, .76, .6)
    rod(GOLD, base, tuple((a+b)/2 for a,b in zip(base,elbow)), .79, .71)
    rod(SILVER, (base[0],-2.41,.61), (elbow[0],elbow[1]+.11,.55), .19)
    ball(INK, elbow, .82)
    ball(STEEL, (elbow[0],elbow[1],.35), .71)
    ball(LEMON if lock>.82 else RED, (elbow[0],elbow[1],.97), .29, .6)
    rod(STEEL, elbow, wrist, .53, .46)
    bead(GOLD, [wrist, tip], [.63,.44])
    ball(INK, (tip[0],tip[1]+.17,0), (.29,.37,.53))
    ball(LEMON, (wrist[0],wrist[1],.49), .24, .26)


def drone(t, grab=0):
    """Local centre at the rotor body. grab=0: ready, grab=1: holding."""
    lock = min(1,max(0,grab))
    for s in (-1,1):
        claw(s, lock)
        engine(s, t)
    # A painted metal shell wraps around a polished, nearly black visor.
    ball(SHADE, (0,0,0), (5.54,3.68,3.35))
    ball(STEEL, (0,.35,0), (5.4,3.46,3.33))
    ball(SILVER, (0,1.08,0), (4.82,2.81,3.26))
    ball(STEEL, (0,3.51,-.23), (1.53,.66,1.71))
    ball(INK, (0,3.36,1.34), (1.23,.41,.38))
    for j in range(-2,3):
        ball(LEMON if (j+int(t*8))%5==0 else RED, (.39*j,3.39,1.67-j*j*.016), .14, .62)
    ball(INK, (0,-.19,2), (4.95,2.92,2))
    ball('#394678', (0,.03,2.46), (4.71,2.56,1.66))
    ball(INK, (0,-.11,2.56), (4.5,2.45,1.67))
    for s in (-1,1):
        ball(SILVER, (s*4.82,-1.15,1.36), .29)
        ball(ROSE, (s*3.47,-.89,3.54), (.62,.21,.21), .56)
        ball(WHITE, (s*3.4,-.83,3.72), (.23,.06,.09), .67)
        bead(LEMON, [(3.7*s,1.03,3.34), (2.41*s,.88,3.98), (1.87*s,.57,4.22)],
             [.08,.17,.12], .48)
    # The giant cherry-coloured iris tracks the prize, blinks and tilts up
    # once the grab has succeeded. Lens glints move with the eye.
    blink = max(0,cos(t*2.31+1.28))**132
    ball(RUBY, (0,0,3.62), (2.36,2.28,1.04))
    with rig((0,0,4.12), s=(1,1-.93*blink,1)):
        ball(RED, (0,0,0), (2,1.93,.74), .37)
        x, y = .38*sin(3.12*t)*(1-.62*lock), -.31+.53*lock+.12*sin(4.5*t)
        with rig((x,y,.41)):
            ball(RUBY, (0,0,0), (1.47,1.46,.62))
            ball('#4a133e', (0,.2,.23), (1.22,1.16,.51))
            ball('#ff6b43', (0,-.94,.38), (.69,.36,.24), .59)
            ball(LEMON, (.21,-.97,.59), (.34,.16,.09), .79)
            ball(WHITE, (-.51,.66,.61), (.53,.52,.19), .99)
            ball(WHITE, (.52,.24,.72), .22, .92)
    if blink>.44:
        bead(INK, [(-1.87,.13,4.66), (0,-.12,5.22), (1.87,.13,4.66)], [.14,.27,.14])
