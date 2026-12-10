"""Records the narration with Microsoft's Filipino-English voices. One file per shot: media/voice/<shot id>.wav.

Usage: uv run --with edge-tts python scripts/narrate.py [shot id ...]      Without ids it records every line.
The lines come from anim/src/film/shots.json and are sent to Microsoft's online voice service.
"""
import asyncio
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).parent.parent
OUT = ROOT / "media/voice"
# Voice, speed, pitch. Shots 1.6 and 4.8 are about executions, so they are read plainly.
VOICES = {"N1": ("en-PH-JamesNeural", "+14%", "+22Hz"), "N2": ("en-PH-RosaNeural", "+12%", "+18Hz")}
PLAIN = {"1.6", "4.8"}
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"


async def record(shot):
    voice, rate, pitch = VOICES[shot["voice"]]
    if shot["id"] in PLAIN:
        rate, pitch = "+0%", "+0Hz"
    raw, out = OUT / f"{shot['id']}.mp3", OUT / f"{shot['id']}.wav"
    await edge_tts.Communicate(shot["line"], voice, rate=rate, pitch=pitch).save(str(raw))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"{TRIM},acompressor=threshold=-20dB:ratio=3,loudnorm=I=-16:TP=-1.5", "-ar", "48000", out], check=True)
    raw.unlink()
    seconds = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]))
    assert seconds > 0.4, f"{shot['id']} is empty"
    return seconds


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    shots = [s for s in json.loads((ROOT / "anim/src/film/shots.json").read_text()) if s["line"] and (len(sys.argv) < 2 or s["id"] in sys.argv[1:])]
    total = 0
    for shot in shots:
        total += await record(shot)
    print(f"{len(shots)} lines, {total:.0f} seconds of speech")


asyncio.run(main())
