# Motion and design rules (draft, 2026-12-10)

These rules are the motion and design vocabulary of the draft cut. The code is in `anim-pj/src/ui.tsx`. Every 2D shot uses these helpers, so a change made here changes the whole film.

## Where the rules come from

### 1. The quality bar: "The Gulf Wars [No AI]"

We measured the downloaded copy frame by frame (1920x960, 60 fps, 27.6 minutes). Agents cannot watch video, so these are measurements from extracted frames:

| What we measured | Value | Rule in our film |
|------------------|-------|------------------|
| Median shot length | about 7.7 s | Shots follow the narration; holds stay short |
| Fast camera moves | decelerate over 0.6-0.8 s (ease-out) | `easeOut` for arrivals and push-ins |
| Slow drifts on stills | constant speed (linear) | `Pan` and `Print` drift with `useLinear` |
| Props and characters entering | pop in with a small overshoot, 0.3-0.4 s | `pop` (back-out) for pins, year tags, dots |
| On-screen text | appears word by word, left to right | `Rise`: one masked word at a time |
| Characters between actions | idle loops never stop | idle sway and blinks keep playing under every hold |

### 2. The team's own sites

The four sites (the director's portfolio, pjx, mtaacaconstructionservices, laizawin) share these motion tokens:

| Token | Value | Rule in our film |
|-------|-------|------------------|
| Arrival curve | expo-out, `cubic-bezier(0.16, 1, 0.3, 1)` | `easeOut` |
| Wipe curve | power3 in-out, `cubic-bezier(0.65, 0, 0.35, 1)` | `ease` |
| Heading reveal | lines rise out of a mask, 0.05-0.08 s stagger | `Rise`, stagger 2 frames per word |
| Photo reveal | a clip-path unmasks while the photo settles from 1.12 scale | `Print`: 26-frame unmask, 1.12 to 1 settle |
| Section change | solid colour block wipes across | `ActCard`: red block wipe |
| Rules | hairlines draw in | red rule under titles, map routes |
| Numbers | counters | PISA score counts up with the line |
| Background type | very large ghost wordmark | ghost Roman numeral on act cards |

### 3. The 30 inspiration recordings (`Inspo Sites`)

Common traits across the recordings: big editorial type, a warm neutral palette, a serif paired with a sans, masked reveals, numbered sections, dark cinematic sections, thin-line maps.

What we took:

- Warm paper palette with ink text, and a red accent used only for the route, the rule and the key data.
- Serif titles with sans labels.
- Numbered acts with a ghost numeral behind the title.
- Dark sections for the heavy moments: Berlin, "He was thirty-five", the ranking-model diagram, the museum case.
- Thin-line maps: a white casing under a coloured route, and pins that drop.

## The helpers (`anim-pj/src/ui.tsx`)

| Helper | What it does |
|--------|--------------|
| `ease`, `easeOut`, `easeMask`, `pop` | The four curves. Never use another curve |
| `tween(frame, a, b, from, to, curve)` | One eased value between two frames |
| `Rise` | Masked word-by-word text reveal |
| `Print` | Archival photo: unmask, settle, focus pull, key-light shadow |
| `Pan` | Slow linear drift with a focus pull at the start |
| `LensBlur` | Blurs the frame edges, keeps the centre sharp |
| `ActCard`, `TitleCard` | Block wipe, rule, ghost numeral, rising title |
| `Grade` | Film grain on every frame, black fade at the start and end |

## 3D (`anim-pj/src/scenes/Stage3D.tsx`)

The 3D look follows Kyle's drawn-character test on `kyle-branch` (2D drawings standing in 3D scenes), with our lens and light on top (2026-12-10).

- **Characters:** Kyle's ink-and-airbrush puppets (`anim-pj/src/characters/`), placed with `Cutout` (`anim-pj/src/look/Drawing.tsx`). Each one turns to face the camera, takes the scene's light, and casts a real shadow. Motions come from `anim-pj/src/characters/motions.ts`: walk, talk, write, idle sway, blinks.
- **Sets:** the Blender props with a dark ink outline (back faces pushed out in screen space, about 2-2.5 px at 1080p). Indoor sets are scaled down to fit the drawn figures' short legs.
- **Camera:** one slow move over the whole shot, eased in and out (`Easing.inOut(Easing.sin)`).
- **Light:** a key light (the sun, a window or the candle), a fill, and a soft fill from three.js's built-in studio room.
- **Shadows:** soft-edged.
- **Lens:** depth of field focused on the subject (the drawings write depth only where they are drawn), a light bloom on bright highlights, and neutral tone mapping, which keeps the drawings' whites and hues.

## Rules of use

1. Time comes from the frame number only.
2. One curve per job: `easeOut` for arrivals, `ease` for wipes and moves, linear for drifts, `pop` for small objects entering.
3. Labels stay at least 90 px inside the frame edge.
4. Red marks the important thing. Text stays in ink.
5. No jokes, no graphic violence. The execution stays black with text, as the script has it.
