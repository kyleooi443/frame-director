# Stage 4: 3D animation in three.js (blocking first)

**Trigger:** stage 3 is approved.

## Inputs

- The locked character files from stage 3 (`anim/src/characters/`). Check their hashes against `approvals.jsonl` first.
- The approved shot list and narration timing from stage 1.
- The 3D scene table in `AGENTS.md`: the ★ scenes first.

## Outputs

- `anim/src/scenes/`: one component per 3D scene. It places characters, props and camera, and times the motions to the narration. Time comes from `useCurrentFrame()` only.
- Simple props and sets (ship, desk, candle, classroom), drawn with `Drawing`, built from simple three.js boxes, or made in Blender as `.glb` files in `media/props/`. Flat colors and dark outlines.
- `renders/scenes/<scene>/preview/`: preview frames.
- `renders/scenes/<scene>/contact_sheet.png`: every Nth frame in a grid.

## Steps

1. **Blocking:** camera, layout and motion start times only. Each scene lasts 5-10 seconds and matches its narration lines.
2. **Blocking check:** show the contact sheets. Wait for the human's OK. Record it in `approvals.jsonl` as stage `4-blocking`.
3. **Refining:** easing, motion blending, camera smoothing. Make new contact sheets.

## STOP conditions

Stop and ask the human when:

- A locked file's hash does not match `approvals.jsonl`.
- Any motion uses the wall clock or unseeded randomness. Each frame must render the same every time.
- The contact sheet shows pops, sliding feet or body parts passing through each other.
- A scene runs past its narration lines.
- The ★ scenes will not all be finished in time. Propose a cut.

## Checklist

- [ ] One scene at a time, ★ scenes first, in story order.
- [ ] Render previews. Make contact sheets.
- [ ] Get the blocking OK before refining.

## Human gate

Show the contact sheets for every scene. Ask: "Approve stage 4?" On approval, add the scene files and prop `.glb` files to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
