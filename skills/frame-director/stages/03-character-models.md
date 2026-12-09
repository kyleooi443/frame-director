# Stage 3: Character models

**Trigger:** stage 2 is approved.

## Inputs

- The approved model sheets: 2-4 views per character, with their hashes in `approvals.jsonl`.

## Outputs

- `media/characters/<name>/<name>_rig.blend`: cleaned, rigged mesh. Once approved it is **locked**.
- `renders/characters/<name>/`: a turnaround still and a test-pose still.

## Tools (not tested yet)

- Image-to-3D: Hunyuan3D (open weights; needs a strong GPU locally), or Tripo, Meshy or Rodin (commercial; check for a free tier and its license first). Feed 2-4 views for consistency.
- Clean-up in Blender through MCP. The installed skill pack has `blender-asset-qa` and `blender-retopology-uv`.
- Rig: Rigify (built into Blender) or Mixamo (free; reportedly no API, so upload and download are manual). The skill pack has `blender-character-rigging`.
- Never call the Blender MCP `generate_3d` tool without asking. It may cost credits.

## STOP conditions

Stop and ask the human when:

- A generation would cost money or credits.
- The mesh fails QA: non-manifold geometry, flipped normals, floating parts or unapplied scale.
- The rig deforms badly in the test pose: elbows, knees, shoulders or neck.
- The model does not match the approved sheet.
- The MCP's first command fails twice in a row.

## Checklist

- [ ] Save the `.blend` before running any MCP code.
- [ ] One character at a time.
- [ ] Generate the mesh from the approved views. Import it into Blender.
- [ ] Clean up: scale, pivot at the feet, normals, decimate if heavy. Run asset QA.
- [ ] Rig and skin. Pose the character (arms up, knees bent, head turned).
- [ ] Render a turnaround still and a test-pose still at low samples.
- [ ] Log the source and license of every generated or downloaded file in `licenses.csv`.

## Human gate

Show the turnaround and test-pose stills. Ask: "Approve stage 3?" On approval, add each `<name>_rig.blend` to `approvals.jsonl`. From then on the file is locked: never regenerate it per shot. Any change needs a new approval.
