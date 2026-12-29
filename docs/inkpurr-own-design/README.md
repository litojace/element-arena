# Inkpurr, our own way: the cat in the ink pot

A black ink cat that lives in a white and blue porcelain pot with a gold foot.
The lid is its hat, its paws hang over the rim, and its tail comes up out of
the pot's mouth to hold the moon. The fight is the same: hit areas, timings and
warnings are the server's.

| What it does          | What the body does                                                               |
| --------------------- | -------------------------------------------------------------------------------- |
| Dive, copies          | it pours itself into the pot and the lid drops on; the same pot rises everywhere |
| Snuffing a lantern    | it gulps the flame, and smoke puffs from under the lid                           |
| The Curse             | leaves the tail's moon, from the real one and every copy at the same moment      |
| Exposed               | the pot breaks open low in front, lit ink inside, over a dizzy face              |
| Calm, cross, furious  | a whole pot; first cracks and a rattling lid; ink spikes, a spill, lit cracks    |
| Beaten in the results | asleep over the rim, the lid slid over one eye                                   |
| Defeat                | the ink runs out and leaves the pot, its lid and the moon, then all fades        |

## Telling the real one

Two things only, as before: the flicker of its moon, and its long shadow in
lantern light. Every pot has the same small, light and shining lip of ink round its
foot, the same on every side, so that it never passes for a shadow. A cat in a
pot stands on the floor and would hide a shadow that falls straight behind it, so
there the shadow falls to its nearer side (`besideHim` in `boss-inkpurr.ts`).
`scripts/boss-redesign/shadow-tell.ts` measures what of it shows.
`inkpurr.spec.ts` holds it to at least what the first 2.0 drawing showed,
whichever way it falls. It may not be much longer: it would reach the next
copy's foot.

On Low, while the copies are out, no body boils, the real one's neither:
anything only the copies lack would give it away.

## Its mouth and ears

Of all the bosses only this one, a cat, has pointed teeth (owner, 28 Dec): two
small, short fangs on the upper lip, set apart, the same size in every view,
and no others. They show when the mouth opens; at rest one tip peeks out. The
hiss is a small mouth thrown wide open, cheeks puffed, spitting ink. The ears stand whole behind
the dome of its head; `soft-joints.ts` measures that no limb is see-through past
the body.

## The code: `apps/client/src/boss-redesign/inkpurr-pot/`

- `solids.ts` is its body as solids, marched by `boss-redesign/solids/`;
  `vessel.ts`, `lid.ts` and `pot-paint.ts` are the porcelain.
- `build.ts` says where each piece hangs, `temper.ts` how the lid and the ink
  move, `pieces.ts` what is painted.
- After changing a drawing: `pictures.ts inkpurr-pot`, then
  `guides.ts gloomshade-pot` and `ends.ts gloomshade-pot`.
- The tools in `scripts/boss-redesign/` show it as the look `pot`, and the first
  2.0 drawing as `a`.

## The way here

The lantern cat (`inkpurr-lantern`, a cat that swallowed the lantern) was built
first; commit dd427873e has it. `repaint-list.md` lists everything else that
shows Inkpurr.

## Pictures

- `pot-sheet.webp`: every view and anger, gilded, five side by side on High and
  Low, and the results, with the first 2.0 drawing for comparison.
- `pot-raid.mp4`: every attack, the last chapter and the defeat, the whole
  screen of an 844 × 390 phone.
- `pot-mouths.webp`: its mouths with the long fangs it had and with the small ones now.

## The drops by his tail fall

Pictures, before and after: [falling-drops.webp](falling-drops.webp).

- The three loose drops by his tail hung tip down, as if they rose (owner,
  29 Dec). They fall now: round below, tip above, two on one line under the
  moon and one under the tail's outer bend (`FALLING` in
  `inkpurr-pot/solids.ts`).
- Each keeps clear air to the tail and to the other drops: nearer, two
  outlines run together, with a half see-through sliver between them.
  `tests/unit/inkpurr-pot.test.ts` holds both, in all five views.
- His avatars leave the falling drops out (`drained` in
  `scripts/avatar-art/paint.py`): the raised tail turns almost 50 degrees
  there, and they would fall sideways.

## His shadow's side, and cells on a comic's canvas

Pictures, before and after: [raid-shadow.webp](raid-shadow.webp) (taken
before the drops by his tail were turned to fall).

- **The raid's cast shadow** is one picture, painted once with the tail on its
  left and turned to where the lantern throws it. When it falls toward us it
  has to be mirrored, or the tail's shadow lies across from the tail.
  `inkpurr/shadow-side.ts` picks the side from where his tail is out in each
  view (`tailIn(view).way`), keeps it while he sways on the border, and fades
  across in 0.2 s when it changes. A second image is drawn only in that fade.
- **Cells on a 2D canvas** (`kit/canvas-cells.ts`, called by `pageTexture` for
  every design): a comic's canvas shows a hairline where two cells of a piece
  only meet, so there they lap further. By 0.3 of a page pixel, and not half
  the rim or more: past the rim the next piece on the page begins, and a
  thread of it shows beside the boss. The seven bosses in four facings, drawn
  at 3 px a unit, against the raid's picture: 679 pixels let the background
  through without it, none with it, and no visible stray.
- **Left:** a faint colored line inside Crabalot's spade, at 3x. The raid's
  picture has it too, fainter. The background does not show through it.
- On chapter 3's pages the threads were in every figure of his (79 to 343
  pixels each) and are in none now. On a phone the figures are drawn smaller
  than they are painted, and the threads were too faint to notice.
