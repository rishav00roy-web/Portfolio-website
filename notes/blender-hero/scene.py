"""Dusk cliff above a misty river valley, rendered as separate parallax layers.

Run: python scene.py OUTDIR WIDTH HEIGHT SAMPLES [layers,comma,sep] [lens]
"""
import sys, math, random
import numpy as np
import bpy
from mathutils import Vector

OUT, W, H, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
ONLY = sys.argv[5].split(",") if len(sys.argv) > 5 and sys.argv[5] != "all" else None
LENS = float(sys.argv[6]) if len(sys.argv) > 6 else 32.0
PORTRAIT = H > W
OVERSCAN = 0.5  # extra frame below the visible view, so plates can travel on scroll
H_VIS = H
H = int(round(H_VIS * (1 + OVERSCAN)))

rng = np.random.default_rng(7)
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.render.engine = "CYCLES"
scn.cycles.device = "CPU"
scn.cycles.samples = SAMPLES
scn.cycles.use_denoising = True
scn.cycles.max_bounces = 4
scn.render.resolution_x, scn.render.resolution_y = W, H
scn.render.resolution_percentage = 100
scn.render.image_settings.file_format = "PNG"
scn.render.image_settings.color_mode = "RGBA"
scn.render.image_settings.compression = 40
scn.view_settings.view_transform = "AgX"
for look in ("AgX - Punchy", "AgX - Medium High Contrast", "Punchy"):
    try:
        scn.view_settings.look = look
        break
    except TypeError:
        pass
scn.view_settings.exposure = 0.0

# ---------------------------------------------------------------- noise utils
def vnoise(x, y, seed):
    """Smooth value noise on numpy grids."""
    r = np.random.default_rng(seed)
    perm = r.random((257, 257))
    xi, yi = np.floor(x).astype(int) % 256, np.floor(y).astype(int) % 256
    xf, yf = x - np.floor(x), y - np.floor(y)
    u, v = xf * xf * (3 - 2 * xf), yf * yf * (3 - 2 * yf)
    a, b = perm[xi, yi], perm[xi + 1, yi]
    c, d = perm[xi, yi + 1], perm[xi + 1, yi + 1]
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v

def fbm(x, y, octaves=6, seed=1, ridged=False):
    tot, amp, f, norm = 0.0, 1.0, 1.0, 0.0
    for o in range(octaves):
        n = vnoise(x * f, y * f, seed + o)
        if ridged:
            n = 1 - abs(n * 2 - 1)
            n = n * n
        tot += n * amp
        norm += amp
        amp *= 0.5
        f *= 2.03
    return tot / norm

def grid_mesh(name, xs, ys, zfn, coll):
    X, Y = np.meshgrid(xs, ys, indexing="xy")
    Z = zfn(X, Y)
    nx, ny = len(xs), len(ys)
    verts = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
    idx = np.arange(nx * ny).reshape(ny, nx)
    faces = np.stack([idx[:-1, :-1].ravel(), idx[:-1, 1:].ravel(), idx[1:, 1:].ravel(), idx[1:, :-1].ravel()], 1)
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts.tolist(), [], faces.tolist())
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob

# ---------------------------------------------------------------- materials
HAZE = (0.62, 0.50, 0.42)      # warm dusk haze
HAZE_HI = (0.95, 0.74, 0.48)   # aged gold glow near the horizon

def mat_terrain(name, base, rough=0.9, haze=(0.3, 0.3, 0.38), near=0, far=1000, maxfog=0.9, emit=1.0,
                mist=(0.62, 0.50, 0.40), mist_lo=-80, mist_hi=-30, mist_max=0.8):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new; L = nt.links.new
    out = N("ShaderNodeOutputMaterial")
    bsdf = N("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    geo = N("ShaderNodeNewGeometry")
    sep = N("ShaderNodeSeparateXYZ"); L(geo.outputs["Normal"], sep.inputs[0])
    ramp = N("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.45
    ramp.color_ramp.elements[0].color = (base[0] * 0.5, base[1] * 0.5, base[2] * 0.55, 1)
    ramp.color_ramp.elements[1].position = 0.95
    ramp.color_ramp.elements[1].color = (*base, 1)
    L(sep.outputs[2], ramp.inputs[0]); L(ramp.outputs[0], bsdf.inputs["Base Color"])
    cam = N("ShaderNodeCameraData")
    mr = N("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = near
    mr.inputs["From Max"].default_value = far
    mr.inputs["To Max"].default_value = maxfog
    L(cam.outputs["View Distance"], mr.inputs["Value"])
    em = N("ShaderNodeEmission"); em.inputs["Color"].default_value = (*haze, 1); em.inputs["Strength"].default_value = emit
    mix = N("ShaderNodeMixShader")
    L(mr.outputs[0], mix.inputs[0]); L(bsdf.outputs[0], mix.inputs[1]); L(em.outputs[0], mix.inputs[2])
    pos = N("ShaderNodeSeparateXYZ"); L(geo.outputs["Position"], pos.inputs[0])
    hz = N("ShaderNodeMapRange")
    hz.inputs["From Min"].default_value = mist_lo
    hz.inputs["From Max"].default_value = mist_hi
    hz.inputs["To Min"].default_value = mist_max
    hz.inputs["To Max"].default_value = 0.0
    hz.interpolation_type = "SMOOTHSTEP"
    L(pos.outputs[2], hz.inputs["Value"])
    em2 = N("ShaderNodeEmission"); em2.inputs["Color"].default_value = (*mist, 1); em2.inputs["Strength"].default_value = 1.0
    mix2 = N("ShaderNodeMixShader")
    L(hz.outputs[0], mix2.inputs[0]); L(mix.outputs[0], mix2.inputs[1]); L(em2.outputs[0], mix2.inputs[2])
    L(mix2.outputs[0], out.inputs[0])
    return m

def mat_simple(name, color, rough=0.6, emit=None, strength=1.0, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

def coll(name):
    c = bpy.data.collections.new(name)
    scn.collection.children.link(c)
    return c

# ---------------------------------------------------------------- world: dusk sky
world = bpy.data.worlds.new("Dusk")
scn.world = world
world.use_nodes = True
wn = world.node_tree
bg = wn.nodes["Background"]
tc = wn.nodes.new("ShaderNodeTexCoord")
sxyz = wn.nodes.new("ShaderNodeSeparateXYZ")
wn.links.new(tc.outputs["Generated"], sxyz.inputs[0])
ramp = wn.nodes.new("ShaderNodeValToRGB")
cr = ramp.color_ramp
cr.interpolation = "B_SPLINE"
stops = [(0.0, (0.78, 0.47, 0.26)), (0.04, (0.62, 0.36, 0.28)), (0.1, (0.32, 0.20, 0.26)),
         (0.2, (0.10, 0.09, 0.17)), (0.42, (0.025, 0.03, 0.07)), (0.8, (0.006, 0.008, 0.02))]
cr.elements[0].position, cr.elements[0].color = stops[0][0], (*stops[0][1], 1)
cr.elements[1].position, cr.elements[1].color = stops[-1][0], (*stops[-1][1], 1)
for p, c in stops[1:-1]:
    e = cr.elements.new(p); e.color = (*c, 1)
clampz = wn.nodes.new("ShaderNodeMath"); clampz.operation = "MAXIMUM"; clampz.inputs[1].default_value = 0.0
wn.links.new(sxyz.outputs[2], clampz.inputs[0])
wn.links.new(clampz.outputs[0], ramp.inputs[0])
# broad warmth toward the sun's side (no hot spot)
glow = wn.nodes.new("ShaderNodeMath"); glow.operation = "MULTIPLY_ADD"
wn.links.new(sxyz.outputs[0], glow.inputs[0]); glow.inputs[1].default_value = -0.35; glow.inputs[2].default_value = 1.0
mulc = wn.nodes.new("ShaderNodeMix"); mulc.data_type = "RGBA"; mulc.blend_type = "MULTIPLY"
mulc.inputs["Factor"].default_value = 1.0
comb = wn.nodes.new("ShaderNodeCombineXYZ")
wn.links.new(glow.outputs[0], comb.inputs[0]); wn.links.new(glow.outputs[0], comb.inputs[1]); wn.links.new(glow.outputs[0], comb.inputs[2])
wn.links.new(ramp.outputs[0], mulc.inputs["A"]); wn.links.new(comb.outputs[0], mulc.inputs["B"])
wn.links.new(mulc.outputs["Result"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.0

# ---------------------------------------------------------------- camera
cam_d = bpy.data.cameras.new("Cam")
cam_d.lens = LENS
cam_d.sensor_fit = "HORIZONTAL"
cam_d.sensor_width = 36 if not PORTRAIT else 36 * W / H_VIS
cam_d.sensor_height = 36
cam_d.clip_end = 6000
cam = bpy.data.objects.new("Cam", cam_d)
scn.collection.objects.link(cam)
scn.camera = cam
cam.location = (0, -1.5, 6.0) if not PORTRAIT else (1.3, 2.5, 5.2)
cam.rotation_euler = (math.radians(81), 0, 0) if not PORTRAIT else (math.radians(79), 0, 0)
if PORTRAIT:
    pass
cam_d.shift_y = -((H - H_VIS) / 2) / max(W, H)

# ---------------------------------------------------------------- sun + fill
sun_d = bpy.data.lights.new("Sun", "SUN")
sun_d.energy = 4.5
sun_d.color = (1.0, 0.70, 0.42)
sun_d.angle = math.radians(2)
sun = bpy.data.objects.new("Sun", sun_d)
scn.collection.objects.link(sun)
sun.rotation_euler = (math.radians(86), 0, math.radians(172))  # low, from behind the mountains

# ---------------------------------------------------------------- FAR range
c_far = coll("far")
def far_z(X, Y):
    ridge = fbm(X / 300 + 3, Y / 300, 7, 11, ridged=True)
    shape = 0.55 + 0.45 * np.exp(-((X - 300) / 1200) ** 2)
    return ridge * 380 * shape - 120 + 120 * fbm(X / 900, Y / 900, 3, 4)
far = grid_mesh("FarRange", np.linspace(-3200, 3200, 500), np.linspace(1700, 3000, 120), far_z, c_far)
far.data.materials.append(mat_terrain("FarMat", (0.06, 0.06, 0.09), near=500, far=3000, maxfog=0.9,
                                      haze=(0.36, 0.30, 0.40), emit=1.0, mist_max=0.0))

# ---------------------------------------------------------------- MID ranges flanking the valley
c_mid = coll("mid")
def river_x(Y):
    return 55 * np.sin(Y / 160 + 0.6) + 0.03 * (Y - 300)
def mid_z(X, Y):
    valley = np.clip(np.abs(X - river_x(Y)) / 420, 0, 1) ** 1.5
    peaks = fbm(X / 170, Y / 170 + 9, 7, 21, ridged=True) * 300
    return valley * (peaks + 80) - 75 + fbm(X / 30, Y / 30, 3, 33) * 6
mid = grid_mesh("MidRange", np.linspace(-1800, 1800, 560), np.linspace(380, 1700, 300), mid_z, c_mid)
mid.data.materials.append(mat_terrain("MidMat", (0.04, 0.045, 0.05), near=200, far=1700, maxfog=0.85,
                                      haze=(0.20, 0.19, 0.27), emit=1.0, mist=(0.62, 0.42, 0.28), mist_max=0.65))
def river_z(X, Y):
    return np.full_like(X, -74.0)
rm = bpy.data.materials.new("RiverMat"); rm.use_nodes = True
rb = rm.node_tree.nodes["Principled BSDF"]
rb.inputs["Base Color"].default_value = (0.01, 0.012, 0.015, 1)
rb.inputs["Roughness"].default_value = 0.05
# fade the water into the valley mist with distance, so it never ends on a hard edge
_n = rm.node_tree.nodes; _l = rm.node_tree.links
_cam = _n.new("ShaderNodeCameraData"); _mr = _n.new("ShaderNodeMapRange")
_mr.inputs["From Min"].default_value = 60; _mr.inputs["From Max"].default_value = 700; _mr.inputs["To Max"].default_value = 0.75
_l.new(_cam.outputs["View Distance"], _mr.inputs["Value"])
_em = _n.new("ShaderNodeEmission"); _em.inputs["Color"].default_value = (0.62, 0.42, 0.28, 1)
_mx = _n.new("ShaderNodeMixShader"); _out = _n["Material Output"]
_l.new(_mr.outputs[0], _mx.inputs[0]); _l.new(rb.outputs[0], _mx.inputs[1]); _l.new(_em.outputs[0], _mx.inputs[2])
_l.new(_mx.outputs[0], _out.inputs[0])
river = grid_mesh("River", np.linspace(-1800, 1800, 8), np.linspace(380, 1700, 8), river_z, c_mid)
river.data.materials.append(rm)

# ---------------------------------------------------------------- LOW valley floor + near hills (behind the name)
c_low = coll("low")
def low_z(X, Y):
    valley = np.clip(np.abs(X - river_x(Y)) / 160, 0, 1) ** 1.3
    hills = fbm(X / 80, Y / 80, 5, 41) * 90 + fbm(X / 22, Y / 22, 5, 44, ridged=True) * 28
    return valley * (hills + 15) - 76
low = grid_mesh("LowHills", np.linspace(-700, 700, 760), np.linspace(30, 400, 320), low_z, c_low)
low.data.materials.append(mat_terrain("LowMat", (0.018, 0.02, 0.022), near=40, far=600, maxfog=0.75,
                                      haze=(0.12, 0.11, 0.16), emit=1.0, mist=(0.66, 0.44, 0.28), mist_max=0.35, mist_hi=-62))
river2 = grid_mesh("River2", np.linspace(-700, 700, 6), np.linspace(-60, 400, 6), river_z, c_low)
river2.data.materials.append(rm)

# ---------------------------------------------------------------- CLIFF + HERO
c_cliff = coll("cliff")
CLIFF_X = 3.0 if not PORTRAIT else 1.2
def cliff_z(X, Y):
    # a narrow headland reaching in from the lower right; its tip hangs over the valley
    ax, ay, bx, by = CLIFF_X + 14, 2.0, CLIFF_X, 12.0
    vx, vy = bx - ax, by - ay
    t = np.clip(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy), 0, 1.06)
    px, py = ax + t * vx, ay + t * vy
    dist = np.sqrt((X - px) ** 2 + (Y - py) ** 2) + 1.6 * (fbm(X / 1.8, Y / 1.8, 4, 57) - 0.5) + 0.6 * (fbm(X / 0.5, Y / 0.5, 2, 58) - 0.5)
    width = 7.0 - 4.6 * t
    edge = 1 - dist / width
    top = 0.45 * fbm(X / 2.5, Y / 2.5, 5, 51) + 0.12 * fbm(X * 2, Y * 2, 3, 52) - (1 - t) * 0.6
    drop = np.where(edge > 0, 0, np.maximum(edge * 260, -80))
    rock = fbm(X / 1.4, Y / 1.4, 6, 53, ridged=True) * 4.0 * np.clip(0.25 - edge, 0, 1)
    return top + drop - rock
cliff = grid_mesh("Cliff", np.linspace(CLIFF_X - 16, CLIFF_X + 20, 420), np.linspace(-2, 26, 330), cliff_z, c_cliff)
cliff.data.materials.append(mat_terrain("CliffMat", (0.014, 0.013, 0.015), rough=0.95, near=6, far=60, maxfog=0.1,
                                        haze=(0.2, 0.17, 0.2), emit=0.5, mist_max=0.0))
for i, (axis_, sc, st) in enumerate((("X", 1.3, 1.4), ("Y", 1.1, 1.2), ("X", 0.35, 0.35))):
    tx = bpy.data.textures.new(f"Crag{i}", "CLOUDS"); tx.noise_scale = sc; tx.noise_depth = 4
    dmx = cliff.modifiers.new(f"crag{i}", "DISPLACE"); dmx.texture = tx; dmx.strength = st; dmx.direction = axis_
    dmx.texture_coords = "GLOBAL"

# hero silhouette: original design (long coat, torn hem, oversized drafting pen)
HX, HY = CLIFF_X + 0.2, 11.6
ink = mat_simple("Ink", (0.012, 0.012, 0.014), rough=0.55)
gold = mat_simple("Gold", (0.85, 0.62, 0.30), rough=0.25, metal=1.0)
lime = mat_simple("Lime", (0.80, 0.95, 0.17), emit=(0.80, 0.95, 0.17), strength=1.2)
skin = mat_simple("Skin", (0.16, 0.10, 0.08), rough=0.6)

def add(prim, mat, **kw):
    getattr(bpy.ops.mesh, prim)(**kw)
    o = bpy.context.active_object
    for c in o.users_collection:
        c.objects.unlink(o)
    c_cliff.objects.link(o)
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o

def rotated(o, rx=0, ry=0, rz=0):
    o.rotation_euler = (math.radians(rx), math.radians(ry), math.radians(rz)); return o

base_z = float(cliff_z(np.array([HX]), np.array([HY]))[0])
# legs
for s in (-1, 1):
    add("primitive_cylinder_add", ink, radius=0.075, depth=0.9, location=(HX + s * 0.11, HY, base_z + 0.45))
    add("primitive_cube_add", ink, size=0.2, location=(HX + s * 0.11, HY - 0.04, base_z + 0.05)).scale = (0.6, 1.3, 0.4)
# coat: flared cone with a ragged hem
coat = add("primitive_cone_add", ink, vertices=48, radius1=0.42, radius2=0.2, depth=1.05,
           location=(HX, HY, base_z + 1.0), end_fill_type="NOTHING")
for v in coat.data.vertices:
    if v.co.z < 0:
        a = math.atan2(v.co.y, v.co.x)
        v.co.z += 0.13 * abs(math.sin(a * 5.3 + 1.1)) + 0.05 * math.sin(a * 17)
        v.co.y += 0.12 * (0.5 + 0.5 * math.sin(a))  # wind pushes hem back
coat.modifiers.new("solid", "SOLIDIFY").thickness = 0.02
# torso + collar
add("primitive_cylinder_add", ink, radius=0.2, depth=0.55, location=(HX, HY, base_z + 1.55)).scale = (1.15, 0.75, 1)
add("primitive_cone_add", ink, radius1=0.24, radius2=0.12, depth=0.22, location=(HX, HY + 0.02, base_z + 1.85))
# head + spiky hair
add("primitive_uv_sphere_add", skin, radius=0.13, location=(HX, HY + 0.01, base_z + 2.0)).scale = (0.9, 0.95, 1.1)
# he faces the valley, so the camera sees a mass of dark, wind-swept hair
add("primitive_uv_sphere_add", ink, radius=0.142, location=(HX, HY - 0.025, base_z + 2.03)).scale = (0.95, 0.9, 1.08)
for i in range(16):
    a = -1.4 + i * 0.19
    h = add("primitive_cone_add", ink, vertices=6, radius1=0.055, depth=0.24 + 0.1 * random.random(),
            location=(HX + 0.11 * math.sin(a), HY - 0.04 + 0.03 * math.cos(a), base_z + 2.06 + 0.06 * math.cos(a)))
    rotated(h, rx=-(55 + 20 * random.random()), ry=math.degrees(a) * 0.9, rz=0)
# arms: left hangs, right reaches up to the pen on the shoulder
add("primitive_cylinder_add", ink, radius=0.065, depth=0.62, location=(HX - 0.27, HY, base_z + 1.4))
ra = rotated(add("primitive_cylinder_add", ink, radius=0.065, depth=0.55, location=(HX + 0.3, HY - 0.05, base_z + 1.72)), ry=-35, rx=10)
# one lime-stitched sleeve: a thin glowing seam running down the right arm
seam = rotated(add("primitive_cylinder_add", lime, vertices=8, radius=0.006, depth=0.5, location=(HX + 0.3, HY - 0.115, base_z + 1.72)), ry=-35, rx=10)
# the giant drafting pen, resting on the right shoulder and angled up behind him
pen_len = 2.5
pen = rotated(add("primitive_cylinder_add", ink, vertices=24, radius=0.05, depth=pen_len,
                  location=(HX + 0.05, HY + 0.12, base_z + 2.05)), ry=-52)
th = math.radians(-52)
axis = Vector((math.sin(th), 0, math.cos(th)))
pc = Vector((HX + 0.05, HY + 0.12, base_z + 2.05))
for t, r in ((0.30, 0.058), (0.34, 0.058), (-0.42, 0.06)):
    rotated(add("primitive_cylinder_add", gold, vertices=24, radius=r, depth=0.05, location=pc + axis * (t * pen_len)), ry=-52)
rotated(add("primitive_cone_add", gold, vertices=24, radius1=0.05, radius2=0.004, depth=0.32,
            location=pc - axis * (pen_len / 2 + 0.16)), ry=128)

# rim light on the hero from the sunset side
rim_d = bpy.data.lights.new("Rim", "AREA"); rim_d.energy = 110; rim_d.size = 2; rim_d.color = (1.0, 0.72, 0.42)
rim = bpy.data.objects.new("Rim", rim_d); c_cliff.objects.link(rim)
rim.location = (HX - 2.5, HY + 4, base_z + 3)
rim.rotation_euler = (Vector((HX, HY, base_z + 1.4)) - rim.location).to_track_quat("-Z", "Y").to_euler()

# ---------------------------------------------------------------- FOREGROUND grass (a bank along the bottom edge)
c_fg = coll("fg")
def blades(name, n, x0, x1, y0, y1, ground, hmin, hmax, width, seed):
    r = np.random.default_rng(seed)
    verts, faces = [], []
    for i in range(n):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        z0 = ground(x, y)
        h = r.uniform(hmin, hmax) * (0.6 + 0.4 * fbm(np.array([x / 1.2]), np.array([y / 1.2]), 2, seed)[0] * 1.6)
        ang = r.uniform(0, math.tau)
        lean = r.uniform(0.15, 0.6) * h
        lx, ly = math.cos(ang) * lean, math.sin(ang) * lean * 0.5
        w = width * r.uniform(0.6, 1.3)
        px, py = -math.sin(ang), math.cos(ang)
        segs = 4
        base = len(verts)
        for k in range(segs + 1):
            t = k / segs
            cx, cy, cz = x + lx * t * t, y + ly * t * t, z0 + h * t
            ww = w * (1 - t) ** 0.8
            verts.append((cx - px * ww, cy - py * ww, cz))
            verts.append((cx + px * ww, cy + py * ww, cz))
        for k in range(segs):
            q = base + k * 2
            faces.append((q, q + 1, q + 3, q + 2))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    c_fg.objects.link(ob)
    return ob

def fg_ground(x, y):
    return -0.6 + 0.4 * math.sin(x * 0.7) * 0.3
grass_m = bpy.data.materials.new("Grass"); grass_m.use_nodes = True
gb = grass_m.node_tree.nodes["Principled BSDF"]
gb.inputs["Base Color"].default_value = (0.02, 0.018, 0.01, 1)
gb.inputs["Roughness"].default_value = 0.6
gb.inputs["Transmission Weight"].default_value = 0.0
for k, (x0, x1, y0, y1, n, h0, h1) in enumerate([(-9, 2.5, 7.6, 9.4, 4200, 0.5, 1.3), (-8, 10, 1.0, 7.6, 7000, 0.3, 0.9),
                                                 (-3, 6, 7.2, 8.2, 1600, 0.3, 0.8),
                                                 (5, 11, 7.8, 9.0, 1800, 0.4, 1.1)]):
    gob = blades(f"Grass{k}", n, x0, x1, y0, y1, fg_ground, h0, h1, 0.018, 70 + k)
    gob.data.materials.append(grass_m)

# ---------------------------------------------------------------- render each layer
LAYERS = ["sky", "far", "mid", "low", "cliff", "fg"]
for L in LAYERS:
    if ONLY and L not in ONLY:
        continue
    for c in scn.collection.children:
        c.hide_render = c.name != L
    scn.render.film_transparent = L != "sky"
    scn.cycles.samples = 16 if L == "sky" else SAMPLES
    scn.render.filepath = f"{OUT}/{L}.png"
    bpy.ops.render.render(write_still=True)
    print("rendered", L, flush=True)
