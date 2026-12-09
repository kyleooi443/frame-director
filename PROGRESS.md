# Progress

**Current stage:** 0: setup and smoke test. Stage 1 (brief) has not started.
**Last updated:** 2026-12-09

## Done

- 2026-12-09: Answered the open questions (see `AGENTS.md` section 2).
- 2026-12-09: Created the repo scaffold and committed it locally.
- 2026-12-09: Chose Blender for elements and three.js for animation. Updated `AGENTS.md`, the skill and the stage runbooks.

## Next

**Setup only for now (team decision, 2026-12-09).** Do not start or finalize any stage. The team will send a new script and plan. Wait for them.

1. Run the one-hour smoke test.
2. Answer the remaining open questions below.
3. Wait for the team's script and plan before starting stage 1.

## Risks

- **Deadline.** The pilot is due 2026-12-11, two days after setup. Seven gated stages, on tools nobody has tested yet, with free tools only, is very tight. The team needs to decide what to cut. Possible cuts: fewer shots, one character, or more maps and titles in place of character animation.
- **Untested tools.** Every tool in `docs/RESEARCH.md` is untested by us.
- **Unaudited skill pack.** EL4CTEO/blender-skills was installed before anyone read it. Some of its skills mention Blender 5.3, and this Mac runs 5.2.0.
- **Render quality.** three.js renders in real time. Lighting and motion blur will be weaker than Blender's Cycles unless post-processing closes the gap.
- **Public repo.** The GitHub repo is public. Keep keys and private files out of git.

## Open questions

- [ ] Describe what to match from the reference video: visual look, narration, pacing and editing, maps and titles. Needed before the stage 1 gate.
- [ ] Narration: who records it, and in which language? An AI voice would count as AI use for the disclosure.
- [ ] AI disclosure: how do we disclose? This blocks publishing, not production.
- [ ] Windows machines: which Blender version? Which GPU? (Local image generation and Hunyuan3D need a capable GPU.)
- [ ] Where do large files live (`.blend` files, models, audio)? They are not in git. Options: a shared drive or Git LFS (an install, so ask first).
- [ ] Blender connector: keep ahujasid's MCP (already configured) or try the official Blender Lab connector? Only one can run at a time.
- [ ] Skill pack: keep EL4CTEO/blender-skills (already installed) or switch to roble3/cc-blender-skill? Pick one, not both.
- [ ] Will the video be monetized? This decides whether NC-licensed sounds can be used.
- [ ] Approve creating `anim/` and installing three.js and Remotion (`@remotion/three`) with npm. This is an install.
- [ ] Remotion license: confirm the team qualifies for the free license.
- [ ] Frame rate and resolution for the pilot (for example 24 or 30 fps, 1920x1080).
- [ ] Does the team want the frame-director skill loaded by Claude Code automatically? Claude Code loads project skills from `.claude/skills/`, not `skills/`.
