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

### What only Story mode gives

Each chapter's prizes include something no other mode pays and the Shop
never sells, so players see it on others and want it:

| Prize                           | Where         | Tier      | What it is                                                                                                                       |
| ------------------------------- | ------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| The title **Cragmuff's Bestie** | Keeper (T8)   | Rare      | Shown under your name, in your language (`shop.title.cragmuff-s-bestie`)                                                         |
| The **Stonewool frame**         | 12-star chest | Epic      | Fitted stones, rolls of fleece and three amber crystals round your portrait, a woolly boulder holding amber on top               |
| The **Trail's End entrance**    | 24-star chest | Legendary | A boulder thuds down round your feet, tufts of fleece bounce out, stone chips hop and amber sparks rise, under a column of light |

They are reward-only rows (`journey.ts` `STORY_ITEMS`, `rewardItem`): in
`arena_shop_items` at price 0, inactive and in no collection (migration
`20261221120000_story_items.sql`), so the Shop never lists them and only
`arena_story_pay` hands them out. The title is a row in `arena_titles`
(tier rare, source "story" in `title-tier.ts`). The frame's art is drawn by
`scripts/story-frame-art.mjs` through `scripts/frame-art.mjs`; the
entrance is `trails-end-entrance` in `skins/collection-fx.ts`, its wool the
`fleece` particle in `skins/skin-fx.ts` (solid, inked tufts no wider than
a fighter's head, never soft smoke).

The entrance was planned as Epic and ships Legendary, the game's first
Legendary entrance: it is the prize for every star of the chapter, the
hardest thing Story mode asks. Its tier gives it the column of light that
Legendary and Mythic entrances get (`skins/tier-fx.ts`); in the Shop, Epic
entrances cost 1,600 coins and Mythic ones 2,500.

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
  each step ("The chests", below). Tapping one shows its card beside the trail: the
  stars still to go and what it holds.
- **On a stage's card** (`story/world/reward-view.ts`): the coins, shards
  and XP of the first clear, then each title and item as a button. Tapping
  it opens the item preview with how to get it ("only in Story mode").
- **On the result screen** (`story/chest-reveal.ts`): a chest the win
  opened gets its own card after the stars: it fades up with the chest
  ready, its glow and rays grow as it lifts, it opens (no tap), and what it
  held comes in one by one. Reduce motion or low graphics show it open at
  once.

## The chests

Four drawings (`story/chest/`), the owner's pick of two directions (22
Dec), the same wherever a chest shows. `chest-tiers.ts` is the data,
`chest-draw.ts` the parts, `chest-art.ts` puts them together, and
`themes/poster/story-chests.css` has the shadow and the glow.

- **Which one:** by the chest's place in its chapter, the last always the
  grandest. Each has its own shape and material, so none is told apart by
  size or color alone: a plain wooden box in iron; dark oak under a round
  lid in brass; faceted gold with a gem; the element's enamel in gold with
  a crest.
- **The chapter's color** is on the gem, the enamel and the crest, from its
  element's token (`--el-*`). A new chapter gets its chests from its data.
- **Closed:** still to win, a step calmer. **Ready:** the lid ajar on its
  light, rays over it, a slow glow and a small lift (still with Reduce
  motion or low graphics). **Open:** the lid back, a check.
- **Ready on the trail** is a chest whose stars are in but that isn't paid,
  such as one added after the player passed its step. The database pays it
  with the next stage won in the chapter; an Encore pays nothing, and the
  chest's card says both.
