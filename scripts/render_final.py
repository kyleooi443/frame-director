"""Final render: the whole film in 4K, and the same picture without sound as one file per shot.

Usage: python3 scripts/render_final.py
       To draw a shot again (for example after changing the title), delete its file and the file after it in renders/final/scenes/,
       and run this again. (The file after it starts with the end of the changed shot, because shots melt into each other.)

1. Draws every shot once, in 4K and without sound: renders/final/scenes/01_O1.mp4, 02_O2.mp4, ...
   Shots that are already there are kept, so a stopped render goes on where it was.
2. Joins the shots without encoding them again, and adds the sound from the Soundtrack composition:
   renders/final/the-accidental-radical.mp4
3. Makes the 1080p copy: renders/final/the-accidental-radical-1080p.mp4
Stops with an error if a file has the wrong number of frames or the wrong size.
"""
import json
import math
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).parent.parent
ANIM = ROOT / "anim"
OUT = ROOT / "renders/final"
SCENES = OUT / "scenes"
FPS = 30


def run(*cmd):
    return subprocess.run([str(c) for c in cmd], cwd=ANIM, check=True, stdout=subprocess.PIPE, text=True).stdout


def lengths():
    """The length of each shot in frames: the same rule as SHOTS in anim/src/film/Film.tsx. The total is compared with the film below."""
    shots = json.loads((ANIM / "src/film/shots.json").read_text())
    voice = json.loads((ANIM / "src/film/voice.json").read_text())
    acts = [None, *(s["act"] for s in shots), None]
    out = {}
    for i, s in enumerate(shots, 1):
        line = 0.4 + voice[s["id"]] + (0.1 if s["line"].endswith(",") else 0.5) if s["line"] else 0
        closes, opens = acts[i + 1] != acts[i], i > 1 and acts[i - 1] != acts[i]
        out[s["id"]] = math.floor(FPS * (line + s["silence"] + 0.7 * closes + 0.4 * opens) + 0.5)
    return out


def check(path, frames, width=3840):
    got = run("ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=width,nb_read_packets", "-of", "csv=p=0", path).strip()
    if got != f"{width},{frames}":
        raise SystemExit(f"{path} is wrong: width and frames are {got}, expected {width},{frames}")


SCENES.mkdir(parents=True, exist_ok=True)
shots = lengths()
total = sum(shots.values())
with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp)
    run("npx", "remotion", "bundle", "src/index.ts", "--out-dir", tmp / "bundle", "--log=error")
    film = next(line.split() for line in run("npx", "remotion", "compositions", tmp / "bundle").splitlines() if line.startswith("Film "))
    if str(total) not in film:
        raise SystemExit(f"The shots add up to {total} frames, but the film is {film}")

    start, files = 0, []
    for n, (shot, frames) in enumerate(shots.items(), 1):
        files.append(SCENES / f"{n:02}_{shot}.mp4")
        if not files[-1].exists():
            # One browser tab is the fastest on our 8 GB Mac (measured 2026-12-10). A half-written file never gets the final name.
            run("npx", "remotion", "render", tmp / "bundle", "Film", tmp / "shot.mp4", "--muted", "--concurrency=1", f"--frames={start}-{start + frames - 1}", "--overwrite", "--log=error")
            check(tmp / "shot.mp4", frames)
            run("mv", tmp / "shot.mp4", files[-1])
        check(files[-1], frames)
        start += frames
        print(f"{n}/{len(shots)} {shot} {start / total:.0%}", flush=True)

    run("npx", "remotion", "render", tmp / "bundle", "Soundtrack", tmp / "sound.wav", "--log=error")
    (tmp / "list.txt").write_text("".join(f"file '{f}'\n" for f in files))
    master, small = OUT / "the-accidental-radical.mp4", OUT / "the-accidental-radical-1080p.mp4"
    run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", tmp / "list.txt", "-i", tmp / "sound.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", master)
    check(master, total)
    run("ffmpeg", "-v", "error", "-y", "-i", master, "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "copy", "-movflags", "+faststart", small)
    check(small, total, 1920)
print("Done:", master, small, sep="\n")
