# Track A: Archival and graphics (parallel with stages 2-5)

**Trigger:** stage 1 is approved.

This track is most of the video. It always ships, even if the 3D scenes are cut.

## Inputs

- The approved shot list, narration timing and `docs/pilot/assets_needed.md` from stage 1.

## Outputs

- `media/archival/<act>/`: collected images. Each file has a row in `licenses.csv`.
- `anim/src/archival/`: one Remotion component per archival shot: slow zoom or pan over an image, timed to the narration.
- `anim/src/maps/`: animated maps from Natural Earth data. Examples: the Laguna map with the red Calamba-Santa Cruz line, the Singapore-Suez-Barcelona-Madrid route, the Dapitan locator.
- `anim/src/text/`: title card, date cards ("December 30, 1896 • Bagumbayan"), document highlights, the closing line "Verification is civic work."
- `anim/src/actv/`: our own phone-feed mock-ups with paraphrased hoax claims and no real accounts; a PISA chart drawn from published data, with the source on screen; the split-screen comparison.
- Recreated graphics where the script asks for one, such as the Viola loan ledger, labeled as a recreation.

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
