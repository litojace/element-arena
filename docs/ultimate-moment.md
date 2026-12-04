# The ultimate moment

The owner (4 Dec 2026): the game is 2D, so effects have to carry it, above
all the ultimates. Two decisions came with it:

1. **The cut-in is a band at the edge of the screen**, not a full-screen
   card: a slanted band at the top with the champion's portrait and the
   ultimate's name, about 0.8 s, never over the middle of the court.
2. **Samples first, then approval.** The shared moment goes to all 18
   champions; the art of two ultimates (Voltkit's Thunderstorm, Cindrake's
   Sunfire Pillar) is raised as samples, shown to the owner as before/after
   clips (scripts/ult-video/). The other 16 wait for the owner's yes.

## What every ultimate does (phase 1)

`ultimate-moment.ts` holds the numbers (`ultimateFeel`); `main.ts`
(`ultimateMoment`) plays them when an ultimate's cast event arrives.

| Who cast it    | Cut-in     | Camera punch | Flash       | Shake         | Buzz   |
| -------------- | ---------- | ------------ | ----------- | ------------- | ------ |
| You            | from left  | 1.08×, 0.3 s | 0.2, 0.22 s | 260 ms, 0.006 | 180 ms |
| A teammate     | from left  | none         | 0.14        | 180 ms, 0.004 | none   |
| The other side | from right | none         | 0.14        | 180 ms, 0.004 | none   |

- **Cut-in** (`ultimate-cutin.ts`, `themes/poster/ult-cutin.css`): DOM, so
  the battle's GPU pays nothing; only transform and opacity animate. It sits
  under the score badge (and its note), inside the safe area, ending within
  the top third of the screen, clear of every control. A new ultimate
  replaces the one showing. Portraits are `<img>` pictures made and decoded
  when the fighters join (`prepare`, on every snapshot, one comparison per
  seat), never at the cast. It replaced the ultimate's name floating over its
  caster: two things saying the same.
- **Camera punch**: only your own, and not in raids or while watching. It is
  applied to the camera's view itself, so aim, name plates and the off-screen
  arrow follow what is drawn.
- **Flash** (`fx.flash`, fx-engine.ts): one screen-sized additive fill. The
  effect budget does not count it (like `fx.ultimate`'s dim and wash), so it
  stays short and light; `BATTLE_QUALITY.low.ultimateFlash` is 0.
- **Reduce motion**: no punch, no shake, no flash; the cut-in only fades. A
  buzz is Settings → Vibration's to stop, not Reduce motion's.
- **Never** slow motion or a freeze: the server keeps running.

Tests: `tests/unit/ultimate-moment.test.ts`,
`tests/visual/ultimate-cutin.spec.ts` (667×375, 844×390, 852×393 with the
Dynamic Island's inset, 1280×720, Reduce motion).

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

Samples so far: Thunderstorm (`skill-fx-revolution.ts`: a bolt thrown up
with a crown of arcs; a sight closing on each mark under a gathering cloud;
a heavier strike with twin forks, current running over the ground and a
second ring) and Sunfire Pillar (`skill-fx-ultimates.ts`: sunlight rays
gathering onto the sigil under a turning sun ring; at the strike a corona,
tongues of fire racing out over the ground, a ring of flame jets, an ember
fountain and a wide heat ring).
