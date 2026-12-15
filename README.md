Data for the Lobby den composited-motion PR (branch claude/lobby-den-composited). Data only, never merged.

- strips/den-<den>-before-after.png: each den frozen at 0 s, 2.9 s and 7.7 s, 1440x900, before (main 498bbc1) on top, after (the branch) below. Taken with specs/zz-den-look.spec.ts (all animations paused at the same currentTime), composed by specs/strips.py.
- logs/*.txt: specs/zz-den-paint.spec.ts, 3 s traced with the den moving. before-main-498bbc1 / after2: 3440x1440. phone-before / phone-after: 844x390 with the CPU slowed 4x (VW=844 VH=390 CPU=4).
- specs/cmp.py, diffmap.py: pixel comparison of the frozen frames. specs/top*.py: busiest trace events per thread.
Run a spec by copying it into tests/visual/ (OUT=, DENS=, VW=, VH=, CPU=, TRACEOUT= env).
- logs/gpu-*.txt: GPU path (headed under xvfb-run -a, harness flags, Playwright --headed; SkiaRenderer + GPU raster via SwiftShader). gpu-big: 3440x1440; gpu-ph3 / gpu-ph1: 844x390 at DPR 3 / 1, dens club, cabin, roof, space.
