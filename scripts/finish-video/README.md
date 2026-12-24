# Knockout finish clips

Short videos of the knockout finishes in the real game, for review
(docs/knockout-finishes.md), filmed one stepped frame at a time as the
ultimates' are (scripts/ult-video/README.md).

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  FINISH=woolly-boulder-finish SCENE=round OUT=/tmp/clips \
  npx playwright test --config scripts/finish-video/playwright.config.ts --trace off
```

`SCENE` (several with commas):

- `round`: a duel's round ends, you knock them out.
- `match`: the same, for the match: the result card comes in over it.
- `out`: you are the one knocked out.
- `ffa`: a free-for-all, the fight goes on (the small version).
- `zone`: as `ffa`, with a danger zone over the fallen fighter.

Each writes `<finish>-<scene>.mp4` and its frames 0.2 s apart from the
knockout (`-frames/`). Options: `GRAPHICS=low|medium|high`, `MOTION=reduced`,
`FOE=<champion>` (the one knocked out), `SKIN=<skin id>` (what it wears, at III), `WIDTH`/`HEIGHT` (844×390), `SECONDS` (2.6), `BARE=1` (the break screen and
results hidden, to judge the art: not what players see; the file says `-bare`).

`soundtrack.spec.ts` (same command and `OUT`, after filming) writes each clip
again as `-sound.mp4`: the knockout's own hit and the finish's recordings at
their cues, through the game's effects bus. No music, cheer or announcer.
