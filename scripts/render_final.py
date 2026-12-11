"""Final render: the whole film in 4K, or the clean clips: the picture alone, one file per shot.

Usage: python3 scripts/render_final.py          makes the film
       python3 scripts/render_final.py clips    makes the clean clips

The film:
1. Draws every shot once, in 4K and without sound, in renders/film_parts/: 01_O1.mp4, 02_O2.mp4, ...
2. Joins the shots without encoding them again, and adds the sound from the Soundtrack composition:
   renders/final/the-accidental-radical.mp4
3. Makes the 1080p copy: renders/final/the-accidental-radical-1080p.mp4

The clean clips have no captions, names, labels or sound, and they do not melt into each other (the Clips composition):
   renders/final/scenes/ and renders/final/the-accidental-radical-scenes-silent.zip

Shots that are already there are kept, so a stopped render goes on where it was. To draw a shot again, delete its file and run this again.
For the film, also delete the file after it: it starts with the end of the changed shot, because shots melt into each other.
Stops with an error if a file has the wrong number of frames or the wrong size.
"""
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).parent.parent
ANIM = ROOT / "anim"
OUT = ROOT / "renders/final"
CLIPS = sys.argv[1:] == ["clips"]
SCENES = OUT / "scenes" if CLIPS else ROOT / "renders/film_parts"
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


if sys.argv[1:] and not CLIPS:
    sys.exit(__doc__)
OUT.mkdir(parents=True, exist_ok=True)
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
            run("npx", "remotion", "render", tmp / "bundle", "Clips" if CLIPS else "Film", tmp / "shot.mp4", "--muted", "--concurrency=1", f"--frames={start}-{start + frames - 1}", "--overwrite", "--log=error")
            check(tmp / "shot.mp4", frames)
            run("mv", tmp / "shot.mp4", files[-1])
        check(files[-1], frames)
        start += frames
        print(f"{n}/{len(shots)} {shot} {start / total:.0%}", flush=True)

    if CLIPS:
        pack = OUT / "the-accidental-radical-scenes-silent.zip"
        pack.unlink(missing_ok=True)
        subprocess.run(["zip", "-0", "-q", "-r", pack.name, *(f"scenes/{f.name}" for f in files)], cwd=OUT, check=True)
        print("Done:", pack)
        sys.exit()

    run("npx", "remotion", "render", tmp / "bundle", "Soundtrack", tmp / "sound.wav", "--log=error")
    (tmp / "list.txt").write_text("".join(f"file '{f}'\n" for f in files))
    master, small = OUT / "the-accidental-radical.mp4", OUT / "the-accidental-radical-1080p.mp4"
    run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", tmp / "list.txt", "-i", tmp / "sound.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", master)
    check(master, total)
    run("ffmpeg", "-v", "error", "-y", "-i", master, "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "copy", "-movflags", "+faststart", small)
    check(small, total, 1920)
print("Done:", master, small, sep="\n")
