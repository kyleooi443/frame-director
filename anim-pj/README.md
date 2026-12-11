# PrinceJorick's draft film

This folder is a second, complete version of "The Accidental Radical", made by PrinceJorick on the branch `edit-ni-pj`. It is a draft: it passed no gate. The approved film is in `anim/`.

It was in `anim/` on `main` until 2026-12-11. It moved here because the two films use the same file names. Only its place changed: the drawings, scenes and timing are as PrinceJorick left them.

| Path | Contents |
|------|----------|
| `src/` | The Remotion project of the draft |
| `scripts/` | Its own scripts: narration, captions, maps, images, Blender sets. Run them from the top folder of the repo, such as `python3 anim-pj/scripts/build_maps.py` |
| `docs/` | Its fact check, shot list, asset list and motion rules |

To run it, use `npm ci` in this folder once. Its images, models and narration are in `media/`, which is not in git: ask PrinceJorick for them. The licenses are in `licenses.csv` at the top of the repo.

## State on 2026-12-10

| Part | State | Where |
|------|-------|-------|
| Fact check, shot list, assets list | Draft for gate 1a | `anim-pj/docs/` |
| Narration | espeak-ng scratch, 7:21 total | `anim-pj/scripts/narration.py`, `media/narration/`, `anim-pj/src/data/timing.json` |
| Archival images | 26 public-domain or CC-BY files from Wikimedia Commons, logged | `anim-pj/scripts/fetch_commons.py`, `media/archival/` |
| Maps | Natural Earth: Laguna walk (on land), 1882 voyage (at sea), Dapitan. Spline routes checked against land and water; the camera follows the line | `anim-pj/scripts/build_maps.py`, `anim-pj/src/maps/` |
| Characters | Drawn ink-and-airbrush puppets on one jointed figure: Rizal, Pepe, Paciano, Teodora and the supporting cast, standing as cards in the 3D sets. The earlier Blender characters are no longer used in the film | `anim-pj/src/characters/` |
| Sets | From Blender, re-skinned with painted textures: steamer, Calamba room, Berlin attic, Dapitan. Built in three.js code instead of Blender (a deviation from AGENTS.md, flagged): Bagumbayan, San José arcade, Madrid café, anatomy hall, print shop, Manila port, feast hall, Liga room, Fort Santiago gate, Katipunan field, Dapitan beach, Calamba fields, family library, classroom | `anim-pj/scripts/blender/props.py`, `media/props/`, `anim-pj/src/scenes/kit.tsx`, `anim-pj/src/scenes/sets.tsx` |
| 3D scenes | 17 shots, in place of most prints with figures beside them: O1, O3, O4, A1-1, A1-4, A1-5, A1-6, A2-2, A2-3, A3-2, A3-4, A3-6, A3-7, A4-1, A4-4, A4-5, A5-5 (part), with sky, clouds, sun, sea, smoke and light shafts; soft shadows, lens blur, bloom | `anim-pj/src/scenes/` |
| Edit | Every shot, credits, film grain, black fade in and out. Motion rules: `anim-pj/docs/motion.md` | `anim-pj/src/Video.tsx`, `anim-pj/src/shots.tsx` |
| Captions | Not burned in. SRT and VTT files for the editing software | `anim-pj/scripts/captions.py`, `renders/final/the-accidental-radical.srt` and `.vtt` |
| Draft video | 1920x1080, 30 fps | `renders/final/the-accidental-radical_DRAFT.mp4` |

Rebuild everything: `blender -b --factory-startup --python anim-pj/scripts/blender/characters.py`, then `.../props.py`, then `python3 anim-pj/scripts/narration.py`, `python3 anim-pj/scripts/build_maps.py`, then in `anim-pj/`: `npx remotion render Video ../renders/final/the-accidental-radical_DRAFT.mp4`.

## Open items of the draft

- [ ] Voice links for Narrator 1 and Narrator 2 (team). Needed for gate 1b.
- [ ] Fact-check flags in `anim-pj/docs/factcheck.md` (team): passport name, Teodora's charge and distance, lottery prize.
- [x] The iPhone frame from a teammate's Canva design is no longer used: Act V draws its own phone.
- [ ] Fonts are Bodoni Moda, Old Standard, Pinyon Script and Funnel Sans (SIL OFL 1.1, logged), not CC0/CC-BY: confirm they are acceptable (rule 6 covers media assets).
