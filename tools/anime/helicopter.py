"""Friendly, unarmed tandem-cockpit Hind for the Miso Dash opening.

Local +X is the nose, Y is up.  Geometry is deterministic for a given time;
all movement is confined to the main and tail rotors.
"""
from math import sin, cos, pi
from shapes import ball, rod, bead, face, rig

INK = '#231932'
PINE, OLIVE, LIME = '#35534d', '#72904e', '#bada82'
DARK, MID = '#324b46', '#527347'
GOLD, GILT = '#ffcf53', '#bd873b'
STEEL, SILVER = '#556885', '#a3ccd9'
GLASS, TEAL, MINT, ICE = '#245b70', '#398d99', '#7affe1', '#e4fffe'
FUR, LILAC, ROSE = '#8676ae', '#b7a6d7', '#fc8994'


def _outline(points, color=GILT, radius=.13):
    bead(color, points + [points[0]], radius)


def _canopy(rings):
    """An arched, faceted bubble with real individual glazing panels."""
    angles = (0, .46, 1.04, pi/2, pi-1.04, pi-.46, pi)
    sections = [[(x, y+h*sin(a), w*cos(a)) for a in angles]
                for x,y,h,w in rings]
    for i in range(len(sections)-1):
        for j in range(len(angles)-1):
            p = [sections[i][j], sections[i+1][j],
                 sections[i+1][j+1], sections[i][j+1]]
            color = (GLASS, TEAL, '#55b8bd', '#50a5af', '#32798c', GLASS)[j]
            face(color, p, .06)
    # Broad painted bows, brass edging and a narrow central roof rail.
    for section in sections:
        bead(PINE, section, .24)
        bead(GILT, [(x,y+.045,z*1.009) for x,y,z in section], .075)
    for j in (0,3,6):
        bead(PINE, [p[j] for p in sections], .19)
        bead(GOLD, [(p[j][0],p[j][1]+.09,p[j][2]*1.014)
                    for p in sections], .065)
    return sections


def _mouse_pilot():
    # Small silhouette seen through the near side pane.  A subdued shade
    # keeps the character behind the bright reflected sky streaks.
    ball('#554965', (11.1,2.25,4.29), (1.02,1.12,.22))
    for x,y,r in ((10.35,3.25,.65),(11.78,3.3,.65)):
        ball(FUR, (x,y,4.25), (r,r,.19))
        ball('#af91bb', (x,y+.02,4.41), (r*.62,r*.65,.07))
    ball(LILAC, (11.15,2.25,4.39), (.9,.97,.15))
    ball('#eadcff', (11.73,1.91,4.49), (.52,.37,.12))
    ball(ROSE, (12.13,2.08,4.5), (.2,.17,.1))
    ball(INK, (11.55,2.51,4.52), (.12,.18,.065))
    ball(ICE, (11.59,2.57,4.58), .045, .55)
    # Little earcup and microphone make the seated pilot readable at scale.
    ball(INK, (10.55,2.37,4.53), (.28,.42,.12))
    ball(GOLD, (10.55,2.42,4.65), (.16,.23,.06))
    bead(INK, [(10.61,2.17,4.64),(10.87,1.86,4.66),(11.35,1.83,4.61)], .055)


def _wing(side):
    s = side
    # The short, sloping Hind wings are rounded along their leading edges.
    top = [(-6.5,-.3,4.3*s),(1.3,-.8,4.6*s),
           (-1.4,-2.1,13.6*s),(-7.5,-1.35,13.5*s)]
    face(OLIVE, top)
    face(PINE, [(x,y-.55,z) for x,y,z in reversed(top)])
    bead(MID, [top[0],top[3],top[2]], .31)
    rod(LIME, top[0], top[3], .13)
    for z in (8.1,11.6):
        # Round, sealed cargo cradles carry the little helper drones.
        # Their large mint portholes and handholds read as luggage pods.
        rod(PINE, (-3.3,-1.4,z*s),(-3.3,-3.2,z*s), .36)
        ball(PINE, (-3.5,-3.35,z*s), (3.75,1.35,1.28))
        ball(OLIVE, (-3.15,-3.16,z*s), (3.4,1.23,1.2))
        rod(GILT, (-2.15,-3.22,z*s),(-1.65,-3.22,z*s),1.23)
        ball(STEEL, (.15,-3.2,z*s), (.56,1.03,1.02))
        ball(TEAL, (.56,-3.16,z*s), (.22,.75,.75))
        ball(MINT, (.73,-3.1,z*s), (.13,.4,.4), .28)
        for x in (-5.4,-3.9):
            rod(GOLD, (x,-2.0,z*s-.42),(x,-2.0,z*s+.42), .11)
        ball(ICE, (.81,-2.88,z*s+.13), (.06,.12,.13), .5)
    # A single cream lamp replaces any aggressive wingtip detail.
    ball(GOLD, (-5.9,-1.24,13.7*s), (.65,.32,.38))
    ball(MINT, (-5.8,-1.13,13.95*s), (.35,.2,.23), .5)


def _gear():
    for s in (-1,1):
        # Rear wheels sit outside the body with visible chrome oleos.
        rod(PINE, (-8.0,-3.6,3.5*s),(-9.0,-7.55,6.4*s), .45,.3)
        rod(SILVER, (-8.6,-5.8,5.1*s),(-9,-7.5,6.4*s), .18)
        rod(DARK, (-4.8,-3.8,4*s),(-9,-7.5,6.4*s), .23)
        rod(STEEL, (-9,-7.6,5.9*s),(-9,-7.6,7.0*s), .35)
        ball(INK, (-9,-7.65,6.5*s),(1.45,1.45,.65))
        ball(STEEL, (-9,-7.65,7.05*s),(.79,.79,.14))
        ball(GILT, (-9,-7.65,7.19*s),(.38,.38,.13))
    rod(PINE, (12,-4.4,0),(12.8,-7.5,0), .4,.26)
    rod(SILVER, (12.4,-5.9,0),(12.8,-7.7,0), .2)
    for s in (-1,1):
        ball(INK, (12.8,-7.9,.62*s),(1.05,1.05,.4))
        ball(STEEL,(12.8,-7.9,.94*s),(.54,.54,.13))
        ball(GOLD,(12.8,-7.9,1.04*s),(.21,.21,.08))


def _tail(t):
    # A long, rising, tapered boom is the key rear silhouette.
    rod(PINE, (-12.5,.6,0),(-35.8,3.4,0),3.0,.65)
    rod(OLIVE, (-13.3,1.17,0),(-36.2,3.7,0),2.65,.55)
    bead(LIME,[(-17.1,3.3,.3),(-25.0,3.62,.25),(-34.5,4.05,.14)], [.12,.1,.05])
    # Swept fin, softly piped edges, and small horizontal stabilizers.
    for s in (-1,1):
        face(MID,[(-34.7,3.1,.43*s),(-35.7,10.1,.24*s),
                  (-39.0,11.0,.14*s),(-38.8,3.1,.33*s)])
    bead(OLIVE,[(-34.7,3.1,0),(-35.7,10.1,0),(-39,11,0),(-38.8,3.1,0)], [.34,.27,.16,.28])
    rod(GOLD,(-35.93,9.0,.27),(-38.5,9.67,.22),.15)
    ball(GOLD,(-38.6,10.9,0),(.46,.26,.31))
    ball(MINT,(-38.69,11.05,.03),(.28,.16,.2),.48)
    for s in (-1,1):
        face(OLIVE,[(-29.7,3.05,.6*s),(-32.4,3.45,7.0*s),
                    (-35.6,3.34,6.8*s),(-33.4,2.9,.6*s)])
        rod(LIME,(-29.7,3.11,.6*s),(-32.4,3.51,7*s),.13)
        rod(PINE,(-32.4,3.4,7*s),(-35.6,3.34,6.8*s),.19)
    rod(STEEL,(-37.2,5.7,0),(-37.2,5.7,1.7),.38)
    with rig((-37.2,5.7,1.8),rot=(0,0,t*23)):
        for i in range(3):
            with rig(rot=(0,0,2*pi*i/3)):
                face(INK,[(-.42,.1,0),(.25,.1,0),(.8,4.7,0),(-.4,4.9,0)])
                face(GOLD,[(-.4,3.8,.04),(.68,3.68,.04),(.8,4.7,.04),(-.4,4.9,.04)])
        ball(GILT,(0,0,.08),(.65,.65,.26))
        ball(GOLD,(0,0,.31),(.32,.32,.14))


def _engines():
    # Two plump turbine nacelles with dark forward intakes and warm rims.
    for s in (-1,1):
        ball(PINE,(-5.4,6.45,3.15*s),(7.0,2.0,1.75))
        ball(OLIVE,(-4.9,6.85,3.15*s),(6.45,1.65,1.6))
        rod(GILT,(.87,6.82,3.15*s),(1.3,6.82,3.15*s),1.48)
        rod(INK,(1.25,6.82,3.15*s),(1.43,6.82,3.15*s),1.17)
        rod(TEAL,(1.43,6.82,3.15*s),(1.48,6.82,3.15*s),.72)
        for j in (-1,0,1):
            rod(STEEL,(1.51,6.17+j*.48,3.15*s-.63),
                (1.51,6.17+j*.48,3.15*s+.63), .055)
        rod(STEEL,(-11.2,6.45,3.15*s),(-13.15,6.5,3.15*s),1.15,.89)
        rod(INK,(-13.16,6.5,3.15*s),(-13.28,6.5,3.15*s),.74)
        bead(LIME,[(-9.6,8.01,3.2*s),(-6.8,8.41,3.2*s),(-3.2,8.33,3.2*s)], [.07,.14,.04])


def _rotor(t):
    ball(PINE,(-4.2,7.7,0),(3.6,2.05,2.75))
    rod(STEEL,(-4.2,8.1,0),(-4.2,12.0,0),.56,.42)
    rod(GOLD,(-4.2,10.9,0),(-4.2,11.3,0),.8)
    for i in range(5):
        a = i*2*pi/5+t*19.5
        with rig((-4.2,12.0,0),rot=(0,a,0)):
            rod(STEEL,(.2,0,0),(3.4,.15,0),.27,.17)
            # Rounded blade ends and narrow cream tip marks sell the sweep.
            face(DARK,[(2.5,.16,-.32),(21.8,-.15,-.78),
                       (22.8,-.12,.53),(2.6,.16,.67)])
            rod(PINE,(3.0,.17,.65),(22,-.12,.51),.09)
            face(GOLD,[(20.25,-.12,-.74),(21.75,-.15,-.78),
                       (22.65,-.12,.53),(20.8,-.1,.55)])
            ball(DARK,(22.25,-.13,-.11),(.7,.11,.64))
    ball(STEEL,(-4.2,12.08,0),(1.63,.58,1.63))
    ball(OLIVE,(-4.2,12.52,0),(1.25,.55,1.25))
    ball(GOLD,(-4.2,12.99,0),(.4,.16,.4))


def hind(t):
    """Emit an olive, friendly cargo helicopter, nose +X, centred near zero."""
    _tail(t)
    _gear()
    for s in (-1,1):
        _wing(s)
    # Egg-shaped armoured body and low rounded nose. No weapon hardpoints.
    ball(PINE,(-3.1,-1.2,0),(14.9,5.65,5.7))
    ball(OLIVE,(-3.4,-.15,0),(14.5,5.3,5.55))
    ball(MID,(.3,-4.7,0),(10.3,1.9,4.28))
    ball(OLIVE,(11.8,-2.0,0),(7.7,3.65,4.64))
    ball(LIME,(16.1,-1.36,0),(2.8,2.17,3.3))
    # Under-nose searchlight is an unmistakable soft circular lamp.
    ball(PINE,(15.8,-4.43,0),(1.68,1.31,1.63))
    ball(GOLD,(16.88,-4.41,.52),(1.0,.89,.81))
    ball(ICE,(17.49,-4.36,.72),(.4,.6,.58),.39)
    # Side cabin door, recessed window and a few intentional rivets.
    for s in (-1,1):
        z=5.43*s
        face(MID,[(-9.2,-3.7,z),(-1.3,-3.8,z),(-1.3,2.65,z),(-9.2,2.65,z)])
        _outline([(-9.2,-3.7,z*1.003),(-1.3,-3.8,z*1.003),
                  (-1.3,2.65,z*1.003),(-9.2,2.65,z*1.003)],PINE,.13)
        for x in (-7.1,-3.55):
            ball(PINE,(x,.65,z*1.007),(1.4,1.35,.15))
            ball(GLASS,(x,.72,z*1.03),(1.13,1.05,.13))
            bead(MINT,[(x-.58,1.28,z*1.057),(x+.2,1.56,z*1.057)],.065,.16)
        rod(GOLD,(-2.1,-1.4,z*1.04),(-2.1,-2.15,z*1.04),.11)
        bead(GILT,[(-10.5,-3.8,4.64*s),(-5.7,-4.22,5.02*s),
                   (0,-4.2,4.9*s),(5.9,-3.5,4.69*s)],.12)
        for x in (-10.2,-7.2,-4.2,-1.2,1.8,4.8):
            ball(SILVER,(x,-3.65,(5.03-abs(x+2)*.035)*s),.09)
    # Hind's characteristic raised rear cockpit and lower nose cockpit.
    _canopy([(-2.4,2.1,3.6,4.1),(1.1,2.2,5.5,4.6),
             (4.9,1.7,5.1,4.45),(8.0,1.1,3.0,3.7)])
    _canopy([(6.7,.7,3.9,3.75),(10.3,.1,4.95,4.45),
             (14.1,-.3,3.9,3.75),(17.65,-1.0,1.1,2.1)])
    _mouse_pilot()
    # Thin graphic sky reflections follow the near glazed surfaces.
    face('#acefe7',[(7.45,2.47,3.9),(8.28,3.53,3.77),
                    (8.7,3.59,3.8),(7.8,2.43,3.94)],.2)
    face('#a7e6e0',[(12.45,3.75,2.57),(13.55,3.36,2.91),
                    (14.43,2.24,3.2),(13.8,2.46,3.35)],.18)
    bead(ICE,[(.11,6.25,3.0),(1.21,6.81,2.6),(2.82,6.63,2.71)], [.035,.11,.035],.25)
    _engines()
    # Brass steps and swept antenna are small, useful silhouette details.
    for s in (-1,1):
        bead(GILT,[(4.1,-4.0,4.35*s),(4.1,-5.66,5.63*s),
                   (7.15,-5.66,5.63*s),(7.15,-4,4.35*s)],.16)
    rod(PINE,(-13.1,3.47,0),(-17.0,5.78,0),.17,.055)
    _rotor(t)
