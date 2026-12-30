# How cloth lies on the puppets

A garment falls on a posed or moving puppet (Blender's cloth), and is drawn as
clean lines: a reference to draw from, never a picture of the film. Blender is
set up as in [the puppets' README](../README.md).

```bash
<scratch>/venv/bin/python scripts/series/puppet/cloth/play.py scripts/series/puppet/cloth/acts/pyranda-sits.json --out <folder>
<scratch>/venv/bin/python scripts/series/puppet/cloth/test_cloth.py
```

An act takes one to two minutes; at most three at a time. You get:

- `<act>.png`: each frame it `shows`. One frame is drawn in the film's camera and
  near by from the other sides; more than one, in the film's camera, with blue
  dots where the hem would be if it were stiff.
- `<act>.json`: `over`, for each piece what lies right under it in the film's
  camera and how much of the piece is on it; and `hem`, for a moving act, how far
  each part of the hem is above and behind a stiff one, frame by frame (rig units).

Dark thin lines are the bottoms of folds, pale ones their backs. The finished
pictures are in [`renders/cloth`](../../renders/cloth), the reports in `found/`.

## An act

A pose (see the puppets' README) at each key, `at` so many frames of 30 a second,
in `keys`; `wears` a garment of `garments.json`; `shows` the frames to draw;
`then` more frames after the last key, for the cloth to come to rest. A key that is
`even` goes to the next without easing. `cloth` changes how it falls (`CLOTH` in
`wear.py`).

## What it can't say

- The puppet's belly and head are plain rounds, so where the coat is squeezed
  between the nape and a head that is thrown back (`pyranda-crawls`), its small
  crumples mean nothing. Draw one calm edge there.
- A sleeve goes along with its arm and is not sewn to the coat: the seam at the
  shoulder is where the sleeve comes out, without the pull of a seam.
- Buttons, a zip and the hood are not cut.
