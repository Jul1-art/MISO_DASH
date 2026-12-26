"""The guests and their festival supper. Models stand on the y=0 plane."""
from math import cos, sin, pi, sqrt
from shapes import ball, bead, rod, rig

INK = '#271b39'
WHITE, MILK, CREAM = '#fffefe', '#fff9ec', '#ffead2'
BLUSH, ROSE, CORAL = '#ffbdbf', '#ff8194', '#ff577b'
RED, BERRY, PLUM = '#ed344c', '#a72749', '#752d42'
LEMON, AMBER, ORANGE = '#ffde45', '#ffac26', '#f87525'


def _eye(side, t, alarm, bird=False):
    # The catchlights rise as each friend follows the departing bowl.
    phase = .19 if bird else 1.27
    lid = max(0, cos(2.12*t+phase))**110
    wide = 1+.25*alarm
    with rig(rot=(0,.23*side,.04*side), s=(wide,wide,1)):
        if lid > .72:
            bead(INK, [(-.83,-.19,.24),(0,.12,.43),(.83,-.19,.24)], [.11,.24,.11])
        else:
            with rig((0,.21*alarm,0),s=(1,1-lid,1)):
                ball(INK, (0,0,0), (.93,1.29,.46))
                ball('#a05659', (0,-.47,.24), (.72,.67,.28))
                ball(INK, (0,.21,.35), (.69,.87,.24))
                ball('#f4a44a', (.04,-.87,.42), (.38,.14,.1), .42)
                ball(WHITE, (-.28,.51,.59), (.38,.41,.12), .52)
                ball(WHITE, (.34,.05,.61), .13, .5)
                if alarm > .42:
                    ball(WHITE, (-.4,-.52,.55), .12, .67)
        if alarm > .12:
            with rig((.51*side,-1.11,.37),s=alarm):
                ball('#60cbf0', (0,0,0), (.45,.31,.28), .19)
                drop = .19*sin(12*t+side)
                ball('#80e6ff', (.13*side,-.24+drop,.03), (.28,.44,.24), .19)
                ball(WHITE, (.08*side,-.29+drop,.26), .11, .67)
        if not bird:
            lift = 1.73+.07*alarm
            bead(PLUM, [(-.74*side,lift+.27*alarm,-.17),(.02*side,lift+.07,-.41),
                        (.67*side,lift-.18*alarm,-.64)], [.14,.16,.05])


def _flower():
    # Sakura pin on Mochi's left ear, with a little gold stud at the centre.
    for i in range(5):
        with rig(rot=(0,0,i*2*pi/5)):
            ball(CORAL, (0,.7,0), (.51,.77,.37))
            ball(BLUSH, (0,.43,.31), (.26,.49,.17))
    ball(AMBER, (0,0,.46), .49)
    ball(LEMON, (-.1,.11,.74), .24, .41)


def rabbit(t,shock=0):
    """Mochi. His ears trail the jump; the paws fly to his cheeks in alarm."""
    a = min(1,max(0,shock))
    bob = (.18+.52*a)*sin(3*t+1)**2+.17*a*sin(21*t)
    for s in (-1,1):
        ball('#edcbd6', (s*2.15,1,.94), (1.82,1,2.54))
        ball(MILK, (s*2.15,1.33,1.06), (1.73,1.17,2.48))
    with rig((0,bob,0)):
        ball(MILK, (0,4.46,-.17), (3.65,4.22,3.16))
        ball(WHITE, (0,4.24,1.01), (3.32,3.51,2.42))
        ball(WHITE, (2.71,3,-2.52), 1.41)
        # Tied festival scarf and a round gold jingle bell.
        ball(BERRY, (0,6.44,.24), (3.98,1.13,3.64))
        ball(RED, (0,6.92,.31), (4.05,1.29,3.75))
        ball(AMBER, (0,5.88,3.86), .74)
        ball(LEMON, (0,6.13,4.24), .45)
        ball(PLUM, (0,5.69,4.51), .15)
        with rig((0,10.74,.36),rot=(-.39*a+.039*sin(t*3), .07*sin(t*2), .06*sin(5*t))):
            # The two ear pivots have slightly different lag and tilt.
            for s in (-1,1):
                angle = .125+.03*s+.051*sin(t*5+s)+a*(.56+.16*sin(12*t+s))
                with rig((2.07*s,2.8,-.79),rot=(.07*sin(t*5+s)-.13*a,0,-s*angle)):
                    ball(MILK, (0,3.9,0), (1.72,4.41,1.44))
                    ball(ROSE, (0,4,.69), (1.15,3.69,.86))
                    ball(BLUSH, (0,3.74,1.05), (.95,3.2,.61))
                    if s==1:
                        with rig((.88,2.03,1.56),rot=(0,.14,-.26)):
                            _flower()
            ball(MILK, (0,0,0), (5.53,4.79,4.52))
            ball(MILK, (0,-1.32,.16), (5.61,3.44,4.28))
            for s in (-1,1):
                with rig((2.32*s,.34,4.11)):
                    _eye(s,t,a)
                with rig((3.68*s,-1.05,3.36),rot=(0,s*.49,0)):
                    ball(ROSE, (0,0,0), (1.02,.53,.28))
                    for j in (-1,1):
                        rod(BLUSH, (j*.25-.07,-.2,.29), (j*.25+.08,.14,.3), .071)
            ball(WHITE, (0,-1.46,3.71), (2.29,1.73,1.05))
            ball(PLUM, (0,-.78,4.72), (.56,.42,.42))
            ball(ROSE, (0,-.68,4.87), (.54,.34,.37))
            ball(WHITE, (-.17,-.51,5.19), .12, .29)
            # Smile widens into a startled round O and trembles with speech.
            gape = a*(.62+.29*sin(18*t)**2)
            ball(INK, (0,-1.94-.33*a,4.59), (.84+.1*a,.55+gape,.41))
            ball(CORAL, (0,-2.12-.31*a-.72*gape,4.94), (.54,.19+.13*a,.13))
            for s in (-1,1):
                bead(INK, [(0,-1.22,4.97),(.57*s,-1.69,4.91),
                           ((1.22-.61*a)*s,-1.38-.19*a,4.67)], [.1,.15,.07])
        for s in (-1,1):
            # One paw reaches higher, so the two arms never move in unison.
            paw = (s*(2.23+1.94*a),5.05+a*(2.82+.49*sin(18*t+s)),3.56-.34*a)
            bead(MILK, [(3.1*s,4.65,.89),(3.76*s,4.38+a,2.29),paw], [1.43,1.27,1.16])
            ball(WHITE, paw, (1.16,1.28,1.22))


def chick(t,shock=0):
    """Small yellow guest. A double feather tuft and fluttering wings."""
    a = min(1,max(0,shock))
    bob = .21*sin(4.8*t)**2+.38*a*sin(12*t)**2
    for s in (-1,1):
        foot = (1.27*s,.52,.79)
        ball(ORANGE, foot, (1.03,.51,1.31))
        for j in (-1,0,1):
            ball(AMBER, (1.27*s+.48*j,.39,1.77-.24*j*j), (.46,.38,.73))
    with rig((0,bob,0)):
        ball(LEMON, (0,3.09,.03), (3.11,2.79,2.94))
        ball('#fff3b4', (0,2.76,1.55), (2.33,2.16,1.75))
        ball('#0ca3a6', (0,3.53,0), (3.31,.86,3.31))
        ball('#26dbba', (0,3.91,.06), (3.26,.76,3.38))
        ball(RED, (0,3.23,3.11), .48)
        ball(BLUSH, (-.12,3.42,3.51), .1, .25)
        for s in (-1,1):
            flap = .24+.19*sin(t*5)+a*(1.57+.55*sin(22*t))
            with rig((2.73*s,3.69,.52),rot=(-.14,0,flap*s)):
                ball(AMBER, (0,-.93,0), (1.1,1.79,1.21))
                for j in (-1,0,1):
                    ball(LEMON, (.46*s,-1.29-.4*(1-j*j),.83*j), (.63,1.41,.64))
        with rig((0,6.15,.19),rot=(-.43*a+.04*sin(6*t), .07*sin(3.3*t), .08*sin(6*t+1.32))):
            ball(LEMON, (0,0,0), (4.04,3.36,3.41))
            # A curl of down and a smaller, contrasting second tip.
            bead(AMBER, [(-1.1,2.61,0),(-.43,3.31,.1),(-1.36,4.11,-.23)], [.67,.63,.07])
            bead(LEMON, [(-.43,2.42,-.28),(.41,3.25,.11),(1.66,3.86,-.2)], [.81,.75,.07])
            for s in (-1,1):
                with rig((1.72*s,.3,3.05),s=.78):
                    _eye(s,t,a,True)
                with rig((2.6*s,-.83,2.49),rot=(0,.36*s,0)):
                    ball('#ff955d', (0,0,0), (.83,.37,.24))
                    ball(BLUSH, (-.17,.05,.2), (.34,.13,.08))
            gap = .21+.17*sin(t*5)+a*(.64+.29*sin(16*t))
            ball(PLUM, (0,-.69-.28*gap,3.26), (1.02,.4+.54*gap,.85))
            ball(ROSE, (0,-.84-.67*gap,3.95), (.59,.22,.21))
            ball(ORANGE, (0,-.98-.66*gap,3.48), (.91,.34,.76))
            ball(AMBER, (0,-.39+.09*a,3.61), (1.23,.49,1.06))
            ball('#ffe486', (-.4,-.19+.09*a,4.45), (.36,.13,.11), .28)


def bowl(t):
    """Gold-banded lacquer, height 4, outer radius 4.5 for the drone grip."""
    rod(PLUM, (0,0,0), (0,.62,0), 2.58,2.36)
    rod(AMBER, (0,.1,0), (0,.29,0), 2.61,2.59)
    rod(BERRY, (0,.44,0), (0,1.23,0), 2.45,3.57)
    rod(RED, (0,1.22,0), (0,3.6,0), 3.57,4.41)
    rod(AMBER, (0,1.31,0), (0,1.48,0), 3.64,3.72)
    rod(AMBER, (0,3.43,0), (0,3.87,0), 4.45,4.5)
    rod('#ffe185', (0,3.81,0), (0,4,0), 4.53,4.5)
    rod(BERRY, (0,4,0), (0,4.03,0), 4.07)
    # Repeating paw crest in ivory enamel, so a turning bowl reads from afar.
    for j in range(7):
        with rig(rot=(0,2*pi*j/7,0)):
            with rig((0,2.27,3.95),rot=(.34,0,0)):
                ball(MILK, (0,-.24,0), (.71,.39,.11))
                for k in (-1,0,1):
                    ball(MILK, (.57*k,.5-.19*k*k,-.025*k*k), (.22,.25,.105))
            ball(LEMON, (1.65,2.43,3.68), .14, .18+.53*max(0,cos(3*t-2*pi*j/7))**9)
    # A piled-up spiral of oven-baked morsels. Their crust and top stamp
    # rotate with each pellet; nothing shimmers or swaps places while carried.
    ball('#a64325', (0,3.93,0), (3.84,1.23,3.84))
    # Lower ring pokes out between the upper row and the gold rim.
    for i in range(16):
        with rig(rot=(0,2*pi*(i+.4)/16,0)):
            with rig((0,4.16+.08*cos(i*9.2),3.58),rot=(.87+.18*sin(i),0,.31*cos(i))):
                ball('#ab4421', (0,0,0), (.81,.52,.71))
                ball(('#ce5b25','#eb7728','#c85423')[i%3], (0,.19,0), (.78,.47,.67))
                ball('#ffc042', (-.29,.57,-.11), (.14,.08,.13))
    for i in range(30):
        ang, r = i*2.4, 3.47*sqrt(i/30)
        p = (r*sin(ang), 6.08-.117*r*r+.13*sin(i*4.67), r*cos(ang))
        with rig(p,rot=(.36*sin(i),i*4.9,.34*cos(i))):
            ball('#ac4924', (0,0,0), (.79,.56,.69))
            ball(('#e97d29','#ffa537','#ce6028')[i%3], (0,.18,0), (.78,.52,.7))
            ball('#8e3e28', (0,.67,0), (.23,.067,.21))
            ball('#ffd05e', (-.41,.58,.14), (.18,.066,.11), .19)
