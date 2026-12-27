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
TAU = math.pi * 2
WX = 1.3          # nua be ngang phong
CH = 2.8          # cao tran


def decor():
    """Đồ treo, đồ thờ trên hai vách. Y = -(khoảng cách tới tường đang quét).

    Gần tường thì phải mỏng, nếu không sẽ che mép tường: cách .3 m dày tối đa 5 cm,
    cách 1 m trở ra mới được nhô 20 cm.
    """
    p = []
    L, Rt = -WX, WX

    def on(side, y, z, depth, w, h, color, rough=.7, off=0.0, bevel=.004):
        """Hộp áp vào vách side, nhô ra depth."""
        x = side - math.copysign(off + depth / 2, side)
        p.append(cube((depth, w, h), (x, y, z), color=color, rough=rough, bevel=bevel))

    def knob(side, y, z, off, r, color, rough=.4, metal=0.0, scale=(1, 1, 1)):
        p.append(ball(r, 12, 8, (side - math.copysign(off, side), y, z), scale=scale, color=color, rough=rough, metal=metal))

    # ---- bàn thờ (vách trái) ----
    y, z = -1.75, 1.72
    on(L, y, z, .17, .5, .028, '#6e2f1a', .45)                       # mặt bàn
    on(L, y, z - .022, .175, .52, .012, '#c9963c', .35)              # nẹp vàng
    on(L, y, z - .075, .006, .5, .09, '#b32014', .8, off=.17)        # diềm vải đỏ
    for k in range(-5, 6):
        knob(L, y + k * .044, z - .125, .173, .009, '#e8b43c', .35)
    for dy in (-.19, .19):
        p.append(cube((.13, .024, .024), (L + .07, y + dy, z - .08), rot=(0, R(38), 0), color='#5a2614', rough=.6))
    on(L, y, z + .2, .012, .26, .3, '#8a5a22', .5)                   # khung ảnh thờ
    on(L, y, z + .2, .006, .21, .25, '#e9ddc0', .8, off=.012)
    knob(L, y, z + .23, .02, .045, '#7a5a44', .9, scale=(.12, 1, 1.2))
    on(L, y, z + .15, .006, .12, .07, '#3a3a44', .9, off=.018)
    x = L + .1
    p.append(lathe([(0, 0), (.028, 0), (.048, .045), (.042, .062), (.05, .07), (0, .068)], 20, loc=(x, y, z + .016), color='#e9eef2', rough=.15))
    p.append(torus(.045, .004, 24, 6, (x, y, z + .052), color='#2456a6', rough=.2))
    for k, (dx, dy) in enumerate(((0, 0), (.012, .015), (-.01, -.016))):
        p.append(cyl(.0024, .13, 6, (x + dx, y + dy, z + .14), color='#b0442a', rough=.8, bevel=0))
        p.append(ball(.0045, 8, 6, (x + dx, y + dy, z + .208), color='#ff8a30', rough=.4))
    for dy in (-.2, .2):                                             # đèn thờ đỏ
        p.append(cyl(.022, .02, 14, (x, y + dy, z + .025), color='#c9963c', rough=.3, metal=.6))
        p.append(cyl(.012, .07, 12, (x, y + dy, z + .07), color='#d8361c', rough=.4))
        p.append(ball(.017, 12, 10, (x, y + dy, z + .12), scale=(1, 1, 1.35), color='#ff5a2a', rough=.2))
    p.append(cyl(.06, .012, 20, (x + .01, y + .11, z + .022), color='#e9eef2', rough=.15))   # dĩa trái cây
    for dx, dy, dz, c in ((-.015, -.018, 0, '#f2921e'), (.02, .006, 0, '#f2921e'), (-.012, .024, 0, '#c8302a'), (.0, .0, .032, '#f2921e')):
        p.append(ball(.024, 12, 10, (x + .01 + dx, y + .11 + dy, z + .052 + dz), color=c, rough=.45))
    p.append(tube([(x - .03, y - .13, z + .03), (x, y - .11, z + .065), (x + .035, y - .085, z + .032)], .013, 8, 6, color='#e8c832', rough=.5))

    # ---- cầu dao + đồng hồ điện (vách trái, gần tường) ----
    on(L, -.62, 1.86, .035, .2, .26, '#4a3a2a', .7)
    on(L, -.62, 1.86, .012, .16, .22, '#d9d2c0', .5, off=.035)
    on(L, -.62, 1.9, .006, .1, .06, '#1c2a2e', .2, off=.047)
    for k in range(4):
        on(L, -.67 + k * .034, 1.9, .004, .022, .03, '#f4f0e4', .4, off=.053)
    for dy in (-.035, .035):
        on(L, -.62 + dy, 1.8, .03, .028, .07, '#1c1c20', .35, off=.047)
    for dy, c in ((-.05, '#c8302a'), (0, '#2a5a9a'), (.05, '#d9d2c0')):      # dây điện chạy lên trần
        p.append(tube([(L + .02, -.62 + dy, 1.99), (L + .016, -.62 + dy * .6, 2.15), (L + .014, -.6 + dy * .3, 2.32)], .005, 6, 6, color=c, rough=.5))

    # ---- chổi chà + ki hốt rác dựng góc (vách trái, xa tường) ----
    p.append(tube([(L + .16, -2.3, .06), (L + .025, -2.28, 1.2)], .012, 8, 4, color='#b98a4e', rough=.6))
    for i in range(22):
        a = i * 2.39
        r = .045 * math.sqrt((i + .5) / 22)
        p.append(tube([(L + .155, -2.3, .11), (L + .17 + math.cos(a) * r, -2.3 + math.sin(a) * r * 1.5, .004)], .004, 6, 2, color='#8a6a32', rough=.9))
    p.append(torus(.022, .006, 14, 6, (L + .152, -2.3, .11), color='#c8402b', rough=.5))

    # ---- nón lá (vách phải) ----
    p.append(cone(.19, .004, .11, 36, (Rt - .062, -.95, 1.62), rot=(0, R(-90), 0), color='#e8d8a0', rough=.8))
    for r, d in ((.17, .013), (.13, .036), (.09, .059), (.05, .082)):
        p.append(torus(r, .0028, 36, 5, (Rt - .007 - d, -.95, 1.62), rot=(0, R(90), 0), color='#b89a5a', rough=.8))
    p.append(tube([(Rt - .03, -1.04, 1.52), (Rt - .05, -.95, 1.36), (Rt - .03, -.86, 1.52)], .006, 6, 8, color='#c23a6a', rough=.6))
    knob(Rt, -.95, 1.83, .012, .012, '#6e6258', .3, .6)

    # ---- liễn đỏ chữ vàng (vách phải, sát tường nên mỏng) ----
    on(Rt, -.45, 1.7, .012, .17, .62, '#b32014', .8)
    for dz in (-.33, .33):
        p.append(cyl(.014, .2, 10, (Rt - .016, -.45, 1.7 + dz), rot=(R(90), 0, 0), color='#c9963c', rough=.35))
    for dz in (.18, 0, -.18):
        on(Rt, -.45, 1.7 + dz, .004, .1, .012, '#f0c04a', .3, off=.012)
        on(Rt, -.45, 1.7 + dz - .045, .004, .085, .012, '#f0c04a', .3, off=.012)
        on(Rt, -.45, 1.7 + dz - .022, .004, .012, .085, '#f0c04a', .3, off=.012)
        on(Rt, -.42, 1.7 + dz + .035, .004, .04, .012, '#f0c04a', .3, off=.012)

    # ---- quạt treo tường (vách phải) ----
    y, z = -1.75, 2.06
    on(Rt, y, z - .08, .025, .07, .14, '#dfe6e8', .4)
    p.append(cyl(.018, .09, 12, (Rt - .06, y, z - .04), rot=(0, R(-55), 0), color='#dfe6e8', rough=.4))
    p.append(cyl(.05, .07, 18, (Rt - .11, y, z), rot=(0, R(90), 0), color='#4fa3b8', rough=.4))
    for r in (.16, .115, .07):
        p.append(torus(r, .0035, 30, 5, (Rt - .165, y, z), rot=(0, R(90), 0), color='#e6ecee', rough=.3))
    for i in range(10):
        p.append(cube((.004, .004, .32), (Rt - .165, y, z), rot=(i * math.pi / 10, 0, 0), color='#e6ecee', rough=.3, bevel=0))
    for i in range(3):
        a = i * TAU / 3
        p.append(ball(.06, 12, 8, (Rt - .145, y + math.sin(a) * .07, z + math.cos(a) * .07), scale=(.12, .8, 1), color='#4fa3b8', rough=.35))
    p.append(tube([(Rt - .02, y, z - .14), (Rt - .014, y + .03, z - .34), (Rt - .014, y, z - .52)], .0035, 6, 8, color='#dfe6e8', rough=.6))

    # ---- khung ảnh gia đình (vách phải) ----
    for y, z, w, h, sky in ((-2.3, 1.78, .2, .26, '#8ab8c8'), (-2.58, 1.62, .24, .18, '#e8b07a'), (-2.57, 1.9, .18, .2, '#a8c090')):
        on(Rt, y, z, .02, w, h, '#7a4a1e', .45)
        on(Rt, y, z, .005, w - .04, h - .04, '#f4eedc', .8, off=.02)
        on(Rt, y, z, .004, w - .075, h - .075, sky, .8, off=.025)
        for k in (-1, 0, 1):
            knob(Rt, y + k * (w - .09) / 3, z + .005 - abs(k) * .008, .03, .016, '#d9a078', .8, scale=(.2, 1, 1.1))
            on(Rt, y + k * (w - .09) / 3, z - .032, .004, .032, .035, ('#2f5d63', '#a8321f', '#4a3a6a')[k + 1], .9, off=.028)

    # ---- phào chỉ nối vách với trần ----
    for side in (L, Rt):
        on(side, -2.0, CH - .03, .03, 3.9, .06, '#e6dfcf', .9)
        on(side, -2.0, CH - .075, .016, 3.9, .02, '#cfc6b0', .9)
    return p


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
    p += decor()
    return join(p, 'room')


if __name__ == '__main__':
    clear()
    build()
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                       'assets', 'room.glb')
    export(out)
