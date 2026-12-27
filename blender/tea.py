"""Quán trà đá vỉa hè -> assets/tea.glb (cảnh nghỉ giải lao, xem teabreak.js)

Nhân vật và đồ đạc đều tự dựng, không lấy mẫu từ đâu.

Node gốc (JS dựa đúng các tên này):
  tea_static                       vỉa hè, đường, nhà ống, cây, hàng nước... (không cử động)
  pt_body, pt_head                 anh/chị thợ vôi ngồi ghế nhựa (gốc đầu ở cổ)
    pt_eyes, pt_eyes_happy         con của pt_head, JS đổi qua lại
    pt_mouth, pt_mouth_open
  pt_upper_r, pt_fore_r, pt_upper_l, pt_fore_l
                                   tay dựng thẳng xuống từ gốc toạ độ, JS tự đặt vai và khuỷu
  sl_body, sl_head, sl_arm         cô bán nước và cái quạt nan (gốc tay ở vai)
  kettle                           ấm trà nhôm (gốc ở đáy, vòi hướng -X)
  dog                              con Vàng nằm ngủ (gốc ở bụng)
  bike                             xe máy chạy ngoài đường (đầu xe hướng +X)

Trục như mọi model khác: Z lên, -Y là phía người chơi nhìn vào.
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Quaternion
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import clear, export, join, mat, cube, cyl, lathe, tube

R = math.radians
TAU = math.tau
rnd = random.Random(7)


# ---------- mesh ----------
def obj(verts, faces, color, smooth=True):
    me = bpy.data.meshes.new('m')
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(mat(color, .8))
    o = bpy.data.objects.new('p', me)
    bpy.context.collection.objects.link(o)
    return o


def loft(rings, color, smooth=True, cap=True):
    n = len(rings[0])
    verts = [v for r in rings for v in r]
    faces = []
    for i in range(len(rings) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces.append((a, b, b + n, a + n))
    if cap:
        faces.append(tuple(range(n))[::-1])
        faces.append(tuple(range((len(rings) - 1) * n, len(rings) * n)))
    return obj(verts, faces, color, smooth)


def ell(c, r, color, rot=None, seg=12, ring=8):
    c, q = Vector(c), rot or Quaternion()
    rings = []
    for i in range(ring + 1):
        lat = -math.pi / 2 + math.pi * i / ring
        cl = max(math.cos(lat), .06)
        rings.append([c + q @ Vector((r[0] * cl * math.cos(TAU * k / seg), r[1] * cl * math.sin(TAU * k / seg),
                                      r[2] * math.sin(lat))) for k in range(seg)])
    return loft(rings, color)


def capsule(p1, p2, r1, r2, color, seg=10):
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    L = d.length
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    spec = [(-r1 * .95, r1 * .3), (-r1 * .6, r1 * .8), (0, r1), (L * .5, (r1 + r2) / 2), (L, r2),
            (L + r2 * .6, r2 * .8), (L + r2 * .95, r2 * .3)]
    return loft([[p1 + q @ Vector((r * math.cos(TAU * k / seg), r * math.sin(TAU * k / seg), z))
                  for k in range(seg)] for z, r in spec], color)


def body(profile, depth, color, seg=18, c=(0, 0), lean=0.0, z0=0.0):
    """Khối tròn dẹt: [(z, bán kính ngang)], lean = đổ về sau (+Y) theo chiều cao tính từ z0."""
    return loft([[Vector((c[0] + r * math.cos(TAU * k / seg), c[1] + (z - z0) * lean + r * depth * math.sin(TAU * k / seg), z))
                  for k in range(seg)] for z, r in profile], color)


def box(size, loc, color, rot=(0, 0, 0), bevel=0.0):
    return cube(size, loc, rot=rot, color=color, bevel=bevel, bevel_seg=1)


def quad(pts, color):
    """Một mặt phẳng, luôn lật cho quay lên trời hoặc về phía người chơi (-Y)."""
    a, b, c = Vector(pts[0]), Vector(pts[1]), Vector(pts[2])
    n = (b - a).cross(c - a)
    me = bpy.data.meshes.new('q')
    order = list(range(len(pts)))
    if n.z - n.y < 0:
        order.reverse()
    me.from_pydata([tuple(v) for v in pts], [], [order])
    me.update()
    me.materials.append(mat(color, .8))
    o = bpy.data.objects.new('p', me)
    bpy.context.collection.objects.link(o)
    return o


def slab(pts, off, color):
    """Miếng mỏng có bề dày (khối kín) để viền đen không ăn mất mặt trước."""
    n = len(pts)
    a = [Vector(v) for v in pts]
    return loft([a, [v + Vector(off) for v in a]], color, False)


def cylz(r, h, loc, color, seg=10, rot=(0, 0, 0), smooth=True):
    return cyl(r, h, seg, loc, rot=rot, color=color, bevel=0.0, smooth=smooth)


def stick(p1, p2, r, color, seg=6):
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    o = cylz(r, d.length, (p1 + p2) / 2, color, seg)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = q
    return o


def apply_all(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)


def node(objs, name, origin=(0, 0, 0), parent=None):
    """Gộp lại thành một node có gốc ở `origin` (toạ độ thế giới)."""
    o = join(objs, name)
    apply_all([o])
    o.data.transform(__import__('mathutils').Matrix.Translation(-Vector(origin)))
    o.location = Vector(origin)
    if parent:
        bpy.context.view_layer.update()
        o.parent = parent
        o.matrix_parent_inverse.identity()
        o.location = Vector(origin) - parent.location
    return o


# =====================================================================
#  CẢNH TĨNH
# =====================================================================
def ground(p):
    # gạch vỉa hè: ô vuông xen màu, lâu lâu một viên vỡ sẫm
    cols = ['#b9a58c', '#c4b198', '#ad9a84', '#bca489']
    s = .25
    for ix in range(-20, 20):
        for iy in range(-13, 6):
            x, y = ix * s, iy * s
            c = cols[(ix + iy * 2 + (ix * iy) % 3) % 4]
            if rnd.random() < .035:
                c = '#96826e'
            g = .006
            p.append(quad([(x + g, y + g, 0), (x + s - g, y + g, 0), (x + s - g, y + s - g, 0), (x + g, y + s - g, 0)], c))
    p.append(quad([(-6, -4, -.004), (6, -4, -.004), (6, 1.5, -.004), (-6, 1.5, -.004)], '#8d7a66'))
    # bó vỉa sơn vàng đen
    for i in range(-20, 20):
        p.append(box((.29, .12, .09), (i * .3 + .15, 1.56, -.03), '#e8b526' if i % 2 else '#3c3a38'))
    # lòng đường, vạch kẻ
    p.append(quad([(-9, 1.62, -.085), (9, 1.62, -.085), (9, 4.5, -.085), (-9, 4.5, -.085)], '#5d5f63'))
    for i in range(-8, 9):
        p.append(quad([(i * .95, 3.04, -.082), (i * .95 + .5, 3.04, -.082), (i * .95 + .5, 3.11, -.082), (i * .95, 3.11, -.082)], '#e9e4d3'))
    p.append(box((18, .7, .12), (0, 4.85, -.04), '#a99984'))
    # lá rụng, vỏ hướng dương, nắp chai
    for _ in range(55):
        x, y = rnd.uniform(-1.8, 1.8), rnd.uniform(-1.1, 1.2)
        a, l = rnd.uniform(0, TAU), rnd.uniform(.018, .042)
        u, v = Vector((math.cos(a), math.sin(a), 0)) * l, Vector((-math.sin(a), math.cos(a), 0)) * l * .45
        c = Vector((x, y, .004 + rnd.random() * .002))
        p.append(quad([c - u, c - v, c + u, c + v], rnd.choice(['#c98f2d', '#8a9a3a', '#b4632a', '#d8b04a'])))
    for _ in range(26):
        x, y = rnd.gauss(-.05, .2), rnd.gauss(-.4, .14)
        p.append(ell((x, y, .006), (.012, .007, .004), rnd.choice(['#2f2a26', '#e7dfc8']), Quaternion((0, 0, 1), rnd.uniform(0, 3)), 5, 3))


def stool(p, x, y, color, dark, h=.29, rz=0.0):
    q = Quaternion((0, 0, 1), rz)

    def at(dx, dy, z):
        return tuple(Vector((x, y, z)) + q @ Vector((dx, dy, 0)))
    p.append(box((.27, .27, .03), at(0, 0, h - .015), color, rot=(0, 0, rz), bevel=.01))
    p.append(box((.12, .05, .004), at(0, 0, h + .001), dark, rot=(0, 0, rz)))
    for a in (-1, 1):
        for b in (-1, 1):
            p.append(stick(at(a * .13, b * .13, 0), at(a * .105, b * .105, h - .02), .019, color, 6))
    for a in (-1, 1):
        p.append(box((.23, .014, .045), at(0, a * .112, h - .055), dark, rot=(0, 0, rz)))
        p.append(box((.014, .23, .045), at(a * .112, 0, h - .055), dark, rot=(0, 0, rz)))


def table(p):
    """Bàn nhựa thấp mặt tròn góc, chân choãi."""
    top = .36
    p.append(box((.46, .32, .028), (0, -.2, top - .014), '#2f7fc4', bevel=.02))
    p.append(box((.40, .26, .004), (0, -.2, top + .001), '#4296d8'))
    for a in (-1, 1):
        for b in (-1, 1):
            p.append(stick((a * .215, -.2 + b * .145, 0), (a * .18, -.2 + b * .11, top - .02), .018, '#2a6fae', 6))
    p.append(box((.38, .012, .03), (0, -.33, top - .045), '#2a6fae'))
    # đĩa hướng dương
    p.append(lathe([(0, 0), (.055, 0), (.078, .016), (.07, .018), (.05, .006), (0, .008)], 16, (.11, -.22, top), color='#f4f1e6'))
    for _ in range(38):
        a, r = rnd.uniform(0, TAU), rnd.random() ** .5 * .048
        p.append(ell((.11 + math.cos(a) * r, -.22 + math.sin(a) * r, top + .013 + (.048 - r) * .25), (.012, .006, .004),
                     rnd.choice(['#2f2a26', '#2f2a26', '#5a5048']), Quaternion((0, 0, 1), rnd.uniform(0, 3)), 5, 3))
    # kẹo lạc trên giấy
    p.append(box((.1, .08, .003), (.13, -.1, top + .003), '#f6ecd0', rot=(0, 0, R(12))))
    for i, (dx, dy) in enumerate([(-.02, -.01), (.022, .008)]):
        p.append(box((.055, .028, .018), (.13 + dx, -.1 + dy, top + .014), '#d9a94e', rot=(0, 0, R(20 - i * 45)), bevel=.004))
        for _ in range(5):
            p.append(ell((.13 + dx + rnd.uniform(-.018, .018), -.1 + dy + rnd.uniform(-.008, .008), top + .024), (.006, .006, .004), '#8a4f24', seg=5, ring=3))


def jar(p, x, y, z, fill, lid):
    p.append(lathe([(0, 0), (.055, 0), (.062, .012), (.062, .11), (.045, .128), (0, .128)], 14, (x, y, z), color='#cfe6e4', rough=.15))
    p.append(cylz(.048, .026, (x, y, z + .14), lid, 14))
    for i in range(16):
        a = i * 2.4
        p.append(ell((x + math.cos(a) * .045, y - abs(math.sin(a)) * .046 - .004, z + .02 + (i % 5) * .02), (.02, .019, .016), fill, seg=5, ring=3))


def stall(p):
    """Chõng nước: phích, khay ly úp, lọ kẹo, thùng đá."""
    top = .42
    cx, cy = .66, .36
    p.append(box((.64, .36, .035), (cx, cy, top - .018), '#8a5a32', bevel=.008))
    for i in range(1, 4):
        p.append(box((.64, .006, .003), (cx, cy - .18 + i * .09, top + .001), '#6a4022'))
    for a in (-1, 1):
        for b in (-1, 1):
            p.append(stick((cx + a * .29, cy + b * .15, 0), (cx + a * .28, cy + b * .14, top - .03), .022, '#6a4022', 6))
    p.append(box((.6, .016, .05), (cx, cy - .15, .16), '#6a4022'))
    # khăn kẻ rủ trước mặt bàn
    for i in range(8):
        for k in range(2):
            p.append(box((.07, .006, .055), (cx - .245 + i * .07, cy - .186, top - .04 - k * .055),
                         '#d8361c' if (i + k) % 2 else '#fff3dc'))
    # phích Rạng... phích đỏ hoa
    bx, by = .9, .44
    p.append(lathe([(0, 0), (.062, 0), (.064, .02), (.064, .2), (.05, .225), (.03, .235), (.03, .26), (0, .262)], 16, (bx, by, top), color='#d3332a', rough=.35))
    for z in (.022, .196):
        p.append(lathe([(.065, 0), (.067, .006), (.065, .012)], 16, (bx, by, top + z), color='#e9e4d8'))
    p.append(tube([(bx + .055, by, top + .19), (bx + .105, by, top + .16), (bx + .06, by, top + .07)], .009, 6, 4, color='#c9ced0'))
    for k in range(5):
        a = k * TAU / 5
        p.append(ell((bx + math.cos(a) * .02, by - .064, top + .11 + math.sin(a) * .02), (.014, .004, .014), '#f6c6d0', seg=8, ring=4))
    p.append(ell((bx, by - .066, top + .11), (.01, .004, .01), '#f2c024', seg=8, ring=4))
    # khay ly úp
    p.append(box((.2, .14, .012), (.66, .45, top + .006), '#b9c2c6', bevel=.004))
    for i in range(3):
        for k in range(2):
            p.append(lathe([(.031, 0), (.026, .085), (0, .087)], 10, (.595 + i * .065, .418 + k * .064, top + .012), color='#bfe0dc', rough=.1))
    jar(p, .62, .27, top, '#d9a94e', '#d3332a')
    jar(p, .77, .29, top, '#9a3b4a', '#2f8a5a')
    # chùm chuối treo đầu bàn
    for i in range(6):
        a = R(-50 + i * 20)
        p.append(tube([(.97, .22, .4), (.97 + math.sin(a) * .035, .2, .34), (.97 + math.sin(a) * .06, .195, .27)], .014, 6, 4, color='#f2c531'))
    p.append(cylz(.012, .05, (.97, .22, .42), '#6a7a2a', 6))
    # thùng đá xanh nắp trắng, cục đá lạnh bên trên
    p.append(box((.27, .2, .24), (1.14, .14, .12), '#1f7fb8', bevel=.022))
    p.append(box((.29, .22, .05), (1.14, .14, .262), '#f2f4f2', bevel=.015))
    p.append(box((.12, .012, .03), (1.14, .03, .262), '#c9ced0'))
    p.append(box((.16, .004, .07), (1.14, .038, .13), '#f4f8fa'))
    for dx in (-.04, .04):
        p.append(box((.02, .006, .045), (1.14 + dx, .035, .13), '#4fb6dc', rot=(0, R(35), 0)))


def tree(p):
    x, y = -.82, .72
    pts = [(x, y, 0), (x - .03, y + .02, .6), (x + .02, y + .03, 1.25), (x - .02, y + .02, 1.95)]
    for (a, b), (ra, rb) in zip(zip(pts, pts[1:]), [(.12, .095), (.095, .085), (.085, .06)]):
        p.append(capsule(a, b, ra, rb, '#7d5a3c', 9))
    for k in range(7):
        a = k * TAU / 7
        p.append(capsule((x, y, .06), (x + math.cos(a) * .2, y + math.sin(a) * .16, .0), .045, .02, '#6f4e33', 6))
    for a, b in [((x, y, 1.5), (x + .55, y - .05, 2.05)), ((x, y, 1.75), (x - .6, y + .1, 2.25)), ((x, y, 1.9), (x + .25, y + .25, 2.45))]:
        p.append(capsule(a, b, .045, .02, '#7d5a3c', 7))
    # ô gốc cây
    for k in range(14):
        a = k * TAU / 14
        p.append(box((.11, .05, .045), (x + math.cos(a) * .25, y + math.sin(a) * .2, .02), '#9a9690', rot=(0, 0, a + R(90))))
    greens = ['#3f8a3c', '#549c3e', '#347a3c', '#6cac42']
    blobs = [(-.95, .75, 2.35, .42), (-.45, .6, 2.3, .36), (-1.4, .7, 2.2, .34), (-.1, .65, 2.2, .26), (-.7, .9, 2.65, .38),
             (-1.15, .55, 2.6, .3), (-.3, .85, 2.55, .3), (.22, .62, 2.3, .2), (-1.75, .8, 2.45, .3)]
    for i, (bx, by, bz, r) in enumerate(blobs):
        p.append(ell((bx, by, bz), (r, r * .8, r * .62), greens[i % 4], seg=10, ring=6))
        for k in range(16):                                   # lá lởm chởm quanh tán
            a, e = rnd.uniform(0, TAU), rnd.uniform(-.9, .5)
            c = Vector((bx + math.cos(a) * math.cos(e) * r, by - abs(math.sin(a)) * math.cos(e) * r * .8, bz + math.sin(e) * r * .62))
            p.append(ell(c, (.085, .035, .05), greens[(i + k) % 4], Quaternion((0, 1, 0), rnd.uniform(-1.2, 1.2)), 5, 3))
    # hoa phượng lác đác
    for _ in range(46):
        bx, by, bz, r = rnd.choice(blobs)
        a, e = rnd.uniform(0, TAU), rnd.uniform(-.7, .9)
        p.append(ell((bx + math.cos(a) * math.cos(e) * r, by - abs(math.sin(a)) * math.cos(e) * r * .86, bz + math.sin(e) * r * .66),
                     (.03, .025, .025), rnd.choice(['#e8482a', '#f26a2a']), seg=5, ring=3))
    # dây treo biển (biển vẽ chữ trong JS)
    for dx in (-.19, .19):
        p.append(stick((-.55 + dx, .6, 1.31), (-.55 + dx * .55, .63, 2.12), .004, '#3a2a1a', 4))
    # lồng chim treo cành
    lx, ly, lz = .06, .6, 1.72
    p.append(stick((lx, ly, lz + .17), (lx + .02, ly, 2.14), .004, '#3a2a1a', 4))
    p.append(cylz(.1, .018, (lx, ly, lz - .09), '#8a5a32', 14))
    for k in range(14):
        a = k * TAU / 14
        p.append(tube([(lx + math.cos(a) * .095, ly + math.sin(a) * .095, lz - .08), (lx + math.cos(a) * .09, ly + math.sin(a) * .09, lz + .07), (lx, ly, lz + .17)], .0032, 4, 2, color='#c99a54'))
    for z, r in ((-.02, .096), (.07, .09)):
        for k in range(14):
            a, b = k * TAU / 14, (k + 1) * TAU / 14
            p.append(stick((lx + math.cos(a) * r, ly + math.sin(a) * r, lz + z), (lx + math.cos(b) * r, ly + math.sin(b) * r, lz + z), .0035, '#8a5a32', 4))
    p.append(ell((lx, ly, lz - .02), (.04, .03, .032), '#f2a024', seg=8, ring=6))
    p.append(ell((lx - .03, ly - .008, lz + .012), (.024, .022, .022), '#2b2420', seg=8, ring=6))
    p.append(ell((lx - .056, ly - .01, lz + .01), (.012, .006, .006), '#e8761a', seg=5, ring=4))


def painter_gear(p):
    """Thùng vôi và chổi đót của thợ, dựng cạnh gốc cây."""
    x, y = -.56, .06
    p.append(lathe([(0, 0), (.105, 0), (.13, .25), (.14, .25), (.14, .265), (.122, .265), (.112, .22), (0, .22)], 18, (x, y, 0), color='#e8e6dd'))
    p.append(lathe([(.1165, .09), (.1265, .19)], 18, (x, y, 0), color='#b32509'))
    p.append(cylz(.112, .006, (x, y, .222), '#fbfaf4', 18))
    p.append(tube([(x - .135, y, .25), (x - .09, y - .11, .19), (x + .09, y - .11, .19), (x + .135, y, .25)], .005, 5, 6, color='#80888b'))
    for k in range(7):                                        # vôi chảy trên thành thùng
        a = R(-160 + k * 24)
        h = rnd.uniform(.03, .1)
        p.append(capsule((x + math.cos(a) * .139, y + math.sin(a) * .139, .255), (x + math.cos(a) * .128, y + math.sin(a) * .128, .255 - h), .011, .007, '#fbfaf4', 6))
    top, foot = Vector((-.66, .52, .98)), Vector((-.44, -.02, .2))
    d = (top - foot).normalized()
    p.append(stick(foot + d * .05, top, .013, '#b98a4e', 7))
    for i in range(3):
        c = foot + d * (.02 + i * .018)
        p.append(stick(c, c + d * .012, .028, '#c8402b', 8))
    for i in range(46):
        a, r = i * 2.4, (i % 9) / 9
        e = Vector((-.385 + math.cos(a) * r * .09, -.11 + math.sin(a) * r * .06, .008 + .03 * rnd.random()))
        p.append(stick(foot + d * .03, e, .0042, '#c9a04a' if i % 3 else '#fbf6e4', 3))


def dep(p, x, y, rz, strap='#3b7fc4'):
    q = Quaternion((0, 0, 1), rz)
    p.append(box((.09, .19, .022), (x, y, .012), '#e7dcae', rot=(0, 0, rz), bevel=.02))
    for i in range(3):
        for k in range(5):
            o = q @ Vector((-.025 + i * .025, -.06 + k * .03, 0))
            p.append(cylz(.006, .004, (x + o.x, y + o.y, .024), '#c9b877', 5))
    a = q @ Vector((0, .035, 0))
    for s in (-1, 1):
        b = q @ Vector((s * .04, -.02, 0))
        p.append(tube([(x + a.x, y + a.y, .03), (x + (a.x + b.x) / 2, y + (a.y + b.y) / 2, .06), (x + b.x, y + b.y, .028)], .01, 6, 4, color=strap))


def parked_bike(p, parts=False, rider=False):
    """Xe máy kiểu dáng số phổ thông, tự vẽ. Đầu xe hướng +X, gốc ở mặt đất giữa xe."""
    for x in (-.33, .33):
        p.append(tube([(x + math.cos(a) * .15, 0, .16 + math.sin(a) * .15) for a in [i * TAU / 10 for i in range(11)]], .038, 6, 2, color='#26282b'))
        p.append(cylz(.055, .07, (x, 0, .16), '#c4cacd', 10, rot=(R(90), 0, 0)))
        for k in range(3):
            a = k * math.pi / 3
            p.append(stick((x - math.cos(a) * .13, 0, .16 - math.sin(a) * .13), (x + math.cos(a) * .13, 0, .16 + math.sin(a) * .13), .006, '#c4cacd', 4))
    red, dk = ('#2f8f88', '#1f6660') if rider else ('#b32d2a', '#7d1f1d')
    p.append(capsule((-.32, 0, .36), (.06, 0, .3), .085, .075, red, 10))
    p.append(capsule((.06, 0, .27), (.25, 0, .47), .06, .045, red, 10))
    p.append(ell((-.34, 0, .31), (.17, .075, .06), dk, seg=12, ring=8))
    p.append(box((.34, .13, .055), (-.19, 0, .455), '#2a2420', bevel=.025))
    p.append(ell((-.03, 0, .2), (.12, .08, .075), '#8b9296', seg=10, ring=7))
    p.append(cylz(.026, .34, (-.2, -.07, .17), '#c4cacd', 8, rot=(0, R(84), 0)))
    p.append(stick((.33, 0, .16), (.25, 0, .57), .028, '#c4cacd', 8))
    p.append(ell((.27, 0, .55), (.07, .08, .065), red, seg=10, ring=7))
    p.append(ell((.335, 0, .55), (.02, .045, .04), '#fff3bd', seg=8, ring=6))
    p.append(stick((.22, -.17, .63), (.22, .17, .63), .012, '#4a4d52', 6))
    for s in (-1, 1):
        p.append(cylz(.018, .06, (.22, s * .185, .63), '#26282b', 8, rot=(R(90), 0, 0)))
        p.append(stick((.22, s * .13, .63), (.2, s * .16, .72), .005, '#4a4d52', 4))
        p.append(ell((.2, s * .16, .73), (.012, .032, .022), '#c4cacd', seg=8, ring=5))
    p.append(ell((.33, 0, .33), (.1, .055, .03), red, Quaternion((0, 1, 0), R(35)), 10, 6))
    p.append(box((.03, .09, .04), (-.5, 0, .37), '#d8361c', bevel=.008))
    if not rider:
        p.append(stick((-.08, .03, .2), (-.14, .14, .01), .012, '#4a4d52', 6))


def rider(p):
    """Người chạy xe đội mũ bảo hiểm, chở bó hoa."""
    for s in (-1, 1):
        p.append(capsule((-.14, s * .07, .5), (.1, s * .09, .47), .055, .045, '#3a4a6a', 8))
        p.append(capsule((.1, s * .09, .47), (.14, s * .1, .25), .042, .034, '#3a4a6a', 8))
        p.append(capsule((-.1, s * .12, .76), (.05, s * .16, .66), .038, .032, '#e8a33c', 8))
        p.append(capsule((.05, s * .16, .66), (.2, s * .15, .65), .03, .026, '#e9b48f', 8))
    p.append(capsule((-.15, 0, .53), (-.08, 0, .75), .1, .105, '#e8a33c', 12))
    p.append(ell((-.05, 0, .96), (.11, .11, .11), '#e9b48f', seg=14, ring=10))
    p.append(ell((-.065, 0, 1.0), (.135, .135, .11), '#f2f2ea', seg=14, ring=10))
    p.append(ell((.04, 0, .985), (.06, .1, .03), '#2b3a48', seg=10, ring=6))
    p.append(box((.14, .2, .09), (-.43, 0, .47), '#8a5a32', bevel=.012))
    for i in range(22):
        a, r = i * 2.4, rnd.random() * .1
        p.append(ell((-.43 + math.cos(a) * r, math.sin(a) * r, .58 + rnd.uniform(0, .09)), (.035, .035, .035),
                     rnd.choice(['#f2c531', '#f26a8a', '#fff6dc', '#8a5ac8']), seg=6, ring=4))
        p.append(stick((-.43, 0, .5), (-.43 + math.cos(a) * r, math.sin(a) * r, .58), .004, '#3f8a3c', 3))


def shutter_window(p, x, y, z, w, h, color):
    p.append(box((w + .06, .03, h + .06), (x, y, z), '#f4ecd8'))
    p.append(box((w, .02, h), (x, y - .012, z), '#3a2a24'))
    for s in (-1, 1):
        sx = x + s * (w / 2 + w * .2)
        p.append(box((w * .4, .02, h), (sx, y - .02, z), color))
        for k in range(5):
            p.append(box((w * .32, .01, h * .06), (sx, y - .034, z - h * .36 + k * h * .18), '#1d3c3a'))
    p.append(box((.014, .012, h), (x, y - .025, z), '#c9a06a'))
    for k in (-1, 0, 1):
        p.append(box((w, .012, .012), (x, y - .025, z + k * h * .25), '#c9a06a'))


def house(p, x0, w, h, wall, trim, shutter, awning, seedk):
    y = 5.15
    cx = x0 + w / 2
    p.append(box((w - .03, .2, h), (cx, y + .1, h / 2), wall))
    p.append(box((w, .26, .08), (cx, y + .06, h), trim))
    p.append(box((w, .24, .06), (cx, y + .07, 1.12), trim))
    # cửa hàng tầng trệt
    p.append(box((w * .7, .03, .86), (cx, y - .01, .45), '#4a3a30'))
    for i in range(int(w * .7 / .11)):
        p.append(box((.014, .015, .84), (cx - w * .34 + i * .11, y - .03, .45), '#6a5648'))
    if awning:
        n = 7
        for i in range(n):
            a = cx - w * .44 + i * w * .88 / n
            b = a + w * .88 / n
            c = awning if i % 2 else '#fff3dc'
            p.append(quad([(a, y - .02, 1.06), (b, y - .02, 1.06), (b, y - .42, .9), (a, y - .42, .9)], c))
            p.append(quad([(a, y - .42, .9), (b, y - .42, .9), ((a + b) / 2, y - .42, .82)], c))
    # tầng trên: cửa chớp, ban công
    z = 1.72
    k = 0
    while z + .45 < h:
        shutter_window(p, cx, y - .01, z, w * .34, .56, shutter)
        if (k + seedk) % 2 == 0:
            p.append(box((w * .86, .24, .04), (cx, y - .1, z - .4), trim))
            p.append(box((w * .86, .02, .025), (cx, y - .21, z - .16), '#3c4a48'))
            for i in range(11):
                p.append(box((.012, .012, .23), (cx - w * .41 + i * w * .082, y - .21, z - .27), '#3c4a48'))
            for s in (-1, 1):
                p.append(cylz(.06, .09, (cx + s * w * .3, y - .15, z - .33), '#b4552f', 8))
                for j in range(6):
                    p.append(ell((cx + s * w * .3 + rnd.uniform(-.08, .08), y - .17, z - .22 + rnd.uniform(-.05, .08)), (.055, .04, .045),
                                 rnd.choice(['#3f8a3c', '#549c3e', '#e0488a']), seg=5, ring=3))
        z += .9
        k += 1
    # mái / bồn nước
    if seedk % 3 == 1:
        p.append(cylz(.17, .36, (cx, y + .1, h + .26), '#c4cacd', 12, rot=(0, R(90), 0)))
        for s in (-1, 1):
            p.append(box((.03, .2, .12), (cx + s * .1, y + .1, h + .09), '#6a6e72'))
    else:
        p.append(quad([(x0, y - .1, h + .04), (x0 + w, y - .1, h + .04), (cx + w * .3, y + .1, h + .38), (cx - w * .3, y + .1, h + .38)], '#b4532f'))


def street(p):
    specs = [(1.25, 2.7, '#e3b25a', '#f4ecd8', '#2f6d70', '#d8361c'), (1.35, 3.5, '#8fc2b0', '#f4ecd8', '#b4442f', '#2f8a5a'),
             (1.15, 2.3, '#e9a58f', '#fff3dc', '#28545f', None), (1.45, 3.1, '#f1d27a', '#f4ecd8', '#2f6d70', '#1f6f9f'),
             (1.2, 3.8, '#a9c3d8', '#f4ecd8', '#7a4a34', '#c98f2d'), (1.35, 2.6, '#efe2c4', '#c9a45c', '#2f6d70', '#d8361c'),
             (1.3, 3.3, '#d9a7a0', '#f4ecd8', '#2f6d70', '#2f8a5a'), (1.3, 2.9, '#e3b25a', '#f4ecd8', '#b4442f', '#1f6f9f')]
    x = -5.2
    for i, s in enumerate(specs):
        house(p, x, *s, i)
        x += s[0]
    # cột điện và dây chằng chịt
    px, py = -1.95, 1.42
    p.append(box((.11, .11, 3.6), (px, py, 1.8), '#9a9890', bevel=.015))
    for z in (2.75, 3.05):
        p.append(box((.5, .05, .05), (px, py, z), '#6a6e72'))
        for dx in (-.22, -.08, .08, .22):
            p.append(cylz(.014, .05, (px + dx, py, z + .05), '#e9e4d8', 6))
    p.append(box((.14, .08, .2), (px + .09, py - .06, 2.25), '#8a9296', bevel=.01))
    for i in range(9):
        z0 = 2.2 + rnd.random() * .95
        z1 = z0 + rnd.uniform(-.35, .2)
        sag = rnd.uniform(.12, .4)
        p.append(tube([(px, py, z0), (.4, py + .5 + i * .06, min(z0, z1) - sag), (4.6, py + 1.4, z1 + .1)], .006, 4, 5, color='#2b2a2c'))
        if i < 4:
            p.append(tube([(px, py, z0), (px - 1.2, py + .2, z0 - sag), (px - 2.8, py + .6, z0)], .006, 4, 6, color='#2b2a2c'))
    for k in range(3):                                        # cuộn dây thừa
        p.append(tube([(px + .1 + math.cos(a) * (.12 + k * .012), py - .08 - k * .01, 2.02 + math.sin(a) * (.15 - k * .01)) for a in [i * TAU / 10 for i in range(11)]], .006, 4, 4, color='#2b2a2c'))
    # xe máy dựng bên lề
    n = len(p)
    parked_bike(p)
    bike = p[n:]
    apply_all(bike)
    from mathutils import Matrix
    mx = Matrix.Translation((1.62, 1.2, 0)) @ Matrix.Rotation(R(188), 4, 'Z')
    for o in bike:
        o.data.transform(mx)
    # chậu hoa giấy cạnh nhà
    p.append(lathe([(0, 0), (.11, 0), (.15, .22), (.165, .24), (0, .24)], 14, (-1.45, 1.05, 0), color='#b4552f'))
    for i in range(60):
        a, r = rnd.uniform(0, TAU), rnd.random() ** .5 * .26
        c = (-1.45 + math.cos(a) * r, 1.05 + math.sin(a) * r * .6, .42 + rnd.random() * .42)
        p.append(ell(c, (.05, .035, .035), rnd.choice(['#e0488a', '#e0488a', '#f26aa8', '#3f8a3c']), Quaternion((0, 1, 0), rnd.uniform(-1, 1)), 5, 3))
    p.append(stick((-1.45, 1.05, .2), (-1.45, 1.05, .6), .02, '#6f4e33', 6))


# =====================================================================
#  THỢ VÔI
# =====================================================================
SKIN, SHIRT, SHIRT_D, PANTS, HAIR, LIME = '#eab591', '#3f8fb4', '#2f7092', '#8a7248', '#2b1d1a', '#fbfaf4'


def painter():
    b = []
    # hông và thân hơi ngả sau
    b.append(ell((0, .2, .345), (.135, .11, .08), PANTS, seg=14, ring=8))
    prof = [(.34, .112), (.4, .122), (.5, .14), (.58, .15), (.64, .13), (.675, .07)]
    b.append(body(prof, .68, SHIRT, seg=20, c=(0, .2), lean=.06, z0=.34))
    b.append(body([(.34, .121), (.375, .123)], .7, '#5a3a22', seg=20, c=(0, .2)))     # thắt lưng
    b.append(capsule((0, .215, .65), (0, .215, .72), .045, .04, SKIN, 10))
    # hàng nút và túi áo
    for z in (.43, .5, .57):
        r = .122 + (z - .4) * .25
        b.append(ell((0, .2 + (z - .34) * .06 - r * .68, z), (.009, .005, .009), '#f4ecd8', seg=8, ring=4))
    b.append(box((.055, .008, .05), (.072, .109, .545), SHIRT_D, rot=(0, 0, R(18))))
    b.append(stick((.078, .104, .55), (.082, .1, .6), .006, '#d8361c', 5))            # cây bút trong túi
    # khăn rằn vắt cổ
    for s in (-1, 1):
        b.append(capsule((s * .045, .245, .69), (s * .068, .125, .665), .024, .022, '#f4f0e2', 8))
        b.append(capsule((s * .068, .12, .66), (s * .075, .095, .545), .022, .03, '#f4f0e2', 8))
        for k in range(4):
            z = .645 - k * .03
            b.append(box((.052, .006, .009), (s * (.07 + k * .002), .098 - k * .005 - .022 + k * .002, z), '#c8402b'))
        b.append(box((.008, .006, .1), (s * .072, .068, .595), '#c8402b'))
    b.append(tube([(-.05, .24, .69), (0, .265, .695), (.05, .24, .69)], .022, 8, 4, color='#f4f0e2'))
    # vệt vôi trên áo
    for x, z, rx, rz in [(-.07, .47, .03, .022), (-.09, .43, .012, .012), (.045, .405, .022, .016), (-.035, .6, .012, .018)]:
        r = .122 + (z - .4) * .25
        y = .2 + (z - .34) * .06 - math.sqrt(max(.001, 1 - (x / r) ** 2)) * r * .68 - .003
        b.append(ell((x, y, z), (rx, .006, rz), LIME, seg=9, ring=5))
    # chân ngồi ghế thấp: đùi ngang ra trước, cẳng chân xuống, ống quần xắn
    for s in (-1, 1):
        hip, knee, ankle = (s * .08, .2, .345), (s * .215, -.025, .4), (s * .235, -.085, .075)
        b.append(capsule(hip, knee, .078, .06, PANTS, 12))
        kv, av = Vector(knee), Vector(ankle)
        mid = kv.lerp(av, .52)
        b.append(capsule(knee, tuple(mid), .058, .05, PANTS, 12))
        b.append(stick(tuple(kv.lerp(av, .47)), tuple(kv.lerp(av, .57)), .056, '#a48c5e', 12))  # gấu xắn
        b.append(capsule(tuple(mid), ankle, .038, .028, SKIN, 10))
        foot = (s * .25, -.14, .05)
        b.append(ell(foot, (.042, .078, .03), SKIN, Quaternion((0, 0, 1), R(s * 14)), 10, 7))
        for k in range(4):
            b.append(ell((foot[0] + (k - 1.5) * .019 + s * .016, foot[1] - .07, .043), (.01, .014, .012), SKIN, seg=6, ring=4))
        dep(b, s * .25, -.135, R(s * 14))
    b.append(ell((-.19, -.055, .445), (.022, .02, .012), LIME, seg=8, ring=5))        # vôi dính đầu gối
    body_o = node(b, 'pt_body')

    # ---- đầu ----
    cz, cy = .862, .195
    h = []
    h.append(ell((0, cy, cz), (.152, .138, .145), SKIN, seg=24, ring=16))
    for s in (-1, 1):
        h.append(ell((s * .15, cy + .005, cz - .01), (.022, .018, .032), SKIN, seg=8, ring=6))
        h.append(ell((s * .085, cy - .116, cz - .048), (.027, .007, .016), '#ec8f78', seg=10, ring=6))
        h.append(tube([(s * .03, cy - .134, cz + .042), (s * .06, cy - .136, cz + .055), (s * .092, cy - .122, cz + .046)], .0075, 6, 4, color=HAIR))
    h.append(ell((0, cy - .14, cz - .028), (.02, .018, .017), '#e3a883', seg=10, ring=7))
    # tóc: gáy, hai bên, mái chéo
    h.append(ell((0, cy + .035, cz + .03), (.162, .128, .14), HAIR, seg=22, ring=12))
    for x, z, rx, rz, a in [(-.09, .085, .07, .032, -28), (-.015, .108, .08, .03, -10), (.07, .098, .065, .03, 24), (.12, .06, .032, .05, 40), (-.135, .045, .026, .055, -30)]:
        h.append(ell((x, cy - .103 + abs(x) * .25, cz + z), (rx, .032, rz), HAIR, Quaternion((0, 1, 0), R(a)), 10, 7))
    # mũ giấy báo gấp kiểu thợ sơn: hình thuyền, hai đầu nhọn chìa ra, vành lật
    base_z = cz + .108
    paper, fold = '#f4f1e4', '#ddd8c5'

    def ring(yb, yt):
        return [Vector(v) for v in [(-.215, cy - .01, base_z - .004), (-.1, cy + yb, base_z + .012), (.1, cy + yb, base_z + .012),
                                    (.215, cy - .01, base_z - .004), (.085, cy + yt, base_z + .1), (0, cy + yt, base_z + .15), (-.085, cy + yt, base_z + .1)]]
    v = ring(-.15, -.022) + ring(.13, .012)
    faces = [(0, 1, 6), (1, 2, 4, 5, 6), (2, 3, 4), (7, 13, 8), (8, 13, 12, 11, 9), (9, 11, 10)]
    faces += [(k, k + 7, (k + 1) % 7 + 7, (k + 1) % 7) for k in range(7)]
    h.append(obj(v, faces, paper, False))
    fy = cy - .16
    low = [(-.22, cy - .016, base_z - .014), (-.1, fy, base_z + .002), (.1, fy, base_z + .002), (.22, cy - .016, base_z - .014)]
    top = [(-.168, cy - .092, base_z + .024), (-.098, fy, base_z + .042), (.098, fy, base_z + .042), (.168, cy - .092, base_z + .024)]
    for k in range(3):                                          # ba miếng phẳng, khỏi bị tam giác chồng nhau
        h.append(slab([low[k], low[k + 1], top[k + 1], top[k]], (0, .012, 0), fold))

    def front(x, t, out=.004):                                  # điểm trên mặt mũ phía trước, t = 0..1 theo chiều cao
        return (x, cy - .15 + t * .135 - out, base_z + .012 + t * .136)

    def ink(x0, x1, t0, t1, color):
        h.append(slab([front(x0, t0), front(x1, t0), front(x1, t1), front(x0, t1)], (0, .006, 0), color))
    ink(-.056, .012, .62, .7, '#55514b')                        # tít báo
    ink(.024, .064, .4, .66, '#9fb4bd')                         # ảnh
    for k, t in enumerate((.4, .48, .555)):
        ink(-.066, -.028, t, t + .022, '#b4b0a4')
        ink(-.018, .014 - (k % 2) * .008, t, t + .022, '#b4b0a4')
    h.append(ell((.075, cy - .128, cz - .07), (.02, .007, .012), LIME, Quaternion((0, 1, 0), R(30)), 8, 5))  # quẹt vôi trên má
    head_o = node(h, 'pt_head', (0, .215, .71))

    def face_part(objs, name):
        node(objs, name, (0, .215, .71), head_o)

    eyes = []
    for s in (-1, 1):
        eyes.append(ell((s * .058, cy - .132, cz + .004), (.02, .01, .027), '#231512', seg=12, ring=8))
        eyes.append(ell((s * .058 - .006, cy - .142, cz + .014), (.0065, .004, .0075), '#ffffff', seg=8, ring=5))
    face_part(eyes, 'pt_eyes')
    happy = [tube([(s * .032, cy - .135, cz - .002), (s * .058, cy - .142, cz + .022), (s * .086, cy - .13, cz - .002)], .0075, 6, 5, color='#231512') for s in (-1, 1)]
    face_part(happy, 'pt_eyes_happy')
    face_part([tube([(-.04, cy - .13, cz - .064), (0, cy - .141, cz - .084), (.04, cy - .13, cz - .064)], .008, 6, 5, color='#8a2a22')], 'pt_mouth')
    face_part([ell((0, cy - .128, cz - .07), (.032, .016, .03), '#5c1210', seg=14, ring=8),
               ell((0, cy - .138, cz - .084), (.018, .008, .011), '#e0625a', seg=10, ring=6),
               box((.036, .012, .008), (0, cy - .137, cz - .046), '#ffffff')], 'pt_mouth_open')

    # tay: dựng thẳng xuống từ gốc
    for s, name in ((-1, 'r'), (1, 'l')):
        up = [capsule((0, 0, 0), (0, 0, -.185), .048, .036, SKIN, 10),
              capsule((0, 0, .005), (0, 0, -.085), .058, .046, SHIRT, 12),
              stick((0, 0, -.085), (0, 0, -.108), .048, SHIRT_D, 12)]
        node(up, 'pt_upper_' + name)
        fo = [capsule((0, 0, 0), (0, 0, -.175), .036, .027, SKIN, 10),
              ell((0, 0, -.208), (.033, .028, .036), SKIN, seg=10, ring=7),
              capsule((s * -.022, -.012, -.19), (s * -.03, -.028, -.218), .012, .01, SKIN, 6),
              ell((s * .012, -.029, -.09), (.009, .006, .022), LIME, seg=7, ring=4),
              ell((0, -.027, -.21), (.009, .004, .007), LIME, seg=7, ring=4)]
        node(fo, 'pt_fore_' + name)
    return body_o


# =====================================================================
#  CÔ BÁN NƯỚC (đội nón lá, phe phẩy quạt nan)
# =====================================================================
def seller():
    ox, oy = .84, .72
    skin, shirt, pants = '#d99f78', '#8a4a6a', '#2f2a30'
    b = []
    stool(b, ox, oy + .02, '#2f9a6a', '#22784f', .3)
    b.append(ell((ox, oy, .36), (.14, .12, .085), pants, seg=14, ring=8))
    b.append(body([(.36, .12), (.46, .135), (.56, .14), (.63, .115), (.665, .06)], .7, shirt, seg=18, c=(ox, oy)))
    for z in (.42, .5, .58):
        b.append(ell((ox, oy - .1, z), (.008, .008, .008), '#f4ecd8', seg=6, ring=4))
    b.append(capsule((ox, oy, .64), (ox, oy, .71), .042, .038, skin, 8))
    for s in (-1, 1):
        knee = (ox + s * .13, oy - .2, .38)
        b.append(capsule((ox + s * .07, oy - .02, .36), knee, .075, .058, pants, 10))
        b.append(capsule(knee, (ox + s * .14, oy - .22, .06), .052, .04, pants, 10))
        b.append(ell((ox + s * .145, oy - .25, .035), (.04, .075, .028), skin, seg=8, ring=6))
    # tay trái đặt lên đầu gối
    b.append(capsule((ox + .14, oy, .59), (ox + .2, oy - .07, .46), .045, .034, shirt, 10))
    b.append(capsule((ox + .2, oy - .07, .46), (ox + .14, oy - .19, .43), .03, .024, skin, 8))
    b.append(ell((ox + .135, oy - .2, .43), (.03, .03, .022), skin, seg=8, ring=6))
    node(b, 'sl_body')

    cz = .83
    h = []
    h.append(ell((ox, oy - .005, cz), (.12, .112, .122), skin, seg=18, ring=12))
    h.append(ell((ox, oy + .03, cz + .015), (.128, .1, .12), '#3a3230', seg=16, ring=10))
    h.append(ell((ox, oy + .13, cz - .02), (.052, .05, .05), '#3a3230', seg=10, ring=7))
    for s in (-1, 1):
        h.append(tube([(ox + s * .02, oy - .11, cz + .008), (ox + s * .043, oy - .116, cz + .022), (ox + s * .068, oy - .103, cz + .01)], .0062, 6, 4, color='#231512'))
        h.append(ell((ox + s * .068, oy - .097, cz - .03), (.022, .007, .013), '#e07a62', seg=8, ring=5))
        h.append(ell((ox + s * .12, oy, cz - .02), (.016, .012, .024), skin, seg=6, ring=5))
        h.append(ell((ox + s * .122, oy - .006, cz - .045), (.008, .008, .008), '#f5c542', seg=6, ring=4))
        h.append(tube([(ox + s * .11, oy - .045, cz + .06), (ox + s * .09, oy - .095, cz - .06), (ox, oy - .075, cz - .128)], .004, 4, 6, color='#8a5ac8'))
    h.append(ell((ox, oy - .112, cz - .022), (.015, .015, .013), '#cf9268', seg=8, ring=6))
    h.append(tube([(ox - .032, oy - .104, cz - .052), (ox, oy - .112, cz - .066), (ox + .032, oy - .104, cz - .052)], .0065, 6, 4, color='#8a2a22'))
    # nón lá
    h.append(lathe([(0, .135), (.012, .132), (.235, .0), (.228, -.006), (0, .112)], 28, (ox, oy + .012, cz + .07), color='#ead9a0'))
    for r, z in ((.06, .109), (.11, .08), (.165, .048), (.215, .018)):
        h.append(tube([(ox + math.cos(a) * r, oy + .012 + math.sin(a) * r, cz + .07 + z - .004 + .006) for a in [i * TAU / 16 for i in range(17)]], .0028, 4, 2, color='#c9b06a'))
    node(h, 'sl_head', (ox, oy, .69))

    sh = Vector((ox - .135, oy, .59))
    el, wr = Vector((ox - .22, oy - .08, .47)), Vector((ox - .2, oy - .2, .56))
    a = [capsule(tuple(sh), tuple(el), .045, .034, shirt, 10), capsule(tuple(el), tuple(wr), .03, .023, skin, 8),
         ell(tuple(wr), (.028, .028, .03), skin, seg=8, ring=6),
         stick((wr.x, wr.y, wr.z - .03), (wr.x - .02, wr.y - .01, wr.z + .09), .008, '#8a5a32', 6)]
    fc = Vector((wr.x - .045, wr.y - .02, wr.z + .185))
    a.append(ell(tuple(fc), (.092, .008, .105), '#d9b86a', Quaternion((0, 1, 0), R(-13)), 16, 10))
    for k in range(-3, 4):
        a.append(stick((wr.x - .02, wr.y - .022, wr.z + .09), (fc.x + k * .026, fc.y - .011, fc.z + .075 - abs(k) * .012), .003, '#a9853e', 3))
    node(a, 'sl_arm', tuple(sh))


def kettle():
    k = []
    k.append(lathe([(0, 0), (.07, 0), (.082, .02), (.082, .085), (.06, .122), (.034, .132), (0, .134)], 18, (0, 0, 0), color='#c3ccd1', rough=.25))
    k.append(lathe([(.083, 0), (.086, .006), (.083, .012)], 18, (0, 0, .05), color='#97a2a8'))
    k.append(ell((0, 0, .142), (.018, .018, .014), '#26282b', seg=10, ring=6))
    k.append(tube([(-.07, 0, .045), (-.115, 0, .085), (-.14, 0, .128)], .013, 8, 6, color='#c3ccd1'))
    k.append(tube([(-.05, 0, .115), (-.035, 0, .2), (.045, 0, .2), (.062, 0, .11)], .009, 6, 8, color='#26282b'))
    node(k, 'kettle')


def dog():
    """Con Vàng nằm khoanh ngủ."""
    y_, d_, w_ = '#d9983f', '#a96c28', '#f4e3bc'
    p = []
    p.append(ell((0, .02, .085), (.17, .11, .085), y_, seg=16, ring=10))
    p.append(ell((.1, .03, .095), (.09, .105, .09), y_, seg=14, ring=9))
    p.append(ell((-.13, -.035, .085), (.085, .08, .072), y_, seg=14, ring=9))
    p.append(ell((-.19, -.085, .062), (.055, .05, .042), w_, seg=10, ring=7))
    p.append(ell((-.23, -.105, .068), (.018, .016, .014), '#26201c', seg=8, ring=5))
    for s in (-1, 1):
        p.append(tube([(-.165 + s * .03, -.095 + s * .022, .11), (-.155 + s * .036, -.102 + s * .027, .104), (-.145 + s * .042, -.099 + s * .031, .11)], .0045, 4, 4, color='#26201c'))
        p.append(ell((-.1 + s * .05, -.03 + s * .045, .145), (.028, .016, .042), d_, Quaternion((1, 0, 0), R(-s * 35)), 8, 6))
    p.append(capsule((-.07, -.08, .028), (-.17, -.14, .024), .03, .024, w_, 8))
    p.append(capsule((.02, -.085, .03), (-.07, -.145, .024), .03, .024, y_, 8))
    p.append(tube([(.17, .04, .06), (.2, -.07, .035), (.09, -.125, .03), (.0, -.12, .032)], .024, 8, 8, color=d_))
    p.append(ell((.0, -.12, .032), (.028, .022, .022), w_, seg=8, ring=6))
    node(p, 'dog')


def passing_bike():
    p = []
    parked_bike(p, rider=True)
    rider(p)
    node(p, 'bike')


def main():
    clear()
    s = []
    ground(s)
    stool(s, 0, .23, '#d3271f', '#a91c16', .29)
    stool(s, -.66, -.32, '#2f7fc4', '#24639b', .27, R(24))
    table(s)
    stall(s)
    tree(s)
    painter_gear(s)
    street(s)
    static = node(s, 'tea_static')
    painter()
    seller()
    kettle()
    dog()
    passing_bike()
    here = os.path.dirname(os.path.abspath(__file__))
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            o.data.calc_loop_triangles()
            print('TRIS', o.name, len(o.data.loop_triangles))
    export(os.path.join(here, '..', 'assets', 'tea.glb'))


if __name__ == '__main__':
    main()
