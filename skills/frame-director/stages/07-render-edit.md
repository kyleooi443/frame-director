# Stage 7: Render, edit, export

**Trigger:** stage 6 is approved.

## Inputs

- The approved polished shots (stage 5).
- The approved sound, cue sheet and licenses (stage 6).

## Outputs

- `renders/shots/shot<NNN>/final/`: full-quality frames, rendered frame by frame from three.js.
- The `scripts/render_check.py` report for each shot.
- Maps and titles.
- The edit project, and the final video in `renders/final/`.
- `docs/pilot/credits.md`: credits for every CC-BY asset and sound, from `licenses.csv`.

## Tools (not tested yet)

- Render: Remotion with `@remotion/three` (proposed; not installed). Never screen-record the browser: frames drop.
- Maps and titles: Remotion, in the same project. After Effects is out: it is paid.
- Edit: DaVinci Resolve (free version). Whether its MCPs work with the free version is unverified. Test first.

## Order of work

1. Test stills, then previews, then the full render. Never skip ahead.
2. Run `scripts/render_check.py` on every shot.
3. Make the maps and titles.
4. Edit picture, narration and sound together.
5. Export.

## STOP conditions

Stop and ask the human when:

- `render_check.py` reports missing, black or wrong-size frames.
- Two renders of the same frame look different.
- An asset or sound has no row in `licenses.csv`.
- The credits are missing.
- Someone wants to publish while the AI disclosure decision is still open. Export is fine. Publishing is blocked.

## Checklist

- [ ] Full render only after the test stills and previews are approved.
- [ ] Run the render check on every shot.
- [ ] Maps and titles match the team's description of the reference.
- [ ] Write the credits from `licenses.csv`.
- [ ] Export, then watch the whole video once from start to end.

## Human gate

Show the final video, the render check reports and the credits. Ask: "Approve stage 7?" On approval, add the final video to `approvals.jsonl`, update `PROGRESS.md`, then commit and push. Publishing is a separate decision for the human.
