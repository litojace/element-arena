# Story map: wide trail prototype (data only, never merged)
\nRound 4 final: repainted after #1515 (chapter 1, eight stages, nine stops).

Round 3 (owner, 21 Dec: a scene per stop; house style): every stop in a painted scene
of its own place, painted at build time in the comic's Stonewool Vale style. Taken from
the game in the visual harness (dev build), code on `claude/story-wide-trail`, player
state: chapter 1, T1–T3 won (chapter 1 still has ten stages here; #1515's trim to eight
makes the trail shorter: repaint after it lands).

Round 4 (owner: no overlaps, natural perspective, scenery along the road): one camera, props laid on the road's shoulders by depth, every stop's clear zone kept, the Coliseum's plaza at the road's end. Crops in `crops/`: `stop-667-<id>` (3×) and `stop-1440-<id>` for every stop, `boundary-<a>--<b>` (3×) for every scene boundary, `scene-3x-camp-c1-t4`, `scene-3x-canyon-c1-t5`, `scene-3x-coliseum-approach-c1-t8`.

- `story-trail-start-*`: opens centred on the next stop (Stage 4, the Gladiators' Camp).
- `story-trail-mid-*`: after a drag east (the camp, the canyon).
- `story-trail-end-*`: the trail's end: the Coliseum Gate, then the Coliseum (the Keeper).
- `story-trail-arrived-*`: after the win animation (T3's stars, road drawn on to T4).
- `story-trail-667x375.mp4`, `story-trail-1440x900.mp4`: win → stars → road → token hop → T4 pops in, then drags along the whole trail and back.
