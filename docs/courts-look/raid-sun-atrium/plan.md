# Prismell's Sun Atrium in Blender

A glasshouse palace at noon. The floor, its size and every rule stay as they
are: nothing on this floor is solid, and nothing on it looks solid.

- **Floor:** pale marble slabs in four near tones, a small honey diamond where
  four meet, an inlaid band round it (honey, ivory, sage, muted teal). No red or violet light on it. The game keeps
  drawing its own marks on top: the glass inlay, the gold rings, the mirrors'
  tracks, the skylight and the beams.
- **Back:** a marble plinth with orange trees in clay tubs, then a wall of
  round-headed windows in green iron between columns. Colored glass sits only
  in the windows' heads; the gleams on the panes are still and faint.
- **Sides:** raised marble beds of two heights with box balls and flowers, an
  orange tree, a flower pot or a watering can between one and the next, each
  bed planted its own way; a tiled aisle past them.
- **Toward us:** the terrace's own wall with flowers hanging over it, then a
  garden with a pool and a fountain below.
- **Every edge has height and a shaded face** (the coliseum's lesson): plinth,
  beds, corner piers and terrace wall.
- **Glass down both sides:** the camera never sees the side of a wall, so a
  glazed wall along an aisle would be a line. Screens stand across each aisle
  instead, facing us, one behind the other: two round-headed windows each.
- **Clouds:** none yet. They are painted into the windows' sky and the sky over
  the roof once the cloud kit (#2140) is in 2.0.

## After the first look (31 Dec 2026, the coordinator's notes)

The form stays; it had to say "glasshouse", not "garden terrace". Status:

| Note                                                       | In the model                       | Seen in the game    |
| ---------------------------------------------------------- | ---------------------------------- | ------------------- |
| Glass seen from the sides too                              | yes                                | after the next make |
| Floor: ivory, at today's brightness                        | yes, white on it 2.01 (today 1.98) | after the next make |
| An inlaid mosaic border, flat                              | yes                                | after the next make |
| Bright noon garden, clear colored heads below the boss bar | yes                                | after the next make |
| Colored light on plinth and aisles only                    | yes                                | after the next make |
| Beds that differ                                           | yes: flowers, lilies, box, mixed   | after the next make |
| Cream back in the terrace wall's top edge                  | yes                                | after the next make |
| Corner piers: a plain stone cap, no gold ball              | yes                                | after the next make |

The shipped pictures are still the first look's, so `court-modeled.test.ts`
fails until the next make.

## To fix before the next make (the coordinator on 1ecde4ef4)

The glass screens, the mosaic and the neutral floor are right and stay.

1. **Screens and beds each get their place.** A screen stands from the outer
   post to a pier on the bed line. Each bed starts in front of its screen's foot
   and ends before the next beam: nothing of a bed shows through or above a
   beam, no tree stands before a window. Every bed's foot and shadow rest on the
   aisle.
2. **The outer iron rail** reads as a thin green line running down past each
   screen: give it feet and a shadow, or stop it at the screen.
3. **The pier on the bed line carries the glasshouse** in the 45 px the middle
   shot shows: a green iron bracket, a colored glass lantern or a quarter arch.
4. **The mosaic's wave turns its corners cleanly:** look at 4x.
5. **Straight lines:** use the shared brush's setting against drift
   ([modeled-courts.md](../../modeled-courts.md), "Built things are straight")
   once its name is posted on #320. If it isn't there by the make, make without
   it and tell the coordinator: the straight version comes before the owner looks.
