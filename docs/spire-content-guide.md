# Updating the Spire

Mobile landscape is the primary UI target. Keep controls at least 44 px,
respect safe-area insets, wrap long encounter names, and keep the climb
button visible while content scrolls. Desktop adapts from the same content.

## Where changes belong

- `packages/shared/src/spire.ts`: zones, floors, optional `description`,
  enemies, rewards, tuning and `SPIRE_BUILT_TOP` (the playable release cap).
  Encounter-specific instructions belong on the floor's `description`.
- `packages/shared/src/raid-roster.ts`: canonical raid boss names and IDs.
  Preserve existing IDs when renaming a boss; saved progress uses them.
- `apps/client/src/screens/spire-model.ts`: pure derivation of progress,
  floor states, encounter previews, rewards and zone groups. No HTML or CSS.
- `apps/client/src/screens/spire-view.ts`: reusable markup for those models.
- `apps/client/src/screens/raid-hall.ts`: selection, navigation and local
  scrolling. A floor preview never changes the checkpoint used to start.
- `apps/client/src/screens/spire.css`: layout and touch controls. Avoid
  floor-number selectors and rules depending on a paragraph's position.

## Adding a zone or boss floor

Define the zone and floors in shared data, with the boss ID, floor name,
roster and optional encounter description. Add the tuning and rewards, then
raise `SPIRE_BUILT_TOP` only when the encounters are playable. The Hub will
list the released zones and their floors automatically. Milestones and the
painting's dots show one zone at a time, so more zones do not crowd mobile.
The selected floor is revealed by scrolling its strip, not the page.

UI support does not implement new combat mechanics or database rewards.
Wire new encounters into the server's Spire arena/rooms, asset loading and
boss briefing as needed. Prepare database migrations for new rewards and
checkpoint/release limits; keep shared data and persisted rewards in sync.
Do not publish unfinished floors merely to preview their UI.

## Who may climb, and the second try

- **The gate** (`packages/shared/src/spire-gate.ts`): floors 1 to 4 are open
  to everyone (PLAY opens the Spire at level 3). Floor 5 and up needs every
  climber to have beaten Cragmuff, in its raid or in the story; a boss floor
  needs its own raid's clear, as before. The server
  works out how high a party may go when the climb starts (the climb's
  `ceiling`), so a climb the gate stops ends as a win on its last floor, with
  a button to the raid that opens the next one.
- **The second try** (`packages/shared/src/spire-second-try.ts`): one for
  each climb, shared by the party. The first floor lost, by everyone going
  down or by the clock, starts over with blessings kept. Forfeiting, everyone
  leaving and a story stage never use it, and a lone player's lost connection
  pauses the fight instead of spending it. The screen that says so is
  `apps/client/src/spire/second-try.ts`.
- **The highest floor's badge** (`apps/client/src/spire/badge.ts`): the
  Lobby, your card and a friend's card, in `--mode-spire`.

## Blessings, golden ones and pairs

- **Data:** the ordinary ones in `packages/shared/src/spire.ts`
  (`SPIRE_BLESSINGS`); the six golden ones ("rare" in the code), their
  numbers and the three pairs in `packages/shared/src/spire-rares.ts`. A
  golden one is held once, and everything ends with the climb.
- **Who is dealt what** (`packages/shared/src/spire-offers.ts`): one card in
  each choice fits what the climber holds; a pair's missing half is dealt
  until it is taken; after a zone's elite all three are golden (or every
  golden one left, for whoever already holds most of them). No card that
  would do nothing is dealt: Rally to someone climbing alone, Overflow to a
  kit that never heals, Buddy System without a pet.
- **What they do in a fight:** `apps/server/src/spire-rares.ts`. The buddy
  stays inside the pets' own rule: never against people.
- **Older apps** never get a golden id: an app says which ones it knows as it
  connects (`SPIRE_RARES_VERSION`, `raresKnown`), and a seat that didn't is
  dealt ordinary cards. Raise the version with every new golden id.
- **The look:** the drawings in `apps/client/src/skill-things/blessings.ts` and
  `blessing-rares.ts` (painted once: [skill-tiles.md](skill-tiles.md)), the card
  in `spire-ui.ts` with its pair line in `spire/rare-card.ts`, the effects in `apps/client/src/battle/spire-rare-fx.ts`.

## Measure a climb, not a floor

The goals, the method and which number to turn: [spire-climbs.md](spire-climbs.md).

`scripts/balance/spire-climb.ts <level> <sizes> <climbs> [zones]` plays whole
climbs with the bots, from a zone's first floor to its boss, with the second
try and the cards. `SPIRE_CLIMB_PICKS=person` picks cards as a person would,
`random` shows what each card is worth. `spire-climb-report.ts` compares two
sets of runs; `spire-climb-why.ts` names the attacks behind the falls and the
boss's health left. Read those before turning a number: mend an attack that
can't be dodged first, change health last.

What one card is worth: play the same climbs without it and with it held from
the start (`SPIRE_CLIMB_HOLD=<blessing>`, same seeds, `random` picks), then
`spire-card-worth.ts <without> <with>...`. A half of a pair makes the dealer
offer its other half, so a rare card is measured with what it brings along.

## Prizes only the Spire gives

`packages/shared/src/spire-items.ts` lists them, with the floor each belongs
to. One stays hidden and is not given until its art is in: draw it, set
`drawn` there, and add a migration that calls
`public.arena_spire_open_item('<id>')`, all in one pull request. The
migration also gives it to everyone already past its floor.
`nextSpirePrize(highestFloor)` answers which one comes next. The client
shows it by itself (`apps/client/src/spire/prize/`): beside the next floor on
the Climb tab, under the blessing cards between floors and at the end of a
climb, pictured on the player (a frame round their avatar, a look on their own
pet); a tap on the first and the last shows it large. The Climb tab counts
floors to go from the record; the end of a climb counts floors up from where it
stood; the cards leave the count out (two lines fit under golden cards).
The Floors tab has a tag on its floor. A
prize won comes up on the "It's yours!" popup after the results, with Equip now (a
pet's look for the pet you have). A new prize needs no screen of its own.

All seven are out. They share the tower on the Spire's poster (cream and
violet stone, gold rails, lit windows, clouds below) and grow with the climb:

| Floor | Prize                            | Rarity    | Drawn in                                           |
| ----- | -------------------------------- | --------- | -------------------------------------------------- |
| 10    | Stairwell frame                  | Rare      | `scripts/spire-frames/stairwell.mjs`               |
| 20    | Tiny Climber, for all three pets | Epic      | `apps/client/src/pets/tiny-climber.ts`             |
| 30    | Going Up entrance                | Epic      | `apps/client/src/skins/signature/going-up.ts`      |
| 40    | Rooftop aura                     | Epic      | `apps/client/src/skins/auras/rooftop.ts`           |
| 50    | Guard of Honor victory           | Legendary | `skins/signature/honor-guard.ts`, `honor-armor.ts` |
| 60    | Top Floor frame                  | Legendary | `scripts/spire-frames/top-floor.mjs`               |
| 70    | The Summit victory               | Mythical  | `skins/signature/summit.ts`, `lighthouse.ts`       |

## A set of floors with its own rule

`packages/shared/src/spire-floor-set.ts` describes a short list of floors
played on their own, with a rule and a difficulty;
`apps/server/src/spire-floor-rule.ts` is where a rule changes the fight, and
a room plays one with `playFloorSet(set, rule)`. Floors cleared in a set wait
in the room's `pendingSet` and never count as climb progress. Wave floors may
come from any zone; an elite or a boss only from the room's own.

## The weekly challenge

Five floors of the climb with one rule, new every Monday at midnight Pacific.
Everyone gets the same week: it is worked out from the date
(`spireWeekly(day)`), with nothing to schedule.

- **What a week is** (`packages/shared/src/spire-weekly.ts`): the rules
  (`SPIRE_WEEKLY_RULES`, numbers only), the week's zone and floors, what each
  floor pays (`SPIRE_WEEKLY_REWARDS`) and the prizes for weeks finished
  (`SPIRE_WEEKLY_PRIZES`, never in a row).
- **The room** (`apps/server/src/spire-weekly.ts`, `spire-start.ts`): opened
  with `create { mode: "raid", weekly: "normal" | "hard" }`. Hard needs floor
  30 from every climber. A room left open over Monday can't start last week's.
- **The prizes** (`arena_record_spire_weekly`): each floor is saved as it
  falls, and pays an account once a week, on either difficulty. Hard adds a
  mark, never coins. The database checks the coins and shards against its own
  numbers: change `SPIRE_WEEKLY_REWARDS` and a new migration together.
- **The screens** (`apps/client/src/spire/weekly/`): the tab, the briefing
  and what a room says of its challenge; the results are
  `results/end/weekly-end.ts`, from `record.ts` (the account's week with the
  floors this room just saved: what still pays, the weeks). Players see floors 1 to 5 (`shownFloor`), not
  the climb's numbers.

Still to come, after 2.0 is out: an avatar at 12 weeks and a pet look at 24.
Two directions for each go to the owner before either is drawn. They then ship
with their art, their entries in `SPIRE_WEEKLY_PRIZES` and a migration that
adds their prize rows and calls `arena_spire_weekly_give_all()`, for whoever
already has the weeks.

To add a rule: its numbers in `SPIRE_WEEKLY_RULES`, its name and line in the
six languages (`i18n/areas/weekly/`), then measure it with
`scripts/balance/spire-weekly.ts` (`SPIRE_WEEKLY_PICKS=person`: the human-like
bot alone finishes Normal 65 to 75 times in 100, Hard 35 to 45) and put what it
needs in `packages/shared/src/spire-weekly-tuning.ts`, which holds every
difficulty number of the challenge. Measure again after any change to the
Spire's Echoes, floors or blessings. Adding one changes which rule later weeks
get, so ship it on a Monday.

## The battle screen is shared

Spire floors fight on the raid screen (`#raid-hud`, the quick-chat button,
the gear), so the raid layout applies to every floor, released or not:
on phones the quick-chat button sits in the top-left corner and the gear in
the top-right, with the floor's or boss's HUD between them and the same room
on both sides; under them, the party's health on the left and the clock on
the right. A boss's own actions go in the touch cluster's contextual slot by
skill 1 (`mobileLayout`'s `context`), shown only when usable. Keep floor- and
boss-specific UI out of those corners and that slot's neighbourhood, and add
no floor-number or boss-ID selectors for them; `tests/visual/raid-corners.spec.ts`
checks every boss in `RAID_BOSS_ORDER` and a wave and a boss floor
(docs/raid-viewport.md).

## Checks

Run `tests/unit/spire-hall.test.ts` and `tests/unit/spire.test.ts`, typecheck
and build. `tests/fixtures/spire-catalogue.ts` simulates unreleased zones and
long labels without changing production's release cap. Its tests verify
multi-zone expansion and boss data do not inherit Zone 1's instructions.

For UI changes run the tile/page tests in `tests/visual/spire.spec.ts`,
including the small phone and Dynamic Island cases. Run the Spire scroll
sweep separately with `SWEEP_ONLY=spire` and the `hub panels scroll` tests
in `tests/visual/panel-scroll.spec.ts`. Use a persistent harness Vite server
when running multiple Playwright commands; a command-owned server stops
when that command finishes.
