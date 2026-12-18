# Story mode on the server: data, progress, rewards, app versions

Step 3 and step 0.5 of story mode ("The Eighth Note"; the design is
`docs/story/` on the branch `claude/story-design`: 04-systems.md sections 1
and 2, 05-rewards.md, 06-review.md point 5). Nothing here is visible to
players yet: story mode is behind a server switch that is off on
production, and no chapter is released.

## The switches

| Switch                             | Where                             | On production |
| ---------------------------------- | --------------------------------- | ------------- |
| `STORY_MODE=on`                    | the game server's environment     | not set: off  |
| `STORY_RELEASED`, the chapters out | `apps/server/src/story/config.ts` | empty         |

Off, `GET /api/story` answers 404 like an unknown endpoint, before it
looks at the login, and no stage is saved. Releasing a chapter is a pull
request that adds its id to `STORY_RELEASED`, in story order, once the app
build that draws it is in the stores. The server refuses to start with a
list that skips a chapter or names one the catalog doesn't have.

## Content is data

`packages/shared/src/story/`, one job a file:

- `types.ts`: a chapter, its stages (kind, court, foes, allies, rules,
  three star goals, prerequisites, first-clear reward) and star chests;
- `star-goals.ts`: the goals a stage's stars ask for, and star bits;
- `chapters/c1.ts`: chapter 1's rows (a draft until it ships);
- `catalog.ts`: every chapter, lookups, and `storyCatalogProblems`, the
  rules every catalog is held to (`tests/unit/story-catalog.test.ts`);
- `rewards.ts`: the ref each reward is paid under and the receipt the
  game server sends the database;
- `progress.ts`: saved progress, what is open, and the state an app is
  sent;
- `releases.ts`: which app knows which content (below).

Ids are stable and never renamed: saved progress and the reward ledgers
point at them.

## Progress and rewards (migration `20261218120000_story_progress.sql`)

- `arena_story_stages` (player, stage): star bits (only ever more), best
  time, clears;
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

## App versions (step 0.5)

The iPhone app carries its own copy of the game, so the server meets apps
that don't know a chapter, a stage or a reward item. Each build carries
`STORY_CONTENT_VERSION` and sends it with every story request
(`GET /api/story?content=<n>`). Every chapter, stage and reward item
names the version that first carried it (`since`). The server shows an
app only rows no newer than its version, and checks the same before a
stage starts (`server.story.stageToStart`). An app that sends no version,
every app built before story mode, is shown no chapter, only a count of
the chapters out that it can't show (`newer`), for a "needs the new
version" card.

The rule: a change that adds a row an app must draw raises
`STORY_CONTENT_VERSION` and gives the row that version. A row an app build
has shipped with never changes what an app must draw; a changed stage is
a new stage id.
