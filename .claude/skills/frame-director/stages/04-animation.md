# Stage 4: Animation in three.js (blocking first)

**Trigger:** stage 3 is approved.

## Inputs

- The locked character `.glb` files from stage 3. Check their hashes against `approvals.jsonl` first.
- The approved shot list from stage 1.

## Outputs

- `media/characters/<name>/<name>_clips.glb`: the motion clips each shot needs (walk, point, idle and so on), made in Blender or taken from Mixamo.
- `anim/`: one scene file per shot. It places characters, props and camera, and times the clips. Time comes from the frame number only.
- `renders/shots/shot<NNN>/preview/`: preview frames.
- `renders/shots/shot<NNN>/contact_sheet.png`: every Nth frame in a grid.

## How it works

1. **Clips:** list the motions the shot list needs. Make each one on a copy or a link of the locked rig, never in the locked file. Export them as `<name>_clips.glb`.
2. **Blocking:** camera, layout and key poses or clip start times only. Timing matches the shot list.
3. **Blocking check:** show the contact sheets. Wait for the human's OK. Record it in `approvals.jsonl` as stage `4-blocking`.
4. **Refining:** easing, clip blending, camera smoothing. Make contact sheets again.

## Tools (not tested yet)

- three.js, with Remotion's `@remotion/three` for frame-by-frame rendering (proposed; not installed).
- Blender through MCP for keyframing clips. Mixamo clips: free, manual download.
- `scripts/contact_sheet.py` to review motion as stills.

## STOP conditions

Stop and ask the human when:

- A locked character's hash does not match `approvals.jsonl`.
- A shot's length differs from the shot list.
- Any motion uses the wall clock or unseeded randomness. Each frame must render the same every time.
- The contact sheet shows pops, sliding feet or body parts passing through each other.
- A clip does not play on the locked character (bone names do not match).

## Checklist

- [ ] One shot at a time.
- [ ] Make and export the clips the shot needs.
- [ ] Block the camera, layout and clip timing. Match the shot list.
- [ ] Render preview frames. Make contact sheets.
- [ ] Get the blocking OK before refining.
- [ ] Refine, re-render previews, make new contact sheets.

## Human gate

Show the contact sheets for every shot. Ask: "Approve stage 4?" On approval, add the clip files and shot scene files to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
