"""Contact sheet: frames laid out in one labeled grid image.

Why: AI agents review stills, not motion. One grid shows timing, pops and layout at a glance.

Usage:
    # every Nth image in a folder of rendered frames
    python3 scripts/contact_sheet.py renders/scenes/steamer/preview --every 4 --cols 6 -o sheet.png
    # one frame per shot of a rendered video, at 55% of each shot (needs ffmpeg)
    python3 scripts/contact_sheet.py renders/preview/preview.mp4 --shots anim-pj/src/data/timing.json --cols 5 -o sheet.jpg

Needs Pillow (pip install pillow). Runs on Mac, Windows and Linux.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

try:
    from PIL import Image, ImageDraw
except ImportError:
    sys.exit("contact_sheet.py needs Pillow: pip install pillow")


def grid(items, cols, width, out):
    """items: list of (label, image path)."""
    ims = [Image.open(p).convert("RGB") for _, p in items]
    w = width
    h = round(ims[0].height * w / ims[0].width)
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * w, rows * (h + 24)), "white")
    d = ImageDraw.Draw(sheet)
    for i, ((label, _), im) in enumerate(zip(items, ims)):
        x, y = (i % cols) * w, (i // cols) * (h + 24)
        sheet.paste(im.resize((w, h)), (x, y))
        d.text((x + 4, y + h + 4), label, fill="black")
    sheet.save(out)
    print(f"{out}: {len(ims)} tiles")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src", help="folder of frames, or a video file with --shots")
    ap.add_argument("--every", type=int, default=1)
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--width", type=int, default=384, help="tile width in pixels")
    ap.add_argument("--shots", help="timing.json: one tile per shot")
    ap.add_argument("--at", type=float, default=0.55, help="where in each shot to grab the frame (0-1)")
    ap.add_argument("-o", "--out", required=True)
    a = ap.parse_args()
    if a.shots:
        shots = json.load(open(a.shots, encoding="utf-8"))
        tmp = tempfile.mkdtemp()
        items = []
        for s in shots:
            t = (s["start"] + s["frames"] * a.at) / 30
            p = os.path.join(tmp, s["id"] + ".png")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", a.src, "-frames:v", "1", p], check=True)
            items.append((f"{s['id']}  {t:.1f}s", p))
    else:
        files = sorted(f for f in os.listdir(a.src) if f.lower().endswith((".png", ".jpg", ".jpeg")))[:: a.every]
        items = [(f, os.path.join(a.src, f)) for f in files]
    if not items:
        sys.exit("no frames found")
    grid(items, a.cols, a.width, a.out)


if __name__ == "__main__":
    main()
