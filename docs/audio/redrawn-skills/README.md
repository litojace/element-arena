# Basics and skills: sounds for their new pictures

Only the moves whose new picture shows something the approved sound lacks.
The approved sound stays, nothing is louder at its peak, and each addition
waits for the owner's yes. The clip plays each move twice on its new picture:
the approved sound first, then the new one.

## Terradon (`terradon.mp4`, `terradon.patch`)

Picture: `claude/skills-upgrade-c` at 03d944f1.

- **Boulder Swipe:** the boulder breaks where the swing ends, 0.12 s on.
- **Shell Up:** the shell's stone plates land 0.18 s after it bursts.
- **Shell Ricochet, Aftershock:** no change. The scrape, the knocks off the
  walls and the hopping plates have their sounds already.

## Voltkit (`voltkit.mp4`, `voltkit.patch`)

Picture: `claude/skills-upgrade-a` at eb85f6b73.

- **Static Lance:** wherever it lands, on somebody or not, its point goes into
  the floor 0.06 s on and it splits at 0.3 s. A miss had no landing sound.
- **Spark Dart, Lightning Rod, Static Glide:** no change. The dart's bits and
  the ring's bolts are light static, and the rod folds as its current dies.

## Tidefin (`tidefin.mp4`, `tidefin.patch`)

Picture: `claude/skills-upgrade-b` at f66a612f5.

- **Tide Double:** the double slumps and drops back into its puddle, a small
  splash 0.2 s after the pop.
- **Tide Needle, Gill Siphon, River Dash:** no change. The siphon's sips come
  every 0.3 s, as its gulps do; the river it leaves behind only lies and dries.

## Applying the patches

`git am` on `claude/for-1-1-sounds` (checked at 84ba07ef0), in this order:
`mind-maze/mind-maze-walls.patch`, `redrawn-ultimates/three-ultimates.patch`,
then in `redrawn-skills/`: `terradon.patch`, `voltkit.patch`, `tidefin.patch`.
Each of those in `redrawn-skills/` also goes on alone.
