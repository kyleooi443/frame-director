# Stage 6: Sound

**Trigger:** stage 5 is approved.

## Inputs

- The approved picture: low-sample previews with final timing.
- The shot list's sound cues.

## Outputs

- `media/sfx/`: sound files. **Real recordings only.**
- `licenses.csv`: one row per sound file (source URL, author, license).
- `docs/pilot/cues.csv`: one row per cue: shot, time in, time out, file.
- The cue sheet from `scripts/cue_sheet.py`.

## Tools (not tested yet)

- Freesound through an MCP server. It needs a free account. Every sound has its own license.
- Clipwing's real-sfx scripts. Read them before running.
- Our own recordings.

## Rules

- No generated sound effects. Ever.
- Log every file before it goes into the edit.
- CC-BY needs a credit line. An NC license forbids commercial use.

## STOP conditions

Stop and ask the human when:

- A file has no source or license.
- A license is NC and the video might be monetized.
- A sound might be generated, or its origin is unclear.
- A tool asks for payment.

## Checklist

- [ ] List each cue from the shot list.
- [ ] Find a real recording for each cue. Log it in `licenses.csv`.
- [ ] Place the cues against the preview. Write `docs/pilot/cues.csv`.
- [ ] Run `scripts/cue_sheet.py`. It must report no missing licenses.

## Human gate

Play the preview with sound, or describe each cue if playback is not possible. Show the cue sheet. Ask: "Approve stage 6?" On approval, add the sound files and cue sheet to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
