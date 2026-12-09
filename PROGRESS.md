# Progress

**Current stage:** 1 (shot list and fact check) and 2 (character blockout), in parallel by the human director's order. The smoke test is still open.
**Last updated:** 2026-12-10

## Done

- 2026-12-09: Repo scaffold.
- 2026-12-09: Chose Blender for elements and three.js for animation.
- 2026-12-09: Received the script (`script/GEd 103 Semestral Project Script - Option B.pdf`).
- 2026-12-09: Confirmed the full plan (see `AGENTS.md`). Rewrote the skill and stage runbooks. Added track A.
- 2026-12-10: Dropped Mixamo: characters are jointed rigid parts. Took the character style from the reference video. Wrote the character prompts (`docs/characters/prompts.md`).

## Schedule (deadline 2026-12-11, hard)

| When | Work |
|------|------|
| Dec 9, tonight | Smoke test. Stage 1: shot list and fact check (gate 1a). Teammates start collecting archival images. |
| Dec 10 | Narration (gate 1b). Stages 2-3: characters. Track A: archival scenes. Stage 4: 3D scenes. |
| Dec 11 | Stage 5 (if time allows). Stage 6: sound. Stage 7: edit, render, export. |

If we fall behind, cut 3D scenes first: optional scenes, then ★ scenes. Track A always ships.

## Smoke test (about one hour)

1. Open Blender 5.2.0. Save an empty file at `media/smoke/smoke.blend`.
2. Start the Blender MCP add-on's server inside Blender. Ask the AI to run `get_scene_info`. If the first call errors, retry once. Note whether it failed.
3. Decide whether to call the MCP's `disable_telemetry` tool.
4. Ask the AI to build a simple low-poly figure from shapes and export it as `media/smoke/figure.glb`.
5. ~~In `anim/`, render one still of the smoke composition.~~ Done 2026-12-09: `npx remotion still Smoke ../renders/smoke/smoke.png --frame=30` works, and two renders of the same frame are identical.
6. Ask the AI to load `figure.glb` in the smoke composition and render a still again.
7. Write every failure as a dated rule in `lessons.md`.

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
- [ ] Head color for the characters: off-white (reference style) or skin tone. Decide at the stage 2 gate.
