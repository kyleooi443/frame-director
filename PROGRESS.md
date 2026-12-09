# Progress

**Current stage:** 2 (character blockout) is at its gate. Stage 1 (shot list and fact check) runs in parallel, by the human director's order.
**Last updated:** 2026-12-10

## Done

- 2026-12-09: Repo scaffold.
- 2026-12-09: Chose Blender for elements and three.js for animation.
- 2026-12-09: Received the script (`script/GEd 103 Semestral Project Script - Option B.pdf`).
- 2026-12-09: Confirmed the full plan (see `AGENTS.md`). Rewrote the skill and stage runbooks. Added track A.
- 2026-12-10: Dropped Mixamo: characters are jointed rigid parts. Took the character style from the reference video. Wrote the character prompts (`docs/characters/prompts.md`).
- 2026-12-10: Smoke test passed. Stage 2 blockout built: base body and 4 characters, in both head colors, with asset QA passing.

## Schedule (deadline 2026-12-11, hard)

| When | Work |
|------|------|
| Dec 9, tonight | Smoke test. Stage 1: shot list and fact check (gate 1a). Teammates start collecting archival images. |
| Dec 10 | Narration (gate 1b). Stages 2-3: characters. Track A: archival scenes. Stage 4: 3D scenes. |
| Dec 11 | Stage 5 (if time allows). Stage 6: sound. Stage 7: edit, render, export. |

If we fall behind, cut 3D scenes first: optional scenes, then ★ scenes. Track A always ships.

## Smoke test (passed 2026-12-10)

1. Blender 5.2.0 opened by the AI. The MCP add-on was updated to 2.3 first (`lessons.md`).
2. MCP `get_scene_info` worked on the first call.
3. Telemetry is off: the MCP config sets `DISABLE_TELEMETRY=true`, and the add-on reports `telemetry_consent: false`.
4. The base body was built and exported as `media/smoke/figure.glb` (100 KB, 19 parts).
5. Remotion still: works (2026-12-09).
6. `figure.glb` loads in the `Smoke` composition; its `upper_arm_L` joint turns at the shoulder by name. Two renders of frame 15 are identical.
7. Failures are in `lessons.md`.

## Risks

- **Deadline.** A 7:30 video in two days. The 3D scenes are where time runs out.
- **Untested tools.** Blender MCP, Remotion and the glTF hand-off are untested here.
- **8 GB RAM.** Blender and a Remotion render at the same time may be slow. Close one while using the other.
- **Unaudited skill pack.** Audit each EL4CTEO skill before first use.
- **Script facts.** The script has at least one contradiction (the passport name). Stage 1 flags; the team fixes.
- **Public repo.** Keep keys and private files out of git.

## Open items

- [ ] Voice links for Narrator 1 and Narrator 2 (team). Needed for gate 1b.
- [ ] AI disclosure: decide at the stage 7 gate.
- [ ] Notes on the reference video (team, optional).
- [ ] Create the Google Drive folder `frame-director-media` and share it with the team.
- [x] Update the Blender MCP add-on to match the server (`lessons.md`, 2026-12-10). Done 2026-12-10: add-on 2.3, protocol 19.
- [ ] Public-domain photos of Pepe (as a boy) and Paciano, if the team has any.
- [ ] 2D or 3D characters: the human director's second Rizal prompt asks for flat 2D. Rizal is drawn in 2D (`anim/src/characters/Rizal.tsx`); the other three exist only in 3D. The human director decides.
- [x] Head color: off-white for all four (2026-12-10, from the human director's Rizal prompt).
