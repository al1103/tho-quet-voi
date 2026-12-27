"""Năm chủ nhà và cu Tí -> assets/people.glb

Dựng theo đúng hình vẽ 2D trong faceSVG() (people.js): cùng màu, kiểu tóc, phụ kiện.

Cây node của mỗi người (JS dựa vào đúng các tên này):
  who_<key>                 thân, hông
    head                    gốc ở cổ
      brow_l, brow_r        lông mày, gốc ở giữa để xoay khi cau
      mouth_smile, mouth_frown, mouth_open   JS chỉ hiện một cái
    arm_l, arm_r            gốc ở vai
      fore_l, fore_r        gốc ở khuỷu, có bàn tay
    leg_l, leg_r            gốc ở hông
Người quay mặt về -Y (phía người chơi). "l" là bên +X.

Mọi mesh được dựng thẳng ở toạ độ thế giới (không xoay, không co giãn object)
nên khi JS gán rotation cho bộ phận thì không bị cộng dồn góc lạ.
Vật liệu tên "nl_*" là chi tiết mặt nhỏ, game không vẽ viền quanh chúng.
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Quaternion
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import clear, export, join, set_origin, mat, hex_rgb, tube

TAU = math.tau
FRONT = Vector((0, -1, 0))


# ---------- vật liệu ----------
_nl = {}


def nl(color, rough=.45):
    """Vật liệu chi tiết: không viền."""
    if color not in _nl:
        m = bpy.data.materials.new('nl_' + color.lstrip('#'))
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*hex_rgb(color), 1)
        b.inputs['Roughness'].default_value = rough
        _nl[color] = m
    return _nl[color]


def mix(a, b, t):
    a, b = a.lstrip('#'), b.lstrip('#')
    return '#' + ''.join(f'{round(int(a[i:i+2], 16) * (1 - t) + int(b[i:i+2], 16) * t):02x}' for i in (0, 2, 4))


# ---------- mesh ----------
def obj(verts, faces, color, rough=.8, line=True):
    me = bpy.data.meshes.new('m')
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat(color, rough) if line else nl(color, rough))
    o = bpy.data.objects.new('p', me)
    bpy.context.collection.objects.link(o)
    return o


def loft(rings, color, rough=.8, line=True, cap=True):
    """rings: danh sách vòng điểm cùng số đỉnh. Nối các vòng liền nhau."""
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
    return obj(verts, faces, color, rough, line)


def ell(c, r, color, rot=None, seg=16, ring=10, rough=.8, line=True):
    """Ellipsoid tâm c, bán trục r, xoay rot (Quaternion)."""
    c, q = Vector(c), rot or Quaternion()
    rings = []
    for i in range(ring + 1):
        lat = -math.pi / 2 + math.pi * (i + .0) / ring
        cl = max(math.cos(lat), .04)          # tránh đỉnh suy biến
        rings.append([c + q @ Vector((r[0] * cl * math.cos(TAU * k / seg), r[1] * cl * math.sin(TAU * k / seg),
                                      r[2] * math.sin(lat))) for k in range(seg)])
    return loft(rings, color, rough, line)


def capsule(p1, p2, r1, r2, color, seg=14, rough=.8, line=True):
    """Đoạn chân tay thuôn, hai đầu bo tròn."""
    p1, p2 = Vector(p1), Vector(p2)
    d = (p2 - p1)
    L = d.length
    d.normalize()
    q = Vector((0, 0, 1)).rotation_difference(d)
    prof = [(-r1 * math.cos(a), r1 * math.sin(a)) for a in (0.12, .55, 1.05)]
    rings_spec = [(z, r) for z, r in prof] + [(0, r1), (L * .5, (r1 + r2) / 2), (L, r2)]
    rings_spec += [(L + r2 * math.sin(a), r2 * math.cos(a)) for a in (.5, 1.0, 1.45)]
    rings = [[p1 + q @ Vector((r * math.cos(TAU * k / seg), r * math.sin(TAU * k / seg), z)) for k in range(seg)]
             for z, r in rings_spec]
    return loft(rings, color, rough, line)


def body(profile, depth, color, rough=.82, seg=24, c=(0, 0)):
    """Khối tròn xoay dẹt: profile [(z, bán kính ngang)], bề sâu = bán kính * depth."""
    return loft([[Vector((c[0] + r * math.cos(TAU * k / seg), c[1] + r * depth * math.sin(TAU * k / seg), z))
                  for k in range(seg)] for z, r in profile], color, rough)


def radius_at(profile, z):
    for (z0, r0), (z1, r1) in zip(profile, profile[1:]):
        if z0 <= z <= z1:
            return r0 + (r1 - r0) * (z - z0) / (z1 - z0 or 1)
    return profile[-1][1]


# ---------- đầu ----------
class Head:
    def __init__(self, z, a, b, c, chin):
        self.z, self.a, self.b, self.c, self.chin = z, a, b, c, chin

    def taper(self, nz):                     # cằm thon lại
        return 1 - self.chin * max(0, -nz) ** 2

    def pt(self, nx, ny, nz, s=1.0):
        return Vector((self.a * nx * self.taper(nz) * s, self.b * ny * s, self.z + self.c * nz * s))

    def surf(self, x, z, out=0.0):
        """Điểm trên mặt trước, x ngang, z cao tính từ tâm đầu. Trả (điểm, pháp tuyến)."""
        nz = max(-.97, min(.97, z / self.c))
        nx = max(-.97, min(.97, x / (self.a * self.taper(nz))))
        ny = -math.sqrt(max(.03, 1 - nx * nx - nz * nz))
        n = Vector((nx / self.a, ny / self.b, nz / self.c)).normalized()
        return self.pt(nx, ny, nz) + n * out, n

    def nose_bump(self, x, z, k=1.0):
        return .024 * k * math.exp(-(x / (.019 * k)) ** 2 - ((z + .17 * self.c) / (.018 * k)) ** 2)

    def skull(self, color, k=1.0):
        """Đầu + mũi liền một khối: mũi đỏ theo mặt và không bị viền tròn quanh mũi."""
        seg, ring = 56, 34
        rings = []
        for i in range(ring + 1):
            lat = -math.pi / 2 + math.pi * i / ring
            cl, nz = max(math.cos(lat), .03), math.sin(lat)
            row = []
            for j in range(seg):                                     # dồn đỉnh về phía mặt
                t = TAU * j / seg
                phi = t - .42 * math.sin(t)                          # phi = 0 là chính diện
                p = self.pt(cl * math.sin(phi), -cl * math.cos(phi), nz)
                if p.y < 0:
                    p.y -= self.nose_bump(p.x, p.z - self.z, k)
                row.append(p)
            rings.append(row)
        return loft(rings, color, .6)

    def disc(self, x, z, rx, rz, ry, color, out=0.0, line=False, rough=.4):
        """Miếng dẹt dán lên mặt, xoay theo độ cong."""
        p, n = self.surf(x, z, out)
        return ell(p, (rx, ry, rz), color, rot=FRONT.rotation_difference(n), seg=16, ring=8, rough=rough, line=line)

    def arc(self, x0, x1, zf, r, color, out=.004, n=7):
        """Nét cong dán lên mặt: zf(t) với t từ -1 đến 1."""
        pts = []
        for i in range(n):
            t = i / (n - 1) * 2 - 1
            pts.append(self.surf((x0 + x1) / 2 + t * (x1 - x0) / 2, zf(t), out)[0])
        o = tube(pts, r, 8, 4, color=color, rough=.5)
        o.data.materials[0] = nl(color)
        caps = [ell(pts[0], (r, r, r), color, seg=8, ring=6, line=False),
                ell(pts[-1], (r, r, r), color, seg=8, ring=6, line=False)]
        return [o] + caps

    def hair(self, color, line_fn, s=1.09, rough=.7, bump=None, ring=12):
        """Chỏm tóc: line_fn(nx, ny) cho chân tóc (theo nz). bump(nx, ny, nz) phồng thêm."""
        seg = 48
        cols = []
        for k in range(seg):
            phi = TAU * k / seg
            sx, sy = math.sin(phi), -math.cos(phi)
            lo = 0.0
            for _ in range(8):
                cb = math.sqrt(max(0, 1 - lo * lo))
                lo = .5 * lo + .5 * max(-.93, min(.93, line_fn(cb * sx, cb * sy)))
            b0 = math.asin(lo)
            col = []
            for i in range(ring + 1):
                b = b0 + (math.pi / 2 - .04 - b0) * i / ring
                col.append((math.cos(b) * sx, math.cos(b) * sy, math.sin(b)))
            cols.append(col)

        def outer(n):
            return self.pt(*n, s=s * (1 + (bump(*n) if bump else 0)))
        rings = [[self.pt(*cols[k][0], s=1.0) for k in range(seg)]]      # viền trong sát da
        rings += [[outer(cols[k][i]) for k in range(seg)] for i in range(ring + 1)]
        return loft(rings, color, rough, cap=False), obj(
            [outer(cols[k][ring]) for k in range(seg)], [tuple(range(seg))], color, rough)

    def strand(self, dirs, color, r=.003, s=1.09, bump=None, steps=6):
        """Lọn tóc: nét mảnh chạy trên mặt chỏm tóc, qua các hướng dirs."""
        ds = [Vector(d).normalized() for d in dirs]
        pts = []
        for i, (a, b) in enumerate(zip(ds, ds[1:])):
            for j in range(steps + (i == len(ds) - 2)):
                n = a.slerp(b, j / steps)
                pts.append(self.pt(*n, s=s * (1 + (bump(*n) if bump else 0)) + .006))
        o = tube(pts, r, 6, 2, color=color)
        o.data.materials[0] = nl(color)
        return o

    def band(self, color, deg0, deg1, lo_fn, hi_fn, thick=.11, steps=40, m=8):
        """Vành tóc móng ngựa (đầu hói): quét theo góc từ thái dương này qua gáy sang bên kia."""
        secs = []
        for i in range(steps + 1):
            u = i / steps
            deg = deg0 + (deg1 - deg0) * u
            phi = math.radians(deg)
            sx, sy = math.sin(phi), -math.cos(phi)
            taper = smooth(0, .14, u) * smooth(0, .14, 1 - u)
            mid = (lo_fn(deg) + hi_fn(deg)) / 2
            half = (hi_fn(deg) - lo_fn(deg)) / 2 * (.25 + .75 * taper)
            sec = []
            for out in (True, False):
                for j in range(m + 1):
                    t = j / m if out else 1 - j / m
                    nz = mid - half + 2 * half * t
                    cb = math.sqrt(1 - nz * nz)
                    puff = thick * math.sin(math.pi * t) ** .5 * (.35 + .65 * taper) + .014 * abs(math.sin(u * 19)) * taper
                    sec.append(self.pt(cb * sx, cb * sy, nz, s=1.008 + puff if out else .985))
            secs.append(sec)
        return loft(secs, color, .7)


def smooth(a, b, t):
    u = max(0, min(1, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def hairline(front, back):
    """front(nx) là chân tóc trước trán, back là gáy. Chuyển mượt theo độ sâu."""
    def f(nx, ny):
        t = smooth(-.55, .35, ny)
        return front(nx) * (1 - t) + back * t
    return f


# ---------- bộ phận ----------
def child(o, parent, origin, parent_origin):
    o.parent = parent
    o.location = Vector(origin) - Vector(parent_origin)
    return o


def part(objs, name, origin):
    o = join(objs, name)
    set_origin(o, origin)
    return o


def hand(wrist, side, k, skin):
    w = Vector(wrist)
    p = [ell(w + Vector((0, 0, -.045 * k)), (.036 * k, .026 * k, .05 * k), skin, seg=14, ring=10)]
    for i, dx in enumerate((-.021, 0, .021)):                       # ba ngón bụ bẫm
        a = w + Vector((dx * k, -.004, -.07 * k))
        p.append(capsule(a, a + Vector((dx * .25 * k, -.004, -.03 * k)), .0125 * k, .011 * k, skin, seg=8))
    t = w + Vector((-side * .026 * k, -.012 * k, -.03 * k))         # ngón cái
    p.append(capsule(t, t + Vector((-side * .02 * k, -.02 * k, -.03 * k)), .014 * k, .012 * k, skin, seg=8))
    return p


def face(H, C, k, grin=False):
    """Mắt, mũi, má, lông mày, miệng. Trả (phần dính vào đầu, lông mày, miệng)."""
    p = []
    ex, ez = .39 * H.a, .05 * H.c
    for s in (-1, 1):
        p.append(H.disc(s * ex, ez, .047 * k, .05 * k, .008, '#3a1608', out=.000))
        p.append(H.disc(s * ex, ez, .040 * k, .043 * k, .010, '#ffffff', out=.004))
        p.append(H.disc(s * (ex - .004), ez - .002, .023 * k, .027 * k, .008, '#231512', out=.012, rough=.15))
        p.append(H.disc(s * (ex - .004) - .008 * k, ez + .009 * k, .0075 * k, .0085 * k, .005, '#ffffff', out=.019))
        p.append(H.disc(s * .6 * H.a, -.27 * H.c, .032 * k, .019 * k, .004, mix(C['skin'], '#ff5a44', .32), out=-.001))
    nz0 = -.17 * H.c                                                    # nét mũi móc câu như hình 2D
    hook = []
    for x, dz in ((-.006, .019), (-.017, .002), (-.017, -.012), (-.007, -.019), (.006, -.019)):
        hook.append(H.surf(x * k, nz0 + dz * k, H.nose_bump(x * k, nz0 + dz * k, k) + .0022)[0])
    o = tube(hook, .0036 * k, 6, 4, color='#9c5a3a')
    o.data.materials[0] = nl(mix(C['skin'], '#7a2c10', .5))
    p.append(o)
    brows = []
    for s, nm in ((-1, 'brow_r'), (1, 'brow_l')):
        bz = .42 * H.c
        o = part(H.arc(s * ex - .037 * k, s * ex + .037 * k, lambda t: bz + .012 * (1 - t * t), C['brow_r'] * k,
                       C['brow'], out=.008), nm, H.surf(s * ex, bz + .008, .008)[0])
        brows.append(o)
    mz = -.46 * H.c
    mouths = []
    if grin:                                                            # cu Tí cười hở răng
        secs = []
        for i in range(13):
            t = i / 6 - 1
            drop = .044 * math.sqrt(max(.01, 1 - t * t))
            zz = [mz + .012 - drop * j / 4 for j in range(5)]
            secs.append([H.surf(.047 * k * t, z, .0055)[0] for z in zz] + [H.surf(.047 * k * t, z, -.003)[0] for z in reversed(zz)])
        smile = [loft(secs, '#7a1f1a', .5, line=False), H.disc(-.006 * k, mz + .004, .0095 * k, .0085 * k, .004, '#ffffff', out=.0085)]
        smile += H.arc(-.047 * k, .047 * k, lambda t: mz + .012, .0045, '#7a1f1a', out=.006)
    else:
        smile = H.arc(-.043 * k, .043 * k, lambda t: mz - .018 * (1 - t * t) + .006, .0065, '#7a1f1a')
    mouths.append(part(smile, 'mouth_smile', H.surf(0, mz)[0]))
    frown = H.arc(-.038 * k, .038 * k, lambda t: mz - .016 + .018 * (1 - t * t), .0065, '#7a1f1a')
    mouths.append(part(frown, 'mouth_frown', H.surf(0, mz)[0]))
    opened = [H.disc(0, mz - .006, .043 * k, .032 * k, .008, '#4d0e0c', out=.003),
              H.disc(0, mz + .016 * k, .029 * k, .007 * k, .006, '#ffffff', out=.010),
              H.disc(0, mz - .024 * k, .024 * k, .010 * k, .006, '#e0625a', out=.010)]
    mouths.append(part(opened, 'mouth_open', H.surf(0, mz)[0]))
    return p, brows, mouths


def ring_tube(center, rot, rx, rz, r, color, n=14, line=False):
    c = Vector(center)
    pts = [c + rot @ Vector((rx * math.cos(TAU * i / n), 0, rz * math.sin(TAU * i / n))) for i in range(n + 1)]
    o = tube(pts, r, 8, 3, color=color, rough=.35)
    if not line:
        o.data.materials[0] = nl(color)
    return o


# ---------- phụ kiện theo từng người ----------
def extras_head(key, H, C):
    p = []
    hc = C['hair']
    if key == 'bay':
        p += H.hair(hc, hairline(lambda x: .66 - .62 * x * x, -.55), s=1.1)
        for ang, fwd in ((0, -.25), (-38, -.2), (38, -.2), (-70, .05), (70, .05)):   # lô cuốn tóc
            a = math.radians(ang)
            n = Vector((math.sin(a), fwd, math.cos(a))).normalized()
            c = H.pt(n.x, n.y, n.z, s=1.17)
            side = Vector((math.cos(a), 0, -math.sin(a)))
            p.append(capsule(c - side * .032, c + side * .032, .03, .03, '#f28fb1', seg=12))
            for d in (-.018, 0, .018):
                q = Vector((0, 0, 1)).rotation_difference(side)
                pts = [c + side * d + q @ Vector((.0312 * math.cos(TAU * i / 12), .0312 * math.sin(TAU * i / 12), 0)) for i in range(13)]
                o = tube(pts, .0032, 6, 3, color='#c9557f')
                o.data.materials[0] = nl('#c9557f')
                p.append(o)
        for s in (-1, 1):
            p.append(ell(H.pt(s * 1.04, 0, -.3), (.016, .016, .016), '#f5c542', rough=.3))
    elif key == 'tu':
        def side(deg):                                               # 0 ở hai bên trên tai, 1 ở gáy
            return smooth(102, 130, min(deg, 360 - deg))

        def lo(d):
            return .13 - .62 * side(d) + .05 * math.sin(math.radians(d) * 13) * side(d)

        def hi(d):
            return .5 - .24 * side(d) + .055 * abs(math.sin(math.radians(d) * 9))
        p.append(H.band(hc, 66, 294, lo, hi, thick=.17, steps=64))
        grey = mix(hc, '#77736b', .3)
        for d in (82, 96, 126, 150, 170, 192, 214, 236, 264, 278):   # vài lọn
            phi = math.radians(d)
            pts = []
            for j in range(5):
                t = .2 + .6 * j / 4
                nz = lo(d) + (hi(d) - lo(d)) * t
                cb = math.sqrt(1 - nz * nz)
                puff = .17 * math.sin(math.pi * t) ** .5 + .022
                pts.append(H.pt(cb * math.sin(phi + .05 * j), -cb * math.cos(phi + .05 * j), nz, s=1.008 + puff))
            o = tube(pts, .0026, 6, 3, color=grey)
            o.data.materials[0] = nl(grey)
            p.append(o)
        shine = mix(C['skin'], '#ffffff', .4)                        # đầu hói bóng
        p.append(H.strand(((-.45, -.5, .74), (-.15, -.48, .87), (.2, -.42, .89)), shine, .0055, s=.972))
        ex, ez = .39 * H.a, .05 * H.c
        centers = []
        for s in (-1, 1):                                            # kính lão
            c, n = H.surf(s * ex, ez, .03)
            centers.append(c)
            p.append(ring_tube(c, FRONT.rotation_difference(n), .056, .056, .0058, '#3b3b40', n=16))
            o = tube([c + Vector((s * .054, .006, .012)), H.pt(s * 1.04, -.3, .12), H.pt(s * 1.03, .1, .02)], .005, 6, 4, color='#3b3b40')
            o.data.materials[0] = nl('#3b3b40')
            p.append(o)
        o = tube([centers[0] + Vector((.052, 0, .012)), (centers[0] + centers[1]) / 2 + Vector((0, -.022, .022)),
                  centers[1] + Vector((-.052, 0, .012))], .005, 6, 4, color='#3b3b40')
        o.data.materials[0] = nl('#3b3b40')
        p.append(o)
        for s in (-1, 1):                                            # ria bạc
            a, _ = H.surf(s * .006, -.29 * H.c, .012)
            b, _ = H.surf(s * .07, -.37 * H.c, .006)
            p.append(capsule(a, b, .019, .007, hc, seg=10))
    elif key == 'han':
        def line(nx, ny):
            front = .5 + .16 * nx - .12 * math.cos(nx * 5) * .3
            side = smooth(.6, .9, abs(nx))
            front = front * (1 - side) + -.78 * side
            t = smooth(-.55, .1, ny)
            return front * (1 - t) + -.82 * t
        def flip(nx, ny, nz):                                        # đuôi bob phồng rồi cụp vào
            return .13 * math.exp(-((nz + .5) / .23) ** 2) * smooth(-.6, -.15, ny)
        p += H.hair(hc, line, s=1.13, bump=flip, ring=18)
        light = mix(hc, '#ffffff', .13)
        for dirs in (((-.3, -.55, .78), (.15, -.66, .73), (.55, -.6, .58), (.82, -.45, .3)),
                     ((-.3, -.3, .9), (.35, -.25, .9), (.8, -.1, .56), (.97, .05, .12), (.93, .15, -.4)),
                     ((-.34, -.45, .82), (-.72, -.4, .56), (-.95, -.15, .2), (-.95, .05, -.35)),
                     ((.2, .35, .91), (.5, .78, .35), (.55, .8, -.3)), ((-.3, .35, .89), (-.55, .76, .3), (-.55, .78, -.35))):
            p.append(H.strand(dirs, light, .0032, s=1.13, bump=flip))
        for s in (-1, 1):
            p.append(ring_tube(H.pt(s * 1.11, -.34, -.55), Quaternion(), .022, .027, .0044, '#e8c15a'))
        g = []
        for s in (-1, 1):                                            # kính râm gác trên đầu
            c = H.pt(s * .3, -.68, .67, s=1.17)
            n = Vector((s * .3, -.62, .72)).normalized()
            g.append(c)
            p.append(ell(c, (.048, .011, .03), '#1b1b1f', rot=FRONT.rotation_difference(n), rough=.15))
            p.append(ell(c + n * .009 + Vector((-.012, 0, .008)), (.012, .004, .005), '#8d93a6', rot=FRONT.rotation_difference(n), seg=10, ring=6, line=False))
            temple = tube([c + Vector((s * .045, 0, 0)), H.pt(s * .8, -.45, .58, s=1.17), H.pt(s * 1.0, -.05, .28, s=1.14)], .0055, 6, 4, color='#1b1b1f')
            temple.data.materials[0] = nl('#1b1b1f')
            p.append(temple)
        o = tube([g[0] + Vector((.035, 0, .008)), (g[0] + g[1]) / 2 + Vector((0, -.012, .016)), g[1] + Vector((-.035, 0, .008))], .006, 6, 4, color='#1b1b1f')
        o.data.materials[0] = nl('#1b1b1f')
        p.append(o)
    elif key == 'nam':
        p += H.hair(hc, hairline(lambda x: .68 - .5 * x * x, -.5), s=1.08)
        grey = mix(hc, '#6d675e', .42)                                # rẽ ngôi giữa, chải ra sau
        p.append(H.strand(((0, -.73, .69), (0, -.3, .95), (0, .15, .99)), grey, .0038, s=1.08))
        for s in (-1, 1):
            for dirs in (((s * .04, -.55, .83), (s * .5, -.52, .69), (s * .82, -.15, .55), (s * .75, .45, .5)),
                         ((s * .04, -.25, .97), (s * .42, -.12, .9), (s * .55, .35, .76), (s * .3, .6, .74)),
                         ((s * .93, -.12, .1), (s * .82, .5, .25), (s * .4, .72, .57)),
                         ((s * .3, .9, -.35), (s * .26, .83, .2), (s * .14, .7, .7))):
                p.append(H.strand(dirs, grey, .0028, s=1.08))
        p.append(ell(H.pt(0, .55, .93, s=1.15), (.075, .07, .062), hc))              # búi tóc
        p.append(ring_tube(H.pt(0, .5, .84, s=1.14), Quaternion((1, 0, 0), math.radians(62)), .052, .052, .008, '#6a4c93'))
        for s in (-1, 1):                                            # nếp nhăn đuôi mắt
            for dz in (-.012, .012):
                o = tube([H.surf(s * .6 * H.a, .05 * H.c + dz * .5, .004)[0], H.surf(s * .72 * H.a, .05 * H.c + dz * 1.6, .004)[0]], .0022, 6, 3, color='#8c5638')
                o.data.materials[0] = nl(mix(C['skin'], '#6a3418', .5))
                p.append(o)
            p.append(ell(H.pt(s * 1.02, 0, -.3), (.012, .012, .012), '#e8c15a', rough=.3))
    elif key == 'phat':
        def quiff(nx, ny, nz):                                       # tóc vuốt phồng liền một khối
            return .25 * math.exp(-((nx - .08) / .55) ** 2 - ((ny + .55) / .45) ** 2 - ((nz - .82) / .3) ** 2)
        p += H.hair(hc, hairline(lambda x: .66 - .2 * x * x, -.42), s=1.08, rough=.45, bump=quiff, ring=18)
        gloss = mix(hc, '#ffffff', .2)
        p.append(H.strand(((-.56, -.42, .71), (-.26, -.53, .81), (.08, -.55, .83), (.42, -.48, .77)), gloss, .0058, s=1.08, bump=quiff))
        o = H.arc(-.052, .052, lambda t: -.3 * H.c - .014 * t * t, .0095, hc, out=.01)   # ria con kiến
        p += o
        p += H.arc(-.02, .02, lambda t: -.68 * H.c + .004 * t * t, .008, hc, out=.004)    # râu cằm
    elif key == 'kid':
        p += H.hair(hc, hairline(lambda x: .55 - .2 * x * x + .07 * math.cos(x * 11), -.45), s=1.08)
        for x, y, z, tx in ((0, -.3, 1.0, -.3), (.25, -.2, .97, -.8), (-.2, -.1, 1.0, .5)):   # chỏm dựng
            a = H.pt(x, y, z, s=1.05)
            b = a + Vector((-tx * .016, -.012, .03))
            p.append(capsule(a, b, .017, .011, hc, seg=8))
            p.append(capsule(b, b + Vector((-tx * .034, -.016, .012)), .011, .0025, hc, seg=8))
    return p


# hoa 5 cánh trên áo cô Bảy
def flower(c, n, r, petal, core):
    q = FRONT.rotation_difference(n)
    p = []
    for i in range(5):
        a = TAU * i / 5
        p.append(ell(c + q @ Vector((math.cos(a) * r, -.001, math.sin(a) * r)), (r * .72, .004, r * .72), petal, rot=q, seg=10, ring=6, line=False))
    p.append(ell(c + q @ Vector((0, -.005, 0)), (r * .6, .004, r * .6), core, rot=q, seg=10, ring=6, line=False))
    return p


def on_torso(prof, depth, x, z, out=.004):
    r = radius_at(prof, z)
    u = max(-.92, min(.92, x / r))
    y = -r * depth * math.sqrt(1 - u * u)
    n = Vector((u / r, y / (r * depth) ** 2, 0)).normalized()
    return Vector((x, y, z)) + n * out, n


def flat(pts, color, out_dir=Vector((0, -1, 0)), th=.006, line=False):
    """Miếng phẳng đa giác (cổ áo chữ V, tà áo...)."""
    a = [Vector(p) for p in pts]
    b = [p + out_dir * th for p in a]
    return loft([a, b], color, .8, line)


# ---------- vải ôm thân ----------
def spline(pts, n):
    """Lấy n điểm cách đều tham số trên đường Catmull-Rom qua pts [(x, z)]."""
    v = [Vector((x, z, 0)) for x, z in pts]
    v = [v[0] * 2 - v[1]] + v + [v[-1] * 2 - v[-2]]
    out = []
    for i in range(n):
        u = i / (n - 1) * (len(pts) - 1)
        k = min(int(u), len(pts) - 2)
        t = u - k
        a, b, c, d = v[k:k + 4]
        q = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
        out.append((q.x, q.y))
    return out


def patch(prof, depth, edge_a, edge_b, color, out=.004, th=.005, line=False, n=14, m=6):
    """Miếng vải nằm giữa hai đường (x, z) trên ngực, uốn đúng theo thân."""
    a, b = spline(edge_a, n), spline(edge_b, n)
    secs = []
    for (ax, az), (bx, bz) in zip(a, b):
        row = [(ax + (bx - ax) * j / m, az + (bz - az) * j / m) for j in range(m + 1)]
        secs.append([on_torso(prof, depth, x, z, out + th)[0] for x, z in row]
                    + [on_torso(prof, depth, x, z, out - .003)[0] for x, z in reversed(row)])
    return loft(secs, color, .8, line)


def on_line(prof, depth, pts, r, color, out, n=16, line=False):
    """Nét chạy trên ngực theo các điểm (x, z): viền áo, sọc khăn."""
    o = tube([on_torso(prof, depth, x, z, out)[0] for x, z in spline(pts, n)], r, 6, 2, color=color)
    if not line:
        o.data.materials[0] = nl(color)
    return o


def tank_top(prof, depth, sw, sh_z, color, trim):
    """Áo ba lỗ: thân áo cổ tròn khoét nách, hai quai dẹt vắt qua vai."""
    seg = 96
    base = sh_z - .046
    bottom = prof[0][0]
    rb = radius_at(prof, base)

    def top_z(t):
        u = abs(math.cos(t))
        if u < .42:
            return base - (.062 if math.sin(t) < 0 else .026) * math.sqrt(1 - (u / .42) ** 2)
        if u > .56:
            return base - .058 * math.sqrt(min(1, (u - .56) / .34))
        return base

    def pt(t, z, off):
        r = radius_at(prof, z) + off
        return Vector((r * math.cos(t), r * depth * math.sin(t), z))
    zs = [z for z, _ in prof if z < base - .1]
    cols = []
    for k in range(seg):
        t = TAU * k / seg
        hi = top_z(t)
        col = [pt(t, z, .004) for z in zs] + [pt(t, zs[-1] + (hi - zs[-1]) * i / 8, .004) for i in range(1, 9)]
        cols.append(col + [pt(t, hi, -.003)])
    p = [loft([[c[i] for c in cols] for i in range(len(cols[0]))], color, .8, cap=False)]
    runs, run = [], []
    for k in range(seg * 2):                                         # viền cổ và nách, chừa chỗ quai
        t = TAU * (k % seg) / seg
        if .42 <= abs(math.cos(t)) <= .56:
            if len(run) > 1:
                runs.append(run)
            run = []
            if k >= seg:
                break
        elif k >= seg or runs or run or abs(math.cos(TAU * ((k - 1) % seg) / seg)) >= .42:
            run.append(pt(t, top_z(t), .0048))
    for run in runs[-4:]:
        edge = tube(run, .0032, 6, 2, color=trim)
        edge.data.materials[0] = nl(trim)
        p.append(edge)
    def surface_z(r):                                                # độ cao mặt vai tại bán kính r
        for (z0, r0), (z1, r1) in zip(prof, prof[1:]):
            if z0 >= sh_z - .05 and r1 <= r <= r0:
                return z0 + (z1 - z0) * (r0 - r) / (r0 - r1 or 1)
        return prof[-1][0]

    def over(x, side_y, z):                                          # điểm quai trước (-1) / sau (1)
        r = radius_at(prof, z)
        return Vector((x, side_y * depth * math.sqrt(max(0, r * r - x * x)), z))
    for s in (-1, 1):
        edges = []
        for x in (s * rb * .42, s * rb * .57):
            start = base - .014
            end = surface_z(abs(x) + .004)
            zz = [start + (end - start) * i / 9 for i in range(10)]
            edges.append([over(x, -1, z) for z in zz] + [over(x, 1, z) for z in reversed(zz)])
        secs = []
        for a, b in zip(*edges):
            n = Vector((0, a.y, max(0, a.z - (sh_z - .05)) * 1.6)).normalized()
            secs.append([a + n * .007, b + n * .007, b - n * .002, a - n * .002])
        p.append(loft(secs, color, .8))
    return p


def limb_z(stations, color, seg=18, rough=.82, line=True):
    """stations [(x, y, z, rx, ry)] từ trên xuống: mặt cắt ngang hình bầu dục."""
    return loft([[Vector((x + rx * math.cos(TAU * k / seg), y + ry * math.sin(TAU * k / seg), z)) for k in range(seg)]
                 for x, y, z, rx, ry in stations], color, rough, line)


def loft_y(stations, x, color, seg=18, rough=.6, line=True, flat_bottom=None):
    """stations [(y, z tâm, nửa rộng, nửa cao)] từ gót tới mũi: dùng cho bàn chân, giày, đế."""
    rings = []
    for y, z, w, h in stations:
        ring = []
        for k in range(seg):
            a = TAU * k / seg
            pz = z + h * math.sin(a)
            if flat_bottom is not None:
                pz = max(flat_bottom, pz)
            ring.append(Vector((x + w * math.cos(a), y, pz)))
        rings.append(ring)
    return loft(rings, color, rough, line)


# hình dáng ống chân: (tỉ lệ từ hông xuống, da trần, lệch ra sau)
LEG = [(0, .070, 0), (.12, .074, 0), (.3, .061, 0), (.46, .043, -.006), (.52, .046, -.008), (.58, .044, 0),
       (.68, .051, .01), (.8, .040, .006), (.92, .027, 0), (1.0, .028, 0)]


# ống quần dài: rủ thẳng, gối hơi gợn
PANTS = [(0, .06, 0), (.07, .064, 0), (.2, .063, 0), (.34, .056, 0), (.46, .049, -.004), (.56, .048, -.002),
         (.7, .046, .002), (.86, .041, .002), (1.0, .037, 0)]


def leg_shape(hip, ankle, color, scale=1.0, loose=0.0, t0=0.0, t1=1.0, rough=.82, shape=LEG, xmax=1.0):
    """loose > 0: ống quần rộng. xmax: bề ngang tối đa ở đầu ống để không lòi khỏi hông."""
    st = []
    for t, r, back in shape:
        if t0 - 1e-6 <= t <= t1 + 1e-6:
            c = hip.lerp(ankle, t)
            rr = r * scale + loose * (.35 + t)
            rx = min(rr, xmax) if t < .2 else rr
            st.append((c.x, c.y + back * (1 - min(1, loose * 40)), c.z, rx, rr * 1.04))
    return limb_z(st, color, rough=rough)


def bare_foot(x, k, skin):
    f = loft_y([(.052, .036, .014, .016), (.040, .038, .028, .030), (.012, .046, .033, .040), (-.022, .036, .037, .028),
                (-.060, .028, .044, .019), (-.085, .024, .042, .015), (-.095, .023, .034, .010)], x, skin, rough=.82, flat_bottom=.01)
    p = [f]
    side = 1 if x >= 0 else -1
    for i, (dx, r, ln) in enumerate(((-.027, .0135, .030), (-.006, .0095, .027), (.010, .0088, .024), (.024, .0080, .020), (.036, .0072, .016))):
        a = Vector((x + side * dx, -.088, .021))
        b = a + Vector((side * dx * .06, -ln, -.003))
        p.append(capsule(a, b, r, r * .92, skin, seg=8))
        p.append(ell(b + Vector((0, -r * .45, r * .6)), (r * .55, r * .5, r * .3), mix(skin, '#ffd9d0', .6), seg=8, ring=6, line=False))   # móng
    return p


def sandal(x, k, sole, strap):
    side = 1 if x >= 0 else -1
    p = [loft_y([(.068, .010, .016, .010), (.052, .010, .038, .011), (.010, .010, .040, .011), (-.040, .010, .050, .011),
                 (-.100, .010, .054, .011), (-.130, .010, .042, .010), (-.140, .010, .018, .008)], x, sole, rough=.75)]
    post = Vector((x - side * .017, -.098, .044))
    for end in ((x - .043, -.03, .022), (x + .043, -.03, .022)):
        mid = Vector(((post.x + end[0]) / 2, -.062, .062))
        p.append(tube([post, mid, Vector(end)], .0075, 8, 6, color=strap, rough=.5))
    p.append(capsule(post, post - Vector((0, 0, .03)), .0065, .0065, strap, seg=8))
    return p


def shoe(x, k, color, heel=False):
    dark = mix(color, '#000000', .4)
    if heel:
        p = [loft_y([(.058, .062, .012, .018), (.042, .060, .029, .032), (.008, .055, .034, .034), (-.035, .036, .037, .022),
                     (-.085, .022, .036, .016), (-.125, .016, .018, .009), (-.14, .014, .006, .006)], x, color, rough=.22),
             capsule((x, .044, .045), (x, .05, .006), .015, .008, color, seg=8)]
    else:
        p = [loft_y([(.066, .046, .014, .022), (.050, .046, .037, .038), (.012, .050, .043, .042), (-.035, .040, .047, .032),
                     (-.085, .032, .050, .027), (-.120, .028, .040, .020), (-.133, .026, .016, .012)], x, color, rough=.3, flat_bottom=.016),
             loft_y([(.072, .010, .016, .010), (.054, .010, .042, .011), (.010, .010, .047, .011), (-.040, .010, .052, .011),
                     (-.090, .010, .055, .011), (-.125, .010, .044, .010), (-.140, .010, .018, .008)], x, dark if color != '#f2f0e8' else '#d8432f', rough=.8)]
        for i in range(3):                                            # dây giày
            y = -.022 - i * .017
            z = .074 - i * .006
            p.append(tube([(x - .022, y, z - .008), (x, y - .005, z + .002), (x + .022, y, z - .008)], .0035, 6, 4,
                          color='#e8e2d4' if color != '#f2f0e8' else '#d8432f'))
    return p


# ---------- một người ----------
CHAR = {
    #        da         áo         hoa văn    tóc        quần       giày       cao   vai   sâu  cằm   mày(màu, dày)
    'bay':  ('#e9b48f', '#d9487d', '#f7c6d9', '#2b1d1a', '#3c3f52', '#e2668c', 1.50, .158, .74, .14, '#231512', .0085),
    'tu':   ('#d99f78', '#f4f4ec', '#d5d8cf', '#d9d9d4', '#5d6b7a', '#4a4440', 1.58, .172, .76, .06, '#b4b4ae', .0125),
    'han':  ('#f3c9ab', '#2f3a44', '#2f3a44', '#5a3524', '#3b4450', '#1c1c20', 1.58, .146, .70, .20, '#5a3524', .0075),
    'nam':  ('#cf9670', '#6a4c93', '#8d6fb8', '#e4e2dc', '#2f3440', '#7a5a44', 1.44, .168, .80, .08, '#9a9a94', .0085),
    'phat': ('#c98a62', '#1f7a8c', '#f2b632', '#191414', '#2b2f3a', '#3a2416', 1.68, .182, .70, .06, '#191414', .0125),
    'kid':  ('#efbd97', '#e2482d', '#ffd34d', '#231512', '#3f6fb0', '#f2f0e8', 1.04, .116, .76, .12, '#231512', .0075),
}


def person(key):
    skin, shirt, pat, hair_c, pants, shoe_c, height, sw, depth, chin, brow, brow_r = CHAR[key]
    C = dict(skin=skin, hair=hair_c, brow=brow, brow_r=brow_r)
    kid = key == 'kid'
    ha, hb, hc = (.158, .15, .162) if kid else (.162, .152, .175)
    hs = .97 if kid else .84                        # thu nhỏ cả cái đầu cho ra dáng người
    sh_z = height - .035 - hs * (2 * hc - .02)
    head_z = sh_z + .015 + hc
    hip_z = height * (.39 if kid else .475)
    k = sw / .165                                   # bề ngang theo vai
    H = Head(head_z, ha, hb, hc, chin)
    fk = .97 if kid else 1.0

    # ---- thân ----
    waist = sw * {'nam': 1.0, 'tu': .98, 'han': .72, 'bay': .86, 'phat': .84, 'kid': .95}[key]
    top = sh_z + .035
    prof = [(hip_z - .005, waist * .99), (hip_z + .03, waist), (hip_z + (sh_z - hip_z) * .34, waist * .94),
            (hip_z + (sh_z - hip_z) * .68, sw * .98), (sh_z - .045, sw), (sh_z - .005, sw * .86),
            (sh_z + .02, sw * .56), (top, .05)]
    torso = []
    # không viền riêng cho hông: viền của ống quần lo phần này, không lộ mảng "quần lót"
    hip_prof = [(hip_z - .052, waist * .972), (hip_z - .02, waist * .985), (hip_z + .02, waist * .96)]
    torso.append(loft([[Vector((r * math.cos(TAU * k / 24), r * depth * math.sin(TAU * k / 24), z)) for k in range(24)]
                       for z, r in hip_prof], pants, .82, line=False, cap=False))

    if key == 'tu':                                 # áo ba lỗ: vai trần
        torso.append(body(prof, depth, skin))
        torso += tank_top(prof, depth, sw, sh_z, shirt, pat)
    else:
        torso.append(body(prof, depth, shirt))
        torso.append(body([(hip_z - .012, waist * 1.0), (hip_z + .004, waist * 1.045), (hip_z + .026, waist * 1.035), (hip_z + .036, waist * .99)], depth,
                          mix(shirt, '#000000', .18)))

    if key == 'bay':
        span = sh_z - hip_z
        for x, t in ((-.55, .18), (.3, .26), (-.12, .5), (.62, .55), (-.6, .72), (.28, .76), (0, .1), (.55, .08)):
            z = hip_z + span * t
            c, n = on_torso(prof, depth, x * sw * .95, z, .005)
            torso += flower(c, n, .019, pat, '#f5c542')
        for x, t in ((-.45, .3), (.4, .45), (-.1, .68), (.35, .16)):         # hoa sau lưng
            c, n = on_torso(prof, depth, x * sw * .95, hip_z + span * t, .005)
            c.y, n.y = -c.y, -n.y
            torso += flower(c, n, .019, pat, '#f5c542')
        for s in (-1, 1):                           # cổ sen: hai cánh tròn
            def side(pts):
                return [(s * x, sh_z + z) for x, z in pts]
            torso.append(patch(prof, depth, side([(.003, -.012), (.022, -.006), (.042, .006), (.062, .018)]),
                               side([(.008, -.052), (.05, -.072), (.092, -.052), (.094, .006)]), '#fff3f6', out=.006, line=True))
            torso.append(on_line(prof, depth, side([(.013, -.042), (.05, -.059), (.08, -.043), (.084, .0)]), .0025, '#f28fb1', .013))
    if key == 'han':                                # vest: áo trong trắng chữ V, ve áo, nút
        def side(s, pts):
            return [(s * x, sh_z + z) for x, z in pts]
        vee = [(.058, .022), (.05, -.02), (.028, -.075), (.002, -.138)]
        torso.append(patch(prof, depth, side(-1, vee), side(1, vee), '#f7f7f4', out=.002, th=.003))
        for s in (-1, 1):                                           # ve áo có khấc
            torso.append(patch(prof, depth, side(s, vee), side(s, [(.092, .02), (.098, -.028), (.064, -.036), (.084, -.052), (.046, -.104), (.01, -.152)]),
                               '#465563', out=.007, line=True, n=21, m=4))
        for t in (.3, .16):
            c = on_torso(prof, depth, .008, hip_z + (sh_z - hip_z) * t, .006)[0]
            torso.append(ell(c, (.012, .006, .012), '#111111', line=False))
    if key == 'nam':                                # khăn rằn: quấn cổ, vắt chữ U trước ngực, thả một đuôi
        white, dark = '#f4f4f0', '#3a3a42'

        def around(a, dr, dz):
            return Vector(((.064 + dr) * math.cos(a), (.058 + dr) * math.sin(a) - .002, sh_z + .03 + dz + .006 * math.sin(a)))
        n = 28
        torso.append(loft([[around(TAU * i / n, .012 * math.cos(TAU * j / 10), .019 * math.sin(TAU * j / 10)) for j in range(10)]
                           for i in range(n + 1)], white, .8, cap=False))
        for dz in (-.007, .007):
            o = tube([around(TAU * i / n, .0118, dz) for i in range(n + 1)], .0018, 6, 2, color=dark)
            o.data.materials[0] = nl(dark)
            torso.append(o)
        for i in range(16):
            a = TAU * i / 16
            o = tube([around(a, .0095, -.015), around(a, .0132, 0), around(a, .0095, .015)], .0022, 6, 3, color=dark)
            o.data.materials[0] = nl(dark)
            torso.append(o)

        def at(pts):
            return [(x, sh_z + z) for x, z in pts]
        upper = [(-.112, .012), (-.064, -.022), (0, -.042), (.064, -.022), (.112, .012)]
        lower = [(-.11, -.026), (-.066, -.066), (0, -.092), (.066, -.066), (.11, -.026)]
        torso.append(patch(prof, depth, at(upper), at(lower), white, out=.008, line=True, n=21, m=5))
        for t in (.33, .66):                        # sọc dọc theo dải khăn
            torso.append(on_line(prof, depth, at([(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(upper, lower)]), .002, dark, .0138, n=25))
        for i in range(1, 10):                      # sọc ngang tạo ô rằn
            (ax, az), (bx, bz) = spline(upper, 11)[i], spline(lower, 11)[i]
            torso.append(on_line(prof, depth, at([(ax, az), ((ax + bx) / 2, (az + bz) / 2), (bx, bz)]), .002, dark, .0138, n=5))
        left = [(.012, -.072), (.022, -.13), (.026, -.2)]
        right = [(.056, -.06), (.062, -.13), (.07, -.2)]
        torso.append(patch(prof, depth, at(left), at(right), white, out=.014, line=True, n=15, m=4))
        for t in (.33, .66):
            torso.append(on_line(prof, depth, at([(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(left, right)]), .002, dark, .0198))
        for z in (-.1, -.125, -.15, -.175, -.19):
            t = (z + .072) / -.128
            torso.append(on_line(prof, depth, at([(.012 + .014 * t, z), (.062 + .006 * t, z)]), .002, dark, .0198, n=6))
        for i in range(5):                          # tua khăn
            a = on_torso(prof, depth, .03 + i * .0096, sh_z - .198, .017)[0]
            torso.append(capsule(a, a + Vector(((i - 2) * .002, -.001, -.024)), .0035, .0025, white, seg=6, line=False))
        for t in (.55, .36, .17):                   # nút áo bà ba
            c = on_torso(prof, depth, 0, hip_z + (sh_z - hip_z) * t, .006)[0]
            torso.append(ell(c, (.011, .006, .011), '#f4f4f0', line=False))
    if key == 'phat':                               # cổ tim hở, ve cổ, dây chuyền mặt tròn
        def side(s, pts):
            return [(s * x, sh_z + z) for x, z in pts]
        vee = [(.056, .022), (.046, -.022), (.026, -.068), (.002, -.115)]
        torso.append(patch(prof, depth, side(-1, vee), side(1, vee), skin, out=.002, th=.003))
        for s in (-1, 1):
            torso.append(patch(prof, depth, side(s, vee), side(s, [(.082, .026), (.126, -.038), (.058, -.052), (.008, -.126)]),
                               '#2b95a8', out=.005, line=True, m=4))
        half = [(.05, .024), (.042, -.03), (.026, -.085), (0, -.122)]
        path = spline(side(-1, half) + side(1, half[::-1])[1:], 41)
        for i, (x, z) in enumerate(path):           # mắt xích
            a, b = path[max(0, i - 1)], path[min(len(path) - 1, i + 1)]
            d = on_torso(prof, depth, *b, .016)[0] - on_torso(prof, depth, *a, .016)[0]
            torso.append(ell(on_torso(prof, depth, x, z, .016)[0], (.0062 if i % 2 else .0085, .0062, .0105), pat,
                             rot=Vector((0, 0, 1)).rotation_difference(d.normalized()), seg=8, ring=6, rough=.25, line=False))
        c, n = on_torso(prof, depth, 0, sh_z - .148, .016)
        torso.append(ell(c, (.028, .01, .028), pat, rough=.25))
        torso.append(ell(c + n * .01, (.015, .004, .015), '#d99a1e', seg=12, ring=6, line=False))
    if key == 'kid':                                # ngôi sao trước ngực
        c, n = on_torso(prof, depth, 0, hip_z + (sh_z - hip_z) * .52, .008)
        z0 = c.z
        tips = [((.052 if i % 2 == 0 else .023) * math.sin(TAU * i / 10), (.052 if i % 2 == 0 else .023) * math.cos(TAU * i / 10)) for i in range(10)]
        verts, faces, m = [], [], 4
        for i in range(10):                          # sao chia nhỏ để ôm theo bụng áo
            (ax, az), (bx, bz) = tips[i], tips[(i + 1) % 10]
            base, idx = len(verts), {}
            for u in range(m + 1):
                for v in range(m + 1 - u):
                    idx[u, v] = len(verts)
                    verts.append(on_torso(prof, depth, (ax * u + bx * v) / m, z0 + (az * u + bz * v) / m, .006)[0])
            for u in range(m):
                for v in range(m - u):
                    faces.append((idx[u, v], idx[u + 1, v], idx[u, v + 1]))
                    if u + v < m - 1:
                        faces.append((idx[u + 1, v], idx[u + 1, v + 1], idx[u, v + 1]))
        torso.append(obj(verts, faces, pat, .6, line=False))
    torso.append(capsule((0, .004, sh_z - .01), (0, .004, sh_z + .07), .045 * k, .042 * k, skin))   # cổ
    root = join(torso, 'who_' + key)

    # ---- đầu ----
    neck_o = (0, 0, sh_z + .035)
    parts = [H.skull(skin, fk)]
    for s in (-1, 1):
        parts.append(ell(H.pt(s * .99, .02, -.06), (.022, .032, .044), skin, rough=.6))
        parts.append(ell(H.pt(s * 1.09, -.06, -.06), (.01, .014, .022), mix(skin, '#a04a30', .25), line=False))
    fp, brows, mouths = face(H, C, fk, grin=kid)
    parts += fp + extras_head(key, H, C)
    head = part(parts, 'head', neck_o)
    for v in head.data.vertices:                     # toạ độ cục bộ đã tính từ cổ
        v.co *= hs
    child(head, root, neck_o, (0, 0, 0))
    for o in brows + mouths:
        w = o.location.copy()
        for v in o.data.vertices:
            v.co *= hs
        child(o, head, Vector(neck_o) + (w - Vector(neck_o)) * hs, neck_o)

    # ---- tay ----
    ak = .8 if kid else {'phat': 1.12, 'han': .88, 'nam': 1.02}.get(key, 1.0)
    up, lo = (.14, .13) if kid else (.245 * height / 1.58, .22 * height / 1.58)
    sleeve = skin if key == 'tu' else shirt
    long_sleeve = key in ('han', 'nam')
    for s, sd in ((-1, 'r'), (1, 'l')):
        shoulder = Vector((s * (sw - .02), 0, sh_z - .054))
        d = Vector((s * .27, 0, -1)).normalized()
        elbow = shoulder + d * up
        wrist = elbow + d * lo
        a = [capsule(shoulder, elbow, .05 * ak, .037 * ak, sleeve if long_sleeve or key == 'tu' else skin)]
        if not long_sleeve and key != 'tu':         # tay áo ngắn
            a.append(capsule(shoulder, shoulder.lerp(elbow, .66), .058 * ak, .048 * ak, shirt))
            a.append(ring_tube(shoulder.lerp(elbow, .72), Vector((0, -1, 0)).rotation_difference(d), .044 * ak, .044 * ak, .009, mix(shirt, '#000000', .18), line=False))
        arm = part(a, 'arm_' + sd, shoulder)
        child(arm, root, shoulder, (0, 0, 0))
        f = [capsule(elbow, wrist, .037 * ak, .029 * ak, sleeve if long_sleeve else skin)]
        if long_sleeve:
            f.append(capsule(wrist - d * .025, wrist, .036 * ak, .036 * ak, '#f7f7f4' if key == 'han' else mix(shirt, '#000000', .2)))
        f += hand(wrist, s, ak, skin)
        if key == 'han' and s == 1:                 # điện thoại
            f.append(flat([wrist + Vector((-.03, -.03, -.035)), wrist + Vector((.03, -.03, -.035)),
                           wrist + Vector((.03, -.03, -.145)), wrist + Vector((-.03, -.03, -.145))], '#16161a', th=.012, line=True))
        fore = part(f, 'fore_' + sd, elbow)
        child(fore, arm, elbow, shoulder)

    # ---- chân ----
    lk = .78 if kid else {'phat': 1.08, 'han': .92, 'nam': 1.04}.get(key, 1.0)
    for sx, sd in ((-1, 'r'), (1, 'l')):
        hip = Vector((sx * waist * .52, 0, hip_z - .045))
        top_l = hip + Vector((0, 0, .03))                 # đầu ống nằm khuất trong hông
        xmax = waist * .46
        ankle = Vector((sx * waist * .6, .004, .075))
        if key in ('tu', 'kid'):                    # quần đùi: ống tới gối, chân trần
            l = [leg_shape(top_l, ankle, skin, lk, t0=.3),
                 leg_shape(top_l, ankle, pants, lk, loose=.011, t1=.46, xmax=xmax)]
            c = top_l.lerp(ankle, .46)
            l.append(ring_tube((c.x, c.y, c.z), Quaternion((1, 0, 0), math.radians(90)), .043 * lk + .009, (.043 * lk + .009) * 1.04, .006, mix(pants, '#000000', .2), n=18))
        else:
            loose = {'bay': .012, 'nam': .016, 'han': .001, 'phat': .009}[key]
            l = [leg_shape(top_l, ankle, pants, lk, loose=loose, shape=PANTS, xmax=xmax)]
            r = .037 * lk + loose * 1.35
            l.append(ring_tube((ankle.x, ankle.y, ankle.z + .004), Quaternion((1, 0, 0), math.radians(90)), r + .002, r * 1.04 + .002, .005, mix(pants, '#000000', .22), n=18))
            l.append(capsule((ankle.x, .006, .095), (ankle.x, .012, .05), .024 * lk, .024 * lk, skin))
        fx = ankle.x
        if key in ('tu', 'bay', 'nam'):
            l += bare_foot(fx, lk, skin)
            l.append(capsule((fx, .008, .1), (fx, .012, .045), .028 * lk, .03 * lk, skin))
            l += sandal(fx, lk, shoe_c, {'tu': '#2f6fb0', 'bay': '#f4a6c0', 'nam': '#4a3020'}[key])
        else:
            if key == 'kid':
                l.append(capsule((fx, 0, .12), (fx, 0, .06), .033, .033, '#f4f4ee'))          # vớ
            l += shoe(fx, lk, shoe_c, heel=(key == 'han'))
        leg = part(l, 'leg_' + sd, hip)
        child(leg, root, hip, (0, 0, 0))

    # chỉ da mặt (đầu, tai, mũi: rough .6) đổi màu khi giận; cổ, tay, chân dùng vật liệu khác
    mat(skin, .6).name = 'skin_' + key
    return root


if __name__ == '__main__':
    clear()
    for key in CHAR:
        person(key)
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'people.glb')
    export(out)
