"""Editable, illustrative microcirculation shot. Run in a fresh Blender process."""
import argparse
import random
import sys
from math import sin,cos,pi
from pathlib import Path
import bpy
from mathutils import Vector

args=argparse.ArgumentParser()
args.add_argument('--shot',choices=['flow','macro'],default='flow')
args.add_argument('--frames',default='1,61,121')
args.add_argument('--scale',type=int,default=50)
args.add_argument('--samples',type=int,default=4)
args.add_argument('--folder',type=Path)
opts=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
out=Path(__file__).resolve().parents[2]/'out'/'models'/opts.shot
out.mkdir(parents=True,exist_ok=True)
rng=random.Random(720)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.cycles.use_denoising=True
scene.cycles.max_bounces=2
scene.cycles.diffuse_bounces=1
scene.cycles.glossy_bounces=1
scene.cycles.sample_clamp_indirect=2
scene.render.fps=24
scene.frame_end=144
scene.render.resolution_x,scene.render.resolution_y=1920,1080
scene.render.use_persistent_data=True
scene.world=bpy.data.worlds.new('Plasma')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.13,.018,.009,1)

def textured(name,color,roughness,scale,height,emission=0):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*color,1)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    link=mat.node_tree.links.new
    shader=nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value=roughness
    shader.inputs['Specular IOR Level'].default_value=.32
    shader.inputs['Emission Color'].default_value=(*color,1)
    shader.inputs['Emission Strength'].default_value=emission
    noise=nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=4
    noise.inputs['Roughness'].default_value=.62
    link(nodes.new('ShaderNodeTexCoord').outputs['Object'],noise.inputs['Vector'])
    ramp=nodes.new('ShaderNodeValToRGB')
    for stop,k in zip(ramp.color_ramp.elements,(.26,1.32)):
        stop.color=(*(min(1,c*k) for c in color),1)
    link(noise.outputs['Fac'],ramp.inputs['Fac'])
    link(ramp.outputs['Color'],shader.inputs['Base Color'])
    bump=nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.45
    bump.inputs['Distance'].default_value=height
    link(noise.outputs['Fac'],bump.inputs['Height'])
    link(bump.outputs['Normal'],shader.inputs['Normal'])
    return mat

wall=textured('Vessel lining',(.24,.012,.017),.49,2.2,.19,.09)
blood=textured('Cell membrane',(.68,.012,.014),.36,28,.004,.065)
leucocyte=textured('Leukocyte',(.85,.74,.58),.49,9,.085,.08)
dust=textured('Suspended particles',(.96,.47,.19),.42,11,.018,.63)

def finish(obj,name,mat):
    obj.name=name
    obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth=True
    return obj

def bend(y):
    return .019*max(y-4,0)**2
verts=[]
faces=[]
for j in range(300):
    y=-4+.14*j
    for i in range(112):
        a=2*pi*i/112
        r=4.37+.105*sin(16*a+y*.47)+.07*sin(7*a-2.4*y)+.043*sin(11*y+3*a)
        verts.append((bend(y)+r*cos(a),y,.33*sin(y*.28)+r*sin(a)))
        u=j*112+i
        v=j*112+(i+1)%112
        if j:
            faces.append((u,v,v-112,u-112))
mesh=bpy.data.meshes.new('Curved lumen')
mesh.from_pydata(verts,[],faces)
tube=bpy.data.objects.new('Vessel',mesh)
scene.collection.objects.link(tube)
finish(tube,'Vessel',wall)

def drive(obj,attr,i,expr):
    obj.driver_add(attr,i).driver.expression=expr.replace('@','((frame-1)/143)')

def drift(obj,x,y,z,velocity,phase):
    advance=f'({y}-{velocity}*@)'
    drive(obj,'location',0,f'{x}+.019*max(0,{advance}-4)**2+.09*sin({phase}+5*@)')
    drive(obj,'location',1,advance)
    drive(obj,'location',2,f'{z}+.13*cos({phase}+4*@)+.33*sin({advance}*.28)')

bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32)
rbc=finish(bpy.context.object,'Red cell',blood)
for vertex in rbc.data.vertices:
    v=vertex.co
    q=v.x*v.x+v.y*v.y
    v.z*=.095+.67*q-.11*q*q
for i in range(72):
    obj=rbc if not i else rbc.copy()
    if i:
        obj.animation_data_clear()
        scene.collection.objects.link(obj)
    lane=i%9
    if lane<6:
        angle=lane*pi/3+.43
        x,z=3.13*cos(angle),3.13*sin(angle)
    else:
        angle=(lane-6)*2*pi/3-.17
        x,z=1.73*cos(angle),1.73*sin(angle)
    y=3.2+4.32*(i//9)+(lane*1.77)%4.25
    speed=10.6 if lane<6 else 14.8
    drift(obj,x,y,z,speed,i)
    size=rng.uniform(.65,.82)
    obj.scale=(size,size,size)
    drive(obj,'rotation_euler',0,f'{rng.uniform(0,pi)}+{rng.uniform(1.3,3.7)}*@')
    drive(obj,'rotation_euler',1,f'{angle}+.92*sin({i}+3*@)')
    drive(obj,'rotation_euler',2,f'{i}+.74*@')

bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=.85)
white=finish(bpy.context.object,'White cell',leucocyte)
for vertex in white.data.vertices:
    v=vertex.co
    v*=1+.063*sin(v.x*16)*sin(v.z*14)*cos(v.y*20)+rng.uniform(-.033,.033)
drift(white,-.06,14.7,-.03,10.3,1)
drive(white,'rotation_euler',0,'1.7*@')
drive(white,'rotation_euler',2,'-1.4*@')

bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
first=finish(bpy.context.object,'Particle',dust)
for i in range(255):
    obj=first if not i else first.copy()
    if i:
        obj.animation_data_clear()
        scene.collection.objects.link(obj)
    a=rng.random()*2*pi
    r=rng.uniform(.4,4)
    drift(obj,r*cos(a),rng.uniform(0,28),r*sin(a),rng.uniform(6,11),i)
    obj.scale=(rng.uniform(.009,.038),)*3

for loc,energy,color,radius in [
    ((-1,1.7,3.2),380,(1,.75,.56),2.1),
    ((2.9,5,-1.8),345,(.51,.62,1),1.55),
    ((-1.1,8.2,1.4),590,(1,.66,.48),1.3),
    ((.4,11,-2.7),410,(.51,.66,1),1.6),
    ((2,14,1),840,(1,.28,.13),1.5),
    ((4,19,0),1240,(1,.58,.31),2.3),
    ((10,26,0),1300,(1,.32,.2),2.9)]:
    bpy.ops.object.light_add(type='POINT',location=loc)
    light=bpy.context.object.data
    light.energy,light.color,light.shadow_soft_size=energy,color,radius
bpy.ops.object.camera_add(location=(0,0,0))
cam=bpy.context.object
cam.rotation_euler=(pi/2,0,0)
scene.camera=cam
cam.data.lens=24
cam.data.dof.use_dof=True
cam.data.dof.focus_distance=6.1
cam.data.dof.aperture_fstop=.12
if opts.shot=='macro':
    cam.data.lens=34
    cam.data.dof.focus_distance=3.66
    cam.data.dof.aperture_fstop=.42
    drive(cam,'location',0,'-.06+.019*max(0,10.7-10.3*@)**2')
    drive(cam,'location',1,'10.38-10.3*@')
    drive(cam,'location',2,'-.03+.33*sin((14.7-10.3*@)*.28)')
scene.frame_set(1)
scene.render.filepath='//frame-'
bpy.ops.wm.save_as_mainfile(filepath=str(out/(opts.shot+'.blend')),compress=True)
scene.render.resolution_percentage=opts.scale
scene.cycles.samples=opts.samples
if opts.frames=='all':
    scene.render.filepath=str(opts.folder or out)+'/'
    bpy.ops.render.render(animation=True)
else:
    for frame in map(int,opts.frames.split(',')):
        scene.frame_set(frame)
        scene.render.filepath=str((opts.folder or out)/f'{frame:04}.png')
        bpy.ops.render.render(write_still=True)
