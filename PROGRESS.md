# Progress

**Current stage:** 1: brief and shot list, waiting for gate 1a. No stage is approved yet.
**Last updated:** 2026-12-10

**Branch `edit-ni-pj` (draft cut, not approved):** on 2026-12-10 the AI director built an end-to-end draft of the whole film, on the human director's request, without passing any gate. Nothing from it is in `approvals.jsonl`. It uses scratch narration (espeak-ng), no music and no sound effects. See "Draft cut" below.

## Done

- 2026-12-09: Repo scaffold.
- 2026-12-09: Chose Blender for elements and three.js for animation.
- 2026-12-09: Received the script (`script/GEd 103 Semestral Project Script - Option B.pdf`).
- 2026-12-09: Confirmed the full plan (see `AGENTS.md`). Rewrote the skill and stage runbooks. Added track A.

## Draft cut (branch `edit-ni-pj`, 2026-12-10)

| Part | State | Where |
|------|-------|-------|
| Fact check, shot list, assets list | Draft for gate 1a | `docs/pilot/` |
| Narration | espeak-ng scratch, 7:21 total | `scripts/narration.py`, `media/narration/`, `anim/src/data/timing.json` |
| Archival images | 26 public-domain or CC-BY files from Wikimedia Commons, logged | `scripts/fetch_commons.py`, `media/archival/` |
| Maps | Natural Earth: Laguna walk (on land), 1882 voyage (at sea), Dapitan. Spline routes checked against land and water; the camera follows the line | `scripts/build_maps.py`, `anim/src/maps/` |
| Characters | Drawn ink-and-airbrush puppets on one jointed figure: Rizal, Pepe, Paciano, Teodora and the supporting cast, standing as cards in the 3D sets. The earlier Blender characters are no longer used in the film | `anim/src/characters/` |
| Sets | From Blender, re-skinned with painted textures: steamer, Calamba room, Berlin attic, Dapitan. Built in three.js code instead of Blender (a deviation from AGENTS.md, flagged): Bagumbayan, San José arcade, Madrid café, anatomy hall, print shop, Manila port, feast hall, Liga room, Fort Santiago gate, Katipunan field, Dapitan beach, Calamba fields, family library, classroom | `scripts/blender/props.py`, `media/props/`, `anim/src/scenes/kit.tsx`, `anim/src/scenes/sets.tsx` |
| 3D scenes | 17 shots, in place of most prints with figures beside them: O1, O3, O4, A1-1, A1-4, A1-5, A1-6, A2-2, A2-3, A3-2, A3-4, A3-6, A3-7, A4-1, A4-4, A4-5, A5-5 (part), with sky, clouds, sun, sea, smoke and light shafts; soft shadows, lens blur, bloom | `anim/src/scenes/` |
| Edit | Every shot, credits, film grain, black fade in and out. Motion rules: `docs/pilot/motion.md` | `anim/src/Video.tsx`, `anim/src/shots.tsx` |
| Captions | Not burned in. SRT and VTT files for the editing software | `scripts/captions.py`, `renders/final/the-accidental-radical.srt` and `.vtt` |
| Draft video | 1920x1080, 30 fps | `renders/final/the-accidental-radical_DRAFT.mp4` |

Rebuild everything: `blender -b --factory-startup --python scripts/blender/characters.py`, then `.../props.py`, then `python3 scripts/narration.py`, `python3 scripts/build_maps.py`, then in `anim/`: `npx remotion render Video ../renders/final/the-accidental-radical_DRAFT.mp4`.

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
- **Untested tools.** Blender MCP, Mixamo, Remotion and the glTF hand-off are untested here.
- **8 GB RAM.** Blender and a Remotion render at the same time may be slow. Close one while using the other.
- **Unaudited skill pack.** Audit each EL4CTEO skill before first use.
- **Script facts.** The script has at least one contradiction (the passport name). Stage 1 flags; the team fixes.
- **Public repo.** Keep keys and private files out of git.

## Open items

- [ ] Voice links for Narrator 1 and Narrator 2 (team). Needed for gate 1b.
- [ ] Fact-check flags in `docs/pilot/factcheck.md` (team): passport name, Teodora's charge and distance, lottery prize.
- [x] The iPhone frame from a teammate's Canva design is no longer used: Act V draws its own phone.
- [ ] Fonts are Bodoni Moda, Old Standard, Pinyon Script and Funnel Sans (SIL OFL 1.1, logged), not CC0/CC-BY: confirm they are acceptable (rule 6 covers media assets).
- [ ] AI disclosure: decide at the stage 7 gate.
- [ ] Notes on the reference video (team, optional).
- [ ] Create the Google Drive folder `frame-director-media` and share it with the team.
- [ ] A free Adobe account for Mixamo (team).
