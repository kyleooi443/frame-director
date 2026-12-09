# frame-director

An AI-assisted pipeline for "The Accidental Radical", a 7:30 narrative history video about José Rizal (GEd 103, Option B). The script's archival visuals come first, with drawn 2D characters standing in 3D scenes at a few key moments. The characters are drawn in code. Blender, driven through MCP, makes solid props when needed. three.js and Remotion animate, edit and render. An AI director skill runs the stages, and a human approves each gate.

## Where things are

| Path | What it is |
|------|------------|
| `AGENTS.md` | Full project context and the rules every AI agent must follow. Read it first. |
| `CLAUDE.md` | Points Claude Code at `AGENTS.md`. |
| `PROGRESS.md` | Current stage, schedule, open items, risks. |
| `script/` | The team's script. |
| `lessons.md` | Dated rules learned from failures. |
| `approvals.jsonl` | One line per approved artifact: stage, path, sha256, date. |
| `licenses.csv` | Source and license of every asset and sound we use. |
| `docs/PLAN.md` | Overview plan for the team: stages, who does what, schedule. Start here. |
| `docs/characters/prompts.md` | Character style and build prompts. |
| `docs/RESEARCH.md` | Research on tools and patterns, with links. |
| `.claude/skills/frame-director/SKILL.md` | The orchestrator: stage order, gate rule, chain rule. |
| `.claude/skills/frame-director/stages/` | One runbook per stage. |
| `scripts/` | Helper scripts (stubs for now). |
| `anim/` | The Remotion and three.js project. |
| `media/`, `renders/` | Large files. Kept out of git, shared through Google Drive. |

## Stages

1. Brief and shot list: fact check, then narration
2. Character blockout (front, side, back)
3. Character poses: the extra drawings each scene needs
4. 3D animation in three.js, blocking first
5. 3D polish
6. Sound: real sound effects, human-made music
7. Edit, render, export in Remotion

Track A (archival images, maps, text) runs in parallel with stages 2-5.

## Status

See `PROGRESS.md`.
