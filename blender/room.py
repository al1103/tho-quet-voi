"""Chi tiet trang tri phong -> assets/room.glb

Tuong chinh (z=0) la san choi, tuyet doi khong dat gi che no.
Chi bay do o hai vach ben (x = +-1.3) va tren tran (y=2.8), tu z=0.5 tro ra:
cang xa tuong thi cang dat ra ria man hinh nen khong vuong tay nguoi choi.

Blender: Z len, -Y ra phia nguoi choi. Sau khi xuat GLB thi
Blender Z -> three Y (cao), Blender -Y -> three Z (xa tuong).
Nen o day: X = ngang phong, Y = do sau (am la ve phia camera), Z = cao.
"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

R = math.radians
WX = 1.3          # nua be ngang phong
CH = 2.8          # cao tran


def build():
    p = []
    for sx in (-1, 1):
        x = sx * (WX - .012)
        # chan tuong hai vach ben
        p.append(cube((.028, 3.9, .105), (x, -2.0, .052), color='#6b4a33', rough=.8,
                      bevel=.004))
        p.append(cube((.034, 3.9, .016), (x, -2.0, .106), color='#8a6243', rough=.75,
                      bevel=.003))
        # duong day dien noi chay doc tuong
        p.append(cyl(.012, 3.6, 8, (x - sx * .012, -1.9, 2.32), rot=(R(90), 0, 0),
                     color='#e6e2d6', rough=.6, bevel=.002))
        for k in range(7):
            p.append(cube((.03, .022, .03), (x - sx * .014, -.45 - k * .52, 2.32),
                          color='#cfc9bb', rough=.6, bevel=.003))

    # o cam va cong tac bakelite tren vach trai
    x = -(WX - .03)
    p.append(cube((.022, .085, .12), (x, -1.15, 1.28), color='#e9e3d2', rough=.5, bevel=.006))
    p.append(cube((.012, .05, .05), (x + .016, -1.15, 1.3), color='#f7f3e6', rough=.4, bevel=.004))
    p.append(cyl(.012, .5, 8, (x + .004, -1.15, 1.9), rot=(R(90), 0, 0), color='#e6e2d6',
                 rough=.6, bevel=.002))

    # lich bloc treo vach phai
    x = WX - .03
    p.append(cube((.014, .17, .25), (x, -1.45, 1.62), color='#d8402a', rough=.7, bevel=.006))
    p.append(cube((.016, .15, .15), (x - .004, -1.45, 1.57), color='#f6f1e0', rough=.8,
                  bevel=.004))
    p.append(cube((.016, .035, .035), (x - .004, -1.45, 1.72), color='#1f5a60', rough=.6,
                  bevel=.003))
    p.append(tube([(x, -1.45, 1.75), (x - .01, -1.45, 1.86), (x, -1.45, 1.95)], .004, 6, 6,
                  color='#8a8378', rough=.5))

    # dam tran, dat xa tuong nen chi lo ra o mep tren man hinh
    for y in (-2.35, -3.5):
        p.append(cube((2.6, .105, .075), (0, y, CH - .04), color='#c3b9a4', rough=.9,
                      bevel=.006))
    # den tuyp + mang treo
    y = -2.85
    p.append(cube((.9, .075, .055), (0, y, CH - .085), color='#dcd7c8', rough=.6, bevel=.005))
    p.append(cyl(.019, .84, 12, (0, y, CH - .125), rot=(0, R(90), 0), color='#f6f4ea',
                 rough=.25, bevel=0))
    for sx in (-1, 1):
        p.append(cube((.04, .055, .045), (sx * .43, y, CH - .125), color='#b9b2a2',
                      rough=.5, bevel=.004))
        p.append(cyl(.006, .055, 6, (sx * .2, y, CH - .058), color='#9a9486', rough=.5,
                     bevel=0))

    # moc ao sau lung nguoi choi, gan ria khung hinh
    x = -(WX - .02)
    p.append(cube((.026, .5, .07), (x, -3.2, 1.72), color='#7a4a1e', rough=.8, bevel=.005))
    for k in (-.16, 0, .16):
        p.append(tube([(x + .01, -3.2 + k, 1.72), (x + .055, -3.2 + k, 1.70),
                       (x + .06, -3.2 + k, 1.75)], .007, 6, 6, color='#b0a89a',
                      rough=.4, metal=.5))
    return join(p, 'room')


if __name__ == '__main__':
    clear()
    build()
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                       'assets', 'room.glb')
    export(out)
