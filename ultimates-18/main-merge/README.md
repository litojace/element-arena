# The 18 ultimates before and after main was merged in, 24 Dec

`c3b97ce5c` (before) against `7b400f660` (main `c18f9168d` merged in): the same
342 stills each at High and at Low, compared pixel by pixel.

- `high-widest-apart.webp`, `low-widest-apart.webp`: the nine widest pairs at
  each level: before, after, and where they differ. The outlines that light up
  are a frame or a camera step apart; no ultimate's drawing changed.
- `feet-the-shadow.webp`: the one real change, at 4x: main's new fighter
  shadow (smaller, soft, under the feet), and Mossloth's moss ring closer in.

`close-shots-before-after.webp` is another matter: `c3b97ce5c` (upper row of
each pair) and `5e750ad33` (lower), a target 110 px away with four inputs
unanswered (about 0.13 s). Rows: Magnet Lash, Mossloth's first skill, Seed
Spit, Ink Jet, Shadopus's basic, Static Lance. Magnet Lash gets its magnet
reeling in whoever it caught, and what a shot leaves goes on the way it flew.

Astrabun's pair at 1.60 s at High differs in who stands in front: both
fighters stand on the very same spot, a tie. The film before the merge at Low
already shows it the other way.

## Point blank, 24 Dec (`c3b97ce5c` before, `9b18c7867` and `f12224dbe` after)

`point-blank-before-after.webp`: a target 70 px away. A shot that hits in the
step it was let go is in no snapshot, so no screen ever drew it. Magnet Lash had
no magnet; the lance, the ink, the seed, the scales and the shadow's hands went
the wrong way or lay as if the shot had flown right. Now they come from where
the screen shows whoever threw them. The lance stands more upright there, clear
of its thrower's face.

## Lighter, 24 Dec (`c336823a2`)

- `lighter-leaves-and-flowers.webp`: in the game, before and after.
- `lighter-same-frame-3x.webp`: the same frame painted both ways, 3x, and where
  they differ (times four): stray pixels on the edges.

| Paint, ms (cloud container's CPU renderer) | High | Low |
| --- | --- | --- |
| Overgrowth, grown, every flower open | 17.0 to 14.8 | 8.9 to 7.6 |
| Overgrowth, all its moments | 12.9 to 11.8 | 6.5 to 5.8 |
| One Leaf Storm blade | 1.52 to 1.36 | 0.59 to 0.51 |

High is the High drawing at High's resolution, Low is Low's at Low's.
