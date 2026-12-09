# Stage 5: Polish

**Trigger:** stage 4 is approved.

## Inputs

- The approved shot `.blend` files from stage 4.

## Outputs

- The polished shot `.blend` files.
- `renders/shots/shot<NNN>/stills/`: test stills at final quality settings.
- `renders/shots/shot<NNN>/preview/`: low-sample previews with motion blur on.

## Order of work

1. Textures and materials.
2. Environment details.
3. Lighting: a separate relight pass, with geometry and camera animation frozen.
4. Motion blur.
5. Movement polish: overlap, follow-through, small secondary motion.
6. Small details.

## STOP conditions

Stop and ask the human when:

- The relight pass changed geometry, animation or the camera.
- A texture or model has no source and license in `licenses.csv`.
- Someone wants a full render before the test stills are approved.

## Checklist

- [ ] Save the `.blend` before running any MCP code.
- [ ] One object at a time.
- [ ] Describe materials, not effects. Do not use "cinematic lighting": name each light's direction, color and softness.
- [ ] Render test stills, then low-sample previews.
- [ ] Make new contact sheets after movement polish.

## Human gate

Show the test stills and contact sheets. Ask: "Approve stage 5?" On approval, add the polished `.blend` files and stills to `approvals.jsonl`, update `PROGRESS.md` and commit.
