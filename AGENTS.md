# AGENTS.md: frame-director

Every AI agent working in this repo reads this file first. Then it reads `PROGRESS.md` and `lessons.md`.

## 1. Goal

Make a high-quality animated video using Blender driven by AI through MCP, plus other tools.

- **Quality bar:** "The Gulf Wars [No AI]" by the Historically channel: https://www.youtube.com/watch?v=W-ESFApYxvA
- Agents cannot watch the video. The team describes what to match. All four areas are in scope: visual look, narration, pacing and editing, maps and titles. The descriptions are still to come (see `PROGRESS.md`).
- **Title conflict:** the reference says "No AI", and our pipeline is AI-assisted. How we disclose AI use is still undecided. Publishing is blocked until it is decided.

## 2. Current project

| Item | Decision (2026-12-09) |
|------|------------------------|
| Pilot topic | A short video about José Rizal, the national hero of the Philippines |
| Pilot length | 60-90 seconds |
| Full video length | Decide after the pilot |
| Pilot deadline | 2026-12-11 |
| Character style | Stylized |
| Team machines | Mac and Windows. Scripts must run on both. |
| Budget | Free tools only. No paid APIs, credits or subscriptions. |
| AI disclosure | Decide later. Blocks publishing. |

## 3. Pipeline

One orchestrator skill (`skills/frame-director/SKILL.md`) acts as the director. It runs these stages in order, with a human approval gate after each one:

1. Brief and shot list
2. Character mockups: model sheets (front, side, back)
3. Character models: image-to-3D, clean-up, rig, test pose
4. Animation in Blender, blocking first
5. Polish: motion blur, lighting, movement polish, small details, textures, environment details
6. Sound: real recordings, never generated
7. Render, edit, export

**Chain rule:** the approved output of stage N is the input of stage N+1.

**Gate rule:** never start stage N+1 until a human has explicitly approved stage N in this conversation, and that approval is recorded in `approvals.jsonl`. Silence, "looks fine?" or "probably" is not approval.

## 4. Decisions so far

- Repo name: frame-director. The GitHub repo `kyleooi443/frame-director` exists, is empty and is **public**.
- A human approval gate after every stage.
- Once a character is approved, lock it as a rigged `.blend` asset. Never regenerate a character per shot.
- Render test stills and low-sample previews before any full render.
- Start with a 60-90 second pilot, not the full video.
- Sound effects: real recordings only, with source and license logged. No generated sound effects.

## 5. Rules for agents

1. Explain things simply, step by step. The team is new to this pipeline.
2. Do not install anything, or call a paid API, without asking first. This includes the Blender MCP tools `generate_3d`, `generate_image`, `generate_video` and `generate_gaussian_world`: they may cost money or credits.
3. Never invent facts, sources or tool features. If unsure, say so and verify. Every historical fact in the script needs a source.
4. Commit locally in small commits. Do not push. Do not add Co-Authored-By or "generated with" lines.
5. Keep secrets, API keys, large renders and Blender caches out of the repo. The GitHub repo is public.
6. Check the license of every asset and sound. Log each one in `licenses.csv` before using it.
7. Stop at every gate. Do not advance a stage without explicit human approval.
8. When something fails, add a dated rule to `lessons.md`.

## 6. Working with Blender through MCP

- Only one Blender MCP instance can run at a time.
- Save the `.blend` before running MCP code: it runs arbitrary Python in Blender.
- The first command after connecting sometimes errors. Retry once. If it fails again, stop and report.
- Blender MCP is strong at setup (keyframes, cameras, lights) and weak at hand-tuned animation.
- It cannot sculpt. Make character meshes outside Blender and import them.
- Agents see stills, not motion. Review animation with contact sheets (`scripts/contact_sheet.py`): every Nth frame in a grid.
- Relight in a separate pass, with geometry and camera animation frozen.

## 7. Prompt rules

- Structure prompts as: subject, action, environment, camera, lighting, style.
- Do not write generic phrases like "cinematic lighting". Name the light: its direction, color and softness.
- Describe materials, not effects ("worn wool coat, matte", not "realistic look").
- Be careful with negative instructions. Say what you want instead of what you do not want.
- Ask for one object at a time.
- For image and model generation, show 2-3 options and let the human choose.

## 8. Repo layout

| Path | Tracked in git? | Contents |
|------|-----------------|----------|
| `docs/` | yes | Research, brief, shot list, script |
| `skills/frame-director/` | yes | Orchestrator and stage runbooks |
| `scripts/` | yes | Python helpers (standard library unless approved) |
| `approvals.jsonl` | yes | Approval ledger |
| `licenses.csv` | yes | Source and license log |
| `media/` | no | `.blend` files, models, images, audio |
| `renders/` | no | Frames, previews, final video |

Big files are not in git. They are identified by sha256 in `approvals.jsonl`. Where the team shares them is an open question.

## 9. Environment found on the first Mac (2026-12-09)

- macOS with Blender 5.2.0.
- Blender MCP: `uvx blender-mcp`, version 2.0.0, by Siddharth Ahuja (ahujasid). It is already configured in Claude Code.
- Skill pack: EL4CTEO/blender-skills v1.3.3, already installed as the `blender-agent-skills` plugin. Nobody has audited it yet. Some of its skills describe Blender 5.3 APIs, and this Mac runs 5.2.0.
- ffmpeg is installed. Pillow is not.
- Windows machines: not checked yet.
