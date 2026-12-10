# Overview plan: "The Accidental Radical"

A 7:30 narrative history video about José Rizal for GEd 103 (Option B), due **December 11, 2026**. This page is the short version for the whole team. The full rules are in `AGENTS.md`.

## What the video looks like

- **Drawn scenes (changed 2026-12-10):** the script's visual plan asks for old maps, photos, letters, book covers and court records. We draw them instead, with characters acting in them, in one style. Animated maps and on-screen text stay.
- **Plus a few character scenes (5-10 seconds each):** drawn 2D characters in the reference video's style, standing in 3D sets with a moving camera (Rizal, young Pepe, Paciano, Doña Teodora) in four key moments:
  - Rizal boarding the steamer in 1882
  - Paciano talking to ten-year-old Pepe
  - Rizal writing the Noli in Berlin by candlelight
  - Rizal in Dapitan
- **Sound:** two AI narrator voices, real recorded sound effects, human-made music for each act, and on-screen captions.
- **Ends at Act V.** The team adds the credits end card separately.

## Who does what

| Who | Does |
|-----|------|
| **Human director** | Approves every stage. Nothing moves forward without this approval. |
| **AI director** (Claude, in this repo) | Fact-checks the script, writes the shot list, draws the characters, animates and edits in code, renders. Picks the best option and shows the alternatives. |
| **Teammates** | Send the two voice links. Collect public-domain images and sounds, and log each one in `licenses.csv`. Review previews. |

## How it's made

```mermaid
flowchart LR
  S1[1 Brief and shot list] --> S2[2 Character design]
  S2 --> S3[3 Character poses]
  S3 --> S4[4 3D animation]
  S4 --> S5[5 3D polish]
  S1 --> A[A Archival and graphics]
  S5 --> S6[6 Sound]
  A --> S6
  S6 --> S7[7 Edit, render, export]
```

Every box ends with an approval gate. Track A runs at the same time as stages 2-5.

| Stage | What happens | Output | When |
|-------|--------------|--------|------|
| **1. Brief and shot list** | Fact-check the script. Split it into shots. Generate the narration and re-time the shots to it. | Fact check, shot list, image list, narration audio | Dec 9 night to Dec 10 morning |
| **2. Character design** | Draw the 4 characters on one shared puppet. Show front, side and back views. | Character sheets | Dec 10 |
| **3. Character poses** | Draw the extra poses the scenes need, such as sitting and writing. | Approved characters | Dec 10 |
| **A. Drawn scenes and graphics** | Storyboard first. Then the scenes with characters, maps, text cards and Act V mock-ups. | Most of the video's picture | Dec 10, in parallel |
| **4. 3D animation** | Block, then refine, the 4 character scenes. | Animated 3D scenes | Dec 10 evening |
| **5. 3D polish** | Lighting, motion blur, details. | Polished 3D scenes | Dec 11, only if time allows |
| **6. Sound** | Place the sound effects and music. Check every license. | Cue sheet, sound files | Dec 11 |
| **7. Edit, render, export** | Assemble everything with captions. Render and check. Decide the AI disclosure. | Final MP4 (4K and 1080p, 30 fps) | Dec 11 |

## Stage 1 in detail

1. **Fact check.** The AI lists every factual claim in the script and finds a source for each. Claims with no source, or that contradict each other, are flagged for the team. The AI does not rewrite the script. One flag already: the opening shows a passport reading "Jose Mercado", but the narration says the passport was "under 'Rizal'".
2. **Shot list.** The AI splits each act into shots. For each shot it records the narration lines covered, the visual (archival image, map, text or 3D scene), the images to collect, and the sound and music cues.
3. **Image list.** The AI writes `docs/pilot/assets_needed.md`, the list teammates use to collect images.
4. **Gate 1a.** The human director approves the fact check and shot list. Teammates can then start collecting images.
5. **Narration.** When the voice links arrive, the AI checks each voice tool's terms. Then the two narrator tracks are made, and every shot is re-timed to the real audio.
6. **Gate 1b.** The human director approves the narration and timing. Stage 1 is done.

**What the team needs to send for stage 1:** the two voice links. Fixes to any flagged facts are optional, but they are better made early.

## If we run out of time

Cut in this order:

1. Stage 5 polish.
2. The optional 3D scenes (Teodora's walk, the Madrid group).
3. The motion of the ★ scenes, replaced by still poses with a slow camera.

Track A always ships. It is most of the video.

## Still open

- The two voice links (team).
- The Google Drive folder `frame-director-media`, shared with the team.
- The AI disclosure, decided at the stage 7 gate.
