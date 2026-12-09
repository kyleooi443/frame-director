# Lessons

These are dated rules learned from failures. Read this file at the start of every session. Put the newest rule at the top.

Format: `- YYYY-MM-DD [stage] Rule. (What happened.)`

## Rules

- 2026-12-10 [render] In a scene that waits for preloaded models, call React's `use(promise)` on every render, never inside an `if`. (A conditional `use(ready)` changed the hook order when React replayed the component, so some render tabs failed with React error #520 wrapping #467, "rendered more hooks".)
- 2026-12-10 [maps] Smooth every animated map route with a spline and check it with `check_route()` in `scripts/build_maps.py` before rendering. (Straight segments between towns sent Teodora's walk across Laguna de Bay, and a Catmull-Rom tangent bulged the voyage line onto Sri Lanka.)
- 2026-12-10 [render] Stop a background render by its PID, not with `pkill -f "remotion render ..."`. (The pattern also matched the shell that ran it, which killed the follow-up command; exit code 144.)
- 2026-12-10 [render] Load every `.glb` once at module level, inside one `delayRender` (see `anim/src/scenes/Stage3D.tsx`). Never release a `delayRender` in the same tick as a React state update. (The per-scene hook released its hold before React committed the loaded models, so some render tabs captured black frames at the start of every 3D shot: the "flicker" after Burgos and after Act III.)
- 2026-12-10 [setup] On the Linux edit machine (AMD iGPU), render Remotion three.js with `--gl=vulkan` (`swangle` also works, slower). `angle` fails there with "THREE.WebGLRenderer: Error creating WebGL context". `anim/remotion.config.ts` picks the backend by platform.
- 2026-12-09 [setup] Render Remotion with `--gl=angle` (set in `anim/remotion.config.ts`). (With Chrome's default GL backend, renders on the Mac hung at "Waiting for root component to load": the first frame never drew.)
- 2026-12-10: React `use(promise)` suspends once on a promise it has not seen, even one that is already resolved. On the first 3D shot of each render tab, that suspension captured 1-3 black frames. Rule: mark a preload promise `{status: 'fulfilled', value}` when it resolves, so `use()` returns at once. After any render, run the flicker check on the full video.
