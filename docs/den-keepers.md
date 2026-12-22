# Keepers in your den

Befriend a chapter's Keeper in Story mode and a small one moves into your
Lobby den: Cragmuff on a shelf, Tidelotl in a tub of water, Snoozaku asleep
on its cloud. Finish the story and the whole bunch lives there. Friends in
your party stand in your den, so they see them too. No other mode gives
one and the Shop doesn't sell them.

It is behind the story switches ([story-server.md](story-server.md)): with
Story mode off nobody has one, and the Lobby looks as it did.

## Who lives there

- **Yours** once you have won the last stage of its chapter
  (`STORY_CHAPTERS[…].finale`): `keepersBefriended` in
  `packages/shared/src/den-keepers.ts`. There is no item and nothing to
  claim, so an account that beat a Keeper before this existed has it.
- **At home or out**: the player's choice, in the **Your den** sheet
  (`story/den-keepers/picker.ts`). A row of seven squares over the dens:
  cream is at home, ink is out, a dim shape with a lock is one you haven't
  befriended (a tap says how). A new friend is at home.
- **In a party, the leader's**, as the den is. The leader's client sends
  nothing: the server puts them in the party's state (`keepers` on a
  member, `party.ts`), and older apps ignore the field.

The database keeps only who was sent out:
`arena_preferences.den_keepers_away`, written by `arena_den_keeper_home`
(migration `20261222150000_den_keepers.sql`; the server alone may call it).
`GET` and `POST /api/account/den-keepers`
(`apps/server/src/den-keepers.ts`) read and change it; sending out one you
haven't befriended is refused.

## Where they stand

`story/den-keepers/spots.ts`, in the den's own drawing units, moved by the
den's camera. One row high on the wall, 117 units apart, between the rail
and the Journey card, above every fighter, name and control, for one
player and for a party of four. Low ones at the row's ends clear the player
card and the Journey card. All seven fit, so no one has to choose which few
to show; the sheet is there for those who want fewer.

Each den has its own shelf (oak, walnut, bamboo, steel, the ship's hull).
The Rooftop has no wall: its Keepers sit on swings hung from its string of
lights. Snoozaku, Lumiwick and the Storm Twins float.

A Keeper is a button of at least 44 px on the smallest phone. Its box is
`HIT`, and the row leaves room for all seven side by side.

## What each one does

`habits.ts` holds the seven rows; `acts.ts` plays them. At rest each
breathes, floats or bobs. Every second or two one of them blinks, or does
its habit. Tapped, it makes a face, moves, and says its line
(`keepers.say.*`, six languages), in a bubble beside it.

| Keeper      | Now and then             | Tapped                         |
| ----------- | ------------------------ | ------------------------------ |
| Cragmuff    | snorts, shakes its horns | stamps                         |
| Tidelotl    | soaks                    | rises and points a royal order |
| Inkpurr     | sways its moon tail      | melts low and pops back        |
| Snoozaku    | snores                   | one sleepy look                |
| Prismell    | sparkles                 | strikes a pose                 |
| Lumiwick    | waves its ribbons        | bounces up out of reach        |
| Storm Twins | bob in turn              | Fizz jumps, Crackle sighs      |

**Reduce motion and Low graphics** keep them still: a tap still brings the
face and the line.

## Sounds

Only Snoozaku, with the comic's own snore (CC0,
`apps/client/src/sounds/CREDITS.md`) at 0.4 of its level there: once in
one and a half to three minutes, and when tapped (`sounds.ts`). It follows
the effects volume, and is silent under a screen and in the Plaza.

## Painted once

A Keeper is its raid boss, in the raid's own art (`paint/rigs.ts` takes the
boss's rig), posed for the den (`paint/looks.ts`) with its seat
(`paint/perches.ts`). The game never draws one: a script paints each into a
sheet of parts, `story/den-keepers/painted/keeper-*.webp`, and the game
shows the parts as pictures that turn by transform and opacity. After
changing a pose, a seat, `spots.ts` or a boss's art:

```bash
npx playwright test --config scripts/keeper-paint/playwright.config.ts
```

and commit `painted/` in the same PR (`tests/unit/den-keepers.test.ts`
fails on an old one).

## As a prize

The first clear of the Keeper's stage brings it. The stage's card shows it
as a button beside the title (`keeperButton` in
`story/world/reward-view.ts`), its preview says what it is and how to get
it, and the results say who just moved in (`story/den-keepers/prize.ts`).

## A new Keeper

1. Its chapter names it (`keeper` and `finale`): that makes it winnable.
2. A place in `ROW` and, on the Rooftop, a swing if it doesn't float.
3. Its pose in `paint/looks.ts`, its row in `habits.ts`; paint it.
4. Its line in six languages (`i18n/areas/storykeepers/`).

## Tests

- `tests/unit/den-keepers.test.ts`: who is befriended, the row's room,
  painted sheets against the drawings.
- `tests/integration/den-keepers.test.ts`, `den-keepers-routes.test.ts`:
  the migration and the routes.
- `tests/visual/den-keepers.spec.ts`: clear of every control at four sizes,
  alone and in parties; lines, sheet and prize in the longest languages;
  still when asked; no layout and no restyle added to the Lobby's frames.
- `tests/visual/story-results.spec.ts`: who moved in, on the results.
