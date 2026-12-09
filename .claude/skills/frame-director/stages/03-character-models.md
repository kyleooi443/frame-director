# Stage 3: Character models (Blender)

**Trigger:** stage 2 is approved.

## Inputs

- The approved model sheets: 2-4 views per character, with their hashes in `approvals.jsonl`.

## Outputs

- `media/characters/<name>/<name>_rig.blend`: cleaned, textured, rigged mesh.
- `media/characters/<name>/<name>.glb`: the same character exported for three.js.
- `renders/characters/<name>/`: a turnaround still and a test-pose still.
- Once approved, the `.blend` and the `.glb` are both **locked**.

## Tools (not tested yet)

- Image-to-3D: Hunyuan3D (open weights; needs a strong GPU locally), or Tripo, Meshy or Rodin (commercial; check for a free tier and its license first). Feed 2-4 views for consistency.
- Clean-up in Blender through MCP. The installed skill pack has `blender-asset-qa`, `blender-retopology-uv` and `blender-export-pipelines`.
- Rig: Rigify (built into Blender) or Mixamo (free; reportedly no API, so upload and download are manual). The skill pack has `blender-character-rigging`.
- Never call the Blender MCP `generate_3d` tool without asking. It may cost credits.

## STOP conditions

Stop and ask the human when:

- A generation would cost money or credits.
- The mesh fails QA: non-manifold geometry, flipped normals, floating parts or unapplied scale.
- The rig deforms badly in the test pose: elbows, knees, shoulders or neck.
- The model does not match the approved sheet.
- A material uses procedural nodes that will not export (bake them first).
- The `.glb` does not load in three.js, or looks different from Blender.
- The MCP's first command fails twice in a row.

## Checklist

- [ ] Save the `.blend` before running any MCP code.
- [ ] One character at a time.
- [ ] Generate the mesh from the approved views. Import it into Blender.
- [ ] Clean up: scale, origin at the feet, normals, decimate if heavy. Run asset QA.
- [ ] Textures: Principled BSDF with image textures only.
- [ ] Rig and skin. Pose the character (arms up, knees bent, head turned).
- [ ] Render a turnaround still and a test-pose still at low samples.
- [ ] Export the `.glb` (see `AGENTS.md` section 7). Check that it loads in three.js.
- [ ] Log the source and license of every generated or downloaded file in `licenses.csv`.

## Human gate

Show the turnaround and test-pose stills, plus a still of the `.glb` loaded in three.js. Ask: "Approve stage 3?" On approval, add each `<name>_rig.blend` and `<name>.glb` to `approvals.jsonl`. From then on both files are locked: never regenerate them per shot. Any change needs a new approval. Update `PROGRESS.md`, then commit and push.
