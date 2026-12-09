# Stage 1: Brief and shot list

**Trigger:** the script is in `script/` and no stage is approved yet.

## Inputs

- `script/GEd 103 Semestral Project Script - Option B.pdf`: the team's final text.
- The decisions in `AGENTS.md` section 2, including the 3D scene table.
- The voice links for Narrator 1 and Narrator 2 (from the team).
- Optional: the team's notes on the reference video.

## Outputs

- `docs/pilot/factcheck.md`: every factual claim in the script, with a source link or a flag. The script itself is never edited.
- `docs/pilot/shotlist.md`: one row per shot:
  - shot id, act, narration lines it covers, duration
  - visual: archival image, map, text, 3D scene or Act V mock-up
  - for 3D scenes, the prompt: subject, action, environment, camera, lighting, style
  - images to collect (for track A), sound effects and music cue
- `docs/pilot/assets_needed.md`: the image list for teammates, per shot.
- `media/narration/`: the Narrator 1 and Narrator 2 audio, one file per script block, logged in `licenses.csv` as `ai-voice`.

## Steps

1. Fact check: list each claim, find a source, flag claims that are unsourced or contradicted. Known flag: the opening's visual shows a passport reading "Jose Mercado", but the narration says the passport was "under 'Rizal'".
2. Shot list: split each act into shots, using the script's timestamps as a first estimate.
3. Gate 1a: show the fact check and shot list.
4. Narration: once the voice links arrive, check each tool's terms (free, YouTube use allowed, no cloned real voice). Generate the audio. Re-time every shot to the audio.
5. Gate 1b: show the re-timed shot list and the narration files.

## STOP conditions

Stop and ask the human when:

- A fact is unsourced, or two sources disagree. Flag it; never fix the script yourself.
- A voice tool costs money, forbids YouTube use, or clones a real person's voice.
- The narration runs much longer than about 7:30.

## Human gate

Gate 1a: "Approve the shot list and fact check?" Gate 1b: "Approve the narration and timing? (This approves stage 1.)" On approval, add the outputs to `approvals.jsonl`, update `PROGRESS.md`, then commit and push. Stage 2 and track A can then start.
