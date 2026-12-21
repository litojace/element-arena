# Story rewards: what a chapter pays, and how players see it

Owner, 21 Dec: make Story mode's rewards worth tapping in for, with unique
items where that helps. This page holds the numbers and the screens. The
numbers live in data (`packages/shared/src/story/chapters/c1.ts`); the
server pays each one once (`arena_story_record_stage`, migration
`20261218120000_story_progress.sql`). Story mode is still off for players
(`story/story-flag.ts`), so all of this ships dark.

## Chapter 1, Stonewool Vale

| Source                        |    Coins |  XP | Void Shards | Paid                       |
| ----------------------------- | -------: | --: | ----------: | -------------------------- |
| Each of 7 stages, first clear |       50 | 100 |           2 | once per stage             |
| The Keeper (T8), first clear  |      150 | 200 |           8 | once                       |
| 6-star chest                  |       60 |     |             | once, at 6 of the 24 stars |
| 12-star chest                 |      100 |     |             | once                       |
| 18-star chest                 |      140 |     |          10 | once                       |
| 24-star chest (every star)    |      200 |     |             | once                       |
| **Chapter total**             | **1000** | 900 |      **32** |                            |

Before this change the chests sat at 8, 16 and 24 stars (80, 120 and 200
coins, no shards): 900 coins and 22 shards in all. A chest every 6 stars
means one is never more than about two stages' stars away, and the first
comes on a plain first pass. On 21 Dec, production had no story claims and
no saved stages (a read-only count), so moving the steps touched no one.

The chapter's unique items (a frame and an entrance that only Story mode
gives, a title for beating the Keeper) join the 12- and 24-star chests and
the Keeper in a change of their own, with their art.

### Is it worth the time?

Fight time, measured by the Normal bot over 18 tries a stage
(`npx tsx scripts/balance/story-stages.ts normal 18`): about 10 minutes of
fighting for one win of each stage, about 13 with the losses on the way.
With picking, the comic and the result screens, a first pass is an
estimated 20 minutes (not measured), and pays its 500 first-clear coins
plus the 6- and usually the 12-star chest: about 660 coins, some 30 coins a
minute. A match against people pays about 5 coins a minute
([pvp-rewards.md](pvp-rewards.md)), so a first pass reads as a goal, not
"a bit extra". The last stars take replays that pay nothing but the
chests, which is where the 18- and 24-star chests sit.

All of it is paid once per account: the whole chapter is 1000 coins, about
18% of a Legendary skin (5,500). Farming it means a new account each time,
for coins that stay on that account.

## How players see the prizes

- **On the trail** (`story/world/chest-bar.ts`): a bar in the sky, fixed
  while the trail pans, filling with the chapter's stars, with a chest at
  each step. A chest to win is gold (a prize, rule 2); an opened one is
  cream with a check. Tapping one shows its card beside the trail: the
  stars still to go and what it holds.
- **On a stage's card** (`story/world/reward-view.ts`): the coins, shards
  and XP of the first clear, then each title and item as a button. Tapping
  it opens the item preview with how to get it ("only in Story mode").
- **On the result screen** (`story/chest-reveal.ts`): a chest the win
  opened gets its own card after the stars: it fades up, the closed chest
  fades into the open one, and what it held comes in one by one. Reduce
  motion or low graphics show it open at once.
