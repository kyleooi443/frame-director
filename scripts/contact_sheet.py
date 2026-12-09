"""Contact sheet: every Nth frame of a rendered sequence, laid out in one grid image.

Why: AI agents review stills, not motion. One grid shows timing, pops and sliding feet at a glance.

Planned usage:
    python3 scripts/contact_sheet.py renders/shots/shot010/preview --every 4 --cols 6 \
        -o renders/shots/shot010/contact_sheet.png

Planned behavior:
    - Read the image files in the folder, sorted by frame number.
    - Take every Nth frame. Label each tile with its frame number.
    - Write one PNG grid.

Status: stub. It needs an image tool. ffmpeg is on the first Mac; Pillow is not installed.
Ask before installing anything. It must run on Mac and Windows.
"""
import sys

if __name__ == "__main__":
    sys.exit("contact_sheet.py: not implemented yet (stub)")
