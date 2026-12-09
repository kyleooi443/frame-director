---
name: frame-director
description: Director for the frame-director animated-video pipeline. Use when starting, resuming or advancing a stage (brief, character sheets, character models, animation, polish, sound, render and edit). Runs the stages in order and never advances without explicit human approval.
---

# frame-director (orchestrator)

Status: skeleton. The stage runbooks in `stages/` say what each stage needs. Their tools and steps are still to be tested.

## At the start of every session

1. Read `AGENTS.md`, `PROGRESS.md`, `lessons.md` and `approvals.jsonl`.
2. The current stage is the first stage in the table below that has no approval line in `approvals.jsonl`.
3. Open that stage's runbook and follow it from the top.
4. Tell the human in one line which stage you are on and what you need from them.

## Stage order

| # | Stage | Runbook | Approved output (input of the next stage) |
|---|-------|---------|--------------------------------------------|
| 1 | Brief and shot list | `stages/01-brief.md` | Brief, script and shot list |
| 2 | Character mockups | `stages/02-character-sheets.md` | Model sheet per character (front, side, back) |
| 3 | Character models (Blender) | `stages/03-character-models.md` | Locked `.blend` and `.glb` per character |
| 4 | Animation in three.js (blocking first) | `stages/04-animation.md` | Motion clips and shot scene files |
| 5 | Polish (three.js) | `stages/05-polish.md` | Polished shot scene files and approved test stills |
| 6 | Sound | `stages/06-sound.md` | Cue list, sound files, license rows |
| 7 | Render, edit, export | `stages/07-render-edit.md` | Final video file and credits |

## The gate rule

- Every stage ends with a human gate. At the gate, show the outputs, then ask: "Approve stage N?"
- Only an explicit approval from the human counts, such as "approved" or "yes, approve stage 2". Silence, a question or "looks ok I guess" is not approval. Ask again.
- If the human asks for changes, stay in the stage, make them, and show the gate again.
- Never start stage N+1 before stage N is approved and recorded.

## The chain rule

The output of stage N is the input of stage N+1.

- A stage reads only approved files: the paths and hashes in `approvals.jsonl`.
- If an approved file is changed later, its hash no longer matches. Stop and ask: the stage that made it must be approved again.
- A locked character (stage 3) is never regenerated or replaced per shot.

## Recording an approval

After the human approves, add one line per approved file to `approvals.jsonl`:

```json
{"stage": "2-character-sheets", "artifact": "media/characters/rizal/sheet_front.png", "sha256": "<hash>", "date": "2026-12-09"}
```

Get the hash the same way on Mac and Windows (use `python` or `py` if `python3` is not found):

```
python3 -c "import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest())" <file>
```

Then update `PROGRESS.md` (current stage, done list) and commit locally. Do not push.

## When something goes wrong

- Stop. Tell the human what failed, in plain words.
- Add a dated rule to `lessons.md` so it does not happen again.
- Never work around a STOP condition without the human's OK.
