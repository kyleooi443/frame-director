"""Scratch narration: speak every shot in anim-pj/src/data/shots.json with espeak-ng and write the timing.

Usage:
    python3 anim-pj/scripts/narration.py [--speed 160]

Writes media/narration/<shot>.wav (one file per shot) and anim-pj/src/data/timing.json, which the
Remotion edit reads: shot start, length and caption times, in frames at 30 fps.

shortcut: espeak-ng is a robotic placeholder voice for timing only. When the team's two voice
tracks arrive, replace the wav files and re-run the timing from their real lengths.
"""
import argparse
import json
import os
import re
import subprocess
import wave

FPS = 30
SHOTS = "anim-pj/src/data/shots.json"
TIMING = "anim-pj/src/data/timing.json"
OUT = "media/narration"
VOICES = {1: "en-us+m3", 2: "en-gb-x-rp+f3"}  # Narrator 1, Narrator 2
LEAD, GAP, TAIL = 0.35, 0.30, 0.45  # seconds of silence before, between and after segments

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen " \
       "sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def two(n):
    return ONES[n] if n < 20 else TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])


def year(m):
    hi, lo = int(m.group(1)), int(m.group(2))
    return f"{two(hi)} {'hundred' if lo == 0 else ('oh ' + ONES[lo] if lo < 10 else two(lo))}"


# Spoken forms for espeak only. Captions keep the script's exact text.
SAY = [(r"\b(1[0-9])(\d\d)\b(?!,\d)", year), ("—", ", "), ("PISA", "Peeza"), ("Tángere", "Tanhereh"),
       ("Gomburza", "Gom-boor-sa"), ("Malacañang", "Malakanyang")]


def spoken(text):
    for pat, rep in SAY:
        text = re.sub(pat, rep, text)
    return text


def speak(text, voice, speed, path):
    subprocess.run(["espeak-ng", "-v", voice, "-s", str(speed), "-w", path, spoken(text)], check=True)
    with wave.open(path) as w:
        return w.getparams(), w.readframes(w.getnframes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--speed", type=int, default=160)
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    shots, timing, start = json.load(open(SHOTS, encoding="utf-8")), [], 0
    for s in shots:
        segs, pcm, params = [], b"", None
        if s["segments"]:
            t = LEAD
            for i, text in enumerate(s["segments"]):
                params, data = speak(text, VOICES[s["narrator"]], a.speed, f"{OUT}/_seg.wav")
                bps = params.sampwidth * params.nchannels * params.framerate
                gap = round((LEAD if i == 0 else GAP) * params.framerate) * params.sampwidth * params.nchannels
                pcm += b"\0" * gap + data
                if i:
                    t += GAP
                segs.append({"text": text, "from": round(t * FPS), "to": round((t + len(data) / bps) * FPS)})
                t += len(data) / bps
            pcm += b"\0" * (round(TAIL * params.framerate) * params.sampwidth * params.nchannels)
            with wave.open(f"{OUT}/{s['id']}.wav", "wb") as w:
                w.setparams(params)
                w.writeframes(pcm)
            seconds = len(pcm) / bps + s.get("pad", 0)
        else:
            seconds = s["hold"]
        frames = round(seconds * FPS)
        timing.append({"id": s["id"], "act": s["act"], "narrator": s.get("narrator"), "start": start,
                       "frames": frames, "audio": f"narration/{s['id']}.wav" if segs else None, "segs": segs})
        start += frames
    os.remove(f"{OUT}/_seg.wav")
    json.dump(timing, open(TIMING, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(timing)} shots, {start} frames = {start // FPS // 60}:{start // FPS % 60:02d}")


if __name__ == "__main__":
    assert year(re.match(r"(\d\d)(\d\d)", "1882")) == "eighteen eighty-two"
    assert year(re.match(r"(\d\d)(\d\d)", "1890")) == "eighteen ninety"
    assert spoken("2,000 copies in 1891") == "2,000 copies in eighteen ninety-one"
    main()
