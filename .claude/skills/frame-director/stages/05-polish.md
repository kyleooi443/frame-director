# Stage 5: 3D polish (three.js)

**Trigger:** stage 4 is approved.

## Inputs

- The approved 3D scenes from stage 4.

## Outputs

- The polished scene components in `anim/src/scenes/`.
- `renders/scenes/<scene>/stills/`: test stills at final quality.
- `renders/scenes/<scene>/preview/`: previews with motion blur on.

## Order of work

1. Set details and props, made in Blender as `.glb`.
2. Lighting: a separate relight pass, with geometry and camera animation frozen. Match each act's mood: the candlelit desk in Berlin, daylight in Dapitan.
3. Motion blur: post-processing. Test it on one scene first.
4. Movement polish: overlap, follow-through, small secondary motion.

Character models are part of the stage 3 lock. Changing them means approving stage 3 again.

## STOP conditions

Stop and ask the human when:

- The relight pass changed geometry, animation or the camera.
- A locked character file would need to change.
- Two renders of the same frame look different.
- Polish is eating time the archival track or sound needs. Propose skipping it for that scene.

## Checklist

- [ ] One object at a time.
- [ ] Name each light's direction, color and softness. Never "cinematic lighting".
- [ ] Render test stills, then previews.

## Human gate

Show the test stills and contact sheets. Ask: "Approve stage 5?" On approval, add the polished scene files and stills to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
