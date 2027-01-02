# Story mode on the server: data, progress, rewards, app versions

Step 3 and step 0.5 of story mode ("The Eighth Note"; the design is
`docs/story/` on the branch `claude/story-design`: 04-systems.md sections 1
and 2, 05-rewards.md, 06-review.md point 5). A player gets the story when
the server's switch is on and the release list has chapters out; what the
game does with the answer is "What the game asks", below.

## The switches

| Switch                                        | Where                               | Without it                       |
| --------------------------------------------- | ----------------------------------- | -------------------------------- |
| `STORY_ENABLED=on`, read once at start        | the game server's environment       | off                              |
| `STORY_EARLY_ACCOUNTS`, read once at start    | the game server's environment       | nobody                           |
| `STORY_RELEASES`, a row per chapter announced | `apps/server/src/story/releases.ts` | all seven and the finale are out |

Off, `GET /api/story` answers 404 like an unknown endpoint, before it
looks at the login, and no stage starts or is saved. Turning it on in
production is the owner's call. A release row names a chapter, whether it
is out, its planned day (US Pacific, shown on the world map while it
isn't out: "Chapter 3 · out next Friday") and, if a build drew it wrong,
the content version apps need for it. A chapter is released, in a pull
request, once Apple has approved the build that carries it. The server
refuses to start with rows out of story order, a released row after one
that isn't, or a date that isn't a day.

### An admin account, before the opening

So the owner can play the story before players do, an account the database
calls an admin (`isAdmin`) gets all of it while the switches above are off:
every chapter in the catalog, released or not. Who gets which chapters is
decided in one place, `apps/server/src/story/access.ts`, and
`STORY_OPEN_TO_ADMINS` (`config.ts`) turns it off.

**Named accounts.** `STORY_EARLY_ACCOUNTS` on the game server lists account
ids, with commas or spaces between them, that get that same early story
(`early-accounts.ts`). For them a chapter doesn't wait for the one before
it, and the answer says `anyLevel`, so that the app holds nothing back for
their level; nothing is written to the account for it. It gives nothing else:
the admin routes refuse them like any player. Empty, as it is unless the owner sets it, it lets nobody in.
An email, a name or anything that isn't an id lets nobody in either; the
server's log says at the start how many accounts it read and how many
entries it didn't understand, never which. What it is for, and when it is
emptied again: [story-opening.md](story-opening.md), "The order of the day".

- **Everyone else** (a guest, a player, a suspended account, no login, a bad
  one, or one that can't be checked just then) gets the same 404 as before,
  and the same refusal when they ask for a stage
  (`tests/integration/story-early.test.ts`).
- **Guests, once the story is open to everybody,** play it as any player:
  stars, coins, XP and items are saved on the guest account, and stay when
  they save it with an email (the account's id is the same). Logging out of a
  guest account loses them, as it loses its level.
- **The Keepers' notes stay silent** (`notesOf`): the whole Plaza hears a note
  played at the fountain, so an admin's ring only once the story is open to
  every player.
- **What they win is real:** stars, coins, XP, titles and items are saved and
  paid as any player's, once per reward. On opening day those stages are won
  already and pay nothing again. Starting over would mean deleting that
  account's story rows, which needs the owner's word.

### What the game asks

Every account asks once, as it signs in: `GET /api/story`, on the website and
in both apps (`app/story-finished-wiring.ts`).

- **Yes** (its state): the story's cards, map and comics may show, from level
  2 on (`feature-unlocks.ts`), or at any level where the answer says
  `anyLevel`, which opens everything else that waits for a level too. One
  module puts the answer to work (`story/server-word.ts`).
- **No** (404): nothing of the story shows, and nobody asks again until the
  next sign-in.
- **No answer** (offline, the server's own trouble): nothing shows either,
  and the game asks again after 5 s, 15 s, 1 min, then every 5 min. So there
  is never a card that leads to a no, and none that comes and goes.
- **Closed again while somebody plays:** the map asks each time it opens. On
  a no it closes with a line ("Story Mode is taking a nap. Your stars are
  safe.") and the cards go with it.
- The world map and the comics are a piece of their own
  (`story/story-screens.ts`), downloaded from the Lobby once the story is
  open to the player: a player's start has none of it
  (`tests/unit/story-screens-apart.test.ts`).
- With `STORY_MODE_ON` off (`story/story-flag.ts`) only an admin account on
  the website asks, and the apps carry no story ([ios-app.md](ios-app.md),
  "Story mode in the apps").

Tests: `tests/unit/story-server-word.test.ts`, `story-closed-again.test.ts`,
`tests/visual/story-unlock.spec.ts`.

## Content is data

`packages/shared/src/story/`, one job a file:

- `types.ts`: a chapter, its stages (kind, court, foes, allies, rules,
  three star goals, prerequisites, first-clear reward) and star chests;
- `star-goals.ts`: the goals a stage's stars ask for, and star bits;
- each stage also names its Encore's bot level: the stage again, at Hard,
  once its three stars are won, paying no coins or XP of its own;
- `chapters/c1.ts`: chapter 1's rows;
- `catalog.ts`: every chapter, lookups, and `storyCatalogProblems`, the
  rules every catalog is held to (`tests/unit/story-catalog.test.ts`);
- `rewards.ts`: the ref each reward is paid under and the receipt the
  game server sends the database;
- `progress.ts`: saved progress, what is open, and the state an app is
  sent;
- `releases.ts`: which app knows which content (below).

Ids are stable and never renamed: saved progress and the reward ledgers
point at them.

## Adding a chapter

A chapter is its own files and one line in each list below, so several
chapters can be built side by side. Two that add their line at the same
place conflict in git: keep both lines, in the story's order. `<n>` is the
chapter's number, `<keeper>` its Keeper's name (`cragmuff`).

| Its own file                                             | What it holds                                                                                        | One line in                                                      |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `packages/shared/src/story/chapters/c<n>.ts`             | the chapter's rows: stages, goals, rewards, chests                                                   | `STORY_CHAPTERS`, `story/catalog.ts`                             |
| `packages/shared/src/story/lines/c<n>.ts`                | what its fights say, in English, keys starting `c<n>`                                                | `STORY_LINES_BY_CHAPTER`, `story/lines.ts`                       |
| `apps/server/src/story/keepers/<keeper>.ts`              | a `StoryKeeper`: its phase, cues, ally hint, measured numbers                                        | `STORY_KEEPERS`, `keepers/keepers.ts`                            |
| `apps/client/src/story/keepers/<keeper>.ts`              | a `KeeperView`: the boss bar's words, the answer arrow, the pips                                     | `KEEPER_VIEWS`, `keepers/keeper-views.ts`                        |
| `apps/client/src/story/keepers/<keeper>-fx.ts`, if any   | what the phase paints on the court (a `KeeperDrawing`)                                               | `KEEPER_DRAWINGS`, `keepers/keeper-drawings.ts`                  |
| `apps/client/src/i18n/areas/story/c<n>-<language>.ts` ×6 | its comic's words, its stages' and Keeper's (`story.name`, `why`, `win`, `sofar`), its fights' lines | a spread in each language's own file (`en.ts`, `vi.ts`…)         |
| `apps/client/src/story/comic/chapters/chapter-<n>-*.ts`  | its comics                                                                                           | `COMICS`, `comic/comics.ts` ([story-comics.md](story-comics.md)) |

Also: `STORY_CONTENT` (`story/releases.ts`) rises to the chapter's `since`,
and its stops get their places in `TRAIL_SCENES`
([story-trail.md](story-trail.md)). Regions, Keepers and notes on the world
map are there for every chapter already.

What a Keeper's file may use: the raid's own moves (`RaidStoryContext`,
`apps/server/src/raid-story.ts`) and the allies' walking and speaking
(`keepers/ally-moves.ts`). Chapter 1's (`keepers/cragmuff.ts` on both
sides) is the example. `tests/unit/story-keepers.test.ts` fails when the
server has a Keeper the client has no view for, or a Keeper stage is in the
catalog before its Keeper is built; `tests/unit/story-lines.test.ts` when
two chapters share a key or words, or a line isn't used.
`createStoryKeeperDemo(serial, "c<n>-t8")`
(`tests/visual/harness/story-keeper-demo.ts`) plays its stage in a visual
spec.

## Rules and star goals a row can use

A chapter's stages are rows; the rooms and the counting are here already.
What a row can ask for beyond chapter 1's (chapters 2–7 need them:
docs/story/08-missing-rules.md on `claude/story-design`):

| In the row                                | What the room does                                                                                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `allies` on a `waves` or `elite` stage    | The ally fights the Spire's floor beside you. The floor stays a solo player's: its Echoes, clock and strength; the ally stands up again on its own   |
| a `mutator` on a `waves` or `elite` stage | `turbo`, `glass`, `orbs` and `speed` (`SPIRE_ROOM_MUTATORS`). Any other does nothing there, so the plan refuses it                                   |
| `rush` on a match stage                   | The bots play Orb Rush: they split the loose gems, leave you the ones you are nearer to, and carry home at two (`story/objective-hints.ts`)          |
| `crown-chase` on `sky-terrace`            | The Conductor Ring's hill path (`RING_HILL_PATH`)                                                                                                    |
| `encore: null`                            | The stage has no Encore, and asking for one is refused                                                                                               |
| a foe's `champion: "you"`                 | The champion the player picked, in its default look                                                                                                  |
| a foe's `captain: true` on a match stage  | A Spire captain's size, and it takes ×0.85 (`story/captain.ts`, with what was measured). No borrowed move. Two at Hard are too much: use Normal      |
| a foe's `encore: "normal"`                | Its own level in the stage's Encore, where every other foe is at Hard                                                                                |
| a foe's `health: 0.65`                    | Its full health in the stage, times its champion's own (0.4 to 2). Its bar, heals and every share of health read it; the Encore keeps the champion's |
| a foe's `encoreHealth: 1.1`               | The same in the stage's Encore, which never reads `health`                                                                                           |

The star goals are in `star-goals.ts`, one doc line each. A goal the stage
could never count (`answer-borrowed` with a captain whose move has no
answer, `bank-gems` without Orb Rush, a misspelt skill) is refused by the
catalog's check (`goal-fit.ts`). Things to know when choosing one:

- `hazard-hits` and `hazard-on-enemy` count the court's own hazards
  (Lily Marsh's ponds, rails, burners) as well as an arcade event's.
- `inRound` goals are met in a round you **win**; `bank-gems` in any one
  round.
- `kos-within` counts foes knocked out by anyone on your side.
- `pillars`, `keeper-feat` and `answer-borrowed` say themselves in the
  Keeper's or the move's own words, in all six languages: no line to add.
- A chapter's no-ultimate stage can have its own line on the hushed
  button: `story.rule.noUltimate.c<n>` in its language files.

Try a stage before writing its art:
`npx tsx scripts/balance/story-stages.ts` plays the catalog's rows with a
bot in the player's seat and prints wins, time and stars
(`STORY_STAGE_OVERRIDE` to try other numbers). Tests of a rule open a room
from a row with `openStage` (`tests/helpers/story-room.ts`).

The finale's own rooms (the Octave, First Tussle) are
`apps/server/src/story/floor/`: [story-finale.md](story-finale.md).

### How hard a stage's foes hit

The story is easier than the rest of the game, above all at its start: most
who play it are still learning the champions (owner, 1 Jan 2027).
`STORY_FOE_DAMAGE` (`packages/shared/src/story/foe-damage.ts`) is the one
place that says how hard foes hit: a share of their usual damage by chapter,
with a number of its own for a stage that needs one. The server multiplies
each hit by it once (`hitShare` in `simulation.ts`, answered by
`story/story-arena.ts`), so basics, skills, ultimates, burns, clones and a
Keeper's own attacks all follow it; no stage, champion or boss needs a line.

- What stays whole: the player's and allies' damage, foes' hits on each
  other, the court's own hazards, overtime's drain, foes' shields and healing.
- A Keeper's own `damage` (`story/keepers/`) is multiplied with it.
- After a lost go the next one is a little gentler (`STORY_LOST_GO`: 12% of
  the stage's number, twice at most, never under 0.35), until the stage is
  won. The server counts the goes in memory (`story/lost-goes.ts`) and
  forgets them after six hours or a restart. The player isn't told, and
  nothing is stored.
- An Encore is always whole.
- Every other room (matches, raids, the Spire, training) never asks.

Where a beginner lost to the clock or to a fight that dragged, the row's
foes have less `health` too. What was measured, and the numbers tried:
[balance-runs/story-easier.md](balance-runs/story-easier.md).

### What a wave or elite stage says on screen

These stages run in a Spire room, whose snapshot says "floor 1". The game
reads the stage's own row instead (`apps/client/src/story/story-floor.ts`):
the top bar has the stage's name or its captain's, the waves the row has
and the Echoes left; the callout names the move the row lends its captain;
the briefing (`story-floor-card.ts`) has what comes and the three stars. A
new row needs no words of its own. A climb keeps the Spire's
(`tests/unit/story-floor-hud.test.ts`, `tests/visual/story-floor.spec.ts`).

A stage's `rules` are said in words on its card on the trail, and in this
briefing (`stageRuleLines`, `apps/client/src/story/story-rules.ts`): the
plain line `story.rule.<rule>`, or the chapter's own where it has
`story.rule.<rule>.c<n>` in its six files. A match's length (`quick`), a
calm court and an escort say nothing there.
Keep a rule to one line where you can: on the smallest phone (667×375) a card
with a reason and a rule of two lines each has room for one goal of two lines,
not two. `tests/visual/story-why.spec.ts` fails when part of a chapter 1 card
goes under its buttons: add your chapter's fullest stage to its `ROOMS`. Look
in Spanish and Vietnamese, the longest.

### Why a stage's fight happens

One line for a player who skipped the comics: under the stage's name on its
card, and in its briefing, whatever room it is in (`stageWhy`,
`apps/client/src/story/stage-why.ts`). A chapter gives it as
`story.why.<stage id>` for each of its stages, with its other words
(`i18n/areas/story/c<n>-<language>.ts`). At most 80 characters; up to about 70 it takes two lines on
the smallest phone, and past that three, which a card with a rule has no room
for. A stage without a line shows nothing, and nothing moves;
`tests/unit/story-why.test.ts` fails when a stage in the catalog has none.

A Keeper's briefing also says what wins it, as its "Your goal":
`story.win.<stage id>` (`stageWin`, `apps/client/src/story/stage-win.ts`), in
place of the raid's goal, since a story phase ends the fight its own way. One
line on the smallest phone is about 85 characters;
`tests/unit/story-win.test.ts` fails when a Keeper has none.

A match's briefing (the Reveal) also says the stage's own rules, in the words
its card uses (`stageRuleLines`), in place of a weekly arcade event's tip and
its "No rating change".

### A briefing's first line and its stars

Every kind of room's briefing opens the same: "Story · Chapter 1 · Stage 2 ·
Don't Wake the Mountain" (`briefingKicker`,
`apps/client/src/story/stage-label.ts`). A chapter names its stages as
`story.name.<stage id>` in its `c<n>-<language>.ts` files, short: at 667×375
the whole line is one line (`tests/visual/story-why.spec.ts`).
`tests/unit/story-briefing-line.test.ts` fails when a stage in the catalog has
no name. The Reveal has the stage's three stars in a row (`stageStars`); on a
phone they take the place of its heading, "The Reveal".

### A Keeper's luck

A raid rolls a random trait, and one run in twenty its boss is Gilded. A
Keeper's stage on the trail rolls neither, on the first try or a replay: the
same fight under the same name each time. Its Encore rolls both, as an ordinary
raid does (`StoryRoomPlan.rolls`; a row says nothing;
`tests/integration/story-keeper-luck.test.ts`).

### What happened so far

The Notebook opens on "So far" once a chapter is finished: two lines a
chapter, newest first, for whoever comes back and forgot (`soFar`,
`apps/client/src/story/world/so-far.ts`). A chapter gives them as
`story.sofar.<chapter id>.one` and `.two`, with its other words. At most
80 characters each. A chapter that has none, isn't finished or is locked isn't
there, and with none to tell the Notebook has no such page.

### What comes next

A chapter's last comic page is the same in every chapter:
`nextChapterPage(<the next chapter's number>, <its panel>)`
(`apps/client/src/story/comic/comic-caption.ts`). The chapter gives only its
own of the panel: the next one's `element`, its Keeper's shape as a prop, a
sound; the backdrop, the slow push in and the times are set there. Its caption is "Next:
Chapter 3 · The One With the Shadow" when the player can open that chapter and
"… · Coming soon" when not, in every language
(`apps/client/src/story/next-chapter.ts`). A chapter this build doesn't have
yet goes by its region's name. So no chapter writes a caption for it.

`tests/integration/story-start-places.test.ts` opens every stage of the
catalog and fails when a fighter first stands inside a stone: the player,
the allies, each wave's Echoes, a captain's helpers. It doesn't look at
where a Keeper's phase moves them.

### A stage's own opening

Whoever skipped a stage's comic, or comes back to the stage another day,
hears a few of its lines in the room before the clock starts. A row of
`STAGE_OPENINGS` (`apps/client/src/story/openings/openings.ts`) names the
comic it stands for, its lines (who speaks, and the comic's own key: no
second script) and the player's one reply, if any. It is said once each
time the game is opened, not before every try, and never to a player who
just read the comic to its end (`opening-heard.ts`). The room's clock waits
for "ready" already, so the server has no part in it: every briefing's
button says it through `sayReady` (`battle/say-ready.ts`).

A player who walks in as the very champion they meet there also hears that
champion's twin line (`TWIN_LINES`, the same file), once as well: alone, or
after the opening (before its last line, where the player's reply answers
that one).

### Someone to keep alive

`rules: [{ kind: "escort", body: "mortar" }]` on a `waves` or `elite` stage
puts someone on the player's side who is not a champion: chapter 4's mortar
or the finale's Fawnfare. What each is, its health, whose Echoes go for it
and how it moves, is a row of `STORY_ESCORTS` (`story/escort.ts`); the room
is `story-spire.ts` and `StoryEscort` (`apps/server/src/story/escort.ts`).

- It is a `Fighter` with a `body`: no raider (`isRaider`), so the floor
  stays a solo player's and it is in no party list. Nothing pushes, slows or
  carries it, and an ally's heal reaches it.
- `hunted` says which Echoes go for it, in the order they come
  (`[true, false]`: every other one). The rest go for the player's side, and
  only those: its bots' eyes are the room's (`botTargetWeight`), no other
  room's bots change.
- At no health the stage is lost, with its `lost` line if it has one. Once
  the floor is won nothing can hurt it any more.
- `escort-above` is its star: it never drops to that share or below.
- Its name over its health bar is `STORY_ESCORT_NAMES` (`story/names.ts`).
  The finale's little one is a "?", and its star says "it": it has no name
  until the comic after its fights gives it one.
- The snapshot's `story.escort` (`EscortSnapshot`) names it, its whole
  health, what it is doing (`step`: `stand`, `follow` or `calm`), the room's
  time that began (`since`) and when it was last hit (`hitAt`); where it
  stands and its health are its fighter's.
- An escort with a scene of its own before the first wave has a row in
  `ESCORT_OPENINGS` (`escort-openings.ts`). The scene moves it and adds to
  the snapshot; no foe comes until it says `done`.

### A Keeper's phase that can be lost

`phaseInGoes(seats, plan)` (`apps/server/src/story/keepers/phase-goes.ts`)
is what the phases of chapters 2–7 share. A chapter writes the go: what the
player does, and what wins or loses it.

```ts
export const nobodyLeaves = (seats: KeeperSeats) =>
  phaseInGoes(seats, {
    at: 0.05, // the boss's health when it starts, and stays
    of: 9, // what the count on the boss bar goes to
    opens: STORY_LINES.c2PhaseOpens,
    again: [STORY_LINES.c2PhaseAgain],
    go: (ctx) => {
      // Made fresh each time: a go keeps its own state here.
      let freed = 0;
      return {
        step(ctx, dt) {
          // ctx.count(++freed); then ctx.lose(), or ctx.finish(true) to win.
        },
      };
    },
  });
```

- `ctx.lose()` says the next `again` line (the last one repeats) and the
  next go starts a second later, from the phase's beginning. Each go starts
  with no warnings left, everyone standing and out of the walls, its count
  at 0. The goes lost are the stage's `first-try` goal.
- `ctx.eased` is true after three lost goes (`easesAfter`, or `"never"`):
  play the easier numbers. `seats.encore` is the Encore: play the harder.
- A Keeper's own measured numbers sit beside its phase: `health` (trail and
  Encore) and `damage` (the same two), which makes every hit of the boss take
  that much more, the phase's own hits included.
- Measure an Encore, a Keeper's or any stage's, with
  `scripts/balance/story-stages.ts human 72 <stage> encore`: the human-like
  bot should win 55–70%, in 6 minutes at most, and no single hit, counted
  whole, may take a full bar (it prints the hardest). A foe's `encoreHealth`
  or `encore` in the row, or the Keeper's own numbers, bring it there; chapter
  1's are in `chapters/c1.ts`.
- The player's health stops at 1 while the phase holds (`keepsUp`).
- `ctx.cast(attack, target)` starts one of the boss's own attacks, `land()`
  lands what is due and `clear()` stops them. The raid's own world (its
  braziers, mirrors, storm fields) stands still while a phase holds.
- With bots of its own on the court, a plan may say who they go for
  (`targetWeight`) and what a hit is worth (`hitWorth`, before the allies'
  half). Both are asked only while the phase holds.
- The boss bar fills with the count ("4/9") in place of its health. A phase
  without a count (chapter 1's) keeps the bar it had.

A Keeper that needs something else on the court (a prison that drifts, a
lantern to carry) keeps it in its own file.

## Progress and rewards (migration `20261218120000_story_progress.sql`)

- `arena_story_stages` (player, stage): star bits (only ever more), best
  time, clears;
- a won Encore is kept on the stage's row (`encore_at`), only once the
  stage has three stars, and pays nothing;
- `arena_story_claims` (player, ref): one row per reward ever paid.

A won stage is saved by `arena_story_record_stage` (service role only),
called by the stage's room on the game server through
`server.story.recordStage` (`apps/server/src/story/service.ts`). There is
no route a client can call to save a stage. The service checks the stage
is released and open in the player's progress, and the stars are a win;
the database checks the receipt's shape and bounds, adds the stars, then
pays the first clear and every chest the chapter's stars now reach.

Each reward is paid once per account, ever, behind two guards: its claim
row, and the ledger it pays through (`arena_grant` for coins,
`arena_add_xp` for XP, `arena_grant_shards` for shards, all with reason or
source `story`). A replay, with the same champion or another, pays
nothing; `tests/integration/story-storage.test.ts` shows it, and fails if
either guard is removed. A title or item reward that doesn't exist in the
database refuses the whole stage, so nothing is half paid.

A player reads only their own progress, through `arena_story_state`
(`GET /api/story`); the tables are closed to players. Both tables cascade
from `arena_profiles`, so deleting an account removes them.

## Friendship (migration `20261228070000_story_friendship.sql`)

Each champion met in the story has three hearts; its friendship level is how
many are won, in any order (`packages/shared/src/story/friendship.ts`):

| Heart  | Won by                                                                             |
| ------ | ---------------------------------------------------------------------------------- |
| first  | clearing the stage a chapter's `friends` row names (chapter 1's leads: the Keeper) |
| second | clearing the other one named: a side stage that features it, else a team stage     |
| third  | beating any Keeper **as** that champion; with it beside you isn't enough           |

- **Rows, not code.** A chapter names its deeds in `friends`
  (`{ champion, deed, stage }`). `storyCatalogProblems` refuses a deed
  outside its chapter, named twice, on the champion's other stage or where it
  doesn't fight, and a lead without both by the end of its chapter. A
  champion who isn't a lead may win its second in a later chapter.
- **No table.** Levels are worked out from the stages the server saved as
  won, so they can't disagree with them and no client step raises one. The
  one fact that was missing is `arena_story_stages.won_as`: the champions a
  stage (or its Encore) was won with. Row security and account deletion are
  that table's own.
- **Paid once.** With each win the server sends every level reached and not
  yet claimed (`friendPayoutsDue`), so one missed is paid at the next win;
  `arena_story_pay_friends` claims each as `friend:<champion>:<level>` and
  gives the third level's Void Shards to that champion, not the one played
  (docs/story-rewards.md, "Friendship").
- **During a deploy** the server before this one is still up on the new
  database. It refuses a key it doesn't know, so `wonAs` is sent only to a
  server that asks (`p_won_as`), and a receipt without `friends` pays none.

What a level opens beside the shards: at the first heart the champion says
two lines of its own in the Lobby (`lobby-quips.ts`, `FRIEND_QUIPS`), at the
second you may wear its Comic portrait (docs/hidden-picks.md, "Avatars").
Both read `apps/client/src/story/friends-met.ts`.

Every champion is open to every account, and the Keeper can be fought as a
champion who also stands beside you there, so no heart is out of reach.
`GET /api/story` sends `friends`: the champions of the chapters shown, with
their hearts as bits. The World Notebook (`story/world/friends-view.ts`)
draws them with what wins the next one, and the results sheet
(`story/friend-ups.ts`) those a win raised.

## Stamps on a card (migration `20261223230000_story_stamps.sql`)

`GET /api/story/stamps` answers with your chapter stamps, and
`?player=<account id>` with a friend's
([story-rewards.md](story-rewards.md), "The chapter stamp"). It is the only
part of a player's story progress anyone else can read, and it says only
which stamps they have, never stars, times or attempts.
`arena_story_claimed` answers which of the asked-about rewards a player
has, for that player and their friends only (anyone else: 403), and only to
the game server: players can't call it. Off, the route answers 404 like
the rest; with no chapter out it answers an empty list without asking the
database.

## What the player's game is told

- Every snapshot of a story room names its stage (`story`: the stage id,
  whether it is the Encore, and the rules the screen shows, as
  `StorySnapshot` in `packages/shared/src/story/room-plan.ts`), so a game
  that joins late or reloads still knows it is in a story stage.
- When the stage ends, the player's games get `story-result`
  (`storyResultMessageSchema` in `packages/shared/src/story/result.ts`):
  lost at once; a win's stars at once (`saving`), then, once saved, the
  stage's stars now, the ones this fight added and what was paid, or
  `unavailable` when it couldn't be saved. The client checks it against the schema and draws
  the stage's own results (`apps/client/src/results/end/story-end.ts`): the
  three goals, the time, the pay, the save line, and two buttons: Continue and
  Play again after a win, Play again and Leave after a loss.
  Play again leaves the room and asks for the stage again: a story room
  refuses a rematch.

## App versions (step 0.5)

The iPhone app carries its own copy of the game, so the server meets apps
that don't know a chapter, a stage or a reward item. Each build carries
`STORY_CONTENT` and sends it with every story request
(`GET /api/story?content=<n>`). Every chapter, stage and reward item
names the version that first carried it (`since`). The server shows an
app only rows no newer than its version (and the chapter's release row's
`minContent`), and checks the same before a stage starts
(`server.story.stageToStart`). An app that sends no version, every app
built before story mode, is shown no chapter. The chapters out that an
app can't show come as their numbers only (`needsUpdate`), for a "needs
the new version" card, and those announced as their numbers and days
(`upcoming`): never their ids.

The rule: a change that adds a row an app must draw raises
`STORY_CONTENT` and gives the row that version. A row an app build has
shipped with never changes what an app must draw; a changed stage is a
new stage id.
