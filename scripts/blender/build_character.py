"""Build one jointed blockout character from docs/characters/prompts.md, render front, side, back, export .glb.

Run headless from the repo root:
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 \
    -P scripts/blender/build_character.py -- --name rizal [--head skin]

Writes media/characters/<name>/<name>_blockout[_skin].{blend,glb} and blockout_{front,side,back}[_skin].png.
"""
import argparse
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Colors from docs/characters/prompts.md (sRGB hex).
HEX = {
    "head_offwhite": "EDE8DD", "head_skin": "B07A55", "ink": "1E1612", "hair": "1F1915", "hair_light": "4A403A",
    "suit": "4A3A2F", "lapel": "6A5544", "waistcoat": "8C7B5B", "cream": "EDE4CF", "charcoal": "2E2B2F",
    "trousers": "3A3633", "blouse": "5A3E2E", "skirt": "3B2F2A", "pepe_trousers": "4A3A2C", "base": "B8B5AE",
    "background": "D9D6CF",
}

# Proportions in meters at s = 1: the head is about half the height, with a narrow torso and short limbs.
ADULT = dict(thigh=0.18, shin=0.17, ankle=0.06, waist=0.05, torso=0.32, torso_r=0.13,
             head_h=0.80, head_w=0.60, head_d=0.54, shoulder_x=0.13, hip_x=0.065,
             upper_arm=0.16, forearm=0.15, arm_r=0.038, leg_r=0.052, hand=0.09, foot=0.16)
CHILD = dict(thigh=0.12, shin=0.12, ankle=0.05, waist=0.04, torso=0.23, torso_r=0.10,
             head_h=0.66, head_w=0.52, head_d=0.47, shoulder_x=0.10, hip_x=0.05,
             upper_arm=0.11, forearm=0.10, arm_r=0.03, leg_r=0.042, hand=0.075, foot=0.12)

SPECS = {
    "base": dict(s=1.0, p=ADULT, top="base", arms="base", legs="base", feet="base", hair=None),
    "rizal": dict(s=1.0, p=ADULT, top="suit", arms="suit", legs="suit", feet="charcoal", hair="rizal",
                  part_x=0.33, mustache=True, suit=True, coat_skirt=True),
    "paciano": dict(s=1.025, p=ADULT, top="cream", arms="cream", legs="trousers", feet="charcoal", hair="short",
                    part_x=0.3, shirt_hem=True),
    "pepe": dict(s=1.0, p=CHILD, top="cream", arms="cream", legs="pepe_trousers", feet="charcoal", hair="short",
                 part_x=0.3, shirt_hem=True),
    "teodora": dict(s=0.93, p=ADULT, top="blouse", arms="blouse", legs="skirt", feet="charcoal", hair="bun",
                    part_x=0.0, shawl=True, bell_sleeves=True, long_skirt=True),
}

JOINTS = ["hips", "torso", "head", "upper_arm_L", "forearm_L", "hand_L", "upper_arm_R",
          "forearm_R", "hand_R", "thigh_L", "shin_L", "foot_L", "thigh_R", "shin_R", "foot_R"]
HEAD_TAPER = 0.06  # egg shape: the head narrows slightly toward the top


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def material(key):
    m = bpy.data.materials.get(key)
    if m:
        return m
    m = bpy.data.materials.new(key)
    rgb = lin(HEX[key])
    m.diffuse_color = (*rgb, 1)  # Workbench draws this
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")  # glTF exports this
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = 1.0
    return m


def obj(name, bm, mat_key, parent, loc=(0, 0, 0), smooth=True):
    for f in bm.faces:
        f.smooth = smooth
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(material(mat_key))
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = parent
    o.location = loc
    return o


def ellipsoid(size, center=(0, 0, 0), seg=24, rings=12, taper=0.0):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=0.5)
    for v in bm.verts:
        f = 1 - taper * (v.co.z / 0.5)
        v.co = (v.co.x * size[0] * f + center[0], v.co.y * size[1] * f + center[1], v.co.z * size[2] + center[2])
    return bm


def capsule(r, length, up=False, ry=1.0):
    """Rounded limb from the joint (z=0) down to z=-length, or up to z=+length."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=r)
    for v in bm.verts:
        top = v.co.z > 0
        z = v.co.z + ((length - r) if top else r) if up else v.co.z - (r if top else length - r)
        v.co = (v.co.x, v.co.y * ry, z)
    return bm


def frustum(r_top, r_bottom, z_top, z_bottom, ry=1.0, seg=20):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r_bottom, radius2=r_top, depth=z_top - z_bottom)
    for v in bm.verts:
        v.co = (v.co.x, v.co.y * ry, v.co.z + (z_top + z_bottom) / 2)
    return bm


def ribbon(pts, nrms, widths, thick):
    """A thin closed strip along a path that lies on a surface (normals point out): parts, bands, strands, lapels."""
    bm = bmesh.new()
    secs = []
    for i, (p, n, w) in enumerate(zip(pts, nrms, widths)):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        side = t.cross(n).normalized() * (max(w, 0.003) / 2)
        out, inn = n * (thick / 2), -n * (thick / 2)
        secs.append([bm.verts.new(p + side + out), bm.verts.new(p - side + out),
                     bm.verts.new(p - side + inn), bm.verts.new(p + side + inn)])
    for a, b in zip(secs, secs[1:]):
        for k in range(4):
            bm.faces.new((a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]))
    bm.faces.new(secs[0])
    bm.faces.new(secs[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def head_front(a, b, c, zc, x, dz, off=0.0):
    """Point and normal on the front of the egg-shaped head, at x and height dz above its center."""
    f = 1 - HEAD_TAPER * (dz / c)
    y = -b * f * math.sqrt(max(1e-6, 1 - (x / (a * f)) ** 2 - (dz / c) ** 2))
    n = Vector((x / (a * f) ** 2, y / (b * f) ** 2, dz / c ** 2)).normalized()
    return Vector((x, y, zc + dz)) + n * off, n


def ellipsoid_top(center, axes, x, y, off=0.0):
    """Point and normal on the top of an ellipsoid, above (x, y)."""
    cx, cy, cz = center
    A, B, C = axes
    z = cz + C * math.sqrt(max(1e-6, 1 - ((x - cx) / A) ** 2 - ((y - cy) / B) ** 2))
    n = Vector(((x - cx) / A ** 2, (y - cy) / B ** 2, (z - cz) / C ** 2)).normalized()
    return Vector((x, y, z)) + n * off, n


def torso_front(r, length, ry, x, z, off=0.0):
    """Point and normal on the front of the bean torso (a capsule from 0 to length)."""
    dzc = z - (length - r) if z > length - r else (z - r if z < r else 0.0)
    y = -ry * math.sqrt(max(1e-6, r * r - dzc * dzc - x * x))
    n = Vector((x, y / (ry * ry), dzc)).normalized()
    return Vector((x, y, z)) + n * off, n


def lerp(a, b, t):
    return a + (b - a) * t


def build(name, head_key):
    spec = SPECS[name]
    s = spec["s"]
    p = {k: v * s for k, v in spec["p"].items()}
    head_mat = "head_offwhite" if head_key == "offwhite" else "head_skin"
    N = 12

    root = bpy.data.objects.new("root", None)
    bpy.context.scene.collection.objects.link(root)
    hip_z = p["thigh"] + p["shin"] + p["ankle"]
    hips = obj("hips", ellipsoid((p["torso_r"] * 1.75, p["torso_r"] * 1.3, 0.13 * s), (0, 0, 0.02 * s)), spec["legs"], root, (0, 0, hip_z))

    # Torso: a narrow bean, origin at the waist.
    tr, tl, ry = p["torso_r"], p["torso"], 0.7
    torso = obj("torso", capsule(tr, tl, up=True, ry=ry), spec["top"], hips, (0, 0, p["waist"]))

    # Head: an egg about half the height, origin at the neck base. Face: two dash eyes, no nose, no brows.
    a, b, c = p["head_w"] / 2, p["head_d"] / 2, p["head_h"] / 2
    zc = c - 0.03 * s
    head = obj("head", ellipsoid((p["head_w"], p["head_d"], p["head_h"]), (0, 0, zc), 32, 16, HEAD_TAPER), head_mat, torso, (0, 0, tl))
    ex = 0.37 * a
    for side, sx in (("L", 1), ("R", -1)):
        pt, _ = head_front(a, b, c, zc, sx * ex, 0.0, off=-0.004 * s)
        obj(f"head_eye_{side}", ellipsoid((0.075 * s, 0.025 * s, 0.026 * s), tuple(pt), 12, 8), "ink", head)
    if spec.get("mustache"):
        # One solid, thin shape: two shallow lobes joined at a dip in the middle, so it reads as a mustache, not a mouth.
        w, N2 = 0.07 * s, 2 * N
        xs = [lerp(-w, w, i / N2) for i in range(N2 + 1)]
        lobe = [math.sin(math.pi * abs(x) / w) for x in xs]
        pts, nrms = zip(*[head_front(a, b, c, zc, x, (-0.075 + 0.010 * l - 0.016 * (x / w) ** 2) * s, off=0.002 * s) for x, l in zip(xs, lobe)])
        widths = [(0.007 + 0.014 * l) * s for l in lobe]
        obj("head_mustache", ribbon(list(pts), list(nrms), widths, 0.012 * s), "hair", head)

    hair = spec["hair"]
    if hair:
        # Hair ellipsoid: axes and center as fractions of the head's half-sizes.
        ax, cen = {"rizal": ((1.0, 1.04, 0.80), (-0.03, 0.185, 0.425)),
                   "short": ((1.0, 1.04, 0.76), (0.0, 0.185, 0.42)),
                   "bun": ((0.98, 1.03, 0.74), (0.0, 0.17, 0.42))}[hair]
        axes = (a * ax[0], b * ax[1], c * ax[2])
        center = (a * cen[0], b * cen[1], zc + c * cen[2])
        obj("head_hair", ellipsoid(tuple(2 * v for v in axes), center, 32, 16), "hair", head)
        # The part: a thin scalp-colored line along the top of the hair.
        px = a * spec["part_x"]
        ys = [lerp(-0.72 * b, 0.35 * b, i / N) for i in range(N + 1)]
        pts, nrms = zip(*[ellipsoid_top(center, axes, px, y, off=0.002 * s) for y in ys])
        obj("head_hair_part", ribbon(list(pts), list(nrms), [0.012 * s] * len(ys), 0.006 * s), head_mat, head)
        if hair == "rizal":
            # Two lighter highlight bands, swept from the part toward his right (-X).
            for i, y0 in enumerate((-0.42 * b, 0.02 * b)):
                xs = [lerp(px - 0.03 * s, -0.8 * a, k / N) for k in range(N + 1)]
                pts, nrms = zip(*[ellipsoid_top(center, axes, x, y0 + 0.08 * b * math.sin(k / N * math.pi), off=0.002 * s)
                                  for k, x in enumerate(xs)])
                widths = [0.03 * s * math.sin(math.pi * (0.1 + 0.8 * k / N)) for k in range(N + 1)]
                obj(f"head_hair_highlight_{i}", ribbon(list(pts), list(nrms), widths, 0.006 * s), "hair_light", head)
            # A couple of loose strands rising from the part.
            for i, (y0, d) in enumerate(((-0.55 * b, (0.045, -0.03, 0.035)), (-0.3 * b, (-0.04, -0.02, 0.03)))):
                p0, _ = ellipsoid_top(center, axes, px, y0)
                pts = [p0 + Vector(d) * (s * k / 6) + Vector((0, 0, 0.012 * s * math.sin(k / 6 * math.pi))) for k in range(7)]
                nrms = [Vector((0, -1, 0.4)).normalized()] * len(pts)
                obj(f"head_hair_strand_{i}", ribbon(pts, nrms, [0.01 * s * (1 - k / 7) for k in range(7)], 0.005 * s), "hair", head)
        elif hair == "bun":
            obj("head_hair_bun", ellipsoid((0.5 * a, 0.42 * b, 0.4 * c)), "hair", head, (0, b * 1.12, zc))

    # Rizal's suit: an open coat over a khaki waistcoat, cream shirt and dark tie, with light lapel edges.
    if spec.get("suit"):
        obj("torso_collar", frustum(0.075 * s, 0.075 * s, tl + 0.04 * s, tl - 0.04 * s), "cream", torso)
        top, bottom = tl - 0.03 * s, tl - 0.20 * s

        def v_plate(nm, width, z_low, off, mat):
            zs = [lerp(top, z_low, k / N) for k in range(N + 1)]
            pts, nrms = zip(*[torso_front(tr, tl, ry, 0.0, z, off) for z in zs])
            obj(nm, ribbon(list(pts), list(nrms), [width * (1 - k / N) for k in range(N + 1)], 0.006 * s), mat, torso)

        v_plate("torso_waistcoat", 0.16 * s, bottom, 0.004 * s, "waistcoat")
        v_plate("torso_shirt", 0.09 * s, tl - 0.11 * s, 0.009 * s, "cream")
        zs = [lerp(top, tl - 0.10 * s, k / N) for k in range(N + 1)]
        pts, nrms = zip(*[torso_front(tr, tl, ry, 0.0, z, 0.013 * s) for z in zs])
        obj("torso_tie", ribbon(list(pts), list(nrms), [0.022 * s] * len(zs), 0.006 * s), "charcoal", torso)
        for side, sx in (("L", 1), ("R", -1)):
            pts, nrms = zip(*[torso_front(tr, tl, ry, sx * 0.08 * s * (1 - k / N), lerp(top, bottom, k / N), 0.011 * s) for k in range(N + 1)])
            obj(f"torso_lapel_{side}", ribbon(list(pts), list(nrms), [0.016 * s] * (N + 1), 0.006 * s), "lapel", torso)
    if spec.get("coat_skirt"):
        obj("hips_coat", frustum(tr * 0.99, tr * 1.12, p["waist"] + tr, -0.08 * s, ry=0.71), "suit", hips)
    if spec.get("shirt_hem"):
        obj("hips_shirt", frustum(tr * 0.99, tr * 1.06, p["waist"] + tr, -0.06 * s, ry=0.71), spec["top"], hips)
    if spec.get("shawl"):
        obj("torso_shawl", frustum(0.06 * s, tr * 1.2, tl + 0.02 * s, tl - 0.14 * s, ry=0.8), "cream", torso)
    if spec.get("long_skirt"):
        obj("hips_skirt", frustum(tr * 0.99, 0.19 * s, p["waist"] + tr, -hip_z + 0.07 * s, ry=0.71), "skirt", hips)

    # Arms and legs.
    for side, sx in (("L", 1), ("R", -1)):
        ua = obj(f"upper_arm_{side}", capsule(p["arm_r"], p["upper_arm"]), spec["arms"], torso, (sx * p["shoulder_x"], 0, tl - 0.06 * s))
        if spec.get("bell_sleeves"):
            fa = obj(f"forearm_{side}", frustum(p["arm_r"], p["arm_r"] * 1.45, 0, -p["forearm"]), spec["arms"], ua, (0, 0, -p["upper_arm"]))
        else:
            fa = obj(f"forearm_{side}", capsule(p["arm_r"] * 0.93, p["forearm"]), spec["arms"], ua, (0, 0, -p["upper_arm"]))
        if spec.get("suit"):
            obj(f"forearm_{side}_cuff", frustum(p["arm_r"] * 1.02, p["arm_r"] * 1.02, -p["forearm"] + 0.025 * s, -p["forearm"] + 0.004 * s), "cream", fa)
        h = p["hand"]
        obj(f"hand_{side}", ellipsoid((h * 0.85, h * 0.6, h), (0, 0, -h * 0.42)), head_mat, fa, (0, 0, -p["forearm"]))

        th = obj(f"thigh_{side}", capsule(p["leg_r"], p["thigh"]), spec["legs"], hips, (sx * p["hip_x"], 0, 0))
        sn = obj(f"shin_{side}", capsule(p["leg_r"] * 0.9, p["shin"]), spec["legs"], th, (0, 0, -p["thigh"]))
        f = p["foot"]
        obj(f"foot_{side}", ellipsoid((f * 0.55, f, p["ankle"] * 1.4), (0, -f * 0.22, -p["ankle"] * 0.3)), spec["feet"], sn, (0, 0, -p["shin"]))

    bpy.context.view_layer.update()
    # Self-check: every joint exists, with the parent the body plan gives it.
    parent_of = {"hips": "root", "torso": "hips", "head": "torso"}
    for side in "LR":
        parent_of.update({f"upper_arm_{side}": "torso", f"forearm_{side}": f"upper_arm_{side}", f"hand_{side}": f"forearm_{side}",
                          f"thigh_{side}": "hips", f"shin_{side}": f"thigh_{side}", f"foot_{side}": f"shin_{side}"})
    for j in JOINTS:
        o = bpy.data.objects.get(j)
        assert o and o.parent and o.parent.name == parent_of[j], f"bad joint {j}"
    return root


def render(name, suffix):
    sc = bpy.context.scene
    try:
        sc.render.engine = "BLENDER_WORKBENCH"
    except TypeError as e:
        sys.exit(f"no workbench: {e}")
    sh = sc.display.shading
    sh.light = "FLAT"
    sh.color_type = "MATERIAL"
    sh.show_object_outline = True
    sh.object_outline_color = (0, 0, 0)
    sc.view_settings.view_transform = "Standard"
    sc.world = sc.world or bpy.data.worlds.new("World")
    sc.world.color = lin(HEX["background"])
    sc.render.resolution_x, sc.render.resolution_y = 600, 800

    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 1.9
    sc.camera = cam

    # Arms slightly away from the body, for the pictures only. The saved rest pose keeps them straight down.
    poses = {"upper_arm_L": -15, "upper_arm_R": 15}
    for j, deg in poses.items():
        bpy.data.objects[j].rotation_euler.y = math.radians(deg)
    out = os.path.join(REPO, "media", "characters", name)
    for view, loc, rot in (("front", (0, -5, 0.85), (90, 0, 0)), ("side", (5, 0, 0.85), (90, 0, 90)), ("back", (0, 5, 0.85), (90, 0, 180))):
        cam.location = loc
        cam.rotation_euler = tuple(math.radians(r) for r in rot)
        sc.render.filepath = os.path.join(out, f"blockout_{view}{suffix}.png")
        bpy.ops.render.render(write_still=True)
    for j in poses:
        bpy.data.objects[j].rotation_euler.y = 0
    bpy.data.objects.remove(cam)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", required=True, choices=sorted(SPECS))
    ap.add_argument("--head", default="offwhite", choices=["offwhite", "skin"])
    a = ap.parse_args(argv)

    for o in list(bpy.data.objects):  # factory-startup scene: default cube, camera, light
        bpy.data.objects.remove(o)
    build(a.name, a.head)
    suffix = "" if a.head == "offwhite" else "_skin"
    render(a.name, suffix)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    zs = [(o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices]
    head = bpy.data.objects["head"].dimensions.z
    print(f"@@ {a.name}: height {max(zs) - min(zs):.3f} m (head {head:.2f} m), feet at z={min(zs):.3f}, "
          f"{len(meshes)} parts, {sum(len(o.data.polygons) for o in meshes)} faces")

    out = os.path.join(REPO, "media", "characters", a.name, f"{a.name}_blockout{suffix}")
    bpy.ops.wm.save_as_mainfile(filepath=out + ".blend")
    bpy.ops.export_scene.gltf(filepath=out + ".glb", export_format="GLB")


main()
