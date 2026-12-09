# Stage 1: Brief and shot list

**Trigger:** no stage is approved yet.

## Inputs

- Topic: a 60-90 second pilot about José Rizal.
- The team's description of what to match from the reference video: visual look, narration, pacing and editing, maps and titles.
- The narration voice decision (see `PROGRESS.md`).
- `lessons.md`.

## Outputs

- `docs/pilot/brief.md`: topic, runtime, audience, tone, narration language and voice, and what to match from the reference (in the team's words).
- `docs/pilot/script.md`: narration script. Each historical fact has a source link next to it.
- `docs/pilot/shotlist.md`: one row per shot, with:
  - shot id and duration in seconds
  - prompt: subject, action, environment, camera, lighting, style
  - characters, props and locations
  - maps or titles needed
  - sound cues needed

## STOP conditions

Stop and ask the human when:

- The team has not described what to match yet.
- A historical fact has no source, or two sources disagree.
- The shot durations do not add up to 60-90 seconds.
- The shot list needs more characters or locations than the deadline allows.

## Checklist

- [ ] Ask the team to describe each thing to match: visual look, narration, pacing and editing, maps and titles.
- [ ] Draft the script. Add a source for every fact.
- [ ] Split the script into shots. Keep shot and character counts small.
- [ ] Write each shot's prompt in the order: subject, action, environment, camera, lighting, style.
- [ ] List every character, prop and location the shots need.
- [ ] List every sound cue the shots need.
- [ ] Estimate the work against the deadline and flag anything at risk.

## Human gate

Show the brief, script and shot list. Ask: "Approve stage 1?" On approval, add the three files to `approvals.jsonl`, update `PROGRESS.md`, then commit and push.
