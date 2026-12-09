# Stage 2: Character design (drawn 2D)

**Trigger:** stage 1 is approved. Exception (2026-12-10): the human director ordered this stage to run in parallel with stage 1. The same day the characters changed from Blender models to 2D drawings placed in 3D scenes.

## Inputs

- The approved shot list: which characters each scene needs.
- The style and prompts in `docs/characters/prompts.md`.
- Public-domain historical photos. Check and log each file's license in `licenses.csv`.

## Outputs

- `anim/src/characters/`: the shared puppet (`Figure.tsx`, `ink.tsx`) and one file per character.
- `renders/characters/<name>_2d_sheet.png`: front, side and back views, from the `DrawnSheet` composition.
- `renders/tests/depth_test.mp4`: two characters moving in a 3D room, from the `DepthTest` composition.

## Steps

1. Draw each character on the shared puppet, so one motion works for all of them. Keep the likeness to the photos. Never a caricature.
2. Render the sheets: `cd anim && npx remotion still DrawnSheet ../renders/characters/<name>_2d_sheet.png --props='{"name":"<name>"}'`.
3. Render one still twice and compare the hashes. They must be identical.

## STOP conditions

Stop and ask the human when:

- A reference photo's source or license is unknown.
- A character no longer reads as the same style as the others.

## Human gate

Show all four sheets side by side and the depth test. Ask: "Approve stage 2?" On approval, add the character files and sheets to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
