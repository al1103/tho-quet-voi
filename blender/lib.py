"""Tiện ích dựng model low-poly cho game Thợ quét vôi.

Chạy trong Blender headless. Mọi script model đều import từ đây.
Đơn vị: mét, khớp với toạ độ cảnh trong scene.js.
"""
import bpy, bmesh, math, os
from mathutils import Vector, Matrix

TAU = math.pi * 2


# ---------- màu ----------
def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgb(h):
    """'#rrggbb' (sRGB) -> (r,g,b) tuyến tính, đúng thứ Blender cần."""
    h = h.lstrip('#')
    return tuple(srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))


_mats = {}


def mat(color, rough=0.75, metal=0.0, alpha=1.0, emit=0.0, name=None):
    key = (color, round(rough, 3), round(metal, 3), round(alpha, 3), round(emit, 3))
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name or f'm_{color.lstrip("#")}')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    r, g, bl = hex_rgb(color)
    b.inputs['Base Color'].default_value = (r, g, bl, 1.0)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if alpha < 1.0:
        b.inputs['Alpha'].default_value = alpha
        m.blend_method = 'BLEND'
    if emit:
        b.inputs['Emission Color'].default_value = (r, g, bl, 1.0)
        b.inputs['Emission Strength'].default_value = emit
    _mats[key] = m
    return m


# ---------- dựng hình ----------
def _finish(o, color, rough, metal, alpha, shade_smooth, bevel, bevel_seg):
    o.data.materials.append(mat(color, rough, metal, alpha))
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL')
        b.width = bevel
        b.segments = bevel_seg
        b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(40)
    if shade_smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def cube(size=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), color='#ffffff', rough=0.75,
         metal=0.0, alpha=1.0, smooth=False, bevel=0.004, bevel_seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, color, rough, metal, alpha, smooth, bevel, bevel_seg)


def cyl(r=0.1, h=0.2, seg=20, loc=(0, 0, 0), rot=(0, 0, 0), color='#ffffff', rough=0.75,
        metal=0.0, alpha=1.0, smooth=True, bevel=0.003, bevel_seg=2):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=h, location=loc, rotation=rot)
    return _finish(bpy.context.object, color, rough, metal, alpha, smooth, bevel, bevel_seg)


def cone(r1=0.1, r2=0.0, h=0.2, seg=16, loc=(0, 0, 0), rot=(0, 0, 0), color='#ffffff',
         rough=0.75, metal=0.0, alpha=1.0, smooth=True, bevel=0.0, bevel_seg=2):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=h,
                                    location=loc, rotation=rot)
    return _finish(bpy.context.object, color, rough, metal, alpha, smooth, bevel, bevel_seg)


def ball(r=0.1, seg=20, ring=12, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1),
         color='#ffffff', rough=0.75, metal=0.0, alpha=1.0, smooth=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r,
                                         location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, color, rough, metal, alpha, smooth, 0.0, 2)


def torus(r=0.1, rt=0.01, seg=24, sseg=8, loc=(0, 0, 0), rot=(0, 0, 0), color='#ffffff',
          rough=0.75, metal=0.0, alpha=1.0):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=rt, major_segments=seg,
                                     minor_segments=sseg, location=loc, rotation=rot)
    return _finish(bpy.context.object, color, rough, metal, alpha, True, 0.0, 2)


def lathe(profile, seg=24, loc=(0, 0, 0), color='#ffffff', rough=0.75, metal=0.0,
          alpha=1.0, smooth=True):
    """profile: [(bán kính, cao)] quay quanh trục Z. Giống LatheGeometry của three."""
    me = bpy.data.meshes.new('lathe')
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0, z)) for r, z in profile]
    edges = [bm.edges.new((verts[i], verts[i + 1])) for i in range(len(verts) - 1)]
    bmesh.ops.spin(bm, geom=verts + edges, axis=(0, 0, 1), cent=(0, 0, 0),
                   dvec=(0, 0, 0), angle=TAU, steps=seg, use_merge=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('lathe', me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    return _finish(o, color, rough, metal, alpha, smooth, 0.0, 2)


def tube(pts, r=0.012, seg=8, res=6, color='#ffffff', rough=0.75, metal=0.0, smooth=True):
    """Ong uon theo day diem: dung cho duoi meo, day dien, quai xach."""
    cu = bpy.data.curves.new('tube', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = max(0, seg // 2 - 1)
    cu.resolution_u = res
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(pts) - 1)
    for bp, pt in zip(sp.bezier_points, pts):
        bp.co = pt
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('tube', cu)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.object
    return _finish(o, color, rough, metal, 1.0, smooth, 0.0, 2)


def set_origin(o, point):
    """Doi goc toa do cua object ve `point` (toa do the gioi), giu nguyen hinh."""
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    cur = bpy.context.scene.cursor.location.copy()
    bpy.context.scene.cursor.location = point
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.context.scene.cursor.location = cur
    return o


# ---------- gom nhóm ----------
def join(objs, name):
    """Gộp nhiều mesh thành một object tên `name`. Modifier được áp trước khi gộp."""
    objs = [o for o in objs if o is not None]
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    o.data.name = name
    return o


def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.armatures, bpy.data.actions):
        for b in list(block):
            if b.users == 0:
                block.remove(b)
    _mats.clear()


def export(path, objs=None):
    """Xuất GLB. objs=None thì xuất cả scene."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    if objs:
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
    else:
        bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=True,
        export_apply=True, export_yup=True, export_cameras=False, export_lights=False,
        export_texcoords=False, export_tangents=False,   # khong dung texture: bot ~1/4 dung luong
    )
    print('EXPORTED', path, os.path.getsize(path), 'bytes')
