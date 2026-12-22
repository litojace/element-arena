# Knockback clips

A short video of Tide Needles knocking your own fighter back, as a phone on
Wi-Fi sees it: the game's server runs in the page, and inputs and snapshots each
wait `LATENCY` ms on the way (43 by default, a round trip of about 86 ms), so
every push reaches the phone a round trip late (docs/network-performance.md,
section 11, "A hit correction is the knockback").

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  OUT=/tmp/knockback NAME=after \
  npx playwright test --config scripts/knockback-clip/playwright.config.ts --trace off
```

As in `scripts/ult-video`, the page runs on Playwright's clock: each frame is
stepped by 1/30 s and saved, and ffmpeg joins the frames into `<NAME>.mp4` at 30
fps. Beside it, `<NAME>.json` lists for each frame where your fighter is drawn
(world px) and how many hits had landed on you, to read each push frame by
frame.

Options: `LATENCY` (ms each way), `GRAPHICS` (default `low`), `FRAMES` (default
90, three seconds), `FPS` (default 30), `ENEMY` and `SKILL` (default a Tidefin's
basic; `ENEMY=auralynx SKILL=0` hits hard enough to push the camera, and each
frame's `picture` in the JSON says how far), `SHOTS=1` to keep every frame's
PNG.

For a before/after pair, run it once in a worktree of `origin/main` (with
`VISUAL_PORT=4180`, so its harness server doesn't clash) and once on the branch.
