"""One photoreal test still of the barbershop interior (Cycles). Args after --: out.png width samples"""
import bpy, bmesh, math, os, random, sys, time
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
A = os.path.join(ROOT, 'assets')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(ROOT, 'out', 'test.png')
WIDTH = int(argv[1]) if len(argv) > 1 else 960
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
PORTRAIT = 'portrait' in argv
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def link(o):
    scene.collection.objects.link(o)
    return o


# ---------------- materials ----------------
def principled(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, **extra):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    for k, v in extra.items():
        p.inputs[k.replace('_', ' ')].default_value = v
    return m


def textured(name, folder, scale=1.0, tint=(1, 1, 1), rough_add=0.0, bump=1.0, value=1.0, saturation=1.0):
    m = principled(name)
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapping = nt.nodes.new('ShaderNodeMapping')
    mapping.inputs['Scale'].default_value = (scale, scale, scale)
    info = nt.nodes.new('ShaderNodeObjectInfo')
    shift = nt.nodes.new('ShaderNodeVectorMath')
    shift.operation = 'ADD'
    mul = nt.nodes.new('ShaderNodeVectorMath')
    mul.operation = 'SCALE'
    mul.inputs['Scale'].default_value = 9.0
    nt.links.new(info.outputs['Random'], mul.inputs[0])
    nt.links.new(coord.outputs['Object'], shift.inputs[0])
    nt.links.new(mul.outputs[0], shift.inputs[1])
    nt.links.new(shift.outputs[0], mapping.inputs['Vector'])

    def image(file, data=False):
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(os.path.join(A, 'tex', folder, file), check_existing=True)
        if data:
            n.image.colorspace_settings.name = 'Non-Color'
        n.projection = 'BOX'
        n.projection_blend = 0.25
        nt.links.new(mapping.outputs['Vector'], n.inputs['Vector'])
        return n

    hsv = nt.nodes.new('ShaderNodeHueSaturation')
    hsv.inputs['Value'].default_value = value
    hsv.inputs['Saturation'].default_value = saturation
    nt.links.new(image('diff.jpg').outputs['Color'], hsv.inputs['Color'])
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1.0
    nt.links.new(hsv.outputs['Color'], mix.inputs['A'])
    mix.inputs['B'].default_value = (*tint, 1)
    nt.links.new(mix.outputs['Result'], p.inputs['Base Color'])
    add = nt.nodes.new('ShaderNodeMath')
    add.operation = 'ADD'
    add.use_clamp = True
    add.inputs[1].default_value = rough_add
    nt.links.new(image('rough.jpg', True).outputs['Color'], add.inputs[0])
    nt.links.new(add.outputs[0], p.inputs['Roughness'])
    nor = nt.nodes.new('ShaderNodeNormalMap')
    nor.space = 'OBJECT' if False else 'TANGENT'
    nor.inputs['Strength'].default_value = bump
    bumpn = nt.nodes.new('ShaderNodeBump')
    bumpn.inputs['Strength'].default_value = 0.35 * bump
    bumpn.inputs['Distance'].default_value = 0.01
    nt.links.new(image('diff.jpg', False).outputs['Color'], bumpn.inputs['Height'])
    nt.links.new(bumpn.outputs['Normal'], p.inputs['Normal'])
    return m


walnut = textured('walnut', 'wood_cabinet_worn_long', 0.9, (0.55, 0.36, 0.25), -0.12, 0.7)
brick = textured('brick', 'red_brick_03', 0.55, (0.55, 0.42, 0.36), 0.0, 1.6, 0.8)
plaster = textured('plaster', 'painted_plaster_wall', 0.5, (0.055, 0.115, 0.095), 0.1, 0.8)
ceiling_mat = principled('ceil', (0.03, 0.022, 0.018), 0.8)
marble_white = textured('marble_w', 'marble_01', 0.8, (0.92, 0.88, 0.8), -0.2, 0.15, 1.15, 0.5)
marble_black = textured('marble_b', 'marble_01', 0.8, (0.035, 0.037, 0.042), -0.2, 0.15, 1.0, 0.4)
counter_top = textured('marble_top', 'marble_01', 0.7, (0.9, 0.86, 0.8), -0.25, 0.1, 1.1, 0.5)
grout = principled('grout', (0.05, 0.045, 0.04), 0.9)
brass = principled('brass', (0.72, 0.49, 0.17), 0.24, 1.0)
chrome = principled('chrome', (0.8, 0.82, 0.84), 0.09, 1.0)
black = principled('black', (0.012, 0.012, 0.012), 0.35)
mirror_mat = principled('mirror', (0.82, 0.85, 0.85), 0.012, 1.0)
towel = principled('towel', (0.8, 0.78, 0.73), 0.95, Sheen_Weight=0.4)
bulb = principled('bulb', (1, 0.8, 0.55), 0.4, Emission_Color=(1.0, 0.66, 0.34, 1), Emission_Strength=18.0)
label_mat = principled('label', (0.75, 0.68, 0.52), 0.6)


def glass(name, color, rough=0.04):
    return principled(name, color, rough, 0.0, Transmission_Weight=1.0, IOR=1.46)


amber = glass('amber', (0.55, 0.2, 0.035))
green = glass('green', (0.08, 0.3, 0.14))
clear = glass('clear', (0.93, 0.96, 0.96), 0.01)
blue_liquid = glass('barbicide', (0.02, 0.2, 0.75), 0.02)
cream_cer = principled('ceramic', (0.72, 0.66, 0.55), 0.18, Coat_Weight=0.5)


# ---------------- geometry ----------------
def mesh_obj(name, bm, mat, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if mat:
        me.materials.append(mat)
    if smooth:
        for f in me.polygons:
            f.use_smooth = True
    return link(bpy.data.objects.new(name, me))


def box(name, size, loc, mat, bevel=0.008, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = mesh_obj(name, bm, mat)
    o.location = loc
    o.rotation_euler = rot
    if bevel:
        mod = o.modifiers.new('bevel', 'BEVEL')
        mod.width = min(bevel, min(size) * 0.45)
        mod.segments = 3
    return o


def lathe(name, profile, loc, mat, seg=40, smooth=True):
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bm.normal_update()
    o = mesh_obj(name, bm, mat, smooth)
    o.location = loc
    return o


def cylinder(name, r, h, loc, mat, rot=(0, 0, 0)):
    o = lathe(name, [(0.0001, 0), (r * 0.96, 0), (r, h * 0.02), (r, h * 0.98), (r * 0.96, h), (0.0001, h)], loc, mat, 32)
    o.rotation_euler = rot
    return o


def bottle(loc, kind, mat):
    s = random.uniform(0.85, 1.1)
    shapes = [
        [(0.0001, 0), (0.038, 0.004), (0.042, 0.02), (0.042, 0.135), (0.03, 0.165), (0.013, 0.185), (0.013, 0.215), (0.0001, 0.216)],
        [(0.0001, 0), (0.03, 0.004), (0.033, 0.015), (0.033, 0.175), (0.022, 0.2), (0.012, 0.21), (0.012, 0.23), (0.0001, 0.231)],
        [(0.0001, 0), (0.048, 0.004), (0.052, 0.02), (0.052, 0.095), (0.04, 0.115), (0.02, 0.125), (0.02, 0.14), (0.0001, 0.141)],
    ]
    p = [(r * s, z * s) for r, z in shapes[kind]]
    lathe('bottle', p, loc, mat)
    top = p[-1][1]
    cylinder('cap', p[-2][0] * 1.25, 0.022 * s, (loc[0], loc[1], loc[2] + top - 0.004), brass if kind != 1 else black)
    r = p[3][0] * 1.012
    lathe('label', [(r, p[2][1] + 0.025), (r, p[3][1] - 0.025)], loc, label_mat)


def curve_frame(name, points, depth, mat):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(points) - 1)
    for i, pt in enumerate(points):
        sp.points[i].co = (*pt, 1)
    sp.use_cyclic_u = True
    cu.bevel_depth = depth
    cu.bevel_resolution = 4
    cu.materials.append(mat)
    return link(bpy.data.objects.new(name, cu))


def arched_mirror(cx, z0, w, h, y):
    r = w / 2
    pts = [(cx - r, y, z0)]
    pts += [(cx - r * math.cos(math.pi * i / 36), y, z0 + h + r * math.sin(math.pi * i / 36)) for i in range(37)]
    pts += [(cx + r, y, z0)]
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new(p) for p in pts])
    bm.normal_update()
    if face.normal.y > 0:
        face.normal_flip()
    mesh_obj('mirror', bm, mirror_mat)
    curve_frame('frame', [(p[0], y - 0.012, p[2]) for p in pts], 0.028, brass)
    inner = []
    for p in pts:
        inner.append((cx + (p[0] - cx) * 0.93, y - 0.006, z0 + 0.035 + (p[2] - z0) * 0.972))
    curve_frame('frame2', inner, 0.006, brass)


def import_model(name, loc, rz=0.0, scale=1.0):
    before = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(A, 'model', name, name + '.gltf'))
    new = [o for o in scene.objects if o not in before]
    holder = link(bpy.data.objects.new(name + '_root', None))
    for o in new:
        if o.parent is None:
            o.parent = holder
    holder.location = loc
    holder.rotation_euler = (0, 0, rz)
    holder.scale = (scale,) * 3
    return holder


# ---------------- room ----------------
BACK = 2.55
box('grout', (11, 9, 0.02), (0, -0.6, -0.02), grout, 0)
T = 0.42
protos = {}
for ix in range(-13, 14):
    for iy in range(-12, 9):
        key = (ix + iy) % 2
        x, y = ix * T, iy * T
        if y > BACK:
            continue
        if key not in protos:
            protos[key] = box(f'tile{key}', (T - 0.004, T - 0.004, 0.02), (x, y, -0.005), marble_white if key else marble_black, 0.0025)
        else:
            o = link(protos[key].copy())
            o.location = (x, y, -0.005)
            o.rotation_euler = (0, 0, random.randrange(4) * math.pi / 2)

box('backwall', (11, 0.2, 4.2), (0, BACK + 0.1, 2.1), plaster, 0)
box('leftwall', (0.2, 9, 4.2), (-4.3, -0.6, 2.1), brick, 0)
box('rightwall', (0.2, 9, 4.2), (4.3, -0.6, 2.1), brick, 0)
box('ceiling', (11, 9, 0.2), (0, -0.6, 3.75), ceiling_mat, 0)
# brick pier on the right so the frame has depth and a second material
box('pier', (1.05, 0.22, 3.7), (3.25, BACK - 0.06, 1.85), brick, 0.01)
for bx in (-1.9, 0.9, 3.0):
    box('beam', (0.14, 9, 0.18), (bx, -0.6, 3.56), walnut, 0.012)

# walnut wainscot: separate boards so every joint catches light
x = -4.2
while x < 4.2:
    box('board', (0.158, 0.035, 0.92), (x, BACK - 0.02, 0.46), walnut, 0.012)
    x += 0.163
box('rail', (8.6, 0.07, 0.07), (0, BACK - 0.035, 0.95), walnut, 0.018)
box('rail_brass', (8.6, 0.02, 0.016), (0, BACK - 0.075, 0.995), brass, 0.004)
box('skirting', (8.6, 0.06, 0.11), (0, BACK - 0.035, 0.055), walnut, 0.012)

# ---------------- mirrors, counter, things on it ----------------
STATIONS = (-0.55, 1.45)
for sx in STATIONS:
    arched_mirror(sx, 1.12, 1.12, 1.02, BACK - 0.018)

CW, CY = 4.3, BACK - 0.3
box('counter_top', (CW, 0.52, 0.05), (0.45, CY, 0.9), counter_top, 0.012)
box('counter_body', (CW - 0.16, 0.44, 0.3), (0.45, CY + 0.03, 0.72), walnut, 0.012)
n = 8
for i in range(n):
    w = (CW - 0.2) / n
    dx = 0.45 - (CW - 0.2) / 2 + w * (i + 0.5)
    box('drawer', (w - 0.03, 0.02, 0.2), (dx, CY - 0.195, 0.72), walnut, 0.008)
    cylinder('pull', 0.007, 0.13, (dx - 0.065, CY - 0.222, 0.745), brass, (0, math.pi / 2, 0))
for lx in (-1.62, 0.45, 2.52):
    cylinder('leg', 0.022, 0.57, (lx, CY - 0.17, 0), brass)

top = 0.926
for sx in STATIONS:
    for k, (dx, kind, mat) in enumerate(((-0.47, 0, amber), (-0.37, 1, green), (-0.285, 2, amber), (0.3, 1, amber), (0.4, 0, green))):
        bottle((sx + dx + random.uniform(-0.01, 0.01), CY + random.uniform(0.03, 0.13), top), kind, mat)
    # disinfectant jar with combs
    jx, jy = sx + 0.12, CY + 0.03
    lathe('jar', [(0.0001, 0), (0.05, 0.002), (0.054, 0.012), (0.054, 0.19), (0.048, 0.2)], (jx, jy, top), clear)
    lathe('liquid', [(0.0001, 0.008), (0.047, 0.01), (0.047, 0.13), (0.0001, 0.131)], (jx, jy, top), blue_liquid)
    cylinder('lid', 0.056, 0.025, (jx, jy, top + 0.198), chrome)
    for c in range(3):
        box('comb', (0.018, 0.005, 0.19), (jx - 0.02 + 0.02 * c, jy, top + 0.1), black, 0.002, (0, random.uniform(-0.18, 0.18), 0))
    # shaving mug and brush
    lathe('mug', [(0.0001, 0), (0.042, 0.003), (0.046, 0.02), (0.05, 0.085), (0.043, 0.085), (0.04, 0.02), (0.0001, 0.018)], (sx - 0.14, CY - 0.05, top), cream_cer)
    cylinder('brush_grip', 0.016, 0.06, (sx - 0.14, CY - 0.05, top + 0.07), walnut)
    lathe('bristles', [(0.016, 0), (0.028, 0.05), (0.022, 0.065), (0.0001, 0.07)], (sx - 0.14, CY - 0.05, top + 0.128), towel)
    # clippers and scissors lying on a towel
    box('mat_towel', (0.34, 0.2, 0.014), (sx - 0.02 + 0.55, CY - 0.09, top + 0.006), towel, 0.006, (0, 0, 0.08))
    box('clipper', (0.05, 0.16, 0.038), (sx + 0.49, CY - 0.09, top + 0.033), black, 0.015, (0, 0, 0.35))
    box('blade', (0.045, 0.02, 0.02), (sx + 0.462, CY - 0.012, top + 0.032), chrome, 0.004, (0, 0, 0.35))
    for s in (-1, 1):
        box('scissor', (0.008, 0.15, 0.006), (sx + 0.6, CY - 0.09, top + 0.018), chrome, 0.002, (0, 0, 0.5 + s * 0.14))

# rolled towels in a stack
for i, (tx, tz) in enumerate(((-1.45, 0), (-1.31, 0), (-1.17, 0), (-1.38, 0.115), (-1.24, 0.115), (-1.31, 0.23))):
    cylinder('towel', 0.064, 0.27, (tx, CY + 0.17, top + 0.064 + tz), towel, (math.pi / 2, 0, 0))

# ---------------- furniture from the model library ----------------
import_model('BarberShopChair_01', (0.62, 0.55, 0.004), math.radians(38), 1.02)
import_model('BarberShopChair_01', (2.15, 1.5, 0.004), math.radians(58), 1.02)
import_model('potted_plant_01', (-3.25, 1.15, 0.0), math.radians(20), 1.15)
import_model('potted_plant_02', (-2.95, 1.75, 0.0), math.radians(-30), 1.25)
import_model('sofa_02', (-2.35, 2.05, 0.0), 0, 1.0)
import_model('fancy_picture_frame_01', (-2.55, BACK - 0.02, 1.95), 0, 1.15)
import_model('fancy_picture_frame_01', (-1.82, BACK - 0.02, 1.72), 0, 0.8)

# ---------------- brass pendants ----------------
def pendant(x, y, z):
    cylinder('cord', 0.006, 3.65 - z - 0.2, (x, y, z + 0.19), black)
    lathe('shade_out', [(0.21, 0), (0.205, 0.03), (0.17, 0.11), (0.1, 0.165), (0.032, 0.185), (0.03, 0.225), (0.0001, 0.227)], (x, y, z), brass)
    lathe('shade_in', [(0.207, 0.001), (0.165, 0.1), (0.095, 0.155), (0.0001, 0.17)], (x, y, z), cream_cer)
    lathe('bulb', [(0.0001, 0.02), (0.035, 0.035), (0.045, 0.065), (0.03, 0.095), (0.012, 0.11), (0.012, 0.15)], (x, y, z), bulb)
    l = bpy.data.lights.new('lamp', 'AREA')
    l.shape = 'DISK'
    l.size = 0.18
    l.energy = 24
    l.color = (1.0, 0.68, 0.4)
    o = link(bpy.data.objects.new('lamp', l))
    o.location = (x, y, z - 0.005)


for sx in STATIONS:
    pendant(sx, BACK - 0.55, 2.42)
pendant(-2.35, BACK - 0.7, 2.5)

# ---------------- brass lettering ----------------
def lettering(text, size, loc, mat, font_path, spacing=1.0, extrude=0.014):
    cu = bpy.data.curves.new(text, 'FONT')
    cu.body = text
    cu.size = size
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.space_character = spacing
    cu.extrude = extrude
    cu.bevel_depth = 0.0025
    if font_path and os.path.exists(font_path):
        cu.font = bpy.data.fonts.load(font_path)
    cu.materials.append(mat)
    o = link(bpy.data.objects.new(text, cu))
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, 0)
    return o


SERIF = '/System/Library/Fonts/Supplemental/Didot.ttc'
lettering('YOUR  BARBERSHOP', 0.25, (0.45, BACK - 0.035, 2.98), brass, SERIF, 1.12)
lettering('CUTS  ·  SHAVES  ·  BEARDS', 0.078, (0.45, BACK - 0.03, 2.77), brass, SERIF, 1.3, 0.006)
for side in (-1, 1):
    box('flourish', (0.42, 0.01, 0.008), (0.45 + side * 1.07, BACK - 0.02, 2.77), brass, 0.002)

# ---------------- light ----------------
def area(name, loc, target, energy, color, size, size_y=None):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy = energy
    l.color = color
    l.shape = 'RECTANGLE'
    l.size = size
    l.size_y = size_y or size
    o = link(bpy.data.objects.new(name, l))
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


area('window', (-3.9, -1.3, 2.1), (0.6, 0.9, 0.7), 190, (1.0, 0.84, 0.64), 1.5, 2.1)
area('fill', (2.2, -3.6, 2.6), (0.4, 0.8, 0.9), 45, (0.72, 0.82, 1.0), 2.5)
area('rim', (3.7, 0.2, 2.5), (0.6, 0.7, 1.0), 70, (1.0, 0.72, 0.45), 0.9)
area('wash', (0.45, 1.75, 3.45), (0.45, BACK, 2.7), 14, (1.0, 0.76, 0.5), 2.4, 0.25)

world = bpy.data.worlds.new('w')
scene.world = world
world.use_nodes = True
nt = world.node_tree
env = nt.nodes.new('ShaderNodeTexEnvironment')
env.image = bpy.data.images.load(os.path.join(A, 'hdri', 'comfy_cafe', 'env.hdr'))
coord = nt.nodes.new('ShaderNodeTexCoord')
mapping = nt.nodes.new('ShaderNodeMapping')
mapping.inputs['Rotation'].default_value = (0, 0, math.radians(120))
nt.links.new(coord.outputs['Generated'], mapping.inputs['Vector'])
nt.links.new(mapping.outputs['Vector'], env.inputs['Vector'])
bg = nt.nodes['Background']
nt.links.new(env.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 0.55

# ---------------- camera and render ----------------
# Level camera (no tilt, no turn): the back wall stays parallel to the screen, so the
# page can set the visitor's own shop name on the wall as ordinary type.
cam = bpy.data.cameras.new('cam')
co = link(bpy.data.objects.new('cam', cam))
co.rotation_euler = (math.pi / 2, 0, 0)
if PORTRAIT:
    cam.lens = 43
    co.location = (0.55, -4.7, 1.62)
    cam.shift_y = 0.0
else:
    cam.lens = 32
    co.location = (-0.35, -4.0, 1.5)
    cam.shift_x = -0.06
    cam.shift_y = -0.012
cam.dof.use_dof = True
cam.dof.focus_distance = 0.35 - co.location.y
cam.dof.aperture_fstop = 2.6
scene.camera = co

scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == 'METAL'
c = scene.cycles
c.device = 'GPU'
c.samples = SAMPLES
c.use_adaptive_sampling = True
c.adaptive_threshold = 0.015
c.use_denoising = True
c.denoiser = 'OPENIMAGEDENOISE'
c.max_bounces = 8
c.sample_clamp_indirect = 8
c.caustics_reflective = False
c.caustics_refractive = False
scene.render.resolution_x = WIDTH
scene.render.resolution_y = round(WIDTH * 16 / 9) if PORTRAIT else round(WIDTH * 9 / 16)
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = OUT
scene.view_settings.view_transform = 'AgX'
for look in ('AgX - Medium High Contrast', 'Medium High Contrast'):
    try:
        scene.view_settings.look = look
        break
    except TypeError:
        pass
scene.view_settings.exposure = 0.15

start = time.time()
bpy.ops.render.render(write_still=True)
print('RENDERED', OUT, round(time.time() - start), 'seconds')
