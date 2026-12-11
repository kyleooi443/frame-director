"""Build the four low-poly sets for the 3D scenes and export each as one .glb.

Run headless:
    blender -b --factory-startup --python anim-pj/scripts/blender/props.py

Writes media/props/<set>.blend and <set>.glb for: steamer, room, berlin, dapitan.
Empties named mark_* tell the three.js scene where characters stand or sit.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from characters import ball, box, frustum, mat, reset  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "media", "props")

WOOD = (0.42, 0.28, 0.17)
DARKWOOD = (0.25, 0.16, 0.1)
PLASTER = (0.86, 0.8, 0.68)
IRON = (0.1, 0.1, 0.11)


def mark(name, loc, rot_z=0.0):
    e = bpy.data.objects.new(name, None)
    e.location, e.rotation_euler = loc, (0, 0, math.radians(rot_z))
    bpy.context.scene.collection.objects.link(e)


def steamer(c):
    # dock along X, water beyond y > 0
    box("dock", (0, -2.2, -0.15), (34, 4.4, 0.3), (0.5, 0.38, 0.26), c)
    for i in range(-16, 17):
        box(f"plank_gap{i}", (i, -2.2, 0.002), (0.03, 4.4, 0.004), DARKWOOD, c)
    for x in range(-16, 17, 4):
        frustum(f"pile{x}", (x, -0.05, -2.5), (x, -0.05, 0.12), 0.16, 0.16, DARKWOOD, c)
        frustum(f"bollard{x}", (x + 2, -0.5, 0), (x + 2, -0.5, 0.35), 0.12, 0.09, IRON, c)
    for i, (x, y) in enumerate([(-6.5, -3.4), (-5.8, -3.6), (-6.2, -3.3), (4.5, -3.5), (5.2, -3.3)]):
        box(f"crate{i}", (x, y, 0.3 + (0.6 if i == 2 else 0)), (0.6, 0.6, 0.6), (0.55, 0.42, 0.27), c)
    for i, x in enumerate((3.2, 3.6)):
        frustum(f"barrel{i}", (x, -3.7, 0), (x, -3.7, 0.8), 0.28, 0.28, (0.38, 0.24, 0.14), c, seg=10)
    # hull: black with a red waterline, deck at z = 1.25
    box("hull", (0, 2.6, -0.1), (24, 4.0, 2.7), (0.08, 0.08, 0.09), c)
    box("waterline", (0, 2.6, -1.0), (24.1, 4.1, 0.25), (0.55, 0.12, 0.1), c)
    frustum("bow", (12, 2.6, -1.45), (12, 2.6, 1.25), 2.0, 2.0, (0.08, 0.08, 0.09), c, seg=3, sy=1.0)
    box("deck", (0, 2.6, 1.27), (24, 3.8, 0.06), (0.62, 0.5, 0.36), c)
    # deck rail with a gap where the gangplank lands (x = 0.5 to 1.5)
    box("rail_aft", (-5.25, 0.65, 1.75), (11.5, 0.06, 0.06), (0.85, 0.82, 0.74), c)
    box("rail_fore", (6.75, 0.65, 1.75), (10.5, 0.06, 0.06), (0.85, 0.82, 0.74), c)
    for x in [x / 2 for x in range(-22, 24)]:
        if not 0.4 < x < 1.6:
            box(f"post{x}", (x, 0.65, 1.5), (0.05, 0.05, 0.5), (0.85, 0.82, 0.74), c)
    for x in range(-10, 11, 2):
        frustum(f"porthole{x}", (x + 0.5, 0.58, 0.55), (x + 0.5, 0.56, 0.55), 0.14, 0.14, (0.75, 0.62, 0.3), c, seg=8)
    box("cabin", (-2, 2.6, 2.0), (8, 2.6, 1.4), (0.88, 0.85, 0.76), c)
    for x in range(-5, 2):
        box(f"window{x}", (x + 0.5, 1.29, 2.1), (0.45, 0.04, 0.5), (0.2, 0.25, 0.3), c)
    frustum("funnel", (-1, 2.6, 2.6), (-1, 2.6, 6.2), 0.75, 0.7, (0.08, 0.08, 0.09), c, seg=12)
    frustum("funnel_band", (-1, 2.6, 5.0), (-1, 2.6, 5.6), 0.77, 0.77, (0.7, 0.14, 0.1), c, seg=12)
    for i, x in enumerate((-8, 6)):
        frustum(f"mast{i}", (x, 2.6, 1.3), (x, 2.6, 11), 0.12, 0.08, DARKWOOD, c)
        frustum(f"yard{i}", (x, 0.9, 8.5), (x, 4.3, 8.5), 0.06, 0.06, DARKWOOD, c)
    # gangplank from the dock up to the deck rail gap at x = 1
    p0, p1 = Vector((1.0, -1.7, 0.02)), Vector((1.0, 0.75, 1.3))
    mid, d = (p0 + p1) / 2, p1 - p0
    box("gangplank", mid, (0.9, d.length, 0.06), (0.55, 0.42, 0.28), c, (math.atan2(d.z, d.y), 0, 0))
    for side in (-0.42, 0.42):
        box(f"plankrail{side}", mid + Vector((side, 0, 0.5)), (0.04, d.length, 0.04), (0.85, 0.82, 0.74), c, (math.atan2(d.z, d.y), 0, 0))
    # Manila skyline in the far distance: church towers and roofs as flat blocks
    sky = (0.55, 0.6, 0.68)
    for i, (x, w, h) in enumerate([(-40, 10, 3), (-28, 6, 5), (-18, 12, 3.5), (-4, 8, 4), (10, 14, 3), (26, 9, 4.5), (38, 10, 3)]):
        box(f"town{i}", (x, 60, h / 2), (w, 3, h), sky, c)
    for i, x in enumerate((-30, -26)):
        box(f"tower{i}", (x, 59.5, 5), (2, 2, 10), sky, c)
        frustum(f"spire{i}", (x, 59.5, 10), (x, 59.5, 12.5), 1.3, 0.05, sky, c, seg=4)
    ball("dome", (-4, 60, 5.5), (2.8, 2.8, 2.5), sky, c, 12, 6)
    mark("mark_start", (-5.2, -1.6, 0), 270)
    mark("mark_turn", (1.0, -1.6, 0), 270)
    mark("mark_board", (1.0, 0.75, 1.3), 180)


def room(c):
    box("floor", (0, 0, -0.05), (9, 7, 0.1), (0.4, 0.26, 0.15), c)
    for i in range(-4, 5):
        box(f"board{i}", (i, 0, 0.001), (0.02, 7, 0.003), DARKWOOD, c)
    box("wall_back", (0, 3.5, 1.7), (9, 0.2, 3.4), PLASTER, c)
    box("wall_left", (-4.5, 0, 1.7), (0.2, 7, 3.4), (0.8, 0.74, 0.62), c)
    for x in (-4.3, -1.5, 1.5, 4.3):
        box(f"post{x}", (x, 3.35, 1.7), (0.25, 0.25, 3.4), DARKWOOD, c)
    box("beam", (0, 3.35, 3.2), (9, 0.3, 0.25), DARKWOOD, c)
    # sliding capiz-shell window: wooden grid over pale panes
    box("window_light", (0, 3.38, 1.75), (2.6, 0.05, 1.5), (0.98, 0.94, 0.8), c)
    for i in range(9):
        box(f"capiz_v{i}", (-1.3 + i * 0.325, 3.35, 1.75), (0.04, 0.06, 1.55), DARKWOOD, c)
    for j in range(6):
        box(f"capiz_h{j}", (0, 3.35, 1.0 + j * 0.3), (2.65, 0.06, 0.04), DARKWOOD, c)
    # the family library: shelves of coloured book spines on the left wall
    box("shelf", (-4.2, 0.6, 1.3), (0.45, 2.4, 2.6), DARKWOOD, c)
    colors = [(0.5, 0.15, 0.12), (0.18, 0.28, 0.2), (0.6, 0.5, 0.3), (0.2, 0.2, 0.35), (0.45, 0.3, 0.2)]
    for r in range(4):
        z = 0.35 + r * 0.6
        box(f"board_s{r}", (-4.0, 0.6, z - 0.03), (0.42, 2.3, 0.04), WOOD, c)
        y = -0.5
        for k in range(16):
            w = 0.08 + 0.05 * ((k * 7 + r * 3) % 3) / 2
            box(f"book{r}_{k}", (-3.98, y + w / 2, z + 0.2), (0.3, w * 0.9, 0.38 + 0.06 * ((k + r) % 3)), colors[(k + r) % 5], c)
            y += w
    # bench for Pepe, chair for Paciano
    box("bench_seat", (0.6, 0.6, 0.45), (1.8, 0.45, 0.06), WOOD, c)
    for x in (-0.2, 1.4):
        box(f"bench_leg{x}", (x, 0.6, 0.22), (0.07, 0.4, 0.45), DARKWOOD, c)
    box("bench_back", (0.6, 0.85, 0.8), (1.8, 0.05, 0.6), WOOD, c)
    box("chair_seat", (-0.9, -0.5, 0.47), (0.5, 0.5, 0.06), WOOD, c)
    for dx in (-0.22, 0.22):
        for dy in (-0.22, 0.22):
            box(f"chair_leg{dx}{dy}", (-0.9 + dx, -0.5 + dy, 0.23), (0.05, 0.05, 0.46), DARKWOOD, c)
    box("chair_back", (-1.15, -0.5, 0.85), (0.05, 0.5, 0.75), WOOD, c)
    box("table", (2.6, 1.8, 0.75), (1.4, 0.8, 0.06), WOOD, c)
    for dx in (-0.6, 0.6):
        for dy in (-0.32, 0.32):
            box(f"table_leg{dx}{dy}", (2.6 + dx, 1.8 + dy, 0.37), (0.06, 0.06, 0.74), DARKWOOD, c)
    frustum("lamp_base", (2.4, 1.8, 0.78), (2.4, 1.8, 0.95), 0.1, 0.06, (0.7, 0.55, 0.25), c, seg=8)
    frustum("lamp_glass", (2.4, 1.8, 0.95), (2.4, 1.8, 1.2), 0.07, 0.05, (1.0, 0.9, 0.6), c, seg=8)
    mark("mark_pepe", (0.75, 0.58, 0), 0)
    mark("mark_paciano", (-0.86, -0.5, 0), 90)


def berlin(c):
    box("floor", (0, 0, -0.05), (6, 6, 0.1), (0.3, 0.22, 0.16), c)
    box("wall_back", (0, 2.2, 1.6), (6, 0.15, 3.2), (0.32, 0.34, 0.4), c)
    box("wall_left", (-2.6, 0, 1.6), (0.15, 6, 3.2), (0.28, 0.3, 0.36), c)
    box("wainscot", (0, 2.1, 0.45), (6, 0.06, 0.9), (0.25, 0.18, 0.13), c)
    # small window: night sky, frost on the sill
    box("window_night", (0.9, 2.12, 1.9), (1.0, 0.04, 1.2), (0.05, 0.08, 0.18), c)
    box("window_frame_v", (0.9, 2.08, 1.9), (0.06, 0.06, 1.24), (0.2, 0.15, 0.11), c)
    box("window_frame_h", (0.9, 2.08, 1.9), (1.04, 0.06, 0.06), (0.2, 0.15, 0.11), c)
    box("sill_snow", (0.9, 2.0, 1.28), (1.15, 0.2, 0.06), (0.9, 0.92, 0.95), c)
    for i, (x, z) in enumerate([(0.6, 2.2), (1.15, 1.7), (0.75, 1.55), (1.25, 2.3), (0.5, 1.8)]):
        ball(f"star{i}", (x, 2.09, z), 0.015, (0.9, 0.9, 0.8), c, 4, 3)
    # desk, chair, candle, manuscript, ink, a plate with a crust of bread
    box("desk_top", (0, 0.9, 0.76), (1.5, 0.75, 0.05), (0.38, 0.25, 0.15), c)
    for dx in (-0.68, 0.68):
        for dy in (-0.32, 0.32):
            box(f"desk_leg{dx}{dy}", (dx, 0.9 + dy, 0.37), (0.06, 0.06, 0.74), (0.25, 0.16, 0.1), c)
    box("chair_seat", (0.05, 0.12, 0.46), (0.48, 0.46, 0.05), (0.3, 0.2, 0.12), c)
    for dx in (-0.2, 0.2):
        for dy in (-0.2, 0.2):
            box(f"chair_leg{dx}{dy}", (0.05 + dx, 0.12 + dy, 0.22), (0.04, 0.04, 0.44), (0.25, 0.16, 0.1), c)
    box("chair_back", (0.05, -0.12, 0.85), (0.46, 0.04, 0.72), (0.3, 0.2, 0.12), c)
    frustum("candle_dish", (-0.45, 0.95, 0.785), (-0.45, 0.95, 0.8), 0.09, 0.09, (0.6, 0.5, 0.3), c, seg=10)
    frustum("candle", (-0.45, 0.95, 0.8), (-0.45, 0.95, 0.98), 0.025, 0.025, (0.95, 0.92, 0.82), c, seg=8)
    flame = frustum("candle_flame", (-0.45, 0.95, 0.985), (-0.45, 0.95, 1.06), 0.017, 0.001, (1.0, 0.75, 0.3), c, seg=6)
    flame.data.materials[0] = mat((1.0, 0.75, 0.3), "flame", emit=1.0)
    for i in range(6):
        box(f"sheet{i}", (0.12 + 0.01 * i, 0.95 + 0.005 * i, 0.79 + 0.004 * i), (0.3, 0.4, 0.003), (0.93, 0.9, 0.8), c, (0, 0, 0.05 * (i % 3 - 1)))
    box("sheet_writing", (-0.05, 0.75, 0.79), (0.3, 0.4, 0.003), (0.95, 0.93, 0.85), c, (0, 0, -0.12))
    frustum("inkwell", (0.45, 1.1, 0.785), (0.45, 1.1, 0.85), 0.04, 0.03, (0.05, 0.05, 0.08), c, seg=8)
    frustum("plate", (0.5, 0.7, 0.785), (0.5, 0.7, 0.8), 0.1, 0.12, (0.85, 0.83, 0.78), c, seg=12)
    box("bread", (0.5, 0.7, 0.82), (0.08, 0.05, 0.035), (0.65, 0.45, 0.22), c)
    for i in range(4):
        box(f"book{i}", (-0.55, 1.15, 0.8 + 0.045 * i), (0.28, 0.2, 0.04), [(0.4, 0.12, 0.1), (0.15, 0.22, 0.18), (0.3, 0.25, 0.2), (0.2, 0.2, 0.3)][i], c)
    box("coat_hook", (-2.5, 1.2, 1.9), (0.05, 0.05, 0.05), IRON, c)
    box("coat_hanging", (-2.48, 1.2, 1.45), (0.08, 0.45, 0.9), (0.1, 0.1, 0.13), c)
    mark("mark_rizal", (0.05, 0.14, 0), 180)


def dapitan(c):
    box("ground", (0, 0, -0.05), (60, 60, 0.1), (0.6, 0.62, 0.36), c)
    box("sand", (0, 12, -0.04), (60, 6, 0.1), (0.85, 0.78, 0.58), c)
    box("sea", (0, 40, -0.1), (200, 50, 0.1), (0.25, 0.5, 0.62), c)
    for i, (x, y, r, h) in enumerate([(-30, 70, 14, 8), (-8, 75, 18, 11), (20, 72, 15, 7), (40, 78, 20, 10)]):
        frustum(f"hill{i}", (x, y, -0.2), (x, y, h), r, r * 0.25, (0.35, 0.5, 0.38), c, seg=7)
    # nipa hut on stilts
    for dx in (-1.6, 1.6):
        for dy in (-1.2, 1.2):
            frustum(f"stilt{dx}{dy}", (dx - 3, 3 + dy, 0), (dx - 3, 3 + dy, 1.2), 0.08, 0.08, (0.55, 0.45, 0.25), c, seg=6)
    box("hut_floor", (-3, 3, 1.25), (3.6, 2.8, 0.12), (0.6, 0.48, 0.28), c)
    box("hut_walls", (-3, 3, 2.0), (3.4, 2.6, 1.4), (0.78, 0.66, 0.42), c)
    box("hut_door", (-2.4, 1.69, 1.9), (0.7, 0.04, 1.1), (0.35, 0.26, 0.15), c)
    roof = frustum("hut_roof", (0, 0, 0), (0, 0, 1.9), 3.0, 0.05, (0.5, 0.38, 0.2), c, seg=4)
    roof.location, roof.rotation_euler = (-3, 3, 2.7), (0, 0, math.pi / 4)
    # blackboard on an easel, benches, palms
    box("board", (1.6, 2.2, 1.45), (1.6, 0.06, 1.0), (0.12, 0.22, 0.17), c, (0.12, 0, 0))
    box("board_frame", (1.6, 2.23, 1.45), (1.7, 0.04, 1.1), (0.45, 0.32, 0.18), c, (0.12, 0, 0))
    for dx in (-0.6, 0.6):
        box(f"easel{dx}", (1.6 + dx, 2.3, 0.95), (0.05, 0.05, 1.9), (0.45, 0.32, 0.18), c, (0.12, 0, 0))
    for r, y in enumerate((-0.6, -1.6)):
        box(f"bench{r}", (1.2, y, 0.42), (3.0, 0.35, 0.06), (0.5, 0.36, 0.2), c)
        for dx in (-1.3, 1.3):
            box(f"bench_leg{r}{dx}", (1.2 + dx, y, 0.2), (0.06, 0.3, 0.4), (0.4, 0.28, 0.15), c)
    for i, (x, y, lean) in enumerate([(5.5, 4, 0.15), (7.5, 8, -0.1), (-7, 6, 0.12), (-9, 9, -0.15), (10, 3, 0.08)]):
        top = Vector((x + lean * 6, y, 6.5))
        frustum(f"palm_trunk{i}", (x, y, 0), top, 0.18, 0.12, (0.5, 0.4, 0.28), c, seg=6)
        for k in range(7):
            a = k * 2 * math.pi / 7
            tip = top + Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, -0.9))
            mid = (top + tip) / 2 + Vector((0, 0, 0.35))
            d = tip - top
            box(f"frond{i}_{k}", mid, (0.5, d.length, 0.04), (0.25, 0.45, 0.22), c,
                (math.atan2(-0.9, 2.2) * 0.6, 0, math.atan2(d.y, d.x) - math.pi / 2))
    mark("mark_teacher", (0.2, 1.5, 0), 200)
    for i in range(6):
        row, col = divmod(i, 3)
        mark(f"mark_boy{i}", (0.3 + col * 0.9, -0.6 - row * 1.0 + 0.0, 0), 180 + (col - 1) * 8)


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, fn in (("steamer", steamer), ("room", room), ("berlin", berlin), ("dapitan", dapitan)):
        reset()
        c = bpy.context.scene.collection
        fn(c)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"{name}.blend"))
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, f"{name}.glb"), export_format="GLB",
                                  export_apply=True, export_yup=True, export_extras=False)
        print("built", name, len(bpy.data.objects), "objects")


if __name__ == "__main__":
    main()
