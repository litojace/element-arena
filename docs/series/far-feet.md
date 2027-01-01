# The far foot of one seen from the side

On ground seen from above, the far sole of somebody in profile ends a little
higher in the picture than the near one. In episode 1 both are on one line, as
the game's own standing legs are (`scripts/series/engine/gait.ts`, one ground
line). That stays so in episode 1: the coordinator's decision, 31 December 2026. The numbers are for the episodes that come.

How much higher, in px of a picture 1080 wide:

`(y - eye) * d / (far + d) * zoom`, with `d = apart * tall / 85`

- `y`: the ground line of whoever stands there; `eye` and `far`: how high the
  place's eye is, and how far off (`episodes/ep1/box-views.ts`);
- `apart`: how far apart the feet are from the front, 11.8 rig units (a turn
  on the way) to 14.6 (the game's front pose).

| Where (episode 1)        | The lens gives |
| ------------------------ | -------------- |
| At the door, 36–52 s     | 21–48 px       |
| At the table, 8–60 s     | 9–24 px        |
| On the path, 98–121 s    | 16–27 px       |
| On the bridge, 128–131 s | 12–17 px       |

The bridge is an estimate: it has no distance of its own, so the woods' 900
units are used. At the door the whole of it would hide most of the far foot
behind the near leg; 3 rig units (13–25 px) at most keep both in sight.
Crops of all of them: `ep1-far-feet.jpg`.
