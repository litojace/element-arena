# Pictures to paint again once the turned faces are approved

Pictures made ahead from the bosses' drawings. None is painted before the
owner's yes; then all of it is one run. Live drawings (raids, Keeper stages,
the comics' own figures) have the new faces already.

The harness first: `npx vite --config tests/visual/vite.config.ts --port 4291
--strictPort`, and `VISUAL_PORT=4291` before each command.

## In the game

| Pictures                         | Which show a turned face                                                                                                                     | How                                                                                                                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Raid briefing (`painted/guide`)  | All 7                                                                                                                                        | `scripts/boss-redesign/guides.ts`                                                                                                                                        |
| Results (`painted/end`)          | All 7                                                                                                                                        | `scripts/boss-redesign/ends.ts`                                                                                                                                          |
| Stickers (`story/stickers`)      | `c1-hmph` (Cragmuff), `c5-no-photos` (Prismell), `c6-hah` (Lumiwick)                                                                         | `npx playwright test --config scripts/sticker-paint/playwright.config.ts`                                                                                                |
| Comic scenery                    | `clues` (two of the cats); the next-Keeper shapes `inkpurr-shape`, `lumiwick-shape`, `prismell-shape`, `snoozaku-shape`, `storm-twins-shape` | `PLACES=<ids>` with `npx playwright test --config scripts/story-paint/playwright.config.ts`                                                                              |
| Raid posters (`art/raid-splash`) | Cragmuff, Crabalot, Prismell, Lumiwick, Snoozaku, Fizz and Crackle (Inkpurr faces us)                                                        | `scripts/boss-posters/cut.ts`, `paint.ts` (by id, as `grumblecrag`), `ship.py`; it writes the website's boss cards too                                                   |
| Avatars                          | 19, 45, 71 Cragmuff; 20 Crabalot; 21, 73 Inkpurr; 22, 74 Snoozaku; 23, 75 Prismell; 24 Lumiwick; 51 Fizz; 52 Crackle                         | `scripts/avatar-art/cut_<name>.sh` or `scripts/boss-art/cut.ts` (51, 52), then `paint.py`; Prismell: `scripts/prismell-art/avatars.py`; then `scripts/import-avatars.py` |

No unit test watches the scenery, posters and avatars for a boss redrawn:
this list is what does.

Not touched: `sun-atrium-light` and `magnet-yard-evening` (flat shapes with no
face), the avatars facing us (25, 26, 46 to 50, 72, 76), and the loading
pictures (champions only).

## Outside the game

| Pictures                             | What to do                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| README `raid.webp` (Lumiwick)        | `SCENES=raid`, then look at `play-modes` as well: it may show a poster           |
| Website `img/raids` (7 fights)       | `scripts/site-clips`, with 2.0's website pictures                                |
| App Store raid shot and preview film | `scripts/app-store`, with 2.0's store set: the listing is the owner's to approve |
| Instagram, YouTube                   | What is posted stays. New posts are made from the game as it is then             |

## Painted as a draft (2 Jan)

Everything above is painted on this branch and looked at, old beside new. The
owner approved all seven faces on 2 Jan, except Snoozaku's shut eyes half
turned; his page, briefing, results, poster and card were painted again with
those mended. If one boss changes, paint that boss's pictures again.

- Crabalot's poster was cut from a rig whose feet had since been set lower for
  its moat (#2277), so the first try came out small and over the water. The
  poster now sets its feet level (`FEET_DROP` in
  `boss-redesign/tidelotl-castle/shape.ts`), at the old poster's size and place.
- README's raid picture is taken 9 ticks later, when Lumiwick looks our way, and
  shows the ping badge of a good connection: the badge would time the slow
  machine that takes the picture.
