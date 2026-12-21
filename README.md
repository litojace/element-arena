# Knockback clip: a Tide Needle hit, before and after the eased shove

Data only, never merged. Made with `scripts/knockback-clip` (branch
`claude/eased-knockback`): Pyranda hit by a Tidefin's Tide Needles (20 px
knockback each), the game's server in the page, 43 ms each way, Low
graphics, 844×390, frames stepped at 30 fps.

- `needle-hit-before-after.mp4`: main 56c8fef on top, the PR below.
- `needle-hit-strip.png`: frames 8–13 around the first hit, cropped; under
  each, where your fighter is drawn (world x). The camera follows your
  fighter, so on screen the push shows as the court sliding.
- `before.json`, `after.json`: every frame's drawn position and hits so far.
- `before.mp4`, `after.mp4`: the full clips.

Drawn x moved each 30 fps frame at each hit (px):

| Hit | main (before) | PR (after) |
| --- | --- | --- |
| 1 | −0.8, −19.2 | −5.9, −8.7, −5.4 |
| 2 | −9.6, −10.4 | −10.8, −8.4, −0.8 |
| 3 | −19.2, −0.8 | −5.9, −8.7, −5.4 |
| 4 | −8.8, −11.2 | −10.8, −8.4, −0.8 |
