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
