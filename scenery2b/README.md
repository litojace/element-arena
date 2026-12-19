# Story comic scenery, round 2b: big layers 720 px tall (never merged)

LEAD's choice (a): the far, cloud, middle, near and burst layers are saved
720 px tall instead of 900 (DEN_SCALE 0.8, painted again by the script at
that size, not resized), to bring the decoded pictures under 40 MB. The
look the owner is judging is round 2's: nothing else changed.

- `s2b-vi-<size>-<panel>`: BEFORE (top: claude/story-comic 4d95e19) and
  AFTER (bottom: claude/story-comic-scenery e7bb343), from the game in the
  visual harness, Vietnamese, at 844x390, 667x375, 852x393 (Dynamic Island)
  and 1440x900.
- `cmp-900-vs-720-*`: 900 px (left, 0dcc999) against 720 px (right,
  e7bb343), the same frame of panel 1, zoomed with nearest neighbour: at
  844x390 DPR 3 (3x zoom: the Coliseum's gate and flags, the signpost, the
  oak, the west pines, the windmill, well and cottages) and at 1440x900
  DPR 1 (4x zoom: the gate, the signpost, the oak and the well). No clear
  softening at the gate, the signpost or the trees' edges; the Coliseum's
  arches are a touch softer at 1440 zoomed 4x.
- Memory (`mem-720-painted.log`, 844x390 3x, one run): decoded pictures
  (`discardable`) +39.1 MB with panel 1 and with every page read (900 px:
  +60.8 / +64.8); raster copies (`cc`) +32.9 / +44.4 (900 px: +55.6 /
  +71.2). Still released only under memory pressure, not on close (as in
  `scenery2-memory/`).
