# Achievements 2.0: one tab, one catalogue (proposal)

Phase 1: a proposal with drafts. Nothing here is in the game yet: no
migration, no grant, no screen. The catalogue is real code already
(`packages/shared/src/achievements/`), so the numbers below come from it and
`tests/unit/achievements-catalogue.test.ts` holds them. The pictures come from
`scripts/achievement-drafts/` (its README says how to take them again).

## In short

- **46 cards, 100 medals, 8 sections.** A ladder (1, 10, 50, 100 wins) is one
  card with steps; each step done is one medal. 100 is a number a player can
  hold in mind, and no section asks for more than 20.
- By difficulty: 11 Common, 29 Rare, 32 Epic, 26 Legendary, 2 Mythical.
- **Nothing is paid twice and nothing is taken away.** Where a raid, the Spire,
  the rank road or the pond already gives a title or coins for a deed, the tab
  shows that same grant. 18 medals whose deed already pays coins (5,880 in
  all) pay no new ones.
- **28,850 new coins over an account's whole life**: 24,850 for medals and
  4,000 for the five milestones.
- **Five milestones** (10, 25, 45, 70 and 90 medals), each a new title, coins
  and, from the second on, something new to wear.

## The catalogue

"Today" is what the deed already gives in the game. "New coins" are paid once,
when the player claims the medal.

<!-- table -->

### First steps (4 cards, 7 medals)

| Card                     | Goal                                        | Difficulty | Today               | New coins |
| ------------------------ | ------------------------------------------- | ---------- | ------------------- | --------: |
| First blood, politely    | Win a match                                 | Common     | title First Victory |        50 |
| A bite of everything     | Play 3 of: match, raid, Spire, story, Plaza | Common     | nothing             |        50 |
|                          | Play 5 of: match, raid, Spire, story, Plaza | Rare       | nothing             |       150 |
| Plus one                 | Add 1 friend                                | Common     | nothing             |        50 |
| Nothing left on the list | Finish every daily mission on 1 day         | Common     | nothing             |        50 |
|                          | Finish every daily mission on 7 days        | Rare       | nothing             |       150 |
|                          | Finish every daily mission on 30 days       | Epic       | nothing             |       300 |

### Battle (10 cards, 20 medals)

| Card             | Goal                                  | Difficulty | Today                                                       |    New coins |
| ---------------- | ------------------------------------- | ---------- | ----------------------------------------------------------- | -----------: |
| Winning habit    | Win 1 match against people            | Common     | nothing                                                     |           50 |
|                  | Win 10 matches against people         | Rare       | title Seasoned Brawler                                      |          150 |
|                  | Win 50 matches against people         | Epic       | title Arena Legend                                          |          300 |
|                  | Win 100 matches against people        | Legendary  | nothing                                                     |          600 |
| Not a scratch    | Win without dropping a round          | Rare       | title Flawless                                              |          150 |
| Combo Artist     | Land 5 signature combos in one match  | Rare       | title Combo Artist                                          |          150 |
| Bot Breaker      | Beat a Hard bot                       | Rare       | title Bot Breaker                                           |          150 |
| Sworn Rivals     | Play the same person 10 times         | Rare       | title Sworn Rivals                                          |          150 |
| Rival Slayer     | Beat your rival of the day            | Rare       | title Rival Slayer                                          |          150 |
| Comeback Kid     | Win after losing the first two rounds | Epic       | title Comeback Kid                                          |          300 |
| On a roll        | Win 3 in a row against people         | Rare       | nothing                                                     |          150 |
|                  | Win 5 in a row against people         | Epic       | nothing                                                     |          300 |
|                  | Win 10 in a row against people        | Legendary  | nothing                                                     |          600 |
| Cup night        | Win a Weekend Cup                     | Epic       | 600 coins + title Weekend Champion + item weekend-cup-frame | paid already |
| Up the rank road | Reach rank Spark                      | Rare       | 100 coins + title Spark                                     | paid already |
|                  | Reach rank Flare                      | Rare       | 150 coins + title Flare                                     | paid already |
|                  | Reach rank Tempest                    | Epic       | 250 coins + title Tempest                                   | paid already |
|                  | Reach rank Prism                      | Epic       | 400 coins + title Prism                                     | paid already |
|                  | Reach rank Nova                       | Legendary  | 600 coins + title Nova                                      | paid already |
|                  | Reach rank Legend                     | Mythical   | 1,000 coins + title Legend                                  | paid already |

### Champions (4 cards, 9 medals)

| Card                   | Goal                                   | Difficulty | Today                  |    New coins |
| ---------------------- | -------------------------------------- | ---------- | ---------------------- | -----------: |
| Plays well with others | Win with 3 different fighters          | Common     | nothing                |           50 |
|                        | Win with 8 different fighters          | Epic       | title Elemental Master |          300 |
|                        | Win with 18 different fighters         | Legendary  | nothing                |          600 |
| Getting to know you    | Reach Bronze mastery with 3 champions  | Common     | nothing                |           50 |
|                        | Reach Bronze mastery with 9 champions  | Rare       | nothing                |          150 |
|                        | Reach Bronze mastery with 18 champions | Epic       | nothing                |          300 |
| Crystal clear          | Reach Crystal mastery with 1 champion  | Epic       | 250 coins              | paid already |
|                        | Reach Crystal mastery with 3 champions | Legendary  | nothing                |          600 |
| Twice Mythic           | Fully raise two Mythical skins         | Legendary  | title Twice Mythic     |          600 |

### Raids (9 cards, 20 medals)

| Card                   | Goal                                  | Difficulty | Today                                                            | New coins |
| ---------------------- | ------------------------------------- | ---------- | ---------------------------------------------------------------- | --------: |
| Boss tour              | Beat 1 boss                           | Rare       | 7 titles, each for its own deed + 7 items, each for its own deed |       150 |
|                        | Beat 4 different bosses               | Rare       | nothing                                                          |       150 |
|                        | Beat 7 different bosses               | Epic       | nothing                                                          |       300 |
| Regular visitor        | Beat 1 boss 3 times each              | Epic       | 7 titles, each for its own deed + 7 items, each for its own deed |       300 |
|                        | Beat 7 bosses 3 times each            | Legendary  | nothing                                                          |       600 |
| They know my name      | Beat 1 boss 10 times each             | Legendary  | 14 titles, each for its own deed                                 |       600 |
|                        | Beat 7 bosses 10 times each           | Legendary  | nothing                                                          |       600 |
| Boss Hunter            | Win 10 raids                          | Rare       | nothing                                                          |       150 |
|                        | Win 50 raids                          | Epic       | nothing                                                          |       300 |
|                        | Win 100 raids                         | Legendary  | title Boss Hunter                                                |       600 |
| Right paws for the job | Finish 1 boss's special jobs          | Epic       | 8 titles, each for its own deed                                  |       300 |
|                        | Finish 7 bosses' special jobs         | Legendary  | nothing                                                          |       600 |
| Showing off            | Pull off 1 boss's feats               | Epic       | 7 items, each for its own deed                                   |       300 |
|                        | Pull off 7 bosses' feats              | Legendary  | nothing                                                          |       600 |
| Nobody naps            | Beat 1 boss with nobody going down    | Epic       | 7 items, each for its own deed                                   |       300 |
|                        | Beat 7 bosses with nobody going down  | Legendary  | nothing                                                          |       600 |
| In a hurry             | Beat 1 boss solo, against the clock   | Epic       | 7 titles, each for its own deed                                  |       300 |
|                        | Beat 7 bosses solo, against the clock | Legendary  | nothing                                                          |       600 |
| Just me, thanks        | Beat 1 boss solo without going down   | Legendary  | 7 titles, each for its own deed                                  |       600 |
|                        | Beat 7 bosses solo without going down | Legendary  | nothing                                                          |       600 |

### The Spire (2 cards, 10 medals)

| Card            | Goal                       | Difficulty | Today                                       |    New coins |
| --------------- | -------------------------- | ---------- | ------------------------------------------- | -----------: |
| Mind the stairs | Clear floor 5              | Rare       | 60 coins + title Echo Breaker               | paid already |
|                 | Clear floor 10             | Rare       | 120 coins + title Earthshaker of the Spire  | paid already |
|                 | Clear floor 20             | Epic       | 200 coins + title Tidecaller of the Spire   | paid already |
|                 | Clear floor 30             | Epic       | 250 coins + title Lanternbane of the Spire  | paid already |
|                 | Clear floor 40             | Legendary  | 300 coins + title Dreambreaker of the Spire | paid already |
|                 | Clear floor 50             | Legendary  | 350 coins + title Sunbreaker of the Spire   | paid already |
|                 | Clear floor 60             | Legendary  | 400 coins + title Flamebreaker of the Spire | paid already |
|                 | Clear floor 70             | Mythical   | 500 coins + title Stormbreaker of the Spire | paid already |
| Rules? Bent.    | Finish 1 weekly challenges | Rare       | nothing                                     |          150 |
|                 | Finish 4 weekly challenges | Epic       | title Rule Bender                           |          300 |

### Story (3 cards, 7 medals)

| Card            | Goal                       | Difficulty | Today                                                      |    New coins |
| --------------- | -------------------------- | ---------- | ---------------------------------------------------------- | -----------: |
| Keepers' friend | Calm 1 Keeper              | Rare       | 150 coins + 7 titles, each for its own deed                | paid already |
|                 | Calm 3 Keepers             | Rare       | nothing                                                    |          150 |
|                 | Calm 7 Keepers             | Epic       | nothing                                                    |          300 |
| Gold all over   | Earn 1 gold chapter stamps | Epic       | 200 coins                                                  | paid already |
|                 | Earn 3 gold chapter stamps | Epic       | nothing                                                    |          300 |
|                 | Earn 7 gold chapter stamps | Legendary  | nothing                                                    |          600 |
| The Eighth Note | Finish the story           | Legendary  | title Eighth Note + item eighth-note-aura, octave-entrance |          600 |

### Plaza (8 cards, 15 medals)

| Card            | Goal                                 | Difficulty | Today                    | New coins |
| --------------- | ------------------------------------ | ---------- | ------------------------ | --------: |
| Fish album      | Catch 1 kind of fish                 | Common     | title First Nibble       |        50 |
|                 | Catch 10 kinds of fish               | Common     | title Pond Pal           |        50 |
|                 | Catch 25 kinds of fish               | Rare       | title Fish Whisperer     |       150 |
|                 | Catch 52 kinds of fish               | Legendary  | title Legend of the Pond |       600 |
| Plaza regular   | Finish a Plaza goal on 1 day         | Common     | nothing                  |        50 |
|                 | Finish a Plaza goal on 7 days        | Rare       | nothing                  |       150 |
|                 | Finish a Plaza goal on 30 days       | Epic       | nothing                  |       300 |
| Steady Paws     | Land a perfect catch                 | Rare       | title Steady Paws        |       150 |
| Big Fish Energy | Catch a Legendary fish               | Rare       | title Big Fish Energy    |       150 |
| Gone Fishing    | Catch 100 fish                       | Rare       | title Hooked             |       150 |
|                 | Catch 500 fish                       | Epic       | title Gone Fishing       |       300 |
|                 | Catch 1,000 fish                     | Legendary  | title Old Salt           |       600 |
| Night Shift     | Catch every night fish               | Epic       | title Night Shift        |       300 |
| Rare Breed      | Catch every rare fish                | Epic       | title Rare Breed         |       300 |
| Master Angler   | Fill the first pond's book: 22 kinds | Legendary  | title Master Angler      |       600 |

### Friends (6 cards, 12 medals)

| Card              | Goal                               | Difficulty | Today                   | New coins |
| ----------------- | ---------------------------------- | ---------- | ----------------------- | --------: |
| Better Together   | Win with a friend on 1 day         | Rare       | title Better Together   |       150 |
|                   | Win with a friend on 7 days        | Epic       | item besties-frame      |       300 |
|                   | Win with a friend on 15 days       | Epic       | item high-five-finale   |       300 |
|                   | Win with a friend on 30 days       | Legendary  | title Inseparable       |       600 |
| Good Sport        | Receive 10 honors                  | Common     | nothing                 |        50 |
|                   | Receive 50 honors                  | Rare       | title Good Sport        |       150 |
| Dynamic Duo       | Win 10 team matches against people | Rare       | title Dynamic Duo       |       150 |
|                   | Win 50 team matches against people | Epic       | nothing                 |       300 |
| Squad Goals       | Win with 2 friends at once         | Epic       | title Squad Goals       |       300 |
| Partners in Climb | Clear Spire floor 10 with a friend | Epic       | title Partners in Climb |       300 |
| Dream Team        | Beat 3 bosses with a friend        | Rare       | nothing                 |       150 |
|                   | Beat 7 bosses with a friend        | Legendary  | title Dream Team        |       600 |

### Milestones

| Medals | Tier      | Title                 | Coins | To wear (new)                                                             |
| -----: | --------- | --------------------- | ----: | ------------------------------------------------------------------------- |
|     10 | Common    | Shelf Starter         |   200 | none                                                                      |
|     25 | Rare      | Medal Magnet          |   300 | Trophy Shelf frame                                                        |
|     45 | Epic      | Overachiever          |   500 | Winners' Podium entrance                                                  |
|     70 | Legendary | Main Character        | 1,000 | Champion's Belt aura                                                      |
|     90 | Mythical  | Nothing Left to Prove | 2,000 | Hall of Fame victory; also needs the Spire's summit and all 7 bosses solo |

| English               | Tiếng Việt           | Español            | 简体中文         | 日本語           | 한국어            |
| --------------------- | -------------------- | ------------------ | ---------------- | ---------------- | ----------------- |
| Shelf Starter         | Mới Mở Hàng          | Estrenando vitrina | 开张大吉         | メダル棚デビュー | 진열장 개시       |
| Medal Magnet          | Nam Châm Huy Chương  | Imán de medallas   | 奖牌磁铁         | メダル磁石       | 메달 자석         |
| Overachiever          | Con Nhà Người Ta     | Matrícula de honor | 别人家的孩子     | やりこみの鬼     | 모범생 그 자체    |
| Main Character        | Nhân Vật Chính       | Prota total        | 主角光环         | 主人公補正       | 주인공 버프       |
| Nothing Left to Prove | Hết Gì Để Chứng Minh | Nada que demostrar | 没什么好证明的了 | もう証明いらず   | 더 증명할 게 없음 |

<!-- /table -->

The last milestone is Mythical because time alone can't reach it: besides 90
medals it needs the Spire's summit (floor 70) and all seven bosses beaten solo
without going down, the two hardest things in the game.

### Left out on purpose

| Title              | Why                           |
| ------------------ | ----------------------------- |
| Founder            | bought                        |
| Gilded Cragbreaker | pure luck, one raid in twenty |
| Sprout             | the rank everybody starts at  |

Everyone keeps these, and every old title nobody can earn any more. The seven
titles for levels and each champion's own "Master" title count no medal of
their own: they come with playing, and stay in Journey's levels and on the
champion's page, as today.

## The numbers

|                                    |                Coins |
| ---------------------------------- | -------------------: |
| The whole catalogue, once          |               28,850 |
| A Legendary skin                   |                6,000 |
| So the whole catalogue is          |  4.8 Legendary skins |
| Coin packs                         |      2,200 to 80,000 |
| A win against people / a day's cap | 20 / 15 paid matches |

- New coins by difficulty: Common 50, Rare 150, Epic 300, Legendary 600,
  Mythical 1,500 (only used if a Mythical medal ever pays no coins of its own;
  today both already do). A Common medal is worth two or three wins, so it is
  felt; a Legendary one is a tenth of a Legendary skin.
- The whole catalogue is about one 28,000-coin pack, spread over months of
  play. It does not replace a pack for anybody who wants a skin this week.

### What today's players would collect on the first day

Measured on the real database on 1 Jan (PT), read only, totals only. 34
accounts have something to claim.

|                         | Medals |  Coins |
| ----------------------- | -----: | -----: |
| The median player       |      2 |    200 |
| The most any player has |     42 |  9,100 |
| Everybody together      |        | 38,950 |

Eight players pass the first milestone, one the second, none the third. One
would collect 6,000 coins or more, seven 2,000 or more. The estimate leans
high: it counts mastery from every match, and the story and weekly Spire
rows, which reach players with 2.0, were empty.

That first day is a welcome-back gift for what people really did, not a leak:
38,950 coins for everybody is about six and a half Legendary skins.

### Two accounts farming each other

An estimate, not simulated: two accounts that do nothing but play each other
could take the ladders of wins, streaks, champions and "the same person ten
times", about 4,000 coins **once** per account, for about 100 matches. The
same matches already pay coins today up to the daily cap, so the gain is a
one-off on top. To keep it dull, the server counts only the first three wins a
day against the same person toward a medal (agreed with the lead, 2 Jan).

## Is it measurable?

Every count comes from rows the server writes itself; the phone is never
asked. What each part reads today:

| Section                        | Read from                                                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First steps, Battle, Champions | `arena_matches`, `arena_match_players`, `arena_pvp_streaks`, `arena_rivals_beaten`, `arena_ratings`, `arena_cup_results`, `arena_mission_days`, `arena_friendships` |
| Raids                          | `arena_raid_runs`, `arena_raid_players`, and the titles a raid granted                                                                                              |
| Spire                          | `arena_spire_progress` and the weekly challenge's rows                                                                                                              |
| Story                          | `arena_story_stages` (its stars)                                                                                                                                    |
| Plaza                          | `arena_plaza_fish_book`, `arena_plaza_days`                                                                                                                         |
| Friends                        | `arena_party_wins`, `arena_honor_counts`, `arena_match_players`                                                                                                     |

Missing, for phase 2:

1. **One table of claims** (player, card, step, unique), so a medal is paid
   once, and one server function that counts, pays and records in one go.
2. **The three-wins-a-day rule** against the same person (above).
3. **A medal stays earned.** A friend removed later lowers the friend count:
   once reached, a step has to be stored as reached.
4. **"Elemental Master" says "every fighter" but asks for 8 champions.** The
   title stays as it is; its words say 8 (agreed with the lead, 2 Jan). The
   shared table already does (`title-tier.ts`). The sentence players see comes
   from the database in English (migration 004), so a phase 2 migration changes
   it there, and the tab shows these lines:

   | Language   | Words                             |
   | ---------- | --------------------------------- |
   | English    | Win with 8 different fighters     |
   | Tiếng Việt | Thắng với 8 tướng khác nhau       |
   | Español    | Gana con 8 luchadores distintos   |
   | 简体中文   | 用 8 位不同的英雄各赢一场         |
   | 日本語     | キャラ8体それぞれで勝つ           |
   | 한국어     | 서로 다른 캐릭터 8명으로 승리하기 |

5. **"Flawless" can be won against a bot.** 26 players hold it, so it is
   easier than the Rare it is today. It stays Rare, because lowering a title
   people wear would take something from them.

## The tab

Pictures: [A](achievements-2-0/1-tab-a.webp),
[B](achievements-2-0/2-tab-b.webp),
[A at every size, and the Profile](achievements-2-0/3-tab-sizes.webp),
[the medals](achievements-2-0/7-medals.webp).

Journey gets a fourth tab, ACHIEVEMENTS. Two layouts, same content:

- **A: sections on the left, a list on the right (recommended).** Eight
  sections plus All and the Gift shelf, each with its count; a row shows the
  medal, the goal, the progress, the reward and, when ready, CLAIM. What waits
  to be claimed always comes first, and CLAIM ALL sits in the foot.
- **B: a trophy wall.** Medals stand on shelves by section; tap one and the
  foot says its goal and reward. Prettier on a desktop, but on a 667×375 phone
  it shows one shelf of three medals and hides every goal behind a tap.

Sorting is the same in both: nearest to done, easy to hard, not done yet.

The Profile's list of ten becomes one line with the count and a button to the
tab, so there is one list, not two.

A medal's shape says its difficulty without its color: a wooden disc on twine,
an enameled steel hexagon, an eight-pointed star, a sunburst in laurel, a
winged crystal with a crown.

### On a phone

At 667×375 the sort shares the foot's line with what waits and CLAIM ALL, so
the list begins at the top and shows most of a third row. A gold square before
a section's count says something waits there.

The suite's own checks run on direction A at 667×375 in Vietnamese, Spanish and
English (`checks.spec.ts`): no two words touch and every word keeps AA
contrast.

### In a party

Over four heads the titles run into each other, into ears and antennae, and
nobody can tell whose is whose: on phones with three or four people every case
drawn overlapped ([the sheet](achievements-2-0/9-party.webp)). So with two to
four people in the Lobby, a title stands under its player's name, in that
player's own column, on two lines at most and never under 10 px. The row is
drawn one way: with the ornaments where everybody's fit, in letters alone where
one doesn't. Alone, the title keeps its place over the head, in full.

`party.spec.ts` draws two, three and four people at 667×375, 852×393, iPad and
desktop in Vietnamese and Spanish with the widest titles: none touches a title,
a name, INVITE, PLAY, the party bar or the star. All 148 titles in six
languages keep to two lines of a phone's column of four; one Japanese title
takes 3 px of the air between columns. The names' line needs 30 px more under
the feet: fighters keep their size at 667×375 with four, and are up to 15%
smaller at 852×393 with two.

The cards before a fight already follow the rule. On the results, two lines need
the stage's figures about 16 px higher, which is for the results' owner.

## The four things to wear

Sketches, not final drawings, and nothing moves yet:
[the sheet](achievements-2-0/8-gifts.webp).

| Medals | Thing                     | What it is                                                                                                     | Nearest piece today, and the difference                                             |
| -----: | ------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
|     25 | Trophy Shelf, a frame     | a round wooden rim on a plank shelf, with a medal, a cup and a star standing on it                             | the Weekend Cup frame carries one gold cup; this is a shelf with three things on it |
|     45 | Winners' Podium, entrance | three stone blocks rise and lift you on the middle one; two poppers throw streamers                            | Rockslide Flex lifts you on rough slabs; these are cut steps, and an entrance       |
|     70 | Champion's Belt, aura     | a prize fighter's red leather belt standing round your feet, a great gold plate in front                       | no aura is a belt; Gear is a flat clock                                             |
|     90 | Hall of Fame, victory     | a gold statue of the champion you won with, on a plinth under a lamp, between marble columns hung with banners | Trophy is one cup; no scene today shows the winner's own likeness                   |

For phase 2, by docs/signature-effects.md and docs/shop-auras.md: measure their
room, the Mythical's share of the picture against every Legendary's, and the
aura's cost; draw them with the game's own tools; try them on all 18 champions.
In the picture the Lobby's name plate is hidden, since it covers the belt.

## Titles by tier

Pictures: [today and both directions](achievements-2-0/4-titles.webp),
[direction 1 in the game](achievements-2-0/5-titles-1-places.webp),
[direction 2 in the game](achievements-2-0/6-titles-2-places.webp).

Two directions, drawn for all five tiers. The Founder title keeps its hearts
in both.

- **1: cast letters (recommended).** No plate; the letters themselves are the
  material. Common stays plain. Rare is blue steel, Epic violet enamel with a
  cut gem at each end, Legendary cast gold between laurel branches, Mythical
  crystal with wings and a crown.
- **2: a badge you wear.** A cloth tape, a riveted steel plate, an enamel
  ribbon, a gold plaque in laurel, a winged crystal plate.

Why 1: it follows the rule of 28 Nov (no plate behind a title; the tier shows
in the lettering), it covers less of the court, and it can take two lines on
the four cards before a fight, where a badge doesn't fit and has to fall back
to letters.

**One thing changes what players see today:** a title's words take their
tier's color from Rare up, so Cragbreaker turns from sand to blue. Today each
title has its own color, and a Rare one can look gold. That is the point (a
title never looks like a rarity it isn't), but the owner should see it.

Where titles show:

| Place                | Today | Proposed                                                                    |
| -------------------- | ----- | --------------------------------------------------------------------------- |
| Profile              | yes   | yes, with its ornaments                                                     |
| Lobby                | no    | over your champion's head; the corner card stays without one (owner, 4 Dec) |
| Cards before a fight | no    | above the player's name                                                     |
| Nameplate in a fight | yes   | yes, at the same 11 px                                                      |
| Results              | no    | over your champion's head                                                   |
| Plaza                | yes   | stays as it is                                                              |

The Plaza stays as it is because plates made a full town busy
(`plaza/plaza-title-art.ts`). If the new letters are approved they could go
there without the ornaments, which is account 2's file.

### Graphics levels and cost

Over a fighter a title never moves, at any level, so High, Medium, Low and
Reduce motion show the same whole title. In the Profile, Epic and up shine
twice as the page opens; with Reduce motion they don't move.

Six nameplates with titles, each moved every frame over a real court, in one
page in turns (`title-cost.spec.ts`, the middle of three runs each):

| Titles      | Main thread, ms a frame | Of it, style |
| ----------- | ----------------------: | -----------: |
| None        |                   20.35 |         0.43 |
| Today's     |                   22.06 |         0.62 |
| Direction 1 |                   20.09 |         0.88 |
| Direction 2 |                   20.88 |         1.14 |

All four are within the noise of each other on the cloud machine, which draws
without a graphics card. A real older phone has not been tried; that belongs
to phase 2.

### Six languages

All 148 titles were drawn in all six languages at a nameplate's 11 px
(`title-words.spec.ts`): every letter is in the game's own fonts. A nameplate
allows 220 px. The few longest titles are set tighter, with smaller ornaments,
and one or two of them at 10 px (`fitTitle`).

| Widest title, px    | English | Tiếng Việt | Español | Past 220 px, in the worst language |
| ------------------- | ------: | ---------: | ------: | ---------------------------------: |
| Today               |     252 |        241 |     258 |                                  6 |
| Direction 1, fitted |     217 |        217 |     219 |                                  0 |
| Direction 2, fitted |     238 |        234 |     243 |                                  5 |

Chinese, Japanese and Korean stay under 205 px in both. Direction 1's letters
keep at least 4.8:1 against the ink rim they stand in, in every color they are
painted with (`title-ink.ts`).

A title stands on its own line above the name, so it never covers its own
health bar. Two fighters standing close can still overlap each other's plates,
as they do today, and direction 2's wider badges make that more likely.

## Needed from others

- **Account 2:** the title over the champion on the results stage
  (`results/stage`); the Plaza's letters, if wanted (`plaza/plaza-title-art.ts`);
  whether the tab opens from the start (`feature-unlocks.ts`,
  `lobby/openings.ts`); a word that the story's own rewards stay as they are.
- **Raids and the Shop:** nothing changes there. The tab only reads what they
  grant.
