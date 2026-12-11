"""Caption files for video editing software, from the narration timing.

Usage:
    python3 anim-pj/scripts/captions.py                       # writes renders/final/the-accidental-radical.srt and .vtt
    python3 anim-pj/scripts/captions.py --out renders/final/name

Reads anim-pj/src/data/timing.json (made by anim-pj/scripts/narration.py). Each narration segment becomes one or
more cues: at most 2 lines of 42 characters, so long sentences are split at commas or spaces and
their time is shared by character count. Re-run it whenever the narration is re-timed.
Premiere Pro, DaVinci Resolve, CapCut and Final Cut (via SRT) all import these files.
"""
import argparse
import json
import os
import textwrap

FPS = 30
LINE, LINES = 42, 2
HOLD = 6  # frames a cue stays up after its segment's audio ends, unless the next cue starts first


def fits(t):
    return len(textwrap.wrap(t, LINE)) <= LINES


def chunks(text):
    """Split text into pieces that wrap to at most LINES lines of LINE characters, at commas when possible."""
    out, words = [], text.split()
    while not fits(" ".join(words)):
        n = max(k for k in range(1, len(words)) if fits(" ".join(words[:k])))
        commas = [k for k in range(n // 2, n + 1) if words[k - 1][-1] in ",;:"]
        k = commas[-1] if commas else n
        out.append(" ".join(words[:k]))
        words = words[k:]
    return out + [" ".join(words)]


def cues(timing):
    out = []
    for shot in timing:
        for seg in shot["segs"]:
            a, b = shot["start"] + seg["from"], shot["start"] + seg["to"]
            parts = chunks(seg["text"])
            total = sum(len(p) for p in parts)
            t = a
            for p in parts:
                end = t + (b - a) * len(p) / total
                out.append([round(t), round(end), "\n".join(textwrap.wrap(p, LINE))])
                t = end
    for i, c in enumerate(out):
        nxt = out[i + 1][0] if i + 1 < len(out) else c[1] + HOLD
        c[1] = min(c[1] + HOLD, nxt)
    return out


def stamp(frame, sep):
    ms = round(frame * 1000 / FPS)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}{sep}{ms % 1000:03d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing", default="anim-pj/src/data/timing.json")
    ap.add_argument("--out", default="renders/final/the-accidental-radical")
    a = ap.parse_args()
    cs = cues(json.load(open(a.timing, encoding="utf-8")))
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out + ".srt", "w", encoding="utf-8") as f:
        for i, (s, e, t) in enumerate(cs, 1):
            f.write(f"{i}\n{stamp(s, ',')} --> {stamp(e, ',')}\n{t}\n\n")
    with open(a.out + ".vtt", "w", encoding="utf-8") as f:
        f.write("WEBVTT\n\n")
        for s, e, t in cs:
            f.write(f"{stamp(s, '.')} --> {stamp(e, '.')}\n{t}\n\n")
    print(f"{a.out}.srt and .vtt: {len(cs)} cues")


def _check():
    long = "On his way to Cuba to serve as a military doctor, he was arrested, brought back to Fort Santiago, subjected to a military court"
    for p in chunks(long):
        assert fits(p), p
    assert " ".join(chunks(long)) == long
    assert stamp(30 * 61 + 15, ",") == "00:01:01,500"
    c = cues([{"start": 0, "segs": [{"text": "A.", "from": 0, "to": 30}, {"text": "B.", "from": 33, "to": 60}]}])
    assert c[0][1] == 33 and c[1][1] == 66  # held until the next cue, then HOLD after the last


if __name__ == "__main__":
    _check()
    main()
