"""Cuts the clips named in anim/src/film/sound.json out of the recordings in media/sfx/ and media/music/ and makes them equally loud.
Writes media/sfx/clips/<name>.wav. The film then sets how loud each cue is, with `db` in sound.json.

Usage: python3 scripts/cut_sounds.py [clip name ...]     Without names it cuts every clip.
A bed (`"bed": true`) is a steady background sound or music: it gets the same average loudness as every other bed.
Any other clip is a single sound: it gets the same loudest moment as every other single sound, unless `loud` (in LUFS) says otherwise.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
SFX = ROOT / "media/sfx"
LOUD = -20  # LUFS


def loudness(path, chain, bed):
    """Average loudness of a bed, or the loudest 0.4 seconds of a single sound, in LUFS."""
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", f"{chain},apad=pad_dur={0 if bed else 0.6},ebur128", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]) if bed else max(float(m) for m in re.findall(r" M:\s*(-?[\d.]+)", log))


def main():
    clips = json.loads((ROOT / "anim/src/film/sound.json").read_text())["clips"]
    (SFX / "clips").mkdir(exist_ok=True)
    for name in sys.argv[1:] or clips:
        c = clips[name]
        source, length, bed = ROOT / "media" / c["file"], c["to"] - c["from"], c.get("bed", False)
        chain = f"atrim={c['from']}:{c['to']},asetpts=PTS-STARTPTS,{c['filter'] + ',' if 'filter' in c else ''}highpass=f=50"
        gain = c.get("loud", LOUD) - loudness(source, chain, bed)
        out = SFX / f"clips/{name}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", source, "-af", f"{chain},volume={gain:.1f}dB,alimiter=limit=0.9:level=0,afade=t=in:d=0.005,afade=t=out:st={length - 0.05:.3f}:d=0.05", "-ar", "48000", "-ac", "2", out], check=True)
        made = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]))
        print(f"{name:12} {made:5.1f} s, {gain:+5.1f} dB{'   <-- shorter than asked' if made < length - 0.1 else ''}{'   <-- very quiet recording, listen for hiss' if gain > 25 else ''}")


main()
