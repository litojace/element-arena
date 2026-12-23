# Keepers in your den

Befriend a chapter's Keeper in Story mode and a small one moves into your
Lobby den and lives there: Lumiwick shows off its loops, Inkpurr peeks out from
behind the curtain, Snoozaku sleepwalks into the sun. Finish the story and
the whole bunch is home. Friends in your party stand in your den, so they see
them too. No other mode gives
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
`arena_den_keepers_choose` (migration `20261222200000_den_keepers.sql`).
`GET` and `POST /api/account/den-keepers`
(`apps/server/src/den-keepers.ts`) read and change it; moving one you
haven't befriended is refused. Both columns sit in the player's own
`arena_preferences` row, which goes with a deleted account (its key to the
profile cascades), and hold only the Keepers' ids, no player's.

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
draws the maps over the dens to look at, with where each would live and what
it would do there (`room-plans.ts` and `planned.ts` beside it).

## Who can be where

Seven Keepers, **eight bodies** (`who.ts`): the Storm Twins are one friend,
one prize and one square in the sheet, and two in the den, each with its own
mind, place and voice (the owner, 22 Dec).

By nature (`rooms/bodies.ts`):

| Body           | Where                                   | Gets about                              |
| -------------- | --------------------------------------- | --------------------------------------- |
| Cragmuff       | floor, deep low tops                    | walks; heavy, never jumps high          |
| Tidelotl       | its tub, on the floor                   | bounces off in a water bubble, and home |
| Inkpurr        | anywhere ink can lie, or a top holds it | melts, flows, climbs as a flat stain    |
| Snoozaku       | floor, cushions; brings its own cloud   | sleepwalks                              |
| Prismell       | floor only                              | glides on its foot, side on             |
| Lumiwick       | air                                     | drifts, its shade on the floor under it |
| Fizz (yellow)  | air                                     | darts                                   |
| Crackle (blue) | air                                     | takes its time                          |

Prismell is never on a wall, a window or a ceiling (the owner, 22 Dec: a
snail up there was creepy).

**Reach.** A place counts only if there is a way to it the player can see
(`rooms/reach.ts`, `moves/paths.ts`): up from the floor where nothing hangs,
across the panelling (crossing a trim is fine, resting on it isn't), in
under a curtain's hem. Nobody appears anywhere, except as the Lobby opens.

**A flame and cloth.** Lumiwick rests a hand's width clear of curtains,
stockings, mittens and paper doors (`cloth` on an object, `paperWalls` on a
map). Passing is fine.

**Nothing worn by mistake.** Nobody rests under a thing that would look like
its hat or pack there (`worn`): the treehouse's backpack.

**Neighbours** (the cats, the owl, the robot, the vacuum) were there first:
no place and no way goes through them.

## Between the fighters

`stage-boxes.ts` measures what the Lobby shows of the den: the view, the
fighters, every control and name. `sight.ts` judges places with it:

- Four can only be on the floor: they are given their places together, side
  by side, whichever way hides least of them (`minds/packing.ts`). Alone with
  you they are clear of your fighter, its ears and tail too; a party leaves
  less floor than four need, so one or two peep out from behind a friend.
- Nobody is found with more than half of it behind a fighter, nor looks worn
  by one (`worn.ts`): a nightcap that shows over a friend's head, someone who
  seems to stand on it. A small gap is kept to every head, its antennae and
  horns too (LEAD, 23 Dec).
- A friend may hide a part of one, never its face (`faces.ts`). At rest it
  looks to the side that is clear, in its tub or on its cloud too, which are
  turned with it; a place where neither side is clear is none. A friend's
  wing may fill the corner a face is at, so for faces its parts are hardly
  rounded (`PART_SQUARE`).
- Whoever has no such place isn't there: better seven seen well than one hat
  on somebody's head (LEAD, 23 Dec). Alone with you all eight always are. On
  phones and desktops with friends in Snoozaku is away on some stages, and
  Cragmuff too with four on the Roof and two in the Treehouse at 1440x900; on
  a 4:3 tablet with friends one to three of those on the floor are
  (`mayBeAway` in `tests/unit/helpers/den-suites/seen.ts`).
- The lantern's flame stays a hand's width off everyone (`FLAME_APART`).
- They pass behind a fighter and never stop there. A turn round the room
  turns back in the open, nearby or in the next gap: not behind a fighter,
  off the screen or behind the menu, nor behind a Keeper at rest where there
  is room not to.
- Nobody rests under a control: on the floor a little of one may be behind
  it, on a wall or a window it keeps 12 px from every card, name and button.
  Walking past behind one is fine: the control takes the tap. The invite sign
  is bare words with a wider box to press round them that nobody sees: one
  may stand behind less than half of that box, never behind its plus or word,
  and never with its own middle there, where a finger aims (`BEHIND_SIGN`).
- Nobody rests on a raised top (an alcove, a sill, a cap) where a fighter
  hides its feet: it would read as standing on the fighter (`feetShow`). Nor
  on one right over another small Keeper's head (`overAHead`).
- In the air and on a wall there is room: no more than a tenth of one is
  behind an ear there, if there is any such place.
- On a wall it keeps clear of every fighter's side while there is other wall
  free (`TOUCHES` in `minds/choices.ts`): an ear or a hand beside it reads as
  holding it.
- Fliers stay on the screen and 12 px from every control, on their way as
  well, and out of each other's way. They go round every fighter: slow as
  the lantern is, crossing a head looks like sitting on it, and a dip behind
  a body like leaving. Only one with no other way out may cross a head (`overHeads`), about one flight in a hundred.
- What hides them is each fighter's drawn parts, measured
  (`figure-boxes.ts`), not a box round it: some have wide ears or gills.

How much is hidden is reckoned from round shapes, not boxes (`inDrawing` in
`sight.ts`): a small body and an ear have no corners. It reads up to about
0.1 more than the drawings' own pixels. The fighters are drawn as numbers once
a stage (`shapes.ts`), and each place only looks things up there.

### Friends come in

Or go, or the screen turns: the stage shows something else of the den. In the
very frame it changes everyone is given a place for the new stage
(`placesFor` in `minds/opening.ts`): whoever stands well there stays, and
whoever would be hidden, look worn or was on its way is at another place at
once. Nobody walks out from behind anyone, and nobody is hidden or worn a
second later (LEAD, 23 Dec). Whoever has no place is away till the stage
changes again.

- The room and the fighters glide for 0.62 s there. `stage-boxes.ts` measures
  where they will stand, from their layout, not where they are in that frame;
  `layer.ts` looks once more when all stands still, and finds the same (within
  2 units, five sizes, one to four fighters, 23 Dec).
- Those who are elsewhere fade out in 0.12 s and in again in 0.3 s, with the
  friends (`reseat` in `puppet.ts`). Low graphics and Reduce motion cut to the
  new stage, so there they only fade in.
- One in the middle of a turn as the stage changes ends it looking the way it
  may there (`turnsTo` in `puppet.ts`). It is held as it fades out, so a
  turn that ends in the same long frame doesn't go on where it is put, and a
  flier's visit to a friend is over there and then (`visits.ts`).
- Nobody sets out for the next 2.5 seconds.
- Choosing takes the frame it is done in 15 ms at the median and about 75 ms at most
  in Node on the cloud container (384 changes, eight dens). Not measured on a
  phone.

`tests/unit/fixtures/den-sights.json` holds twenty measured stages (five
sizes, one to four fighters) that the tests have them live on. Measure again
after moving something in the Lobby:

```bash
npx playwright test --config scripts/keeper-paint/playwright.config.ts sights
```

## Who is in front

Whoever is drawn in front stands lower on the floor, clearly; nobody else is
(`moves/depth.ts`). Those at rest stand on one row (`REST_Y`). Whoever goes
along the floor goes on one track behind them all (`rows.track` in `rooms/types.ts`), on the floor
itself below the skirting, a touch smaller, with its own shade; one goes at a
time where two would meet. Whoever flies is between the two, over its own
shade. Nobody is gone whole behind the others for more than a second, nor
behind a fighter, the others, a control and the screen's edge together for more
than three (LEAD, 23 Dec; `minds/unseen.ts`): that reads as "it's walking
there", five as "it's gone". With only longer ways left it stays and does
something in its own place. On the measured stages that is about one in fifty,
nearly always one in the gap between two friends.
`tests/unit/helpers/den-suites/order.ts` follows every trip on twenty stages,
and `openings.ts` checks that whoever stays had no shorter way.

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
- Between its trips it **does something** every few seconds, never the same
  twice running: its acts are in `habits/`, when it does which in
  `minds/whims.ts`. Nobody goes more than about eight seconds without
  something a player notices, but Snoozaku, who breathes and snores.
- Two who come near each other **meet**, one meeting at a time: Fizz teases
  Cragmuff and is gone, Inkpurr settles by Snoozaku, Lumiwick lights
  Prismell's shell and shows off to the Twins; any other two nod. One's act
  can set off another's: Cragmuff snorts, and Prismell is in its shell. Whoever flies goes right up to the
  other first and home again after (`minds/flights.ts`); on foot they answer
  each other from where they are.
- They look round when your fighter changes or a friend comes in.
- One tap too many (`patience`) and it goes elsewhere.

**At most two are on the move at once.** `lives.ts` asks the world what
happens and has the puppets play it; its clock stands still while the Lobby
is covered.

### The Twins

Two minds that are fond of each other (`minds/twins.ts`). Fizz is cheerful
and bold, and starts things; Crackle is grumpy and careful, and wants to be
let alone. They are near one another a good half of the time and off to
different things the rest. One calls and the other comes, or won't; they
squabble, sulk apart and make up. They never set out together. A tap is for
the one tapped, and the other sometimes has something to say about it
(`keepers.aside.*`).

## How they get about

`moves/ride.ts` turns a way into movement: it starts and stops gently, steps
keep time with the ground covered so no foot slides, whoever walks stops to
turn round, and a snail draws its horns in first. `puppet.ts` plays it with
transform and opacity on painted views (`views.ts`): at rest, walking,
crawling, melted, in the bubble, on a wall, looking out past a curtain.

**One picture at a time.** To turn round or to be another picture it gathers
itself up, narrow and a little off its feet, is the other in one frame, and
opens out: about 0.2 s (`moves/swaps.ts`, played by `posing.ts`). Never a
fade from one into the other: for a frame or two a ram had two heads. The
two are **as large as each other at the change**, worked out from how large
each is painted (`sizeIn` in `views.ts`), or it blinks big, small and big:

- Ink pours together into one small pool, whichever picture it is of: a cat,
  a puddle, a stain at the foot of a wall. What counts is the ink; a tail
  or a drip stands out past it.
- Tidelotl turns round in its tub, ducks under the foam, and its bubble
  grows out of it from small to whole before it lifts. Whatever is under the
  rim is behind the tub's front. The same backwards when it comes home.
- Snoozaku folds its legs to lie down and unfolds them to stand up. Home on
  its cloud it turns first, stands a moment, and lies down.

**Itself, on the way.** Inkpurr is ink on walls, glass and behind the
curtain, and would hardly ever be seen as a cat. So between two such places
it goes to one on the floor where the stage shows it whole (`minds/stops.ts`,
`sits` in `minds/natures.ts`), rises, and is a cat there for a while.

**A place it keeps** (`seat` in `habits/kit.ts`): Tidelotl's tub and
Snoozaku's cloud stay on the floor while their Keepers are out, and nobody
takes the place. Snoozaku stretches with one eye half open, stands up in its
cloud, hops off the back of it and walks in its sleep; the empty cloud rises
and falls until it hops back on and lies down. Poked too often, it drifts
elsewhere on the cloud instead.

Every button in the game glides to a new transform (`style.css`). A Keeper's
doesn't (`transition: none` on `.dk`): put somewhere it is there at once, or
its next picture slides in from where the last one was.

Each has a shade on what it is on: under its feet, down and to the right on
a wall (the dens' sun), only a thin one on glass, and on the floor under a
flier, smaller the higher it is.

A Keeper is a button of at least 44 px on the smallest phone (`HIT` in
`size.ts`). A fighter's tap box is looser than its drawing, so a tap on the
middle of a Keeper seen beside one is the Keeper's (`layer.ts`).

### Kept free for the finale

The story's finale may bring a hollow of leaves with someone asleep in it,
some evenings. Nothing is built for it. Keep a place free for it, 90 tall,
its foot at the point, clear of a lone fighter and every control at the five
sizes measured:

| Den                                          | x, y      | Wide | Where                                     |
| -------------------------------------------- | --------- | ---- | ----------------------------------------- |
| Clubhouse, Lockers, Dojo, Beach, Roof, Space | 600, 490  | 130  | on the floor, left of the fighter         |
| Snow cabin                                   | 622, 490  | 110  | on the floor, right of the hearth         |
| Treehouse                                    | 1018, 380 | 110  | on the wall, by the drawing and the shelf |

The Keepers rest on that floor today. With it taken (12 openings a size, 23
Dec) all eight still have a place on a phone and a desktop, and the Treehouse
at every size; on a 4:3 tablet one or two of them have
none in the other seven rooms, Snoozaku mostly. In the Snow cabin it touches the fighter on
that tablet. A fighter stands on that floor in a party: it needs a second
place then, to be chosen when it is drawn.

## What each one does

`habits/` holds a file for each body, `acts.ts` plays them. The sleeper
breathes, the bather bobs and those in the air float all the time, by loops
in CSS at their own pace; whoever has kept still for 2 to 4 seconds blinks (`blinks.ts`), so nobody stands like a toy for 5. Tapped, it makes a face, moves, and says its line (`keepers.say.*`,
six languages).

The line is one solid bubble (`speech.ts`), over the party, beside, over or
under the Keeper: `bubble-spot.ts` takes the side that hides no control and
the fewest faces, and rather an ear than eyes. One bubble at a time on the
stage: a Keeper's line ends your fighter's, and your fighter's ends a
Keeper's.

| Body     | Of itself                                                        | Tapped                         |
| -------- | ---------------------------------------------------------------- | ------------------------------ |
| Cragmuff | snorts, stamps, shakes its fleece, butts what makes a noise      | stamps                         |
| Tidelotl | gives a royal order, dips under, rocks its tub                   | rises and points a royal order |
| Inkpurr  | melts, swishes its moon tail, pounces; swells and peers as ink   | melts low and pops back        |
| Snoozaku | snores, snuggles down; gets up and walks in its sleep            | one sleepy look                |
| Prismell | poses, glistens, admires itself, feels about; hides in its shell | strikes a pose                 |
| Lumiwick | loops, puffs up, flickers, sways, drifts, shows off, dozes low   | bounces up out of reach        |
| Fizz     | bounces, twirls, giggles, zips about, calls                      | jumps                          |
| Crackle  | sighs, grumbles, stretches, checks, looks away                   | sighs                          |

Off its feet its answer is another: behind a curtain Inkpurr ducks out of
sight and peeps out again, and the bubble bounces. On its way it stops for as
long as it talks.

## Low graphics and Reduce motion

What a player has earned never disappears (the owner, 22 Dec): both keep all
of them and their lives, with less going on (`minds/paces.ts`).

- **Low graphics** is lighter: at most two at a time do something, one
  of them on its way (three otherwise, two of them on their way), and what one's act would set off in another
  is let go when there is no room for it. The small loops nobody misses
  stop (`.is-light` in `themes/poster/den-keepers.css`).
- **Reduce motion** is calm: nothing walks, hops or loops. One at a time
  fades out and is at another place, looks the other way, or has another
  face for a while (`fades` in `lives.ts`). Switched on in the middle of
  things, each is at a resting place at once.

A tap brings the face and the line in both.

## Sounds

Only Snoozaku, with the comic's own snore (CC0,
`apps/client/src/sounds/CREDITS.md`) at 0.4 of its level there: once in
one and a half to three minutes, and when tapped (`sounds.ts`). Its recording
loads as Snoozaku moves in, and nobody else's. It follows the effects volume, and is silent under a screen and in the Plaza.

## Painted once

A Keeper is its raid boss, in the raid's own art (`paint/rigs.ts` takes the
boss's rig), posed for the den (`paint/looks.ts`), on its way
(`paint/going.ts`), on a wall (`paint/on-wall.ts`), with its own tub or cloud
(`paint/seats.ts`). One thing isn't the raid's: from the side the raid's
nightcap folds away from us, a stump, so the tiny one wears the cap as it is
seen from half in front, tip and pompom hanging, swinging as it steps. The
game never draws one: a script paints each into a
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
3. Its views in `paint/` and `views.ts`, its file in `habits/`; paint it.
4. Its line in six languages (`i18n/areas/storykeepers/`).

## Tests

- `tests/unit/den-rooms.test.ts`: every surface and object in the maps, who
  fits where and why not.
- `tests/unit/den-lives-<den>.test.ts`: one file a den, so they run side by
  side. Each runs every suite in `tests/unit/helpers/den-suites/` on twenty
  measured stages: the opening, getting about (in sight, under no control,
  two at a time, never two in one place, no way through anything), friends
  coming in and going, nobody still for long, who is in front of whom, and Low graphics
  and Reduce motion.
- `tests/unit/den-stops.test.ts`: who stops behind one that is tapped.
- `tests/unit/den-worn.test.ts`: what looks worn, and the flame's room.
- `tests/unit/den-faces.test.ts`: which way one looks beside a friend.
- `tests/unit/den-flights.test.ts`: the fliers go round every head.
- `tests/unit/den-sight.test.ts`: what hides whom, signs and feet.
- `tests/unit/den-order.test.ts`, `den-doings.test.ts`, `den-minds.test.ts`:
  the rules those suites stand on, one at a time.
- `tests/unit/den-swaps.test.ts`: two pictures that change places are the
  same size, for every pair, both ways.
- `tests/visual/den-keeper-swaps.spec.ts`: every trip that changes a picture,
  drawn frame by frame (`stepped-motion.ts`): no jump in height or place, and
  nothing of the bubble beside or under its tub.
- `tests/unit/den-keepers.test.ts`: who is befriended, who is in or waits,
  where a line goes, painted sheets against the drawings.
- `tests/integration/den-keepers.test.ts`, `den-keepers-routes.test.ts`:
  the migration and the routes.
- `tests/visual/den-keepers.spec.ts`: the real page: clear of every control
  at five sizes, alone and in parties; they get about, one picture each in
  every frame; a tapped one keeps
  all its parts; lines in the longest languages, one bubble at a time; the
  leader's in a party; a second after friends come in or go nobody is behind
  one, its face least of all, or on a head; still when asked; no layout and no restyle added to
  the Lobby's frames.
- `tests/visual/den-keepers-prize.spec.ts`: the den sheet's row and the
  Keeper stage's card.
- `tests/visual/story-results.spec.ts`: who moved in, on the results.

## What they cost the Lobby

Eight standing still cost nothing that can be measured: they are pictures.
**What costs is how many animations run at once**, whatever they move: the
browser restyles each animated element every frame, and sorts the Lobby's
layers anew whenever one starts or ends. So:

- a face lies on the part it belongs to and goes with it (`over` in
  `habits/kit.ts`), and what moves as one is one group with a name (a neck,
  a cat): one animation, not three;
- all the moves of an act start and end together (`acts.ts`);
- a loop is for what is seen at phone size, and waits while its body does
  something else or flies;
- with three on the move or in the middle of something, the next whim waits
  a moment, and two at most travel at once (`PACES` in `minds/paces.ts`).

22 Dec (and 23 Dec, `e2865aba`), a cloud container with software graphics, 667×375 at 2x, the page's
main thread slowed 4 times, the Clubhouse alone; two real Lobbies in one
browser, with eight small Keepers and without, 30 turns each a run; the runs
of a row together, means ± one standard error (a 95% range is about twice as
wide):

| Graphics                      | Runs | Without, frames a second | With them  | Main thread a frame | Animations at once |
| ----------------------------- | ---- | ------------------------ | ---------- | ------------------- | ------------------ |
| Normal, 23 Dec                | 2    | 50 to 52                 | −4.3 ± 1.2 | +2.1 ± 0.6 ms       | 13                 |
| Normal                        | 3    | 45 to 53                 | −5.8 ± 0.9 | +2.6 ± 0.5 ms       | 13                 |
| Normal, before the due blinks | 3    | 35 to 42                 | −4.3 ± 0.7 | +3.3 ± 0.6 ms       | 14                 |
| Low, 23 Dec                   | 2    | 60, the most there is    | −0.4 ± 0.3 | +2.5 ± 0.1 ms       | 8                  |
| Low                           | 1    | 60, the most there is    | −0.4 ± 0.4 | +2.6 ± 0.2 ms       | 8                  |
| Low, before the due blinks    | 2    | 60, the most there is    | under 1    | +3.3 ± 0.1 ms       | 8                  |

Compare the time a frame, not the frames lost: the container ran faster for
some runs than for others, and the same work costs more frames a second where
there are more to lose.

Not measured on a real phone, nor with Reduce motion.
