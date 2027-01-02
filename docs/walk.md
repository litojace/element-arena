# How champions walk

Owner, 31 Dec 2026: "hành động bước đi của tướng cũng run run quá ko tự nhiên"
(a champion's walk shivers and isn't natural). The old walk swung both legs by
one sine of the clock and bounced the body at each of its turns: at a slow walk
the body was jolted by 1.6 units (a champion is about 75 tall) every sixth
frame, and the feet slid over the ground. The owner approved the one below the
same day ("Duyệt dáng đi mới").

## The idea

Everything comes from **how far the champion has gone over the ground**, never
from the clock.

- A foot stays where it was put down while the body goes over it, then swings
  on to the next place, a reach ahead.
- The body is lowest as it takes the weight and highest between two steps: once
  up and once down a step, and nothing else shakes it. The head goes along with
  only part of that.
- Steps come as often as the speed asks, up to what the legs can do. Past that
  a walk becomes a run, with a short time in the air between two steps.
- The arms swing gently against the legs; the body leans a little into its way,
  or to the foe as it backs away.
- It sets off with the foot that is further back. Standing still, one foot after
  the other takes a small step home.
- Seen from the side both feet keep to nearly one line, and the hips come over
  it, so that a leg reaches as far ahead as behind.
- Standing, the breath fills the chest and the feet stay put.

It is drawing only: speeds, hit boxes, the server and the timing of moves know
nothing of it.

## Where it is

| File                                    | Its job                                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `animation/walk.ts`                     | The steps: where each foot is, how high the body is, the arms' swing                                    |
| `animation/walk-legs.ts`                | Each champion's gait (`gaitOf`) and leg (`legOf`), and how a leg is set for its sole to be on its print |
| `animation/rig.ts`                      | Puts it on the rig of fights, comics and stages                                                         |
| `plaza/plaza-steps.ts`, `plaza-gait.ts` | The same steps on the Plaza's rig                                                                       |
| `story/comic/comic-timing.ts`           | A comic's walker goes at one pace, and eases into its first step and out of its last (`strolled`)       |

Champions that hover (`HOVERING` in `creature-design.ts`) take no steps.

## For a new champion

It walks with the light gait as it is. Give it its own in `walk-legs.ts` if it
is heavy, short of leg or has feet with no leg drawn (Halcyra's toes would come
off its body at the others' reach, so it takes small quick steps). The leg's
length is the bare leg's, never a costume's picture: that one has room round it,
and the foot would slide.

## For a comic

A walker's feet go by its real speed, so a way too long for its time turns into
a run and a slide. About 50 to 75 units a second is a walk. Give it more time,
or let it begin nearer, and let its bubble come after it has arrived.

One who goes away down a road (`goesFar`) hardly moves on the picture, so its
place there can't tell its feet how far it went: the comic does
(`AnimationPose.treads`, the ground gone over and the time of a step).

## What it can't do

- Walking toward or away from the camera, a step is foreshortened: a foot goes
  0.4 of its way down the picture, so it still slides a little against the
  ground. Showing more takes the top of the leg out from under the belly.
- At a fight's full speed the legs are as quick as they look right, and a
  planted foot slips by about a third of the way.

## Numbers and films

`tests/unit/champion-walk.test.ts` holds all 18 to it on the battle's rig: a
planted foot slides over less than 0.06 of its way from the side (Shadopus
0.21: its tentacle turns beside its picture's middle), the body is jolted by
less than 0.2 units a frame at a walk and 0.45 at a run, it goes up once a step,
and the steps follow the speed. `tests/unit/plaza-gait.test.ts` holds the
Plaza's.

To see one: [scripts/walk-clip](../scripts/walk-clip/README.md) films the rig
alone, a comic, the Plaza and a fight, and measures them.
