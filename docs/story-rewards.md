# Story rewards: what a chapter pays, and how players see it

Owner, 21 Dec: make Story mode's rewards worth tapping in for, with unique
items where that helps. This page holds the numbers and the screens. The
numbers live in data (`packages/shared/src/story/chapters/`, a file a chapter); the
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
| The note **DO**                 | Keeper (T8)   |           | One note of the scale to play at the Plaza's fountain; all eight wake it ([keeper-notes.md](keeper-notes.md))                                     |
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
`20261224220000_story_chapter_prizes.sql`), and nothing pays them until a
chapter's own file names them. Chapter 2's does (`chapters/c2.ts`):

| Chapter | Frame              | What it is                                                                  | Title             |
| ------- | ------------------ | --------------------------------------------------------------------------- | ----------------- |
| 2       | Pearlwater frame   | The dock's tea house: striped awning, mint boards, a rowboat on the roof    | Tidelotl's Bestie |
| 3       | Inkwell frame      | Black lacquer and gold, a crescent tail, a copy peeking over, a lit lantern | Inkpurr's Bestie  |
| 4       | Dozy Heights frame | Dusk cloud, eight nightcap stars, a gilded crescent asleep on top           | Snoozaku's Bestie |
| 5       | Promenade frame    | Marble edged in gold, bulbs, Prismell out for a stroll in sunglasses        | Prismell's Bestie |
| 6       | Candlewax frame    | Black basalt split by embers, wax hanging past the rim, a leaning flame     | Lumiwick's Bestie |
| 7       | Coilworks frame    | A loop of tram track, the red tram on it, a blue lamp and a yellow one      | The Twins' Bestie |

A new chapter's frame is one file in `scripts/story-frames/` and one entry
in its `index.mjs`, then
`node scripts/frame-art.mjs && npx prettier --write apps/client/src/collection-frames.css`.

The entrance was planned as Epic and ships Legendary, the game's first
Legendary entrance: it is the prize for every star of the chapter, the
hardest thing Story mode asks. Its tier gives it the room of a Legendary
scene (docs/signature-effects.md); in the Shop, Epic
entrances cost 1,600 coins and Mythic ones 2,500.

### The chapter stamp

Beating a chapter's Keeper stamps your player card with the Keeper's note
(DO for chapter 1) in that Keeper's colour. Every star of the chapter
turns the stamp gold with a star on it, the Keeper's colour kept as a ring
(the star is there because two Keepers are yellow: gold is never told by
its colour alone). Friends see it on your card, so it says at a glance how
far you got, and it can't be bought. It pays no coins, shards or XP. The
World Notebook's chapter page and "So far" show the same stamp by the same
rule (`stampLook`); the page's line says how to turn it gold.

It is read from what the chapter already paid, so nothing new is stored
and players who finish before a change keep theirs:

| Stamp         | Comes from the claim                  | Chapter 1     |
| ------------- | ------------------------------------- | ------------- |
| Keeper's note | the finale's first clear              | `stage:c1-t8` |
| Gold and star | the chapter's last (every-star) chest | `chest:c1:24` |

One job a file: which claims make a stamp
(`packages/shared/src/story/stamps.ts`), how one is drawn
(`story/chapter-stamp.ts`, `themes/poster/story-stamp.css`, shared with the
World Notebook), reading them (`story/load-stamps.ts`: nothing is asked
while story screens are off) and the server's side
([story-server.md](story-server.md), "Stamps on a card"). A new chapter
gets its stamp from its own data: its order, its finale and its last chest.
The card has room for all eight. `tests/visual/story-stamp.spec.ts` holds
that no portrait frame reaches under chapter 1's stamp, and that every note
fits its stamp, clear of the star, in the six languages.

### Finishing the story

Paid by the finale's last stage (`story/chapters/finale.ts`, `FINALE_T5`),
once. The rows are in migration `20261229090000_story_finale_prizes.sql`;
nothing gives them before the finale opens.

| Prize                        | Tier      | What it is                                                                                                                                                                                      |
| ---------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The title **Eighth Note**    | Legendary | `shop.title.eighth-note`                                                                                                                                                                        |
| The **Eighth Note aura**     | Mythical  | A wreath of root round the fighter; seven buds in the Keepers' colors sing up the scale, and the eighth note has a leaf for a flag (`skins/auras/eighth-note.ts`)                               |
| The **Octave entrance**      | Mythical  | Eight stumps rise like stairs behind the fighter, a seed hops up them lighting each in its note's color, and it sprouts on the eighth (`skins/signature/octave.ts`)                             |
| **First Note**, a pet's look | Epic      | The Sproutling in a coat of new leaves with a fork of twigs (`pets/first-note.ts`, `STORY_PET_SKINS`). In the wardrobe once you have it, never in the Shop; it needs no adopted pet to be given |

The Octave entrance is the first that sounds: a wooden note for each stump
(`skins/entrance-sounds.ts`, `battle/entrance-audio.ts`). Only its owner
hears it, on their own device, as each round's countdown starts; it follows
the Effects slider and is 1 dB under the countdown's tick on a phone
(-21 dB against -20, the loudest 50 ms). The owner approved it by ear on 28
December. Another entrance gets a sound with a row in the same table.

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

## Chapter 2, Tide's Out

The same pay as chapter 1, stage for stage and chest for chest
(`chapters/c2.ts`): 1000 coins, 900 XP and 32 Void Shards in all, so no
chapter is the one to play for coins. Its own prizes:

| Prize                                                | Where         | Tier |
| ---------------------------------------------------- | ------------- | ---- |
| The title Tidelotl's Bestie                          | Keeper (T8)   | Rare |
| The note **RE** ([keeper-notes.md](keeper-notes.md)) | Keeper (T8)   |      |
| Its stickers (`stickers-c2`)                         | 6-star chest  | Rare |
| The Pearlwater frame                                 | 12-star chest | Epic |

The 24-star chest holds its 200 coins and no item yet: a knockout finish is
planned for it (chapter 1 alone gives an entrance).

**Is it worth the time?** Measured like chapter 1's, on main d807a42bb (`npx
tsx scripts/balance/story-stages.ts normal 18`, 26 Dec): 13 minutes of
fighting for one win of each stage, and about 17 with the losses on the way
(a loss counted as long as a win). The stars those wins bring come to about
15 of the 24, so a first pass opens the 6- and usually the 12-star chest:
about 660 coins. With picking, the comic and the result screens it is an
estimated 30 minutes (not measured), so some 22 coins a minute, against
about 5 in a match against people.

## Friendship: 30 Void Shards a champion

A champion's third heart (docs/story-server.md, "Friendship") pays 30 Void
Shards to that champion, once per account; the first two pay nothing by
themselves. Over the whole story that is 18 × 30 = 540.

- **What it buys.** 4% of the 750 a Mythical costs, for the champion you just
  proved you can play: a nudge towards its Mythical, not a shortcut.
- **What it asks.** The two stages are on the way through the story, so the
  third heart is one Keeper win as the champion. The Normal bot, one try with
  each champion (`npx tsx scripts/balance/story-stages.ts normal 18 c1-t8`,
  and c2 to c5, 27 Dec), won chapter 1's 13 times in 18 at 140 seconds a win,
  chapter 2's 17 at 168, chapter 3's 18 at 140, chapter 4's 18 at 156 and
  chapter 5's 18 at 229. So 18 hearts are 42 to 69 minutes of won fights, on top of the story itself,
  whose first chapter alone is an estimated 20 minutes.
- **What the same time pays elsewhere.** A raid clear pays 6, 8 or 10 shards
  (2 more in a party), at most 50 a day; a match against people 4 for a win
  and 2 for a loss, at most 25 a day. So the 30 are worth three to five raid
  clears, or a bit more than a day's cap from matches, for one win: worth the
  detour, and it comes once.
- **What farming could get.** Nothing that repeats: it is paid once per
  account, under one claim, and the shards sit on that champion only. The most
  a player in a hurry gets is the 540, beating the quickest Keeper as each
  champion (about 42 minutes of won fights): 4% of each of 18 bars, no
  Mythical any sooner than that. Beating chapter 1's Keeper as all 18 pays
  nobody the story hasn't made a friend of. A full bar, or no Mythical left
  to unlock, gives 0, as every shard source does.

## How players see the prizes

- **On the trail** (`story/world/chest-bar.ts`): a bar in the sky, fixed
  while the trail pans, filling with the chapter's stars, with a chest at
  each step ("The chests", below). Tapping one shows its card beside the trail: the
  stars still to go and what it holds.
- **On a stage's card** (`story/world/reward-view.ts`): the coins, shards
  and XP of the first clear, then each title and item as a button. Tapping
  it opens the item preview with how to get it ("only in Story mode").
- **On the result screen** (`story/chest/chest-reveal.ts`): a chest the win
  opened gets its own card after the stars: it fades up with the chest
  ready, its glow and rays grow as it lifts, it opens (no tap), and what it
  held comes in one by one. Reduce motion or low graphics show it open at
  once.
- **In the World Notebook** (`story/world/friends-view.ts`): a chapter's
  friends, their hearts in their element's colour, one line on what wins the
  next, and what three hearts pay. On the result screen (`story/friend-ups.ts`), the
  friendships the win raised, in one short row under the pay: face, hearts
  and the shards when the third heart is in.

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
