# Lessons

These are dated rules learned from failures. Read this file at the start of every session. Put the newest rule at the top.

Format: `- YYYY-MM-DD [stage] Rule. (What happened.)`

## Rules

- 2026-12-10 [3D] Never let two surfaces share a plane: keep paths at least 1 cm above the ground and give overlapping wall pieces different depths; spin repeating parts (fan blades) slowly enough that each moves well under its own spacing per frame. (The Calamba cross path, a classroom pillar edge and the ceiling fan flickered in the render; a second-difference heatmap over 12 frames found all three.)
- 2026-12-10 [render] On the Linux edit machine, render the full film with `--concurrency=2` and nothing else running. (At the default concurrency the heavier three.js sets lost the WebGL context after 2.4 minutes; a render beside still renders was killed for memory, exit 137.)
- 2026-12-10 [remotion] Give every `<Sequence>` that holds a scene an explicit `durationInFrames`. (Without one, `useVideoConfig().durationInFrames` inside it is the whole shot's length, so the `useDolly` cameras in the second half of split shots stopped halfway and the library shot never reached Pepe.)
- 2026-12-10 [puppet] In front view, `talk()` lifts the arm out sideways into whoever stands beside the figure: in front view use a head motion, not `talk()`. (Rizal at the head of the Liga table seemed to pat a member's head.)
- 2026-12-10 [puppet] A front-view arm raised overhead ends behind the big head and reads as a hand on the head: avoid overhead gestures on the drawn puppet, or check a still first. (Bonifacio's raised arm in A4-5 looked like he was scratching his head.)
- 2026-12-10 [render] When a preloaded promise resolves, mark it `{status: 'fulfilled', value}` so React's `use()` returns at once. After every full render, run the flicker check. (`use()` suspends once on a promise it has not tracked, even a resolved one, so the first 3D shot of each render tab captured 1-3 black frames at 0:04.)
- 2026-12-10 [render] In a scene that waits for preloaded models, call React's `use(promise)` on every render, never inside an `if`. (A conditional `use(ready)` changed the hook order when React replayed the component, so some render tabs failed with React error #520 wrapping #467, "rendered more hooks".)
- 2026-12-10 [maps] Smooth every animated map route with a spline and check it with `check_route()` in `scripts/build_maps.py` before rendering. (Straight segments between towns sent Teodora's walk across Laguna de Bay, and a Catmull-Rom tangent bulged the voyage line onto Sri Lanka.)
- 2026-12-10 [render] Stop or wait on a background render by the PID that `$!` gives, never with `pkill -f` or `pgrep -f "remotion render ..."`. (The pattern also matched the shell that ran it: `pkill` killed the follow-up command, exit code 144, and a `pgrep` waiter either never ended or ended at once, so the checks ran on the old file.)
- 2026-12-10 [render] Load every `.glb` once at module level, inside one `delayRender` (see `anim/src/scenes/Stage3D.tsx`). Never release a `delayRender` in the same tick as a React state update. (The per-scene hook released its hold before React committed the loaded models, so some render tabs captured black frames at the start of every 3D shot: the "flicker" after Burgos and after Act III.)
- 2026-12-10 [setup] On the Linux edit machine (AMD iGPU), render Remotion three.js with `--gl=vulkan` (`swangle` also works, slower). `angle` fails there with "THREE.WebGLRenderer: Error creating WebGL context". `anim/remotion.config.ts` picks the backend by platform.
- 2026-12-09 [setup] Render Remotion with `--gl=angle` (set in `anim/remotion.config.ts`). (With Chrome's default GL backend, renders on the Mac hung at "Waiting for root component to load": the first frame never drew.)
- 2026-12-10 [blender-mcp] `uvx blender-mcp` is not pinned. It pulled the `mcp-for-blender` 2.5.2 server, which rejects the installed add-on v2.0 (add-on protocol 16, server expects 19). Run `get_addon_status` first in every Blender session, and keep the add-on and the server on matching versions.
