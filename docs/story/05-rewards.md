# Story mode: rewards

Coins, Void Shards and cosmetics only. Nothing here makes a fighter
stronger, and nothing is bought with real money. Every row is paid once
per account, ever; a replay pays what a bot match pays (25 XP) and can add
stars.

Numbers for the game as it is come from the code on main at `29cdd54`,
named beside each. The story's numbers were accepted by the owner on
17 Dec (9:17 PM PT, "Theo đề xuất", as the lead relayed from its session):
9,440 coins in all, not the leaner option, and the Mythical-tier aura and
entrance for every fighter in place of a skin. Times are estimates until
the chapters can be played, so the coins-a-minute figures are still to be
measured when chapter 1 exists.

**Recounted on 22 Dec after the trim** to eight stages a chapter. Chapter
1's rewards on main (`packages/shared/src/story/chapters/c1.ts`,
docs/story-rewards.md on main) are the model for every chapter: 50 a stage,
150 for the Keeper, chests at 6, 12, 18 and 24 stars. The whole story now
pays **9,300** coins, 140 under the figure the owner accepted: two stages a
chapter went, and the chests took most of what they paid. Shards rose from
198 to 240.

**New prizes on 21 Dec**, chosen by the owner in the lead's session ("Làm cả
4 loại", as the lead relayed on issue #320): comic stickers, a note to sound
in the Plaza, a small Keeper in your den and a knockout finish. The finish
takes the place of an entrance in chapters 2–7. **Coins, XP and shards don't
change.** Their ids and art belong to the sessions building them.

## The table

### Each of chapters 1–7

| For                                      |     Coins |       XP | Void Shards                          | Also                                                                                                                             |
| ---------------------------------------- | --------: | -------: | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| First clear of a stage (seven)           |   50 each | 100 each | 2 each, to the champion you won with |                                                                                                                                  |
| First clear of the Keeper (T8)           |       150 |      200 | 8                                    | the title **\<Keeper\>'s Bestie**; the chapter's **stamp**; its **note** to sound in the Plaza; the **small Keeper** in your den |
| Star chest at 6 stars                    |        60 |          |                                      | the chapter's **comic stickers**                                                                                                 |
| Star chest at 12 stars                   |       100 |          |                                      | the chapter's **portrait frame** (Epic)                                                                                          |
| Star chest at 18 stars                   |       140 |          | 10                                   |                                                                                                                                  |
| Star chest at 24 stars                   |       200 |          |                                      | the Keeper's **knockout finish** (chapter 1: and the entrance **Trail's End**, Legendary); the stamp turns **gold**              |
| **The stage list, everything done**      | **1,000** |  **900** | **32**                               | a title, a stamp, stickers, a frame, a note, a small Keeper, a knockout finish                                                   |
| A side quest (four, with the region)     |   30 each |  20 each |                                      | a World Notebook page each                                                                                                       |
| All eight collectibles (with the region) |        60 |          |                                      | a Notebook page                                                                                                                  |
| **With the region, everything done**     | **1,180** |  **980** | **32**                               | and five pages                                                                                                                   |

### The finale

| For                                |        Coins |       XP | Shards | Also                                                                                                                                                                                                                                   |
| ---------------------------------- | -----------: | -------: | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First clear of stages 1–3          |      60 each | 100 each | 2 each |                                                                                                                                                                                                                                        |
| First clear of "The Octave"        |          150 |      200 | 8      |                                                                                                                                                                                                                                        |
| First clear of "First Tussle"      |          100 |      100 | 2      | the title **Eighth Note** (Legendary); the **Eighth Note** aura and **Octave** entrance (Mythical tier, wearable by every fighter); the Sproutling look **First Note** (Epic); the **high DO**, the eighth note, to sound in the Plaza |
| All eight seeds (its collectibles) |           60 |          |        | a Notebook page                                                                                                                                                                                                                        |
| Star chests at 5, 10 and 15 stars  | 80, 120, 200 |          |        | the finale's **comic stickers** at 5; the stamp turns gold at 15                                                                                                                                                                       |
| **The finale, everything done**    |      **890** |  **600** | **16** |                                                                                                                                                                                                                                        |

### Across the whole story

| For                                              | Coins | Also                                                                                                                                                                                       |
| ------------------------------------------------ | ----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chapter 4's Keeper cleared (halfway)             |       | the den **Trailhead Camp**                                                                                                                                                                 |
| All eight regions' collectibles                  |   150 | the Quillpup look **Trail Scout** (Epic)                                                                                                                                                   |
| All 28 side quests                               |       | the Shellkin look **Milestone** (Epic)                                                                                                                                                     |
| All 183 stars (7 × 24 + 15)                      |       | the title **In Tune** (vi: Chuẩn Tông; Mythical tier) and the frame **Octave** (Legendary)                                                                                                 |
| Friendship with a champion, levels 1, 2, 3 (×18) |       | two new Lobby lines; a comic portrait of that champion for your avatar; **30 shards** of that champion. Each level is decided on the server from stages cleared (04-systems.md, section 2) |
| A chapter's eight Encores (×7)                   |       | a ring round the chapter's stamp                                                                                                                                                           |
| All fifty-six Encores                            |       | the title **Perfect Pitch** (vi, working: Cảm Âm Tuyệt Đối) and the frame **Encore** (Legendary)                                                                                           |

### Totals

| Coins                              |                       |
| ---------------------------------- | --------------------: |
| Seven chapters                     | 7 × 1,180 = **8,260** |
| The finale                         |                   890 |
| All collectibles                   |                   150 |
| **Everything**                     |             **9,300** |
| of which a first pass of the trail |   about 5,130 (below) |

XP: 7 × 980 + 600 = **7,460**. Shards: 7 × 32 + 16 = **240** to whichever
champions you played, and 18 × 30 = **540** from friendship, 30 to each
champion.

Titles are named for friendship on purpose. The raids' titles are
Leviathan's Bane, Wicksnuffer, Stormsplitter; the Spire's are Earthshaker
to Stormbreaker. The story's are **Cragmuff's Bestie**, **Tidelotl's
Bestie**, **Inkpurr's Bestie**, **Snoozaku's Bestie**, **Prismell's
Bestie**, **Lumiwick's Bestie**, **The Twins' Bestie**. A player card that
shows "Stormbreaker of the Spire" beside "The Twins' Bestie" tells both
halves of the game.

## Worth the player's effort? (CLAUDE.md, "Rewards")

### What the same time already pays

| Way to earn                             | Pays                                                       | Cap                         | Coins a minute, about | Source                                                                                     |
| --------------------------------------- | ---------------------------------------------------------- | --------------------------- | --------------------: | ------------------------------------------------------------------------------------------ |
| A match against people                  | win 20, loss 10 (a free-for-all loss with a round won: 14) | 15 paid matches a day (300) |                     5 | `COINS` in `packages/shared/src/shop.ts`; docs/pvp-rewards.md (a match is about 3 minutes) |
| A raid clear                            | 60                                                         | 5 paid clears a day (300)   |     24 for those five | `COINS.raidClear`, `raidClearsPaidPerDay`; docs/rewards-audit.md (about 2.5 minutes)       |
| The six daily missions                  | 2 × 40, 2 × 70, 2 × 120, and 50 for all six: 510           | a day                       |                   8.5 | `MISSION_COINS`, `COINS.allMissionsBonus`; docs/rewards-audit.md                           |
| The Plaza's quests                      | 100                                                        | a day                       |                   4–6 | docs/plaza-economy.md                                                                      |
| A bot match from the menu               | 0 coins, 25 XP                                             | none                        |                     0 | `PVP_XP.bot`                                                                               |
| The Spire, once                         | 7,530 over 70 floors, and 182 shards                       | once                        |                       | `SPIRE_REWARDS` (summed 18 Dec); docs/rewards-audit.md                                     |
| Mastery, once                           | 550 a champion, 9,900 for all 18                           | once                        |                       | `MASTERY_REWARDS` in `packages/shared/src/accounts.ts`                                     |
| **Story, first pass of a chapter**      | about 660 in about 20 minutes                              | once                        |          **about 33** | below                                                                                      |
| **Story, a whole chapter** (stage list) | 1,000 in about 45–60 minutes with the replays for stars    | once                        |       **about 17–22** | below                                                                                      |

A first pass is one clear of each of the eight stages (500) and the 6- and
12-star chests (160): 660 coins. Its 20 minutes are docs/story-rewards.md's
estimate for chapter 1 (on main): about 10 minutes of fighting for one win
of each stage, measured with the Normal bot, plus picking, the comic and
the results, which are not measured. No other chapter's fights have been
timed. Seven first passes and the finale's come to about 5,130 (7 × 660 + 510: the
finale's five first clears, 430, and the 5-star chest they always open, 80).

So a story chapter pays per minute more than a raid's five paid clears
and six times a match against people, for one sitting, and then never
again: it can only be paid once. It reads as a goal, not as a bit extra:
the rule's own test. It has no daily cap because it needs none.

**Is 1,000 for eight stages right, when ten paid 1,020?** The two stages
that went took 120 coins with them (the partner's 70 and a side stage's
50), and the chests, at main's steps, pay 500 where they paid 400. So a
chapter pays 20 coins less for two stages fewer: 125 a stage with its
chests, up from 102. A shorter chapter doesn't read as a cut. The 18- and
24-star chests, a third of the coins, sit on the replays that pay nothing
else.

What players really earn in a day of play, from the two measurements the
repo has: a median of **310** coins (7–21 Nov, docs/economy-review.md) and
**220** (28 days to 4 Dec, docs/rewards-audit.md), both on very few
players. So one chapter is three to five ordinary days of coins, and the
whole story, 9,300, is 30 to 42 of them.

### What it buys

| Shop price (`SKIN_PRICES`, `LOOK_SLOTS`, `DENS`, `PET_SKIN_PRICES`) |                                                         Coins | In story coins                                                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------: | ------------------------------------------------------------------------------------------------------------------- |
| A Common skin                                                       |                                                           500 | three quarters of a first pass of chapter 1                                                                         |
| A Rare skin                                                         |                                                         1,500 | chapter 1 and half of chapter 2                                                                                     |
| An Epic skin                                                        |                                                         3,500 | three and a half chapters                                                                                           |
| A Legendary skin                                                    |                                                         5,500 | five and a half chapters                                                                                            |
| A Mythical skin                                                     | not coins: 750 shards of that champion (`MYTHIC_SHARDS.need`) | the story gives at most 270 of one champion's 750 (240 if you clear everything with it, and its 30 from friendship) |
| The dearest den, Space Deck                                         |                                                         3,500 | three and a half chapters                                                                                           |

The whole story buys one Legendary and one Epic, or six Rares. For
comparison, no ordinary player had ever held 5,500 coins on 21 Nov
(docs/economy-review.md, 3.2), and one wallet passed it by 4 Dec
(docs/rewards-audit.md, 2).

The story also gives a reason to rent a pet's power (120, 600 or 1,800
coins for a day, a week or a month: `PET_PLANS`): powers work "only when
no enemy is a person", and no enemy in the story is. That is coins going
out because of the story, as well as in.

### Who gets it, and how often

Everyone who plays it, once. A new player and a veteran get the same
coins, which is right for a thing done once: the veteran's extra is the
third stars, which need skill and pay the most per chest (200, and the Keeper's
knockout finish) and the two all-star items. With today's few players, nearly everyone who starts will
finish chapter 1; the 24-star chest and the In Tune title are what stay
rare.

What the XP does besides: 7,460 XP takes a level 7 account (975 XP) to
level 23 (7,975 XP; level 24 is 8,625), without counting the Daily Spark:
480 coins of level-ups at 30 a level (`levelCoins` in
`packages/shared/src/journey.ts`), and nine Season tiers at 800 XP and 50
coins a tier (450 coins, within the month's 30 tiers). Those level and
Season coins are paid once per account by any XP; the story brings them
sooner, it doesn't add to them.

**Why XP rose in the second pass** (the review's point 15). The first pass
paid 60 XP a stage, 790 a chapter: over 40–75 minutes, 10–20 XP a minute,
under a lost PvP match (`PVP_XP.loss` 80 for about three minutes, about
27 a minute). Now a stage pays 100 and the Keeper 200
(a ★★★ raid clear's XP: `RAID_XP`, `packages/shared/src/shop.ts`), and
the finale's stages the same. Coins and shards did not change in that pass. Stage lengths are still the design's estimates (not measured).

**Encore** (the review's point 6). A stage's Encore opens after its third
star: the same stage with every bot at Hard and the Keeper at a party of
two people's health and rhythm, without the self-revive (04-systems.md,
section 3a). It pays no coins and no XP beyond a replay's 25: what it
gives is seen by others, the stamp's ring for a chapter's eight and, for all
fifty-six, the title and the frame above. That is what a skilled player
replays for, and it can't be farmed: each is a claim row, once.

### What farming could get

| Try                                      | What happens                                                                                                                                                                                                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Replaying a stage                        | No coins, no shards: the claim row and the ledger's `unique (player_id, reason, ref)` each stop a second payment (04-systems.md, section 2). 25 XP if the fight lasted the 20 seconds every match needs (`COINS.minActiveSeconds`), the same as a bot match from the menu, which has no cap today       |
| A second account                         | Earns its own 9,300, and can't pass a coin to the first: the game has no trading, gift boxes pay no coins (docs/plaza-economy.md), and mail gifts are sent only by the server or an admin (docs/system-mail.md)                                                                                         |
| A tampered client claiming walking steps | Stages are decided on the server and can't be claimed. Side quests and collectibles are reported by the client: 1,470 coins in all (840 side quests, 480 sets, 150), each once, in order, and 420 of them behind a cleared stage. So the worst case is getting early what the account could earn anyway |
| A friend carrying you                    | Stages are solo. If co-op stages come later, first-clear pay is per account and needs the player to have been in the fight, as a raid's does                                                                                                                                                            |
| A script that beats Easy bots            | It would earn one account's coins, once, and nothing it can sell. The same script earns 25 XP a match from the menu today                                                                                                                                                                               |
| Daily missions                           | A story stage is its own match kind: it counts for "play", skill uses and ultimates, never for the bot-win missions ("Beat a Hard bot", 70 coins), so a Hard partner duel or an Encore replayed is not an easy mission (04-systems.md, section 3)                                                       |
| Golden Hour, bounties, streaks, rank     | None apply: a story stage is a bot match, and those are for matches against people                                                                                                                                                                                                                      |
| Doing the whole story in a day           | Possible once all chapters are out: about three hours for a first pass (an estimate), about 5,130 coins. It is not abuse (it is playing the game a lot), and it can't be repeated. See "Pacing"                                                                                                         |

### The new prizes, weighed

- **They come early and often.** The first chest used to hold 60 coins only,
  and two clears with three stars open it. Now it holds something to use in
  the next match, with other people. That is the first thing a new player
  wins from the story that anybody else sees.
- **Each lives in a different place,** so none replaces another: stickers in
  talk, the finish at the end of a fight, the note in the Plaza, the small
  Keeper in the Lobby, the frame on the card. Seven entrances would have been
  seven things for one slot, six of them unworn.
- **The best one takes skill.** The finish sits at 24 stars, every star of
  the chapter, and it is seen at the moment a win is seen.
- **The notes are worth more together,** and more with others: one chapter
  gives one; finishing gives the eighth, and the scale. That is a reason to
  go on at every chapter, not only at the end.
- **What it costs the economy: nothing.** No coins, no trading, nothing that
  makes a fighter stronger; a finish plays after the hit that won, and
  changes no hit. None can be farmed: one of each, once, per account.
- **None of them tells the story early.** A sticker or a note is met by
  players who haven't got that far, so none should show Fawnfare, or a
  Keeper's secret ([finale.md](finale.md), section 13).

### Something only it gives

Others see these on your card, in the Plaza and in the Lobby, and none is
sold:

- seven Bestie titles, **Eighth Note** and **In Tune**;
- eight chapter stamps on the player card, gold at 24 stars (the finale's at 15);
- eight portrait frames, and chapter 1's Legendary entrance;
- seven knockout finishes, one in each Keeper's style;
- eight notes to sound in the Plaza, a whole scale only for those who
  finished;
- eight sets of comic stickers, in a fight, the chat and the Plaza;
- seven small Keepers living in your den;
- the **Eighth Note** aura and **Octave** entrance, the story's Mythical
  pieces, on whichever fighter you play;
- the den **Trailhead Camp**;
- three pet looks, one for each pet;
- eighteen comic portraits and thirty-six new Lobby lines, through
  friendship;
- Fawnfare at your heels in the Plaza.

In Shop terms, as a rough yardstick only (none of these has a price): seven
Epic frames at a premium set's 1,280 (`LOOK_SLOTS` frame 800 ×
`TIER_PRICE` 1.6), one Legendary entrance somewhere between the Shop's Epic
(1,600) and Mythic (2,500) ones, the Mythical aura and entrance at a showcase set's
2,250 and 2,500 (× 2.5), a den between Rooftop's 2,500 and Space Deck's
3,500, three Epic pet looks at 1,600. About 23,500 coins (the seven knockout
finishes, the notes, the stickers and the small Keepers are not counted: the
Shop has nothing like them to compare) of things that
can't be bought, beside 9,300 coins that can be spent.

## Changes to what the lead proposed, and why

| Proposed                                      | Here                                                           | Why                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| First clears of 50–100 coins a stage          | 50, and 150 for the Keeper                                     | The Keeper is a three-minute raid and the chapter's point; it should pay like one (a raid clear is 60, and this is once)                                                                                                                                                                                                                         |
| About 8,000–10,000 across seven chapters      | 8,260, and 9,300 with the finale and the collection bonus      | Inside the range                                                                                                                                                                                                                                                                                                                                 |
| A title, a frame and a badge a chapter        | Yes. The "badge" is a stamp on the player card                 | The game has no badge of this kind today (it has season badges and mastery tiers), so the stamp is a small new thing on the card                                                                                                                                                                                                                 |
| Pet accessories                               | Three pet looks                                                | An accessory is part of a pet look, not an item a player owns (`PET_ACCESSORIES`, `PetSkin` in `packages/shared/src/pets.ts`)                                                                                                                                                                                                                    |
| Lobby den decorations                         | One den, Trailhead Camp (and, since 21 Dec, the small Keepers) | A den is one fixed painted scene; nothing is placed in it (`packages/shared/src/lobby-dens.ts`). Decorations would be a new system                                                                                                                                                                                                               |
| A story-only Mythical-tier skin               | A Mythical-tier aura and entrance, for every fighter           | A skin is for one of eighteen champions, so seventeen in eighteen mains would finish the story for a skin they don't play, and one Mythical skin is three views, effects and stages of art. An aura and an entrance are worn by whoever you play. If the owner wants the skin all the same, the right champion is Mossloth, who planted the seed |
| Champion friendship: lines, emotes, portraits | Lines, a portrait, and 30 shards                               | An emote per champion is eighteen animations for eighteen champions' three views; shards cost no art and count toward that champion's Mythical                                                                                                                                                                                                   |
| Replays give stars only                       | Stars, the 25 XP any bot match gives, and the Encores' marks   | Otherwise replaying a stage would be worth less than the same fight started from the menu                                                                                                                                                                                                                                                        |

## Pacing

**No energy system and no daily cap: the owner's decision** (18 Dec, about
11:30 AM PT, as the lead relayed; [02-chapters.md](02-chapters.md),
"Pacing: no energy"). The game's caps (15 paid matches, 5 paid raids)
exist because those can be repeated for ever; the story can't. Pacing
comes from three things instead:

- chapters reach players one at a time, a few weeks apart (each is an App
  Store release), with the next one's date announced in the game;
- each chapter opens only when the one before it is cleared; and
- the cliffhangers, the Encores and each chapter's one-time rewards bring
  players back.

In reserve, not built: when several chapters are out and players run out
of story too fast, the next chapter opens one Pacific day after the one
before it is cleared. It costs one check in the function that opens a
chapter, and changes no number above.

## The leaner option (not chosen)

Kept for the record, from before the trim. The same table at about two thirds: 35 a stage, 50 for the partner, 100
for the Keeper, chests of 50, 80 and 120, side quests at 20, sets at 40.
That is 790 a chapter, 5,530 for seven and about 6,200 with the finale: a
Legendary and a little. Per minute a first pass then pays about 14, still
above missions and matches. The items don't change.

## Art and words the rewards need

What each costs to build, with the files it touches, is in
[04-systems.md](04-systems.md), section 10.

| Item                       | Count | Made how                                                                          |
| -------------------------- | ----: | --------------------------------------------------------------------------------- |
| Portrait frames            |     9 | by the frame scripts (`scripts/frame-art.mjs` and its kin), as every frame is     |
| Stamps for the player card |     8 | small marks in each Keeper's color, with a gold state                             |
| Chapter entrance           |     1 | chapter 1's `trails-end-entrance`, on main (`skins/collection-fx.ts`)             |
| Knockout finishes          |     7 | a new kind of look, by its own session (issue #320)                               |
| Comic sticker sets         |     8 | drawn from the comic's panels, by the sticker session                             |
| Notes for the Plaza        |     8 | one set of recordings, in tune with each other and with the comics' notes         |
| Small Keepers for a den    |     7 | painted by a script, by the dens' session                                         |
| Aura and entrance (finale) |     2 | through the effects engine (`fx-engine.ts`), within the effect budget             |
| Den                        |     1 | drawn in `lobby-dens/dens/`, painted by `scripts/den-paint`                       |
| Pet looks                  |     3 | `pets/pet-art.ts`; the Sproutling's uses the "notes" effect the pets already have |
| Comic portraits            |    18 | painted by a script from the comic's own rigs, so no hand art                     |
| Titles                     |     9 | rows; a new source "story" in `title-tier.ts`                                     |
| Lobby lines                |    36 | words, six languages (`i18n/areas/quips/`)                                        |

Item names are working names. Checked against the game so none repeats
one: the level 55 frame is "Prism frame", so chapter 5's is
**Promenade**; "Ascendant" is the level 90 title, so no story title uses
it.

## What I could not check

- How long a chapter really takes, and so every coins-a-minute figure for
  the story. They rest on the stage lengths in 02-chapters.md.
- Whether a story stage should count toward the daily missions' "play"
  goals: the missions' rules were not opened.
- Whether the account-deletion function needs the new tables listed.
- Today's wallets. The medians above are from 21 Nov and 4 Dec; no
  production query was run for this design.
