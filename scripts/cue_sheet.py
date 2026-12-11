"""Cue sheet: the list of every sound effect and piece of music in the film, with its source and license.

Why: we use real recordings only, and every file needs its source and license logged.

Usage: python3 scripts/cue_sheet.py
Reads anim/src/film/sound.json and licenses.csv. Writes docs/pilot/cue_sheet.md, with the credit lines the end card needs.
Stops with an error if a recording has no row in licenses.csv, or if its source, author or license is empty or not allowed.
"""
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
ALLOWED = ("Public domain", "CC0", "CC BY ")  # "CC BY " with the space: CC BY-NC and CC BY-ND are not allowed.

sound = json.loads((ROOT / "anim/src/film/sound.json").read_text())
with open(ROOT / "licenses.csv", newline="") as f:
    rows = {r["file"]: r for r in csv.DictReader(f)}

used = {name: f"media/{sound['clips'][name]['file']}" for name in dict.fromkeys(c["clip"] for c in sound["cues"])}
bad = [f for f in sorted(set(used.values())) if f not in rows or not all(rows[f][k] for k in ("source_url", "author")) or not rows[f]["license"].startswith(ALLOWED)]
if bad:
    sys.exit("No usable license row for: " + ", ".join(bad))

out = ["# Cue sheet: sound effects and music", "", "Made by `scripts/cue_sheet.py` from `anim/src/film/sound.json` and `licenses.csv`. Do not edit by hand.", "",
       "All sounds are real recordings from Wikimedia Commons, and all music is played by people.", "", "## Credits needed in the end card", ""]
credit = sorted({f for f in used.values() if rows[f]["license"].startswith("CC BY ")})
out += [f"- {rows[f]['notes'].split('Commons title: ')[-1]}, by {rows[f]['author']}, {rows[f]['license']}, {rows[f]['source_url']}" for f in credit] or ["None."]
out += ["", "## Recordings", "", "| Clips | File | Author | License | Source |", "|---|---|---|---|---|"]
for f in sorted(set(used.values())):
    r = rows[f]
    out.append(f"| {', '.join(n for n, g in used.items() if g == f)} | `{f}` | {r['author']} | {r['license']} | {r['source_url']} |")
out += ["", "## Cues", "", "A start such as 62% is a share of the shot's length. \"To the end\" means the end of the shot.", "", "| Shot | Sound | Starts | Lasts | Level |", "|---|---|---|---|---|"]
for c in sound["cues"]:
    clip = sound["clips"][c["clip"]]
    start = " + ".join(x for x in (f"{c['at']:.0%}" if "at" in c else "", f"{c['plus']:g} s" if "plus" in c else "") if x) or "0 s"
    lasts = f"{c['long']:g} s" if "long" in c else f"to the end{' of ' + c['until'] if 'until' in c else ''}" if clip.get("bed") else f"{clip['to'] - clip['from']:.1f} s"
    out.append(f"| {c['shot']} | {c['clip']} | {start.replace('+ -', '- ')} | {lasts} | {c['db']} dB |")
(ROOT / "docs/pilot/cue_sheet.md").write_text("\n".join(out) + "\n")
print(len(sound["cues"]), "cues,", len(set(used.values())), "recordings,", len(credit), "need a credit")
