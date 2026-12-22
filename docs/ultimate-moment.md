# The ultimate moment

The owner (4 Dec 2026): the game is 2D, so effects have to carry it, above
all the ultimates. Two decisions came with it:

1. **The name over the caster, not a band at the edge.** A first version
   had a slanted band at the top of the screen with the champion's portrait;
   the owner turned it down (4 Dec): it covers more and pulls the eye away
   from the court just when a player has to dodge. Every ultimate, yours and
   theirs, shows its name over its caster instead (`ultimateCallout`).
2. **Samples first, then approval.** The shared moment goes to all 18
   champions; the art of two ultimates (Voltkit's Thunderstorm, Cindrake's
   Sunfire Pillar) is raised as samples, shown to the owner as before/after
   clips (scripts/ult-video/). The owner approved them (4 Dec), and the
   other 16 were raised the same way in the next pull request.

## What every ultimate does (phase 1)

`ultimate-moment.ts` holds the numbers (`ultimateFeel`); `main.ts`
(`ultimateMoment`) plays them when an ultimate's cast event arrives.

| Who cast it    | Name over caster | Camera punch | Flash       | Shake         | Buzz   |
| -------------- | ---------------- | ------------ | ----------- | ------------- | ------ |
| You            | yes              | 1.08×, 0.3 s | 0.2, 0.22 s | 260 ms, 0.006 | 180 ms |
| A teammate     | yes              | none         | 0.14        | 180 ms, 0.004 | none   |
| The other side | yes              | none         | 0.14        | 180 ms, 0.004 | none   |

- **Name over the caster** (`ultimateCallout` in `battle/arena-scene.ts`,
  drawn by `battle/ult-callout.ts`): above the caster's name plate, in the
  champion's colour; it sweeps in, holds a beat and rises away in about a
  second, never over the controls. It is HTML in the name plates' layer,
  after them, so it is drawn over every plate and health bar it crosses
  (in the canvas it went under them, #320); its place follows the plates'
  world-to-page conversion every frame, written through `hud-dom.ts`, and
  its width is measured on a canvas, never from the page's layout. Its look
  is `themes/poster/ult-callout.css`. It goes after its time on the real
  clock (`battle/ult-callout-board.ts`), never the scene's, which a slow
  renderer counts short (on CI about twenty names piled up in one fight),
  and a caster shows one name at a time: a new ultimate's replaces the last.
- **Camera punch**: only your own, and not in raids or while watching. It is
  applied to the camera's view itself, so aim, name plates and the off-screen
  arrow follow what is drawn.
- **Shake**: one smooth push of the picture and back, not a random shake
  (`battle/camera-push.ts`; docs/pvp-live-motion.md). An ultimate's moment
  may go further than a hit or a skill, never faster.
- **Flash** (`fx.flash`, fx-engine.ts): one screen-sized additive fill. The
  effect budget does not count it (like `fx.ultimate`'s dim and wash), so it
  stays short and light; `BATTLE_QUALITY.low.ultimateFlash` is 0.
- **Reduce motion**: no punch, no shake, no flash; the name shows still. A
  buzz is Settings → Vibration's to stop, not Reduce motion's.
- **Never** slow motion or a freeze: the server keeps running.

Tests: `tests/unit/ultimate-moment.test.ts`, `tests/unit/ult-callout.test.ts`,
`tests/unit/ult-callout-board.test.ts`;
`tests/visual/ult-callout.spec.ts` sees the name over the other fighters'
plates, under the touch controls and clear of its caster's plate, at
667×375, 844×390, 852×393 and desktop, in Vietnamese and Spanish too;
`tests/visual/pet-battle.spec.ts` sees it over a caster.

## Raising an ultimate's art (phase 2)

Through the effects engine only (`fx.g`, `fx.floor`, `fx.glow`, `fx.soft`,
`fx.burst`, `fx.bolt`, `fx.shockwave`, `fx.trail`), with:

- the warning (the mark, the ring that closes) inside `fx.essential`, so
  Low's glow budget never shrinks it;
- extra layers (forks, ground arcs, clouds, rays, petals) behind
  `fx.lavish`: drawn at High and Medium, skipped at Low and with Reduce
  motion, which keep the core (the warning, the strike and its light);
- lines and filled shapes (`fx.g`, `fx.floor`) rather than more glow
  sprites where they do the job: the GPU pays for glow per pixel;
- `tests/visual/effect-budget.spec.ts` before and after
  (`EFFECT_BUDGET_MEASURE=1`), numbers in the pull request.

All 18 are raised. The samples came first: Thunderstorm
(`skill-fx-revolution.ts`: a bolt thrown up with a crown of arcs; a sight
closing on each mark under a gathering cloud; a heavier strike with twin
forks, current running over the ground and a second ring) and Sunfire Pillar
(`skill-fx-ultimates.ts`: sunlight rays gathering onto the sigil under a
turning sun ring; at the strike a corona, tongues of fire racing out over the
ground, a ring of flame jets, an ember fountain and a wide heat ring). The
other 16, each in its element's file:

| Champion  | Ultimate       | File                     | What was added (High and Medium)                                                                                       |
| --------- | -------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Tidefin   | Riptide Wave   | `skill-fx-revolution.ts` | a spout bursting up under Tidefin, foam chevrons down the lane, white caps and spray along the crest, the undertow     |
| Lumoth    | Radiant Flare  | `skill-fx-revolution.ts` | a star pricking open over the spot, ticks closing on the burst ring, rays fanning out over the floor and a starburst   |
| Duskveil  | Wraith Hunt    | `skill-fx-revolution.ts` | souls rising as the wraith is called, a burning sigil, afterimages, soul flames, a scythe's crescent, hands clawing up |
| Mossloth  | Overgrowth     | `skill-fx-revolution.ts` | shoots poking up round the ring, flowers and a creeping vine, drifting petals, thorned vines snapping inward           |
| Auralynx  | Crystal Cage   | `skill-fx-aura.ts`       | light refracting toward the heart, a turning hex sigil, a prism flare, a second ring, light strung between the spires  |
| Halcyra   | Skyline Lance  | `skill-fx-aura.ts`       | a feather halo, marks where the lance will stop, twin strands round the lance, a sunburst and a second ring            |
| Mystowl   | Mind Maze      | `skill-fx-psychic.ts`    | a thread of thought, lashes round the eye, maze walls, the eye breaking into shards, a lens ripple                     |
| Astrabun  | Full Moon      | `skill-fx-psychic.ts`    | stars scattering at the hop, the leap's arc in dots, shooting stars, moonlight through cracks, rings of stars          |
| Terradon  | Mountain Wake  | `skill-fx-earth.ts`      | boulders thrown up, rock spires bursting round Terradon, light out of the cracking ground, a second dust ring          |
| Wombolder | Landslide      | `skill-fx-earth.ts`      | a ring tightening at the lane's end, ridges along it, a dig-in with boulders, cracks, spires and a dust column         |
| Coilemur  | Electromagnet  | `skill-fx-electric.ts`   | arcs leaping in, field loops over the core, scrap circling closer, rings of force each tick, a fling outward           |
| Pyranda   | Chestnut Storm | `skill-fx-fire.ts`       | a heat ring and flame streaks at the volley, chevrons closing on each mark, tongues of fire at each blast              |
| Glacelle  | Whiteout       | `skill-fx-water.ts`      | frost crystals creeping round the rim, ice shards circling, the freeze cracking out, ice spikes at the edge            |
| Sunbara   | Sunlink        | `skill-fx-light.ts`      | rays fanning out overhead, two warm rings on the ground, a heat shimmer round the ray, a sunburst on the yuzu          |
| Shadopus  | Kraken Grasp   | `skill-fx-shadow.ts`     | a crown of ink, tentacle tips curling up, ripples and bubbles on the pool, ink spikes, a ring where each arm breaks    |
| Pangrove  | Leaf Storm     | `skill-fx-nature.ts`     | spiral gusts, wind streaks ahead of the leaves, a second ring of leaves, wind rings inside the storm, flattened grass  |

Most of it is lines and fills, which the effect budget does not count;
Mystowl's adds nothing the budget counts.
