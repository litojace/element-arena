# Startup curtain runner: before and after (pictures for the owner)

Pictures only, never merged. Every picture is the real game: the startup
curtain in the visual harness (the real client, a fake server that wakes
after 7 s, then the real startup steps), at the game's own sizes and
background. BEFORE is main at 394ac05; AFTER is branch
`claude/curtain-runner-gait` (draft PR).

- `<size>-before.mp4`, `<size>-after.mp4`: one whole start, real speed
  (25 fps, CSS pixels), labelled on top.
- `<size>-before-vs-after.mp4`: the two stacked, before on top.
- `<size>-stills-before-after.png`: 2x screenshots at three moments (server
  waking 2.5 s in; 0.7 s and 1.4 s after it answers).
- `<size>-runner-zoom-4x.png`: the runner cut from those stills, 4x CSS
  pixels, nearest-neighbour (waking and running). The shadow is the same
  in both (the owner keeps it): a hard drop shadow, and the drawing's
  floor ellipse, the grey patch on the bar under its paws.

Second round (17 Dec, after the owner kept the shadow): the after
pictures were retaken on the PR's commit 14c494b.

Sizes: 667x375, 844x390, 852x393, 1440x900.
