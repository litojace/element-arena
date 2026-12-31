# Pets 2.0 in the story comics

For the session that owns the comics (account 1). All 153 pages with a villager
(61 comics) were shot with version 1's pets and the new ones, side by side, at
844×390 with Reduce motion on, and looked at one by one. On the 2.0 branch the
game draws the new pets, and the pages below are adjusted (account 1 agreed on
the issue #320 and reviews them). All 153 were shot again with every skin
redrawn (31 Dec): nothing new to change.

A villager is sized by its own box to its spot's height, so heights and feet
stay where they are. What moves is the face: heads are bigger and sit lower.

## Adjusted for the new pets: 7 pages

| Page (id)                                   | What touches or is held               | With the new body                                                               | Done                                          |
| ------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------- |
| `c8.evening` 12 (its-manners)               | The newcomer and Fawnfare touch heads | The newcomer's mouth meets Fawnfare's cheek                                     | Move the touch (`reach`, `deep`) to the brows |
| `c8.evening` 13 (hm)                        | Stars round the newcomer's head       | Two stars lie on its forehead                                                   | Raise and widen `dizzy-stars`                 |
| `ch3.gardener` 3, 4, 5                      | Bramble holds shears                  | The blades' tips cover its mouth                                                | Lower the shears (`cast/gardens-people.ts`)   |
| `ch3.gardener` 3, 5                         | Bramble sleeps, then talks            | In Japanese a bubble's tail ran 187 px across the page, and the zz met its face | It stands nearer the cat, the zz higher       |
| `ch5.dusk` 3 (ive-got-you)                  | Waltz lies in the hammock             | The hammock hides its mouth                                                     | Raise Waltz a little                          |
| `ch2.pearls` 1 (land-creature)              | Snowball stands behind the buns       | The buns cover the lower half of its eyes                                       | Raise Snowball a little                       |
| `c8.bump` 6 (a-draw) and `ch2.roof-clear` 1 | Barnacle stands in a row              | Its feet reach its spot, so it stood under the row's line                       | Same `bottom` as the others in its row        |

## Could be better, not wrong: 4 pages

- `ch5.photo` 1, 2: Gilt's pen is in its mouth, its far end over the neck and shell,
  as before. Moved a little further forward (done).
- `ch1.oneNight` 7 and `ch2.opening` 2 (left as they are): the well's rim cuts Mayor Plod's smile, a
  little more than before.

## Touching or holding, and right as they are

Compared up close, nothing to change:

- **Held or worn:** Acorn's card (`ch1.acorn` 3, 4), Sir Prickle's spear
  (`ch1.knock` 1), Captain Barnacle's cup (`ch2.opening` 5, `ch2.roof` 1), Coral's
  basket (`ch2.wreck` 1), Dew's bell (`ch4.edge` 1), Gilt's roll (`ch5.dusk` 6),
  Gilt's and Trinket's sunglasses (`ch5.picture` 1, `ch5.doorstep` 1,
  `ch5.window` 1), Auntie Ladle's bowl (`ch6.square` 2, `ch6.festival` 1), Auntie
  Rinse's socks (`ch7.opening` 7, `ch7.answer` 8).
- **On or against a thing:** Old Plum at the tea table (`ch3.teahouse` 3 to 5,
  `ch3.hint` 1), Barnacle in its boat (`ch2.ending` 8), Skye at the
  wheel (`ch4.opening` 5, `ch4.morning` 8), Granny Maple's chair (`ch6.wishes` 2,
  `ch6.festival` 2), Old Ampere on its back (`ch7.tram` 1), Superpup at the lamp
  (`ch7.yard` 3).
- **Side by side:** Wick and Glim (`ch3.wick` 1, `ch3.wick-lit` 1), Coral and Bosun
  (`c8.bump` 6), the crowd (`ch5.mirrors` 4), the photo (`ch5.dusk` 7).

## On chapter 2's new backdrops (31 Dec 2026)

Chapter 2's backdrops were modeled in Blender after these pages were adjusted
(#2139). Its 18 pages with villagers were looked at again on them, still, in
English at 844×390: feet on the boards and the sand, Snowball behind the
bakery's counter, Gilt behind the well's rim, Barnacle inside its boat, the
teacup and the basket in place. Nothing had to move. The chapter's comics read
whole in all six languages (`story-comics-every`).

## Not checked

Pages in motion beyond the adjusted ones, and other screen sizes and languages
page by page: the comics' own tests
(`story-comic-feet-down`, `story-comic-bubbles`) cover those. Several bubbles
moved a little to follow the new heads.

## See it again

`npx tsx scripts/pets/redesign/comic-pages.ts` lists the pages.
`scripts/pets/comic-pages.spec.ts` takes the pictures (`PETS_CAST=new` or
`classic`).
