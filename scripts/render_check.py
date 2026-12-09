"""Render check: catch broken renders before they reach the edit.

Planned usage:
    python3 scripts/render_check.py renders/shots/shot010/final --start 1 --end 240 \
        --width 1920 --height 1080

Planned checks:
    - No missing frame numbers between start and end.
    - No empty (0-byte) files.
    - Every frame has the expected width and height.
    - No all-black or all-white frames.

Status: stub. Frame-number and file-size checks need only the standard library.
The size and black-frame checks need an image tool (ffmpeg or Pillow). Ask before installing.
It must run on Mac and Windows.
"""
import sys

if __name__ == "__main__":
    sys.exit("render_check.py: not implemented yet (stub)")
