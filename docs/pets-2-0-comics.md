# Pets 2.0 in the story comics

For the session that owns the comics (account 1). All 153 pages with a villager
(61 comics) were shot with version 1's pets and the new ones, side by side, at
844×390 with Reduce motion on, and looked at one by one. Nothing in the comics
has been changed. The game still draws version 1's pets.

A villager is sized by its own box to its spot's height, so heights and feet
stay where they are. What moves is the face: heads are bigger and sit lower.

## To adjust when the new pets go in: 15 pages

| Page (id)                                                      | What touches or is held               | With the new body                            | Suggested                                     |
| -------------------------------------------------------------- | ------------------------------------- | -------------------------------------------- | --------------------------------------------- |
| `c8.evening` 12 (its-manners)                                  | The newcomer and Fawnfare touch heads | The newcomer's mouth meets Fawnfare's cheek  | Move the touch (`reach`, `deep`) to the brows |
| `c8.evening` 13 (hm)                                           | Stars round the newcomer's head       | Two stars lie on its forehead                | Raise and widen `dizzy-stars`                 |
| `ch3.gardener` 3, 4, 5                                         | Bramble holds shears                  | The blades cover its mouth                   | Lower the shears (`cast/gardens-people.ts`)   |
| `ch5.photo` 1, 2 (autograph, ta-daa)                           | Gilt holds a pen in its mouth         | The pen lies on its neck and shell           | Move `photo-pen` forward to the mouth         |
| `ch5.dusk` 3 (ive-got-you)                                     | Waltz lies in the hammock             | The hammock hides its mouth                  | Raise Waltz a little                          |
| `ch3.teahouse` 3, 4, 5 and `ch3.hint` 1                        | Old Plum sits at the tea table        | The table hides its mouth                    | Raise Old Plum a little                       |
| `ch2.pearls` 1 (land-creature)                                 | Snowball stands behind the buns       | The buns cover the lower half of its eyes    | Raise Snowball a little                       |
| `ch1.oneNight` 7 (royal-order) and `ch2.opening` 2 (the recap) | Mayor Plod looks over the well's rim  | The rim hides its smile (half hidden before) | Raise Plod a little, or leave it              |

## Touching or holding, and right as they are

Compared up close, nothing to change:

- **Held or worn:** Acorn's card (`ch1.acorn` 3, 4), Sir Prickle's spear
  (`ch1.knock` 1), Captain Barnacle's cup (`ch2.opening` 5, `ch2.roof` 1), Coral's
  basket (`ch2.wreck` 1), Dew's bell (`ch4.edge` 1), Gilt's roll (`ch5.dusk` 6),
  Gilt's and Trinket's sunglasses (`ch5.picture` 1, `ch5.doorstep` 1,
  `ch5.window` 1), Auntie Ladle's bowl (`ch6.square` 2, `ch6.festival` 1), Auntie
  Rinse's socks (`ch7.opening` 7, `ch7.answer` 8).
- **On or against a thing:** Barnacle in its boat (`ch2.ending` 8), Skye at the
  wheel (`ch4.opening` 5, `ch4.morning` 8), Granny Maple's chair (`ch6.wishes` 2,
  `ch6.festival` 2), Old Ampere on its back (`ch7.tram` 1), Superpup at the lamp
  (`ch7.yard` 3).
- **Side by side:** Wick and Glim (`ch3.wick` 1, `ch3.wick-lit` 1), Coral and Bosun
  (`c8.bump` 6), the crowd (`ch5.mirrors` 4), the photo (`ch5.dusk` 7).

## Not checked

Pages in motion (walks, bumps, beats), other screen sizes and languages, and the
comics' own tests (`story-comic-feet-down`, `story-comic-bubbles`) with the new
pets. Several bubbles moved a little to follow the new heads.

## See it again

`npx tsx scripts/pets/redesign/comic-pages.ts` lists the pages.
`scripts/pets/comic-pages.spec.ts` takes the pictures (`PETS_CAST=new` or
`classic`). Skins above Common still wear version 1's pieces: look again at
Gilt, Trinket, Sir Prickle and the others who wear one when theirs are done.
