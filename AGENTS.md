# AGENTS.md: frame-director

Every AI agent working in this repo reads this file first. Then it reads `PROGRESS.md` and `lessons.md`.

## 1. Goal

Make "The Accidental Radical", a 7:30 narrative history video about José Rizal for GEd 103 (Life and Works of Rizal), Option B. **The characters are 2D drawings made in code, standing in 3D scenes. Blender makes solid props and sets when a scene needs them. three.js and Remotion animate, edit and render.**

- **Script:** `script/GEd 103 Semestral Project Script - Option B.pdf`. Follow it in full. It is the team's final text: agents flag problems, never rewrite it.
- **Quality bar:** "The Gulf Wars [No AI]" by the Historically channel: https://www.youtube.com/watch?v=W-ESFApYxvA. Agents cannot watch it. On 2026-12-10 the AI director saw four frames of it; the character style taken from them is in `docs/characters/prompts.md`. The team may send notes on what to match.
- **Deadline:** 2026-12-11. Hard.
- **AI disclosure:** in the team's end card (approved at the stage 7 gate, 2026-12-10). The text is in `docs/pilot/end_card.md`.

## 2. The video (decided 2026-12-09)

| Item | Decision |
|------|----------|
| Runtime | About 7:30, from the opening to the end of Act V. The script's credits section (7:35-8:05) is not ours: the team makes the end card separately. |
| Format | 4K master: 3840x2160, 30 fps, MP4 (decided 2026-12-10). Plus a 1920x1080 copy made from it, because the script asks for 1080p or 720p. Scenes are laid out at 1920x1080; `anim/remotion.config.ts` doubles it. |
| Main visuals | Drawn characters acting in solid 3D sets, seen by a camera that travels from one place to another in every shot (asked for by the human director on 2026-12-10, with three pages of reference pictures: textured rooms and landscapes, bright windows, sunbeams, dust, blurred distance). No year or place name in the upper corners: the human director removed them on 2026-12-10. The "Illustration" label is in the lower right corner. Papers and maps lie on a real 3D desk. Earlier decision, still valid: drawn characters acting in drawn 3D scenes, plus drawn maps, documents and on-screen text (decided 2026-12-10). The 24 shots that were planned as photos are now drawn scenes. The storyboard (`anim/src/film/board.json`, pages in `renders/storyboard/`) says what each shot shows; once the human director approves it, it replaces the pictures described in `docs/pilot/shotlist.md`. The narration does not change. Real images appear only on props, such as a book cover, a newspaper front page or a framed map: never as a full-frame photo or a portrait card (decided 2026-12-10). |
| Character scenes | 2D drawings in 3D scenes (decided 2026-12-10). ★ = the four scenes with the closest acting, 5-10 seconds each. See the scene table below. |
| Characters | Adult Rizal, young Pepe (about 10), Paciano, Doña Teodora. Flat ink-and-airbrush drawings after the reference video (`docs/characters/prompts.md`): big white heads, likeness from hair, mustache and clothes, thick dark outlines. All four share one drawn puppet with joints (`anim/src/characters/Figure.tsx`). The supporting cast (Gomez, Burgos, Zamora, del Pilar, López Jaena, Ventura, Terrero, Payo, Despujol, Bonifacio, Valenzuela, guards, students and others) is in `People.tsx`, on the same puppet (added 2026-12-10). People with no usable portrait are drawn as types, not as real persons. Do not show two real people meeting unless a source says they met: put one of them on a card. |
| Likeness | Based on public-domain historical photos (Wikimedia Commons), each logged in `licenses.csv`. Recognizable, never a caricature. |
| Tone | Respectful explainer. No jokes about his suffering or death. |
| Violence | Never graphic. The execution stays as the script has it: black screen, date text, rifle volley, silence. |
| Narration | One AI voice, Manny (ElevenLabs), reads every line. The human director decided this on 2026-12-10, because the two voices did not go well together. The script names two narrators, so the team must accept this change. `shots.json` still says which narrator the script gives each line to. |
| Music | One human-made CC0, CC-BY or public-domain track per script music cue, from Wikimedia Commons, placed in `sound.json` like the effects. No AI music. |
| Sound effects | Real recordings only, from Wikimedia Commons (changed 2026-12-10; Freesound by hand is still allowed). `anim/src/film/sound.json` lists the clips and where they play. `scripts/cut_sounds.py` cuts them, and `scripts/cue_sheet.py` lists their licenses. |
| Captions | Narration text burned into the video, made in Remotion. |
| Act V | Our own phone-feed mock-ups with paraphrased hoax claims and no real accounts; a PISA chart we draw from published data, with the source cited; a drawn classroom (footage only if the team records some). |
| Maps | Ink-style maps (`anim/src/film/maps.tsx`) on Natural Earth coastlines, which are public domain (`coast.json`, made by `scripts/coastlines.py`). The Laguna map is drawn by hand. All are labeled "Simplified map" (changed 2026-12-10). |
| Edit and render | Remotion with `@remotion/three` |

### 3D character scenes

| Act | Scene | Characters | Plan |
|-----|-------|------------|------|
| Opening | Rizal boards the steamer, 1882 | Rizal | ★ |
| I | Paciano sits ten-year-old Pepe down | Paciano, Pepe | ★ |
| III | Rizal writing the Noli in Berlin, broke, by candlelight | Rizal | ★ |
| IV | Rizal in Dapitan, teaching or operating | Rizal, silhouettes | ★ |
| V | none | none | none |

If the schedule slips, simplify the motion of the ★ scenes first. Every shot already has a drawn picture.

## 3. Pipeline

The orchestrator skill (`.claude/skills/frame-director/SKILL.md`) is the AI director. It runs the stages, picks among options and shows the alternatives at the gate. The human director (the repo owner) is the only one who approves a gate.

1. **Brief and shot list:** script to shot list, fact check, then the narration tracks.
2. **Character design:** the 4 drawn characters, shown front, side and back.
3. **Character poses:** the extra drawings and poses the scenes need, such as sitting and writing.
4. **3D animation:** the ★ scenes in three.js, blocking first.
5. **3D polish:** lighting, motion blur, details on those scenes.
6. **Sound:** sound effects and music.
7. **Edit, render, export:** everything assembled in Remotion.

**Track A, drawn scenes and graphics,** runs in parallel with stages 2-5, after stage 1 is approved. The AI builds the Remotion scenes: the former photo shots, maps, documents, text, Act V mock-ups. The human director approves the cast sheet and the storyboard first, then the motion.

**Chain rule:** the approved output of a stage is the input of the next. Stage 7 needs stages 5 and 6 and track A approved.

**Gate rule:** never start a stage until the stage before it has been explicitly approved by the human director and recorded in `approvals.jsonl`. Silence, "looks fine?" or "probably" is not approval.

**Exception (2026-12-10):** the human director ordered stage 2 to run in parallel with stage 1.

## 4. Rules for agents

1. Explain things simply, step by step. The team is new to this pipeline.
2. Do not install anything (including npm packages) or call a paid API without asking first. This includes the Blender MCP tools `generate_3d`, `generate_image`, `generate_video` and `generate_gaussian_world`: they may cost money or credits. Free tools only.
3. Never invent facts, sources or tool features. If unsure, say so and verify.
4. Commit in small commits and push each one to `origin`. Do not add Co-Authored-By or "generated with" lines.
5. Keep secrets, API keys, large files and caches out of the repo. The GitHub repo is public.
6. Use only CC0, CC-BY and public-domain assets and sounds. No NC or ND licenses. Log every file in `licenses.csv` before using it.
7. Stop at every gate. Do not advance without explicit human approval.
8. When something fails, add a dated rule to `lessons.md`.

## 5. Working with Blender through MCP (props and sets)

- Blender makes solid props and sets only. The characters are drawn in code (section 6).
- Only one Blender MCP instance can run at a time.
- Save the `.blend` before running MCP code: it runs arbitrary Python in Blender.
- The first command after connecting sometimes errors. Retry once. If it fails again, stop and report.
- It cannot sculpt. Build props from simple shapes.

## 6. Characters and props in three.js

**Characters (drawn)**

- Each character is a file in `anim/src/characters/`. `Figure.tsx` holds the shared joints: head, shoulders, elbows, hips, knees. `ink.tsx` holds the shared lines, shading, face and filters.
- `Cutout` in `anim/src/look/Drawing.tsx` places a character in a three.js scene. It takes a view (`front`, `side`, `back`) and a `pose`: angles in degrees, computed from the frame number.
- `World` in `anim/src/look/World.tsx` is one shot: the `path` of the camera (two or three stops), the `sun`, the `bulbs` (lamps and candles), and the light of the sky. It also makes the shadows, sunbeams, depth of field and bloom (`fx.ts`).
- Sets are in `anim/src/film/sets.tsx` (rooms, harbor, print shop, arcade, city wall, country, shore, plaza, classroom). Furniture, plants and tools are in `anim/src/look/props.tsx`. Painted surfaces such as planks, brick and stone are in `surfaces.ts`. Reuse them before making a new one. `Photo` (3D) and `Pic` (flat) put a real image on a prop.
- Papers, maps and phones use `Stage` in `anim/src/film/desk.tsx`. It lays a drawing on the 3D desk with the perspective of the same camera, so text stays sharp. Nothing in the set can stand in front of such a drawing.
- A `Cutout` turns toward the camera by itself. Give it its place in the world: do not put it inside a moved or turned `<group>`.
- Use `Name` (`papers.tsx`) for a person's label. It follows the person while the camera moves.
- Never change an approved character file without a new approval.

**Props (Blender, glTF)**

- Export `.glb` files only.
- Materials: Principled BSDF with flat colors or image textures. Procedural node setups do not survive export: bake them first.
- Apply scale and rotation before export. Put each prop's origin where it touches the floor.
- Motions are code in `anim/`, one named function per motion, such as `walk`, `write`, `idle`.
- Before approval, check that each `.glb` loads in three.js.

## 7. Working with three.js and Remotion (stages 4, 5, 7, track A)

- The Remotion project is in `anim/`.
- **Time comes from the frame number only** (`useCurrentFrame()`). Never use the wall clock (`Date.now()`, `performance.now()`, `THREE.Clock`, `requestAnimationFrame` timing). Joint rotations are computed from the frame number.
- No randomness without a fixed seed.
- Load only approved `.glb` files listed in `approvals.jsonl`.
- Agents see stills, not motion. Review animation with contact sheets (`scripts/contact_sheet.py`).
- Relight in a separate pass, with geometry and camera animation frozen.
- three.js has no built-in motion blur. It needs post-processing. Test it before relying on it.
- To review the camera: `sh scripts/moves.sh` makes one page per act with the start, middle and end of every shot.
- Shot durations follow the narration tracks, not the script's timestamps.
- To check only the sound, render the `Soundtrack` composition to a `.wav` file. It takes about one minute.
- The final render is `python3 scripts/render_final.py`. It makes the 4K film and the 1080p copy in `renders/final/`. To change one shot, delete its file and the next one in `renders/film_parts/` (shots melt into each other), and run it again.
- The clean clips are `python3 scripts/render_final.py clips`: one silent 4K file per shot in `renders/final/scenes/`, without captions, names or labels. Put everything that is laid over the picture inside `Overlay` (`anim/src/look/Overlay.tsx`), so the clean clips leave it out.

## 8. Prompt rules

- Structure prompts as: subject, action, environment, camera, lighting, style.
- Do not write generic phrases like "cinematic lighting". Name the light: its direction, color and softness.
- Describe materials, not effects.
- Say what you want instead of what you do not want.
- One object at a time.

## 9. Repo layout

| Path | Tracked in git? | Contents |
|------|-----------------|----------|
| `script/` | yes | The team's script |
| `docs/` | yes | Research, shot list, fact check |
| `.claude/skills/frame-director/` | yes | Orchestrator and stage runbooks |
| `scripts/` | yes | Python helpers |
| `anim/` | yes (code only) | The approved film: Remotion and three.js project |
| `anim-pj/` | yes (code only) | PrinceJorick's draft film, with its own scripts and notes. Not approved. Read its `README.md` first. |
| `approvals.jsonl` | yes | Approval ledger |
| `licenses.csv` | yes | Source and license of every file |
| `media/` | no | `.blend`, `.glb`, images, audio |
| `renders/` | no | Frames, previews, final video |

Large files live in the private Google Drive folder `frame-director-media`, which mirrors `media/` and `renders/`. They are identified by sha256 in `approvals.jsonl`.

## 10. Environment (main machine, checked 2026-12-09)

- All Blender, three.js and render work happens on one Mac: Apple M3, 8 GB RAM, Blender 5.2.0, Node.js v26.13.0, ffmpeg. No local AI image or 3D generation: no machine has a suitable GPU.
- Blender MCP: `uvx blender-mcp` (ahujasid), not pinned. `blender-mcp` 2.0.0 pulls the newest `mcp-for-blender` server (2.5.2 on 2026-12-10), which needs a newer add-on than the installed v2.0. See `lessons.md`. Skill pack: EL4CTEO/blender-skills v1.3.3 (plugin `blender-agent-skills`). Audit a skill before its first use. Some of its skills describe Blender 5.3.
- Windows teammates handle research, image collection, sound and reviews.
- Remotion's free license covers individuals and companies of up to 3 people. A school as an institution needs written permission (https://www.remotion.dev/docs/license, read 2026-12-09).

## 11. Skills (decided 2026-12-09)

Load a skill with the Skill tool before the task it covers. Names are written `plugin:skill`.

**Every session**

| Skill | Use |
|-------|-----|
| `frame-director` (this repo) | The AI director. It runs the stages and stops at the gates. |
| `caveman:caveman` | Chat replies are short and plain. Rule 4.1 still applies: explain step by step. Files, docs, code comments and commit messages stay in full sentences. |
| `ponytail:ponytail` | Make the smallest change that fully works. Do not add features, options or code that nobody asked for. |

**By task**

| Skill | When |
|-------|------|
| `blender-agent-skills:blender-core` | First, for any Blender or MCP task. |
| `blender-agent-skills:blender-asset-qa` | Before showing any Blender prop at a gate. |
| `blender-agent-skills:blender-export-pipelines` | Exporting `.glb` props for three.js. |
| `ponytail:ponytail-review` | Reviewing code in `anim/` and `scripts/` before a gate. |
| `superpowers:systematic-debugging` | When a render, export or MCP call fails. |
| `superpowers:verification-before-completion` | Before saying that anything is done or ready for a gate. |

**Other skills** may be used alongside these whenever they fit the task, except the ones below.

**Do not use** the HyperFrames skills (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `style-sampling`, `reverse-any-video`, `remotion-to-hyperframes`). They build videos in HyperFrames; we use Remotion. `media-use` also makes AI sound and music, which this project forbids.
