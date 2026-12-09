"""Cue sheet: the list of every sound in the edit, with its source and license.

Why: we use real recordings only, and every file needs its source and license logged.

Planned usage:
    python3 scripts/cue_sheet.py docs/pilot/cues.csv licenses.csv -o docs/pilot/cue_sheet.md

Planned behavior:
    - Read cues.csv (shot, time_in, time_out, file).
    - Find each file's row in licenses.csv (file, kind, source_url, author, license, ...).
    - Write a table: cue, shot, times, file, source, author, license.
    - Exit with an error if any cue file has no license row, or an empty source or license.

Status: stub. Standard library only (csv). It must run on Mac and Windows.
"""
import sys

if __name__ == "__main__":
    sys.exit("cue_sheet.py: not implemented yet (stub)")
