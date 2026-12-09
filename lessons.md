# Lessons

These are dated rules learned from failures. Read this file at the start of every session. Put the newest rule at the top.

Format: `- YYYY-MM-DD [stage] Rule. (What happened.)`

## Rules

- 2026-12-10 [setup] On the Linux edit machine (AMD iGPU), render Remotion three.js with `--gl=vulkan` (`swangle` also works, slower). `angle` fails there with "THREE.WebGLRenderer: Error creating WebGL context". `anim/remotion.config.ts` picks the backend by platform.
- 2026-12-09 [setup] Render Remotion with `--gl=angle` (set in `anim/remotion.config.ts`). (With Chrome's default GL backend, renders on the Mac hung at "Waiting for root component to load": the first frame never drew.)
