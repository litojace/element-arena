# Chapter 5: Prism Promenade, where things are

The script is `docs/story/chapter-5.md` on `claude/story-design`, and its
pages, as they are drawn, `docs/story/read-through/chapter-5-english.md`
here. This page says what builds the chapter, what its comic added for every
comic, and which pictures want a look when a champion's drawing changes.

| Part                              | Where                                                                                                                                                                         |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stages, stars and rewards         | `packages/shared/src/story/chapters/c5.ts`                                                                                                                                    |
| What T8 says                      | `packages/shared/src/story/lines/c5.ts`                                                                                                                                       |
| T8's fight and "Gray Is a Color"  | `apps/server/src/story/keepers/prismell.ts`, `prismell-relay.ts` (who carries the light) and `gray-is-a-color.ts`; its numbers `packages/shared/src/story/gray-is-a-color.ts` |
| T8 on screen                      | `apps/client/src/story/keepers/prismell*.ts`                                                                                                                                  |
| How it was balanced               | [balance-runs/story-c5.md](balance-runs/story-c5.md)                                                                                                                          |
| Words in six languages            | `apps/client/src/i18n/areas/story/c5-*.ts`                                                                                                                                    |
| The comic                         | `chapters/chapter-5-*.ts`, a file per comic                                                                                                                                   |
| Backdrops and things in the scene | `backdrops/`, modeled in `scripts/comic-blender/`; their light and `dojo*`, `mirror-garden*` in `scenery/paint/`                                                              |
| Who lives there                   | `cast/promenade-people.ts` (pets the game has) and `cast/prismell*.ts` (the raid's own drawing)                                                                               |
| Its sounds                        | `cues/promenade.ts`, cut by the script `sounds/CREDITS.md` names                                                                                                              |
| Its trail                         | `story/world/trail/paint/promenade/` ([story-trail.md](story-trail.md)); by the Glare until T8 is won, then its evening                                                       |

(`chapters/`, `scenery/`, `backdrops/`, `cast/` and `cues/` are in
`apps/client/src/story/comic/`.)

## Where its comics stop

Fourteen comics: the opening; after T1 (`ch5.dojo`), T2 (pond), T3
(mirrors); before and after T4 (photo, picture); after T5 (court) and T6
(shade); before and after S2 (doorstep, window); before T8 (atrium) and,
after it, gray, dusk and night. The page in the dark (`chapter-5-dark.ts`)
is the last comic's. The chapter makes sense without S2: nothing after it
says Trinket's name or needs the lens.

What a reader must not learn early: why Prismell won't dim. One stripe of its
rainbow is gray from the mirror garden on, but nobody explains it before
`ch5.gray`, and no reply or title gives it away.

## What it added for every comic

- `glasses`: painted sunglasses on anyone (`cast/sunglasses.ts`).
- `stars`: they go round over a dizzy champion's head (`cast/seeing-stars.ts`).
- `singed`: the stripe burned across Sunbara's yuzu (`cast/singed-yuzu.ts`).
- `wears`: a guest in one of the Shop's skins (Trinket's parade).
- `photo`: a panel that is a photograph, its caption on its paper.
- `high` on the Plaza's fountain: how much of its height its jets still reach.

## Champions and Keepers: live or painted

Every champion in every panel is drawn live from its rig, and so is Prismell
(the raid's rig, close up). Two pictures show one without its rig:

- the kingfisher pane (`scenery/paint/kingfisher-lens.ts`) is Halcyra in
  leaded glass: draw it again if Halcyra's drawing changes;
- Lumiwick's shape on the last card (`scenery/paint/lumiwick-shape.ts`)
  comes from the raid's own drawing: paint the place `lumiwick-shape` again
  if that changes.

The toasted yuzu (`scenery/paint/toasted-yuzu.ts`) and the stripe on the one
Sunbara carries are to match its drawing.
