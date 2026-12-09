# Stage 3: Character models (Blender + Mixamo)

**Trigger:** stage 2 is approved.

## Inputs

- The approved blockout `.blend` files, with their hashes in `approvals.jsonl`.
- The approved shot list: which motions each ★ scene needs (for example walk, sit, talk, write, teach).

## Outputs

Per character, in `media/characters/<name>/`:

- `<name>_rig.blend`: the finished, rigged model. **Locked** once approved.
- `<name>.glb`: the same model exported for three.js. **Locked** once approved.
- `<name>_clips.glb`: the Mixamo motion clips the shots need, with clear names.
- `test_pose.png`: a still of the `.glb` loaded in three.js, posed.

## Steps

1. Finish each model: clean shapes, flat-color Principled BSDF materials, origin at the feet, scale and rotation applied. Run asset QA (skill `blender-asset-qa`).
2. Export the model as FBX for Mixamo. **A human** uploads it to Mixamo's auto-rigger, places the markers and downloads the rigged FBX. Mixamo needs a free Adobe account; check its terms before first use.
3. **A human** downloads the motion clips from Mixamo for the same character.
4. Import the rig and clips into Blender. Name each clip. Export `<name>.glb` and `<name>_clips.glb`.
5. Load both in three.js. Pose the character and check that the clips play.

## STOP conditions

Stop and ask the human when:

- The mesh fails QA: non-manifold geometry, flipped normals, floating parts or unapplied scale.
- Mixamo cannot rig the mesh (for example, the arms are not clearly separated from the body).
- The rig deforms badly at the elbows, knees, shoulders or neck.
- The `.glb` does not load in three.js, looks different from Blender, or a clip does not play.

## Checklist

- [ ] Save the `.blend` before running any MCP code.
- [ ] One character at a time. Start with Rizal: he is in every ★ scene.
- [ ] Log Mixamo as the source of the rig and clips in `licenses.csv`.

## Human gate

Show each character's test pose and a contact sheet of one clip playing. Ask: "Approve stage 3?" On approval, add each `<name>_rig.blend`, `<name>.glb` and `<name>_clips.glb` to `approvals.jsonl`. From then on the model files are locked: never regenerate them per shot. Any change needs a new approval. Update `PROGRESS.md`, then commit and push.
