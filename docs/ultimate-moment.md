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

All 18 were raised in December 2026, and each has since been drawn again as a
scene of its own: one object with form, light and a shadow, a file each in
`apps/client/src/ultimate-fx/`. What each one is:
[docs/signature-effects.md](signature-effects.md), "Done".
