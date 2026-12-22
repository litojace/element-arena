Eight ultimates are drawn again as scenes of their own, the companion of the ten redrawn in `claude/signature-effects` and `claude/ultimates-redraw`: each keeps its idea and its silhouette, with real form and material, light from above, a stronger build-up, one peak and a finish that settles.

| Ultimate | What it is now |
| --- | --- |
| Thunderstorm (Voltkit) | one real thundercloud follows its prey; each bolt burns a lightning flower into the floor |
| Sunfire Pillar (Cindrake) | a sun on the floor lights up ray by ray; a braided column melts it, a drake winding up it; the lava cools to a crust and fades |
| Kraken Grasp (Shadopus) | an ink pool to the true edge; arms rise from holes, close like a cage and fling |
| Crystal Cage (Auralynx) | faceted crystal towers grow in a ring, plough inward over the floor and shatter |
| Riptide Wave (Tidefin) | a breaking wave with a curling lip stands behind the white water that strikes |
| Leaf Storm (Pangrove) | real leaf blades turn on their own shadows, then stick in the floor along the burst's edge |
| Wraith Hunt (Duskveil) | a cloaked wraith climbs out of a slit, stands behind its prey, swings a scythe, and goes back down |
| Chestnut Storm (Pyranda) | a burr splits open on its mark like a flower; the roasted nut bounces on to the next |

The owner approved all eight from before/after clips (groups C and D) on 22 Dec.

## What does not change

Play: area, damage, cast and hit times. The warning keeps its shape and size, in `fx.essential`, at the server's radius, and the true edge is drawn at every level and with Reduce motion. No white burst is wider than 60 units or longer than 0.1 s, nothing flashes more than three times a second, and everything fades. No sound changes.

## Code

- One file each in `apps/client/src/ultimate-fx/`, with shared shapes beside them (`cut-at-floor`, `drawn-memory`, `floor-edge`, `flames`, `rounded`).
- The old drawings are gone from the `skill-fx-*.ts` files. `skill-fx-ultimates.ts`, the layer that added to the older ultimates, had nothing left in it and is removed.
- `docs/signature-effects.md` lists what each one is; the table in `docs/ultimate-moment.md` points there.

## Lane: FULL

`node scripts/merge-lane.mjs`: the shared UI changes (`main.ts`), the battle changes, and more than 25 files. It waits for verify and all 30 shards. It comes after the skill-sound PRs.

## Checks

@@NUMBERS@@

Tests: `raised-ultimates.test.ts` and `cut-at-floor.test.ts` hold the edges, the timing, the fades, Low and Reduce motion.

## Picture and sound

Measured against the approved skill sounds in films of a real match on the dark court: every sound starts within 7 ms of the game's own event, every hit is audible within 25 ms, and each main beat's picture lands on that frame or one frame (33 ms) before it. No sound needs moving.

## Design check

- **Rules 2 and 3:** no button, screen or word changes. Each ultimate keeps its champion's element colour.
- **Ink boxes:** none added or dropped.
- **Looked at, frame by frame:** each of the eight on a light and a dark court, before and after; on Low and with Reduce motion; at phone size; and with several ultimates at once. Small marks zoomed in: crystal edges, the wraith's hands and scythe, leaf tips, the burr's spines, the wave's lip, the kraken's suckers.
- Pictures and clips: the `claude/ultimates-upgrade-pictures` branch.
- **README:** @@README@@

## Not checked

No real phone: frame rate was measured in the test browser. The sound match was measured, not judged by ear.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJpegxkRV5Ykzc9GrCW
