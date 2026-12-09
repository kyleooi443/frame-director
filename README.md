# frame-director

An AI-assisted pipeline for making a high-quality animated video. Blender, driven through MCP, makes the characters, props and environments. three.js animates them in code. A "director" skill runs seven stages in order, and a human approves each stage before the next one starts.

First target: a 60-90 second pilot about José Rizal, made with stylized characters.

## Where things are

| Path | What it is |
|------|------------|
| `AGENTS.md` | Full project context and the rules every AI agent must follow. Read it first. |
| `CLAUDE.md` | Points Claude Code at `AGENTS.md`. |
| `PROGRESS.md` | Current stage, what is done, open questions, risks. |
| `lessons.md` | Dated rules learned from failures. |
| `approvals.jsonl` | One line per approved artifact: stage, path, sha256, date. |
| `licenses.csv` | Source and license of every asset and sound we use. |
| `docs/RESEARCH.md` | Research on tools and patterns, with links. |
| `.claude/skills/frame-director/SKILL.md` | The orchestrator: stage order, gate rule, chain rule. |
| `.claude/skills/frame-director/stages/` | One runbook per stage. |
| `scripts/` | Helper scripts (stubs for now). |
| `anim/` | The three.js project (not created yet). |
| `media/`, `renders/` | Large files. Kept out of git. |

## The seven stages

1. Brief and shot list
2. Character mockups (model sheets: front, side, back)
3. Character models in Blender (image-to-3D, clean-up, rig, test pose, `.glb` export)
4. Animation in three.js, blocking first
5. Polish in three.js (lighting, motion blur, movement, environment details)
6. Sound (real recordings only, every license logged)
7. Render frame by frame, edit, export

## Status

Scaffold only. Nothing in the pipeline has been run yet. See `PROGRESS.md`.
