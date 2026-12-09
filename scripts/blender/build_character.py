"""Build one jointed blockout character from docs/characters/prompts.md and render front, side, back.

Run headless from the repo root:
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 \
    -P scripts/blender/build_character.py -- --name rizal [--head skin] [--glb out.glb]

Writes media/characters/<name>/<name>_blockout[_skin].blend and blockout_{front,side,back}[_skin].png.
"""
import argparse
import math
import os
import sys

import bmesh
import bpy

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Colors from docs/characters/prompts.md section 4 (sRGB hex).
HEX = {
    "head_offwhite": "EDE8DD", "head_skin": "B07A55", "ink": "1A1714", "hair": "231C17",
    "coat": "2E2B2F", "trousers": "3A3633", "white": "F2EEE4", "shoes": "151312",
    "blouse": "5A3E2E", "skirt": "3B2F2A", "pepe_trousers": "4A3A2C", "base": "B8B5AE",
    "background": "D9D6CF",
}

# Adult proportions in meters (s = 1). Pepe has his own set.
ADULT = dict(thigh=0.25, shin=0.24, ankle=0.06, waist=0.06, torso=0.40, torso_r=0.16,
             head_h=0.55, head_w=0.44, head_d=0.40, shoulder_x=0.17, hip_x=0.08,
             upper_arm=0.22, forearm=0.20, arm_r=0.045, leg_r=0.065, hand=0.10, foot=0.19)
CHILD = dict(thigh=0.17, shin=0.17, ankle=0.06, waist=0.05, torso=0.30, torso_r=0.125,
             head_h=0.47, head_w=0.40, head_d=0.37, shoulder_x=0.13, hip_x=0.065,
             upper_arm=0.15, forearm=0.14, arm_r=0.036, leg_r=0.052, hand=0.085, foot=0.15)

# Per character: scale, proportions, part colors, hair style, extras.
SPECS = {
    "base": dict(s=1.0, p=ADULT, top="base", arms="base", legs="base", feet="base", hair=None),
    "rizal": dict(s=1.0, p=ADULT, top="coat", arms="coat", legs="trousers", feet="shoes",
                  hair="rizal", mustache=True, suit=True, coat_skirt=True),
    "paciano": dict(s=1.025, p=ADULT, top="white", arms="white", legs="trousers", feet="shoes",
                    hair="short", heavy_brows=True, shirt_hem=True),
    "pepe": dict(s=1.0, p=CHILD, top="white", arms="white", legs="pepe_trousers", feet="shoes",
                 hair="short", shirt_hem=True),
    "teodora": dict(s=0.93, p=ADULT, top="blouse", arms="blouse", legs="skirt", feet="shoes",
                    hair="bun", shawl=True, bell_sleeves=True, long_skirt=True),
}

JOINTS = ["hips", "torso", "head", "upper_arm_L", "forearm_L", "hand_L", "upper_arm_R",
          "forearm_R", "hand_R", "thigh_L", "shin_L", "foot_L", "thigh_R", "shin_R", "foot_R"]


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


def obj(name, bm, mat_key, parent, loc, smooth=True):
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


def ellipsoid(size, center=(0, 0, 0), seg=24, rings=12):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=0.5)
    for v in bm.verts:
        v.co = (v.co.x * size[0] + center[0], v.co.y * size[1] + center[1], v.co.z * size[2] + center[2])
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


def box(size, center=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = (v.co.x * size[0] + center[0], v.co.y * size[1] + center[1], v.co.z * size[2] + center[2])
    return bm


def triangle(width, height, depth, center):
    """A flat triangle plate facing -Y, point down (a shirt front)."""
    bm = bmesh.new()
    cx, cy, cz = center
    pts = [(-width / 2, height / 2), (width / 2, height / 2), (0, -height / 2)]
    front = [bm.verts.new((cx + x, cy - depth / 2, cz + z)) for x, z in pts]
    back = [bm.verts.new((cx + x, cy + depth / 2, cz + z)) for x, z in pts]
    bm.faces.new(front[::-1])
    bm.faces.new(back)
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new((front[i], front[j], back[j], back[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def surface_y(a, b, c, x, dz):
    """Front surface (-Y) of an ellipsoid with semi-axes a, b, c at x and height dz from its center."""
    return -b * math.sqrt(max(0.0, 1 - (x / a) ** 2 - (dz / c) ** 2))


def build(name, head_key):
    spec = SPECS[name]
    s = spec["s"]
    p = {k: v * s for k, v in spec["p"].items()}
    head_mat = "head_offwhite" if head_key == "offwhite" else "head_skin"

    root = bpy.data.objects.new("root", None)
    bpy.context.scene.collection.objects.link(root)
    hip_z = p["thigh"] + p["shin"] + p["ankle"]
    hips = obj("hips", ellipsoid((p["torso_r"] * 1.75, p["torso_r"] * 1.3, 0.16 * s), (0, 0, 0.02 * s)),
               spec["legs"], root, (0, 0, hip_z))

    # Torso: a rounded bean, origin at the waist.
    torso = obj("torso", capsule(p["torso_r"], p["torso"], up=True, ry=0.7), spec["top"], hips, (0, 0, p["waist"]))

    # Head: origin at the neck base.
    a, b, c = p["head_w"] / 2, p["head_d"] / 2, p["head_h"] / 2
    zc = c - 0.02 * s
    head = obj("head", ellipsoid((p["head_w"], p["head_d"], p["head_h"]), (0, 0, zc), 32, 16), head_mat, torso, (0, 0, p["torso"]))
    ex, ez = 0.075 * s, 0.02 * s
    for side, sx in (("L", 1), ("R", -1)):
        y = surface_y(a, b, c, ex, ez)
        obj(f"head_eye_{side}", ellipsoid((0.04 * s, 0.03 * s, 0.065 * s), (sx * ex, y + 0.006 * s, zc + ez), 12, 8), "ink", head, (0, 0, 0))
        bz = ez + 0.085 * s
        bt = 0.03 * s if spec.get("heavy_brows") else 0.02 * s
        obj(f"head_brow_{side}", box((0.08 * s, 0.03 * s, bt), (sx * ex, surface_y(a, b, c, ex, bz) + 0.008 * s, zc + bz)), "hair" if spec["hair"] else "ink", head, (0, 0, 0), smooth=False)
    if spec.get("mustache"):
        mz = ez - 0.06 * s
        for side, sx in (("L", 1), ("R", -1)):
            m = obj(f"head_mustache_{side}", ellipsoid((0.055 * s, 0.02 * s, 0.016 * s), (0, 0, 0), 12, 6), "hair", head,
                    (sx * 0.026 * s, surface_y(a, b, c, 0.026 * s, mz) + 0.006 * s, zc + mz))
            m.rotation_euler = (0, math.radians(-sx * 6), 0)  # tips turned slightly up, so it does not read as a frown

    hair = spec["hair"]
    if hair:
        # (scale z, offset x, offset y, offset z, tilt about Y in degrees)
        sh = {"rizal": (0.9, -0.01, 0.05, 0.12, 6), "short": (0.85, 0, 0.05, 0.10, 0), "bun": (0.85, 0, 0.045, 0.10, 0)}[hair]
        hh = obj("head_hair", ellipsoid((p["head_w"], p["head_d"] * 1.04, p["head_h"] * sh[0]), (0, 0, 0), 32, 16), "hair", head,
                 (sh[1] * s, sh[2] * s, zc + sh[3] * s))
        hh.rotation_euler = (0, math.radians(sh[4]), 0)
        if hair == "rizal":  # the wave over the forehead, high on his right (-X)
            w = obj("head_hair_wave", ellipsoid((0.24 * s, 0.22 * s, 0.13 * s)), "hair", head, (-0.05 * s, -0.05 * s, zc + c - 0.01 * s))
            w.rotation_euler = (math.radians(-15), math.radians(14), 0)
        elif hair == "bun":
            obj("head_hair_bun", ellipsoid((0.15 * s, 0.13 * s, 0.14 * s)), "hair", head, (0, b + 0.03 * s, zc + 0.08 * s))

    # Suit details (Rizal), shirt hem (Pepe, Paciano), shawl and skirt (Teodora).
    fy = -p["torso_r"] * 0.7
    if spec.get("suit"):
        obj("torso_collar", frustum(0.10 * s, 0.10 * s, p["torso"] + 0.04 * s, p["torso"] - 0.04 * s), "white", torso, (0, 0, 0))
        obj("torso_shirt", triangle(0.13 * s, 0.13 * s, 0.02 * s, (0, fy + 0.016 * s, p["torso"] - 0.115 * s)), "white", torso, (0, 0, 0), smooth=False)
        obj("torso_tie", box((0.03 * s, 0.02 * s, 0.07 * s), (0, fy + 0.004 * s, p["torso"] - 0.09 * s)), "ink", torso, (0, 0, 0), smooth=False)
    if spec.get("coat_skirt"):
        obj("hips_coat", frustum(p["torso_r"] * 0.99, p["torso_r"] * 1.12, p["waist"] + p["torso_r"], -0.12 * s, ry=0.71), "coat", hips, (0, 0, 0))
    if spec.get("shirt_hem"):
        obj("hips_shirt", frustum(p["torso_r"] * 0.99, p["torso_r"] * 1.06, p["waist"] + p["torso_r"], -0.08 * s, ry=0.71), spec["top"], hips, (0, 0, 0))
    if spec.get("shawl"):
        obj("torso_shawl", frustum(0.08 * s, p["torso_r"] * 1.18, p["torso"] + 0.02 * s, p["torso"] - 0.18 * s, ry=0.8), "white", torso, (0, 0, 0))
    if spec.get("long_skirt"):
        obj("hips_skirt", frustum(p["torso_r"] * 0.99, 0.23 * s, p["waist"] + p["torso_r"], -hip_z + 0.09 * s, ry=0.71), "skirt", hips, (0, 0, 0))

    # Arms and legs.
    for side, sx in (("L", 1), ("R", -1)):
        ua = obj(f"upper_arm_{side}", capsule(p["arm_r"], p["upper_arm"]), spec["arms"], torso, (sx * p["shoulder_x"], 0, p["torso"] - 0.07 * s))
        if spec.get("bell_sleeves"):
            fa = obj(f"forearm_{side}", frustum(p["arm_r"], p["arm_r"] * 1.45, 0, -p["forearm"]), spec["arms"], ua, (0, 0, -p["upper_arm"]))
        else:
            fa = obj(f"forearm_{side}", capsule(p["arm_r"] * 0.93, p["forearm"]), spec["arms"], ua, (0, 0, -p["upper_arm"]))
        if spec.get("suit"):
            obj(f"forearm_{side}_cuff", frustum(p["arm_r"] * 1.02, p["arm_r"] * 1.02, -p["forearm"] + 0.03 * s, -p["forearm"] + 0.005 * s), "white", fa, (0, 0, 0))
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

    # A-pose for the pictures only: arms 35 degrees below horizontal.
    poses = {"upper_arm_L": -55, "upper_arm_R": 55}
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
    ap.add_argument("--glb")
    a = ap.parse_args(argv)

    for o in list(bpy.data.objects):  # factory-startup scene: default cube, camera, light
        bpy.data.objects.remove(o)
    build(a.name, a.head)
    suffix = "" if a.head == "offwhite" else "_skin"
    render(a.name, suffix)

    mins = [min((o.matrix_world @ v.co).z for v in o.data.vertices) for o in bpy.data.objects if o.type == "MESH"]
    maxs = [max((o.matrix_world @ v.co).z for v in o.data.vertices) for o in bpy.data.objects if o.type == "MESH"]
    tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
    print(f"@@ {a.name}: height {max(maxs) - min(mins):.3f} m, feet at z={min(mins):.3f}, "
          f"{sum(o.type == 'MESH' for o in bpy.data.objects)} parts, {tris} faces")

    blend = os.path.join(REPO, "media", "characters", a.name, f"{a.name}_blockout{suffix}.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    if a.glb:
        bpy.ops.export_scene.gltf(filepath=os.path.join(REPO, a.glb), export_format="GLB")
        print(f"@@ glb {a.glb}")


main()
