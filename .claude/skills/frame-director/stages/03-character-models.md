# Stage 3: Character poses (drawn 2D)

**Trigger:** stage 2 is approved.

## Inputs

- The approved character files in `anim/src/characters/`, with their hashes in `approvals.jsonl`.
- The approved shot list and its character scene prompts (P1 to P6).

## Outputs

- The extra drawings the scenes need, in the same character files. Examples: Rizal at 20 without a mustache, sitting, writing, holding a suitcase.
- `renders/characters/poses.png`: one still of every pose. The character files are **locked** once approved.

## Steps

1. List the poses each scene prompt needs. Try the existing joints first. Draw something new only when the joints cannot do it.
2. Render every pose. Look for gaps at the joints, parts in the wrong order, and hands that miss what they hold.

## STOP conditions

Stop and ask the human when:

- A pose needs a new view, such as three-quarter, that does not fit the time left.
- A drawing changes a character's approved look.

## Human gate

Show the pose sheet. Ask: "Approve stage 3?" On approval, add each character file to `approvals.jsonl`. Any later change needs a new approval. Update `PROGRESS.md`, then commit and push.
