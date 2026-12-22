# Camera push: a random shake against one smooth push

Data only, never merged. For the branch `claude/smooth-shake`, against main
at 7c0deec.

- `push-plot.png`: where the picture is drawn, frame by frame, after the
  median of 24 hits on you, before and after (High, 965×434, real time).
- `camera-push-before-after.mp4`: main on top, the branch below; Pyranda hit
  by Auralynx's shot (`scripts/knockback-clip`, `ENEMY=auralynx SKILL=0
  GRAPHICS=high FPS=60`, 43 ms each way). The shake is random: the hits it
  happened to film are milder than the median.
- `measured-<main|new>-<high|low>.json`: the 72 s runs behind the table in
  the PR. `fr` is one row a frame: time, our work (ms), and the picture's
  offset x, y (CSS px); `ev` the casts and the hits on you.
