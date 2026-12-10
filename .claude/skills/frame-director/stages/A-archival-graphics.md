# Track A: Drawn scenes and graphics (parallel with stages 2-5)

**Trigger:** stage 1 is approved.

This track is most of the video. Since 2026-12-10 the shots that were planned as photos are drawn scenes with characters.

## Inputs

- The approved shot list, narration timing and `docs/pilot/assets_needed.md` from stage 1.

## Outputs

- `anim/src/film/shots.json`: the approved shot list as data. `Film.tsx` turns it into the timeline, with captions. Until the narration exists, each shot's length is an estimate at 130 words a minute.
- `anim/src/film/graphics.tsx` and `actv.tsx`: the drawn graphics. A drawn document that looks real carries the label "Illustration". Phone feeds show no real app, account or post.
- `anim/src/film/parts.tsx`: paper, stamps and handwriting.
- `anim/src/film/scenes1.tsx` and `scenes2.tsx`: the drawn scenes with characters. `anim/src/look/Scene.tsx` holds the sets: walls, windows, landscapes, floors, boxes and the camera. `anim/src/characters/People.tsx` holds the supporting cast.
- `anim/src/film/maps.tsx`: the hand-drawn maps and their routes.
- `anim/src/film/board.json`: the storyboard, with one line of action per shot and the moment its picture is taken.

To make the storyboard: `sh scripts/storyboard.sh`. It writes one page per act to `renders/storyboard/`. To make the cast sheet: `cd anim && npx remotion still CastSheet ../renders/characters/cast.png`.

To review an act: `cd anim && npx remotion still FilmSheet ../renders/tests/act1.png --scale=1 --props='{"act":"Act I","at":0.8}'`.

## Who does what

- **Teammates:** check the storyboard against what they know of the history, and report mistakes.
- **AI director:** draws the scenes, times them to the narration and makes the storyboard. Every portrait used for a likeness has a row in `licenses.csv`.

## STOP conditions

Stop and ask the human when:

- The license of a reference portrait is unclear, or it is NC or ND.
- A scene would show two real people meeting, and no source says they met. Put one of them on a card instead.
- A graphic would show a real social media account or copy a real post.
- The PISA numbers cannot be traced to a published source.

## Checklist

- [ ] Work in story order, so the edit can start early.
- [ ] Captions follow the narration text exactly.
- [ ] Storyboard page per act, with no figure's face covered by a label or a card.

## Human gate

First show the cast sheet and the storyboard, and ask: "Approve the cast and the storyboard?" Then show the low-resolution film and the license rows, and ask: "Approve track A?" On each approval, add the components and images to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
