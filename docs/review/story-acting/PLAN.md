# Acting in the story comics, the film's way

The owner, 31 Dec: use the film's system of expressions and gestures for the
story comics too, so that faces and gestures fit what is said and look alive.

This is the plan, from both sides' code and from drawings of the game's own
champions and skins bent in the browser. What was not checked says so.

## What the comics take as it is

| From the film                                                       | In the comics                                                                                                           |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Faces                                                               | Shared already (`art/story-faces.ts`): seven told moods, where the eyes look, a change behind a blink                   |
| Arm poses in degrees: upper arm and forearm, out from straight down | The same numbers, for the poses a comic needs                                                                           |
| An arm keeps its length, its elbow bends one way                    | Held by the geometry, not by care: a bent arm is the drawn arm's own line with other headings (`animation/arm-bend.ts`) |
| The upper arm comes from under the torso, the forearm lies over it  | The same, from the front                                                                                                |
| Look, then act, then rest about 0.4 s                               | In a gesture's own timing: eyes and head lead, arms follow, then it holds                                               |
| Breath moves chest and head, never the feet                         | The rig breathes already                                                                                                |

## What is made anew: a bent arm for every look

The film draws its bent arms new, in each champion's colors. That carries no
sleeve, and "you" may wear any of about 28 skins for each of 18 champions. So
the comics bend **the picture the rig has already loaded**: it is straightened
once along its own line and laid along the bent one, in slices. Outline, cuffs,
coils, crystals and claws come along, and there is no new art to draw or load.

| Look                       | Inward (paws on the belly, lap, hips)                                    | Outward (offer, shrug, point)                                                             |
| -------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Own look                   | The resting arm, bent                                                    | The raised drawing, palm to the reader; Mossloth, who has none, the resting arm           |
| A skin with sleeves        | The resting arm, its sleeve growing softly out of the shoulder           | The raised drawing in its sleeve. The resting arm would pull the sleeve into a bat's wing |
| A paw that holds something | That arm stays: a sword or a mallet bent like rubber. The other arm acts | the same                                                                                  |

Looked at from the front: Voltkit in 24 skins, and one skin each of Cindrake,
Mossloth and Terradon. From the side: those, Lumoth and Pyranda.
**Not looked at yet:** the other skins one by one.

## Who has no arm to bend

| Who                                  | Why                                          | Acts with                                                              |
| ------------------------------------ | -------------------------------------------- | ---------------------------------------------------------------------- |
| Pyranda                              | Folded arms round its chestnut               | The raised drawing bends well outward; inward it keeps its folded arms |
| Sunbara                              | Folded arms under its cloth                  | Body, head, ears                                                       |
| Shadopus                             | Tentacles                                    | Its own arms turned whole, body, head                                  |
| Duskveil, Glacelle, Halcyra, Mystowl | A lantern in wide sleeves, fins, wings, none | Wings or fins turned whole, body, head, tail                           |
| Astrabun                             | A mallet in one paw                          | Its other arm                                                          |

## What it can't do well

- A paw never touches the face, the chin or the top of the head: the arms are
  too short, as in the film. Thinking is a tilted head and paws on the belly.
- Mossloth sitting with its paws in its lap: its long claws come out under its
  feet (seen 31 Dec). It needs its own lap for sitting before a comic uses
  `worry` or `shy` on a seated Mossloth.
- From behind, nobody's arms bend: they are hidden.
- A thing held in a paw does not tip with the wrist.
- Guests (Keepers, villagers, pets) have rigs of their own: they get the lean
  and the timing, not the arms.

## The kit

- `animation/arm-bend.ts` (geometry), `animation/arm-strip.ts` (pixels),
  `animation/bent-arms.ts` (the rig's pictures, seated like the seated legs
  and hugging arms). One call in `rig.ts`.
- `AnimationPose.acting`: what a body does over its pose. Unset everywhere but
  in a comic, so fights and stages do not change.
- `story/comic/acting/`: the gestures as shared data. Each is arms, body,
  shoulders, head, ears and tail together; a champion's own character is a
  table there. No branch for one comic.
- `ComicActor.acts`: which gesture, from when, until when.
- The still shows the last gesture held. With Reduce motion a gesture is a new
  pose, without the way to it. Low keeps all of it.

## What it costs

|                         |                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| New files to load       | None                                                                                                  |
| Painting one bent arm   | About 0.8 to 1.1 ms with the CPU slowed 4 times, only while it moves; an arm that holds costs nothing |
| Memory for one bent arm | About 95 KB at a phone's size, 380 KB at twice that, freed with its panel                             |
| In fights               | Nothing                                                                                               |

Measured in Chromium in the cloud, **not on a phone**.

## Order

1. The kit, with tests: length, elbow, stills, Reduce motion.
2. **Sample: chapter 2's opening**, acted anew from first bubble to last, filmed
   "Hiện tại | Mới". It has the most of one champion talking (Tidefin, 8 of 12
   bubbles), from the side, near and from the front.
3. After the owner's yes: chapters 1 to 7, with a table of every bubble. The
   finale waits.
