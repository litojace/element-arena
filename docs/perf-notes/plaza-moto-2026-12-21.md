# The Plaza on a mid-range Android phone (21 Dec 2026)

A note for the Plaza redraw (account 2's pre-painted Plaza, #320), from the
session looking into the owner's Moto G Stylus 2025 report ("plaza cũng lag").
Nothing here changes `apps/client/src/plaza/` or `hub-art/`.

## The phone

Moto G Stylus 2025, Chrome 159 on Android 16, Qualcomm Adreno 710 (ANGLE on
OpenGL ES, Skia Ganesh GL, multiple raster threads off), 8 GB, 965×434 CSS px
at DPR 2.8125, screen at 89 Hz, battery saver off. Canvas, compositing,
rasterization and WebGL are all hardware accelerated (owner's chrome://gpu).

## What the owner's `?perf=1` read-out showed

- On Auto, the Plaza ran at **20 fps at 2×** (its "sharp" density), so Auto
  stepped down and remembered "Plaza ran at 20 fps".
- At Low it read **26 fps**. Low draws every 30 ms at most
  (`now - lastDraw < 30`), and on an 89 Hz screen that is every third
  refresh: 29.7 fps at most. So **26 fps at Low is close to the design**,
  not a further slowdown. It is still a 30 fps Plaza, and it reads as laggy.
- The owner was playing at about 1:40 AM PT. The Plaza follows the device
  clock (`realTod`), so it was full night: the night light map at 2×.

## Draw calls per Plaza frame

Measured in Chromium at 965×434, DPR 2.8125, by counting the 2D context's
calls on `#pz-cv` per drawn frame, standing still at the spawn point with no
other players (`tests/visual` harness). Calls per drawn frame:

| Level, time | Canvas | drawImage | fill | stroke | fillRect | save/restore | blend changes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 2×, day (0.42) | 1930×868 (1.68 Mpx) | 187 | 227 | 184 | 57 | 200 | lighter ×1 |
| 2×, golden hour (0.73) | 1930×868 | 280 | 262 | 181 | 56 | 207 | lighter ×4, soft-light ×1 (full canvas), multiply ×1 |
| 2×, night (0.07) | 1930×868 | 303 | 263 | 182 | 47 | 228 | lighter ×4, multiply ×1 (night map) |
| Low, any time | 965×434 (0.42 Mpx) | 111–116 | 194–225 | 106–108 | 43–45 | 85–88 | lighter ×1–3, multiply ×1 at night |

What makes this heavy on an Adreno 710 with GPU canvas:

1. **About 450 vector paths a frame (fill plus stroke) at 2×, and about 300 at
   Low.** On GPU canvas each path is tessellated or rasterized in the GPU
   process every frame. None of that shows in the page's own JS time. Baked
   pictures (one `drawImage` per thing) cost far less than paths.
2. **200–230 save/restore pairs a frame**, mostly from drawing figures
   (`drawSprite` in plaza-figure.ts) and `blit` in hub-art/gfx.ts. Each one
   with a transform or alpha change can split the GPU's batch.
3. **Full-canvas blend modes**: golden hour's `soft-light` over the whole
   1930×868 canvas, the night's `multiply` and its light map, and `lighter`
   glows. Blend modes that read the destination (soft-light, multiply) can
   make Ganesh copy the destination before drawing on GPUs without
   framebuffer fetch: a full-canvas copy every frame.
4. In this container's software canvas, the drawn frames in 3 s fell from 77
   (day) to 41 (golden hour or night) at 2×. That's a direction, not a phone
   number.

The canvas's pixel count is not the main lever. The battle at Low (density
1.25, 0.65 Mpx) ran no faster on this phone than at Medium (2, 1.68 Mpx).
Our own work per battle frame was 5 ms against frames of 13–16 ms. The pace
is set by the GPU process: paths, draw calls, blends. A pre-painted Plaza
helps if it **replaces the per-frame paths and blends with a few large
pictures**. If it adds large pictures on top of the paths, it costs more
fill and texture memory. Decoded WebP layers at 2× are 1930×868×4 bytes
(6.7 MB) each.

## Switching from the Lobby to the Plaza

Main-thread work to start the Plaza scene, at DPR 2.8125: **1.1–1.4 s at 1×**
in this container, and about 6 s with the CPU slowed 4×. The way back,
Plaza to Lobby, is about 0.2–0.3 s at 1×. On the phone, the first switch is
likely several seconds. It may be the "lobby chuyển đổi tab cũng lag" the
owner reported (not yet confirmed which tab they meant).

## Suggestions for the redraw

- Bake whatever doesn't move (ground, buildings, trees, props, the night
  grade) into a few pictures, drawn with one `drawImage` each, rather than
  paths every frame.
- Apply the time of day's grade to the baked pictures (re-bake when the light
  changes, about once a minute), not as a full-canvas blend every frame.
- Keep the glows as pre-drawn discs (already done for the night glows) and
  count the blend changes per frame.
- Measure on a mid-range Android profile: count calls per frame as above, at
  2× and at Low, day and night, before and after.
