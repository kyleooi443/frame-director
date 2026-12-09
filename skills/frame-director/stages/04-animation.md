# Stage 4: Animation (blocking first)

**Trigger:** stage 3 is approved.

## Inputs

- The locked character rigs from stage 3. Check their hashes against `approvals.jsonl` first.
- The approved shot list from stage 1.

## Outputs

- `media/shots/shot<NNN>.blend`: one file per shot. Locked characters are linked in, not copied or changed.
- `renders/shots/shot<NNN>/preview/`: low-sample, low-resolution preview frames.
- `renders/shots/shot<NNN>/contact_sheet.png`: every Nth frame in a grid.

## How it works

1. **Blocking:** camera, layout and key poses only, with stepped (constant) interpolation. Timing matches the shot list.
2. **Blocking check:** show the contact sheets. Wait for the human's OK. Record it in `approvals.jsonl` as stage `4-blocking`.
3. **Splining:** switch to smooth interpolation and add in-betweens. Make contact sheets again.

## Tools (not tested yet)

- Blender through MCP: good at keyframes, cameras and lights; weak at hand-tuned animation.
- Mixamo clips: free, manual download.
- `scripts/contact_sheet.py` to review motion as stills.

## STOP conditions

Stop and ask the human when:

- A locked character's hash does not match `approvals.jsonl`.
- A shot's length differs from the shot list.
- The contact sheet shows pops, sliding feet or body parts passing through each other.
- The MCP's first command fails twice in a row.

## Checklist

- [ ] Save the `.blend` before running any MCP code.
- [ ] One shot at a time.
- [ ] Block the camera and key poses. Match the shot list timing.
- [ ] Render low-sample previews. Make contact sheets.
- [ ] Get the blocking OK before splining.
- [ ] Spline, re-render previews, make new contact sheets.

## Human gate

Show the contact sheets for every shot. Ask: "Approve stage 4?" On approval, add each shot `.blend` to `approvals.jsonl`, update `PROGRESS.md` and commit.
