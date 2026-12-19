# Story comic scenery: memory, measured (never merged)

Chromium's memory dumps (CDP Tracing, memory-infra, detailed), the comic
opened in the visual harness at 844x390, 3x, Vietnamese; MB. "road" = panel
1 played; "all" = every page read to panel 3b; "closed" = Skip held, the
comic gone, a GC; "pressed" = then a critical memory-pressure signal.
Raw dumps: the four `mem-*.log` files. One run each, so a few MB of noise.

Renderer, with the GPU process's `gpu` allocator:

| state | before 4d95e19: footprint / canvas / discardable / cc / gpu | after 0dcc999: footprint / canvas / discardable / cc / gpu |
| --- | --- | --- |
| Lobby | 371.1 / 7.5 / 26.3 / 45.7 / 46.6 | 370.7 / 7.5 / 26.3 / 44.1 / 44.5 |
| road | 555.6 / 78.1 / 26.3 / 39.7 / 87.8 | 523.9 / 45.0 / 87.1 / 99.7 / 56.9 |
| all | 556.0 / 133.2 / 26.3 / 42.1 / 148.4 | 533.1 / 43.0 / 91.1 / 115.3 / 78.7 |
| closed | 497.8 / 26.2 / 26.3 / 41.2 / 46.9 | 501.1 / 27.2 / 91.1 / 104.4 / 54.5 |
| pressed | 511.6 / 19.9 / 0.1 / 9.2 / 41.2 | 517.1 / 21.0 / 0.1 / 9.5 / 43.2 |

- The decoded pictures sit in `discardable`: +60.8 MB with panel 1 shown,
  +64.8 MB once every page is read (9 pictures; their pixels come to 50 MB
  at 4 bytes a pixel). The compositor's raster copies (`cc`) add another
  55 to 71 MB while it plays.
- Before, the backdrops were canvases painted when the comic opened:
  `canvas` +71 to +126 MB and the GPU process +41 to +102 MB. Overall the
  renderer's footprint is 23 to 32 MB lower after, and the GPU's 31 to
  70 MB lower.
- On close: the pictures' decoded pixels are NOT freed at once (91.1 MB
  stays, kept for the next opening), but they are discardable: a memory
  pressure signal drops them to 0.1 MB (as the old canvases were freed on
  close). Emptying the pictures' sources on close was tried
  (`mem-release.log`): no change (95.3 MB stays until pressure), so it was
  not kept.
- Smaller pictures, tried by resizing the shipped ones to 0.8
  (`mem-720.log`; 720 px tall, a den's own 1 px a unit): `discardable`
  +39.1 MB, `cc` +33 to +45 MB. At 844x390 2x they look the same
  (`zoom-3x-900-left-vs-720-right-844x390.webp`: the Coliseum, the
  windmill, well and oak, the pines and signpost, 900 px left, 720 right).
