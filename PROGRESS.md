# Progress

**Current stage:** finished. The human director approved stage 7 on 2026-12-10: the film in `renders/final/` is the final version, and the AI disclosure goes in the team's end card (`docs/pilot/end_card.md`). What is left is for the team: the end card, the upload and the open items below.
**Last updated:** 2026-12-11

## Done

- 2026-12-09: Repo scaffold.
- 2026-12-09: Chose Blender for elements and three.js for animation.
- 2026-12-09: Received the script (`script/GEd 103 Semestral Project Script - Option B.pdf`).
- 2026-12-09: Confirmed the full plan (see `AGENTS.md`). Rewrote the skill and stage runbooks. Added track A.
- 2026-12-10: Dropped Mixamo: characters are jointed rigid parts. Took the character style from the reference video. Wrote the character prompts (`docs/characters/prompts.md`).
- 2026-12-10: Smoke test passed. Stage 2 blockout built: base body and 4 characters, in both head colors, with asset QA passing.
- 2026-12-10: The human director chose 2D drawings in 3D scenes. Drew all four characters on one shared puppet and tested them in a 3D room (`DepthTest`). The Blender characters and their code are no longer used.
- 2026-12-10: Stage 1 written: fact check, shot list (52 shots), image list.
- 2026-12-10: **Gate 1a and gate 2 approved.** With the approval, the human director asked for a higher resolution and sharper characters: lines are now bent as vectors instead of through a pixel filter, and everything renders at 4K. Deleted the old Blender character code.
- 2026-12-10: Stage 3 poses drawn (`renders/characters/poses.png`). Waiting for the gate.
- 2026-12-10: Track A started: the whole film runs as a timeline with captions (`Film`), and the drawn graphics of all acts are in. Photos, maps and the four character scenes still show a placeholder card.
- 2026-12-10: The human director asked to replace the blank photo shots with drawn characters and animations, storyboard first. Drew a supporting cast of 26 (`renders/characters/cast.png`), drawn sets, hand-drawn maps and a scene for every shot. The storyboard of all 52 shots is in `renders/storyboard/`. Waiting for the gate. The ★ scenes are still pictures until the poses are approved.
- 2026-12-10: The human director asked for richer elements, backgrounds and lighting, with real images only on props. Added a lighting system (lamps, rim light, shadows, sunbeams, candle glow, dust), redrew every set with more detail, textured the desks, papers and maps, and put real scans on the Noli cover, the La Solidaridad front page, the Liga booklet and a wall map. Fixed the bug that stopped the first full render. The *El filibusterismo* cover stays drawn: the free scan is a modern facsimile design, not the 1891 cover.

- 2026-12-10: The world and Philippine maps now use real coastlines (Natural Earth, public domain), and the ship routes stay on water.
- 2026-12-10: Narration recorded with ElevenLabs (Manny and Nene), cut into one file per line. The film takes its length from it: 11,010 frames, 6 minutes 7 seconds.
- 2026-12-10: Rebuilt the picture as solid 3D sets: rooms, harbor, print shop, arcade, city wall, country, shore, plaza and classroom, with real shadows, sunbeams, bright windows, blurred distance and dust. The camera travels through every shot. Papers and maps lie on a 3D desk, and name labels follow the people. The storyboard text (`board.json`) is updated.
- 2026-12-10: Manny recorded the second half of the narration again, so one voice reads the whole film. Nene's recording is kept as `media/voice/elevenlabs/N2_nene.mp3`.
- 2026-12-10: Shots melt into each other, acts are separated by a moment of black, and the camera is calmer. Added sound effects to every shot, all real recordings, with one gunshot volley when the screen goes black after "sentenced to death".
- 2026-12-10: Added music with the human director's permission: guitar in Act I (it stops for the three priests), cello in Act II, a low drone in Act IV that ends before the volley, and piano in Act V. All four recordings are CC0 or public domain. The stage 6 gate was approved the same day.
- 2026-12-10: Started the final render with `scripts/render_final.py`. It draws every shot once in 4K. From that it makes the film with sound, a 1080p copy, and one silent file per shot (asked for by the human director). The title card still says "[Section]": when the name is known, only that shot is drawn again.
- 2026-12-10: The final render took 69 minutes: 12,174 frames, 6 minutes 46 seconds. Checked: frame count, no gaps, black and silence only where planned, loudness -16.6 LUFS with a peak of -2.6 dBFS, no sound in the 52 shot files, and the same picture as the approved preview.
- 2026-12-10: The human director gave the section name, BSCS 1103. Drew the first two shots again and rebuilt the final files.
- 2026-12-11: The human director asked for the single shots again, as picture only: no captions, names, title, labels or cards. Added the `Clips` composition. The film itself did not change: the same frame is identical before and after.
- 2026-12-11: The 52 clean clips are done and checked: 4K, no sound, 12,174 frames in all, the same lengths as in the film. They replace the earlier silent clips in `renders/final/scenes/` and in the zip. Smaller 1080p copies, one zip per act, are in `renders/final/phone/`.
- 2026-12-11: Merged `kyle-branch` into `main`, on the human director's request. The approved film is in `anim/`. PrinceJorick's draft film, which was in `anim/` on `main`, moved to `anim-pj/` unchanged, with its own scripts and notes.

## Schedule (deadline 2026-12-11, hard)

| When | Work |
|------|------|
| Dec 9, tonight | Smoke test. Stage 1: shot list and fact check (gate 1a). Teammates start collecting archival images. |
| Dec 10 | Narration (gate 1b). Stages 2-3: characters. Track A: archival scenes. Stage 4: 3D scenes. |
| Dec 11 | Stage 5 (if time allows). Stage 6: sound. Stage 7: edit, render, export. |

If we fall behind, simplify the motion of the ★ scenes first. Track A always ships.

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
- **8 GB RAM.** Blender and a Remotion render at the same time may be slow. Close one while using the other.
- **Unaudited skill pack.** Audit each EL4CTEO skill before first use.
- **Script facts.** Three claims are contradicted by the sources (`docs/pilot/factcheck.md`). Stage 1 flags; the team fixes.
- **Public repo.** Keep keys and private files out of git.

## Open items

- [x] Narrator voice: ElevenLabs, Manny reads every line (decided 2026-12-10). Cut with `scripts/cut_narration.py N1 N2`.
- [ ] The script names two narrators. The team must accept one voice.
- [ ] Credit lines for the CC BY sounds go in the team's end card: see `docs/pilot/end_card.md`.
- [x] ElevenLabs free-plan terms, read 2026-12-10: no commercial use, and the title of the published video must include "elevenlabs.io".
- [x] AI disclosure: in the team's end card (2026-12-10). Draft text in `docs/pilot/end_card.md`.
- [ ] Notes on the reference video (team, optional).
- [ ] Create the Google Drive folder `frame-director-media` and share it with the team.
- [x] Update the Blender MCP add-on to match the server (`lessons.md`, 2026-12-10). Done 2026-12-10: add-on 2.3, protocol 19.
- [ ] Public-domain photos of Pepe (as a boy) and Paciano, if the team has any.
- [ ] The team checks the storyboard for historical mistakes: uniforms, the Katipunan flag and the rooms are simplified drawings, not copies of sources.
- [x] 2D or 3D characters: 2D drawings in 3D scenes (2026-12-10).
- [ ] Fact flags 1, 2 and 3 in `docs/pilot/factcheck.md`: the team decides before the voices are recorded.
- [x] Section name for the title card: BSCS 1103 (2026-12-10).
- [ ] OECD averages for the PISA chart: a person must open the OECD page, because it blocks the AI.
- [x] Head color: off-white for all four (2026-12-10, from the human director's Rizal prompt).
