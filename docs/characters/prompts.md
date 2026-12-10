# Character prompts (stage 2)

The prompts for the four characters. Each prompt follows the prompt rules in `AGENTS.md` section 8: subject, action, environment, camera, lighting, style. One object at a time.

The AI director draws the characters in code from these prompts. Results are shown at the stage 2 gate.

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

How we make that style (changed 2026-12-10: the human director chose 2D drawings placed in 3D scenes):

| Reference style | Ours |
|-----------------|------|
| Flat 2D figures | Vector drawings in code (`anim/src/characters/`), placed on flat planes in a three.js scene (`anim/src/look/Drawing.tsx`). The camera moves, so near and far things shift like real depth. |
| Thick, uneven outlines | Every part has a dark brown-black outline, heavier at the lower left. A filter with a fixed seed bends the lines a little, like hand inking. |
| Shading | Flat color, a soft dark gradient at the lower left, a light edge at the upper right, lavender-grey on the lower face. |
| Likeness from hair and clothes | Drawn from the photos below. |

**Head color:** off-white for all four, as in the reference and the human director's Rizal prompt (2026-12-10).

**Respect rule.** Calm faces, normal proportions for the style, and no exaggerated features. The style simplifies; it never mocks (`AGENTS.md` section 2).

## 2. The puppet

All four characters share one puppet, `Figure.tsx`, so one motion works for all of them.

- **Views:** front, side (his or her left side) and back. The side view can be mirrored.
- **Joints:** head, and for each arm and leg a shoulder or hip and an elbow or knee. A sleeve or trouser leg bends smoothly, with no gap. Angles are in degrees. Positive means outward from the front, and forward from the side.
- **Size:** an adult is 960 drawing units, which is 1.61 m in the scene. Paciano is 1.02 of that, Teodora 0.93, Pepe 0.74 with a bigger head.
- **Blink:** every face can close its eyes.

## 3. Prompts

The prompts were first written for 3D models. The drawn versions follow the same designs. Where they differ, the second Rizal prompt in section 3.2 sets the style for all four.

### 3.1 Base body (shared)

No longer used: the drawn puppet in section 2 replaced it. Kept for the record.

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

**Later the same day** the human director asked for better hair and a closer likeness. From the photo: hair parted on his left, a tall wave falling over the forehead, short sides with the ears showing, straight low brows, a thin short mustache, a high stand-up collar, and lapels edged with braid. This replaces the bowl-shaped hair, the hair at jaw level, the loose strands at the part and the thick mustache in the prompt above.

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

The colors are at the top of each character's file. The photos are black and white, so every color is a choice, not a fact.

## 5. Render

```
cd anim
npx remotion still DrawnSheet ../renders/characters/rizal_2d_sheet.png --props='{"name":"rizal"}'
npx remotion render DepthTest ../renders/tests/depth_test.mp4
```

The names are `rizal`, `pepe`, `paciano` and `teodora`.

## 6. Open flags for the team

- **Pepe and Paciano have no photo reference.** Send one if you have a public-domain image, or approve the guesses.
- **Clothes for 1871** (Pepe, Paciano, Teodora) are plausible guesses, not checked against a source.
