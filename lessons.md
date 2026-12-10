# Lessons

These are dated rules learned from failures. Read this file at the start of every session. Put the newest rule at the top.

Format: `- YYYY-MM-DD [stage] Rule. (What happened.)`

## Rules

- 2026-12-10 [drawing] Do not use SVG pixel filters (`feDisplacementMap`, `feTurbulence`) on the characters: edges get ragged and soft, and rendering is slow. Bend the path points instead (`wobble` in `anim/src/characters/ink.tsx`).
- 2026-12-09 [setup] Render Remotion with `--gl=angle` (set in `anim/remotion.config.ts`). (With Chrome's default GL backend, renders on the Mac hung at "Waiting for root component to load": the first frame never drew.)
- 2026-12-10 [blender-mcp] `uvx blender-mcp` is not pinned. It pulled the `mcp-for-blender` 2.5.2 server, which rejects the installed add-on v2.0 (add-on protocol 16, server expects 19). Run `get_addon_status` first in every Blender session, and keep the add-on and the server on matching versions.
- 2026-12-10 [three.js] React Three Fiber's default camera looks at the origin, so setting only its `position` does not aim it. Move the subject to the origin, or aim the camera explicitly.
