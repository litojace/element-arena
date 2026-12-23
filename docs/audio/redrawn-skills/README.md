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

## Glacelle: no change

Picture: `claude/skills-upgrade-b` at 3d2b712fc. Each moment of the new
picture already has its sound, on time:

- **Rime Shard:** the hit's own sound plays as the shard breaks. A miss breaks
  in silence, as before: she throws one every 0.33 s.
- **Black Ice:** `ice-break` cracks as the sheet splits into panes.
- **Frost Bloom:** `bloom-freeze` cracks as the crystals stand up.
- **Frost Breath:** the blowing stops with the breath, then `breath-end` fades
  with the last of the fog.

## Coilemur: no change so far

Picture: `claude/skills-upgrade-a` at eeb6e0ec2. **Static Clamp** waits for
its bigger burst.

- **Magnet Lash:** the clank and pull are its loudest moment, on the hit.
- **Coil Swipe:** each swipe has its buzz and clank.
- **Live Wire:** a jolt at each shock; `wire-off` twangs as the wire parts.

## Wombolder (`wombolder.patch`)

Picture: `claude/skills-upgrade-c` at f043dc463.

- **Rump Bump:** the bank of earth it shoves out crumbles 0.12 s on.
- **Burrow Rush:** on a hit, the earth it pushed breaks off and its clods land
  0.15 to 0.35 s after the bump. A rush that meets nobody is as before.
- **Bush Boomerang, Grudge Thump:** no change. The whir, the turn, the catch
  and the two stamps fall on their pictures.

## Auralynx (`auralynx.patch`)

Picture: `claude/skills-upgrade-b` at 60c101f44 (the light's bands got softer
ends since, at 4738984f9; nothing moved).

- **Prism Shot:** the prism breaks wherever it lands, on somebody or not, with
  its colours ringing. A miss had no landing sound.
- **Shatter Paw:** the crystal paw breaks up 0.2 s after it lands.
- **Prism Jab, Facet Guard:** no change. The guard folds as its crystals sink.

## Astrabun: no change

Picture: `claude/skills-upgrade-b` at 60c101f44.

- **Mochi Pound:** the mallet is drawn landing 0.07 s (two frames) after the
  press; the damage, the damage number and the knock are at the press. The
  knock stays there, with the damage: a phone plays sound a little late, so a
  later knock would trail the mallet.
- **Mallet Bop, Sticky Mochi:** the knock and the splat are on the hit; the
  mochi that holds only fades.
- **Moon Hop** was not filmed: its change is look only, at the same timing.

## Mossloth (`mossloth.patch`)

Picture: `claude/skills-upgrade-c` at af147ef65.

- **Lazy Swap:** the big leaves the two come out of rustle open from 0.05 s
  and flop flat by 0.25 s, under the bloop.
- **Seed Spit:** no change. The nut's hop and roll stay silent on a hit and on
  a miss: he spits every 0.3 s, and no champion's basic attack sounds where it
  lands (the hit's own sound plays).
- **Seedling:** no change. It starts to grow on the frame of each grow sound,
  and its jaws shut on the crack, 0.05 s after somebody steps on it.
- **Sloth Time:** no change. The clock of leaves in sap already ticks, slowly,
  under syrup, and the bubble pops as it fades.

## Duskveil (`duskveil.patch`)

Picture: `claude/skills-upgrade-c` at af147ef65. Shade Crawl and Lantern Wisp
are being redrawn, so they are not compared yet.

- **Ghostfire:** each of the three little ghosts goes "poof" into a cloud
  wherever it lands, on somebody or not. A miss had no landing sound. Two that
  land in the same moment make one "poof".
- **Haunted Lantern:** it shoots paper bats now, so three soft beats of paper
  wings follow the clink and the "oo". The creak, the flame and its going out
  fall on their pictures.

## Mystowl: no change so far

Picture: `claude/skills-upgrade-b` at 4738984f9. Only Hush is compared.

- **Hush:** the push of air is on the press, as the down bursts out, and the
  "shhh" dies away while it rolls to the edge and lies down.

## The joined clips

Each move with the approved sound, then the new one:

- `terradon-voltkit-tidefin.mp4` (26.4 s): four moves.
- `wombolder-auralynx.mp4` (17 s): four moves, Prism Shot on a hit and on a
  miss.
- `mossloth-duskveil.mp4` (16.8 s): three moves, Ghostfire on a hit and on a
  miss.

## Applying the patches

`git am` on `claude/for-1-1-sounds` (checked at f581e3f38), in this order:
`mind-maze/mind-maze-walls.patch`, `redrawn-ultimates/three-ultimates.patch`,
then in `redrawn-skills/`: `terradon.patch`, `voltkit.patch`, `tidefin.patch`,
`wombolder.patch`, `auralynx.patch`, `mossloth.patch`, `duskveil.patch`. Each
of those in `redrawn-skills/` also goes on alone.
