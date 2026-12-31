# The posing puppets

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
and which part covers which; under `shoulders` both armpits, and the torso's
outline from its top round by the picture's right, with what is before each
stretch of it. It ends with 1 if a pose is refused: a limb or ear
that can't reach (and by how much), parts that pass through each other, parts
the pose says touch and don't, a drawn hip or shoulder that comes out of the
torso, or a stretch past its limit. `--no-pictures`
is for trying numbers. `--through rod` adds `-through.png`, that thing as if of
glass, and prints how much of each part it covers.

## A pose

See `poses/`. `film` is a spot in the place's drawing units and `depth` how far
behind the place's plane it is (below 0: nearer to us).

- `things`: `box`, `letters`, `stump`, `floor`, or a `bag` that is `held`. A pose
  that is in no place of the film yet uses the place `room` and gives spots in
  rig units instead (`room`: right of the eye, away from us, up): `ground`,
  `bench`, `step` and `cake` have a `size` there, a `tank` is `wide` (half) and
  `up`, and `box` a `tilt`, how
  high its `lid` is and how far that stands `over` its ends, both in the box's
  own units, two to a rig unit. It is always as deep as the film's (45 rig units).
  A `rod` is round and level, `thick` and `long` in drawing units with its
  middle at `film`; `at` on it is degrees round from its front over its top (90),
  and rig units along it to the right.
- `figure`: `who` (`voltkit`, `pyranda`, `cindrake`, `mossloth`, `coilemur`, `shadopus`), how big it is `drawn`, its `neck`, how `body` and `head`
  `lean`, `bow` and `turn`, which way it `faces`.
- `paws`, `feet`, `ears`: a `film` spot, a `body` spot (rig units from the
  neck), or `on` a side of a thing (`lid.top`, `box.front`) `at` so far across
  and along it. `elbow` is the way an elbow points. On something round, `wraps`
  is how many degrees further the mitt or foot lies on it (below 0: the other
  way), and `heel` how many back.
- `roots`: its `shoulder` and `hip` (from the neck, as on its right) where a pose
  draws them forward or up, as hanging does. `hipL` or `shoulderR` is that one
  alone: hips and shoulders that twist.
- `figures`: more than one, in place of `figure`; their parts are then called
  `pyranda.earL`. In a `room` a figure has its `hips` there, not a `neck`, and
  a foot may have its `sole` there, or its `knee`: the spot it kneels on, with
  the shin and the back of the foot flat behind it.
- `holds`: a `spoon` or `chestnut` in a `paw`, `held` that way.
- `tail`: `turn` from its own left toward its back, and `lift`. Or a soft one:
  `lies` is where it goes, straight behind the figure from its root (back, up) in
  the room, and `half` how thick it is there. `soft_tail_on.py` works both out.
- `touches`: the pairs of parts that must touch.
- `joints`: where a drawing has its `hipL`, `hipR`, `shoulderL`, `shoulderR`
  (`film` spots). One that is over 1 rig unit less deep in the torso than the
  body's own is refused: the flat top of that limb comes out when the body
  lifts or tilts. Without `joints` this is not checked: the puppet's own hips
  and shoulders always move with its body.
- `squash`: a part made longer (over 1) or pressed (under 1), keeping its
  volume: `body`, `head`, `earL`, `earR` up to 1.25, `armL`, `armR` up to 1.1
  (Shadopus's up to 1.5, and 2 when the pose names the script's `gag`).
- `by`, with a Shadopus arm: the spots it lies on along its way, in order. `on`
  a `tank`, `at` is degrees round it from its front, and up. It bends at most 66
  degrees in a joint, as drawn, and is refused before anybody's face.
- `reaches`: the same for its `tail` and `eighth`, the arms at its back, and its
  four legs: `legLo` and `legRo` (outer), `legLi` and `legRi` (inner). The eighth is out of sight, and not made, unless the pose has it (`eighth: {}`
  holds it up, the tail's mirror).

A pose ending in `-drawn` is one of our drawings with its depth filled in, and
one ending in `-asked` is what a script asks for; the test holds that these are
refused and the worked-out ones (`-puppet`) stand.

## Decided: episode 3's last picture

Shadopus clings to the front of the water tank, its back to it, so that all eight
arms and the whole face are seen: `poses/trial-tank-before-puppet.json`, drawn in
`../renders/shadopus-tank.jpg`. Coilemur's tail drags it round to the front before
the freeze. In rig units (a champion is 85 tall):

- The tank is 32 across, and its arms are 1.5 long. By their length alone, 34 is
  the widest that six of them still get past the edge of; only 32 is checked in
  depth.
- The back of its head rests on the tank's top and its feet hang, so the tank may
  be any height that keeps them off the floor.
- Four arms show at each side of its body. Six go round out of sight; the two
  inner legs are too short to wrap and press on the tank's front.
- Coilemur is not in that pose: the framing with it below is not tried.

## On the floor

`ground.py` says what of a figure in an act (`cloth/README.md`) is on the floor:
each contact, how far it lies, and from where to where its shadow is dark there,
in rig units from the spot under the middle of its hips and in the film's pixels;
its joints; and its outline, also with its garment (`--worn`). `ground_sheet.py`
puts that on one page.

```bash
<scratch>/venv/bin/python scripts/series/puppet/ground.py scripts/series/puppet/cloth/acts/pyranda-crawls-on-its-knees.json --out <folder> --worn
<scratch>/venv/bin/python scripts/series/puppet/ground_sheet.py <page.jpg> <folder>/pyranda-crawls-on-its-knees.json
```

`--in roof-near` puts it under another place's eye. Episode 3's are in
`../renders/floor`: Pyranda sitting, and crawling on mitts and knees
(`crawls.mp4`: two steps, 30 frames a second), at its shots' cameras and `near`. A step brings it 8 rig units
(0.094 of its height): with these arms and legs a longer one makes a mitt or a
knee slide.

## A thing at rest

`rest/` has episode 2's wooden spoon, carved in one piece. `spoon.json` holds its
measures: the length, the width and the grip of the film's first drawing; its
bowl 4 cm deep, from how wide that drew it edge-on. `spoon_form.py` makes
`props/spoon-form.json` of them, which the film and Blender both read.

`spoon_lies.py` lays it down by its own weight: on the belly of its bowl and the
end of its handle, 3° up toward the bowl. The cake and Cindrake's feet beside it
are not modeled.

```bash
<scratch>/venv/bin/python scripts/series/puppet/rest/spoon_form.py
<scratch>/venv/bin/python scripts/series/puppet/rest/spoon_lies.py --out <folder>
<scratch>/venv/bin/python scripts/series/puppet/rest/spoon_sheet.py <page.jpg> <folder>
<scratch>/venv/bin/python -m unittest discover -s scripts/series/puppet/rest -p "test_*.py"
```

`at_rest.py` which two points of a side view touch · `spoon_form.py` its form ·
`spoon_solid.py` the solid ·
`kitchen_lens.py` episode 2's camera along the bench · `spoon_lies.py` its pictures
and numbers · `spoon_sheet.py` their page.

## What it does not know

Where a drawing's parts are in depth is what its notes say, not measured. The
figures are ellipsoids and tubes: no cheeks, scarf or fingers. Voltkit's cape is
seen but never refused (`soft`): cloth gives way. Overlaps
under 1 rig unit (2 between parts of one body) are let pass as fur.

Where the parts are is tested against the 2.0 drawings from the front and from
behind; `../renders/puppet-turns.jpg` lays the drawings over the puppets. In
profile the drawings turn the ears, the magnet and the cape toward us; the
puppets don't.

Cindrake's arm bones are the film's own (`engine/skeleton.ts`). Coilemur's are
measured the same way, on the arms the game draws (`plush/arm-poses.ts`): its
own are 2 percent longer than Cindrake's from the front and up to 10 in
profile. Shadopus's arms are its drawn ones uncurled, in chains of short
bones (`chain.py`): two in front 26.7 long, two at its back 46.3, two outer legs
22.8 and two inner ones 14.6. One that goes through itself is refused. How far
they get round a tank: `renders/shadopus-tank.jpg`.
Pyranda's tail starts 2.5 higher than drawn, so that it lies on the floor.
A stiff tail and a stiff neck are all they have: a drawn tail may bend away.

## Files

`shapes.py` solids · `things.py` what is touched · `body.py` a figure ·
`limbs.py` two bones · `chain.py` a tentacle · `squash.py` stretch · `film_view.py` the camera and the
flat picture · `pictures.py` a pose's pictures ·
`ground.py` what is on the floor · `ground_sheet.py` its page · `outline.py` the line round a picture ·
`steps.py` a step again and again · `soft_tail_on.py` the soft tail on a pose ·
`checks.py` what is wrong · `shoulders.py` armpits, and what covers the torso's outline · `report.py` a pose worked out · `builds.json`, `places.json`
measures.
