# Chapter 3: Inkwell Gardens, where things are

The script is `docs/story/chapter-3.md` on `claude/story-design`. This page
says what builds it, and which pictures have to be painted again when a
champion's drawing changes.

| Part                              | Where                                                                                        |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| Stages, stars and rewards         | `packages/shared/src/story/chapters/c3.ts`                                                   |
| What T8 says                      | `packages/shared/src/story/lines/c3.ts`                                                      |
| T8's fight and "Lights On"        | `apps/server/src/story/keepers/inkpurr.ts` and `inkpurr/`                                    |
| T8 on screen                      | `apps/client/src/story/keepers/inkpurr*.ts`                                                  |
| Words in six languages            | `apps/client/src/i18n/areas/story/c3-*.ts`                                                   |
| The comic                         | `apps/client/src/story/comic/chapters/chapter-3-*.ts`, a file per stop on the trail          |
| Backdrops and things in the scene | `scenery/paint/gardens*.ts`, `scenery/paint/snoozaku-shape.ts` and `backdrops/gardens.ts`    |
| Who lives there                   | `cast/gardens-people.ts` (pets the game has) and `cast/inkpurr*.ts` (the raid's own drawing) |

(`scenery/`, `backdrops/` and `cast/` are in `apps/client/src/story/comic/`.)

## Champions and Keepers: live or painted

Drawn live from the rig, so a new drawing shows by itself: every champion in
every panel, "you", the shadow of you on the Workshop's wall, Inkpurr and its
copies in the comic, and Inkpurr, its shadow and the sixteen copies in
"Lights On".

Painted into a picture by hand, so a new drawing needs the picture painted
again (`scenery/painted/`):

| Picture                                                                 | What of whom                                                                                                     | Panel             |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------- |
| `gardens-eight-arms`                                                    | Shadopus's eight arms, spread, a lantern in each                                                                 | 13                |
| `gardens-held-lantern`, `gardens-row-lamp-own`, `gardens-yard-hung-own` | Duskveil's lantern, off its hand                                                                                 | 3, 4, 7, 10 to 12 |
| `gardens-copy-1` to `-13`, `gardens-yard-crowd`                         | Inkpurr's copies, from the raid's own pieces (`boss-inkpurr-paint.ts`): run the painter again, nothing to redraw | 1, 2, 8, 9        |
| `gardens-smudge`                                                        | a copy's edge running like wet ink, in its colours                                                               | 5                 |
| `snoozaku-shape`                                                        | Snoozaku's outline, on the card that says what is next                                                           | the last          |

Run it with `npx playwright test --config scripts/story-paint/playwright.config.ts`.
