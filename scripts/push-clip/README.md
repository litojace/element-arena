# Push clips

Short films of **other** fighters being pushed (Daybreak, Shell Up, a basic, a
chain, a push into the court's edge, the round-ending knock-out), and where
every frame drew them. The game's server runs in the page on Playwright's
clock, so each scene is the same fight on any build (docs/network-performance.md,
section 11, "Other fighters' pushes slide too"). For a push on your own fighter
see `scripts/knockback-clip`.

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium OUT=/tmp/push NAME=after \
  SCENES=daybreak,shell-up \
  npx playwright test --config scripts/push-clip/playwright.config.ts --trace off
```

Each scene (`scenes.ts`) gives `<NAME>-<scene>.mp4` and `<NAME>-<scene>.json`:
for each frame, the time, where the pushed fighter is drawn, the way it looks,
what its rig does, and where the server has it.

Options: `SCENES` (default all), `FPS` (default 60; 30 and 120 are drawn as such
screens would), `LATENCY` (ms each way, default 40), `JITTER` (some snapshots
up to this much later, default 0), `GRAPHICS` (default `high`), `CALM=1`
(Reduce motion), `FILM=0` for the numbers alone, `SHOTS=1` to keep every frame.

For a before/after pair, run it once in a worktree of `origin/main` (with
`VISUAL_PORT=4180`) and once on the branch.
