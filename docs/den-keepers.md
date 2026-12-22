# Keepers in your den

Befriend a chapter's Keeper in Story mode and a small one moves into your
Lobby den and lives there: Prismell crawls up the wall, Inkpurr peeks out from
behind the curtain, Snoozaku sleepwalks into the sun. Finish the story and
the whole bunch is home. Friends in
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

## The room map

A Keeper is only ever on a **surface that can hold it** (the owner's rule,
22 Dec). A line in the picture is not a surface: a trim, a frame, a rod or a
board's edge has no depth to stand on, and a curtain hangs in front of the
wall. Nothing is drawn to hold a Keeper up either: no hooks, no shelves of
its own.

Each den has a map, as data in its drawing units
(`story/den-keepers/rooms/<den>.ts`): its **objects** (what hangs, what
stands on the floor, what is flat on the wall, and why nobody stands on it)
and its **surfaces** (floor, tops, walls, glass, air, behind a curtain) with
the depth each has, what stands on it already and how that is known (read
from the drawing, or judged by eye). `rooms/fits.ts` says whether a Keeper
fits a surface, and why not. `npx tsx scripts/keeper-paint/room-maps.mts`
draws the maps over the dens to look at.

## Who can be where

By nature (`rooms/bodies.ts`):

| Keeper      | Where                                    | Gets about                                   |
| ----------- | ---------------------------------------- | -------------------------------------------- |
| Cragmuff    | floor, deep low tops                     | walks; heavy, never jumps high               |
| Tidelotl    | its tub, on the floor                    | bounces off in a water bubble, and home      |
| Inkpurr     | anywhere ink can lie, or a top holds it  | melts, flows, climbs as a flat stain         |
| Snoozaku    | floor, cushions; brings its own cloud    | sleepwalks                                   |
| Prismell    | floor, wall, glass, its whole foot on it | crawls, bending round, tail after head       |
| Lumiwick    | air                                      | flies, its shade on the floor under it       |
| Storm Twins | air                                      | fly together, their shade on the floor below |

**Reach.** A place counts only if there is a way to it the player can see
(`rooms/reach.ts`, `moves/paths.ts`): up from the floor where nothing hangs,
across the panelling (crossing a trim is fine, resting on it isn't), in
under a curtain's hem. Nobody appears anywhere, except as the Lobby opens.

**Neighbours** (the cats, the owl, the robot, the vacuum) were there first:
no place and no way goes through them.

## Between the fighters

`stage-boxes.ts` measures what the Lobby shows of the den once the stage
stands still: the view, the fighters, every control and name. `sight.ts`
judges places with it:

- On the floor they rest clear of every fighter, its ears and tail too;
  where a party leaves no such place, at most a fifth behind one. They pass
  behind a fighter and never stop there. A turn round the room turns back
  where the stage shows it, not off the screen or behind the menu.
- Nobody rests under a control. Walking past behind one is fine: the
  control takes the tap.
- Fliers stay on the screen and 12 px from every control, on their way as
  well.
- What hides them is each fighter's drawn parts, measured
  (`figure-boxes.ts`), not a box round it: some have wide ears or gills.
- When friends come in, whoever is hidden moves first.
- A 4:3 screen with a party of two has clear floor for two bodies: there a
  third may stand about a third behind a fighter.

`tests/unit/fixtures/den-sights.json` holds twenty measured stages (five
sizes, one to four fighters) that the tests have them live on. Measure again
after moving something in the Lobby:

```bash
npx playwright test --config scripts/keeper-paint/playwright.config.ts sights
```

## A mind of their own

Small lives on the player's phone: no server and no model
(`minds/world.ts`, pure, seeded, so a test replays it). In a party each
phone shows its own.

- Each has four **needs** that grow with time at its own pace: rest, play,
  curiosity, company (`minds/natures.ts`).
- Things in the room **offer** something: warm, soft, light, electric,
  noise, water, shiny, glass, view, hide. A place gives what is within
  reach of it, as much as this Keeper likes that.
- It goes to the best free place, does something with what is there, stays
  as long as it is like it to, and chooses again. With nowhere better to be
  it takes a turn round the room.
- Two who come near each other **meet**, one meeting at a time: the Twins
  buzz Cragmuff and scatter, Inkpurr settles by Snoozaku, Lumiwick lights
  Prismell's shell; any other two nod. Whoever flies goes right up to the
  other first and home again after (`minds/flights.ts`); on foot they answer
  each other from where they are.
- They look round when your fighter changes or a friend comes in.
- One tap too many (`patience`) and it goes elsewhere.

**At most two are on the move at once**, and who breathes and bobs counts
with them (`stirs.ts`). `lives.ts` asks the world what happens and has the
puppets play it; its clock stands still while the Lobby is covered.

## How they get about

`moves/ride.ts` turns a way into movement: it starts and stops gently, steps
keep time with the ground covered so no foot slides, whoever walks stops to
turn round, and a snail bends round its corners. `puppet.ts` plays it with
transform and opacity on painted views (`views.ts`): at rest, from the front
as it turns, walking, crawling, melted, in the bubble, on a wall, looking
out past a curtain.

Each has a shade on what it is on: under its feet, down and to the right on
a wall (the dens' sun), only a thin one on glass, and on the floor under a
flier, smaller the higher it is.

A Keeper is a button of at least 44 px on the smallest phone (`HIT` in
`size.ts`). A fighter's tap box is looser than its drawing, so a tap on the
middle of a Keeper seen beside one is the Keeper's (`layer.ts`).

### Kept free for the finale

The story's finale may bring a hollow of leaves with someone asleep in it,
some evenings. Nothing is built for it. Keep this much free for it (about
130 wide, 90 tall, its foot at the point), left of a lone fighter:

| Den        | x, y     | Beside               |
| ---------- | -------- | -------------------- |
| Clubhouse  | 600, 480 | right of the window  |
| Snow cabin | 600, 490 | right of the hearth  |
| Space deck | 610, 500 | right of the console |

A fighter stands there in a party: it needs a second place then, to be
chosen when it is drawn, as do the five dens still to come.

## What each one does

`habits.ts` holds the seven rows; `acts.ts` plays them. At rest each
breathes, floats or bobs, two Keepers at a time in turn (`stirs.ts`). Every second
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

Off its feet its answer is another: behind a curtain Inkpurr ducks out of
sight and peeps out again, on a wall Prismell folds its stalks in, the bubble
bounces. On its way it stops for as long as it talks.

**Reduce motion and Low graphics** keep each still at one good place: a tap
still brings the face and the line.

## Sounds

Only Snoozaku, with the comic's own snore (CC0,
`apps/client/src/sounds/CREDITS.md`) at 0.4 of its level there: once in
one and a half to three minutes, and when tapped (`sounds.ts`). It follows
the effects volume, and is silent under a screen and in the Plaza.

## Painted once

A Keeper is its raid boss, in the raid's own art (`paint/rigs.ts` takes the
boss's rig), posed for the den (`paint/looks.ts`), on its way
(`paint/going.ts`), on a wall (`paint/on-wall.ts`), with its own tub or cloud
(`paint/seats.ts`). The game never draws one: a script paints each into a
sheet of parts, `story/den-keepers/painted/keeper-*.webp`, and the game
shows the parts as pictures that turn by transform and opacity. After
changing a pose, a Keeper's size (`size.ts`) or a boss's art:

```bash
npx playwright test --config scripts/keeper-paint/playwright.config.ts paint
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
2. Its body and where it can be by nature (`rooms/bodies.ts`), how it goes
   (`moves/gaits.ts`), what it is like (`minds/natures.ts`).
3. Its views in `paint/` and `views.ts`, its row in `habits.ts`; paint it.
4. Its line in six languages (`i18n/areas/storykeepers/`).

## Tests

- `tests/unit/den-rooms.test.ts`: every surface and object in the maps, who
  fits where and why not.
- `tests/unit/den-minds.test.ts`: seven lives on twenty measured stages: in
  sight, under no control, two at a time, never two in one place, no way
  through anything, no flight near a control.
- `tests/unit/den-keepers.test.ts`: who is befriended, who is in or waits,
  where a line goes, whose turn it is to stir, painted sheets against the
  drawings.
- `tests/integration/den-keepers.test.ts`, `den-keepers-routes.test.ts`:
  the migration and the routes.
- `tests/visual/den-keepers.spec.ts`: the real page: clear of every control
  at five sizes, alone and in parties; they get about; a tapped one keeps
  all its parts; lines in the longest languages, one bubble at a time; the
  leader's in a party; still when asked; no layout and no restyle added to
  the Lobby's frames.
- `tests/visual/den-keepers-prize.spec.ts`: the den sheet's row and the
  Keeper stage's card.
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
