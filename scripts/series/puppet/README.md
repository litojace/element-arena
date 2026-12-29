# The posing puppet (a trial)

Plain round figures in 3D, seen by the film's own camera, to find out how deep
things are and what covers what **before** a pose is drawn. It draws nothing
for the film.

## Run it

Blender comes as a Python module, about 1 GB. Keep it out of the repo:

```bash
python3.13 -m venv <scratch>/venv && <scratch>/venv/bin/pip install bpy pillow
<scratch>/venv/bin/python scripts/series/puppet/puppet.py scripts/series/puppet/poses/*.json --out <folder>
<scratch>/venv/bin/python -m unittest discover -s scripts/series/puppet -p "test_*.py"
```

A pose takes about a second. For each you get `<name>.png` (the film's
camera), `-joints.png` (with the bones), `-above.png` (without the head),
`-side.png`, and `<name>.json`: the joints in film units and pixels, each
bone's turn from straight down and how long it looks, what hides each joint,
and which part covers which. It ends with 1 if a pose is refused: a limb or ear
that can't reach (and by how much), parts that pass through each other, parts
the pose says touch and don't, a drawn hip or shoulder that comes out of the
torso, or a stretch past its limit. `--no-pictures`
is for trying numbers.

## A pose

See `poses/`. `film` is a spot in the place's drawing units and `depth` how far
behind the place's plane it is (below 0: nearer to us).

- `things`: `box`, `letters`, `stump`, `floor`, or a `bag` that is `held`.
- `figure`: `who`, how big it is `drawn`, its `neck`, how `body` and `head`
  `lean`, `bow` and `turn`, which way it `faces`.
- `paws`, `feet`, `ears`: a `film` spot, a `body` spot (rig units from the
  neck), or `on` a side of a thing (`lid.top`, `box.front`) `at` so far across
  and along it. `elbow` is the way an elbow points.
- `touches`: the pairs of parts that must touch.
- `joints`: where a drawing has its `hipL`, `hipR`, `shoulderL`, `shoulderR`
  (`film` spots). One that is over 1 rig unit less deep in the torso than the
  body's own is refused: the flat top of that limb comes out when the body
  lifts or tilts. Without `joints` this is not checked: the puppet's own hips
  and shoulders always move with its body.
- `squash`: a part made longer (over 1) or pressed (under 1), keeping its
  volume: `body`, `head`, `earL`, `earR` up to 1.25, `armL`, `armR` up to 1.1.

A pose ending in `-drawn` is one of our drawings with its depth filled in; the
test holds that these are refused and the worked-out ones (`-puppet`) stand.

## What it does not know

Where a drawing's parts are in depth is what its notes say, not measured. The
figures are ellipsoids and tubes: no cheeks, scarf, cape or fingers. Overlaps
under 1 rig unit (2 between parts of one body) are let pass as fur.

## Files

`shapes.py` solids · `things.py` what is touched · `body.py` a figure ·
`limbs.py` two bones · `squash.py` stretch · `film_view.py` the camera and the
flat picture · `checks.py` what is wrong · `builds.json`, `places.json`
measures.
