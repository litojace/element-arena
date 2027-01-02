# The rank road

Owner, 26–27 Nov 2026: ranks a new player can read and wants to climb. The
ten ranks named after chess titles (Newbie … Legendary Grandmaster) became a
road of **seven tiers of three steps**, with a reward at each tier, a shield
after each promotion, and the player's rank always on the Lobby.

The rating underneath did not change: everyone starts at 1000, the first 5
matches against players are placement, Elo moves it (K 40 while placing, 24
after), bot matches leave it alone, and each month it moves a quarter of the
way back to 1000 (`docs/accounts-setup.md`, "Ratings and ranks").

## The road

Each tier has three steps: III, then II, then I. A rank is "Spark II".

| Tier    | III  | II   | I    | Coins, once |
| ------- | ---- | ---- | ---- | ----------- |
| Sprout  | 0    | 900  | 950  | none        |
| Spark   | 1000 | 1035 | 1070 | 100         |
| Flare   | 1105 | 1140 | 1175 | 150         |
| Tempest | 1210 | 1250 | 1290 | 250         |
| Prism   | 1330 | 1370 | 1410 | 400         |
| Nova    | 1450 | 1500 | 1550 | 600         |
| Legend  | 1600 | 1675 | 1750 | 1000        |

- A player who finishes placement near 1000 lands in Spark: a few wins from
  a step. From Spark up, steps are 35 to 75 rating apart (a win against an
  equal is +12).
- The names are short on purpose: the longest, "Tempest III", fits the
  Lobby's chip and a result tile on a 667 px phone. "Legendary Grandmaster"
  did not.
- Legend is reached by rating alone. The old top rank also needed the #1
  spot, so only one player could ever hold it.

The table lives twice and a test holds the two together
(`tests/integration/rank-road.test.ts`): `RANK_TIERS` in
`packages/shared/src/accounts.ts` for what the game shows, and
`arena_rank_ladder` in the database for what it grants.

## What a tier gives

- **Its title, for good.** Reaching a tier adds its title (Sprout … Legend,
  in the tier's colour) to the player's titles, and every tier under it.
  Titles are never taken away when the rating drops.
- **Its coins, once.** A ledger row per player and tier (`rank-tier`), so
  dropping out and climbing back pays nothing more. The whole road is 2,500
  coins, about a week of missions, spread over months of play.
- **A shield.** Reaching a higher tier gives one. The first loss that would
  drop the player out of that tier holds them on its first step instead and
  uses the shield up. A loss that stays inside the tier keeps it. A step up
  inside a tier gives none, and neither does the match that ends placement.
  So the very next loss does not undo a promotion.

## Titles earned before the road

All ten old titles stay: in the titles table, with every player who earned
one or was given one, worn if they wear one. They are no longer handed out,
so they now mark who played before the road. `LEGACY_RANKS` keeps their
colours for the places that draw a rank by name.

Players who were already ranked got their tier's title and coins when the
migration ran, not at their next match.

## Where players see it

- **The Lobby:** your rank's badge is at your picture's corner on your player
  card, and before each name in a party (owner, 2 Jan 2027). PLAY's Quick
  Match, the mode that counts for it, says it in words in the tier's color
  ("Tempest III"), with a shield in hand beside it. While placing it counts
  the matches ("Placing 2/5"). A player who has never met another player sees
  nothing until Ranks opens at level 6, then "Unranked". It only says: the
  rail's Ranks button opens the road.
- **Ranks** opens on **Road**, with Everyone and Friends beside it: the
  seven tiers, the highest on top, each with its three steps (yours lit),
  the rating it starts at, its reward, and a tick once it is yours. Your
  card on the left says how far the next rank is and whether you hold a
  shield.
- **After a rated match:** the Rank tile says "Rank up!", "New tier!",
  "Ranked!" (placement over) or "Shield" (it held this loss), and a toast
  says the same once.

## In the database

Migration `20261127090000_rank_road.sql`:

- `arena_rank_ladder` gets `tier`, `step` and `coins`; the 21 ranks replace
  the ten old rows. `arena_ratings.shield` is the tier a shield protects;
  `arena_rating_changes.shielded` marks the match it held.
- `arena_grant_rank_titles` gives every tier reached its title and coins;
  `arena_apply_ratings` (as migration 065) gives and uses the shield where
  it writes each new rating; `arena_rating_of` says `shield`, and a match
  report says `shielded`.
- Boss raid ids, rating history and match history are untouched.

## Changing it

- **A threshold or a reward:** a new migration that updates
  `arena_rank_ladder`, and the same numbers in `RANK_TIERS`. Coins already
  paid stay paid.
- **A tier's name:** the ladder rows, the title's name and `RANK_TIERS`,
  in one migration; the title keeps its id, so owners keep it.

Code: `packages/shared/src/accounts.ts` (`RANK_TIERS`, `rankAt`),
`apps/client/src/rank-chip.ts`, `apps/client/src/screens/ranks-view.ts`,
`apps/client/src/results/end/progress.ts`, `results/end/moments.ts`. Tests:
`tests/integration/rank-road.test.ts`, `tests/integration/ratings.test.ts`,
`tests/unit/rank-chip.test.ts`, `tests/unit/ranks.test.ts`,
`tests/visual/rank-road.spec.ts`.

## Season rewards

Owner, 1 Dec 2026 ("làm luôn những việc tiếp theo"). Each month was a
fresh race with nothing at its end: a tier's coins come once, ever. Now,
when a month (UTC, as the reset) ends, every ranked player gets that
month's **season badge** for the best tier they reached in it (their best
rating after a match that month), and coins:

| Tier    | Coins |
| ------- | ----: |
| Sprout  |     0 |
| Spark   |    50 |
| Flare   |   100 |
| Tempest |   150 |
| Prism   |   250 |
| Nova    |   400 |
| Legend  |   600 |

- The month's reset (`arena_season_reset`) pays the month that ended,
  then moves ratings back as before (`arena_award_season`, migration
  `20261202110000_rank_seasons.sql`; `SEASON_REWARD_COINS` in
  `packages/shared/src/accounts.ts`, tests/integration/rank-seasons.test.ts).
  A badge row per player and month: never paid twice.
- November 2026, the road's first month, was paid as the migration ran.
- Ranks has a **Season** tab: the month and its countdown, this month's
  best tier and what it will pay, your season badges, and every tier's
  coins. The road and the card had no room for it on a phone.
- `arena_rating_of` adds `seasonBest` (this month's best tier so far) and
  `seasons` (the last twelve badges).

## The Weekend Cup

Owner, 4 Dec 2026. Ranks has a fifth tab, **Cup**, after Season: the
Weekend Cup, a points table over each weekend's Golden Hours, paid by place
once Sunday's ends. It is separate from the rating (a Cup match moves the
rating as any rated match does; the Cup's points are its own). Rules,
rewards and numbers: [docs/weekend-cup.md](weekend-cup.md).
