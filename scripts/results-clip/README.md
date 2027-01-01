# Results clip

Films the results screen at 844×390, 30 frames a second, one film for each end
and champion. The page's clock moves a frame at a time and its chance is seeded,
so two builds are filmed alike and can be laid side by side.

```bash
OUT=/tmp/results HEROES=voltkit,astrabun PW_CHROMIUM=/opt/pw-browsers/chromium \
  npx playwright test --config scripts/results-clip/playwright.config.ts --trace off
```

It writes `<OUT>/<end>-<champion>.mp4` (needs ffmpeg) and its frames beside it.

| Variable        | What                                                                         |
| --------------- | ---------------------------------------------------------------------------- |
| `ENDS`          | ends from `scripts/results-2-0/ends.ts`; `duel-win,duel-loss` unless said    |
|                 | `round-break`: the 4 s after a round you won                                 |
| `HEROES`        | champions, comma separated; `voltkit` unless said                            |
| `SKIN`, `STAGE` | the skin they wear, and its stage                                            |
| `VICTORY`       | the victory scene you own (`skins/signature`)                                |
| `START`         | where in the ending the film starts (seconds); what comes before isn't shot  |
| `SECONDS`       | how long, 12 unless said                                                     |
| `SCALE`         | pixels to a point, 2 unless said; whole numbers, or the film's height is odd |
| `WORKERS`       | films at once, 3 unless said                                                 |

What it is for: [docs/results-2-0.md](../../docs/results-2-0.md), "Celebrate once,
then wave".
