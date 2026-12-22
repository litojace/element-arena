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
| Their places                         | `apps/client/src/story/comic/backdrops/shallows.ts`, painters `scenery/paint/shallows*.ts`       |
| Their sounds (sources in CREDITS.md) | `apps/client/src/story/comic/cues/shallows.ts`, `apps/client/src/sounds/files/story-shallows.ts` |
| Words, six languages                 | `apps/client/src/i18n/areas/story/c2-*.ts`, spoken lines `packages/shared/src/story/lines/c2.ts` |

## Balance

Share of games won, `scripts/balance/story-stages.ts`, 22 Dec, with bots in
the player's seat turning through every champion: 36 games a cell (72 for
T3, T4 and T8). Easy and Normal stand for a newer player, the human-like bot
and Hard for a skilled one.

| Stage                    | Easy | Normal | Human-like | Hard | Encore: human-like | Encore: Hard |
| ------------------------ | ---: | -----: | ---------: | ---: | -----------------: | -----------: |
| T1 Tidefin               |  42% |   100% |       100% | 100% |                46% |          46% |
| T2 with Glacelle         |  50% |    67% |        97% |  97% |                 8% |          25% |
| T3 the slide, waves      |  43% |    68% |       100% | 100% |                83% |          83% |
| T4 on the ice, three-way |  53% |    79% |       100% |  99% |                60% |          67% |
| T5 the marsh, a captain  |  78% |    78% |       100% | 100% |                92% |         100% |
| T8 the Keeper            |  99% |    99% |       100% | 100% |                64% |          64% |
| S1 with Mossloth         |  28% |    64% |        92% |  86% |                46% |          17% |
| S2 orbs, waves           |  56% |    81% |       100% | 100% |                88% |          88% |

- **T3's third star** (each wave within 32 s) is won by 4%, 14%, 61% and
  53%: a goal for later, not for a first clear.
- **T4's third fighter** is Pangrove: with the earlier one the stage was
  far harder for a new player.
- **T8** lasts from 136 s (human-like) to 177 s (Easy). The phase can be
  lost and starts again, and eases after three lost goes, so nobody is
  stuck on it.
- **Two Encores have a number of their own**, for the human-like bot to win
  55–70% (the lead, 22 Dec); before, it won 85% (T8) and 81% (T4). In T8's
  Tidelotl hits 1.5 times as hard (`ENCORE_DAMAGE`), and a win still takes
  288 s: at ×3 health in place of ×2 it won half too, but in 419 s, and
  attacks a fifth sooner changed nothing (22 of 24). In T4's both foes have
  1.1 times their health (`encoreHealth`). No single hit of Tidelotl's takes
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
  is a live rig over the painted places. The stone idol is Tidelotl's
  likeness, drawn by hand in `scenery/paint/shallows-idol.ts`: look at it
  again if Tidelotl itself is redrawn.
- **Live rigs that hold or wear a painted thing** (the scroll, the bottle)
  sit it in a hand, a belt or under an arm by numbers measured on today's
  bodies: `ORDER_UNDER_ARM` and `ORDER_ON_CHEST` in `chapter-2.ts`, `has`
  in `chapter-2-night.ts`. Look at those panels again after the redraw.
