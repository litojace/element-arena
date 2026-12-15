# Goldmend held props: still the champion's own object (to redo)

The owner (15 Dec): "còn tướng nào chưa đc đổi toàn diện thì đổi luôn đi".
Four Goldmends hold their own object re-made in porcelain and gold, not a
Goldmend design. LEAD's call: redo all four, each as Goldmend's own idea that
fits the champion and its element, never the same object in porcelain.
Batch 1 (the head pieces: Voltkit, Coilemur, Halcyra) is done separately.

| Champion | Now (goldmend-held.ts) | Placed by | Element |
| --- | --- | --- | --- |
| Tidefin | `featherBlade`: its fin-blade as a porcelain feather on a gold guard | `bladeLine` (legend-details.ts) | water |
| Astrabun | `goldMallet`: its mochi mallet in ivory bound with gold | `inMalletFrame` | psychic |
| Duskveil | `porcelainLantern`: its lantern in porcelain, lit within | `lanternSpot` | shadow |
| Pyranda | `porcelainChestnut`: its chestnut in gold, a flame on top | `CHESTNUT` | fire |

How it fits together:

- Its own held piece is taken off the base art by `SkinArt.heldOff` (set in
  `goldmend-art.ts` for `holdsGoldmend(id)`), and `goldmendHeld` draws the
  new one where it was (`modern-goldmend.ts`).
- Astrabun's and Tidefin's props swing with the arm: `UPRIGHT_PROP_ARM`
  (`animation/rig.ts`) keeps them clear of the body. A new prop must stay
  within the same reach, or that table changes with it.
- Duskveil's lantern hangs from its tail (`lanternSpot`); Pyranda's chestnut
  sits in its paw. Its Stage II votive candle is on its tail
  (`goldmend-concepts.ts`), so a candle in the paw would repeat it.
- Check every view and stage at 3× (`scripts/mythic-fx-video/mythic-views.spec.ts`,
  `ZOOM=6`), the outline weight (0.8, applied by the renderer), and
  `tests/visual/goldmend-clear-of-head.spec.ts` (Pyranda's piece must stay
  clear of its face).

Not on the list: Shadopus's black band is its own ink mask (anatomy, drawn
on its head in every view), not an accessory; Coilemur's gold tail rings are
its Stage II tail-bell concept.
