# Stage 3: Character models (Blender)

**Trigger:** stage 2 is approved.

## Inputs

- The approved blockout `.blend` files, with their hashes in `approvals.jsonl`.
- The approved shot list: which motions each ★ scene needs (for example walk, sit, talk, write, teach).
- The body plan in `docs/characters/prompts.md` section 2: part names, joint origins, hierarchy.

## Outputs

Per character, in `media/characters/<name>/`:

- `<name>.blend`: the finished jointed model. **Locked** once approved.
- `<name>.glb`: the same model exported for three.js. **Locked** once approved.
- `test_pose.png`: a still of the `.glb` loaded in three.js, posed by turning its joints.

## Steps

1. Finish each model: clean shapes, flat-color Principled BSDF materials, scale and rotation applied, `root` at the feet. Run asset QA (skill `blender-asset-qa`).
2. Check every part against the body plan: the right name, the right parent, its origin at its joint. Turn each joint 45 degrees in Blender and look for gaps or parts that swing around the wrong point.
3. Export `<name>.glb` (skill `blender-export-pipelines`).
4. Load the `.glb` in three.js. Find each joint by name, turn it, and render `test_pose.png`.

## STOP conditions

Stop and ask the human when:

- The mesh fails QA: non-manifold geometry, flipped normals, floating parts or unapplied scale.
- A part is missing, misnamed, or turns around the wrong point.
- A gap opens at a joint when it turns.
- The `.glb` does not load in three.js or looks different from Blender.

## Checklist

- [ ] Save the `.blend` before running any MCP code.
- [ ] One character at a time. Start with Rizal: he is in every ★ scene.

## Human gate

Show each character's test pose and a contact sheet of its joints turning. Ask: "Approve stage 3?" On approval, add each `<name>.blend` and `<name>.glb` to `approvals.jsonl`. From then on the model files are locked: never regenerate them per shot. Any change needs a new approval. Update `PROGRESS.md`, then commit and push.
