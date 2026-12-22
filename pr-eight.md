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

The owner approved all eight from before/after clips (groups C and D) on 22 Dec. Added after that, and approved by the coordinating session: Wraith Hunt's knockout (the wraith bows, its hood's light goes out, a small teal flame curls up; no soul), and a 0.15 s fade for the wraith's circle and Sunfire's rim, which used to go in one frame.

## What does not change

Play: area, damage, cast and hit times. The warning keeps its shape and size, in `fx.essential`, at the server's radius, and the true edge is drawn at every level and with Reduce motion. No white burst is wider than 60 units or longer than 0.1 s, nothing flashes more than three times a second, and everything fades. No sound changes.

## Code

- One file each in `apps/client/src/ultimate-fx/`, with shared shapes beside them (`cut-at-floor`, `drawn-memory`, `floor-edge`, `flames`, `rounded`).
- The old drawings are gone from the `skill-fx-*.ts` files. `skill-fx-ultimates.ts`, the layer that added to the older ultimates, had nothing left in it and is removed.
- **For every skill effect** (`drawEachFrame`, `fx-kits.ts`): an effect begun as another ends was drawn twice in its first frame, so see-through parts showed darker. It is drawn once now; `draw-each-frame.test.ts` runs Phaser's own tween manager.
- **Low's glow budget test** (`match-flow-budget.spec.ts`) brings light of its own. The fight's champions glow too little now to reach the budget (0.59 to 0.63 screens against 0.75), so the check had stopped testing anything. With the budget taken away, it fails.
- `docs/signature-effects.md` lists what each one is; the table in `docs/ultimate-moment.md` points there.

## Lane: FULL

`node scripts/merge-lane.mjs`: the shared UI changes (`main.ts`), the battle changes, and more than 25 files (counted with the branches this one is built on: `claude/signature-effects` and `claude/ultimates-redraw`). It waits for verify and all 30 shards. It comes after the skill-sound PRs.

## Checks

On 58af34d15, in the cloud container:

- Unit and integration: 8,498 passed, 1 skipped. Typecheck, lint and build pass.
- `match-nothing-loads`, `battle-performance`, `match-flow-budget`: 15 passed.
- `effect-budget`: passed, no limit raised. Alone, in screens of glow and smoke, and particles (limits 0.6, 1 and 450):

| Ultimate | Glow | Smoke | Particles |
| --- | --- | --- | --- |
| Thunderstorm | 0.04 | 0.00 | 56 |
| Sunfire Pillar | 0.11 | 0.04 | 83 |
| Kraken Grasp | 0.02 | 0.00 | 32 |
| Crystal Cage | 0.01 | 0.00 | 82 |
| Riptide Wave | 0.01 | 0.02 | 83 |
| Leaf Storm | 0.01 | 0.00 | 78 |
| Wraith Hunt | 0.04 | 0.07 | 37 |
| Chestnut Storm | 0.06 | 0.04 | 114 |

Four fighters' ultimates at once (Pyranda, Cindrake, Mystowl, Sunbara): 0.15 glow, 0.13 smoke, 192 particles (limits 2.6, 2.9 and 700). That is one run. Runs on earlier code the same day came to between 0.15 and 0.44 glow, 0.12 and 0.55 smoke, 169 and 386 particles.

Tests: `raised-ultimates.test.ts` and `cut-at-floor.test.ts` hold the edges, the timing, the fades, Low and Reduce motion.

## Picture and sound

Measured against the approved skill sounds in films of a real match on the dark court: every sound starts within 7 ms of the game's own event, every hit is audible within 25 ms, and each main beat's picture lands on that frame or one frame (33 ms) before it. No sound needs moving.

## Design check

- **Rules 2 and 3:** no button, screen or word changes. Each ultimate keeps its champion's element colour.
- **Ink boxes:** none added or dropped.
- **Looked at, frame by frame:** each of the eight on a light and a dark court, before and after; on Low and with Reduce motion; at phone size; and two of the same ultimate at once. Small marks zoomed in: crystal edges, the wraith's hands and scythe, leaf tips, the burr's spines, the wave's lip, the kraken's suckers.
- Pictures and clips: the `claude/ultimates-upgrade-pictures` branch.
- **README:** retook the 2v2 picture (Chestnut Storm lands in it) with its alt text; no other README picture shows an ultimate. The script now takes a picture before its font check, and the 2v2 scene, which the App Store set shares, stops 0.4 s later. No App Store picture was retaken.

## Not checked

The full visual suite was not run here: CI runs it on the PR. No real phone: frame rate was measured in the test browser. The sound match was measured, not judged by ear.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJpegxkRV5Ykzc9GrCW
