# Lessons

These are dated rules learned from failures. Read this file at the start of every session. Put the newest rule at the top.

Format: `- YYYY-MM-DD [stage] Rule. (What happened.)`

## Rules

- 2026-12-10 [sound] Download from Wikimedia Commons slowly: one file every 12 seconds, and skip a file it refuses. (After about 20 files it answered "429 Too many requests". Six of the 50 sounds never arrived: two printing presses, a steam engine, typing, birdsong and shaken coins. Other recordings stand in for them.)
- 2026-12-10 [sound] Render the `Soundtrack` composition to check sound: it takes one minute, because it draws no picture. (A WAV render of `Film` still drew every 3D frame and did not finish in ten minutes.)
- 2026-12-10 [3D] A window must glow at about 1.2, not 3: above that, the bloom and the sunbeams wash out the faces in front of it. (The first print shop, palace and lecture room were white.)
- 2026-12-10 [3D] Do not put a `Cutout` inside a moved group: it turns toward the camera from its own position, so in a group it turns the wrong way and looks thin. (Terrero and Rizal in shot 3.6.)
- 2026-12-10 [3D] Metal without surroundings to reflect looks brown or black. Keep `metal` under 0.2 for gold and brass. (The coins in shot 2.3.)
- 2026-12-10 [assets] Look at a scan before using it as a period prop. (The Commons "El Filibusterismo facsimile cover" is a modern design, and the trial title page is from a 1913 printing: neither belongs in an 1891 or 1896 scene.)
- 2026-12-10 [render] Render 4K with `--concurrency=1`. (Measured on 60 frames: one browser tab took 13 s, two took 13-26 s, four took 93 s. The Mac has 8 GB of memory.)
- 2026-12-10 [render] Render the whole film once at low resolution before calling it ready; stills miss errors on other frames. Use `--scale=0.5`: a scale that gives a fractional height, such as 0.3333, fails. (The first full render stopped because a very small number was written as `1e-15`, which the path reader in `ink.tsx` took for a command.)
- 2026-12-10 [drawing] Do not use SVG pixel filters (`feDisplacementMap`, `feTurbulence`) on the characters: edges get ragged and soft, and rendering is slow. Bend the path points instead (`wobble` in `anim/src/characters/ink.tsx`).
- 2026-12-09 [setup] Render Remotion with `--gl=angle` (set in `anim/remotion.config.ts`). (With Chrome's default GL backend, renders on the Mac hung at "Waiting for root component to load": the first frame never drew.)
- 2026-12-10 [blender-mcp] `uvx blender-mcp` is not pinned. It pulled the `mcp-for-blender` 2.5.2 server, which rejects the installed add-on v2.0 (add-on protocol 16, server expects 19). Run `get_addon_status` first in every Blender session, and keep the add-on and the server on matching versions.
- 2026-12-10 [three.js] React Three Fiber's default camera looks at the origin, so setting only its `position` does not aim it. Move the subject to the origin, or aim the camera explicitly.

## Rules from PrinceJorick's draft film (`anim-pj/`)

- 2026-12-11 [edit] Keep every on-screen text inside a safe frame of 96 px from the left and right edges and 54 px from the top and bottom. Anchor long labels by their left or right edge, not their centre, and keep corner tags apart (credit and recreation top left, year tag top right). Use dark ink for labels over bright sky. (Centred location labels such as "La Liga Filipina · Tondo" ran off the left edge, the recreation tag sat on the year tag, and a caption was cut at the bottom of the frame.)
- 2026-12-10 [3D] Never let two surfaces share a plane: keep paths at least 1 cm above the ground and give overlapping wall pieces different depths; spin repeating parts (fan blades) slowly enough that each moves well under its own spacing per frame. (The Calamba cross path, a classroom pillar edge and the ceiling fan flickered in the render; a second-difference heatmap over 12 frames found all three.)
- 2026-12-10 [render] On the Linux edit machine, render the full film with `--concurrency=2` and nothing else running. (At the default concurrency the heavier three.js sets lost the WebGL context after 2.4 minutes; a render beside still renders was killed for memory, exit 137.)
- 2026-12-10 [remotion] Give every `<Sequence>` that holds a scene an explicit `durationInFrames`. (Without one, `useVideoConfig().durationInFrames` inside it is the whole shot's length, so the `useDolly` cameras in the second half of split shots stopped halfway and the library shot never reached Pepe.)
- 2026-12-10 [puppet] In front view, `talk()` lifts the arm out sideways into whoever stands beside the figure: in front view use a head motion, not `talk()`. (Rizal at the head of the Liga table seemed to pat a member's head.)
- 2026-12-10 [puppet] A front-view arm raised overhead ends behind the big head and reads as a hand on the head: avoid overhead gestures on the drawn puppet, or check a still first. (Bonifacio's raised arm in A4-5 looked like he was scratching his head.)
- 2026-12-10 [render] When a preloaded promise resolves, mark it `{status: 'fulfilled', value}` so React's `use()` returns at once. After every full render, run the flicker check. (`use()` suspends once on a promise it has not tracked, even a resolved one, so the first 3D shot of each render tab captured 1-3 black frames at 0:04.)
- 2026-12-10 [render] In a scene that waits for preloaded models, call React's `use(promise)` on every render, never inside an `if`. (A conditional `use(ready)` changed the hook order when React replayed the component, so some render tabs failed with React error #520 wrapping #467, "rendered more hooks".)
- 2026-12-10 [maps] Smooth every animated map route with a spline and check it with `check_route()` in `anim-pj/scripts/build_maps.py` before rendering. (Straight segments between towns sent Teodora's walk across Laguna de Bay, and a Catmull-Rom tangent bulged the voyage line onto Sri Lanka.)
- 2026-12-10 [render] Stop or wait on a background render by the PID that `$!` gives, never with `pkill -f` or `pgrep -f "remotion render ..."`. (The pattern also matched the shell that ran it: `pkill` killed the follow-up command, exit code 144, and a `pgrep` waiter either never ended or ended at once, so the checks ran on the old file.)
- 2026-12-10 [render] Load every `.glb` once at module level, inside one `delayRender` (see `anim-pj/src/scenes/Stage3D.tsx`). Never release a `delayRender` in the same tick as a React state update. (The per-scene hook released its hold before React committed the loaded models, so some render tabs captured black frames at the start of every 3D shot: the "flicker" after Burgos and after Act III.)
- 2026-12-10 [setup] On the Linux edit machine (AMD iGPU), render Remotion three.js with `--gl=vulkan` (`swangle` also works, slower). `angle` fails there with "THREE.WebGLRenderer: Error creating WebGL context". `anim-pj/remotion.config.ts` picks the backend by platform.
