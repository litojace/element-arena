# Keepers in your den

Befriend a chapter's Keeper in Story mode and a small one moves into your
Lobby den: Cragmuff warm by the cabin's hearth, Inkpurr on the curtain rod,
Snoozaku asleep in the wicker basket. Finish the story and the whole bunch lives there. Friends in
your party stand in your den, so they see them too. No other mode gives
one and the Shop doesn't sell them.

It is behind the story switches ([story-server.md](story-server.md)): with
Story mode off nobody has one, and the Lobby looks as it did.

## Who lives there

- **Yours** once you have won the last stage of its chapter
  (`STORY_CHAPTERS[…].finale`): `keepersBefriended` in
  `packages/shared/src/den-keepers.ts`. There is no item and nothing to
  claim, so an account that beat a Keeper before this existed has it.
- **In the den, waiting or out** (`settleKeepers`, `moveKeeper`). New
  friends move in by themselves until three are in (`MOVE_IN_UNTIL`); a
  later one waits. The player calls any of them in or sends them out in the
  **Your den** sheet (`story/den-keepers/picker.ts`), all seven if they
  like. A row of seven squares over the dens: cream is in, ink is out (with
  the game's news badge while it waits), a dim shape with a lock is one you
  haven't befriended (a tap says how). Once the player has chosen, nobody
  steps in for one sent out, and none is new any more; the next new friend
  takes a free place among the first three, or waits.
- **In a party, the leader's**, as the den is. The leader's client sends
  nothing: the server puts them in the party's state (`keepers` on a
  member, `party.ts`), and older apps ignore the field.

The database keeps only the last choice:
`arena_preferences.den_keepers_home` (who was in) and `den_keepers_met` (who
was a friend by then, so a later friend is known as new), written by
`arena_den_keepers_choose` (migration `20261222150000_den_keepers.sql`).
`GET` and `POST /api/account/den-keepers`
(`apps/server/src/den-keepers.ts`) read and change it; moving one you
haven't befriended is refused.

## Where they live

Each Keeper **lives in the room** (the owner's rule, 22 Dec): it sits on, in
or hangs from something the den has, or from one small piece of furniture
that belongs there, drawn in the den's own pen, wood, light and shadow. They
are at different heights and depths, never a row; each has a contact
shadow or a shade on the wall, and the room's light on it; something covers
part of it where that makes sense (the blanket, the stockings, the water).
Nothing new hangs over a window, a clock, a picture or a door. Before a
place is done, ask at 3x zoom: what holds it up, where does that end, which
way does the shadow fall, does it lie as it would
([scenery-style.md](scenery-style.md)).

A place is data, in the den's drawing units: `spots/<den>.ts`, one file a
den. It holds for everyone unless more fighters or another shape of stage
needs another:

- **by fighters**, 1 to 4: "from that many up", for the Keepers a fighter,
  a name or an invite would hide;
- **by the stage's shape** (`stageShape`): `long` phones show more room at
  the sides, `tablet`s less, everything else is `every`.

A Keeper is a button of at least 44 px on the smallest phone (`HIT`). A
fighter's tap box is looser than its drawing, so a tap on the middle of a
Keeper seen beside one is the Keeper's (`layer.ts`).

The Clubhouse, the Snow cabin and the Space deck are lived in this way. The
other five still use the first layout, a row high on the wall
(`spots/row.ts`), until theirs are approved.

### Kept free for the finale

The story's finale may bring a hollow of leaves with someone asleep in it,
some evenings. Nothing is built for it. Keep this much free for it (about
130 wide, 90 tall, its foot at the point), low on the wall left of a lone
fighter:

| Den        | x, y     | Beside                   |
| ---------- | -------- | ------------------------ |
| Clubhouse  | 600, 480 | under Snoozaku's cushion |
| Snow cabin | 600, 490 | right of the hearth      |
| Space deck | 610, 500 | right of the console     |

A fighter stands there in a party: it needs a second place then, to be
chosen when it is drawn, as do the five dens still to come.

## What each one does

`habits.ts` holds the seven rows; `acts.ts` plays them. At rest each
breathes, floats, hangs or bobs, two Keepers at a time in turn
(`stirs.ts`), so seven cost the Lobby no more frames than two. Every second
or two one of them blinks, or does its habit. Tapped, it makes a face, moves,
and says its line (`keepers.say.*`, six languages).

The line is one solid bubble (`speech.ts`), over the party, beside, over or
under the Keeper: `bubble-spot.ts` takes the side that hides no control and
the fewest faces. One bubble at a time on the stage: a Keeper's line ends
your fighter's, and your fighter's ends a Keeper's.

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
changing a pose, a piece of furniture (`paint/furniture-<den>.ts`), a
Keeper's size (`spots/size.ts`) or a boss's art:

```bash
npx playwright test --config scripts/keeper-paint/playwright.config.ts
```

and commit `painted/` in the same PR (`tests/unit/den-keepers.test.ts`
fails on an old one).

## As a prize

The first clear of the Keeper's stage brings it. The stage's card shows it
as a button beside the title (`keeperButton` in
`story/world/reward-view.ts`), its preview says what it is and how to get
it, and the results say who just moved in, or that it waits in the sheet
when three are in (`story/den-keepers/prize.ts`).

## A new Keeper

1. Its chapter names it (`keeper` and `finale`): that makes it winnable.
2. A place in every den (`spots/<den>.ts`), for each shape and party size
   where the first one is hidden; its furniture in `paint/`.
3. Its pose in `paint/looks.ts`, its row in `habits.ts`; paint it.
4. Its line in six languages (`i18n/areas/storykeepers/`).

## Tests

- `tests/unit/den-keepers.test.ts`: who is befriended, who is in or waits,
  room for a finger in every den, shape and party size, where a line goes,
  whose turn it is to stir, painted sheets against the drawings.
- `tests/integration/den-keepers.test.ts`, `den-keepers-routes.test.ts`:
  the migration and the routes.
- `tests/visual/den-keepers.spec.ts`: the lived-in dens clear of every
  control at five sizes, alone and in parties; lines, sheet and prize in the
  longest languages; one bubble at a time; still when asked; no layout and
  no restyle added to the Lobby's frames.
- `tests/visual/story-results.spec.ts`: who moved in, on the results.

## What they cost the Lobby

22 Dec, a cloud container with software graphics, 667×375 at 2x, the page's
main thread slowed 4 times; one page, each state six times in turn, medians
(frames a second, ms of main-thread work a frame):

| Den        | None       | Three      | Seven      |
| ---------- | ---------- | ---------- | ---------- |
| Clubhouse  | 50.5, 19.9 | 47.4, 21.3 | 46.1, 22.1 |
| Snow cabin | 55.7, 18.0 | 54.2, 18.7 | 52.0, 19.5 |
| Space deck | 55.2, 18.3 | 55.7, 18.1 | 53.0, 19.0 |

That is about 0.2 to 0.5 ms a frame unslowed, for seven. When all seven moved
at once and each painted part had its own light filter it was 42, 34 and 39
frames a second; the two at a time and one filter a figure are why.
Not measured on a real phone.
