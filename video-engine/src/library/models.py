"""Blender background model builders. Coordinates are X horizontal, Z up."""
from math import sin, cos, pi, sqrt
from pathlib import Path
import argparse
import random
import sys
import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parents[2] / 'out' / 'models'
palette = dict(red=(.74,.024,.04), pink=(.93,.21,.18), vein=(.045,.3,.62),
               teal=(.018,.55,.55), gold=(1,.5,.065), ivory=(.95,.79,.53),
               dusk=(.035,.076,.15), plum=(.28,.03,.06), sea=(.05,.24,.28))


def start():
    global scene, materials
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
    scene.render.fps = 30
    scene.frame_end = 120
    scene.world = bpy.data.worlds.new('Night')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.006,.018,.047,1)
    materials = {}
    for name, color in palette.items():
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        mat.diffuse_color = (*color,1)
        shader = mat.node_tree.nodes['Principled BSDF']
        shader.inputs['Base Color'].default_value = (*color,1)
        shader.inputs['Roughness'].default_value = .34
        materials[name] = mat
    for loc, power, tint in [((-4,-5,6),920,(1,.84,.68)), ((4,2,4),1250,(.44,.8,1)),
                              ((3,-6,-1),420,(.91,.62,.75))]:
        bpy.ops.object.light_add(type='AREA',location=loc)
        light = bpy.context.object
        light.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        light.data.energy,light.data.size,light.data.color = power,5,tint
    bpy.ops.object.camera_add(location=(0,-14,1.1))
    scene.camera = bpy.context.object
    scene.camera.rotation_euler = (-scene.camera.location).to_track_quat('-Z','Y').to_euler()
    scene.camera.data.type = 'ORTHO'
    scene.camera.data.ortho_scale = 11.5


def group(name, loc):
    obj = bpy.data.objects.new(name,None)
    scene.collection.objects.link(obj)
    obj.location = loc
    return obj


def finish(obj, name, color, parent=None):
    obj.name = name
    obj.data.materials.append(materials[color])
    obj.parent = parent
    if obj.type == 'MESH':
        for face in obj.data.polygons:
            face.use_smooth = True
    return obj


def ball(name, loc, size, color, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=18,location=loc)
    obj = bpy.context.object
    obj.scale = (size,)*3 if isinstance(size,(int,float)) else size
    return finish(obj,name,color,parent)


def tube(name, points, radius, color, parent=None):
    data = bpy.data.curves.new(name,'CURVE')
    data.dimensions = '3D'
    data.bevel_depth = radius
    data.bevel_resolution = 4
    data.use_fill_caps = True
    spline = data.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for p,v in zip(spline.bezier_points,points):
        p.co = v
        p.handle_left_type = p.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    return finish(obj,name,color,parent)


def animate(obj, attr, axis, expression):
    # Simple Blender expressions keep the saved file independent of Python handlers.
    obj.driver_add(attr,axis).driver.expression = expression.replace('@','((frame-1)/119)')


def blood():
    rng = random.Random(21)
    for sign in (-1,1):
        for i in range(3):
            tube('Vessel wall',[(-8,i*.63,sign*2.95),(0,i*.63,sign*2.58),(8,i*.63,sign*2.95)],
                 .45,('plum','red','pink')[i])
    # Biconcave surface of revolution, with a closed edge and two dimples.
    bpy.ops.mesh.primitive_uv_sphere_add(segments=56,ring_count=36)
    cell = finish(bpy.context.object,'Erythrocyte','red')
    for vertex in cell.data.vertices:
        v = vertex.co
        r2 = v.x**2+v.y**2
        v.z *= .11+.58*r2
    for i in range(32):
        obj = cell if not i else cell.copy()
        if i:
            scene.collection.objects.link(obj)
        lane = i%4
        depth = rng.uniform(-.5,.5)
        size = rng.uniform(.39,.59)
        obj.scale = (size,)*3
        obj.location.y = depth
        animate(obj,'location',0,f'{(i//4)*3.35-14+lane*.67}+7*@')
        animate(obj,'location',2,f'{(lane-1.5)*1.03}+.13*sin({i}+5*@)')
        animate(obj,'rotation_euler',0,f'{i*1.61}+2.3*@')
        animate(obj,'rotation_euler',1,f'{i}+.6*sin(5*@+{i})')
    for i in range(75):
        obj = ball('Plasma particle',(0,rng.uniform(-1,2),rng.uniform(-2,2)),rng.uniform(.012,.046),'gold')
        animate(obj,'location',0,f'{rng.uniform(-11,6)}+5*@')


def lungs():
    tube('Trachea',[(0,0,2.9),(0,0,1.1)],.23,'ivory')
    for i in range(8):
        ball('Cartilage',(0,0,1.25+.21*i),(.27,.27,.075),'teal')
    for s in (-1,1):
        lobe = group('Lung',(s*.3,0,1.3))
        skin = ball('Lung tissue',(s*1.11,.23,-1.38),(1.1,.74,1.87),'pink',lobe)
        for vertex in skin.data.vertices:
            v = vertex.co
            v.x *= 1-.29*v.z
            if v.z < -.68:
                v.z = -.68+.42*(v.z+.68)
        for axis, amount in enumerate((.13,.15,.19)):
            animate(lobe,'scale',axis,f'1+{amount}*sin(pi*@)**2')
        tube('Bronchus',[(-s*.3,-.2,-.12),(s*.65,-.56,-.85),(s*1.02,-.61,-2.45)],.105,'ivory',lobe)
        for i in range(5):
            z = -.87-.3*i
            x = s*(.66+.075*i)
            d = s*(1 if i%2==0 else -1)
            tube('Branch',[(x,-.62,z),(x+.42*d,-.65,z-.17),(x+.62*d,-.59,z-.54)],.052,'ivory',lobe)
    muscle = tube('Diaphragm',[(-3,0,-2.55),(0,0,-1.83),(3,0,-2.55)],.1,'teal')
    animate(muscle,'location',2,'-.57*sin(pi*@)**2')


def elbow():
    pivot = group('Elbow hinge',(-.85,0,-1.25))
    tube('Humerus',[(-4,0,1.88),(-.85,0,-1.25)],.25,'ivory')
    for pos in [(-4,0,1.88),(-.85,0,-1.25)]:
        ball('Joint',pos,.41,'ivory')
    for y in [-.19,.19]:
        tube('Forearm',[(0,y,0),(3.35,y,.11)],.125,'ivory',pivot)
    ball('Wrist',(3.4,0,.1),(.28,.42,.3),'teal',pivot)
    ball('Palm',(3.92,0,.1),(.49,.5,.21),'pink',pivot)
    for i in range(4):
        tube('Finger',[(4.14,(i-1.5)*.22,.1),(4.95-.13*abs(i-1.4),(i-1.5)*.24,.04)],.095,'pink',pivot)
    tube('Thumb',[(3.7,-.3,.1),(4,-.76,.23),(4.27,-.85,.24)],.14,'pink',pivot)
    animate(pivot,'rotation_euler',1,'-.88*(.5-.5*cos(pi*@))')
    muscle = ball('Upper arm flexor',(-2.18,-.29,.6),(1.85,.42,.46),'red')
    muscle.rotation_euler.y = .79
    tube('Proximal tendon',[(-4,0,1.88),(-3.2,-.25,1.6)],.115,'ivory')
    tube('Distal tendon',[(-1.5,-.35,-.12),(-.88,-.36,-.93),(-.75,-.23,-1.29)],.108,'ivory')
    animate(muscle,'scale',0,'1.85-.3*@')
    animate(muscle,'scale',2,'.46+.22*@')


def synapse():
    for s in [-1,1]:
        ball('Terminal' if s<0 else 'Receiving cell',(s*2.28,0,0),(1.66,1.62,2.16),'teal' if s<0 else 'vein')
        tube('Fibre',[(s*2.4,0,0),(s*6,0,0)],.72,'sea')
    for i in range(7):
        z = (i-3)*.42
        x = 2.28-1.66*sqrt(1-(z/2.16)**2)
        for s in (-1,1):
            ball('Receptor',(x-.04,-.35,z+s*.115),(.18,.13,.08),'pink')
        packet = ball('Transmitter',(0,-.35,z),.096,'gold')
        animate(packet,'location',0,f'{x-.17}*(2*min(1,max(0,(@-{.07*i})*2))-1)')
        animate(packet,'location',2,f'{z}+.08*sin(2*pi*min(1,max(0,(@-{.07*i})*2)))')


def orbit():
    ball('Sun',(0,0,0),.96,'gold')
    for i, radius in enumerate((1.7,2.7,4.35)):
        positions = [(radius*cos(a*pi/48),radius*sin(a*pi/48),.51*radius*sin(a*pi/48)) for a in range(97)]
        tube('Orbit',positions,.012,'sea')
        planet = ball('Planet',(0,0,0),(.15,.25,.36)[i],('ivory','pink','teal')[i])
        angle = f'({i}+2*pi*@*{(4.35/radius)**1.5})'
        for k,expr in enumerate(('cos','sin','sin')):
            animate(planet,'location',k,f'{radius*(.51 if k==2 else 1)}*{expr}({angle})')


builders = dict(blood=blood,lungs=lungs,elbow=elbow,synapse=synapse,orbit=orbit)
parser = argparse.ArgumentParser()
parser.add_argument('--model', choices=list(builders))
parser.add_argument('--frames-dir',type=Path)
parser.add_argument('--frames', default='1,60,120')
parser.add_argument('--scale',type=int,default=40)
parser.add_argument('--samples',type=int,default=4)
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
for name,build in builders.items():
    if args.model and name != args.model:
        continue
    folder = OUT / name
    folder.mkdir(exist_ok=True,parents=True)
    start()
    build()
    scene.frame_set(1)
    scene.render.filepath = f'//{name}-'
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/f'{name}.blend'),compress=True)
    scene.render.resolution_percentage = args.scale
    scene.cycles.samples = args.samples
    scene.render.use_persistent_data = True
    if args.frames == 'all':
        scene.render.filepath = str(args.frames_dir or folder) + '/'
        bpy.ops.render.render(animation=True)
        continue
    for frame in map(int,args.frames.split(',')):
        scene.frame_set(frame)
        scene.render.filepath = str((args.frames_dir or folder)/f'{frame:04}.png')
        bpy.ops.render.render(write_still=True)
