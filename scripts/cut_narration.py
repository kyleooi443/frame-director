"""Cuts one long recording per narrator into one file per shot: media/voice/<shot id>.wav.
Also writes the length of every line to anim/src/film/voice.json, which sets the length of each shot.

Usage: python3 scripts/cut_narration.py N1 [N2]     Reads media/voice/elevenlabs/N1.mp3 and N2.mp3.
The recording must hold that narrator's lines from shots.json in order. Each cut falls in a pause. The pauses are
chosen so that every piece has about the length its text needs, and long pauses are preferred.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
VOICE = ROOT / "media/voice"
PITCH, SPEED = 1.06, 1.08
PLAIN = {"1.6", "4.8", "4.10"}  # Lines about executions keep the natural voice.


def pauses(path):
    """(middle, length) of every pause, in seconds."""
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=noise=-32dB:d=0.22", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [(float(end) - float(length) / 2, float(length)) for end, length in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log)]


def choose(gaps, lines, total):
    """The gap after each line except the last."""
    rate = total / sum(len(line) + 12 for line in lines)
    want = [(len(line) + 12) * rate for line in lines]
    best = {-1: (0.0, [])}
    for n in range(len(lines) - 1):
        step = {}
        for i, (at, length) in enumerate(gaps):
            for j, (cost, path) in best.items():
                if j < i:
                    piece = at - (gaps[j][0] if j >= 0 else 0)
                    c = cost + ((piece - want[n]) / want[n] ** 0.5) ** 2 - 3 * min(length, 1.5)
                    if i not in step or c < step[i][0]:
                        step[i] = (c, path + [i])
        best = step
    cost, path = min((c + ((total - gaps[i][0] - want[-1]) / want[-1] ** 0.5) ** 2, p) for i, (c, p) in best.items())
    return [gaps[i] for i in path], want


def main():
    shots = [s for s in json.loads((ROOT / "anim/src/film/shots.json").read_text()) if s["line"]]
    for voice in sys.argv[1:]:
        source, mine = VOICE / f"elevenlabs/{voice}.mp3", [s for s in shots if s["voice"] == voice]
        total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", source]))
        gaps = pauses(source)
        cuts, want = choose(gaps, [s["line"] for s in mine], total)
        edges = [0.0] + [c[0] for c in cuts] + [total]
        print(voice, f"{total:.0f} s, {len(gaps)} pauses, {len(mine)} lines, shortest pause used {min(c[1] for c in cuts):.2f} s")
        for shot, a, b, w in zip(mine, edges, edges[1:], want):
            pitch, speed = (1, 1) if shot["id"] in PLAIN else (PITCH, SPEED)
            trim = "silenceremove=start_periods=1:start_threshold=-40dB"
            chain = f"{trim},areverse,{trim},areverse,aresample=48000,asetrate={int(48000 * pitch)},aresample=48000,atempo={speed / pitch:.4f},loudnorm=I=-16:TP=-1.5"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", source, "-af", chain, "-ar", "48000", "-ac", "1", VOICE / f"{shot['id']}.wav"], check=True)
            print(f"  {shot['id']:5} {b - a:5.1f} s, expected {w:5.1f}{'   <-- check' if abs(b - a - w) > 0.35 * w + 0.8 else ''}")

    files = [(s["id"], VOICE / f"{s['id']}.wav") for s in shots]
    lengths = {i: round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f])), 3) for i, f in files if f.exists()}
    (ROOT / "anim/src/film/voice.json").write_text(json.dumps(lengths, indent=1) + "\n")


main()
