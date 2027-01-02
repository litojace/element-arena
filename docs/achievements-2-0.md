# Achievements 2.0: one tab, one catalogue (proposal)

A proposal with drafts. Nothing here is in the game yet: no screen, and the
server's half (claims, counting, the migration) waits on its own branch
([achievements-server.md](achievements-server.md)). The catalogue is real code
(`packages/shared/src/achievements/`), so the numbers below come from it and
`tests/unit/achievements-catalogue.test.ts` holds them. The pictures come from
`scripts/achievement-drafts/` (its README says how to take them again).

## In short

- **126 cards, 225 medals, 9 sections.** A ladder (1, 10, 50, 100 wins) is one
  card with steps; each step done is one medal. Nine secrets come on top.
- By difficulty: 73 Common, 78 Rare, 46 Epic, 26 Legendary, 2 Mythical.
- **Nothing is paid twice and nothing is taken away.** Where a raid, the Spire,
  the rank road or the pond already gives a title or coins for a deed, the tab
  shows that same grant, and the medal pays no new coins.
- **32,970 new coins over an account's whole life**, under the 35,000 agreed:
  28,970 for medals and 4,000 for milestones. The first 100 medals hold most of
  it; the 125 newer ones pay 20, 40 or 80 and mostly give a title or a thing.
- **Eight milestones** (10 to 205 medals) and **nine finished sections**, each
  with a new title and nearly all with something new to wear.

## The catalogue

"Today" is what the deed already gives in the game. "New coins" are paid once,
when the player claims the medal.

<!-- table -->

### First steps (9 cards, 15 medals, 1,060 coins)

| Card                     | Goal                                        | Difficulty | Today               | New title             | New coins |
| ------------------------ | ------------------------------------------- | ---------- | ------------------- | --------------------- | --------: |
| First blood, politely    | Win a match                                 | Common     | title First Victory |                       |        50 |
| A bite of everything     | Play 3 of: match, raid, Spire, story, Plaza | Common     | nothing             |                       |        50 |
|                          | Play 5 of: match, raid, Spire, story, Plaza | Rare       | nothing             |                       |       150 |
| Plus one                 | Add 1 friend                                | Common     | nothing             |                       |        50 |
| Nothing left on the list | Finish every daily mission on 1 day         | Common     | nothing             |                       |        50 |
|                          | Finish every daily mission on 7 days        | Rare       | nothing             |                       |       150 |
|                          | Finish every daily mission on 30 days       | Epic       | nothing             |                       |       300 |
| Regular here             | Play on 5 days, in a row or not             | Common     | nothing             |                       |        20 |
|                          | Play on 50 days, in a row or not            | Rare       | nothing             | Part of the Furniture |        40 |
| Mail's here              | Open 7 daily gifts                          | Common     | nothing             |                       |        20 |
| Long business card       | Hold 5 titles                               | Common     | nothing             | Title Deed            |        20 |
|                          | Hold 25 titles                              | Rare       | nothing             |                       |        40 |
| Nice to meet you all     | Play 6 different champions                  | Common     | nothing             |                       |        20 |
| Season ticket            | Finish 1 ranked season at Spark or higher   | Common     | nothing             |                       |        20 |
|                          | Finish 4 ranked seasons at Spark or higher  | Epic       | nothing             | Four Seasons          |        80 |

### Battle (20 cards, 34 medals, 3,740 coins)

| Card                | Goal                                      | Difficulty | Today                                                       | New title           |    New coins |
| ------------------- | ----------------------------------------- | ---------- | ----------------------------------------------------------- | ------------------- | -----------: |
| Winning habit       | Win 1 match against people                | Common     | nothing                                                     |                     |           50 |
|                     | Win 10 matches against people             | Rare       | title Seasoned Brawler                                      |                     |          150 |
|                     | Win 50 matches against people             | Epic       | title Arena Legend                                          |                     |          300 |
|                     | Win 100 matches against people            | Legendary  | nothing                                                     |                     |          600 |
| Not a scratch       | Win without dropping a round              | Rare       | title Flawless                                              |                     |          150 |
| Combo Artist        | Land 5 signature combos in one match      | Rare       | title Combo Artist                                          |                     |          150 |
| Bot Breaker         | Beat a Hard bot                           | Rare       | title Bot Breaker                                           |                     |          150 |
| Sworn Rivals        | Play the same person 10 times             | Rare       | title Sworn Rivals                                          |                     |          150 |
| Rival Slayer        | Beat your rival of the day                | Rare       | title Rival Slayer                                          |                     |          150 |
| Comeback Kid        | Win after losing the first two rounds     | Epic       | title Comeback Kid                                          |                     |          300 |
| On a roll           | Win 3 in a row against people             | Rare       | nothing                                                     |                     |          150 |
|                     | Win 5 in a row against people             | Epic       | nothing                                                     |                     |          300 |
|                     | Win 10 in a row against people            | Legendary  | nothing                                                     |                     |          600 |
| Cup night           | Win a Weekend Cup                         | Epic       | 600 coins + title Weekend Champion + item weekend-cup-frame |                     | paid already |
| Up the rank road    | Reach rank Spark                          | Rare       | 100 coins + title Spark                                     |                     | paid already |
|                     | Reach rank Flare                          | Rare       | 150 coins + title Flare                                     |                     | paid already |
|                     | Reach rank Tempest                        | Epic       | 250 coins + title Tempest                                   |                     | paid already |
|                     | Reach rank Prism                          | Epic       | 400 coins + title Prism                                     |                     | paid already |
|                     | Reach rank Nova                           | Legendary  | 600 coins + title Nova                                      |                     | paid already |
|                     | Reach rank Legend                         | Mythical   | 1,000 coins + title Legend                                  |                     | paid already |
| Press the big one   | Use your ultimate 10 times                | Common     | nothing                                                     |                     |           20 |
|                     | Use your ultimate 200 times               | Rare       | nothing                                                     |                     |           40 |
| Nap time, everybody | Knock out 25 opponents                    | Common     | nothing                                                     |                     |           20 |
|                     | Knock out 300 opponents                   | Rare       | nothing                                                     |                     |           40 |
| Good as new         | Win back 500 health in fights             | Common     | nothing                                                     |                     |           20 |
|                     | Win back 5,000 health in fights           | Rare       | nothing                                                     | Walk It Off         |           40 |
| Running on fumes    | Win 1 match with under 10% health left    | Rare       | nothing                                                     |                     |           40 |
|                     | Win 10 matches with under 10% health left | Epic       | nothing                                                     | By a Whisker        |           80 |
| Didn't even need it | Win 3 matches without your ultimate       | Rare       | nothing                                                     | Saving It for Later |           40 |
| Ants in your pants  | Dash 300 times in fights                  | Common     | nothing                                                     | Can't Sit Still     |           20 |
| Snack break         | Pick up 50 orbs in fights                 | Common     | nothing                                                     |                     |           20 |
| Spotless record     | Win 25 matches without dropping a round   | Rare       | nothing                                                     |                     |           40 |
| Who's next?         | Knock out 6 in one match                  | Rare       | nothing                                                     |                     |           40 |
| Plot twist          | Come back from two rounds down 3 times    | Epic       | nothing                                                     |                     |           80 |

### Courts (15 cards, 19 medals, 600 coins)

| Card                       | Goal                                  | Difficulty | Today   | New title         | New coins |
| -------------------------- | ------------------------------------- | ---------- | ------- | ----------------- | --------: |
| Bamboo Dojo                | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Lily Marsh                 | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Sweet Kitchen              | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Toy Box                    | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Crystal Hollow             | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Neon Rooftop               | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Frostbite Lake             | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Sandstorm Canyon           | Win 3 matches here, bots count        | Common     | nothing |                   |        20 |
| Been there, won that       | Win on 8 different courts             | Rare       | nothing | Court Hopper      |        40 |
| Everybody versus everybody | Win 1 free-for-all                    | Common     | nothing |                   |        20 |
|                            | Win 10 free-for-alls                  | Rare       | nothing | Last One Standing |        40 |
| Dealer's choice            | Win 1 Roulette match                  | Common     | nothing |                   |        20 |
|                            | Win 5 Roulette matches                | Rare       | nothing | Random Is My Main |        40 |
| House rules                | Win in all 3 Arcade twists            | Common     | nothing |                   |        20 |
| Good light tonight         | Win 1 match in Golden Hour            | Common     | nothing |                   |        20 |
|                            | Win 10 matches in Golden Hour         | Rare       | nothing | Golden Hour Glow  |        40 |
| Top step, or near it       | Finish a Weekend Cup in the top three | Epic       | nothing |                   |        80 |
| Bots have feelings too     | Beat 10 Hard bots                     | Rare       | nothing |                   |        40 |
|                            | Beat 50 Hard bots                     | Epic       | nothing |                   |        80 |

### Champions (23 cards, 47 medals, 3,850 coins)

| Card                   | Goal                                                     | Difficulty | Today                  | New title             |    New coins |
| ---------------------- | -------------------------------------------------------- | ---------- | ---------------------- | --------------------- | -----------: |
| Plays well with others | Win with 3 different fighters                            | Common     | nothing                |                       |           50 |
|                        | Win with 8 different fighters                            | Epic       | title Elemental Master |                       |          300 |
|                        | Win with 18 different fighters                           | Legendary  | nothing                |                       |          600 |
| Getting to know you    | Reach Bronze mastery with 3 champions                    | Common     | nothing                |                       |           50 |
|                        | Reach Bronze mastery with 9 champions                    | Rare       | nothing                |                       |          150 |
|                        | Reach Bronze mastery with 18 champions                   | Epic       | nothing                |                       |          300 |
| Crystal clear          | Reach Crystal mastery with 1 champion                    | Epic       | 250 coins              |                       | paid already |
|                        | Reach Crystal mastery with 3 champions                   | Legendary  | nothing                |                       |          600 |
| Twice Mythic           | Own both Mythical skins of one fighter                   | Legendary  | title Twice Mythic     |                       |          600 |
| Walking Outlet         | Voltkit: Static Glide, then Static Lance, 5 times        | Common     | nothing                |                       |           20 |
|                        | Voltkit: Static Glide, then Static Lance, 25 times       | Rare       | nothing                | Walking Outlet        |           40 |
| Extra Crispy           | Cindrake: Crest Flare, then Magma Leap, 5 times          | Common     | nothing                |                       |           20 |
|                        | Cindrake: Crest Flare, then Magma Leap, 25 times         | Rare       | nothing                | Extra Crispy          |           40 |
| Splash Zone            | Tidefin: River Dash, then Riptide Wave, 5 times          | Common     | nothing                |                       |           20 |
|                        | Tidefin: River Dash, then Riptide Wave, 25 times         | Rare       | nothing                | Splash Zone           |           40 |
| Glass Act              | Auralynx: Facet Guard, then Shatter Paw, 5 times         | Common     | nothing                |                       |           20 |
|                        | Auralynx: Facet Guard, then Shatter Paw, 25 times        | Rare       | nothing                | Glass Act             |           40 |
| Mood Lighting          | Lumoth: Kindle, then Radiant Flare, 5 times              | Common     | nothing                |                       |           20 |
|                        | Lumoth: Kindle, then Radiant Flare, 25 times             | Rare       | nothing                | Mood Lighting         |           40 |
| Quiet, Please          | Mystowl: Hush, then Mind Maze, 5 times                   | Common     | nothing                |                       |           20 |
|                        | Mystowl: Hush, then Mind Maze, 25 times                  | Rare       | nothing                | Quiet, Please         |           40 |
| Shell Shocker          | Terradon: Aftershock, then Shell Ricochet, 5 times       | Common     | nothing                |                       |           20 |
|                        | Terradon: Aftershock, then Shell Ricochet, 25 times      | Rare       | nothing                | Shell Shocker         |           40 |
| Spooky on Purpose      | Duskveil: Ghostfire, then Shade Crawl, 5 times           | Common     | nothing                |                       |           20 |
|                        | Duskveil: Ghostfire, then Shade Crawl, 25 times          | Rare       | nothing                | Spooky on Purpose     |           40 |
| Clingy by Nature       | Coilemur: Magnet Lash, then Static Clamp, 5 times        | Common     | nothing                |                       |           20 |
|                        | Coilemur: Magnet Lash, then Static Clamp, 25 times       | Rare       | nothing                | Clingy by Nature      |           40 |
| Chestnut Chef          | Pyranda: Hot Coals, then Chestnut Mortar, 5 times        | Common     | nothing                |                       |           20 |
|                        | Pyranda: Hot Coals, then Chestnut Mortar, 25 times       | Rare       | nothing                | Chestnut Chef         |           40 |
| Ice to Meet You        | Glacelle: Black Ice, then Frost Bloom, 5 times           | Common     | nothing                |                       |           20 |
|                        | Glacelle: Black Ice, then Frost Bloom, 25 times          | Rare       | nothing                | Ice to Meet You       |           40 |
| Straight to the Point  | Halcyra: Pinning Quill, then Focus Shot, 5 times         | Common     | nothing                |                       |           20 |
|                        | Halcyra: Pinning Quill, then Focus Shot, 25 times        | Rare       | nothing                | Straight to the Point |           40 |
| Freshly Squeezed       | Sunbara: Yuzu Toss, then Daybreak, 5 times               | Common     | nothing                |                       |           20 |
|                        | Sunbara: Yuzu Toss, then Daybreak, 25 times              | Rare       | nothing                | Freshly Squeezed      |           40 |
| Mochi Menace           | Astrabun: Moon Hop, then Mochi Pound, 10 times           | Common     | nothing                |                       |           20 |
|                        | Astrabun: Moon Hop, then Mochi Pound, 50 times           | Rare       | nothing                | Mochi Menace          |           40 |
| Right Back at You      | Wombolder: Bush Boomerang, then Burrow Rush, 5 times     | Common     | nothing                |                       |           20 |
|                        | Wombolder: Bush Boomerang, then Burrow Rush, 25 times    | Rare       | nothing                | Right Back at You     |           40 |
| Sign Here              | Shadopus: Ink Jet, then Ink Strike, 5 times              | Common     | nothing                |                       |           20 |
|                        | Shadopus: Ink Jet, then Ink Strike, 25 times             | Rare       | nothing                | Sign Here             |           40 |
| Tongue-Tied            | Pangrove: Tongue Grapple, then Scale Shrapnel, 50 times  | Common     | nothing                |                       |           20 |
|                        | Pangrove: Tongue Grapple, then Scale Shrapnel, 250 times | Rare       | nothing                | Tongue-Tied           |           40 |
| Fashionably Late       | Mossloth: Sloth Time, then Seedling, 15 times            | Common     | nothing                |                       |           20 |
|                        | Mossloth: Sloth Time, then Seedling, 75 times            | Rare       | nothing                | Fashionably Late      |           40 |
| Casting call           | Beat bosses with 3 different champions                   | Rare       | nothing                |                       |           40 |
|                        | Beat bosses with 9 different champions                   | Epic       | nothing                |                       |           80 |

### Raids (17 cards, 29 medals, 8,750 coins)

| Card                   | Goal                                        | Difficulty | Today                                                            | New title  | New coins |
| ---------------------- | ------------------------------------------- | ---------- | ---------------------------------------------------------------- | ---------- | --------: |
| Boss tour              | Beat 1 boss                                 | Rare       | 7 titles, each for its own deed + 7 items, each for its own deed |            |       150 |
|                        | Beat 4 different bosses                     | Rare       | nothing                                                          |            |       150 |
|                        | Beat 7 different bosses                     | Epic       | nothing                                                          |            |       300 |
| Regular visitor        | Beat 1 boss 3 times each                    | Epic       | 7 titles, each for its own deed + 7 items, each for its own deed |            |       300 |
|                        | Beat 7 bosses 3 times each                  | Legendary  | nothing                                                          |            |       600 |
| They know my name      | Beat 1 boss 10 times each                   | Legendary  | 14 titles, each for its own deed                                 |            |       600 |
|                        | Beat 7 bosses 10 times each                 | Legendary  | nothing                                                          |            |       600 |
| Boss Hunter            | Win 10 raids                                | Rare       | nothing                                                          |            |       150 |
|                        | Win 50 raids                                | Epic       | nothing                                                          |            |       300 |
|                        | Win 100 raids                               | Legendary  | title Boss Hunter                                                |            |       600 |
| Right paws for the job | Finish 1 boss's special jobs                | Epic       | 8 titles, each for its own deed                                  |            |       300 |
|                        | Finish 7 bosses' special jobs               | Legendary  | nothing                                                          |            |       600 |
| Showing off            | Pull off 1 boss's feats                     | Epic       | 7 items, each for its own deed                                   |            |       300 |
|                        | Pull off 7 bosses' feats                    | Legendary  | nothing                                                          |            |       600 |
| Nobody naps            | Beat 1 boss with nobody going down          | Epic       | 7 items, each for its own deed                                   |            |       300 |
|                        | Beat 7 bosses with nobody going down        | Legendary  | nothing                                                          |            |       600 |
| In a hurry             | Beat 1 boss solo, against the clock         | Epic       | 7 titles, each for its own deed                                  |            |       300 |
|                        | Beat 7 bosses solo, against the clock       | Legendary  | nothing                                                          |            |       600 |
| Just me, thanks        | Beat 1 boss solo without going down         | Legendary  | 7 titles, each for its own deed                                  |            |       600 |
|                        | Beat 7 bosses solo without going down       | Legendary  | nothing                                                          |            |       600 |
| Mind the pillar        | Bait Cragmuff into 10 pillars               | Common     | nothing                                                          |            |        20 |
| Beached                | Strand Crabalot on 10 islands               | Common     | nothing                                                          |            |        20 |
| Leave a light on       | Light 10 lanterns against Inkpurr           | Common     | nothing                                                          |            |        20 |
| Sleepwalker            | Step on 10 dream runes with Snoozaku        | Common     | nothing                                                          |            |        20 |
| Pass the sunshine      | Relay 10 sunbeams at Prismell               | Common     | nothing                                                          |            |        20 |
| Campfire crew          | Light 10 braziers against Lumiwick          | Common     | nothing                                                          |            |        20 |
| Opposites attract      | Cancel 10 charge marks with the Storm Twins | Common     | nothing                                                          |            |        20 |
| Need a paw?            | Help friends up 1 time in raids             | Common     | nothing                                                          |            |        20 |
|                        | Help friends up 10 times in raids           | Rare       | nothing                                                          | Up You Get |        40 |

### The Spire (7 cards, 18 medals, 890 coins)

| Card                | Goal                                    | Difficulty | Today                                       | New title            |    New coins |
| ------------------- | --------------------------------------- | ---------- | ------------------------------------------- | -------------------- | -----------: |
| Mind the stairs     | Clear floor 5                           | Rare       | 60 coins + title Echo Breaker               |                      | paid already |
|                     | Clear floor 10                          | Rare       | 120 coins + title Earthshaker of the Spire  |                      | paid already |
|                     | Clear floor 20                          | Epic       | 200 coins + title Tidecaller of the Spire   |                      | paid already |
|                     | Clear floor 30                          | Epic       | 250 coins + title Lanternbane of the Spire  |                      | paid already |
|                     | Clear floor 40                          | Legendary  | 300 coins + title Dreambreaker of the Spire |                      | paid already |
|                     | Clear floor 50                          | Legendary  | 350 coins + title Sunbreaker of the Spire   |                      | paid already |
|                     | Clear floor 60                          | Legendary  | 400 coins + title Flamebreaker of the Spire |                      | paid already |
|                     | Clear floor 70                          | Mythical   | 500 coins + title Stormbreaker of the Spire |                      | paid already |
| Rules? Bent.        | Finish 1 weekly challenge               | Rare       | nothing                                     |                      |          150 |
|                     | Finish 4 weekly challenges              | Epic       | title Rule Bender                           |                      |          300 |
| One of each, please | Pick 5 different blessings              | Common     | nothing                                     |                      |           20 |
|                     | Pick 15 different blessings             | Rare       | nothing                                     | Blessed and Stressed |           40 |
| Goes well together  | Find all 3 blessing pairs               | Epic       | nothing                                     |                      |           80 |
| Hold the rope       | Reach floor 5 with a friend             | Common     | nothing                                     |                      |           20 |
|                     | Reach floor 30 with a friend            | Epic       | nothing                                     |                      |           80 |
| Extra spicy, thanks | Finish 1 weekly challenge on Hard       | Epic       | nothing                                     |                      |           80 |
|                     | Finish 4 weekly challenges on Hard      | Epic       | nothing                                     | Glutton for Floors   |           80 |
| Taking turns        | Clear floors with 5 different champions | Rare       | nothing                                     |                      |           40 |

### Story (9 cards, 18 medals, 2,390 coins)

| Card                 | Goal                                        | Difficulty | Today                                                      | New title          |    New coins |
| -------------------- | ------------------------------------------- | ---------- | ---------------------------------------------------------- | ------------------ | -----------: |
| Keepers' friend      | Calm 1 Keeper                               | Rare       | 150 coins + 7 titles, each for its own deed                |                    | paid already |
|                      | Calm 3 Keepers                              | Rare       | nothing                                                    |                    |          150 |
|                      | Calm 7 Keepers                              | Epic       | nothing                                                    |                    |          300 |
| Gold all over        | Earn 1 gold chapter stamps                  | Epic       | 200 coins                                                  |                    | paid already |
|                      | Earn 3 gold chapter stamps                  | Epic       | nothing                                                    |                    |          300 |
|                      | Earn 7 gold chapter stamps                  | Legendary  | nothing                                                    |                    |          600 |
| The Eighth Note      | Finish the story                            | Legendary  | title Eighth Note + item eighth-note-aura, octave-entrance |                    |          600 |
| Page turner          | Clear 5 story stages                        | Common     | nothing                                                    |                    |           20 |
|                      | Clear 30 story stages                       | Rare       | nothing                                                    |                    |           40 |
| Written in the stars | Earn 30 story stars                         | Common     | nothing                                                    |                    |           20 |
|                      | Earn 90 story stars                         | Rare       | nothing                                                    |                    |           40 |
| What's over there?   | Clear 1 side stage                          | Common     | nothing                                                    |                    |           20 |
|                      | Clear 10 side stages                        | Rare       | nothing                                                    | Scenic Route       |           40 |
| They want more       | Win 3 Encores                               | Rare       | nothing                                                    |                    |           40 |
|                      | Win 20 Encores                              | Epic       | nothing                                                    | One More Time      |           80 |
| Heart to heart       | Fill 1 champion' friendship hearts          | Common     | nothing                                                    |                    |           20 |
|                      | Fill 18 champions' friendship hearts        | Epic       | nothing                                                    | Everybody's Bestie |           80 |
| Guest star           | Clear story stages as 6 different champions | Rare       | nothing                                                    |                    |           40 |

### Plaza (17 cards, 28 medals, 4,340 coins)

| Card                  | Goal                                    | Difficulty | Today                    | New title           | New coins |
| --------------------- | --------------------------------------- | ---------- | ------------------------ | ------------------- | --------: |
| Fish album            | Catch 1 kind of fish                    | Common     | title First Nibble       |                     |        50 |
|                       | Catch 10 kinds of fish                  | Common     | title Pond Pal           |                     |        50 |
|                       | Catch 25 kinds of fish                  | Rare       | title Fish Whisperer     |                     |       150 |
|                       | Catch 52 kinds of fish                  | Legendary  | title Legend of the Pond |                     |       600 |
| Plaza regular         | Finish a Plaza goal on 1 day            | Common     | nothing                  |                     |        50 |
|                       | Finish a Plaza goal on 7 days           | Rare       | nothing                  |                     |       150 |
|                       | Finish a Plaza goal on 30 days          | Epic       | nothing                  |                     |       300 |
| Steady Paws           | Land a perfect catch                    | Rare       | title Steady Paws        |                     |       150 |
| Big Fish Energy       | Catch a Legendary fish                  | Rare       | title Big Fish Energy    |                     |       150 |
| Gone Fishing          | Catch 100 fish                          | Rare       | title Hooked             |                     |       150 |
|                       | Catch 500 fish                          | Epic       | title Gone Fishing       |                     |       300 |
|                       | Catch 1,000 fish                        | Legendary  | title Old Salt           |                     |       600 |
| Night Shift           | Catch every night fish                  | Epic       | title Night Shift        |                     |       300 |
| Rare Breed            | Catch every rare fish                   | Epic       | title Rare Breed         |                     |       300 |
| Master Angler         | Fill the first pond's book: 22 kinds    | Legendary  | title Master Angler      |                     |       600 |
| Camera loves you      | Take a Plaza photo on 1 day             | Common     | nothing                  | Say Cheese          |        20 |
|                       | Take a Plaza photo on 20 days           | Rare       | nothing                  |                     |        40 |
| Top corner            | Score at Orb Ball on 1 day              | Common     | nothing                  |                     |        20 |
|                       | Score at Orb Ball on 15 days            | Rare       | nothing                  | Goal Machine        |        40 |
| Three laps, no brakes | Run three fast laps on 3 days           | Common     | nothing                  | Zoomies             |        20 |
| Ooh, shiny            | Pick up 50 orbs in the Plaza            | Common     | nothing                  | Shiny Thing Spotter |        20 |
|                       | Pick up 1,000 orbs in the Plaza         | Rare       | nothing                  |                     |        40 |
| Heads up, presents    | Throw 5 gift boxes                      | Common     | nothing                  |                     |        20 |
|                       | Throw 60 gift boxes                     | Rare       | nothing                  | Box Buddy           |        40 |
| You shouldn't have    | Others catch 10 orbs from your boxes    | Rare       | nothing                  |                     |        40 |
| Errand runner         | Finish 30 Plaza goals                   | Common     | nothing                  |                     |        20 |
| Sunny side up         | Catch every fish that only bites by day | Rare       | nothing                  | Early Bird          |        40 |
| Smooth as butter      | Land 25 perfect catches                 | Epic       | nothing                  |                     |        80 |

### Friends (9 cards, 17 medals, 3,350 coins)

| Card                 | Goal                                | Difficulty | Today                        | New title         |    New coins |
| -------------------- | ----------------------------------- | ---------- | ---------------------------- | ----------------- | -----------: |
| Better Together      | Win with a friend on 1 day          | Rare       | title Better Together        |                   |          150 |
|                      | Win with a friend on 7 days         | Epic       | item besties-frame           |                   |          300 |
|                      | Win with a friend on 15 days        | Epic       | item high-five-finale        |                   |          300 |
|                      | Win with a friend on 30 days        | Legendary  | title Inseparable            |                   |          600 |
| Good Sport           | Receive 10 honors                   | Common     | 50 coins                     |                   | paid already |
|                      | Receive 50 honors                   | Rare       | 150 coins + title Good Sport |                   | paid already |
| Dynamic Duo          | Win 10 team matches against people  | Rare       | title Dynamic Duo            |                   |          150 |
|                      | Win 50 team matches against people  | Epic       | nothing                      |                   |          300 |
| Squad Goals          | Win with 2 friends at once          | Epic       | title Squad Goals            |                   |          300 |
| Partners in Climb    | Clear Spire floor 10 with a friend  | Epic       | title Partners in Climb      |                   |          300 |
| Dream Team           | Beat 3 bosses with a friend         | Rare       | nothing                      |                   |          150 |
|                      | Beat 7 bosses with a friend         | Legendary  | title Dream Team             |                   |          600 |
| Manners cost nothing | Honor other players 5 times         | Common     | nothing                      | Thank-You Machine |           20 |
|                      | Honor other players 50 times        | Rare       | nothing                      |                   |           40 |
| Group chat material  | Have 5 friends                      | Rare       | nothing                      |                   |           40 |
| Salt and Pepper      | Win 5 times with the same teammate  | Common     | nothing                      |                   |           20 |
|                      | Win 25 times with the same teammate | Epic       | nothing                      | Salt and Pepper   |           80 |

### Milestones

| Medals | Tier      | Title                 | Coins | To wear (new)                                                             |
| -----: | --------- | --------------------- | ----: | ------------------------------------------------------------------------- |
|     10 | Common    | Shelf Starter         |   200 | none                                                                      |
|     30 | Rare      | Medal Magnet          |   300 | Trophy Shelf frame                                                        |
|     55 | Rare      | Running Out of Shelf  |     0 | Medal Moods stickers                                                      |
|     85 | Epic      | Overachiever          |   500 | Winners' Podium entrance                                                  |
|    115 | Epic      | Certified Show-Off    |     0 | Parade Day pet look                                                       |
|    150 | Legendary | Main Character        | 1,000 | Champion's Belt aura                                                      |
|    180 | Legendary | Museum Piece          |     0 | Museum Piece frame                                                        |
|    205 | Mythical  | Nothing Left to Prove | 2,000 | Hall of Fame victory; also needs the Spire's summit and all 7 bosses solo |

### A section finished

| Section     | Tier      | Title              | To wear (new)            |
| ----------- | --------- | ------------------ | ------------------------ |
| First steps | Epic      | Ready for Anything | Packed Bag frame         |
| Battle      | Legendary | Undisputed         | Undisputed frame         |
| Courts      | Epic      | Home Everywhere    | Eight Courts frame       |
| Champions   | Legendary | The Whole Crew     | Whole Crew frame         |
| Raids       | Legendary | The Bosses' Boss   | Seven Bosses frame       |
| The Spire   | Legendary | Above the Clouds   | Above the Clouds frame   |
| Story       | Legendary | Knows It by Heart  | Storybook frame          |
| Plaza       | Legendary | Mayor of the Plaza | Plaza Mayor frame        |
| Friends     | Legendary | Heart of the Party | Heart of the Party frame |

### Each new title, its tier and what it asks

| Title                 | Tier      | Given for                                                                                                 |
| --------------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| Part of the Furniture | Rare      | Play on 50 days                                                                                           |
| Title Deed            | Common    | Hold 5 titles                                                                                             |
| Four Seasons          | Epic      | Finish four ranked seasons                                                                                |
| Walk It Off           | Rare      | Win back 5,000 health in fights                                                                           |
| By a Whisker          | Epic      | Win 10 matches with under 10% health left                                                                 |
| Saving It for Later   | Rare      | Win 3 matches without your ultimate                                                                       |
| Can't Sit Still       | Common    | Dash 300 times in fights                                                                                  |
| Court Hopper          | Rare      | Win on all 8 courts                                                                                       |
| Last One Standing     | Rare      | Win 10 free-for-alls                                                                                      |
| Random Is My Main     | Rare      | Win 5 Roulette matches                                                                                    |
| Golden Hour Glow      | Rare      | Win 10 matches in Golden Hour                                                                             |
| Walking Outlet        | Rare      | Land Voltkit's Charged combo 25 times                                                                     |
| Extra Crispy          | Rare      | Land Cindrake's Scorched combo 25 times                                                                   |
| Splash Zone           | Rare      | Land Tidefin's Soaked combo 25 times                                                                      |
| Glass Act             | Rare      | Land Auralynx's Primed combo 25 times                                                                     |
| Mood Lighting         | Rare      | Land Lumoth's Kindled combo 25 times                                                                      |
| Quiet, Please         | Rare      | Land Mystowl's Dazed combo 25 times                                                                       |
| Shell Shocker         | Rare      | Land Terradon's Shaken combo 25 times                                                                     |
| Spooky on Purpose     | Rare      | Land Duskveil's Lit combo 25 times                                                                        |
| Clingy by Nature      | Rare      | Land Coilemur's Magnetised combo 25 times                                                                 |
| Chestnut Chef         | Rare      | Land Pyranda's Toasted combo 25 times                                                                     |
| Ice to Meet You       | Rare      | Land Glacelle's Chilled combo 25 times                                                                    |
| Straight to the Point | Rare      | Land Halcyra's Pinned combo 25 times                                                                      |
| Freshly Squeezed      | Rare      | Land Sunbara's Zested combo 25 times                                                                      |
| Mochi Menace          | Rare      | Land Astrabun's Moonlit combo 50 times                                                                    |
| Right Back at You     | Rare      | Land Wombolder's Pelted combo 25 times                                                                    |
| Sign Here             | Rare      | Land Shadopus's Inked combo 25 times                                                                      |
| Tongue-Tied           | Rare      | Land Pangrove's Latched combo 250 times                                                                   |
| Fashionably Late      | Rare      | Land Mossloth's Timelocked combo 75 times                                                                 |
| Up You Get            | Rare      | Help friends up 10 times in raids                                                                         |
| Blessed and Stressed  | Rare      | Pick all 15 Spire blessings                                                                               |
| Glutton for Floors    | Epic      | Finish 4 weekly Spire challenges on Hard                                                                  |
| Scenic Route          | Rare      | Clear every side stage of the story                                                                       |
| One More Time         | Epic      | Win 20 Encores                                                                                            |
| Everybody's Bestie    | Epic      | Fill every champion's friendship hearts                                                                   |
| Say Cheese            | Common    | Take a photo at the Plaza's photo spot                                                                    |
| Goal Machine          | Rare      | Score at Orb Ball on 15 days                                                                              |
| Zoomies               | Common    | Run three fast laps in a row on 3 days                                                                    |
| Shiny Thing Spotter   | Common    | Pick up 50 Plaza orbs                                                                                     |
| Box Buddy             | Rare      | Throw 60 gift boxes                                                                                       |
| Early Bird            | Rare      | Catch every daytime fish                                                                                  |
| Thank-You Machine     | Common    | Honor other players 5 times                                                                               |
| Salt                  | Epic      | Win 25 times with the same teammate                                                                       |
| Pepper                | Epic      | Win 25 times with the same teammate                                                                       |
| Ready for Anything    | Epic      | Finish the First steps section                                                                            |
| Undisputed            | Legendary | Finish the Battle section                                                                                 |
| Home Everywhere       | Epic      | Finish the Courts section                                                                                 |
| The Whole Crew        | Legendary | Finish the Champions section                                                                              |
| The Bosses' Boss      | Legendary | Finish the Raids section                                                                                  |
| Above the Clouds      | Legendary | Finish the Spire section                                                                                  |
| Knows It by Heart     | Legendary | Finish the Story section                                                                                  |
| Mayor of the Plaza    | Legendary | Finish the Plaza section                                                                                  |
| Heart of the Party    | Legendary | Finish the Friends section                                                                                |
| Shelf Starter         | Common    | Earn 10 achievement medals                                                                                |
| Medal Magnet          | Rare      | Earn 30 achievement medals                                                                                |
| Running Out of Shelf  | Rare      | Earn 55 achievement medals                                                                                |
| Overachiever          | Epic      | Earn 85 achievement medals                                                                                |
| Certified Show-Off    | Epic      | Earn 115 achievement medals                                                                               |
| Main Character        | Legendary | Earn 150 achievement medals                                                                               |
| Museum Piece          | Legendary | Earn 180 achievement medals                                                                               |
| Nothing Left to Prove | Mythical  | Earn 205 achievement medals, clear the Spire's floor 70 and beat all seven bosses solo without going down |

### The new titles in six languages

| English               | Tier      | Tiếng Việt                | Español                  | 简体中文         | 日本語             | 한국어             |
| --------------------- | --------- | ------------------------- | ------------------------ | ---------------- | ------------------ | ------------------ |
| Part of the Furniture | Rare      | Dân Cố Cựu                | Parte del mobiliario     | 镇店之宝         | ここの主           | 붙박이 가구        |
| Title Deed            | Common    | Giàu Danh Hiệu            | Con muchos títulos       | 头衔收藏家       | 肩書きコレクター   | 칭호 부자          |
| Four Seasons          | Epic      | Bốn Mùa                   | Cuatro estaciones        | 四季常客         | 四季の常連         | 사계절 단골        |
| Walk It Off           | Rare      | Phủi Bụi Là Xong          | No fue nada              | 拍拍灰就好       | かすり傷です       | 털고 일어나기      |
| By a Whisker          | Epic      | Suýt Nữa Thì              | Por un bigote            | 险胜一根毛       | ひげ一本の差       | 수염 한 올 차이    |
| Saving It for Later   | Rare      | Để Dành Đó                | Lo guardo para luego     | 留着下次用       | とっておき中       | 아껴 두는 중       |
| Can't Sit Still       | Common    | Ngồi Không Yên            | Inquieto total           | 坐不住           | じっとできない     | 가만히 못 있음     |
| Court Hopper          | Rare      | Sân Nào Cũng Tới          | Trotacanchas             | 满场跑           | コート巡り         | 코트 유랑자        |
| Last One Standing     | Rare      | Người Trụ Cuối            | El último en pie         | 最后的赢家       | 最後のひとり       | 최후의 1인         |
| Random Is My Main     | Rare      | Chuyên Gia Hên Xui        | Mi main es el azar       | 主玩随机         | おまかせ一筋       | 랜덤이 주캐        |
| Golden Hour Glow      | Rare      | Rạng Rỡ Giờ Vàng          | Brillo de la hora dorada | 黄金时段之光     | ゴールデンな輝き   | 황금 시간의 빛     |
| Walking Outlet        | Rare      | Ổ Điện Biết Đi            | Enchufe andante          | 行走的插座       | 歩くコンセント     | 걸어 다니는 콘센트 |
| Extra Crispy          | Rare      | Giòn Rụm                  | Extracrujiente           | 外焦里嫩         | カリカリ仕上げ     | 겉바속촉           |
| Splash Zone           | Rare      | Coi Chừng Ướt             | Zona de salpicaduras     | 小心溅水         | 水しぶき注意       | 물벼락 주의        |
| Glass Act             | Rare      | Sang Như Pha Lê           | Fino cristal             | 水晶般优雅       | クリスタルの品格   | 유리처럼 우아하게  |
| Mood Lighting         | Rare      | Đèn Tạo Không Khí         | Luz ambiental            | 氛围灯           | ムード照明         | 무드등             |
| Quiet, Please         | Rare      | Trật Tự Nào               | Silencio, por favor      | 请保持安静       | お静かに           | 조용히 해 주세요   |
| Shell Shocker         | Rare      | Mai Cứng Hơn Đầu          | Caparazonazo             | 龟壳冲击         | 甲羅ショック       | 등딱지 쇼크        |
| Spooky on Purpose     | Rare      | Cố Tình Hù Đó             | Susto a propósito        | 故意吓你的       | わざと怖い         | 일부러 무섭게      |
| Clingy by Nature      | Rare      | Dính Như Nam Châm         | De naturaleza pegajosa   | 天生黏人         | くっつき体質       | 타고난 껌딱지      |
| Chestnut Chef         | Rare      | Bếp Trưởng Hạt Dẻ         | Chef de castañas         | 糖炒栗子大厨     | 焼き栗シェフ       | 군밤 셰프          |
| Ice to Meet You       | Rare      | Lạnh Mà Quen              | Un placer helado         | 冰会幸会         | 氷めまして         | 얼음 반가워        |
| Straight to the Point | Rare      | Thẳng Vào Vấn Đề          | Directo al grano         | 一针见血         | 単刀直入           | 단도직입           |
| Freshly Squeezed      | Rare      | Vắt Tươi Tại Chỗ          | Recién exprimido         | 现榨鲜柚         | しぼりたて         | 갓 짠 유자         |
| Mochi Menace          | Rare      | Trùm Giã Bánh             | El terror del mochi      | 年糕小霸王       | もちつき番長       | 떡메 대장          |
| Right Back at You     | Rare      | Quay Lại Liền             | De vuelta para ti        | 原路奉还         | そっくりお返し     | 그대로 반사        |
| Sign Here             | Rare      | Ký Tên Vô Đây             | Firme aquí               | 请在此签名       | ここにサイン       | 여기 서명하세요    |
| Tongue-Tied           | Rare      | Líu Cả Lưỡi               | Lengua enredada          | 舌头打结         | 舌がからまる       | 혀가 꼬였네        |
| Fashionably Late      | Rare      | Trễ Cho Sang              | Tarde pero con estilo    | 优雅迟到         | おしゃれな遅刻     | 멋진 지각생        |
| Up You Get            | Rare      | Đứng Dậy Nào              | Venga, arriba            | 快起来吧         | ほら、立って       | 자, 일어나         |
| Blessed and Stressed  | Rare      | Phước Nhiều Lo Cũng Nhiều | Con suerte y con estrés  | 有福也有压力     | 祝福と緊張         | 축복과 긴장 사이   |
| Glutton for Floors    | Epic      | Ghiền Leo Tầng            | Glotón de pisos          | 登塔成瘾         | 階段おかわり       | 층 하나 더요       |
| Scenic Route          | Rare      | Đi Đường Vòng             | Por la ruta bonita       | 绕路看风景       | 寄り道日和         | 경치 좋은 길로     |
| One More Time         | Epic      | Thêm Lần Nữa              | Otra, otra               | 再来一次         | もう一回           | 한 번 더           |
| Everybody's Bestie    | Epic      | Bạn Thân Cả Làng          | Bestie de todos          | 大家的好朋友     | みんなの親友       | 모두의 절친        |
| Say Cheese            | Common    | Cười Lên Nào              | Di patata                | 说茄子           | はい、チーズ       | 자, 김치           |
| Goal Machine          | Rare      | Máy Ghi Bàn               | Máquina de goles         | 进球机器         | ゴール製造機       | 골 넣는 기계       |
| Zoomies               | Common    | Chạy Cuống Cuồng          | Modo cohete              | 撒欢狂奔         | 大はしゃぎダッシュ | 우다다             |
| Shiny Thing Spotter   | Common    | Thấy Lấp Lánh Là Nhặt     | Cazabrillos              | 发现亮晶晶       | キラキラ発見係     | 반짝이 탐지기      |
| Box Buddy             | Rare      | Bạn Của Hộp Quà           | Colega de las cajas      | 礼盒好伙伴       | プレゼント係       | 선물 상자 친구     |
| Early Bird            | Rare      | Dậy Sớm Câu Cá            | Pájaro madrugador        | 早起的鸟儿       | 早起きは三匹の得   | 아침형 낚시꾼      |
| Thank-You Machine     | Common    | Máy Nói Cảm Ơn            | Máquina de dar gracias   | 谢谢复读机       | ありがとう製造機   | 고마워 자판기      |
| Salt                  | Epic      | Muối                      | Sal                      | 盐               | 塩                 | 소금               |
| Pepper                | Epic      | Tiêu                      | Pimienta                 | 胡椒             | こしょう           | 후추               |
| Ready for Anything    | Epic      | Sẵn Sàng Hết              | A por todo               | 整装待发         | 準備ばっちり       | 준비 완료          |
| Undisputed            | Legendary | Khỏi Bàn Cãi              | Indiscutible             | 毫无争议         | 文句なし           | 이견 없음          |
| Home Everywhere       | Epic      | Đâu Cũng Là Nhà           | En casa en todas partes  | 处处是主场       | どこでもホーム     | 어디든 홈구장      |
| The Whole Crew        | Legendary | Đủ Mặt Anh Em             | La pandilla entera       | 全员到齐         | 全員集合           | 전원 집합          |
| The Bosses' Boss      | Legendary | Trùm Của Các Trùm         | El jefe de los jefes     | 首领中的首领     | ボスのボス         | 보스들의 보스      |
| Above the Clouds      | Legendary | Trên Cả Tầng Mây          | Por encima de las nubes  | 云端之上         | 雲の上             | 구름 위에서        |
| Knows It by Heart     | Legendary | Thuộc Nằm Lòng            | Me lo sé de memoria      | 倒背如流         | 暗唱できます       | 줄줄 외움          |
| Mayor of the Plaza    | Legendary | Thị Trưởng Plaza          | Alcaldía de la Plaza     | 广场市长         | プラザの市長       | 플라자 시장        |
| Heart of the Party    | Legendary | Linh Hồn Bữa Tiệc         | El alma de la fiesta     | 派对核心         | パーティーの主役   | 파티의 중심        |
| Shelf Starter         | Common    | Mới Mở Hàng               | Estrenando vitrina       | 开张大吉         | メダル棚デビュー   | 진열장 개시        |
| Medal Magnet          | Rare      | Nam Châm Huy Chương       | Imán de medallas         | 奖牌磁铁         | メダル磁石         | 메달 자석          |
| Running Out of Shelf  | Rare      | Hết Chỗ Trưng             | Ya no cabe nada          | 架子不够用了     | もう棚がない       | 진열장이 모자라    |
| Overachiever          | Epic      | Con Nhà Người Ta          | Matrícula de honor       | 别人家的孩子     | やりこみの鬼       | 모범생 그 자체     |
| Certified Show-Off    | Epic      | Khoe Có Giấy Phép         | Presumir con licencia    | 持证炫耀         | 公認の見せびらかし | 공인 자랑꾼        |
| Main Character        | Legendary | Nhân Vật Chính            | Prota total              | 主角光环         | 主人公補正         | 주인공 버프        |
| Museum Piece          | Legendary | Hiện Vật Bảo Tàng         | Pieza de museo           | 馆藏级           | 博物館入り         | 박물관급           |
| Nothing Left to Prove | Mythical  | Hết Gì Để Chứng Minh      | Nada que demostrar       | 没什么好证明的了 | もう証明いらず     | 더 증명할 게 없음  |

<!-- /table -->

A title's tier is its step's tier, never set by hand: Common for a first try,
Rare for a habit or a knack, Epic for weeks of it or real skill, Legendary for
a whole ladder, section or most of the catalogue. No single medal gives a
Mythical title.

The one new Mythical title is the last milestone's, because time alone can't
reach it: besides 205 medals it needs the Spire's summit (floor 70) and all
seven bosses beaten solo without going down, the two hardest things in the
game. Secrets and limited medals don't count against it.

### Left out on purpose

| Title                | Why                                                         |
| -------------------- | ----------------------------------------------------------- |
| Founder              | bought                                                      |
| Gilded Cragbreaker   | pure luck, one raid in twenty                               |
| Sprout               | the rank everybody starts at                                |
| Ray of Sunshine      | a kindness rank (the rankings): honors have their own cards |
| Everybody's Favorite | a kindness rank (the rankings): honors have their own cards |

Everyone keeps these, and every old title nobody can earn any more. The seven
titles for levels and each champion's own "Master" title count no medal of
their own: they come with playing, and stay in Journey's levels and on the
champion's page, as today.

## The numbers

|                                    |                Coins |
| ---------------------------------- | -------------------: |
| The whole catalogue, once          |               32,970 |
| A Legendary skin on 2.0's prices   |                6,000 |
| So the whole catalogue is          |  5.5 Legendary skins |
| A win against people / a day's cap | 20 / 15 paid matches |

- New coins by difficulty: the first 100 medals pay Common 50, Rare 150, Epic
  300, Legendary 600; the newer ones Common 20, Rare 40, Epic 80. A Mythical
  medal pays none: both already have their own reward.

### What today's players would collect on the first day

Measured on the real database on 1 Jan (PT), read only, totals only, **with the
first 100 medals only**. The 125 newer ones add little each but are not in
these figures. 34 accounts had something to claim.

|                         | Medals |  Coins |
| ----------------------- | -----: | -----: |
| The median player       |      2 |    200 |
| The most any player has |     42 |  9,100 |
| Everybody together      |        | 38,950 |

One player would collect 6,000 coins or more, seven 2,000 or more. The estimate leans
high: it counts mastery from every match, and the story and weekly Spire
rows, which reach players with 2.0, were empty.

That first day is a welcome-back gift for what people really did.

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

Journey gets a fourth tab, ACHIEVEMENTS. The owner chose **A**. Two
layouts were drawn, same content:

- **A: sections on the left, a list on the right (chosen).** Nine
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

### Not on the results

The results show no title (owner, 2 Jan). The Lobby does, under the name:
"Titles in the Lobby", below.

## The things to wear

Sixteen, all new. **Eleven frames** are drawn
([the sheet](achievements-2-0/11-frames.webp)): still pictures, cheap to show.
Still to draw: a sticker pack (Medal Moods, four faces), a look for the pet
Quillpup (Parade Day), and the entrance, aura and victory below. Those three
cost the most: each is a scene that moves, tried on all 18 champions. A claim
made before its thing is drawn is owed, and given when the art ships.

### The four bigger ones, first sketches

These are being redone; nothing moves yet:
[the sheet](achievements-2-0/8-gifts.webp).

| Medals | Thing                     | What it is                                                                                                     | Nearest piece today, and the difference                                             |
| -----: | ------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
|     30 | Trophy Shelf, a frame     | a round wooden rim on a plank shelf, with a medal, a cup and a star standing on it                             | the Weekend Cup frame carries one gold cup; this is a shelf with three things on it |
|     85 | Winners' Podium, entrance | three stone blocks rise and lift you on the middle one; two poppers throw streamers                            | Rockslide Flex lifts you on rough slabs; these are cut steps, and an entrance       |
|    150 | Champion's Belt, aura     | a prize fighter's red leather belt standing round your feet, a great gold plate in front                       | no aura is a belt; Gear is a flat clock                                             |
|    205 | Hall of Fame, victory     | a gold statue of the champion you won with, on a plinth under a lamp, between marble columns hung with banners | Trophy is one cup; no scene today shows the winner's own likeness                   |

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

- **1: cast letters (chosen).** No plate; the letters themselves are the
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

| Place                | Today | Proposed                                               |
| -------------------- | ----- | ------------------------------------------------------ |
| Profile              | yes   | yes, with its ornaments                                |
| Lobby                | no    | under the name, its icon at both ends (owner, 2 Jan)   |
| Cards before a fight | no    | above the player's name                                |
| Nameplate in a fight | yes   | yes, at the same 11 px                                 |
| Results              | no    | no (owner, 2 Jan)                                      |
| Plaza                | yes   | yes, in full, painted once to a picture (owner, 2 Jan) |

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

## Titles in the Lobby

Sheet: [10-lobby-titles](achievements-2-0/10-lobby-titles.webp). A draft; the
owner took the large icons and the 1.4 px edge (2 Jan). The letters' fonts wait
for the owner's pick.

- The worn title stands under the name, alone and in a party, on two lines at
  most, between two large icons like a plaque's ends, the right one mirrored
  (`title-badges.ts`).
- The icon's body tells the tier by its shape: wooden button, steel nut, cut
  gem, gold medal in laurel, winged crystal star. Founder, and later limited
  titles, have a wax seal. A title with a design of its own has its own sign.
  Mythicals lose the crown over their words: a crown means who leads.
- The letters get finer with the tier (owner, 2 Jan). Common and Rare keep
  Archivo. Set 1: Coiny, Alfa Slab One, Fraunces. Set 2 (recommended): Bungee,
  Calistoga, Sansita Swashed. All are OFL and hold every Vietnamese and Spanish
  letter themselves (`title-fonts.css`); Chinese, Japanese and Korean keep the
  phone's font. The set that isn't taken goes.
- One hue a title, light to deep, over a dark shade of the same hue; no
  pattern over the letters.
- Before the name: the leader's crown, then the PvP rank badge (a plain shield
  holds its place until the ranking session's seven are in).
- Only the name shortens, with "…". Today it is cut without one and meets its
  neighbor.
- A row takes one size. The icons shrink first, then the letters, never under
  9 px; no word is cut. At 667x375 set 2 keeps its 10 px even for the four
  longest, in Vietnamese and Spanish. Set 1 needs 8.6 px in Vietnamese and
  doesn't fit in Spanish. Four stand a little further apart (`--place` 1.02,
  from 0.92).
- One ink edge for the name, the crown, the rank badge, the letters and the
  icons, with a soft shadow: 1.4 px in place of 2 px and more.
  On the lightest floor (the beach) cream against what touches it is 16.6:1;
  the lightest tenth is 16.6 at 1.4 px and 4.3 at 1 px, under AA's 4.5
  (`edge.py`).
- Alone, the title takes the chips' row, the element's sign goes on the
  fighter's name plate, and the rank badge on your card. "Placing 2/5" moves to
  the PLAY picker's ranked tile.
- Still to do: one icon glinting at a time, Low, and the cost of four.

| Titles                                     | Common | Rare | Epic | Legendary | Mythical | All |
| ------------------------------------------ | -----: | ---: | ---: | --------: | -------: | --: |
| Today                                      |      7 |   36 |   69 |        33 |        3 | 148 |
| With this catalogue and six ranking titles |     14 |   71 |   83 |        43 |        4 | 215 |
| Share to grow toward                       |    25% |  35% |  25% |       13% |       2% |     |
