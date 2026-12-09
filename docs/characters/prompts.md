# Character prompts (stage 2)

The build prompts for the base body and the four characters. Each prompt follows the prompt rules in `AGENTS.md` section 8: subject, action, environment, camera, lighting, style. One object at a time.

The AI director builds the characters in Blender from these prompts, through the Blender MCP. They can also be pasted into any other tool. Results are shown at the stage 2 gate.

## 1. Style, from the reference video

The reference is "The Gulf Wars [No AI]" by Historically. On 2026-12-10 the AI director looked at four frames of it: the thumbnail and YouTube's three auto-frames (`i.ytimg.com/vi/W-ESFApYxvA/`). Only those four frames were seen, not the whole video. The frames are not stored in the repo or used in the video.

What the four frames show:

- The characters are 2D cartoons. Their heads are large, round and plain off-white.
- Faces are two small black oval eyes and short, thick eyebrows. There is no nose. A mouth appears only sometimes, as a single line.
- Likeness comes from the hair, facial hair and clothes alone. Example: a big brown mustache and a swept brown hairdo.
- Hands are round, white mitten shapes.
- Bodies are small under the big heads. A full-body figure in one frame is about 2.5 to 3 heads tall.
- Clothes are simple dark suits, white collars and ties.
- Thick, dark, slightly uneven outlines; flat colors; halftone dots for shading.
- Backgrounds are warm, worn paper, maps and photo collages on a cork board. One frame is a realistic painting instead.

How we make that style in 3D (an AI director choice, open to change at the gate):

| 2D style | Our 3D version |
|----------|----------------|
| Big round head | An egg-shaped head, one third of the character's height (adults). Pepe's head is a larger share. |
| Dot eyes, short brows | Flat black ovals and short dark slabs, set slightly into the head. No nose. No mouth by default. |
| Likeness from hair | Hair and mustache are separate low-poly shapes, sized to match the photos. |
| Mitten hands | Off-white, slightly flattened spheres. No fingers. |
| Flat color | One flat color per part. Principled BSDF, no textures. |
| Thick outline | Workbench outline for the blockout. In three.js: toon material plus an outline pass, tested at stage 4. |

**Head color.** The reference uses off-white heads for everyone. For the stage 2 gate, Rizal is shown twice: off-white head (as in the reference) and a warm skin-tone head. The human director picks one for all four characters.

**Respect rule.** Calm faces, normal proportions for the style, and no exaggerated features. The style simplifies; it never mocks (`AGENTS.md` section 2).

## 2. Body plan: jointed, no rig (decided 2026-12-10)

Characters are built from separate rigid parts, like a wooden puppet. Each part is its own object, with its origin at the joint it turns around. three.js animates by rotating these parts from the frame number. There is no Mixamo, no skinning and no armature.

All four characters use the same part names, so one animation script works for all of them:

```
root (empty, at the feet; the origin of the whole character)
└── hips
    ├── torso
    │   ├── head            (+ hair, brows, eyes, mustache as children of head)
    │   ├── upper_arm_L ── forearm_L ── hand_L
    │   └── upper_arm_R ── forearm_R ── hand_R
    ├── thigh_L ── shin_L ── foot_L
    └── thigh_R ── shin_R ── foot_R
```

- `_L` is the character's own left.
- Origins: `hips` at the hip center, `torso` at the waist, `head` at the base of the neck, `upper_arm` at the shoulder, `forearm` at the elbow, `hand` at the wrist, `thigh` at the hip joint, `shin` at the knee, `foot` at the ankle.
- Each part is rounded at its joint end, so it still looks closed when it rotates.
- Clothes are shaped into the parts themselves. Example: Rizal's coat sleeve is the arm part. Long coats and skirts hang from `hips`.
- Units are meters. Blender's front is -Y, and up is +Z.

## 3. Prompts

### 3.1 Base body (shared)

```
Subject: a neutral cartoon base body, 1.60 m tall, built as separate rigid low-poly parts named as in the body plan. An egg-shaped head one third of the total height. A short, slightly tapered torso. Simple cylinder arms and legs, each split at the elbow and knee. Round mitten hands. Rounded box feet. Every part's origin sits at the joint it turns around.
Action: standing still in an A-pose, arms 35 degrees down from horizontal, feet slightly apart, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body in frame, at chest height. Three views: front, side (the character's left), back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Light gray body parts, off-white head and hands, two small black oval eyes, short dark brows, no nose, no mouth. Dark outline around every part.
```

### 3.2 José Rizal (adult; used in the 1882, Berlin and Dapitan scenes)

Reference: `File:Jose Rizal full.jpg` (Wikimedia Commons, public domain, about 1890s). What it shows: thick black hair, short at the sides, combed up and swept to one side in a wave on top; a very thin, short mustache; a dark coat with wide lapels edged with trim; a high white stand-up collar; a dark tie.

```
Subject: José Rizal as a young man, 1.61 m tall, made from the base body. Thick near-black hair: short at the sides, a full wave on top swept to his right. A very thin, short near-black mustache. A dark charcoal coat reaching the upper thigh, with a white V of shirt front. A high white stand-up collar and a short dark tie. Dark gray trousers and black shoes.
Action: standing still in an A-pose, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body, chest height. Front, side, back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Off-white head and mitten hands, black oval eyes, short dark brows, no nose, no mouth. Dark outline around every part.
```

Variant for the gate: the same, with a warm medium-brown head and hands instead of off-white.

### 3.3 Pepe (José as a boy, about 10, Act I)

Reference: none. No photo of Rizal at 10 was found on Wikimedia Commons. Pepe takes adult Rizal's hair, made shorter and plainer. The clothes are an AI director guess, flagged for the team.

```
Subject: a ten-year-old Filipino boy in 1871, 1.25 m tall, made from the base body with child proportions: the head is 38 percent of the height, the limbs shorter and thinner. Short near-black hair, neatly combed to one side. A loose plain white long-sleeved shirt worn untucked, and dark brown trousers. Bare feet in simple dark slippers.
Action: standing still in an A-pose, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body, chest height. Front, side, back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Head and hands in the color chosen for Rizal, black oval eyes, short dark brows, no nose, no mouth. Dark outline around every part.
```

### 3.4 Paciano (Rizal's older brother, about 20, Act I)

Reference: none usable. Commons has only a photo of his statue, as a general in uniform, under CC BY-SA 3.0. That license is not allowed here, and the uniform is from much later. The design is an AI director guess, flagged for the team.

```
Subject: a twenty-year-old Filipino man in 1871, 1.65 m tall, made from the base body. Short near-black hair parted on the side. A plain white long-sleeved collarless shirt worn untucked, and dark gray trousers. Black shoes.
Action: standing still in an A-pose, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body, chest height. Front, side, back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Head and hands in the color chosen for Rizal, black oval eyes, short dark brows (slightly heavier than Rizal's, so the two read apart), no nose, no mouth. Dark outline around every part.
```

### 3.5 Doña Teodora Alonso (Rizal's mother, in her mid-forties, Act I)

References, both public domain on Wikimedia Commons:
- `File:Teodora Alonzo Mercado Rizal.jpg` (from Austin Craig's 1913 book). Dark hair pulled tight to the back of the head; a dark dress with wide sleeves; a long skirt with a checked pattern.
- `File:Theodora alonzo quintos.jpg` (from Poblete's book). In old age: hair pulled back with a center part; a wide white lace shawl over the shoulders.

Both photos show her older than in 1871-72, so her hair is kept dark.

```
Subject: a Filipina woman in her mid-forties in 1871, 1.50 m tall, made from the base body. Near-black hair with a center part, pulled tight into a small bun at the back. A dark brown blouse with wide bell sleeves. A wide off-white shawl folded into a triangle over the shoulders. A long dark skirt hanging from the hips to the ankles, hiding the legs. Dark slippers.
Action: standing still in an A-pose, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body, chest height. Front, side, back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Head and hands in the color chosen for Rizal, black oval eyes, short dark brows, no nose, no mouth. Dark outline around every part.
```

## 4. Colors

| Part | Color |
|------|-------|
| Head and hands (reference style) | `#EDE8DD` off-white |
| Head and hands (gate variant) | `#B07A55` warm medium brown |
| Eyes, outline | `#1A1714` |
| Hair, brows, mustache | `#231C17` near-black |
| Rizal coat | `#2E2B2F` charcoal |
| Trousers | `#3A3633` dark gray |
| Shirts, collar, shawl | `#F2EEE4` off-white |
| Shoes | `#151312` black |
| Teodora blouse | `#5A3E2E` dark brown |
| Teodora skirt | `#3B2F2A` dark brown-gray |
| Pepe trousers | `#4A3A2C` dark brown |

The photos are black and white, so every color is a choice, not a fact.

## 5. Build

`scripts/blender/build_character.py` builds each character from these prompts, headless, and renders the three views with the Workbench engine (flat light, outlines). From the repo root:

```
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_character.py -- --name rizal [--head skin] [--glb media/smoke/figure.glb]
```

Outputs go to `media/characters/<name>/` (not in git).

## 6. Open flags for the team

- **Pepe and Paciano have no photo reference.** Send one if you have a public-domain image, or approve the guesses.
- **Head color:** off-white (as in the reference) or skin tone. Decide at the gate.
- **Clothes for 1871** (Pepe, Paciano, Teodora) are plausible guesses, not checked against a source.
