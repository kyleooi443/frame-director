# Track A: Archival and graphics (parallel with stages 2-5)

**Trigger:** stage 1 is approved.

This track is most of the video. It always ships, even if the 3D scenes are cut.

## Inputs

- The approved shot list, narration timing and `docs/pilot/assets_needed.md` from stage 1.

## Outputs

- `anim/src/film/shots.json`: the approved shot list as data. `Film.tsx` turns it into the timeline, with captions. Until the narration exists, each shot's length is an estimate at 130 words a minute.
- `anim/src/film/graphics.tsx` and `actv.tsx`: the drawn graphics. A drawn document that looks real carries the label "Illustration". Phone feeds show no real app, account or post.
- `anim/src/film/parts.tsx`: paper, stamps, handwriting and `Archival`, the slow zoom over a photo.
- `media/images/<short name>`: the photos. `VISUALS` in `Film.tsx` lists the short names. A missing file shows an "IMAGE NEEDED" card. Every file has a row in `licenses.csv`.
- Maps, drawn from Natural Earth data: the route to Madrid, the route of the *Noli*, the Dapitan locator, and the red line from Calamba to Santa Cruz.

To review an act: `cd anim && npx remotion still FilmSheet ../renders/tests/act1.png --scale=1 --props='{"act":"Act I","at":0.8}'`.

## Who does what

- **Teammates:** collect images from Wikimedia Commons, the National Historical Commission of the Philippines and the Biblioteca Nacional de España. Use only files marked public domain, CC0 or CC-BY. Log the URL, author and license in `licenses.csv`. Put the files in the Google Drive folder.
- **AI director:** builds the Remotion components, times them to the narration and makes contact sheets.

## STOP conditions

Stop and ask the human when:

- An image's license is unclear, or it is NC or ND.
- No public-domain image exists for a shot. Propose a recreated graphic or a map instead.
- A graphic would show a real social media account or copy a real post.
- The PISA numbers cannot be traced to a published source.

## Checklist

- [ ] Work in story order, so the edit can start early.
- [ ] Captions follow the narration text exactly.
- [ ] Contact sheet per act.

## Human gate

Show the contact sheets per act and the license rows. Ask: "Approve track A?" On approval, add the components and images to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
