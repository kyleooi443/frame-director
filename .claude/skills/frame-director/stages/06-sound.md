# Stage 6: Sound

**Trigger:** stage 5 and track A are approved. Teammates may collect and log sounds and music earlier, as soon as stage 1 is approved. Only placement waits.

## Inputs

- The approved picture: 3D scenes and archival scenes with final timing.
- The script's sound cues.

## Script cues

| Where | Cue | Kind |
|-------|-----|------|
| Opening | Muffled ship horn, passport stamp | Sound effects |
| Act I | Dry, low acoustic guitar | Music |
| Act II | Muted cello, slow tempo | Music |
| Act III | Flatbed printing press | Sound effect |
| Act IV | Low, tense ambient drone | Music |
| Act IV | Single rifle volley, then silence | Sound effect |
| Act V | Calm piano | Music |

The script's piano fade-out belongs to the credits, which the team makes separately.

## Outputs

- `media/sfx/` and `media/music/`: the files. Each has a row in `licenses.csv`.
- `anim/src/film/sound.json`: the clips (which part of which recording) and the cues (shot, clip, start, length, level). Cut the clips with `scripts/cut_sounds.py`.
- `docs/pilot/cue_sheet.md`, made by `scripts/cue_sheet.py`.

## Rules

- Sound effects: real recordings only. Music: human-made only. No generated audio.
- CC0 or CC-BY only. CC-BY needs a credit in the team's end card.

## STOP conditions

Stop and ask the human when:

- A file has no source or license, or the license is NC or ND.
- A sound might be generated, or its origin is unclear.
- Music drowns the narration.

## Checklist

- [ ] Find each cue on Wikimedia Commons, the Freesound website or a CC0/CC-BY music source. Ask before downloading. Log it.
- [ ] Place the cues against the picture in `sound.json`. Run `scripts/cut_sounds.py`.
- [ ] Run `scripts/cue_sheet.py`. It must report no missing licenses.

## Human gate

Play the preview with sound. Show the cue sheet. Ask: "Approve stage 6?" On approval, add the sound files and cue sheet to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
