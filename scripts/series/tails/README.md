# Soft tails

A tail as a soft chain that hangs on the film's own body: it is late, droops,
swings on and lies on the floor by its own weight. The drawing stays the game's.
Only the 40 links' headings change, so length and thickness can't.

It is not Blender's rope or cloth: a chain in the picture's plane is what the
film's tails are (`engine/tail-chain.ts`), and it gives exactly the numbers they
take. It is worked out in Python with numpy (`soft_tail.py`).

## Use one

`data/<act>.tail.json`, 30 frames a second, about the tail's root, in the body's
own art units, x the way the tail goes and y up:

- `bends`: 41 headings, as `TailPose.bends`.
- `points` and `half`: the middle line, and half as thick as it is there: the
  outline is so far to both sides.
- `under`: how far under the root the floor is. `touches`: from where to where
  the tail lies on it. The dark line goes there, and there the wet floor's
  mirror starts right at the tail; elsewhere it starts as far below the floor
  as the tail is above it.
- `goes`: how fast the tip goes, for the flame: the film leans it by itself.
- `fire`: its flame's height against the game's, in the acts that say one.

`softTailAt(file, t)` (`soft-tail.ts`) gives the `TailPose`. The body has to do
what the act's body does (`bodies.ts`: when it sits down, how high it hops).

Coilemur's tail isn't one of the engine's: `drawSoftCoil(studio, p, pose)`
(`coil.ts`) draws it the film's way (`props/coil-tail.ts`) from the same
`TailPose`, instead of `coilTail`.

## For another shot

    npx tsx scripts/series/tails/track.mts <folder> [act...]   # where the body takes the root
    python scripts/series/tails/swing.py <folder> [act...]     # the soft chain
    npx tsx scripts/series/tails/film.mts <folder> [act...]    # clip, and the film's own faults

A shot of a film can write its own `<name>.track.json` and run `swing.py` alone:
`{"drawn": "pyranda left", "roots": [{"x", "up", "told", "hangs"?}]}`, one root a
frame: `x` along the way the tail goes, `up` over the floor, `told` the headings
its owner wants. `feels.json` says how each tail behaves, `holds.ts` how each
wants to hold it, and `drawn.json` is measured from the drawings (`drawn.mts`).

Copy this folder into the tree whose engine shall draw; a link to it would load
the engine beside the link's target.

Tests: `python -m unittest discover -s scripts/series/tails -p "test_*.py"`.

## Is its weight right?

    python scripts/series/tails/check_in_blender.py <folder>/pyranda-hops-side.track.json [picture.png]

plays the same hop with Blender's own soft body (a tube of springs, as heavy
along its length) and compares. Blender's stiffness was tried until its tail
swings as often by itself as the chain (1.1 a second) and settles as fast; the
rest is its own. Told so, they agree: hanging still their tips are 2% of a length
apart; through two hops 6% on average, Blender's one frame later, and sinking and
rising as far (-0.26 to 0.73 lengths against -0.24 to 0.65). They differ most (a
third of a length, for a moment) after the second landing, where Blender's comes
down later. The floor and the head are not in this check.
