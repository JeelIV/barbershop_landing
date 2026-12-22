"""The walk from the pavement to the barber chair, rendered as still frames (Blender Cycles).

    blender -b --factory-startup -P render/journey.py -- d 72            # all desktop frames
    blender -b --factory-startup -P render/journey.py -- m 60            # all phone frames
    blender -b --factory-startup -P render/journey.py -- d 72 0,30,71 draft   # a few quick checks

Frames that already exist are skipped, so a stopped run can simply be started again.
The shop name is NOT rendered: the page writes it onto the blank signs, using meta-*.json.
Models, textures and lighting come from Poly Haven (CC0); render/fetch.py downloads them.
"""
import bpy, bmesh, json, math, os, random, sys, time
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT = os.path.abspath(os.path.dirname(__file__))
A = os.path.join(ROOT, 'assets')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
DEVICE = argv[0] if argv else 'd'
COUNT = int(argv[1]) if len(argv) > 1 else 72
ONLY = [int(v) for v in argv[2].split(',')] if len(argv) > 2 and argv[2] != 'all' else None
DRAFT = 'draft' in argv
PHONE = DEVICE == 'm'
OUT = os.path.join(ROOT, 'out', ('draft-' if DRAFT else '') + DEVICE)
os.makedirs(OUT, exist_ok=True)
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
    spread = nt.nodes.new('ShaderNodeVectorMath')
    spread.operation = 'SCALE'
    spread.inputs['Scale'].default_value = 9.0
    nt.links.new(info.outputs['Random'], spread.inputs[0])
    shift = nt.nodes.new('ShaderNodeVectorMath')
    shift.operation = 'ADD'
    nt.links.new(coord.outputs['Object'], shift.inputs[0])
    nt.links.new(spread.outputs[0], shift.inputs[1])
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

    diffuse = image('diff.jpg')
    hsv = nt.nodes.new('ShaderNodeHueSaturation')
    hsv.inputs['Value'].default_value = value
    hsv.inputs['Saturation'].default_value = saturation
    nt.links.new(diffuse.outputs['Color'], hsv.inputs['Color'])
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
    relief = nt.nodes.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value = 0.35 * bump
    relief.inputs['Distance'].default_value = 0.01
    nt.links.new(diffuse.outputs['Color'], relief.inputs['Height'])
    nt.links.new(relief.outputs['Normal'], p.inputs['Normal'])
    return m


walnut = textured('walnut', 'wood_cabinet_worn_long', 0.9, (0.55, 0.36, 0.25), -0.12, 0.7)
brick = textured('brick', 'red_brick_03', 0.55, (0.55, 0.42, 0.36), 0.0, 1.6, 0.8)
plaster = textured('plaster', 'painted_plaster_wall', 0.5, (0.055, 0.115, 0.095), 0.1, 0.8)
paint = textured('paint', 'painted_plaster_wall', 0.8, (0.03, 0.078, 0.064), -0.3, 0.35)
marble_white = textured('marble_w', 'marble_01', 0.8, (0.92, 0.88, 0.8), -0.2, 0.15, 1.15, 0.5)
marble_black = textured('marble_b', 'marble_01', 0.8, (0.035, 0.037, 0.042), -0.2, 0.15, 1.0, 0.4)
counter_top = textured('marble_top', 'marble_01', 0.7, (0.9, 0.86, 0.8), -0.25, 0.1, 1.1, 0.5)
pavement = textured('pavement', 'marble_01', 0.9, (0.13, 0.135, 0.15), -0.12, 0.9, 1.0, 0.0)
ceiling_mat = principled('ceil', (0.03, 0.022, 0.018), 0.8)
grout = principled('grout', (0.05, 0.045, 0.04), 0.9)
board_mat = principled('signboard', (0.006, 0.012, 0.01), 0.28)
brass = principled('brass', (0.72, 0.49, 0.17), 0.24, 1.0)
chrome = principled('chrome', (0.8, 0.82, 0.84), 0.09, 1.0)
black = principled('black', (0.012, 0.012, 0.012), 0.35)
mirror_mat = principled('mirror', (0.82, 0.85, 0.85), 0.012, 1.0)
towel = principled('towel', (0.8, 0.78, 0.73), 0.95, Sheen_Weight=0.4)
bulb = principled('bulb', (1, 0.8, 0.55), 0.4, Emission_Color=(1.0, 0.66, 0.34, 1), Emission_Strength=18.0)
label_mat = principled('label', (0.75, 0.68, 0.52), 0.6)
gold_paint = principled('goldpaint', (0.8, 0.58, 0.22), 0.3, 0.8, Emission_Color=(0.8, 0.55, 0.2, 1), Emission_Strength=0.25)
red_card = principled('redcard', (0.35, 0.02, 0.015), 0.4, Emission_Color=(0.5, 0.03, 0.02, 1), Emission_Strength=0.5)
white_card = principled('whitecard', (0.85, 0.83, 0.78), 0.5, Emission_Color=(0.9, 0.88, 0.8, 1), Emission_Strength=0.6)


def glass(name, color, rough=0.04):
    return principled(name, color, rough, 0.0, Transmission_Weight=1.0, IOR=1.46)


def pane(name, reflect=0.06):
    """Flat window glass: mostly clear, with a little of the street reflected in it."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    clear_bsdf = nt.nodes.new('ShaderNodeBsdfTransparent')
    gloss = nt.nodes.new('ShaderNodeBsdfGlossy')
    gloss.inputs['Roughness'].default_value = 0.01
    mix = nt.nodes.new('ShaderNodeMixShader')
    mix.inputs['Fac'].default_value = reflect
    nt.links.new(clear_bsdf.outputs[0], mix.inputs[1])
    nt.links.new(gloss.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m


def pole_stripes():
    m = principled('stripes', (1, 1, 1), 0.3)
    nt = m.node_tree
    coord = nt.nodes.new('ShaderNodeTexCoord')
    xyz = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(coord.outputs['Object'], xyz.inputs[0])

    def math_node(op, a=None, b=None):
        n = nt.nodes.new('ShaderNodeMath')
        n.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            elif v is not None:
                nt.links.new(v, n.inputs[i])
        return n.outputs[0]

    angle = math_node('ARCTAN2', xyz.outputs['Y'], xyz.outputs['X'])
    turn = math_node('DIVIDE', angle, 2 * math.pi)
    twist = math_node('ADD', turn, math_node('MULTIPLY', xyz.outputs['Z'], 3.2))
    band = math_node('FRACT', twist)
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, (0.5, 0.012, 0.01, 1)
    els[1].position, els[1].color = 0.25, (0.8, 0.78, 0.72, 1)
    for pos, col in ((0.5, (0.012, 0.05, 0.35, 1)), (0.75, (0.8, 0.78, 0.72, 1))):
        e = els.new(pos)
        e.color = col
    nt.links.new(band, ramp.inputs['Fac'])
    p = nt.nodes['Principled BSDF']
    nt.links.new(ramp.outputs['Color'], p.inputs['Base Color'])
    nt.links.new(ramp.outputs['Color'], p.inputs['Emission Color'])
    p.inputs['Emission Strength'].default_value = 0.55
    return m


amber = glass('amber', (0.55, 0.2, 0.035))
green = glass('green', (0.08, 0.3, 0.14))
clear = glass('clear', (0.93, 0.96, 0.96), 0.01)
blue_liquid = glass('barbicide', (0.02, 0.2, 0.75), 0.02)
cream_cer = principled('ceramic', (0.72, 0.66, 0.55), 0.18, Coat_Weight=0.5)
window_glass = pane('pane')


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


def span(name, x0, x1, z0, z1, y, depth, mat, bevel=0.008):
    return box(name, (x1 - x0, depth, z1 - z0), ((x0 + x1) / 2, y, (z0 + z1) / 2), mat, bevel)


def lathe(name, profile, loc, mat, seg=40, smooth=True):
    bm = bmesh.new()
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)] for r, z in profile]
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
    cylinder('cap', p[-2][0] * 1.25, 0.022 * s, (loc[0], loc[1], loc[2] + p[-1][1] - 0.004), brass if kind != 1 else black)
    r = p[3][0] * 1.012
    lathe('label', [(r, p[2][1] + 0.025), (r, p[3][1] - 0.025)], loc, label_mat)


def curve(name, points, depth, mat, closed=True):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(points) - 1)
    for i, pt in enumerate(points):
        sp.points[i].co = (*pt, 1)
    sp.use_cyclic_u = closed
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
    curve('frame', [(p[0], y - 0.012, p[2]) for p in pts], 0.028, brass)
    curve('frame2', [(cx + (p[0] - cx) * 0.93, y - 0.006, z0 + 0.035 + (p[2] - z0) * 0.972) for p in pts], 0.006, brass)


def import_model(name, loc, rz=0.0, scale=1.0):
    before = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(A, 'model', name, name + '.gltf'))
    holder = link(bpy.data.objects.new(name + '_root', None))
    for o in [o for o in scene.objects if o not in before and o != holder]:
        if o.parent is None:
            o.parent = holder
    holder.location = loc
    holder.rotation_euler = (0, 0, rz)
    holder.scale = (scale,) * 3
    return holder


SERIF = '/System/Library/Fonts/Supplemental/Didot.ttc'


def lettering(text, size, loc, mat, spacing=1.0, extrude=0.014):
    cu = bpy.data.curves.new(text, 'FONT')
    cu.body = text
    cu.size = size
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.space_character = spacing
    cu.extrude = extrude
    cu.bevel_depth = 0.0015
    if os.path.exists(SERIF):
        cu.font = bpy.data.fonts.load(SERIF, check_existing=True)
    cu.materials.append(mat)
    o = link(bpy.data.objects.new(text, cu))
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, 0)
    return o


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


# ---------------- room ----------------
BACK = 2.55
FRONT = -5.2
box('grout', (11, 7.7, 0.02), (0, -1.3, -0.02), grout, 0)
T = 0.42
protos = {}
for ix in range(-10, 11):
    for iy in range(-12, 7):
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

box('backwall', (9, 0.2, 4.2), (0, BACK + 0.1, 2.1), plaster, 0)
box('leftwall', (0.2, 7.8, 4.2), (-4.4, -1.3, 2.1), brick, 0)
box('rightwall', (0.2, 7.8, 4.2), (4.4, -1.3, 2.1), brick, 0)
box('ceiling', (9, 7.8, 0.2), (0, -1.3, 3.85), ceiling_mat, 0)
box('pier', (1.05, 0.22, 3.75), (3.35, BACK - 0.06, 1.87), brick, 0.01)
for bx in (-1.9, 0.9, 3.0):
    box('beam', (0.14, 7.7, 0.18), (bx, -1.3, 3.66), walnut, 0.012)

x = -4.3
while x < 4.3:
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
for i in range(8):
    w = (CW - 0.2) / 8
    dx = 0.45 - (CW - 0.2) / 2 + w * (i + 0.5)
    box('drawer', (w - 0.03, 0.02, 0.2), (dx, CY - 0.195, 0.72), walnut, 0.008)
    cylinder('pull', 0.007, 0.13, (dx - 0.065, CY - 0.222, 0.745), brass, (0, math.pi / 2, 0))
for lx in (-1.62, 0.45, 2.52):
    cylinder('leg', 0.022, 0.57, (lx, CY - 0.17, 0), brass)

top = 0.926
for sx in STATIONS:
    for dx, kind, mat in ((-0.47, 0, amber), (-0.37, 1, green), (-0.285, 2, amber), (0.3, 1, amber), (0.4, 0, green)):
        bottle((sx + dx + random.uniform(-0.01, 0.01), CY + random.uniform(0.03, 0.13), top), kind, mat)
    jx, jy = sx + 0.12, CY + 0.03
    lathe('jar', [(0.0001, 0), (0.05, 0.002), (0.054, 0.012), (0.054, 0.19), (0.048, 0.2)], (jx, jy, top), clear)
    lathe('liquid', [(0.0001, 0.008), (0.047, 0.01), (0.047, 0.13), (0.0001, 0.131)], (jx, jy, top), blue_liquid)
    cylinder('lid', 0.056, 0.025, (jx, jy, top + 0.198), chrome)
    for c in range(3):
        box('comb', (0.018, 0.005, 0.19), (jx - 0.02 + 0.02 * c, jy, top + 0.1), black, 0.002, (0, random.uniform(-0.18, 0.18), 0))
    lathe('mug', [(0.0001, 0), (0.042, 0.003), (0.046, 0.02), (0.05, 0.085), (0.043, 0.085), (0.04, 0.02), (0.0001, 0.018)], (sx - 0.14, CY - 0.05, top), cream_cer)
    cylinder('brush_grip', 0.016, 0.06, (sx - 0.14, CY - 0.05, top + 0.07), walnut)
    lathe('bristles', [(0.016, 0), (0.028, 0.05), (0.022, 0.065), (0.0001, 0.07)], (sx - 0.14, CY - 0.05, top + 0.128), towel)
    box('mat_towel', (0.34, 0.2, 0.014), (sx + 0.53, CY - 0.09, top + 0.006), towel, 0.006, (0, 0, 0.08))
    box('clipper', (0.05, 0.16, 0.038), (sx + 0.49, CY - 0.09, top + 0.033), black, 0.015, (0, 0, 0.35))
    box('blade', (0.045, 0.02, 0.02), (sx + 0.462, CY - 0.012, top + 0.032), chrome, 0.004, (0, 0, 0.35))
    for s in (-1, 1):
        box('scissor', (0.008, 0.15, 0.006), (sx + 0.6, CY - 0.09, top + 0.018), chrome, 0.002, (0, 0, 0.5 + s * 0.14))

for tx, tz in ((-1.45, 0), (-1.31, 0), (-1.17, 0), (-1.38, 0.115), (-1.24, 0.115), (-1.31, 0.23)):
    cylinder('towel', 0.064, 0.27, (tx, CY + 0.17, top + 0.064 + tz), towel, (math.pi / 2, 0, 0))

lettering('CUTS  ·  SHAVES  ·  BEARDS', 0.078, (0.45, BACK - 0.03, 2.77), brass, 1.3, 0.006)
for side in (-1, 1):
    box('flourish', (0.42, 0.01, 0.008), (0.45 + side * 1.07, BACK - 0.02, 2.77), brass, 0.002)

# ---------------- furniture ----------------
import_model('BarberShopChair_01', (0.62, 0.55, 0.004), math.radians(38), 1.02)
import_model('BarberShopChair_01', (2.15, 1.5, 0.004), math.radians(58), 1.02)
import_model('potted_plant_01', (-3.25, 1.15, 0.0), math.radians(20), 1.15)
import_model('potted_plant_02', (-2.95, 1.75, 0.0), math.radians(-30), 1.25)
import_model('sofa_02', (-2.35, 2.05, 0.0), 0, 1.0)
import_model('fancy_picture_frame_01', (-2.55, BACK - 0.02, 1.95), 0, 1.15)
import_model('fancy_picture_frame_01', (-1.82, BACK - 0.02, 1.72), 0, 0.8)


def pendant(x, y, z):
    cylinder('cord', 0.006, 3.75 - z - 0.2, (x, y, z + 0.19), black)
    lathe('shade_out', [(0.21, 0), (0.205, 0.03), (0.17, 0.11), (0.1, 0.165), (0.032, 0.185), (0.03, 0.225), (0.0001, 0.227)], (x, y, z), brass)
    lathe('shade_in', [(0.207, 0.001), (0.165, 0.1), (0.095, 0.155), (0.0001, 0.17)], (x, y, z), cream_cer)
    lathe('bulb', [(0.0001, 0.02), (0.035, 0.035), (0.045, 0.065), (0.03, 0.095), (0.012, 0.11), (0.012, 0.15)], (x, y, z), bulb)
    l = bpy.data.lights.new('lamp', 'AREA')
    l.shape = 'DISK'
    l.size = 0.18
    l.energy = 26
    l.color = (1.0, 0.68, 0.4)
    link(bpy.data.objects.new('lamp', l)).location = (x, y, z - 0.005)


# Hung outside the width of the lettering, so no cord crosses the shop name.
for px in (-2.55, -1.42, 2.36):
    pendant(px, BACK - 0.55, 2.42)

# ---------------- shop front ----------------
F = FRONT
for x0, x1 in ((-4.5, -3.45), (-0.95, -0.6), (0.8, 1.2), (3.6, 4.5)):
    span('pier_f', x0, x1, 0, 2.62, F, 0.18, paint, 0.012)
    span('pier_cap', x0, x1, 2.5, 2.62, F - 0.11, 0.05, walnut, 0.015)
    span('pier_foot', x0, x1, 0, 0.16, F - 0.11, 0.05, walnut, 0.012)
for x0, x1 in ((-3.45, -0.95), (1.2, 3.6)):
    span('riser', x0, x1, 0, 0.72, F, 0.14, paint)
    third = (x1 - x0) / 3
    for i in range(3):
        a, b = x0 + third * i + 0.09, x0 + third * (i + 1) - 0.09
        curve('panel', [(a, F - 0.078, 0.14), (b, F - 0.078, 0.14), (b, F - 0.078, 0.58), (a, F - 0.078, 0.58)], 0.014, walnut)
    span('sill', x0 - 0.04, x1 + 0.04, 0.72, 0.8, F - 0.04, 0.24, walnut, 0.018)
    span('head', x0, x1, 2.52, 2.62, F, 0.14, walnut, 0.012)
    for mx in (x0 + 0.035, x0 + third, x0 + 2 * third, x1 - 0.035):
        span('mullion', mx - 0.03, mx + 0.03, 0.8, 2.52, F - 0.01, 0.1, walnut, 0.01)
    span('transom', x0, x1, 2.16, 2.21, F - 0.01, 0.09, walnut, 0.008)
    box('glass_w', (x1 - x0, 0.008, 1.72), ((x0 + x1) / 2, F, 1.66), window_glass, 0)

span('lintel', -4.5, 4.5, 2.62, 2.8, F, 0.2, paint, 0.012)
span('lintel_brass', -4.5, 4.5, 2.765, 2.79, F - 0.11, 0.02, brass, 0.004)
span('fascia', -4.5, 4.5, 2.8, 3.52, F, 0.18, paint, 0.008)
SIGN_Y = F - 0.12
span('board', -1.45, 1.65, 2.88, 3.42, F - 0.095, 0.03, board_mat, 0.008)
curve('board_frame', [(-1.45, SIGN_Y, 2.88), (1.65, SIGN_Y, 2.88), (1.65, SIGN_Y, 3.42), (-1.45, SIGN_Y, 3.42)], 0.018, brass)
span('cornice', -4.6, 4.6, 3.52, 3.64, F - 0.07, 0.34, walnut, 0.03)
span('upper', -4.6, 4.6, 3.64, 6.4, F + 0.02, 0.16, brick, 0)

for gx in (-0.95, 0.1, 1.15):
    curve('neck', [(gx, F - 0.08, 3.74), (gx, F - 0.24, 3.86), (gx, F - 0.4, 3.82), (gx, F - 0.42, 3.72)], 0.012, brass, False)
    lathe('hood', [(0.1, 0), (0.095, 0.03), (0.05, 0.075), (0.015, 0.09), (0.0001, 0.092)], (gx, F - 0.42, 3.63), brass)
    lathe('hood_bulb', [(0.0001, 0.008), (0.03, 0.02), (0.022, 0.05), (0.0001, 0.06)], (gx, F - 0.42, 3.63), bulb)
    area('sign_light', (gx, F - 0.44, 3.62), (gx, F - 0.1, 3.0), 5, (1.0, 0.74, 0.45), 0.14)

for lx in (-0.775, 1.0):
    box('lamp_plate', (0.09, 0.03, 0.22), (lx, F - 0.105, 2.34), black, 0.01)
    cylinder('lamp_cap', 0.07, 0.035, (lx, F - 0.19, 2.42), black)
    lathe('lamp_glass', [(0.045, 0), (0.06, 0.16)], (lx, F - 0.19, 2.26), clear)
    lathe('lamp_flame', [(0.0001, 0.03), (0.022, 0.06), (0.016, 0.11), (0.0001, 0.13)], (lx, F - 0.19, 2.26), bulb)
    l = bpy.data.lights.new('lantern', 'POINT')
    l.energy = 14
    l.color = (1.0, 0.66, 0.36)
    l.shadow_soft_size = 0.05
    link(bpy.data.objects.new('lantern', l)).location = (lx, F - 0.3, 2.3)

# barber pole on the right pier
pole = cylinder('pole', 0.085, 0.72, (1.0, F - 0.21, 1.12), pole_stripes())
lathe('pole_glass', [(0.105, 0), (0.105, 0.72)], (1.0, F - 0.21, 1.12), pane('pole_pane', 0.1))
for z0 in (1.05, 1.84):
    cylinder('pole_cap', 0.12, 0.07, (1.0, F - 0.21, z0), brass)
    box('pole_arm', (0.05, 0.12, 0.04), (1.0, F - 0.13, z0 + 0.035), brass, 0.008)
lathe('pole_knob', [(0.075, 0), (0.06, 0.05), (0.02, 0.08), (0.0001, 0.085)], (1.0, F - 0.21, 1.91), brass)

lettering('WALK-INS\nWELCOME', 0.13, (-2.2, F - 0.012, 1.62), gold_paint, 1.1, 0.001)
lettering('HOT TOWEL\nSHAVES', 0.13, (2.4, F - 0.012, 1.62), gold_paint, 1.1, 0.001)

# the door swings inward about its left edge
HINGE_X = -0.6
door = link(bpy.data.objects.new('door', None))
door.location = (HINGE_X, F, 0)


def on_door(o):
    o.parent = door
    o.location = (o.location.x - HINGE_X, o.location.y - F, o.location.z)
    return o


for x0, x1 in ((-0.59, -0.46), (0.66, 0.79)):
    on_door(span('stile', x0, x1, 0.01, 2.58, F, 0.07, walnut, 0.012))
on_door(span('door_top', -0.46, 0.66, 2.44, 2.58, F, 0.07, walnut, 0.012))
on_door(span('door_mid', -0.46, 0.66, 0.78, 0.92, F, 0.07, walnut, 0.012))
on_door(span('door_low', -0.46, 0.66, 0.01, 0.2, F, 0.07, walnut, 0.012))
on_door(span('door_panel', -0.46, 0.66, 0.2, 0.78, F + 0.005, 0.04, walnut, 0.008))
on_door(curve('door_mould', [(-0.36, F - 0.022, 0.3), (0.56, F - 0.022, 0.3), (0.56, F - 0.022, 0.68), (-0.36, F - 0.022, 0.68)], 0.016, walnut))
on_door(box('door_glass', (1.12, 0.008, 1.52), (0.1, F, 1.68), window_glass, 0))
on_door(curve('handle', [(0.56, F - 0.04, 0.98), (0.56, F - 0.09, 1.02), (0.56, F - 0.09, 1.36), (0.56, F - 0.04, 1.4)], 0.018, brass, False))
on_door(box('open_card', (0.34, 0.01, 0.16), (0.1, F + 0.012, 1.93), red_card, 0.006))
on_door(lettering('OPEN', 0.1, (0.1, F + 0.0, 1.93), white_card, 1.12, 0.001))
span('door_frame_top', -0.66, 0.86, 2.58, 2.66, F - 0.02, 0.2, walnut, 0.012)
span('step', -0.75, 0.95, -0.02, 0.012, F - 0.25, 0.4, counter_top, 0.008)

# pavement, slightly glossy as if it had just rained
S = 0.66
stone = None
for ix in range(-9, 10):
    for iy in range(0, 14):
        loc = (ix * S + (iy % 2) * S / 2, FRONT - 0.12 - S / 2 - iy * S, -0.03)
        if stone is None:
            stone = box('stone', (S - 0.012, S - 0.012, 0.04), loc, pavement, 0.006)
        else:
            o = link(stone.copy())
            o.location = loc
            o.rotation_euler = (0, 0, random.randrange(4) * math.pi / 2)
box('under_pavement', (14, 10, 0.02), (0, FRONT - 5.1, -0.07), grout, 0)

import_model('potted_plant_01', (-3.9, F - 0.42, 0.0), math.radians(60), 1.1)
import_model('potted_plant_02', (-0.98, F - 0.4, 0.0), math.radians(10), 0.95)
import_model('potted_plant_02', (1.5, F - 0.42, 0.0), math.radians(160), 0.95)
import_model('potted_plant_01', (3.95, F - 0.42, 0.0), math.radians(-40), 1.1)

# ---------------- light ----------------
area('window', (-4.0, -1.3, 2.1), (0.6, 0.9, 0.7), 170, (1.0, 0.84, 0.64), 1.5, 2.1)
area('fill', (2.2, -3.6, 2.8), (0.4, 0.8, 0.9), 45, (0.72, 0.82, 1.0), 2.5)
area('rim', (3.8, 0.2, 2.5), (0.6, 0.7, 1.0), 70, (1.0, 0.72, 0.45), 0.9)
area('wash', (0.45, 1.75, 3.5), (0.45, BACK, 2.7), 14, (1.0, 0.76, 0.5), 2.4, 0.25)
area('room', (0.0, -2.6, 3.5), (0.0, -2.0, 0.0), 75, (1.0, 0.82, 0.6), 3.0, 2.4)
area('evening_sky', (-1.5, FRONT - 6.0, 7.0), (0.0, FRONT, 1.2), 300, (0.42, 0.58, 1.0), 7.0)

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
bg.inputs['Strength'].default_value = 0.4

# ---------------- camera path ----------------
# The camera only moves, it never tilts or turns: every wall facing us stays square to the
# screen, so the page can set the shop name on a sign with plain 2D type.
# (moment, position, door angle in degrees)
PATHS = {
    'd': [(0.00, (0.1, -12.1, 1.86), 0), (0.20, (0.1, -10.5, 1.8), 0), (0.42, (0.1, -7.3, 1.66), 72),
          (0.58, (0.1, -5.2, 1.56), 108), (0.76, (-0.3, -3.9, 1.5), 108), (1.00, (0.0, -2.45, 1.34), 108)],
    'm': [(0.00, (0.1, -13.4, 1.9), 0), (0.20, (0.1, -11.6, 1.84), 0), (0.42, (0.1, -7.6, 1.68), 72),
          (0.58, (0.1, -5.2, 1.6), 108), (0.76, (0.4, -4.1, 1.54), 108), (1.00, (0.62, -3.0, 1.34), 108)],
}[DEVICE]


def along(t):
    """Catmull-Rom through the positions; plain easing for the door."""
    keys = PATHS
    i = max(j for j in range(len(keys) - 1) if keys[j][0] <= t)
    (t0, p1, d0), (t1, p2, d1) = keys[i], keys[i + 1]
    k = (t - t0) / (t1 - t0)
    p0 = Vector(keys[i - 1][1]) if i else Vector(p1) * 2 - Vector(p2)
    p3 = Vector(keys[i + 2][1]) if i + 2 < len(keys) else Vector(p2) * 2 - Vector(p1)
    p1, p2 = Vector(p1), Vector(p2)
    pos = 0.5 * (2 * p1 + (p2 - p0) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k * k + (3 * p1 - p0 - 3 * p2 + p3) * k ** 3)
    return pos, d0 + (d1 - d0) * k * k * (3 - 2 * k)


cam = bpy.data.cameras.new('cam')
co = link(bpy.data.objects.new('cam', cam))
co.rotation_euler = (math.pi / 2, 0, 0)
cam.lens = 43 if PHONE else 32
cam.shift_x = 0.0 if PHONE else -0.06
cam.shift_y = 0.0 if PHONE else -0.012
cam.dof.use_dof = True
cam.dof.aperture_fstop = 3.2
scene.camera = co

# ---------------- render settings ----------------
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == 'METAL'
c = scene.cycles
c.device = 'GPU'
c.samples = 20 if DRAFT else 56
c.use_adaptive_sampling = True
c.adaptive_threshold = 0.02
c.use_denoising = True
c.denoiser = 'OPENIMAGEDENOISE'
c.max_bounces = 7
c.transparent_max_bounces = 16
c.sample_clamp_indirect = 8
c.caustics_reflective = False
c.caustics_refractive = False
scene.render.use_persistent_data = True
W, H = (720, 1280) if PHONE else (1600, 900)
if DRAFT:
    W, H = W // 2, H // 2
scene.render.resolution_x, scene.render.resolution_y = W, H
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'AgX'
for look in ('AgX - Medium High Contrast', 'Medium High Contrast'):
    try:
        scene.view_settings.look = look
        break
    except TypeError:
        pass
scene.view_settings.exposure = 0.18


def rect(cx, y, cz, w, h):
    """Where a sign rectangle falls in the picture: centre x, centre y (from the top), width, height."""
    a = world_to_camera_view(scene, co, Vector((cx - w / 2, y, cz + h / 2)))
    b = world_to_camera_view(scene, co, Vector((cx + w / 2, y, cz - h / 2)))
    if a.z <= 0:
        return None
    return [round((a.x + b.x) / 2, 5), round(1 - (a.y + b.y) / 2, 5), round(b.x - a.x, 5), round(a.y - b.y, 5)]


def smoothstep(a, b, v):
    k = min(max((v - a) / (b - a), 0), 1)
    return k * k * (3 - 2 * k)


meta = []
start = time.time()
for i in range(COUNT):
    t = i / (COUNT - 1)
    pos, angle = along(t)
    co.location = pos
    door.rotation_euler = (0, 0, math.radians(angle))
    chair_depth = 0.45 - pos.y
    cam.dof.focus_distance = (FRONT - pos.y) * (1 - smoothstep(0.3, 0.6, t)) + chair_depth * smoothstep(0.3, 0.6, t) if pos.y < FRONT else chair_depth
    bpy.context.view_layer.update()
    meta.append({
        't': round(t, 5),
        'out': rect(0.1, SIGN_Y - 0.01, 3.15, 2.85, 0.34),
        'outA': round(1 - smoothstep(FRONT - 1.6, FRONT - 0.5, pos.y), 3),
        'in': rect(0.45, BACK - 0.04, 2.985, 2.3, 0.25),
        'inA': round(smoothstep(FRONT + 0.05, FRONT + 0.6, pos.y), 3),
    })
    file = os.path.join(OUT, f'{i:03d}.png')
    if (ONLY is not None and i not in ONLY) or (ONLY is None and os.path.exists(file)):
        continue
    scene.render.filepath = file
    began = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'FRAME {i + 1}/{COUNT} {time.time() - began:.0f}s total {time.time() - start:.0f}s', flush=True)

with open(os.path.join(OUT, 'meta.json'), 'w') as fh:
    json.dump(meta, fh)
print('DONE', OUT, f'{time.time() - start:.0f}s', flush=True)
