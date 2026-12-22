# Story clips

Clips of story mode's played scenes, for review, filmed from the game's own
battle on the room the server builds (`tests/visual/harness/story-floor-demo.ts`).

```bash
SCENE=shy LANG_ID=vi OUT=/tmp/clips \
  npx playwright test --config scripts/story-clips/playwright.config.ts
```

- `SCENE`: a scene of [scenes.ts](scenes.ts): `shy` (the first seconds of
  "Shh") or `tussle` (First Tussle).
- `LANG_ID`: the game's language (`en`, `vi`, …). `WIDTH`, `HEIGHT`: the
  screen (844×390). `CHAMPION`, `GRAPHICS` (`high`).
- `EVERY=6` saves only frames 0.2 s apart, as PNGs, and makes no clip: the
  quick look before filming.
- `SHOTS=1` keeps every frame's PNG, to look at frames 0.2 s apart (every
  sixth). `<scene>-<lang>.json` has the room's step and where the two stood
  at each frame.

The page runs on a stepped clock, one tick of the room a frame, so a clip
plays at 30 fps however slow the machine is. Clips go on a pictures-only
branch, never on `main`.
