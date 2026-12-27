"""Nam chu nha + dua be -> assets/people.glb

Mau lay dung tu bang PEOPLE trong people.js de nguoi 3D khop voi mat SVG
dang hien trong bong bong thoai.

Moi nguoi la mot object goc ten who_<key>, co hai canh tay roi (arm_l, arm_r)
va cai dau (head) de three.js xoay duoc khi noi / chi tro / cau.
Goc toa do cua canh tay dat o khop vai, cua dau dat o co.
Nguoi quay mat ve -Y, tuc la ve phia nguoi choi sau khi xuat GLB.
"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

R = math.radians

# key: (da, ao, hoa van ao, toc, kieu toc, quan, cao)
WHO = {
    'bay':  ('#e9b48f', '#d9487d', '#f7c6d9', '#2b1d1a', 'curler', '#3c3f52', 1.52),
    'tu':   ('#d99f78', '#f2f2ea', '#d5d8cf', '#c9c9c4', 'bald',   '#4a4034', 1.62),
    'han':  ('#f3c9ab', '#2f3a44', '#2f3a44', '#5a3524', 'bob',    '#5b4a6b', 1.60),
    'nam':  ('#cf9670', '#6a4c93', '#8d6fb8', '#e4e2dc', 'scarf',  '#2f3440', 1.46),
    'phat': ('#c98a62', '#1f7a8c', '#f2b632', '#191414', 'chain',  '#2b2f3a', 1.70),
}


def hair(kind, hair_c, pat, hx, hz, hr):
    """Toc / khan / non theo tung nguoi. hx,hz la tam dau, hr ban kinh dau."""
    p = []
    if kind == 'bald':
        # chi con vanh toc hai ben tai va sau gay, dinh dau de trui
        for sd in (-1, 1):
            p.append(ball(hr * .54, 16, 12, (sd * hr * .8, hr * .1, hz - hr * .14),
                          scale=(.5, 1.05, .95), color=hair_c, rough=.9))
        p.append(ball(hr * .88, 18, 12, (0, hr * .66, hz - hr * .06),
                      scale=(1, .55, .92), color=hair_c, rough=.9))
    elif kind == 'curler':
        p.append(ball(hr * 1.06, 22, 16, (0, .008, hz + hr * .08), color=hair_c, rough=.9))
        p.append(ball(hr * .62, 18, 12, (0, hr * .96, hz + hr * .22),
                      scale=(1, .85, 1), color=hair_c, rough=.9))        # bui toc sau gay
        for i, (ax, az, rr) in enumerate(((0, 1.02, 0), (-.72, .72, 26), (.72, .72, -26),
                                          (-1.0, .2, 62), (1.0, .2, -62))):
            cx, cz = ax * hr * .92, hz + az * hr * .92
            p.append(cyl(hr * .22, hr * .3, 10, (cx, -hr * .34, cz),
                         rot=(R(90), 0, R(rr)), color='#f28fb1', rough=.45))
    elif kind == 'bob':
        p.append(ball(hr * 1.07, 22, 16, (0, .01, hz + hr * .06), color=hair_c, rough=.9))
        p.append(ball(hr * .98, 20, 14, (0, hr * .46, hz - hr * .48),
                      scale=(1, .72, .64), color=hair_c, rough=.9))       # duoi toc ngang vai
        for sd in (-1, 1):
            p.append(ball(hr * .5, 14, 10, (sd * hr * .86, hr * .2, hz - hr * .38),
                          scale=(.52, .9, 1.25), color=hair_c, rough=.9))
        p.append(ball(hr * .95, 20, 14, (0, -hr * .5, hz + hr * .6),
                      scale=(1, .62, .3), color=hair_c, rough=.9))        # mai
    elif kind == 'scarf':
        p.append(ball(hr * 1.07, 22, 16, (0, .01, hz + hr * .05), color=hair_c, rough=.95))
        p.append(ball(hr * 1.1, 20, 14, (0, .02, hz + hr * .3),
                      scale=(1, 1, .78), color=pat, rough=.95))           # khan tran dau
        p.append(ball(hr * .55, 16, 12, (0, hr * .95, hz + hr * .3),
                      scale=(1, .8, .7), color=pat, rough=.95))
        p.append(cone(hr * .3, hr * .06, hr * .9, 10, (hr * .5, hr * .8, hz + hr * .1),
                      rot=(R(-24), 0, R(22)), color=pat, rough=.95))      # moi khan buong
    elif kind == 'chain':
        p.append(ball(hr * 1.06, 22, 16, (0, .025, hz + hr * .1),
                      scale=(1, 1, 1.02), color=hair_c, rough=.55))
        p.append(ball(hr * .96, 18, 12, (0, -hr * .55, hz + hr * .55),
                      scale=(1, .55, .42), color=hair_c, rough=.55))      # toc vuot nguoc
    return p


def person(key):
    skin, shirt, pat, hair_c, kind, pants, H = WHO[key]
    s = H / 1.62                                   # he so theo chieu cao tung nguoi
    sh_z, hip_z, head_z = 1.30 * s, .84 * s, 1.49 * s
    hr = .112 * s
    body = []

    # chan + dep
    for side in (-1, 1):
        x = side * .072 * s
        body.append(cyl(.058 * s, .66 * s, 12, (x, 0, .4 * s), color=pants, rough=.88,
                        bevel=.008))
        body.append(ball(.063 * s, 14, 10, (x, 0, .73 * s), color=pants, rough=.88))
        body.append(cube((.1 * s, .2 * s, .045 * s), (x, -.03 * s, .024 * s),
                         color='#4a3f33', rough=.8, bevel=.016, bevel_seg=3))
    body.append(cube((.29 * s, .17 * s, .17 * s), (0, 0, hip_z - .07 * s),
                     color=pants, rough=.88, bevel=.03, bevel_seg=3))

    # than + ao
    body.append(cube((.33 * s, .19 * s, .50 * s), (0, 0, (hip_z + sh_z) / 2),
                     color=shirt, rough=.82, bevel=.045, bevel_seg=4))
    body.append(cube((.335 * s, .195 * s, .05 * s), (0, 0, hip_z - .005 * s),
                     color=pat, rough=.82, bevel=.018, bevel_seg=3))      # gau ao
    if kind in ('curler', 'scarf'):                                       # ao ba ba hoa
        for i in range(9):
            a = i * 2.3
            body.append(ball(.028 * s, 10, 8,
                             (math.cos(a) * .15 * s, -.096 * s,
                              hip_z + .08 * s + (i % 4) * .1 * s),
                             scale=(1, .3, 1), color=pat, rough=.8))
    if kind == 'bald':                                                    # ao so mi: nep + cuc
        body.append(cube((.014 * s, .2 * s, .48 * s), (0, -.002 * s, (hip_z + sh_z) / 2),
                         color=pat, rough=.8, bevel=.004))
        for i in range(4):
            body.append(ball(.011 * s, 10, 8, (0, -.1 * s, hip_z + .1 * s + i * .12 * s),
                             scale=(1, .4, 1), color='#8d8d86', rough=.4))
    if kind == 'chain':                                                   # day chuyen vang
        body.append(tube([(-.075 * s, -.075 * s, sh_z - .02 * s),
                          (0, -.108 * s, sh_z - .13 * s),
                          (.075 * s, -.075 * s, sh_z - .02 * s)],
                         .008 * s, 8, 8, color=pat, rough=.25, metal=.9))
    body.append(cube((.4 * s, .2 * s, .085 * s), (0, 0, sh_z - .02 * s),
                     color=shirt, rough=.82, bevel=.035, bevel_seg=3))    # vai

    # co + dau
    body.append(cyl(.042 * s, .09 * s, 12, (0, 0, sh_z + .045 * s), color=skin, rough=.7))
    head = [ball(hr, 22, 16, (0, 0, head_z), scale=(1, .95, 1.1), color=skin, rough=.65)]
    head.append(ball(hr * .3, 12, 10, (0, -hr * .92, head_z - hr * .06),
                     scale=(.5, .6, .62), color=skin, rough=.65))          # mui
    for sd in (-1, 1):
        head.append(ball(hr * .125, 12, 10, (sd * hr * .4, -hr * .88, head_z + hr * .1),
                         scale=(1, .45, .95), color='#ffffff', rough=.3))
        head.append(ball(hr * .062, 10, 8, (sd * hr * .41, -hr * .96, head_z + hr * .1),
                         scale=(1, .5, 1.1), color='#231a14', rough=.25))
        head.append(ball(hr * .17, 12, 8, (sd * hr * .41, -hr * .84, head_z + hr * .33),
                         scale=(1, .22, .12), color=hair_c, rough=.9))     # long may
        head.append(ball(hr * .19, 12, 10, (sd * hr * .97, -hr * .05, head_z - hr * .02),
                         scale=(.5, .8, 1.1), color=skin, rough=.7))       # tai
    head.append(ball(hr * .26, 12, 8, (0, -hr * .88, head_z - hr * .44),
                     scale=(1, .35, .42), color='#9c5042', rough=.5))      # mieng
    head += hair(kind, hair_c, pat, 0, head_z, hr)
    head_o = join(head, 'head')
    set_origin(head_o, (0, 0, sh_z + .05 * s))

    root = join(body, 'who_' + key)
    head_o.parent = root
    head_o.matrix_parent_inverse = root.matrix_world.inverted()

    # hai canh tay, goc dat o khop vai
    for side, nm in ((-1, 'arm_r'), (1, 'arm_l')):
        x = side * .178 * s
        parts = [cyl(.042 * s, .26 * s, 12, (x, 0, sh_z - .15 * s), color=shirt, rough=.82,
                     bevel=.006),
                 ball(.047 * s, 14, 10, (x, 0, sh_z - .03 * s), color=shirt, rough=.82),
                 cyl(.036 * s, .24 * s, 12, (x, 0, sh_z - .4 * s), color=skin, rough=.7,
                     bevel=.005),
                 ball(.04 * s, 14, 10, (x, 0, sh_z - .28 * s), color=skin, rough=.7),
                 ball(.047 * s, 14, 10, (x, -.005 * s, sh_z - .54 * s),
                      scale=(.8, .55, 1.15), color=skin, rough=.7)]
        arm = join(parts, nm)
        set_origin(arm, (x, 0, sh_z - .03 * s))
        arm.parent = root
        arm.matrix_parent_inverse = root.matrix_world.inverted()
    return root


def kid():
    """Dua be nghich: thap, ao vang, dau to."""
    s, skin, shirt, hair_c = .62, '#e8b78f', '#f0b429', '#241a14'
    sh_z, hip_z, head_z, hr = 1.30 * s, .84 * s, 1.52 * s, .125 * s
    body = []
    for side in (-1, 1):
        x = side * .07 * s
        body.append(cyl(.055 * s, .66 * s, 10, (x, 0, .4 * s), color='#3f6fb0', rough=.88))
        body.append(ball(.058 * s, 12, 10, (x, 0, .73 * s), color='#3f6fb0', rough=.88))
        body.append(cube((.1 * s, .19 * s, .045 * s), (x, -.03 * s, .024 * s),
                         color='#d8d2c4', rough=.8, bevel=.016, bevel_seg=3))
    body.append(cube((.32 * s, .19 * s, .54 * s), (0, 0, (hip_z + sh_z) / 2 + .02 * s),
                     color=shirt, rough=.85, bevel=.05, bevel_seg=4))
    body.append(cyl(.04 * s, .08 * s, 10, (0, 0, sh_z + .05 * s), color=skin, rough=.7))
    body.append(cube((.37 * s, .2 * s, .08 * s), (0, 0, sh_z - .02 * s), color=shirt,
                     rough=.85, bevel=.03, bevel_seg=3))
    body.append(cube((.29 * s, .18 * s, .14 * s), (0, 0, hip_z - .05 * s),
                     color='#3f6fb0', rough=.88, bevel=.028, bevel_seg=3))
    head = [ball(hr, 20, 14, (0, 0, head_z), scale=(1, .95, 1.05), color=skin, rough=.65),
            ball(hr * 1.03, 20, 14, (0, .015, head_z + hr * .3), scale=(1, 1, .72),
                 color=hair_c, rough=.9),
            ball(hr * .95, 16, 12, (0, -hr * .6, head_z + hr * .5), scale=(1, .6, .3),
                 color=hair_c, rough=.9),
            ball(hr * .28, 12, 10, (0, -hr * .9, head_z - hr * .08), scale=(.5, .6, .6),
                 color=skin, rough=.65)]
    for sd in (-1, 1):
        head.append(ball(hr * .13, 10, 8, (sd * hr * .38, -hr * .94, head_z + hr * .1),
                         scale=(1, .5, 1), color='#231a14', rough=.25))
    head.append(ball(hr * .24, 12, 8, (0, -hr * .9, head_z - hr * .4), scale=(1, .35, .5),
                     color='#9c5042', rough=.5))
    head_o = join(head, 'head')
    set_origin(head_o, (0, 0, sh_z + .05 * s))
    root = join(body, 'who_kid')
    head_o.parent = root
    head_o.matrix_parent_inverse = root.matrix_world.inverted()
    for side, nm in ((-1, 'arm_r'), (1, 'arm_l')):
        x = side * .17 * s
        parts = [cyl(.038 * s, .22 * s, 10, (x, 0, sh_z - .13 * s), color=shirt, rough=.85),
                 ball(.043 * s, 12, 10, (x, 0, sh_z - .03 * s), color=shirt, rough=.85),
                 cyl(.032 * s, .24 * s, 10, (x, 0, sh_z - .36 * s), color=skin, rough=.7),
                 ball(.042 * s, 12, 10, (x, 0, sh_z - .5 * s), scale=(.8, .55, 1.1),
                      color=skin, rough=.7)]
        arm = join(parts, nm)
        set_origin(arm, (x, 0, sh_z - .03 * s))
        arm.parent = root
        arm.matrix_parent_inverse = root.matrix_world.inverted()
    return root


if __name__ == '__main__':
    clear()
    for k in WHO:
        person(k)
    kid()
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                       'assets', 'people.glb')
    export(out)
