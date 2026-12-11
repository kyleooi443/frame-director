# Stage 7: Edit, render, export (Remotion)

**Trigger:** stage 6 is approved.

## Inputs

- The approved 3D scenes (stage 5) and archival scenes (track A).
- The approved narration (stage 1), sound and music (stage 6).

## Outputs

- `anim/src/film/Film.tsx`: the full timeline: title card, Acts I-V, narration, sound effects, music and captions. It ends at the end of Act V (about 7:30). The team's end card is added separately.
- `renders/final/the-accidental-radical.mp4`: the 4K master, 3840x2160, 30 fps. `renders/final/the-accidental-radical-1080p.mp4`: a smaller copy made from it with ffmpeg. `renders/final/scenes/`: one clean 4K file per shot, without sound, captions, names or labels. `scripts/render_final.py` makes all of them.
- The `scripts/render_check.py` report.

## Order of work

1. Assemble the timeline in story order.
2. Captions: the narration text, burned in, timed to the audio.
3. Test stills of key frames, then a low-quality preview of the whole video, then the full render. Never skip ahead.
4. Run `scripts/render_check.py`.
5. The human director watches the whole video once from start to end.

## STOP conditions

Stop and ask the human when:

- `render_check.py` reports missing, black or wrong-size frames.
- Two renders of the same frame look different.
- An asset or sound has no row in `licenses.csv`.
- The AI disclosure decision is still open. It must be decided at this gate.

## Human gate

Show the final video and the render check report. Get the AI disclosure decision. Ask: "Approve stage 7?" On approval, add the final MP4 to `approvals.jsonl`, update `PROGRESS.md`, then commit and push. Delivery (Google Drive or unlisted YouTube, per the script) is the human's step.
