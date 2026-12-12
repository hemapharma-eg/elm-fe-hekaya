"""Run in Blender background mode. Builds a stylized rotating duplex."""
import bpy
from math import sin, cos, pi
from mathutils import Vector
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.fps = 30
scene.frame_end = 120
scene.world = bpy.data.worlds.new('Midnight')
scene.world.use_nodes = True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value = (.006,.014,.04,1)
rig = bpy.data.objects.new('Duplex',None)
scene.collection.objects.link(rig)

def material(name,color):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color,1)
    m.use_nodes = True
    m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = (*color,1)
    return m

colors = [material('Turquoise',(.04,.76,.62)),material('Coral',(.97,.18,.1)),
          material('Honey',(1,.58,.09)),material('Lilac',(.46,.32,.94))]

def point(i,side):
    theta = 2*pi*i/10.5
    return Vector(((i-15)*.34,side*cos(theta),side*sin(theta)))

def attach(obj,color):
    obj.data.materials.append(color)
    obj.parent = rig
    for face in obj.data.polygons:
        face.use_smooth = True

for n,side in enumerate((-1,1)):
    curve = bpy.data.curves.new('Backbone','CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = .095
    curve.bevel_resolution = 5
    spline = curve.splines.new('POLY')
    spline.points.add(360)
    for i,p in enumerate(spline.points):
        p.co = (*point(i/12,side),1)
    strand = bpy.data.objects.new('Strand',curve)
    scene.collection.objects.link(strand)
    curve.materials.append(colors[n])
    strand.parent = rig
    for i in range(31):
        v = point(i,side)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.132,location=v)
        attach(bpy.context.object,colors[n])
        center = Vector((v.x,0,0))
        bpy.ops.mesh.primitive_cylinder_add(radius=.065,depth=.96,location=(v+center)/2)
        bar = bpy.context.object
        bar.rotation_euler = (v-center).to_track_quat('Z','Y').to_euler()
        attach(bar,colors[(i*3+n*2)%4])

rig.driver_add('rotation_euler',0).driver.expression = '2*pi*(frame-1)/120'
for loc,power,color in [((-3,-4,6),850,(1,.87,.66)),((3,2,3),650,(.44,.8,1)),((1,-3,-4),280,(.8,.63,1))]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    light = bpy.context.object
    light.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    light.data.energy,light.data.size,light.data.color = power,5,color
bpy.ops.object.camera_add(location=(2,-13,3))
scene.camera = bpy.context.object
scene.camera.rotation_euler = (-scene.camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 12
scene.frame_set(1)
out = Path(__file__).resolve().parents[2]/'out'
out.mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Helix.blend'),compress=True)
scene.render.resolution_percentage = 40
for frame in (1,31):
    scene.frame_set(frame)
    scene.render.filepath = str(out/f'Helix-{frame}.png')
    bpy.ops.render.render(write_still=True)
