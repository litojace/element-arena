# Heat: all the work a screen causes

A phone gets hot from the total work it does each second, on every thread
and on its GPU, not from the length of a frame. These specs measure that for
each screen a player rests on, at a big Android phone's size (832×384 at
2.81), in Chromium with GPU compositing and GPU canvases on a **software
Vulkan device**.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
run="npx playwright test --config scripts/perf/heat/playwright.config.ts --trace off"
SCREENS=lobby,plaza $run heat/heat.spec                # what each screen costs
SCREEN=plaza PARTS=as-is,no-paths $run heat/parts.spec # one thing left out at a time
WITHOUT=as-is,falls $run heat/callers.spec             # who draws, one caller left out
```

`OUT=<file>` appends each result as a line of JSON; the first runs are in
`docs/perf/heat/`. Run one spec at a time: the software GPU uses every core.

## Reading the numbers

- **Ratios only.** Nothing here is watts, or a phone's milliseconds.
- `gpuPerFrame`: the GPU process's CPU time for each frame drawn. Most of it
  is the software GPU shading pixels, which overstates what a phone's chip
  does in hardware (blending two mipmap sizes, for one).
- `gpuMainPerFrame`: its main thread alone, which a phone runs on its CPU too.
- Heavy screens don't reach 60 fps here: compare per frame, never per second.
- Two runs of one page differ by about 10%, and the Plaza's animals wander.
  To judge a change, take turns with and without it in one page.
- The harness's fake Plaza server runs in the page (a callback each frame, 20
  timers a second). It is left out except on the Plaza (`work-meter.ts`).
