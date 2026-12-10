"""Render check: catch broken renders before they reach the edit.

Usage:
    # a finished video: size, frame rate, length, audio, and black stretches
    python3 scripts/render_check.py renders/final/the-accidental-radical.mp4 --width 1920 --height 1080 --fps 30
    # a folder of numbered frames: missing numbers and empty files
    python3 scripts/render_check.py renders/scenes/steamer/final --start 1 --end 240

Video checks need ffmpeg and ffprobe on the PATH. Black stretches are reported, not failed:
the script has one on purpose (December 30, 1896 • Bagumbayan). Runs on Mac, Windows and Linux.
"""
import argparse
import json
import os
import re
import subprocess
import sys


def check_video(a):
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", a.path],
                                     capture_output=True, text=True, check=True).stdout)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    num, den = map(int, v["r_frame_rate"].split("/"))
    fps, dur = num / den, float(info["format"]["duration"])
    problems = []
    if (v["width"], v["height"]) != (a.width, a.height):
        problems.append(f"size {v['width']}x{v['height']}, expected {a.width}x{a.height}")
    if abs(fps - a.fps) > 0.01:
        problems.append(f"{fps:.3f} fps, expected {a.fps}")
    if not any(s["codec_type"] == "audio" for s in info["streams"]):
        problems.append("no audio stream")
    log = subprocess.run(["ffmpeg", "-v", "info", "-i", a.path, "-vf", "blackdetect=d=0.5:pix_th=0.06", "-an", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    black = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", log)
    print(f"{a.path}: {v['width']}x{v['height']}, {fps:.2f} fps, {dur // 60:.0f}:{dur % 60:05.2f}, codec {v['codec_name']}")
    for s, e in black:
        print(f"  black {float(s) // 60:.0f}:{float(s) % 60:05.2f} to {float(e) // 60:.0f}:{float(e) % 60:05.2f}")
    return problems


def check_frames(a):
    files = {int(m.group(1)): f for f in os.listdir(a.path) if (m := re.search(r"(\d+)\.(png|jpe?g)$", f))}
    problems = [f"missing frame {n}" for n in range(a.start, a.end + 1) if n not in files]
    problems += [f"empty file {f}" for f in files.values() if os.path.getsize(os.path.join(a.path, f)) == 0]
    print(f"{a.path}: {len(files)} frames")
    return problems


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("path")
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--height", type=int, default=1080)
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=-1)
    a = ap.parse_args()
    problems = check_video(a) if os.path.isfile(a.path) else check_frames(a)
    for p in problems:
        print("PROBLEM:", p)
    sys.exit(1 if problems else 0)
