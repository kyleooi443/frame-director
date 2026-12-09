# Stage 5: Polish (three.js)

**Trigger:** stage 4 is approved.

## Inputs

- The approved shot scene files and clips from stage 4.

## Outputs

- The polished shot scene files in `anim/`.
- Any new prop or environment `.glb` files, with their licenses logged.
- `renders/shots/shot<NNN>/stills/`: test stills at final quality settings.
- `renders/shots/shot<NNN>/preview/`: previews with motion blur on.

## Order of work

1. Environment details and props. Make them in Blender, export as `.glb`. Textures follow `AGENTS.md` section 7.
2. Lighting: a separate relight pass in three.js, with geometry and camera animation frozen.
3. Motion blur: post-processing in three.js. Test it on one shot first.
4. Movement polish: overlap, follow-through, small secondary motion.
5. Small details.

Character textures are part of the stage 3 lock. Changing them means approving stage 3 again.

## STOP conditions

Stop and ask the human when:

- The relight pass changed geometry, animation or the camera.
- A locked character file would need to change.
- A texture or model has no source and license in `licenses.csv`.
- Motion blur post-processing makes frames differ between two renders of the same frame.
- Someone wants a full render before the test stills are approved.

## Checklist

- [ ] One object at a time.
- [ ] Describe materials, not effects. Do not use "cinematic lighting": name each light's direction, color and softness.
- [ ] Render test stills, then previews.
- [ ] Make new contact sheets after movement polish.

## Human gate

Show the test stills and contact sheets. Ask: "Approve stage 5?" On approval, add the polished scene files, new `.glb` files and stills to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
