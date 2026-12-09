# Motion and design rules (draft, 2026-12-10)

These rules are the motion and design vocabulary of the draft cut. The code is in `anim/src/ui.tsx`. Every 2D shot uses these helpers, so a change made here changes the whole film.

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
| Characters between actions | idle loops never stop | 3D clips keep playing under every hold |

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

## The helpers (`anim/src/ui.tsx`)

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

## 3D (`anim/src/scenes/Stage3D.tsx`)

The 3D look follows the zach-d-films skill (claude-animation-skills, MIT). We read its repo; we did not install it.

- **Characters:** rounded parts with smooth shading. Faces have eye whites, irises, pupils, upper lids, brows, a nose and ears.
- **Materials:** physical, not toon. Skin gets a soft sheen; eyes get a glossy coat.
- **Light:** a key light (the sun, a window or the candle), a cool rim light from behind, and a soft fill from three.js's built-in studio room.
- **Shadows:** soft-edged.
- **Lens:** depth of field focused on the subject, a light bloom on bright highlights, and ACES tone mapping.

## Rules of use

1. Time comes from the frame number only.
2. One curve per job: `easeOut` for arrivals, `ease` for wipes and moves, linear for drifts, `pop` for small objects entering.
3. Labels stay at least 90 px inside the frame edge.
4. Red marks the important thing. Text stays in ink.
5. No jokes, no graphic violence. The execution stays black with text, as the script has it.
