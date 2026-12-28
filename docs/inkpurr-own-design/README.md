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
