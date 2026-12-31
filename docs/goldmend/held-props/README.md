# Goldmend held props: Goldmend's own (batch 2, 15 Dec)

The owner (15 Dec): "còn tướng nào chưa đc đổi toàn diện thì đổi luôn đi".
Four Goldmends held their own object re-made in porcelain and gold. Each now
holds a piece of Goldmend's own, fitting the champion and its element
(`apps/client/src/skins/goldmend-held.ts`). Tidefin's bandana, also a
re-make, became Goldmend's own head piece (`goldmend-heads.ts`).

| Champion       | Was                                    | Now                                                                                                           | Where                                           |
| -------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Tidefin        | fin-blade as a porcelain feather blade | a gold wave crozier: an open porcelain crook curling like a breaking wave over a drop of its water light      | its stick in the paw (`poleInHand`), every view |
| Tidefin (head) | bandana in porcelain, shell knot       | a gold circlet with a fount: a tall drop of its light in a gold bezel, porcelain spray at its foot            | on the brow; its band from behind               |
| Astrabun       | mochi mallet in ivory and gold         | a crescent-moon scepter: a porcelain crescent cradling an orb of its psychic light, a gold star               | `inMalletFrame`, every view                     |
| Duskveil       | lantern in porcelain                   | a porcelain censer on gold chains, lit openings, a veil of smoke                                              | its tail (`lanternSpot`), every view            |
| Pyranda        | chestnut in gold                       | a porcelain heart rimmed in gold, its fire glowing inside, rays above (no flame: its Stage II candle has one) | its paw, front only, as before                  |

Sheet: [batch2-before-after.webp](batch2-before-after.webp) (front, side and
back at about 3x, Stages I to III, and a battle-size row at 1x rig scale).

How it fits together:

- The champion's own held piece comes off with `SkinArt.heldOff` (set in
  `goldmend-art.ts` for `holdsGoldmend(id)`), and `goldmendHeld` draws the
  new one where it was (`modern-goldmend.ts`). Each is marked
  `data-gm-held="<name>"`. The 2.0 redraw has them all replaced
  ([mythicals-2-0.md](../../mythicals-2-0.md)).
- Astrabun's scepter swings with the arm like the mallet did
  (`UPRIGHT_PROP_ARM` in `animation/rig.ts`): about as wide as the mallet
  head, its star a little higher.
- Tidefin's crozier is on `poleInHand`'s stick, so
  `tests/visual/prop-visibility.spec.ts` checks it comes out of the paw.
- `tests/visual/goldmend-clear-of-head.spec.ts` checks the fount circlet is
  clear of the eyes. In profile, its near gill fronds lie over the band, as
  hair over a headband.
