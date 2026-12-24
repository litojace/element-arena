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

| Prize                           | Where         | Tier      | What it is                                                                                                                                        |
| ------------------------------- | ------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| The title **Cragmuff's Bestie** | Keeper (T8)   | Rare      | Shown under your name, in your language (`shop.title.cragmuff-s-bestie`)                                                                          |
| The **Stonewool Stickers**      | 6-star chest  | Rare      | Four faces from the chapter's comic to send in a battle, in chat and in the Plaza ([story-stickers.md](story-stickers.md))                        |
| The **Stonewool frame**         | 12-star chest | Epic      | Fitted stones, rolls of fleece and three amber crystals round your portrait, a woolly boulder holding amber on top                                |
| The **Trail's End entrance**    | 24-star chest | Legendary | A mossy boulder thuds down behind you, cracks along a line of amber light and falls open round a heap of Cragmuff's wool; tufts and amber scatter |

They are reward-only rows (`journey.ts` `STORY_ITEMS`, `rewardItem`): in
`arena_shop_items` at price 0, inactive and in no collection (migration
`20261221120000_story_items.sql`), so the Shop never lists them and only
`arena_story_pay` hands them out. The title is a row in `arena_titles`
(tier rare, source "story" in `title-tier.ts`). The frame's art is drawn by
`scripts/story-frames/stonewool.mjs` through `scripts/frame-art.mjs`; the
entrance is `trails-end-entrance`, drawn in `skins/signature/trails-end.ts`
(solid, inked wool, never soft smoke; docs/signature-effects.md).

Chapters 2 to 7 each give a frame (12 stars, Epic) and a title (Keeper,
Rare); only chapter 1 gives an entrance. They wait in the data and the
database (`STORY_FRAMES` in `journey.ts`, `KEEPER_TITLES` in
`story/keeper-titles.ts`, migration
`20261222160000_story_chapter_prizes.sql`), and nothing pays them until a
chapter's own file names them:

| Chapter | Frame              | What it is                                                                    | Title             |
| ------- | ------------------ | ----------------------------------------------------------------------------- | ----------------- |
| 2       | Pearlwater frame   | Wet reef stone, three pearls in shells, the sea at its foot, a brass tea bell | Tidelotl's Bestie |
| 3       | Inkwell frame      | Black lacquer and gold, a crescent tail, a copy peeking over, a lit lantern   | Inkpurr's Bestie  |
| 4       | Dozy Heights frame | Dusk cloud, eight nightcap stars, a gilded crescent asleep on top             | Snoozaku's Bestie |
| 5       | Promenade frame    | Cut glass with gold seams, a glass sunburst, a rainbow with one gray band     | Prismell's Bestie |
| 6       | Candlewax frame    | Black basalt with embers in its joints, wax run down it, a leaning flame      | Lumiwick's Bestie |
| 7       | Coilworks frame    | Copper coils on riveted steel, a yellow charge and a blue, plaited on top     | The Twins' Bestie |

A new chapter's frame is one file in `scripts/story-frames/` and one entry
in its `index.mjs`, then
`node scripts/frame-art.mjs && npx prettier --write apps/client/src/collection-frames.css`.

The entrance was planned as Epic and ships Legendary, the game's first
Legendary entrance: it is the prize for every star of the chapter, the
hardest thing Story mode asks. Its tier gives it the room of a Legendary
scene (docs/signature-effects.md); in the Shop, Epic
entrances cost 1,600 coins and Mythic ones 2,500.

### Finishing the story

Paid by the finale's last stage (`story/chapters/finale.ts`, `FINALE_T5`),
once. The rows are in migration `20261223220000_story_finale_prizes.sql`;
nothing gives them before the finale opens.

| Prize                        | Tier      | What it is                                                                                                                                                                                      |
| ---------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The title **Eighth Note**    | Legendary | `shop.title.eighth-note`                                                                                                                                                                        |
| The **Eighth Note aura**     | Mythical  | A wreath of root round the fighter; seven buds in the Keepers' colors sing up the scale, and the eighth note has a leaf for a flag (`skins/auras/eighth-note.ts`)                               |
| The **Octave entrance**      | Mythical  | Eight stumps rise like stairs behind the fighter, a seed hops up them lighting each in its note's color, and it sprouts on the eighth (`skins/signature/octave.ts`)                             |
| **First Note**, a pet's look | Epic      | The Sproutling in a coat of new leaves with a fork of twigs (`pets/first-note.ts`, `STORY_PET_SKINS`). In the wardrobe once you have it, never in the Shop; it needs no adopted pet to be given |

`arena_story_pay` keeps a pet's look with the pets' own
(`arena_pet_skins_owned`), everything else with the worn pieces.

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
