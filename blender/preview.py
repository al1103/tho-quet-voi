"""Render ảnh xem trước một file .glb để kiểm tra model.

  blender --background --python blender/preview.py -- assets/props.glb out.png [rows]
"""
import bpy, sys, os, math, mathutils

argv = sys.argv[sys.argv.index('--') + 1:]
glb, out = argv[0], argv[1]

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
bpy.ops.import_scene.gltf(filepath=glb)

roots = [o for o in bpy.context.scene.objects if o.parent is None and o.type in ('MESH', 'EMPTY')]
roots.sort(key=lambda o: o.name)

# xếp hàng ngang, cách đều, để nhìn được hết
gap = 0.75
for i, o in enumerate(roots):
    o.location.x = (i - (len(roots) - 1) / 2) * gap
    o.location.y = 0

# nền
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
floor = bpy.context.object
m = bpy.data.materials.new('floor')
m.use_nodes = True
m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.22, .2, .18, 1)
floor.data.materials.append(m)

span = max(gap * len(roots), 1.2)
cam_d = span * 1.15 + 1.1
bpy.ops.object.camera_add(location=(0, -cam_d, cam_d * .42))
cam = bpy.context.object
cam.rotation_euler = (math.radians(74), 0, 0)
cam.data.lens = 55
bpy.context.scene.camera = cam

bpy.ops.object.light_add(type='SUN', location=(-3, -4, 6))
bpy.context.object.data.energy = 4
bpy.context.object.rotation_euler = (math.radians(50), 0, math.radians(-35))
bpy.ops.object.light_add(type='AREA', location=(3, -3, 3))
bpy.context.object.data.energy = 220
bpy.context.object.data.size = 5

w = bpy.context.scene.world
w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (.35, .4, .45, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = .7

s = bpy.context.scene
s.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in \
    [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
s.render.resolution_x, s.render.resolution_y = 1500, 620
s.render.film_transparent = False
s.render.filepath = os.path.abspath(out)
s.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
print('RENDERED', s.render.filepath)
