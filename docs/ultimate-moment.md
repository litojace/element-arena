# The ultimate moment

The owner (4 Dec 2026): the game is 2D, so effects have to carry it, above
all the ultimates. Two decisions came with it:

1. **The name over the caster, not a band at the edge.** A first version
   had a slanted band at the top of the screen with the champion's portrait;
   the owner turned it down (4 Dec): it covers more and pulls the eye away
   from the court just when a player has to dodge. Every ultimate, yours and
   theirs, shows its name over its caster instead (`showUltimateName`).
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

- **Name over the caster** (`showUltimateName` in `battle/ult-name/show.ts`,
  drawn by `battle/ult-callout.ts`): in its moves' colour (the champion's or
  its skin's), it lands hard, settles, holds and fades, one second in all. Its
  lettering is below. It is HTML in the name plates' layer, after them, so it is
  drawn over a plate it crosses (in the canvas it went under them, #320), and
  under the score and the touch controls; its place is written every frame
  through `hud-dom.ts`, and its size is measured on a canvas,
  never from the page's layout. It goes after its time on the real clock
  (`battle/ult-callout-board.ts`), never the scene's, which a slow renderer
  counts short (on CI about twenty names piled up in one fight), and a caster
  shows one name at a time: a new ultimate's replaces the last.
- **Its place** (`overHead` in `show.ts`, `calloutPlace`): right above its
  caster's plate at the moment of the cast, and it stays at that spot of the
  court, however the caster moves on (owner, 27 Dec 2026: "T muốn tên chiêu
  cuối đứng yên ở chỗ tướng bấm chiêu như bản cũ. Hiện 1s thôi"; for a day it
  had followed the caster). The camera moves past it. It avoids nothing: it
  only stays whole, on the screen and under the score and its line. A caster
  who slips into stealth is not given away. Someone else's name is 0.82 of
  yours (`OTHERS_SCALE`).
- **One second in all** (`CALLOUT_MS`, the same owner's note): 260 ms in,
  520 still, 220 out (`ult-callout.css`), for everybody.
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
`tests/unit/ult-callout-board.test.ts`, `tests/unit/ult-name.test.ts` (the
cuts, the colours); `tests/visual/ult-callout.spec.ts` casts
alone, with others just above, at the court's top, in its corner, near
either side, beside DASH and four at once in a 3v3, at 667×375, 844×390,
852×393 and desktop, with the longest Vietnamese, Spanish and Japanese
names, at Low and with Reduce motion, and dashes a caster away from its name;
`tests/visual/pet-battle.spec.ts` sees it over a caster.

## The name's lettering

The owner (25 Dec 2026) asked for a cooler name. It is a title now, one
system for all 18 (`battle/ult-name/`), with no strip behind it:

- **Built of four copies of the words** (`lettering.ts`): an ink edge, a
  solid shaded side, a cream face, and a coloured foot cut in the shape of
  the champion's element. In the theme's own display fonts (Anton; Oswald in
  Vietnamese; the phone's font for Chinese, Japanese and Korean).
- **Its touch** (`touches.ts`): `TOUCHES` holds each cut and its ornament
  (a bolt, a flame, a split chestnut, a horseshoe magnet, a kraken's arm...);
  `ULT_TOUCH` gives each champion its own: no two share an ornament. Two
  moves of one element may share its cut (`CUTS`). A new champion is a new
  touch and one line there.
- **Level**, over a level name and health bar, with the letters slanted (the
  owner chose it over a 3° tilt, 26 Dec 2026): it comes in tilted and settles
  as it lands.
- **Its colours** (`palette.ts`): light, foot and side from the move's one
  colour. Dull and dark colours are lifted, pale ones held down.
- **Dense scripts** (Chinese, Japanese, Korean) are never slanted, the cut is
  half as tall and the side half as deep, so small strokes stay open.
- **A name longer than 400 world px** is set smaller, so it always fits.
- **Cost:** nothing is loaded; once painted, only transform and opacity move
  (`themes/poster/ult-callout.css`). Low drops the ornaments and keeps the
  words. Reduce motion fades it in and out where it stands.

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

**Thunderstorm's cloud is soft fog** (owner, 31 Dec: its old flat, hard
bottom "hơi kì", and the story's soft clouds "cho toàn bộ truyện và chính
game"; they picked direction A). `scripts/storm-fog/bake.py` heaps puffs of
fog, lights them from the upper left and ships the picture (`storm-fog/`,
about 40 KB); `ultimate-fx/thundercloud.ts` draws it as a heap and a belly that
sway, gather and thin, and lays the lightning seen through the fog over them,
on the side its next bolt leaves. Every level has it: Low holds the picture at
half the size, Reduce motion holds it still. To change its form, edit
`scripts/storm-fog/shapes.py`, run the script (about ten seconds; numpy and
Pillow), then paint the skill's tile again
([skill-tiles.md](skill-tiles.md)).
