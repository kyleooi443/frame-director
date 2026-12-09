# Research

Research from December 2026. Unless the section "Verified on our machines" says otherwise, **nothing here has been installed or tested by us**. Treat every claim as "reported" until a smoke test confirms it.

## Reference video

- "The Gulf Wars [No AI]" by Historically: https://www.youtube.com/watch?v=W-ESFApYxvA
- AI agents cannot watch it. The team must describe what to match.

## Blender connectors (MCP)

### Official Blender Lab connector (April 2026)

- https://blender.org/lab/mcp-server/
- Needs Blender 4.2+ and Claude Desktop.
- Best for reading, auditing and changing existing scenes.

### Community: ahujasid/blender-mcp

- https://github.com/ahujasid/blender-mcp
- Better for building from scratch.
- Pulls assets from Poly Haven, Sketchfab, Hyper3D Rodin and Hunyuan3D.

### Shared limits

- Only one Blender MCP instance can run at a time.
- The first command after connecting sometimes errors. Retry.
- It runs arbitrary Python. Save the `.blend` first.
- Strong at setup (keyframes, cameras, lights). Weak at hand-tuned animation.
- Cannot sculpt. Make character meshes outside Blender and import them.
- Agents see stills, not motion. Review animation with contact sheets (every Nth frame in a grid).

## Blender skill packs (pick one, not both)

- roble3/cc-blender-skill: 30 skills, works with ahujasid's MCP.
- EL4CTEO/blender-skills: 28 skills, needs Blender 5.2 LTS or newer.
- Read each SKILL.md and script before installing.

## Character pipeline

- Character sheets: ComfyUI MCP: https://comfy.org/mcp
- Image-to-3D: Tripo, Meshy, Hunyuan3D, Rodin. Feeding 2-4 views improves consistency. Tripo and Meshy auto-rig.
- Mixamo reportedly has no API, so downloads are manual.

## Maps, titles, editing

- After Effects MCPs: dha-aa/ae-motion, kumoproductions/mcp-aftereffects.
- Remotion agent skills: https://www.remotion.dev/docs/agents/skills
- DaVinci Resolve MCPs. Listings disagree on whether the free version of Resolve works. Test first.

## Blender for elements, three.js for animation (chosen 2026-12-09)

These notes come from general knowledge of the tools. We have not tested them.

- Blender's glTF exporter writes `.glb` files with meshes, materials (Principled BSDF with image textures), skinning, shape keys (as morph targets) and actions (as named animations).
- three.js loads them with `GLTFLoader` and plays the animations with `AnimationMixer`.
- Animation tracks bind to bones by name. A clip from another file plays only if the bone names match.
- Remotion's `@remotion/three` package renders three.js (React Three Fiber) scenes frame by frame to video. Check Remotion's license terms for our team.
- Alternative renderer: HyperFrames (HTML rendered to video). Its skills are installed in Claude Code on the first Mac. We have not evaluated it.
- Trade-offs:
  - three.js renders in real time. It has no path tracing like Blender's Cycles, so soft light and shadows take more work.
  - Motion blur needs post-processing.
  - Character acting still has to be made in Blender or come from Mixamo. three.js only plays the clips back.

## Sound

- Freesound MCP servers.
- Clipwing's real-sfx scripts.
- Log the source and license of every file.

## Orchestrator patterns to copy

- fibuladev/robotiko-v2: stage runbooks (trigger, inputs, STOP conditions, checklist), a `lessons.md` of dated failure rules, an approval ledger with file hashes, three human gates.
- SallyRS/video-director: nothing is animated until stills are approved; choose among 2-3 options; Python render checks.
- adityaraj0421/ai-film-production: approval-gated stages.

## Prompt rules that recurred

- Structure prompts as subject, action, environment, camera, lighting, style.
- Avoid generic "cinematic lighting".
- Describe materials, not effects.
- Be careful with negative instructions.
- Relight in a separate pass, with geometry and camera animation frozen.
- Ask for one object at a time.

## How the "free tools only" decision affects this list

These notes are not verified. Check each one before relying on it.

- After Effects is paid, so the After Effects MCPs are out for now. Remotion or Blender itself are the candidates for maps and titles. Check Remotion's license terms for our team.
- Tripo, Meshy and Rodin are commercial services. Check whether a free tier exists and what its license allows before using one. Hunyuan3D has open model weights, but running it locally needs a strong GPU. We have not checked our machines' GPUs.
- ComfyUI runs locally for free, but image generation needs a capable GPU.
- DaVinci Resolve has a free version. Whether its MCPs work with it is unverified.
- Freesound is free to use with an account. Each sound has its own Creative Commons license: CC-BY needs credit, and NC licenses forbid commercial use.

## Verified on our machines

### Mac, checked 2026-12-09

- Blender 5.2.0 at `/Applications/Blender.app`.
- Claude Code has a `blender` MCP server configured globally: `uvx blender-mcp`, package version 2.0.0, author Siddharth Ahuja. The package's homepage now points to https://github.com/ahujasid/mcp-for-blender. The repo may have been renamed. Not verified.
- This server's tools include `execute_blender_code`, `get_scene_info`, `look`, `search_assets`, `import_asset`, `generate_3d`, `generate_image`, `generate_video`, `generate_gaussian_world` and `disable_telemetry`. Its own instructions say generation may cost money or credits.
- The EL4CTEO/blender-skills pack v1.3.3 is installed as the Claude Code plugin `blender-agent-skills`. It was not audited before install. Some of its skills mention Blender 5.3.
- ffmpeg at `/opt/homebrew/bin/ffmpeg`. Python 3.15.2. Pillow is not installed.
- Node.js v26.13.0, npm 11.20.0.
- The GitHub repo `kyleooi443/frame-director` exists and is public (the API answers without login). It has no branches.

### Windows

- Not checked yet.
