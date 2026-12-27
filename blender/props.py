"""Đồ đạc trong phòng -> assets/props.glb

Quy ước trục (Blender): Z lên, -Y là phía người chơi nhìn vào.
Sau khi xuất GLB (yup) thì Blender Z -> three Y, Blender -Y -> three Z.
Kích thước giữ đúng hw/h mà addProp() trong scene.js đang dùng để tính giọt vôi rơi.
"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

R = math.radians


def stool():
    """Ghế đẩu nhựa đỏ. h=.31 hw=.15"""
    p = []
    p.append(cube((.27, .27, .028), (0, 0, .296), color='#d3271f', rough=.35, bevel=.008))
    p.append(cube((.25, .25, .012), (0, 0, .283), color='#b81d16', rough=.4, bevel=.004))
    for a in (-1, 1):
        for b in (-1, 1):
            p.append(cube((.036, .036, .3), (a * .112, b * .112, .15),
                          rot=(R(3) * b, R(-3) * a, 0), color='#d3271f', rough=.35, bevel=.005))
    for a in (-1, 1):
        p.append(cube((.245, .016, .05), (0, a * .118, .25), color='#c42219', rough=.4, bevel=.004))
        p.append(cube((.016, .245, .05), (a * .118, 0, .25), color='#c42219', rough=.4, bevel=.004))
    return join(p, 'prop_stool')


def sandals():
    """Doi dep to ong. h=.06 hw=.13"""
    p = []
    for s_ in (-1, 1):
        # de dep: khoi bo tron, phan got hoi thuon lai
        sole = cube((.098, .255, .026), (s_ * .078, 0, .015), color='#e7dcae',
                    rough=.72, bevel=.026, bevel_seg=4)
        p.append(sole)
        heel = cube((.082, .085, .024), (s_ * .078, -.09, .013), color='#e7dcae',
                    rough=.72, bevel=.022, bevel_seg=4)
        p.append(heel)
        # vien de mau dam
        p.append(cube((.1, .258, .008), (s_ * .078, 0, .005), color='#c9b877',
                      rough=.78, bevel=.007, bevel_seg=3))
        # quai chu Y: hai nhanh chum ve nut ke ngon
        for q in (-1, 1):
            st = cyl(.011, .105, 10, (s_ * .078 + q * .028, .035, .036),
                     rot=(R(-22), 0, R(26) * q), color='#c9b877', rough=.6, bevel=.004)
            p.append(st)
        p.append(cyl(.012, .03, 10, (s_ * .078, .092, .028), rot=(R(72), 0, 0),
                     color='#c9b877', rough=.6, bevel=.004))
        p.append(ball(.013, 12, 8, (s_ * .078, .098, .03), scale=(1, .7, .8),
                      color='#b8a665', rough=.6))
    return join(p, 'prop_sandals')

def pot():
    """Chậu sành + cây lá. h=.6 hw=.15"""
    p = [lathe([(0, 0), (.1, 0), (.142, .2), (.157, .222), (.157, .25), (.13, .25),
                (.126, .222), (0, .222)], 26, color='#b4552f', rough=.82)]
    p.append(lathe([(0, .215), (.12, .225), (.126, .232), (0, .232)], 20,
                   color='#4a3524', rough=.98))
    for i in range(18):
        a = i * 2.4
        r = .085 + .07 * (i % 3) / 2
        lf = ball(.062, 10, 7, (math.cos(a) * r, math.sin(a) * r * .82, .36 + .035 * (i % 7)),
                  rot=(math.sin(a) * .7, .55, -a), scale=(1, .55, .16), color='#2f7a3a', rough=.6)
        p.append(lf)
        p.append(cyl(.004, .27, 5, (math.cos(a) * r * .45, math.sin(a) * r * .4, .33),
                     rot=(math.sin(a) * .5, -math.cos(a) * .5, 0), color='#2f7a3a', rough=.7,
                     bevel=0))
    return join(p, 'prop_pot')


def vase():
    """Bình gốm men trắng vẽ lam. h=.47 hw=.13"""
    p = [lathe([(0, 0), (.07, 0), (.076, .02), (.13, .16), (.125, .26), (.055, .37),
                (.05, .42), (.076, .46), (.06, .462), (.04, .42), (0, .4)], 30,
               color='#e9eef2', rough=.14)]
    for r, z in ((.125, .12), (.132, .2), (.114, .29), (.055, .38)):
        p.append(torus(r, .005, 36, 7, (0, 0, z), color='#2456a6', rough=.16))
    for i in range(9):
        a = i * .7
        p.append(ball(.02, 10, 7, (math.cos(a) * .128, math.sin(a) * .128, .165),
                      scale=(.9, .9, 1.1), color='#2456a6', rough=.16))
    return join(p, 'prop_vase')


def tea():
    """Khay trà: mâm nhôm, 2 ly, ấm. h=.2 hw=.17"""
    p = [cyl(.17, .016, 30, (0, 0, .012), color='#b9bfc2', rough=.3, metal=.6),
         torus(.168, .006, 32, 7, (0, 0, .019), color='#aab1b4', rough=.3, metal=.6)]
    for x, y in ((-.06, -.02), (.07, -.05)):
        p.append(cone(.036, .028, .11, 18, (x, y, .075), color='#c98a3a', rough=.12, alpha=.84))
        p.append(cyl(.03, .018, 16, (x, y, .128), color='#ffffff', rough=.1))
    p.append(lathe([(0, 0), (.055, 0), (.06, .1), (.03, .15), (.03, .19), (0, .2)], 22,
                   loc=(.01, .08, .016), color='#2f6f8f', rough=.3))
    p.append(cyl(.012, .07, 10, (.075, .08, .09), rot=(0, R(70), 0), color='#2f6f8f', rough=.3))
    return join(p, 'prop_tea')


def gift():
    """Hộp quà cưới. h=.33 hw=.15"""
    p = [cube((.3, .24, .24), (0, 0, .12), color='#c8231f', rough=.38, bevel=.008),
         cube((.052, .245, .245), (0, 0, .121), color='#f0c04a', rough=.3, bevel=.004),
         cube((.305, .245, .052), (0, 0, .121), color='#f0c04a', rough=.3, bevel=.004)]
    for s in (-1, 1):
        lp = torus(.05, .014, 18, 8, (s * .045, 0, .275), rot=(R(90), 0, R(18 * s)),
                   color='#f0c04a', rough=.3)
        lp.scale = (1, 1, .55)
        bpy.ops.object.transform_apply(scale=True)
        p.append(lp)
    return join(p, 'prop_gift')


def box():
    """Thùng các-tông. h=.29 hw=.19"""
    p = [cube((.38, .28, .28), (0, 0, .14), color='#b88a55', rough=.92, bevel=.006),
         cube((.385, .062, .018), (0, 0, .282), color='#dcc79a', rough=.45, bevel=.003),
         cube((.07, .285, .017), (.1, 0, .282), color='#dcc79a', rough=.45, bevel=.003)]
    for s in (-1, 1):
        p.append(cube((.26, .003, .09), (0, s * .141, .18), color='#8f6a3f', rough=.95, bevel=0))
    return join(p, 'prop_box')


def fan():
    """Quạt cây. h=.8 hw=.15. Giữ rời 'fan_blade' để three.js quay được."""
    base = [cone(.15, .13, .045, 26, (0, 0, .022), color='#4fa3b8', rough=.4),
            cyl(.018, .52, 14, (0, 0, .3), color='#dfe6e8', rough=.4),
            cyl(.03, .05, 14, (0, 0, .055), color='#dfe6e8', rough=.4)]
    root = join(base, 'prop_fan')

    cage = []
    for r in (.19, .14, .08):
        cage.append(torus(r, .004, 30, 6, (0, 0, 0), rot=(R(90), 0, 0),
                          color='#dfe6e8', rough=.3, metal=.3))
    for i in range(12):
        cage.append(cube((.004, .004, .38), (0, 0, 0), rot=(0, 0, 0), color='#dfe6e8',
                         rough=.3, metal=.3, bevel=0))
        c = cage[-1]
        c.rotation_euler = (R(90), i * math.pi / 12, 0)
    cage.append(cyl(.05, .055, 18, (0, .035, 0), rot=(R(90), 0, 0), color='#4fa3b8', rough=.4))
    head = join(cage, 'fan_head')
    head.location = (0, .0, .6)

    bl = []
    for i in range(3):
        b = ball(.075, 12, 7, (0, 0, .085), scale=(.75, .12, 1), color='#4fa3b8', rough=.35)
        b.rotation_euler = (0, R(16), 0)
        bpy.ops.object.transform_apply(rotation=True)
        bpy.ops.object.select_all(action='DESELECT')
        b.select_set(True)
        bpy.context.view_layer.objects.active = b
        b.rotation_euler = (0, i * 2.0944, 0)
        bpy.ops.object.transform_apply(rotation=True)
        bl.append(b)
    bl.append(cyl(.022, .035, 14, (0, -.01, 0), rot=(R(90), 0, 0), color='#dfe6e8', rough=.3))
    blade = join(bl, 'fan_blade')
    blade.location = (0, -.022, .6)

    head.parent = root
    head.matrix_parent_inverse = root.matrix_world.inverted()
    blade.parent = root
    blade.matrix_parent_inverse = root.matrix_world.inverted()
    return root


if __name__ == '__main__':
    clear()
    objs = [stool(), sandals(), pot(), vase(), tea(), gift(), box(), fan()]
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'props.glb')
    export(out)
