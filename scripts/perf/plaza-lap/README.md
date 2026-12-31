# The Plaza round the Dash Track and at the pitch

What a frame costs, place by place: the page's own thread (script, style,
layout, paint, long tasks) and what is asked of the canvas.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
run="npx playwright test --config scripts/perf/plaza-lap/playwright.config.ts --trace off"
SLOW=4 LAPS=3 $run lap.spec      # laps with the stick held, 24 stretches a lap
SLOW=4 $run pitch.spec           # to and fro on the pitch, its bots there and gone
PLACES=lane-06,pitch $run places.spec   # standing: draws by who asks, GPU time
```

- `TIMERS=on,unwritten,off`, `TIMES=day,night`, `GRAPHICS=low`.
- `WITHOUT=,drawFountain,drawPond` (places) leaves out all a function draws.
- `WARM=90`: seconds in the Plaza first (5: just arrived).
- `OUT=<file>` appends each result as a line of JSON; `TRACE=<file>` keeps
  the browser's trace of the last run.
- Places are named `lap/stretch`: stretch 0 starts at the start line (the
  top), 6 is the right side, 12 the bottom, 18 the left.

**Ratios only.** `SLOW=4` slows the CPU to about a mid-range phone's; the GPU
is a software one, so `gpuMs` overstates pixels. The laps draw at one pixel a
CSS pixel to get more frames: the page's thread asks for the same draws, but
fighters' pictures are painted at half a phone's size (`DPR=2.8125` for
theirs). The harness's Plaza server runs in the page and is kept out of
`script`, but not out of `style` and `layout`.
