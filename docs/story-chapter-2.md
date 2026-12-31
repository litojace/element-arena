# Story chapter 2, "Tide's Out"

Pearlwater Shallows, its Keeper Tidelotl (raid id `tidewyrm`). The script is
`docs/story/chapter-2.md` on `claude/story-design`; how a chapter is built
is [story-comics.md](story-comics.md), [story-scenery.md](story-scenery.md)
and [story-server.md](story-server.md). This page keeps what belongs to
this chapter alone.

## Where it is

| What                                 | File                                                                                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Stages, goals, rewards               | `packages/shared/src/story/chapters/c2.ts`                                                       |
| "Nobody Leaves": its numbers         | `packages/shared/src/story/nobody-leaves.ts`                                                     |
| The Keeper stage and the phase       | `apps/server/src/story/keepers/tidelotl.ts`, `nobody-leaves.ts`                                  |
| The phase on screen                  | `apps/client/src/story/keepers/tidelotl*.ts`                                                     |
| The ten comics                       | `apps/client/src/story/comic/chapters/chapter-2*.ts`                                             |
| Their places                         | `apps/client/src/story/comic/backdrops/shallows.ts`, modeled in `scripts/comic-blender/`         |
| Their sounds (sources in CREDITS.md) | `apps/client/src/story/comic/cues/shallows.ts`, `apps/client/src/sounds/files/story-shallows.ts` |
| Words, six languages                 | `apps/client/src/i18n/areas/story/c2-*.ts`, spoken lines `packages/shared/src/story/lines/c2.ts` |

## Balance

Share of games won, `scripts/balance/story-stages.ts`, 22 Dec, with bots in
the player's seat turning through every champion. Easy and Normal stand for
a newer player, the human-like bot and Hard for a skilled one. The trail:
72 games a cell. The Encores: 144, half of them new games after the numbers
were set. Every run is on the data-only branch claude/story-chapter-2-data.

| Stage                    | Easy | Normal | Human-like | Hard | Encore's own number | Encore: human-like | Encore: Hard |
| ------------------------ | ---: | -----: | ---------: | ---: | ------------------- | -----------------: | -----------: |
| T1 Tidefin               |  43% |    90% |       100% | 100% | ×0.8                |                68% |          71% |
| T2 with Glacelle         |  47% |    69% |        99% |  89% | ×0.6                |                61% |          65% |
| T3 the slide, waves      |  50% |    78% |       100% | 100% | ×1.15               |                58% |          58% |
| T4 on the ice, three-way |  53% |    79% |       100% |  99% | ×1.1                |                66% |          61% |
| T5 the marsh, a captain  |  86% |    82% |       100% | 100% | ×1.7                |                61% |          56% |
| T8 the Keeper            | 100% |    99% |        99% | 100% | hits ×1.5           |                67% |          65% |
| S1 with Mossloth         |  40% |    54% |        92% |  89% | ×0.75               |                63% |          65% |
| S2 orbs, waves           |  57% |    79% |       100% | 100% | ×1.4                |                62% |          72% |

S1 and S2 are the ids' numbers (`c2-s1`, `c2-s2`). Players read them the
other way round: the trail passes S2 first, so S2 is "Side stage 1" on
screen (`chapters/c2.ts` lists it first).

- **T3's third star** (each wave within 32 s) is won by 8%, 8%, 70% and
  60%: a goal for later, not for a first clear.
- **T4's third fighter** is Pangrove: with the earlier one the stage was
  far harder for a new player.
- **T8** lasts from 137 s (human-like) to 178 s (Easy). The phase can be
  lost and starts again, and eases after three lost goes, so nobody is
  stuck on it.
- **Every Encore has a number of its own**, for the human-like bot to win
  55–70% (the lead, 22 Dec). Before, it won from 8% (T2) to 92% (T5). In T8's
  Tidelotl hits 1.5 times as hard (`ENCORE_DAMAGE`), and a win still takes
  291 s (the easy bot's: 369 s): at ×3 health in place of ×2 it won half
  too, but in 419 s, and attacks a fifth sooner changed nothing (22 of 24).
  In the others the foes have so many times their own health (`inEncore` in
  `chapters/c2.ts`), and their hits stay as they are: the hardest (S2's
  seedling) takes 29% of a full-health fighter's health. No single hit of Tidelotl's takes
  a full-health fighter down there. Counted whole, before the game caps a
  hit at the health left, the hardest is the dive at its last step of rage:
  100.4, 76% of the lightest champion's health (132), after 1.9 s of
  warning. Two things outside that count: the bubble prison knocks out
  whoever doesn't break free in 5.5 s, in every version of the raid; and
  the high tide drains 26 health a second in the Encore (35 at full rage,
  18 on the trail), so a whole tide off the islands can take a full-health
  fighter down (3 of 339 tides with bots playing).
- **Watch once people play:** T8 (nearly every bot wins it) and the Encores.

## Champions painted into its pictures

Version 2.0 redraws every champion's body. A champion drawn live follows
by itself; one painted into a picture would keep the old body.

- **None in the comics' pictures.** Every champion, villager and Tidelotl
  is a live rig over the painted places. The stone idol is the crab king's
  likeness, the trail map's model (`scripts/trail-blender/shallows/idol.py`); its top is
  the roof of the keep (`idol_roof/`), and the far king in the column of water
  is the raid's own carving (`world-art/crab-idol.ts`, painted by
  `shallows-waves.ts`). After changing the carving, change the model and render
  the Shallows' places again, and paint the column, the trail and the story
  window.
- **Live rigs that hold or wear a painted thing** (the scroll, the bottle)
  sit it in a hand, a belt or under an arm by numbers measured on today's
  bodies: `ORDER_UNDER_ARM` and `ORDER_ON_CHEST` in `chapter-2.ts`, `has`
  in `chapter-2-night.ts`. Look at those panels again after the redraw.
