# Ultimate clips

Short videos of ultimates for review (docs/ultimate-moment.md): each
champion casts its ultimate at a training dummy, which casts its own back,
at 844×390 (a phone in landscape).

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  CHAMPIONS=voltkit,cindrake OUT=/tmp/clips \
  npx playwright test --config scripts/ult-video/playwright.config.ts --trace off
```

The cloud container draws on the CPU at a few frames a second, so the page
runs on Playwright's clock and each frame is stepped by 1/30 s and saved;
ffmpeg (`/usr/bin/ffmpeg`, H.264) joins them into `<champion>.mp4` at 30 fps.
The clip shows the game as a phone at 30 fps would.

Options: `GRAPHICS=low|medium|high` (default high), `MOTION=reduced`,
`FRAMES=<n>` per champion (default 150, five seconds), `WIDTH`/`HEIGHT`,
`SHOTS=1` to keep every frame's PNG (for stills).

For a before/after pair, run it once in a worktree of `origin/main` (with
`VISUAL_PORT=4180`, so its harness server doesn't clash) and once on the
branch.

The page's inputs are answered here, as the game server answers them
(`ack`): unanswered, the client keeps predicting them again and draws the
played seat about 0.3 s ahead. These scripts step a fight the same way and
were not checked for it: `app-store/preview/battle-sim.ts`,
`app-store/scenes.ts`, `champion-redesign/court/arena-page.ts`,
`costumes-2-0/game/walk.spec.ts`, `effect-sheets/stage.ts`,
`game-sfx/stage.ts`, `knockback-clip/knockback-clip.spec.ts`,
`perf/workloads.ts`, `site-clips/scenes.ts`, `skill-sfx/kit-dump.ts` and
`skill-sfx/skill-timing.ts`.
