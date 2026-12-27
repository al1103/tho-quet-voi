"""Meo Muop -> assets/cat.glb

Phai giu dung kich thuoc cu trong scene.js vi game dung no de tinh giot voi:
dai theo X khoang .4, rong theo Y .22, cao toi .32.
Bon chan la object roi ten leg0..leg3, goc toa do dat o khop hang,
three.js quay chung quanh rotation.z khi meo di.
"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

R = math.radians
FUR, DARK, WHITE, EYE, NOSE = '#8b7355', '#4a3a29', '#efe6d6', '#d6d43a', '#c98a8a'


def build():
    # than chinh la mot ellipsoid: ghi lai ban truc de van muop om dung mat cong
    AX, AY, AZ, CZ = .149, .072, .081, .195
    body = [ball(1.0, 24, 16, (0, 0, CZ), scale=(AX, AY, AZ), color=FUR, rough=.95)]
    body.append(ball(.072, 20, 14, (-.105, 0, .205), scale=(1, .97, 1.0), color=FUR, rough=.95))
    body.append(ball(.055, 18, 12, (.115, 0, .235), scale=(1, .95, 1.05), color=FUR, rough=.95))
    # yem trang truoc nguc va duoi bung
    body.append(ball(.042, 16, 12, (.142, 0, .198), scale=(.7, .8, 1.15), color=WHITE, rough=.95))
    body.append(ball(1.0, 18, 12, (.01, 0, CZ - .036), scale=(AX * .82, AY * .78, AZ * .45),
                     color=WHITE, rough=.95))

    # van muop: moi vet om theo tiet dien than tai vi tri do, chi nho hon 1 mm
    for x0 in (-.078, -.04, 0, .04, .078):
        f = math.sqrt(max(.05, 1 - (x0 / AX) ** 2))
        body.append(ball(1.0, 20, 14, (x0, 0, CZ),
                         scale=(.009, AY * f + .0012, AZ * f + .0012),
                         color=DARK, rough=.95))
    # soc doc song lung
    body.append(tube([(-.125, 0, CZ + AZ * .62), (0, 0, CZ + AZ * .97),
                      (.1, 0, CZ + AZ * .72)], .0085, 8, 8, color=DARK, rough=.95))

    # dau
    hx, hz = .185, .272
    body.append(ball(.066, 22, 16, (hx, 0, hz), scale=(1.0, .97, .98), color=FUR, rough=.95))
    body.append(ball(.047, 16, 12, (hx - .056, 0, hz - .036), scale=(1.15, .92, 1.0),
                     color=FUR, rough=.95))   # co
    body.append(ball(.031, 18, 12, (hx + .042, 0, hz - .022), scale=(1.0, 1.15, .82),
                     color=WHITE, rough=.95))
    body.append(ball(.0105, 12, 10, (hx + .062, 0, hz - .008), scale=(1.0, 1.25, .8),
                     color=NOSE, rough=.55))
    body.append(cyl(.0022, .018, 5, (hx + .062, 0, hz - .022), color=DARK, rough=.8, bevel=0))
    for d in (-.019, .019):
        body.append(ball(.045, 14, 10, (hx - .014, d, hz + .042), scale=(.46, .22, .36),
                         color=DARK, rough=.95))
    for s_ in (-1, 1):
        er = (R(-14) * s_, R(10), 0)
        body.append(cone(.029, .003, .058, 12, (hx - .018, s_ * .041, hz + .058),
                         color=DARK, rough=.95, rot=er))
        body.append(cone(.016, .002, .032, 10, (hx - .011, s_ * .041, hz + .053),
                         color=NOSE, rough=.9, rot=er))
        body.append(ball(.0135, 14, 10, (hx + .046, s_ * .029, hz + .012),
                         scale=(.85, 1, 1.1), color=EYE, rough=.1))
        body.append(ball(.006, 10, 8, (hx + .056, s_ * .029, hz + .012),
                         scale=(.5, .9, 1.5), color='#1a1410', rough=.2))
        for k in (-1, 0, 1):
            body.append(cyl(.0012, .08, 4, (hx + .058, s_ * .026, hz - .024 + k * .008),
                            rot=(0, R(78), R(-28) * s_ + R(10) * k), color=WHITE,
                            rough=.5, bevel=0))

    # duoi vong len
    body.append(tube([(-.14, 0, .205), (-.222, 0, .25), (-.242, 0, .34), (-.2, 0, .425)],
                     .0135, 8, 8, color=DARK, rough=.95))
    body.append(ball(.0155, 12, 10, (-.198, 0, .432), color=WHITE, rough=.95))

    root = join(body, 'cat')

    for i, (x, y) in enumerate(((.095, .04), (.095, -.04), (-.1, .042), (-.1, -.042))):
        parts = [cyl(.0205, .1, 10, (x, y, .098), color=FUR, rough=.95, bevel=.005),
                 ball(.027, 14, 10, (x, y, .148), scale=(1, .95, .8), color=FUR, rough=.95),
                 ball(.0225, 14, 10, (x + .009, y, .017), scale=(1.3, 1, .6),
                      color=WHITE, rough=.95)]
        leg = join(parts, f'leg{i}')
        set_origin(leg, (x, y, .15))
        leg.parent = root
        leg.matrix_parent_inverse = root.matrix_world.inverted()
    return root


if __name__ == '__main__':
    clear()
    build()
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'cat.glb')
    export(out)
