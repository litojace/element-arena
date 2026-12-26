# 2.0: warning rings that fall short above and below

Fights hit in true circles. Round marks on the floor are drawn 82% as high as
they are wide, so somebody straight above or below can be hit outside the mark.
A body's radius is 24 px. Below: every champion mark that falls short by more.
Raid bosses were not measured.

| Move | Reaches (px) | Drawn above/below | Short by |
| --- | ---: | ---: | ---: |
| Aftershock, on whoever moves (Terradon) | 318 | 262 | **56** |
| Leaf Storm's burst (Pangrove) | 298 | 246 | **52** |
| Electromagnet, once it stands (Coilemur) | 248 | 205 | **43** |
| Radiant Flare's pull (Lumoth) | 200 | 164 | 36 |
| Haunted Lantern's sight (Duskveil) | 304 | 271 | 33 |
| Leaf Storm's blades (Pangrove) | 174 | 144 | 30 |
| Whiteout (Glacelle) | 178 | 148 | 30 |
| Full Moon (Astrabun) | 168 | 139 | 29 |
| Overgrowth (Mossloth) | 216 | 189 | 27 |
| Mind Maze (Mystowl) | 148 | 123 | 25 |
| Radiant Flare's burst (Lumoth) | 148 | 123 | 25 |

Just under a body: Thunderstorm 22, Frost Bloom 21, Chestnut Storm 21, Black
Ice 18, Sloth Time 17, Sunfire Pillar 14, Crystal Cage 8.

Left out: rings that show at the moment of the hit, too late to warn (Hush,
Eyespot Flash, Grudge Thump, Static Clamp's jump, Daybreak, Static Glide,
Shell Up).

- **Reaches** is how far off the edge of a body still gets hit, asked of the
  server's own simulation in 2 px steps, above, below and to the side: the same
  in all three. Radiant Flare's pull, not a hit, is counted the same way.
  Thunderstorm's and Chestnut Storm's come from their data and the 82%.
- **Drawn** is the middle of the edge line: read from the drawing's own calls,
  or from the radius and the 82% (Leaf Storm, Electromagnet).
- The caster's aim preview already draws true circles, so today a player aims
  with a circle and sees a flatter ring land.

![The three worst](rings-worst.png)

`rings-worst.png`: 2.0 on the left, the same moment with true circles on the
right, on a 1280x720 screen. In all six the foe is being hit. On the left its
body stands outside the ring. In the trial only the edge, its light wash and
the poles' arcs became round: Aftershock's cracked floor, the blades and the
magnet's sparks still have the old shape and would have to follow.
