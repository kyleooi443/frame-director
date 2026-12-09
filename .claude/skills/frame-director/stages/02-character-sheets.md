# Stage 2: Character mockups (model sheets)

**Trigger:** stage 1 is approved.

## Inputs

- The approved shot list's character list.
- Reference images for each real person (for example, historical photos of Rizal). Each image has its source and license logged in `licenses.csv`.

## Outputs

- Per character, in `media/characters/<name>/`: front, side and back views. Neutral pose (A-pose or T-pose), plain background, the same outfit and proportions in every view.
- `docs/pilot/prompts.md`: the exact prompt, tool and settings used for each image.

## Tools (not tested yet)

- ComfyUI through its MCP (https://comfy.org/mcp). It runs locally for free, but it needs a capable GPU.
- Free tools only. Ask before any paid service or credit use.

## STOP conditions

Stop and ask the human when:

- The views disagree with each other: costume, proportions, hair or face.
- A reference image's source or license is unknown.
- A tool asks for payment, credits or an API key.
- There is no machine that can run image generation.

## Checklist

- [ ] One character at a time.
- [ ] Prompt order: subject, action, environment, camera, lighting, style. Describe materials, not effects.
- [ ] Make 2-3 options per character. Let the human pick one.
- [ ] Generate the front, side and back views for the picked option.
- [ ] Compare the three views side by side for consistency.
- [ ] Log every prompt in `docs/pilot/prompts.md`.

## Human gate

Show each character's three views side by side. Ask: "Approve stage 2?" On approval, add every sheet image to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
