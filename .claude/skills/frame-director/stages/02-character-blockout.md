# Stage 2: Character blockout (Blender)

**Trigger:** stage 1 is approved.

## Inputs

- The approved shot list: which characters each ★ scene needs.
- Public-domain historical photos of Rizal, Paciano and Doña Teodora from Wikimedia Commons. Check and log each file's license in `licenses.csv`.

## Outputs

- `media/characters/base/base_blockout.blend`: one shared low-poly base body.
- Per character (`rizal`, `pepe`, `paciano`, `teodora`), in `media/characters/<name>/`:
  - `<name>_blockout.blend`: the base body adjusted for proportions, hair, clothes and colors.
  - `blockout_front.png`, `blockout_side.png`, `blockout_back.png`: renders in a neutral A-pose or T-pose on a plain background.

## Steps

1. Build the base body from simple shapes: low-poly, flat colors, clear joints for rigging (separate shoulders, elbows, hips and knees).
2. Make each character from the base body. Pepe is a child, about 10. Keep the likeness to the photos: hair, mustache, clothing of the period. Never a caricature.
3. Render the front, side and back views for each character at low samples.

## STOP conditions

Stop and ask the human when:

- A reference photo's source or license is unknown.
- A character no longer reads as the same style as the others.
- The MCP's first command fails twice in a row.

## Checklist

- [ ] Save the `.blend` before running any MCP code.
- [ ] One object at a time.
- [ ] Describe materials, not effects.
- [ ] Log each reference photo in `licenses.csv`.

## Human gate

Show all four characters' front, side and back views side by side. Ask: "Approve stage 2?" On approval, add the renders and `.blend` files to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
