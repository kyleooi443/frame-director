"""Build the four low-poly characters from one shared base body, with named motion clips.

Run headless (no MCP needed):
    blender -b --factory-startup --python anim-pj/scripts/blender/characters.py

Writes, per character in media/characters/<name>/:
    <name>.blend, <name>.glb (mesh + armature + clips), blockout_front/side/back.png
and media/characters/base/base_blockout.blend.

Each body part is a rigid low-poly mesh parented to one bone, so there is no skinning to break.
shortcut: hand-keyed clips stand in for Mixamo (a human step we could not run); swap in Mixamo
clips later if the bone names are mapped.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "media", "characters")
FPS = 30

SKIN = (0.72, 0.52, 0.36)
HAIR = (0.07, 0.055, 0.05)
WHITE = (0.93, 0.91, 0.85)
BLACK = (0.035, 0.035, 0.04)
IRIS = (0.16, 0.09, 0.05)
LIP = (0.52, 0.3, 0.24)
# material names three.js reads: "skin" gets a soft sheen, "eye" a glossy coat
NAMES = {SKIN: "skin", WHITE: "cloth_white"}

# Joint heights (z) and half-widths (x) in metres. Adult Rizal was about 1.60 m tall.
ADULT = dict(ankle=0.08, knee=0.46, hip=0.84, waist=0.99, chest=1.20, shoulder=1.33, neck=1.37,
             head_base=1.40, head_top=1.62, hip_x=0.085, sh_x=0.18, elbow=1.07, wrist=0.84,
             head_r=0.122, torso_r=0.16, limb_r=0.058)
CHILD = dict(ankle=0.06, knee=0.36, hip=0.65, waist=0.77, chest=0.93, shoulder=1.03, neck=1.07,
             head_base=1.09, head_top=1.35, hip_x=0.07, sh_x=0.14, elbow=0.83, wrist=0.64,
             head_r=0.128, torso_r=0.125, limb_r=0.046)

CHARS = {
    "rizal": dict(body=ADULT, scale=1.0, coat=(0.11, 0.11, 0.14), shirt=WHITE, trousers=(0.17, 0.17, 0.2),
                  shoes=BLACK, hair="side_part", mustache=True, tie=True, coat_tails=True),
    "pepe": dict(body=CHILD, scale=1.0, coat=(0.9, 0.87, 0.78), shirt=(0.9, 0.87, 0.78),
                 trousers=(0.3, 0.24, 0.18), shoes=(0.25, 0.17, 0.11), hair="fringe"),
    "paciano": dict(body=ADULT, scale=1.05, coat=(0.36, 0.27, 0.19), shirt=(0.88, 0.85, 0.76),
                    trousers=(0.22, 0.2, 0.18), shoes=BLACK, hair="swept_back", vest=True),
    "teodora": dict(body=ADULT, scale=0.94, coat=(0.9, 0.86, 0.75), shirt=(0.9, 0.86, 0.75),
                    trousers=(0.24, 0.16, 0.22), shoes=BLACK, hair="bun", skirt=(0.24, 0.16, 0.22),
                    shawl=(0.78, 0.68, 0.5)),
}

_mats = {}


def mat(rgb, name=None, emit=0.0):
    key = (rgb, emit)
    if key not in _mats:
        m = bpy.data.materials.new(name or NAMES.get(rgb) or "flat_%02x%02x%02x" % tuple(int(c * 255) for c in rgb))
        bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Base Color"].default_value = (*rgb, 1)
        bsdf.inputs["Roughness"].default_value = 0.85
        if emit:
            bsdf.inputs["Emission Color"].default_value = (*rgb, 1)
            bsdf.inputs["Emission Strength"].default_value = emit
        m.diffuse_color = (*rgb, 1)
        _mats[key] = m
    return _mats[key]


def new_obj(name, bm, color, coll):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    # rounded look: smooth shading, hard edges kept only where faces meet at a sharp angle
    for poly in me.polygons:
        poly.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(40))
    ob = bpy.data.objects.new(name, me)
    ob.data.materials.append(mat(color))
    coll.objects.link(ob)
    return ob


def frustum(name, p0, p1, r0, r1, color, coll, seg=16, sy=1.0):
    """Tapered cylinder from p0 (radius r0) to p1 (radius r1); sy squashes its depth."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=d.length)
    bmesh.ops.scale(bm, vec=(1, sy, 1), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, d.length / 2), verts=bm.verts)
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=Matrix.Translation(p0) @ rot, verts=bm.verts)
    return new_obj(name, bm, color, coll)


def ball(name, c, r, color, coll, u=10, v=7):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u * 2, v_segments=v * 2, radius=1)
    bmesh.ops.scale(bm, vec=r if isinstance(r, tuple) else (r, r, r), verts=bm.verts)
    bmesh.ops.translate(bm, vec=c, verts=bm.verts)
    return new_obj(name, bm, color, coll)


def box(name, c, size, color, coll, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    from mathutils import Euler
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Euler(rot).to_matrix(), verts=bm.verts)
    bmesh.ops.translate(bm, vec=c, verts=bm.verts)
    return new_obj(name, bm, color, coll)


def build(name, spec):
    coll = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(coll)
    b, s = spec["body"], spec["scale"]
    J = {k: v * s for k, v in b.items()}
    sx, hx = J["sh_x"], J["hip_x"]

    # --- armature
    ad = bpy.data.armatures.new(name + "_rig")
    arm = bpy.data.objects.new(name + "_rig", ad)
    coll.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    bones = {}

    def bone(n, head, tail, parent=None):
        e = ad.edit_bones.new(n)
        e.head, e.tail = head, tail
        if parent:
            e.parent = bones[parent]
        bones[n] = e

    bone("root", (0, 0, 0), (0, 0.15, 0))
    bone("hips", (0, 0, J["hip"]), (0, 0, J["waist"]), "root")
    bone("spine", (0, 0, J["waist"]), (0, 0, J["chest"]), "hips")
    bone("chest", (0, 0, J["chest"]), (0, 0, J["neck"]), "spine")
    bone("neck", (0, 0, J["neck"]), (0, 0, J["head_base"]), "chest")
    bone("head", (0, 0, J["head_base"]), (0, 0, J["head_top"]), "neck")
    for side, x in (("L", 1), ("R", -1)):
        bone(f"upperarm.{side}", (x * sx, 0, J["shoulder"]), (x * (sx + 0.03 * s), 0, J["elbow"]), "chest")
        bone(f"forearm.{side}", (x * (sx + 0.03 * s), 0, J["elbow"]), (x * (sx + 0.05 * s), 0, J["wrist"]), f"upperarm.{side}")
        bone(f"hand.{side}", (x * (sx + 0.05 * s), 0, J["wrist"]), (x * (sx + 0.055 * s), 0, J["wrist"] - 0.08 * s), f"forearm.{side}")
        bone(f"thigh.{side}", (x * hx, 0, J["hip"]), (x * hx, 0, J["knee"]), "hips")
        bone(f"shin.{side}", (x * hx, 0, J["knee"]), (x * hx, 0, J["ankle"]), f"thigh.{side}")
        bone(f"foot.{side}", (x * hx, 0, J["ankle"]), (x * hx, -0.13 * s, 0.02), f"shin.{side}")
    bpy.ops.object.mode_set(mode="OBJECT")

    parts = []  # (object, bone)

    def add(ob, bn):
        parts.append((ob, bn))

    coat, shirt, trousers = spec["coat"], spec["shirt"], spec["trousers"]
    lr, tr = J["limb_r"], J["torso_r"]
    skirt = spec.get("skirt")

    # --- legs and feet
    for side, x in (("L", 1), ("R", -1)):
        add(frustum(f"{name}_thigh.{side}", (x * hx, 0, J["hip"]), (x * hx, 0, J["knee"]), lr * 1.25, lr * 1.0, trousers, coll), f"thigh.{side}")
        add(ball(f"{name}_knee.{side}", (x * hx, 0, J["knee"]), lr * 1.02, trousers, coll, 8, 5), f"shin.{side}")
        add(frustum(f"{name}_shin.{side}", (x * hx, 0, J["knee"]), (x * hx, 0, J["ankle"]), lr * 1.0, lr * 0.75, trousers, coll), f"shin.{side}")
        add(box(f"{name}_shoe.{side}", (x * hx, -0.035 * s, J["ankle"] * 0.45), (0.085 * s, 0.22 * s, J["ankle"] * 0.9), spec["shoes"], coll), f"foot.{side}")

    # --- hips and torso
    add(frustum(f"{name}_pelvis", (0, 0, J["hip"] - 0.05 * s), (0, 0, J["waist"]), tr * 0.95, tr * 0.88, skirt or trousers, coll, sy=0.7), "hips")
    if skirt:
        add(frustum(f"{name}_skirt", (0, 0, J["waist"]), (0, 0, 0.03), tr * 0.95, tr * 2.1, skirt, coll, seg=12, sy=0.85), "hips")
    if spec.get("coat_tails"):
        add(frustum(f"{name}_coat_skirt", (0, 0, J["waist"]), (0, 0.01, J["knee"] + 0.12 * s), tr * 1.0, tr * 1.22, coat, coll, seg=10, sy=0.72), "hips")
    add(frustum(f"{name}_belly", (0, 0, J["waist"]), (0, 0, J["chest"]), tr * 0.9, tr * 1.02, coat, coll, sy=0.68), "spine")
    add(frustum(f"{name}_ribcage", (0, 0, J["chest"]), (0, 0, J["shoulder"] + 0.02 * s), tr * 1.02, tr * 1.08, coat, coll, sy=0.66), "chest")
    for x in (1, -1):  # rounded shoulders
        add(ball(f"{name}_shoulder{x}", (x * (sx - 0.01 * s), 0, J["shoulder"] - 0.01 * s), (lr * 1.2, lr * 1.25, lr * 1.1), coat, coll), "chest")
    if spec.get("vest"):
        add(frustum(f"{name}_vest", (0, -0.004, J["waist"] - 0.02 * s), (0, -0.004, J["shoulder"] - 0.03 * s), tr * 0.95, tr * 1.04, (0.2, 0.15, 0.11), coll, sy=0.7), "chest")
    if spec.get("shawl"):
        add(frustum(f"{name}_shawl", (0, 0, J["chest"] - 0.02 * s), (0, 0, J["neck"] + 0.01 * s), tr * 1.25, tr * 0.6, spec["shawl"], coll, seg=10, sy=0.75), "chest")
    # shirt front, collar, tie
    if coat != shirt:
        add(box(f"{name}_shirtfront", (0, -tr * 0.66, J["shoulder"] - 0.07 * s), (0.08 * s, 0.02, 0.15 * s), shirt, coll), "chest")
    add(frustum(f"{name}_collar", (0, 0, J["neck"] - 0.03 * s), (0, 0, J["neck"] + 0.025 * s), lr * 1.25, lr * 1.15, shirt, coll), "chest")
    if spec.get("tie"):
        add(box(f"{name}_tie.L", (0.022 * s, -lr * 1.2, J["neck"] - 0.025 * s), (0.04 * s, 0.02, 0.03 * s), BLACK, coll, (0, 0.5, 0)), "chest")
        add(box(f"{name}_tie.R", (-0.022 * s, -lr * 1.2, J["neck"] - 0.025 * s), (0.04 * s, 0.02, 0.03 * s), BLACK, coll, (0, -0.5, 0)), "chest")

    # --- arms
    for side, x in (("L", 1), ("R", -1)):
        sh = Vector((x * sx, 0, J["shoulder"]))
        el = Vector((x * (sx + 0.03 * s), 0, J["elbow"]))
        wr = Vector((x * (sx + 0.05 * s), 0, J["wrist"]))
        add(frustum(f"{name}_upperarm.{side}", sh, el, lr * 1.05, lr * 0.9, coat, coll), f"upperarm.{side}")
        add(ball(f"{name}_elbow.{side}", el, lr * 0.9, coat, coll, 8, 5), f"forearm.{side}")
        add(frustum(f"{name}_forearm.{side}", el, wr + Vector((0, 0, 0.02 * s)), lr * 0.9, lr * 0.75, coat, coll), f"forearm.{side}")
        add(frustum(f"{name}_cuff.{side}", wr + Vector((0, 0, 0.035 * s)), wr, lr * 0.78, lr * 0.7, shirt, coll), f"forearm.{side}")
        add(ball(f"{name}_hand.{side}", wr - Vector((0, 0, 0.045 * s)), (lr * 0.75, lr * 0.55, lr * 1.0), SKIN, coll, 8, 6), f"hand.{side}")

    # --- neck and head
    hr = J["head_r"]
    hc = Vector((0, 0, J["head_base"] + hr * 1.0))
    add(frustum(f"{name}_neck", (0, 0, J["neck"] - 0.02 * s), (0, 0, J["head_base"] + 0.03 * s), lr * 0.85, lr * 0.8, SKIN, coll), "neck")
    add(ball(f"{name}_head", hc, (hr * 0.86, hr * 0.95, hr * 1.08), SKIN, coll, 14, 9), "head")
    add(ball(f"{name}_nose", hc + Vector((0, -hr * 0.93, -hr * 0.14)), (hr * 0.12, hr * 0.13, hr * 0.15), SKIN, coll, 8, 6), "head")
    for x in (1, -1):
        add(ball(f"{name}_ear{x}", hc + Vector((x * hr * 0.86, 0.0, -hr * 0.05)), (hr * 0.1, hr * 0.17, hr * 0.24), SKIN, coll, 6, 4), "head")
        # eye: white, iris, pupil, and an upper lid that rests over the top of the eye (calm look)
        ec = hc + Vector((x * hr * 0.32, -hr * 0.8, hr * 0.06))
        add(ball(f"{name}_eyewhite{x}", ec, (hr * 0.15, hr * 0.1, hr * 0.15), WHITE, coll, 8, 6), "head")
        add(ball(f"{name}_iris{x}", ec + Vector((0, -hr * 0.085, -hr * 0.015)), (hr * 0.085, hr * 0.03, hr * 0.095), IRIS, coll, 8, 6), "head")
        add(ball(f"{name}_pupil{x}", ec + Vector((0, -hr * 0.108, -hr * 0.015)), (hr * 0.04, hr * 0.015, hr * 0.045), BLACK, coll, 6, 4), "head")
        add(ball(f"{name}_lid{x}", ec + Vector((0, -hr * 0.005, hr * 0.14)), (hr * 0.165, hr * 0.125, hr * 0.08), SKIN, coll, 8, 6), "head")
        add(ball(f"{name}_brow{x}", hc + Vector((x * hr * 0.33, -hr * 0.86, hr * 0.33)), (hr * 0.17, hr * 0.045, hr * 0.04), HAIR, coll, 8, 4), "head")
        if spec.get("mustache"):
            add(ball(f"{name}_mustache{x}", hc + Vector((x * hr * 0.15, -hr * 0.9, -hr * 0.36)), (hr * 0.19, hr * 0.06, hr * 0.055), HAIR, coll, 8, 5), "head")
    add(ball(f"{name}_mouth", hc + Vector((0, -hr * 0.85, -hr * 0.52)), (hr * 0.12, hr * 0.035, hr * 0.025), LIP, coll, 8, 4), "head")

    style = spec["hair"]
    if style in ("side_part", "swept_back", "fringe"):
        add(ball(f"{name}_hair", hc + Vector((0, hr * 0.1, hr * 0.36)), (hr * 0.93, hr * 1.0, hr * 0.92), HAIR, coll, 18, 12), "head")
    if style == "side_part":  # Rizal: volume swept to his left, parted on his right
        add(ball(f"{name}_hairlock", hc + Vector((hr * 0.2, -hr * 0.42, hr * 0.78)), (hr * 0.72, hr * 0.5, hr * 0.32), HAIR, coll, 10, 6), "head")
    if style == "swept_back":
        add(ball(f"{name}_hairlock", hc + Vector((0, -hr * 0.2, hr * 0.85)), (hr * 0.8, hr * 0.7, hr * 0.25), HAIR, coll, 10, 6), "head")
    if style == "fringe":
        add(ball(f"{name}_fringe", hc + Vector((0, -hr * 0.74, hr * 0.6)), (hr * 0.72, hr * 0.24, hr * 0.2), HAIR, coll, 10, 6), "head")
    if style == "bun":
        add(ball(f"{name}_hair", hc + Vector((0, hr * 0.1, hr * 0.36)), (hr * 0.93, hr * 1.0, hr * 0.92), HAIR, coll, 18, 12), "head")
        add(ball(f"{name}_bun", hc + Vector((0, hr * 0.95, hr * 0.15)), hr * 0.42, HAIR, coll, 10, 7), "head")

    # --- bone-parent every part, keeping its world placement
    for ob, bn in parts:
        mw = ob.matrix_world.copy()
        ob.parent, ob.parent_type, ob.parent_bone = arm, "BONE", bn
        ob.matrix_world = mw
    return arm, coll


# ---------------------------------------------------------------- clips
def q(pb, world_axis, deg):
    """Rotation about a world axis, expressed in the bone's rest frame."""
    local = pb.bone.matrix_local.to_3x3().inverted() @ Vector(world_axis)
    return Quaternion(local.normalized(), math.radians(deg))


X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


def pose(arm, frame, rots, locs=None):
    """rots: bone -> list of (world_axis, degrees); locs: bone -> world offset."""
    for pb in arm.pose.bones:
        r = Quaternion()
        for axis, deg in rots.get(pb.name, []):
            r = r @ q(pb, axis, deg)
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = r
        pb.location = pb.bone.matrix_local.to_3x3().inverted() @ Vector((locs or {}).get(pb.name, (0, 0, 0)))
        pb.keyframe_insert("rotation_quaternion", frame=frame)
        pb.keyframe_insert("location", frame=frame)


def merge(*ds):
    out = {}
    for d in ds:
        for k, v in d.items():
            out.setdefault(k, []).extend(v)
    return out


ARMS_DOWN = {"upperarm.L": [(Y, 4)], "upperarm.R": [(Y, -4)], "forearm.L": [(X, -8)], "forearm.R": [(X, -8)]}


def sit(J):
    drop = J["hip"] - 0.47
    rots = {"thigh.L": [(X, -88)], "thigh.R": [(X, -88)], "shin.L": [(X, 88)], "shin.R": [(X, 88)]}
    return rots, {"hips": (0, 0.02, -drop)}


def clips(arm, J):
    """Each clip: (name, length in frames, function frame->(rots, locs)). Loops end where they start."""
    srots, sloc = sit(J)

    def idle(t):
        b = math.sin(t * 2 * math.pi)
        return merge(ARMS_DOWN, {"chest": [(X, 1.2 * b)], "head": [(Z, 3 * math.sin(t * 2 * math.pi + 1))]}), {}

    def walk(t):
        a = math.sin(t * 2 * math.pi)
        k = max(0.0, math.sin(t * 2 * math.pi + 0.6))
        k2 = max(0.0, math.sin(t * 2 * math.pi + math.pi + 0.6))
        rots = {"thigh.L": [(X, 24 * a)], "thigh.R": [(X, -24 * a)],
                "shin.L": [(X, 30 * k2)], "shin.R": [(X, 30 * k)],
                "upperarm.L": [(X, -18 * a), (Y, 5)], "upperarm.R": [(X, 18 * a), (Y, -5)],
                "forearm.L": [(X, -15)], "forearm.R": [(X, -15)],
                "hips": [(Z, 5 * a)], "chest": [(Z, -7 * a), (X, 3)]}
        return rots, {"hips": (0, 0, 0.018 * abs(math.cos(t * 2 * math.pi)))}

    def sit_talk(t):
        g = math.sin(t * 4 * math.pi)
        rots = merge(srots, {"upperarm.R": [(X, -38 - 10 * g), (Y, -10)], "forearm.R": [(X, -55 - 15 * g)],
                             "upperarm.L": [(X, -30), (Y, 6)], "forearm.L": [(X, -50)],
                             "chest": [(X, 6), (Z, 4 * math.sin(t * 2 * math.pi))],
                             "head": [(X, 4 * math.sin(t * 6 * math.pi)), (Z, -6)]})
        return rots, sloc

    def sit_listen(t):
        n = math.sin(t * 2 * math.pi)
        rots = merge(srots, {"upperarm.L": [(X, -28), (Y, 3)], "forearm.L": [(X, -45)],
                             "upperarm.R": [(X, -28), (Y, -3)], "forearm.R": [(X, -45)],
                             "chest": [(X, 8)], "head": [(X, 7 + 6 * max(0, n)), (Z, 8)]})
        return rots, sloc

    def write(t):
        w = math.sin(t * 6 * math.pi)
        rots = merge(srots, {"spine": [(X, 10)], "chest": [(X, 10)], "head": [(X, 18), (Z, 3 * math.sin(t * 2 * math.pi))],
                             "upperarm.R": [(X, -52), (Z, -10 + 4 * w)], "forearm.R": [(X, -62 + 4 * math.cos(t * 6 * math.pi))],
                             "hand.R": [(X, 10 * w)],
                             "upperarm.L": [(X, -45), (Y, 8)], "forearm.L": [(X, -70), (Z, 25)]})
        return rots, sloc

    def teach(t):
        p = math.sin(t * 2 * math.pi)
        rots = {"upperarm.R": [(X, -55 - 15 * p), (Y, -25)], "forearm.R": [(X, -25 - 20 * max(0, p))],
                "upperarm.L": [(X, -20), (Y, 6)], "forearm.L": [(X, -45)],
                "chest": [(Z, 10 * p)], "head": [(Z, 14 * p), (X, -3)],
                "hips": [(Z, 4 * p)]}
        return rots, {}

    return [("idle", 60, idle), ("walk", 30, walk), ("sit_talk", 90, sit_talk),
            ("sit_listen", 90, sit_listen), ("write", 60, write), ("teach", 120, teach)]


def bake_clips(arm, J):
    arm.animation_data_create()
    for cname, length, fn in clips(arm, J):
        act = bpy.data.actions.new(cname)
        act.use_fake_user = True
        arm.animation_data.action = act
        for f in range(0, length + 1, 3 if length >= 60 else 2):
            rots, locs = fn(f / length)
            pose(arm, f, rots, locs)
        track = arm.animation_data.nla_tracks.new()
        track.name = cname
        track.strips.new(cname, 0, act)
        track.mute = True
        arm.animation_data.action = None
    for pb in arm.pose.bones:  # back to rest pose
        pb.rotation_quaternion, pb.location = Quaternion(), Vector()


# ---------------------------------------------------------------- review renders
def turnaround(name, coll, height):
    sc = bpy.context.scene
    for engine in ("BLENDER_WORKBENCH",):
        sc.render.engine = engine
    sh = sc.display.shading
    sh.light, sh.color_type = "STUDIO", "MATERIAL"
    sh.show_shadows, sh.show_cavity = True, True
    sc.render.resolution_x = sc.render.resolution_y = 900
    sc.render.film_transparent = False
    sc.world = sc.world or bpy.data.worlds.new("bg")
    sc.world.color = (0.86, 0.8, 0.68)
    cam_data = bpy.data.cameras.new("cam")
    cam_data.type, cam_data.ortho_scale = "ORTHO", 2.0
    cam = bpy.data.objects.new("cam", cam_data)
    sc.collection.objects.link(cam)
    sc.camera = cam
    for view, (pos, rot) in {"front": ((0, -6, 0.85), (90, 0, 0)), "side": ((6, 0, 0.85), (90, 0, 90)),
                             "back": ((0, 6, 0.85), (90, 0, 180))}.items():
        cam.location, cam.rotation_euler = pos, [math.radians(a) for a in rot]
        sc.render.filepath = os.path.join(OUT, name, f"blockout_{view}.png")
        bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam)


def export(name, coll, arm):
    for ob in bpy.context.scene.objects:
        ob.select_set(ob.name in coll.all_objects)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name, f"{name}.glb"), export_format="GLB",
                              use_selection=True, export_animations=True, export_animation_mode="ACTIONS",
                              export_apply=True, export_yup=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    bpy.context.scene.render.fps = FPS


def main():
    only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else list(CHARS)
    os.makedirs(os.path.join(OUT, "base"), exist_ok=True)
    reset()
    build("base", dict(CHARS["rizal"], coat=(0.6, 0.6, 0.6), shirt=(0.8, 0.8, 0.8), trousers=(0.5, 0.5, 0.5),
                       hair="side_part", mustache=False, tie=False, coat_tails=False))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "base", "base_blockout.blend"))
    for name in only:
        reset()
        os.makedirs(os.path.join(OUT, name), exist_ok=True)
        spec = CHARS[name]
        arm, coll = build(name, spec)
        J = {k: v * spec["scale"] for k, v in spec["body"].items()}
        bake_clips(arm, J)
        turnaround(name, coll, J["head_top"])
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, name, f"{name}.blend"))
        export(name, coll, arm)
        print("built", name)


if __name__ == "__main__":
    main()
