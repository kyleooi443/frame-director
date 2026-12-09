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

How we make that style in 3D. Updated 2026-12-10 to follow the human director's Rizal prompt (section 3.2):

| 2D style | Our 3D version |
|----------|----------------|
| Big round head | An egg-shaped head, about half the character's height. Narrow small torso, short limbs. |
| Dot eyes | Two short dark dashes, half-lidded and calm. No brows, no nose, no mouth. |
| Likeness from hair | Hair and mustache are separate low-poly shapes, sized to match the photos. |
| Mitten hands | Off-white, slightly flattened spheres. No fingers. |
| Flat color | One flat color per part. Principled BSDF, no textures. |
| Thick outline | In three.js (`anim/src/look/ink.ts`): a thick, slightly uneven dark brown-black outline on every part, thinner on interior lines. |
| Shading | Flat colors, a soft lavender-grey gradient on the shadow side (lower left), a soft warm rim light upper right, and a subtle paper grain (`anim/src/look/PaperGrain.tsx`). |

**Head color:** off-white for all four, as in the reference and the human director's Rizal prompt (2026-12-10).

**Respect rule.** Calm faces, normal proportions for the style, and no exaggerated features. The style simplifies; it never mocks (`AGENTS.md` section 2).

## 2. Body plan: jointed, no rig (decided 2026-12-10)

Characters are built from separate rigid parts, like a wooden puppet. Each part is its own object, with its origin at the joint it turns around. three.js animates by rotating these parts from the frame number. There is no Mixamo, no skinning and no armature.

All four characters use the same part names, so one animation script works for all of them:

```
root (empty, at the feet; the origin of the whole character)
└── hips
    ├── torso
    │   ├── head            (+ hair, eyes, mustache as children of head)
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
Subject: a neutral cartoon base body, about 1.55 m tall, built as separate rigid low-poly parts named as in the body plan. An egg-shaped head about half the total height. A narrow small torso. Short rounded arms and legs, each split at the elbow and knee. Round mitten hands. Rounded box feet. Every part's origin sits at the joint it turns around.
Action: standing still, arms slightly away from the body, feet slightly apart, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body in frame, at chest height. Three views: front, side (the character's left), back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Light gray body parts, off-white head and hands, two short dark dash eyes, no brows, no nose, no mouth. Dark outline around every part.
```

### 3.2 José Rizal (adult; used in the 1882, Berlin and Dapitan scenes)

Reference: `File:Jose Rizal full.jpg` (Wikimedia Commons, public domain, about 1890s). What it shows: thick black hair, short at the sides, combed up and swept to one side in a wave on top; a very thin, short mustache; a dark coat with wide lapels edged with trim; a high white stand-up collar; a dark tie.

The human director's prompt (2026-12-10), followed as written:

```
Character model sheet for José Rizal (1861-1896), Filipino national hero, shown as an adult in his early thirties, calm and dignified. Three full-body views in a row (front, side, back), same neutral standing pose, arms slightly away from the body, even spacing, plain light grey background, no scenery.

Proportions: oversized egg-shaped head about half the total height, narrow small torso, short limbs, simple mitten-like hands. Slim build.
Face: smooth off-white head with soft lavender-grey shading on the lower-left edge. Eyes are two short dark dashes, half-lidded and calm. No nose line. Signature feature: a neat, thin, dark mustache drawn as a single solid curved shape.
Hair: thick black hair parted to one side, one solid mass with two lighter highlight bands and a couple of loose strands at the part.
Clothing: dark brown 1890s formal suit with waistcoat, white high-collared shirt and a dark necktie. Simple readable silhouette, solid fabric colours, thin interior fold lines, subtle highlight edges on lapels and collar.
Palette: muted dark brown, charcoal, cream and khaki; no saturated accent on the character.
Line work: thick, rounded, dark brown-black outline around every shape, slightly uneven like hand inking, thinner lines for interior folds.
Shading: flat colour blocks with a soft airbrushed gradient on the shadow side (lower left) and a soft rim light on the upper right.
Finish: clean edges with a very subtle paper grain.
Consistency: identical proportions, colours and outline thickness in every view.
```

How it is built: a khaki waistcoat V and cream shirt V under the open brown coat, lighter lapel edges, a cream high collar and cuffs, a charcoal tie. The mustache is one shape with two shallow lobes, so it does not read as a mouth. Not built yet: the interior fold lines.

#### Second prompt: flat 2D sheet (2026-12-10)

The human director sent a second Rizal prompt with five frames of the reference video. It asks for a flat 2D drawing, so it is drawn as vector art in `anim/src/characters/Rizal.tsx`, not built in Blender. The frames set the drawing style only: the face, hair and mustache are our own. They are not stored in the repo.

```
Style reference: the attached image. Match its drawing style only (flat 2D ink-and-airbrush cartoon look, line weight, shading, matte surfaces). Do not copy its character, face, hair shape or mustache. The character is José Rizal.

Character model sheet of José Rizal (1861-1896), an adult in his early thirties, calm and dignified. Flat hand-drawn 2D cartoon illustration, digital ink and soft airbrush, matte surfaces only. Three full-body views in a row (front, side, back), same neutral standing pose, arms hanging naturally at the sides, even spacing, plain light grey background, no scenery.

Proportions: head about 40% of total height, wide and rounded, nearly as wide as it is tall. Shoulders as wide as the head. Long suit coat, short legs mostly covered by coat and trousers. No visible neck: the chin overlaps the shirt collar.

Face: a smooth white mask-shaped face inset into the hair, with its own thick outline. Soft lavender-grey airbrushed shading across the lower half and under the jaw. Two small half-closed eyes, close together, just above the middle of the face, each a short dark oval with a heavy upper lid line. Directly below them, a medium-thick softly curved mustache tapering to rounded ends, filled dark brown-grey with a darker outline. It is the largest feature on the face. The rest of the lower face is blank white.

Hair: warm very dark brown, reads as black, with two or three lighter painted brown highlight bands. Parted to one side. The hair wraps the sides and back of the head like a bowl and comes down to jaw level at the sides, with the face inset in front. Two or three short loose strands stick up at the part. In the back view the hair covers the whole back of the head down to the collar.

Clothing: 1890s dark charcoal-brown suit jacket with notched lapels, waistcoat, white high-collared shirt, muted khaki necktie. Built from real fabric shapes: shoulder seams, creases at the elbows, lapel edges, thin dark fold lines at the waist and sleeves. Dark trousers and shoes. Small simple cream-white mitten hands with the shirt cuffs showing.

Line work: thick dark brown-black outline around every shape, slightly uneven like hand inking, heavier on the shadow side and bottom edges, thinner on interior folds and lapel edges.
Shading: flat colour blocks, a soft airbrushed gradient on the lower-left shadow side of each shape, painted highlight bands on the upper-right edges of the hair, lapels and shoulders.
Finish: clean edges, very subtle paper grain.
Consistency: identical proportions, colours and outline thickness in every view.
```

Render the sheet from `anim/`:

```
npx remotion still RizalSheet ../renders/characters/rizal_2d_sheet.png
```

Open decision for the human director: whether all characters in the video become 2D drawings like this one, or stay 3D.

### 3.3 Pepe (José as a boy, about 10, Act I)

Reference: none. No photo of Rizal at 10 was found on Wikimedia Commons. Pepe takes adult Rizal's hair, made shorter and plainer. The clothes are an AI director guess, flagged for the team.

```
Subject: a ten-year-old Filipino boy in 1871, 1.25 m tall, made from the base body with child proportions: the head is 38 percent of the height, the limbs shorter and thinner. Short near-black hair, neatly combed to one side. A loose plain white long-sleeved shirt worn untucked, and dark brown trousers. Bare feet in simple dark slippers.
Action: standing still, arms slightly away from the body, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body, chest height. Front, side, back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Off-white head and hands with lavender-grey shading, two short dark dash eyes, no brows, no nose, no mouth. Dark outline around every part.
```

### 3.4 Paciano (Rizal's older brother, about 20, Act I)

Reference: none usable. Commons has only a photo of his statue, as a general in uniform, under CC BY-SA 3.0. That license is not allowed here, and the uniform is from much later. The design is an AI director guess, flagged for the team.

```
Subject: a twenty-year-old Filipino man in 1871, 1.65 m tall, made from the base body. Short near-black hair parted on the side. A plain white long-sleeved collarless shirt worn untucked, and dark gray trousers. Black shoes.
Action: standing still, arms slightly away from the body, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body, chest height. Front, side, back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Off-white head and hands with lavender-grey shading, two short dark dash eyes, no brows, no nose, no mouth. Dark outline around every part.
```

### 3.5 Doña Teodora Alonso (Rizal's mother, in her mid-forties, Act I)

References, both public domain on Wikimedia Commons:
- `File:Teodora Alonzo Mercado Rizal.jpg` (from Austin Craig's 1913 book). Dark hair pulled tight to the back of the head; a dark dress with wide sleeves; a long skirt with a checked pattern.
- `File:Theodora alonzo quintos.jpg` (from Poblete's book). In old age: hair pulled back with a center part; a wide white lace shawl over the shoulders.

Both photos show her older than in 1871-72, so her hair is kept dark.

```
Subject: a Filipina woman in her mid-forties in 1871, 1.50 m tall, made from the base body. Near-black hair with a center part, pulled tight into a small bun at the back. A dark brown blouse with wide bell sleeves. A wide off-white shawl folded into a triangle over the shoulders. A long dark skirt hanging from the hips to the ankles, hiding the legs. Dark slippers.
Action: standing still, arms slightly away from the body, facing front.
Environment: nothing; a plain light-gray background.
Camera: orthographic, full body, chest height. Front, side, back.
Lighting: flat, even light with no cast shadows.
Style: flat-colored cartoon after the style section. Off-white head and hands with lavender-grey shading, two short dark dash eyes, no brows, no nose, no mouth. Dark outline around every part.
```

## 4. Colors

| Part | Color |
|------|-------|
| Head and hands | `#EDE8DD` off-white |
| Eyes, outline | `#1E1612` dark brown-black |
| Hair, mustache | `#1F1915` near-black |
| Hair highlight bands | `#4A403A` |
| Rizal suit (coat, trousers) | `#4A3A2F` dark brown |
| Rizal lapel edges | `#6A5544` |
| Rizal waistcoat | `#8C7B5B` khaki |
| Shirts, collar, cuffs, shawl | `#EDE4CF` cream |
| Tie, shoes | `#2E2B2F` charcoal |
| Paciano trousers | `#3A3633` dark gray |
| Pepe trousers | `#4A3A2C` dark brown |
| Teodora blouse | `#5A3E2E` dark brown |
| Teodora skirt | `#3B2F2A` dark brown-gray |

The photos are black and white, so every color is a choice, not a fact.

## 5. Build

`scripts/blender/build_character.py` builds each character from these prompts, headless, and renders the three views with the Workbench engine (flat light, outlines). From the repo root:

```
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_character.py -- --name rizal
```

Outputs go to `media/characters/<name>/` (not in git): `<name>_blockout.blend`, `<name>_blockout.glb` and Workbench views. The final look is rendered in three.js by the `CharacterSheet` composition:

```
cd anim && npx remotion still CharacterSheet ../renders/characters/rizal_sheet.png --props='{"name":"rizal"}'
```

## 6. Open flags for the team

- **Pepe and Paciano have no photo reference.** Send one if you have a public-domain image, or approve the guesses.
- **Clothes for 1871** (Pepe, Paciano, Teodora) are plausible guesses, not checked against a source.
