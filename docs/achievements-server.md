# Achievements 2.0: the server side

What is earned, and for how much, is the catalogue
([achievements-2-0.md](achievements-2-0.md),
`packages/shared/src/achievements/catalogue.ts`). This page is how it is
counted, checked and paid, and what the app and the server say to each other.

## The rules

- **The server alone counts.** The app shows `done` and `claimed` as they
  come. It never sends a number, only the names of what it wants to claim.
- **Nothing is given until the player claims it.** A claim counts, checks, pays
  and records in one database transaction, once for each player and ref.
- **A count only goes up,** so a step once reached stays reached: friends are
  the most a player ever had, and a deleted rival or match takes nothing away.
- **Only three wins a day against the same person count** toward a medal (a
  Pacific day). The fourth neither adds to a count nor ends a streak. Today's
  ten titles keep their own rule, without the limit, so a player can hold
  "Seasoned Brawler" while the medal still reads 8 of 10.
- **What already pays coins pays none again.** A step shows that in `today`.

## Refs

A claim is made and stored under `<card>:<step>` (`refs.ts`):

| What           | Ref                 | From                      |
| -------------- | ------------------- | ------------------------- |
| A card's step  | `wins:10`           | `stepRef(card, step)`     |
| A milestone    | `medals:25`         | `milestoneRef(milestone)` |
| A section gift | `section:battle`    | `sectionRef(gift)`        |
| A found secret | `<its card>:<step>` | sent by the server        |

A ref that has shipped is never used for another goal. To change a shipped
step's number, keep its old name in `key`. To drop a card, drop it: its claims
stay in the table and harm nothing.

## Routes

Signed in, like every `/api` route (`Authorization: Bearer …`). Shapes and
zod schemas: `packages/shared/src/achievements/api.ts`.

### `GET /api/achievements`

Answers an `AchievementState`:

```json
{
  "counts": { "wins": 12, "pvpWins": 9 },
  "done": ["first-win:1"],
  "claimed": [],
  "medals": 1,
  "secrets": { "total": 9, "found": [], "hidden": ["h1", "h2"] }
}
```

`counts` has every metric the catalogue names, 0 included. Ready to claim is
`done` without `claimed`.

### `POST /api/achievements/claim`

`{ "refs": ["first-win:1"] }`, up to 400 of them. Answers an `AchievementClaimed`: one receipt for each ref asked,
in order, the coins paid now, the wallet after it, and the whole state again,
so no second GET is needed.

| `outcome`     | Means                                                           | Show              |
| ------------- | --------------------------------------------------------------- | ----------------- |
| `paid`        | paid now: `coins`, `titles`, `items`, and what is `owed`        | the reward        |
| `already`     | paid before, with what it gave then                             | claimed, no error |
| `not-yet`     | not reached                                                     | the card as it is |
| `unknown`     | no such ref here (an app and a server apart)                    | nothing           |
| `unavailable` | its gift can't be given right now; nothing was paid or recorded | try again later   |

One ref that can't be paid doesn't stop the others. A lost answer is safe to
ask again: the same refs come back as `already`.

Refs are paid in the order asked and the state is read first, so a milestone
counts medals **reached**, not medals claimed: it can go in the same request.

### Claim all

`{all: true}` instead of `refs` pays everything that waits, as the server sees
it under the claim's own lock: one call, one transaction. `claims` then lists
what it found waiting, and is empty when nothing did.

### How many wait, for the Lobby

`GET /api/economy`, which the app loads at start and after every match, carries
`achievementsWaiting`. It is missing from an older server, from the other
answers that hold an economy (buying, missions), and when the count failed: keep
the number you had. After a claim, take `done` less `claimed` from the answer.
It costs one reading of the tab, beside the economy's own query.

### Errors

`{ "error": "…" }`, the sentence in English like every route's. Only the
suspended answer has a `code`, the same as everywhere.

| Status | When                                                                    |
| -----: | ----------------------------------------------------------------------- |
|    400 | not a list of 1 to 400 refs                                             |
|    401 | not signed in                                                           |
|    403 | suspended                                                               |
|    429 | too many requests: `Retry-After` says when to ask again                 |
|    503 | the database didn't answer. Nothing was lost: a claim can be sent again |

An older server has no such route and answers 404: show the tab as "not open
yet", not as an error.

Guests claim like everybody else: what they hold stays theirs when they save
the account, as with their coins today.

## What can be counted

A card's `metric` is either a name of METRICS
(`apps/server/src/achievements/metrics.ts`) or a counter's own name from the
lists below. **A new goal on a counter below needs a catalogue line and
nothing else.** `<boss>` is a raid boss id, `<champion>` a champion id,
`<court>` a court id, `<mode>` `duel`, `teams` or `ffa`.

METRICS can also say, over any counters:

- how many kinds of something: `{ kinds: "raid-wins:", least: 3 }` (bosses
  beaten 3 times or more);
- how many of a list: `{ of: ["fish:koi", …] }`;
- a whole list done, 1 or 0: `{ every: [...] }`.

### Known for the whole past too

Counted from rows the server has always written, so old accounts start with
what they did.

| Counter                                                           | What                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `matches`, `matches:<mode>`, `wins`                               | bots included                                                                        |
| `pvp-matches`, `pvp-matches:<mode>`                               | against people only                                                                  |
| `pvp-wins`, `pvp-wins:<mode>`                                     | the three-a-day rule, as for every `pvp-` win below                                  |
| `pvp-wins-as:<champion>`, `pvp-wins-on:<court>`                   |                                                                                      |
| `pvp-flawless`, `pvp-comebacks`                                   | no round dropped; won after losing the first two                                     |
| `flawless`, `comebacks`                                           | the same, bots included                                                              |
| `bot-wins:<easy, normal, hard>`                                   | against that bot                                                                     |
| `streak-best`                                                     | most wins in a row against people                                                    |
| `same-person-most`                                                | most matches against one person                                                      |
| `combos`, `combos-most`                                           | signature combos: in all, in one match                                               |
| `kos`, `kos-most`, `damage`                                       | knockouts in all, in one match; damage dealt in all                                  |
| `play-days`                                                       | days with a match                                                                    |
| `raid-wins`, `raid-wins:<boss>`, `raid-wins-as:<champion>`        | raids won                                                                            |
| `raid-runs`, `raid-revives`, `raid-pillars`                       | raids played, won or not; friends helped up; pillars broken                          |
| `raid-job:<boss>`, `raid-feat:<boss>`                             | the boss's special job; its feat (1 once done)                                       |
| `raid-no-downs:<boss>`, `raid-solo:<boss>`, `raid-fast:<boss>`    | nobody down; solo without going down; solo against the clock                         |
| `spire-floor`, `spire-runs`                                       | highest floor; climbs started                                                        |
| `spire-weeks`, `spire-hard-weeks`                                 | weekly challenges finished; on Hard                                                  |
| `story-stages`, `story-stars`, `story-encores`                    | stages cleared, stars, Encores won                                                   |
| `story:stage:<stage>`, `story:chest:<chapter>:<stars>`            | 1 once reached (`stageRef`, `chestRef`)                                              |
| `fish-kinds`, `fish-caught`, `fish:<fish>`                        | kinds in the book; fish in all; of one kind                                          |
| `plaza-days`, `plaza-quests`, `plaza-gifts`, `plaza-thanks`       | days with a goal done; goals done in all; gifts thrown; orbs others caught from them |
| `orbs`, `photo-days`, `lap-days`, `goal-days`                     | orbs (50 a day count); days with a photo, with three fast laps, with a goal scored   |
| `mission-days`                                                    | days with every daily mission done                                                   |
| `daily-gifts`                                                     | daily gifts opened                                                                   |
| `honors`                                                          | honors received                                                                      |
| `friends-most`                                                    | the most friends at once                                                             |
| `party-days`, `party-friends`, `party-floor`, `party-boss:<boss>` | wins with a friend: days; most friends at once; Spire floor; bosses                  |
| `rivals-beaten`                                                   | rivals of the day beaten                                                             |
| `rank-tier`, `cup-wins`, `cup-podiums`, `cup-nights`              | highest rank tier (1 is Spark); Weekend Cups won, top three, played                  |
| `mastery:<tier>`                                                  | champions at that mastery (`bronze` … `crystal`)                                     |
| `twice-mythic`                                                    | both Mythicals of one champion                                                       |
| `level`, `titles`                                                 | Journey level; titles held                                                           |
| `wins:<mode>`, `wins-on:<court>`, `wins-as-on:<champion>:<court>` | wins by mode, court, champion on a court; bots count                                 |
| `matches-as:<champion>`, `combos-as:<champion>`                   | matches played, signature combos made as a champion                                  |
| `golden-wins`, `mirror-wins`                                      | wins against people in Golden Hour; over somebody playing your champion              |
| `ffa-wins-no-kos`                                                 | free-for-alls won without a knockout of your own                                     |
| `raid-trick:<boss>`, `raid-wins-of:<boss>:<champion>`             | pillars by boss; wins over a boss as a champion                                      |
| `raid-one-champion`                                               | raids won by a party of two or more all playing one champion                         |
| `spire-champions`                                                 | champions a floor was cleared with                                                   |
| `blessing:<blessing>`, `blessing-pair:<a>:<b>`                    | climbs that held it; that held both (names in A to Z order)                          |
| `story-champions`                                                 | champions a stage was cleared with                                                   |
| `fish-most`, `lucky-orbs`                                         | the most caught of one kind; lucky orbs (3 a day count)                              |
| `honors-given`, `season-badges`                                   | honors given (30 a day at most); season badges                                       |
| `wins-with-one`                                                   | most wins beside the same teammate: matches, raids, Spire climbs                     |
| `mode:<match, raid, spire, story, plaza>`                         | 1 once played                                                                        |

### Counted from 2.0 on

The server knows these when a fight ends but kept no row of them, so everybody
starts at 0 the day 2.0 opens. Say so on the card, or keep the numbers modest.

| Counter                       | What                                                                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `ultimates`, `ultimates-most` | ultimates used against people, bots or bosses                                                                                           |
| `skills`                      | skills used                                                                                                                             |
| `healed`                      | health won back, whoever healed it                                                                                                      |
| `minutes`                     | minutes of real play in matches and raids                                                                                               |
| `wins-with:<feat>`            | a win with `roulette`, `low-health` (under a tenth left), `no-ultimate` or `no-skill`: over people (three a day a person) or a Hard bot |
| `arcade-won:<twist>`          | 1 once an Arcade match with that twist is won                                                                                           |
| `dashes`, `fight-orbs`        | dashes (40 a fight count), orbs picked up (20 a fight)                                                                                  |
| `perfect-catches`             | perfect catches (the title Steady Paws counts as 1)                                                                                     |

### Known at the end, not counted yet

Ask, and it becomes a counter with one line in
`apps/server/src/achievements/deeds.ts`:

- **A match:** damage taken, times knocked out, uses of one skill, seconds of
  play, quick match or room, rounds and who won each.
- **A raid:** seconds, party size, damage, the phase a defeat reached, what
  knocked the party down, a gilded boss.
- **A Spire floor:** party size, seconds, blessings held, champions.
- **A story stage:** stars, seconds, champion, rounds, downs, ultimates landed
  and cast, hazard hits, notes missed, dashes, orbs, gems.
- **The Plaza:** lap times, three laps in a row, a gift's thanks, the lucky orb.

### Not to be asked for

- What only the phone knows: menus opened, comics read, settings, chats read.
- Chat words, messages, sessions' length, how often a player is online.
- Losing, leaving, or anything that asks a player to lose, wait or spend coins.
- Coins earned or spent, and things bought: it would make the Shop a goal.
- Boba and the pair poses: the server sees them but keeps nothing. Possible, as
  its own small change.

## Gifts

`coins` up to 2,000 a ref, `gift.titles` by English name, `gift.items` by id.

- **A new title** is a line in the catalogue and its goal in `titles.ts`.
- **A frame, aura, entrance, victory, pet look or sticker pack** is a line in
  `packages/shared/src/achievements/items.ts`. It is never for sale. Until its
  art is in the game (`drawn`), a claim pays the rest and owes it: the answer
  lists it in `owed`, not in `items`.
- **An avatar** has no row of ownership today: any player can pick any of the
  game's avatars. A gift avatar needs its art and its lock. Tell me before you
  promise one.

## The gifts' rows

`scripts/achievements/gift-rows.mts` writes the rows from the catalogue: every
title, and every item that is `drawn`. Which migration they go in depends on
whether the achievements' own, `20270102180000_achievements_2_0.sql`, is merged
into `claude/game-2-0` yet:

- **Not merged:** `npx tsx scripts/achievements/gift-rows.mts` writes them into it.
- **Merged:** never edit it again. The 2.0 test database, like production, runs a
  file once, by its name, so a row added to it later would not arrive. Write a new
  migration instead, with the next free number:
  `npx tsx scripts/achievements/gift-rows.mts supabase/migrations/<number>_<name>.sql`.
  It adds what no migration has yet, and calls
  `public.arena_achievement_open_item('<id>')` for each item: everyone who is owed
  it gets it at once, and later claims give it.

`drawn` flips in the same pull request as the row.
`tests/unit/achievements-gift-rows.test.ts` fails when the rows and the catalogue
differ.

## Secrets

The app holds nothing about them. `secrets.total` says how many there are;
`secrets.found` carries each found one whole, with its words in six languages;
`secrets.hidden` the hint keys of the others, in the list's order. A hint's words
are the app's own (`t()`), under a key that says nothing: never its name, goal or
gift. Show "???" for a key this build has no words for.
A claim of a secret not found yet answers `unknown`, as if there were none.
They live in `apps/server/src/achievements/secrets.ts`, which the app's build
never includes (a test holds this). The repository is public, so somebody who
reads code can still read them. Each counts as a medal once found.

## What it costs, and how it holds under load

`npx tsx scripts/achievements/race-and-cost.mts` starts an empty Postgres of its
own, fills it with made-up players and prints this (40 seconds). On the cloud
container, 2 Jan 2027, with 60,000 matches in the tables and one account of
3,000 matches, 2,000 raids and 10,000 coin rows:

| What                                    | Middle | Slowest |
| --------------------------------------- | -----: | ------: |
| The tab, heaviest account               |  17 ms |   19 ms |
| The tab, an account with matches only   |   6 ms |    7 ms |
| A claim of everything, heaviest account |  30 ms |   34 ms |
| A match saved, counting included        | 129 ms |  172 ms |
| A match saved, counting turned off      | 126 ms |  128 ms |

The catalogue goes to the database with each call: 32 KB.

Matches are never read again when the tab opens: each adds to the player's
counters as it is saved. It also checks that twelve claims of everything at
once pay each ref once, that 90 matches, their receipts and 60 claims at the
same time all go through, that two people's matches saved in both orders never
wait for each other halfway, and that an item opening while 200 players claim
reaches every one of them. Run it after a change to the counting or the
claim.

## What it pays

`npx tsx scripts/achievements/coin-sums.mts` adds up what a newcomer's first
week, the strongest veteran on day one and the whole catalogue pay, beside a
Legendary skin. Run it after a change to the catalogue's coins.
