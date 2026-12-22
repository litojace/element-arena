# Story mode: what has to be built

For the build sessions that come after the owner approves the design. It
names the modules each part extends, as they are on main at `29cdd54`
(18 Dec 2026), gives a rough size, and proposes an order. Sizes are rough:
S is one small PR, M one or two, L three to five, XL more.

Second pass, 18 Dec (after [06-review.md](06-review.md)): the Keeper
stage's party rule and ally AI (section 3a), what the stage rules need on
other courts and from bots (section 3), the version list and the server
flag (section 0.5), and the order, which now ships chapter 1 as a stage
list before any walking. Facts added in this pass are checked on
origin/main `d774f6f` (18 Dec, 8:18 AM PT).

Three rules shape all of it (CLAUDE.md):

- **Content is data.** A chapter is a map, a quest list, stage rows, panel
  rows and lines. No branch in a screen names a chapter, a Keeper or a
  quest.
- **No near-copies.** The regions walk on the Plaza's code, shared, not on
  a copy of it. The stages run in the rooms the game has.
- **Nothing is paid twice.** Every reward goes through the ledgers the
  game already has, with a ref that can only land once.

## What exists, and what the story adds

| Part                        | Exists today                                                                                                                                                | The story adds                                                                                                         | Size                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------- |
| 1. Story data               | The pattern: `packages/shared/src/spire.ts` holds floors, rewards and progress types that the server, the client and the database agree on                  | `packages/shared/src/story/`: chapters, regions, quests, stages, star goals, rewards                                   | M                   |
| 2. Progress save            | `arena_spire_claims` + `arena_grant` + `arena_add_xp`: two guards against paying twice (below)                                                              | One migration: story tables and three functions, on the same two guards                                                | M                   |
| 3. Stage rooms              | `Arena` + `BotBrain`; `ArcadeArena`; the Spire's waves (`SpireRules`); `RaidArena` and its `ascendant` variant; `RaidArena.standIn`                         | `apps/server/src/story/`: one room factory, star goals, two new rules, a `story` raid variant                          | L                   |
| 4. Comic and dialogue       | Pieces only: halftone and ray bursts in Poster, speech bubbles in three places, the ultimate's lettering. No panel component                                | `apps/client/src/story/comic/`: panels from data, rigs painted once                                                    | L                   |
| 5. Walking a region         | The Plaza: one map, hard-coded (`PLAZA_*` constants), in a 7,155-line scene                                                                                 | A walk kit both the Plaza and the regions use, then regions as data                                                    | XL                  |
| 6. Quest log, bag, Notebook | Nothing like them. Closest: Missions (`screens/missions.ts`), the Plaza's "Today" list                                                                      | `apps/client/src/story/` screens in Poster                                                                             | M                   |
| 7. World map                | The screens Raids and the Spire open as (`screens/raid-hall.ts`, `raid-masthead.ts`, `themes/poster/raid-screen.css`)                                       | One more screen of that family                                                                                         | M                   |
| 8. Plaza and Lobby hooks    | `PLAZA_SPOTS`, `PLAZA_PLACES`, the townsfolk (`TOWNSFOLK`), the fountain; PLAY's tiles (`play-modes.ts`); dens (`lobby-dens.ts`); titles, frames, pet skins | A gate, a PLAY tile, fountain jets, visitors, a den, items                                                             | M                   |
| 9. Words                    | `t()` and one folder per area in six languages                                                                                                              | A `story` area; about 250 lines a chapter                                                                              | L (words, not code) |
| 10. Fawnfare and the items  | The bosses' rigs; dens, pet looks, frames, titles, each made by its own script or file                                                                      | A new creature (design, rig, stages); a den, three pet looks, nine frames, two Mythical-tier pieces, stamps, portraits | L                   |

## 0.5 Which app shows which chapter, and the switch

The review's point 5. The iPhone app carries its own copy of the game
(`webDir: "dist"`, `apps/client/capacitor.config.ts`; "The app carries its
own copy of the game, so it falls behind the server until the player
installs a newer one", `docs/ios-app.md`). A chapter's comic, words and
stage cards are client code, so **every new chapter is an App Store
release**: a build, Apple's review, and players who update. The server
will meet apps that don't know a chapter, and must not offer it to them.

Today the server tells the client what it knows (the ability ids,
"game-content", and the App Store's version: `apps/client/src/app-outdated.ts`),
and the client decides; the server never learns what the client carries.
The story needs the other direction:

- **The client says what it carries.** Each build has a number,
  `STORY_CONTENT`, raised by one whenever a chapter's content is added to
  the client, and sends it with its app version when it connects. A build
  without the story sends nothing, which reads as 0.
- **The server's list** (`apps/server/src/story/releases.ts`): for each
  chapter, the `STORY_CONTENT` a client needs to show it, and whether it
  is released. The state the client is sent lists only chapters that are
  released **and** that its build can show; a stage request for any other
  chapter is refused with its reason ("needs a newer app").
- **The card.** A chapter that is released but needs a newer build shows
  on the world map as a locked medallion with **"This chapter needs the
  new version"** (vi: "Chương này cần bản mới"), and the same two cases as
  the update notice: Update (opens the App Store page) when the store has
  a newer version, "on its way" when it doesn't yet.
- **Release dates, announced.** Each row of the list may carry the
  chapter's planned date (US Pacific). While a chapter is not yet out, the
  next-chapter card after a cliffhanger and its medallion on the world map
  say when ("Chapter 3 · out next Friday"; vi "Chương 3 · ra thứ Sáu tuần
  sau"), or "Coming soon" without a date. The date comes from the server,
  so it can move without an app release. There is no energy and no timer:
  the releases are the pace (the owner's decision, 18 Dec;
  [02-chapters.md](02-chapters.md), "Pacing: no energy").
- **A browser** always has the newest client (the web build reloads:
  `pwa.ts`), so the web gets a chapter the day its release flag turns on;
  the app gets it when the player updates. Release a chapter's flag only
  once Apple has approved the build that carries it.

**The switch: the whole mode is off in production until chapter 1 is
done.** One server-side flag, `STORY_ENABLED`, read once at start, **off
unless set**. Off, the server sends no story state, offers no stage,
refuses every story event, and the client shows no PLAY tile, gate or
world map. On in development and in the visual harness, so the build can
be tested end to end on main without players seeing it. Turning it on in
production is a production setting outside this repo: the owner says
when (CLAUDE.md, "Still ask the owner first"). Tests: with the flag off,
no story event is answered and the client draws nothing of the story.

## 1. Story data (shared)

`packages/shared/src/story/`, one file per job, each under the 1,500-line
cap for new files (`tests/unit/file-size-cap.test.ts`):

- `chapters.ts`: the eight chapters: id, element, Keeper (`RaidBossId`),
  region id, leads (`CharacterId[]`), what opens it.
- `stages.ts`: every stage as a row: id, chapter, kind (`duel`, `teams`,
  `ffa`, `waves`, `elite`, `keeper`), court, opponents, bot level, rules
  (`MutatorId`s, an arcade id, `no-ult`, `escort`), allies, the trail stage
  it follows in the stage list, its Encore bot level, three star goals as
  data (`{ kind: "under", seconds: 90 }`,
  `{ kind: "no-ultimate" }`, `{ kind: "champion-of", ids: [...] }`…).
- `quests.ts`: main and side quests as steps (`talk`, `reach`, `find`,
  `carry`, `stage`), each naming what must be done before it.
- the rewards: every reward as a row with its ledger ref, inside the
  chapters' rows. They are the one source: the database holds no copy of
  them (the lead's decision, 18 Dec; section 2).
- `regions/<id>.ts`: each map as data (section 5).
- `progress.ts`: the progress a client is sent, and pure functions on it
  (what is open, how many stars, what the next step is).

Ids are stable strings (`c1-t3`, `c1-sq2`, `c1-amber-5`): saved progress
points at them, so they are never renamed, as the raid boss ids never are.

Tests: every reward ref is unique; the totals equal 05-rewards.md's; every
quest step's prerequisite exists; every stage's court and champions exist;
a stage's result pays each ref once, however often it is sent, and only
through the service role (integration tests, as PR #1446 has them).

## 2. Progress save (database)

One migration, safe to run twice (`scripts/check-migrations.mjs`), shipped
in the same push as the code that needs it. It touches player data, so
its session runs at effort `high` (CLAUDE.md, "Model and effort for a new
session").

**How the game already avoids paying twice** (the Spire, migration
`20261116150000_spire.sql`): the function first inserts a claim row
(`arena_spire_claims`, primary key player, season, floor) `on conflict do
nothing`, and skips the floor if nothing was inserted; then pays through
`arena_grant(pid, amount, 'spire', ref, day)`, and `arena_coin_ledger` has
`unique (player_id, reason, ref)` (migration `010_shop.sql`). XP goes
through `arena_add_xp`, whose ledger's primary key is (player, source,
ref). The story uses the same two guards, with reason and source
`'story'`.

**As built in step 1** (PR #1446, migration
`20261218120000_story_progress.sql`, at `c8749b5`; the lead's decision,
18 Dec: no seeded reward table). The rewards live in one place, the
chapters' rows in `packages/shared/src/story/`; the game server sends a
stage's result with the rewards now due, and the database guards "paid
once" with the claim row per ref and the ledgers' unique refs. Only the
service role can call the paying functions; a test shows `anon` and
`authenticated` are refused.

Tables (keyed by player; row-level security as the Spire's tables have):

| Table                 | Key                   | Holds                                                            | When               |
| --------------------- | --------------------- | ---------------------------------------------------------------- | ------------------ |
| `arena_story_stages`  | (player_id, stage_id) | stars as three bits, clears, best time, first clear, `encore_at` | step 1 (built)     |
| `arena_story_claims`  | (player_id, ref)      | one row per reward ever paid: the first guard                    | step 1 (built)     |
| `arena_story_friends` | (player_id, champion) | friendship level                                                 | a later PR (below) |
| `arena_story_steps`   | (player_id, quest_id) | the step reached; done-at                                        | with the region    |
| `arena_story_found`   | (player_id, item_id)  | collectibles found, Notebook pages opened                        | with the region    |

Refs, so a replay can never pay again: `stage:c1-t3` (first clear),
`chest:c1:20` (a star chest), `quest:c1-sq2`, `set:c1` (all collectibles),
`friend:wombolder:3`, `story:finale`, `story:all-sets`. One ref, one claim
row, one ledger row.

Functions (the built ones named as in the migration):

- `arena_story_record_stage(p jsonb)`: called by the game server with the
  service role when a stage room ends, as `arena_record_spire_floor` is.
  It ors the new star bits into the row, sets `encore_at` the first time
  an Encore is cleared (an Encore pays nothing), then for every reward ref
  now due (first clear, any chest whose star count is reached) inserts the
  claim and pays. Stars only ever go up.
- `arena_story_state()` (the player's own token) and
  `arena_story_progress_of(p_player uuid)` (service role): everything the
  client needs to draw progress, in one read.
- With the region (step 11), not built: `arena_story_step(quest text,
step int)` and `arena_story_find(item text)`, called through the game server with the player's own token (the
  client never calls Supabase: docs/hub-redesign/PLAN.md). The game server
  checks the step against `quests.ts` (is it the next one, are its
  prerequisites done, is its stage cleared) before the call; the function
  checks again that the row moves forward by one.

**What a walking step is worth, and why that is safe.** A stage is decided
on the server, so a stage's reward can't be faked. A step like "talk to
Pebble" or "find chip 5" is reported by the client. So no walking step
pays by itself more than a side quest's 30 coins, every one is paid once
per account, each must follow the one before it, and a side quest's last
step is checked against a cleared stage where it has one. The most a
tampered client can do is collect, early, the 1,470 coins of side quests
and collectibles (05-rewards.md) that the account could earn once anyway.
The items behind walking steps (the Shellkin look for all side quests, the
Quillpup look for all collectibles) also need every stage those quests
follow to be cleared, as the coins do (the review's point 17).

**Friendship is decided on the server** (the review's point 16), never by
walking steps. A champion's three levels:

1. its chapter's Keeper stage cleared (the chapter's two leads), or, for
   a champion who isn't a lead, a stage cleared beside it or against it;
2. its chapter's side stage that features it cleared (one per lead; for
   the others, the finale's stage they appear in);
3. a Keeper stage cleared **as** that champion, or with it as an ally.

Each is a ref (`friend:<champion>:<level>`) paid once, from
`arena_story_record_stage`, so it needs no client step at all. Not in
step 1: it comes in a PR of its own after it, with its table (the lead's
decision, 18 Dec).

Deleting or exporting a player's data already covers every `arena_*` table
keyed by player; the migration's session checks the account-deletion
function lists the new tables (not checked here), and adds a test that
deleting an account leaves no row in any of them.

## 3. Stage rooms (server)

`apps/server/src/story/`: nothing added to `server.ts` beyond one
registration (it is capped at 3,522 lines).

- `story-room.ts`: `createStoryArena(code, stageId)`, the one factory. It
  reads the stage's row and builds a room the game already has:
  - `duel`, `teams`, `ffa`: `Arena` in that mode, with `BotBrain`s at the
    row's level, as the "bot-match" event in `handlers/new-room.ts` does,
    and the row's match rules in `arena.mutators` (as `openFilledRoom` in
    `server.ts` switches on a search's rules);
  - an arcade rule (rockfall, Ultimates 4×, Crown Chase): `ArcadeArena`,
    with **only the stage's own rules** (the lead's decision, 18 Dec).
    Today `ArcadeArena`'s constructor copies the event's mutators from
    `ARCADE_EVENTS` (Crown Chase brings Crown Hill, Quick match and Orb
    rain; the other two bring Quick match and Orb rain); a story room sets
    `arena.mutators` from its stage row instead, so chapter 7's T2 is
    Double time with Ultimate Overload's ×4 charge and nothing else, and
    the number of rounds comes from the row's `rounds`. One exception is part of
    the rule itself: Crown Chase's moving hill is scored by Crown Hill's
    own code (`Arena` checks `rule("crown")` before it counts a hold), so a
    Crown Chase stage keeps `crown` (chapter 6's T5, which the budget
    already counts as its "hold the hill").
    Two small changes to `apps/server/src/arcade.ts`: let a caller name the
    court (`start()` forces `conductor-ring` today) and skip the "this
    week's event" check for story rooms. Off the Conductor Ring, Crown
    Chase's four points and the meteors' landing box (`arcade.ts` reads
    the Ring's coordinates) become **court data**: a hill path and a meteor
    box per court that hosts one (chapter 1: Sandstorm Canyon's meteor box;
    chapter 6: Sky Terrace's hill path);
  - `waves`, `elite`: a Spire room with a story floor list: one floor, no
    blessings, no checkpoint, an option of `SpireRules`
    (`apps/server/src/spire.ts`). The review (point 5) is right that the
    waves are not a pure move: Echoes are champions on team 1 inside a raid
    room, with the raid's warnings, so the story uses the Spire's room
    rather than moving the runner out. Allies (a `teams`-like elite) are
    seated as in a Keeper stage (section 3a);
  - `keeper`: `createRaidArena(code, boss, { variant: "story" })` beside
    today's `ascendant`, with the party rule of section 3a.
- **Bots and the objectives.** `apps/server/src/bot.ts` has no code for Orb
  Rush's gems or Crown Hill's circle on origin/main (the only objective a
  bot walks to is Crown Chase's hill, in `ArcadeArena.botInput`). A story
  room with Orb Rush or Crown Hill gives its bots, enemies and allies, an
  objective hint in its `botInput` (as `ArcadeArena.botInput` does): go for
  a loose gem, carry it to the goal, step into the circle when it is free.
  Measured like any bot change (CLAUDE.md, "Balancing champions").
- `story-goals.ts`: star goals judged from facts the arena already has or
  can count: time, health, downs, ultimates and skills cast, hazard hits,
  seconds in a ring, pillars broken, the champion picked. Pure functions,
  unit-tested.
- `story-allies.ts`: seats one or two champions beside the player at the
  start. This is new seating, not reuse: a stand-in is seated today only
  when a raider disconnects (`arena.standIn(p.id)`, `server.ts`). Each ally
  is then driven as a stand-in is (`RaidArena.botInput` and the raid's
  `botHint`), plus the story hint of section 3a, with a few scripted lines
  in the callout row.
- `handlers/story.ts`: the socket events (`story-stage`, `story-step`,
  `story-find`), by the pattern of `handlers/raid.ts`.
- New rules, as `MUTATORS` entries (`packages/shared/src/index.ts`, which
  is 4,014 lines under a 4,208 cap: the rule's logic goes in the
  simulation, only its name and line go in the table):
  - `no-ult`: the ultimate can't be cast, the meter doesn't fill, and the
    button shows a hush mark. Chapter 1.
  - `escort`: one more body on your team that enemies target and you keep
    alive. Two uses (02-chapters.md, the rule budget): Astrabun's mortar
    (chapter 4) and Fawnfare (the finale).
- The Keepers' story phases: seven, one per raid, each in that raid's own
  file (`raid.ts` for Cragmuff, `raid-tidewyrm.ts`…), each built from that
  raid's existing mechanics with a different target or timer (chapter 1:
  the Shared Meteor on the boss, 03-chapter-1.md). A shared "holding"
  state (can't be hit, doesn't attack) in `RaidArena`. Each has a unit test
  that the phase can't be failed and ends when the player joins in.

What a story stage is, to the rest of the game: a match of its own kind,
`story`. It pays no match coins, moves no rank, gives 25 XP on a replay
(`PVP_XP.bot`), and pets' powers work in it (docs/pets.md: "only when no
enemy is a person"). For the daily missions it counts for "play", "skill
uses" and "ultimates", and **never** for the bot-win missions: filed as a
bot match, the database would bump "bot-wins" for any level and
"hard-bot-win" for Hard (as `supabase/migrations/014_missions.sql` first
wrote it; the build reads the function's latest version), so a Hard
partner duel or an Encore replayed would be an easy "Beat a Hard bot"
(the review's point 17). The missions' function gets the new kind in the
story's migration.

Fairness: every Keeper's story stage keeps the raid's honesty rules
(`tests/unit/raid-fairness.test.ts`): no hit without its warning.

## 3a. The Keeper stage: the party rule, and each Keeper's ally AI

The review's first point, taken whole. The Keeper stage is the raid with
one person and two champion allies, and today's raid counts bodies.

**What the raid does today with three bodies** (origin/main):

- `partySize = this.players.length` (`apps/server/src/raid.ts`, in the
  raid's start), so two seated allies make a party of three: health is
  `base + perExtraPlayer × (partySize − 1)` with the solo discount only at
  one (Cragmuff about 3,175 alone, about 8,372 with two allies: the
  review's sum, not re-run here); the self-revive is offered only when
  `partySize === 1`; the rhythm speeds up 5% a raider; and with three
  alive, single-target attacks hit a second raider (`pressured`).
- A stand-in is the PvP `BotBrain` at `FILL_BOT_LEVEL`, steered by
  `RaidArena.botInput` and the raid's `botHint`; it is seated only on a
  disconnect.

**The party rule of the `story` variant.**

1. **People, not bodies.** Health, rhythm, pressure and the self-revive
   read the number of people in the room (one), not `players.length`. The
   Keeper is tuned from its own tier at a party of one (the review's
   point 9), with the story's lower health so the fight runs three to four
   minutes.
2. **Allies are companions.** The boss picks an ally as a target about a
   third as often as the player (a weight in its target choice, starting
   at 1/3, measured). Pressure never fires on an ally alone.
3. **Allies can't be lost.** At 0 health an ally sits dizzy for 6 s and
   stands up at half health; it never needs a revive and never ends the
   stage. A dizzy spell counts as a "down" for star goals ("nobody goes
   down, allies included").
4. **Allies don't carry.** Their damage to the Keeper is scaled (start at
   50%), so the player is the one who wins it. Measured with
   `scripts/balance/raid-sim.ts` (clears, win rate, clear time) for each
   chapter's T8 before it ships; there are no saved story results today.
5. **Encore setting.** The same rule, with the Keeper at the health and
   rhythm of a party of two people and the self-revive gone.

**Raid tricks on cue.** An ally whose champion has a trick against this
Keeper (`RAID_PERKS`, Cragmuff's, and `RAID_BOSS_PERKS`, the others',
`packages/shared/src/raid.ts`) casts it on its cue, with one line in the
callout row: a scripted cast, not a smarter bot. No bot code reads these
tricks today.

**The story hint.** Beside each raid's `botHint`, a `storyHint` for the
allies: the one or two teamwork beats the chapter is about, and the
phase's scripted moves. Each is one behavior. What exists today is the
stand-ins' (`botHint` in each raid's file, origin/main):

| Keeper (id)                 | The stand-ins today                                                                                  | The story hint adds                                                                                                                                                                                   |
| --------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cragmuff (`grumblecrag`)    | no `botHint` (plain `RaidArena`); step off the charge lane; gather on another raider's Shared Meteor | **bait the charge into a pillar** (stand before a pillar when it winds up, step aside); Wombolder's Burrow Rush and Terradon's Stone shell on cue; phase: the two scripted walks into the circle      |
| Tidelotl (`tidewyrm`)       | mash out of a bubble; go to the nearest dry island                                                   | **lure its dive onto dry land**; go to the player's island at high tide; **pop the player out** of a bubble; phase: pop each other, then the Keeper's bubble                                          |
| Inkpurr (`gloomshade`)      | pick a random body for 3 s unless the real one is revealed or lit                                    | **never guess:** hit only the copy the player hits, or the one revealed or lit; stand in lantern light; spread for the curse; phase: keep copies off the lantern-bearer, bring a dropped lantern back |
| Snoozaku (`somnara`)        | one bot walks the rune pads; the others stand still in the dream                                     | the player is always the Dreamer; **walk the rune the player just stepped**; phase: the same, under the nightmare Echoes                                                                              |
| Prismell (`prismatail`)     | one fixes mirrors; the others stand at a fixed relay spot                                            | **relay to the player** and look away on the Glare; phase: hold the first two links                                                                                                                   |
| Lumiwick (`emberwing`)      | claim a brazier each                                                                                 | keep to the player's choice of brazier; phase: each holds its own ring, Pyranda shaking                                                                                                               |
| Storm Twins (`storm-twins`) | pair up; keep the twins' health level                                                                | **opposite charge to the player**; phase: strike Crackle on the beat, for the player to match                                                                                                         |

Tests, beside the raid's own: the boss's health and rhythm with two
allies equal a solo raid's at the story's numbers; an ally never ends the
stage; every phase but chapter 1's can be lost and restarts at the phase;
the raid's honesty rules still hold (`tests/unit/raid-fairness.test.ts`:
no hit without its warning). Each Keeper's phase lives in its own module
beside its raid's file (`raid.ts` is 2,370 lines and on the size-cap
list), with the shared "holding" state (can't be hit, doesn't attack) in
one module of its own.

## 4. Comic and dialogue (client)

`apps/client/src/story/comic/`, styles in
`apps/client/src/themes/poster/story.css`, every selector under
`:root[data-ui="poster"]`.

**A motion comic, with the game's real rigs, not a video** (the owner's
decision, 18 Dec, about 11:45 AM PT, as the lead relayed). Panels are
drawn and then moved on screen: a camera that pushes, pans and pulls;
layers at three depths that slide apart (parallax); rigs that play their
poses and change mood; bubbles that fade in in order; lettered sound that
lands; a shake on a hit. Nothing is a video file, so every panel stays in
six languages, in the player's own champion and skin, and small.

- A **panel** is a row: a layout (wide, close, split, full-color), a shot
  and angle (for the artist; 07-chapter-template.md, section 10), a
  backdrop in three layers (far, middle, near, each with a depth factor
  for parallax, from a region painting or a court's art), actors (who,
  pose, mood, facing, place; `"you"` for the player), bubbles (who, line
  key, order), lettered sound (text, color token, tilt, when), a caption,
  and a **timeline**: camera keyframes (from, to, seconds, easing), each
  actor's pose and mood changes by the second, when each bubble and each
  lettered sound comes in, a shake (none, light, strong), sound cues, and
  the panel's duration. After its duration a panel waits for a tap.
- **Actors are the game's rigs**, in the rig's own poses
  (`AnimationState` in `animation/controller.ts`: idle, blink, walk, run,
  wave, hurt, defeat, victory, dash, jump, land, the attacks) and moods
  (`Mood`: happy, hurt, dizzy, focus), in the player's own skin where the
  actor is "you". They move the way the Lobby's stages move them: the
  rig's parts are painted once to pixels (`animation/rig-raster.ts`) and
  posed each frame, so a canvas never gets an SVG image in a frame
  (CLAUDE.md, "Keeping battles smooth"; docs/network-performance.md,
  section 28; `tests/visual/stage-rig-pixels.spec.ts` after changing what
  it draws). A chapter's panels, layers and rigs are painted behind the
  loading cover before the first panel shows: nothing is painted or
  fetched while the comic plays.
- **New poses:** the comic needs a `sit` pose for the champions and the
  Keepers (sitting against a wall, on a road), which no rig has today
  (`AnimationState`); one more state in each rig, drawn and checked from
  front, side and back like any rig work.
- **The camera and the layers** move on one canvas; bubbles, captions and
  lettered sound are laid over it in the page (so `t()`, the Poster fonts
  and the Vietnamese clearance apply) and move with the camera. Shake is
  the camera's, never the words'.
- **Poster vocabulary it reuses:** the halftone (`--board-dots`), the ray
  burst (`play-modes.css`), ink panels, the lettering of the ultimate's
  name (`battle/ult-callout.ts`: heavy italic with a stroke in a color).
  New: the panel frame, the bubble with its tail, lettered sound.
- **Color by the rules:** bubbles are cream with ink words (words are ink
  or cream). A speaker's name tag takes its element token (`--el-*`), a
  Keeper's its roster color. Lettered sound is cream with an ink edge and
  the element's color as its hard shadow (filled with the element's
  color it vanished on a panel of that color: seen in the mock).
  **Skip** is not leaving (it is a panel's own close) and stays an ink
  block; **Next** is gold (what to press). Reply choices are ink blocks;
  the chosen one turns cream.
- **Vietnamese:** captions in Oswald, bubbles in Archivo, and a bubble's
  one-line name tag gets the room above its marks
  (`themes/poster/vietnamese.css`). Bubble text wraps; nothing is cut with
  "…".
- **Reading it:** a tap anywhere goes on (a tap during a panel's motion
  finishes it at once); hold Skip to leave; a comic seen once can be read
  again from the Notebook. Panels fade in; lettered sound never blinks;
  nothing flashes more than three times a second.
- **Reduce motion** (`reducedMotion()`, the player's own switch): the
  camera cuts to each keyframe instead of moving, the layers don't slide,
  nothing shakes, lettered sound appears without its ramp; rigs still
  change pose, as the stages' do.
- **Sound:** the panel's cues, from the game's own sound effects where one
  fits; a new sound is listed in the chapter's document. No background
  bed under the comic, by the same choice as the courts.
- **Dialogue in the region** (a resident's two lines) is the same bubble
  drawn on the region's canvas, as the Plaza draws chat bubbles
  (`chat/bubble-text.ts`, `bubbleLines`).

Checks: a language spec per chapter at 667×375 in Spanish and Vietnamese
(`expectMarksWhole`, `tests/visual/clearance.ts`), `poster-contrast`, the
font-fallback check on every panel, a spec that opening a comic fetches
and paints nothing after its first frame, a frame-time spec by the pattern
of the Lobby's for a panel in motion on a small phone, and a spec that
Reduce motion moves no camera and shakes nothing.

## 5. Walking a region (client, the largest part)

**Today.** The Plaza is one map written as constants
(`packages/shared/src/plaza.ts`: `PLAZA_HOUSES`, `PLAZA_TREES`,
`PLAZA_PATHS`, `PLAZA_OBSTACLES`, `PLAZA_SPOTS`…), drawn by one scene
(`apps/client/src/plaza/plaza-scene.ts`, 7,155 lines under a 7,209 cap) on
a plain 2D canvas, with the walking simulated on the server at 20 steps a
second for up to 50 players a copy. Its parts are good and separate
already: the art kit (`hub-art/gfx.ts`: trees, bushes, rocks, lamps,
benches, houses, signs), ground painting (`plaza-ground-art.ts`), depth
sorting (`plaza-depth.ts`), path-finding for tap-to-walk
(`plaza-path.ts`), champions as painted sprites and rigs
(`plaza-sprite.ts`, `plaza-rig.ts`), pets (`plaza-pets.ts`), night light
(`world-light.ts`), and the movement step itself, shared and deterministic
(`plazaStep`).

**What a region needs that the Plaza doesn't give:** a second map. The
movement step, the collision (`plazaCollide`), the path grid and the scene
all read the Plaza's constants directly.

**The plan: a walk kit, then maps as data.**

1. **Move, don't copy** (pure moves, one PR each, as #1416 did for this file's
   ground painter on 17 Dec): out of `plaza-scene.ts` into `apps/client/src/walk/` come the
   camera and zoom, the touch stick and tap-to-walk, the interact button,
   drawing a walker (sprite, rig, pet, name, bubble), depth-sorted drawing,
   and the day and night light. The Plaza imports them back. No behavior
   changes; the Plaza's visual specs are the proof.
2. **A map type.** `WalkMap` in shared: size, ground areas, paths, props
   (kind, place, options), round obstacles (the Plaza's `PlazaObstacle`),
   water and walls, spots (a place, a reach, an icon, a label key, an
   action id), spawn. `plazaStep`, `plazaCollide` and the path grid take
   the map as an argument; the Plaza passes its own, built from today's
   constants, and its integration tests show nothing moved.
3. **The region scene** (`apps/client/src/story/region-scene.ts`): the walk
   kit, one `WalkMap`, the residents, quest marks, collectibles, stage
   doors. Far smaller than the Plaza's scene, because it has no fishing, no
   pitch, no gifts, no crowd.
4. **Regions are solo, and walk on the device.** The Plaza's walking is
   simulated on the server because fifty players must agree where each
   other are. In a region there is nobody to agree with, so the same
   `plazaStep` runs in the client alone: no server tick per story player,
   no lag in the walk on a slow connection. What matters (stages, rewards)
   stays on the server (sections 2 and 3). Walking a region with a party is
   a later step, and would then use the Plaza's server walk.
5. **Residents** stand, turn to you, wave (the townsfolk's hello,
   `FOLK_SOCIAL`), and a few walk a short beat. Simple, on the client.
   They are drawn by the pets' painter in the Shop's looks
   (`pets/pet-paint.ts`), a little larger than a following pet.
6. **What changes in a region** (a rockfall cleared, a lantern lit, a tide)
   is map data keyed by quest progress: props with an "after quest" or
   "until quest" field, never a branch in the scene.

**Old phones.** The Plaza is the heaviest screen for memory: about 75 MB of
canvas on a 4 GB Android (docs/performance-sweep-2026-11-25.md, L7). So:

- a region is no bigger than the Plaza (chapter 1: 2400 × 1500), with fewer
  sprite kinds, and its ground is painted once, as the Plaza's is;
- one region at a time: the Plaza's art is released on the way in
  (`GFX.release`, as entering a match does) and the region's on the way to
  a stage;
- the Plaza's Low mode carries over: no ambient animals, no night glow,
  30 frames a second;
- nothing is painted or fetched while walking: all behind the cover
  (`hub-cover.ts`), as the Plaza loads;
- a spec, by the pattern of `lobby-perf.spec.ts`, holds a region's frame
  time and canvas memory to the Plaza's.

## 6. Quest log, bag and World Notebook (client)

`apps/client/src/story/`, Poster, six languages.

- **Quest log:** in a region, a chip in the corner where the Plaza has
  "Today", with the current step in one line ("Find three flat rocks ·
  1/3") and a list behind it. A tap on a quest shows its place on the
  region's map (the Plaza's map sheet, `plaza-map.ts`, given the region's
  `WalkMap`).
- **The region's HUD** (mock 2): the Plaza's, with the Plaza-only pieces
  out (Today, gifts, the album, the Lobby | Plaza switch, chat) and the
  story's in: a red **World** button (leaving the region for the world map), the region's name
  plate with its chapter and element, the chapter's stars, the quest chip,
  and **Talk** where the Plaza's interact button sits. Coins, the gear, the
  region's Map, Dash and Jump stay where players know them. The clock and
  Emote come out (there is nobody to emote to), and the stars fold into
  the name plate (the review's point 10), so the HUD fits 667 × 375; it is
  checked there in Spanish and Vietnamese before it is built.
- **Bag:** what a quest has you carrying (three letters, an amber plug).
  It is small on purpose: a row of at most six, no numbers, nothing to
  manage. Collectibles don't go in it; they go to the Notebook.
- **World Notebook** (vi: Sổ Tay Thế Giới): one spread per region. Pages
  opened by side quests (short lore, 60–90 words, with a drawing from the
  game's art), the region's collectibles as a row of eight, friendship
  with its two champions, its comics to read again, and the chapter's
  stamp. Opened from the world map and from the Lobby's Journey.

Color: a done page's tick is `--tx-ok`; a new page's mark `--tx-new`;
coins on a reward line gold (`--tx-coin`). Locked pages are ink on ink
with a plain line saying what opens them.

## 7. World map (client)

A screen of the Raids and Spire family: PLAY's ray burst in the story's
color, the masthead (`raid-masthead.ts`) with a red Back (leaving), the
gold kicker "STORY" and the title, and in the masthead's middle a switch:
**Map | Notebook**.

The map itself: one painted picture of the eight regions round the Spire,
each a medallion in its Keeper's color (the roster colors:
`RAID_BOSSES[id].color`) with the Keeper's splash portrait
(`art/raid-splash/`), its stars (n/24), and a lock that says what opens
it. Two pairs of roster colors are close (Inkpurr `#9c7bff` and Snoozaku
`#c9a3ff`; Prismell `#ffe27a` and the Storm Twins `#ffd65b`), so each
medallion, Spire band and fountain jet also carries its note's letter
(DO … TI): a second sign that keeps rule 3 (one thing, one color) and
teaches the scale before the finale. The build checks the yellow
medallions beside the gold Continue. In the stage-list form (step 5), a
selected region opens its trail of eight stops, with the comic between. The selected region's card: the chapter's title, its leads, "Continue"
in gold. A mock:
[mockups/03-world-map-en.webp](mockups/03-world-map-en.webp).

**A color for the mode** (accepted by the owner, 17 Dec, as the lead
relayed). The story had none (rule 3: pick a new color only for what has
none, and say so): `--mode-story`, a
leaf green (`#a6e06e`, near the Nature champions' own `#7fcf6a` and
`#9bd36a`), light like every mode color, so ink goes on it. It is not
red, gold or cream, and it is no element's token, and it quietly matches
where the story ends. It is close in hue to `--tx-ok` (done, online), which
is a word color on ink while this is a field under ink words: the build
checks the two side by side on the PLAY screen.

## 8. Hooks into the Plaza and the Lobby

- **The gate.** The Plaza's south gate (`PLAZA_GATE`, the flower arch at
  the bottom of the south path) becomes the **Trailhead** (vi: Cổng Lên
  Đường): a signboard beside the arch, a new entry in `PLAZA_SPOTS` (reach,
  icon, label "Story") and in `PLAZA_PLACES` (so the Plaza's map and Today
  list show it), whose action opens the world map. Data, as the Plaza's
  places already are. A mock:
  [mockups/04-plaza-gate-en.webp](mockups/04-plaza-gate-en.webp).
- **PLAY.** A Story tile on PLAY's Solo tab with the other tiles (Vs AI,
  Practice, Raids, Spire), in `--mode-story` on its icon and top edge
  (`TILE_FIELD` in `play-modes.ts`). It opens the world map directly.
- **When it opens: level 7** (accepted by the owner, 17 Dec). Features open one a level, "so each early
  level-up brings something new" (`feature-unlocks.ts`: Raids 2, Missions
  3, the Plaza 4, the Shop 5, Ranks 6). Story takes the next free level,
  7: 975 XP from a new account, a few sessions.
- **The fountain.** One jet per chapter finished, in the Keeper's color
  (`plaza-fountain-water.ts`). It is drawn from the viewer's own progress,
  on the client.
- **Visitors.** After a chapter, one resident of its region joins the
  Plaza's townsfolk for players who finished it. Drawn on the client from
  the viewer's progress, like the ducks and the cat, never by the Plaza's
  server (which shows everyone the same townsfolk), so nobody sees a
  visitor from a chapter they haven't played. Fawnfare the same, after the
  finale.
- **What others see of your story:** titles (`arena_titles`,
  `arena_player_titles`; a new source `"story"` in `title-tier.ts`),
  portrait frames (reward-only rows in `arena_shop_items`, owned through
  `arena_owned_items`, as the level frames are), the chapter stamps on the
  player card, a den, pet skins.
- **The den.** "Trailhead Camp", a ninth den, with a new unlock kind
  `{ kind: "story", chapter: 4 }` beside free, level and coins
  (`packages/shared/src/lobby-dens.ts`). Dens are painted by a script and
  shipped as pictures (CLAUDE.md, "Line weights").
- **Rewards arrive** through the shared reward reveal (`reward-reveal.ts`),
  as mail gifts and level rewards do.

Two things the lead's brief named that the game has no system for (checked
in `lobby-dens.ts` and `pets.ts`): **den decorations** (a den is one fixed
painted scene, with nothing a player places) and **pet accessories as
items** (an accessory is part of a pet skin). The design gives a den and
pet skins instead. A trophy shelf in the den would be a new system of its
own; it is left out.

## 9. Words

A new area, `apps/client/src/i18n/areas/story/`, split by chapter so no
file grows past the cap. Chapter 1 is about 250 lines (dialogue, quest
steps, stage cards, Notebook pages, residents). The rule on a translated
screen is all six languages in the same change, and the story is a
translated screen: English and Vietnamese are written first, for the owner
to approve the voice, and Spanish, Simplified Chinese, Japanese and Korean
before a chapter merges. Champions' existing lines are reused where the
comic quotes them (`quips.*`), not retyped.

## 10. Fawnfare, and what each item costs to make

**Fawnfare is its own work item,** and the finale waits on it. It is a new
creature: nothing of it exists but its name (accepted by the owner,
17 Dec) and a note of its look (01-world-bible.md).

| Step | What                                                                                                                                                                                                                                                                                                  | Size |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| a    | **Design.** Front, side and back, drawn through the game's own drawing path and shown to the owner as the rig in a fight, in the Plaza and in a comic panel, zoomed (CLAUDE.md: "Pictures for the owner to approve look like the game", "one costume from every side", rule 11). Two or three options | M    |
| b    | **The rig.** A small boss's worth: its parts, painted once to pixels as the other bosses' are; four poses (wobble-walk, hum with hooves over its mouth, headbutt, sit); lines at the champions' weight (0.8, `art-outline.ts`)                                                                        | M    |
| c    | **In a fight.** The escort body of "Shh" and "The Octave" (it follows you; enemies target it), and "First Tussle": one attack, 1 damage, the stage ends when it lands. Its effects through the effects engine, inside the effect budget                                                               | M    |
| d    | **In the comic and the Plaza.** The same rig's pictures in panels; a follower drawn on the client for players who finished                                                                                                                                                                            | S    |
| e    | **Words.** None spoken: its lettered sounds are the same in every language                                                                                                                                                                                                                            | none |

It can start as soon as the owner has approved the story, in a session of
its own, long before the finale's code: nothing else depends on its art
until step 12 of the order below. Until its design is approved, every
picture shows it as a silhouette or a "?", as the mocks do.

**The items, and what each costs to make.** All are reward-only: rows the
Shop doesn't sell, granted by the story's functions (section 2).

| Item                                       | Count | Made in                                                                                                                                        | Also needs                                                                                                                                                                                                                                                              | Size    |
| ------------------------------------------ | ----: | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| The den, **Trailhead Camp**                |     1 | `apps/client/src/lobby-dens/dens/`, painted by `scripts/den-paint` and committed (`lobby-dens/painted/`), at the dens' line weight of 0.6      | A new unlock kind `story` in `packages/shared/src/lobby-dens.ts`; ownership beside `arena_dens_owned`; its name in six languages. The dearest den today is 3,500 coins, and "the dearer a den, the more there is to see and the more it moves", so this one should move | M       |
| Pet looks (Sproutling, Quillpup, Shellkin) |     3 | `apps/client/src/pets/pet-art.ts`, each with its accessory and, being Epic, its particles (the Sproutling's: "notes", which pets already have) | Rows in `PET_SKINS` that the Shop doesn't list; owned through `arena_pet_skins_owned`; a name and a line each in six languages                                                                                                                                          | S each  |
| Portrait frames                            |     9 | the frame scripts (`scripts/frame-art.mjs` and its kin)                                                                                        | Reward-only rows in `arena_shop_items`, as the level frames have                                                                                                                                                                                                        | S each  |
| The aura and the entrance (Mythical tier)  |     2 | the effects engine (`fx-engine.ts`), in `skins/`                                                                                               | The effect budget (`tests/visual/effect-budget.spec.ts`); fades, never blinks; Reduce motion                                                                                                                                                                            | M       |
| Chapter stamps                             |     8 | small marks in the Keepers' colors, with a gold state                                                                                          | A place on the player card (a small new thing: the game has no badge of this kind)                                                                                                                                                                                      | M, once |
| Comic portraits                            |    18 | painted by a script from the comic's rigs                                                                                                      | A place among the avatars (`packages/shared/src/avatars.ts`)                                                                                                                                                                                                            | S, once |
| Titles                                     |     9 | rows                                                                                                                                           | A source `"story"` in `packages/shared/src/title-tier.ts`; six languages                                                                                                                                                                                                | S, once |

## Order

The review's point 5, taken: chapter 1 reaches players first as a **stage
list with its comic**, with no walking region; the walk kit (the Plaza
refactor, the riskiest step) waits until players have tried the stages
and the fun is proven. The whole mode stays behind `STORY_ENABLED`, off in
production, until chapter 1 is done (section 0.5).

Each step is a PR or a few, mergeable alone, with the lane it will likely
take (`scripts/merge-lane.mjs` decides).

| Step | What                                                                                                                                                                                                                                              | Depends on     | Size            | Lane (likely)                  |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | --------------- | ------------------------------ |
| 0    | The owner approves the story, the decisions, the rewards, the mocks                                                                                                                                                                               |                |                 |                                |
| 0.5  | `STORY_ENABLED` (off unless set); `STORY_CONTENT` sent by the client; the server's release list; the "needs the new version" card (section 0.5)                                                                                                   | 0              | M               | FULL (the game server's rooms) |
| 1    | Story data, the migration (stages and claims, the `story` match kind for missions, account deletion), `/api/story/*`, the state read: PR #1446                                                                                                    | 0.5            | M               | FULL (a migration)             |
| 1b   | Friendship: its table, the three server-decided levels, its refs (section 2)                                                                                                                                                                      | 1              | S               | FULL (a migration)             |
| 2    | Stage rooms: the factory, star goals, `no-ult`, objective hints for Orb Rush and Crown Hill, court data for the arcade rules, Spire rooms with a story floor list; playable from a plain list                                                     | 1              | L               | FULL (the battle, rooms)       |
| 3    | The Keeper stage: the party rule, allies seated at the start, Cragmuff's story hint and tricks on cue, "Hold the Mountain" (section 3a)                                                                                                           | 2              | L               | FULL                           |
| 4    | The comic: panels from data, with chapter 1's comic                                                                                                                                                                                               | 0              | L               | FAST (its own screen)          |
| 5    | The world map with the chapter as a trail of stops, the Notebook (pages, stamps, clues), PLAY's tile, the Plaza gate, the mode color                                                                                                              | 1              | M               | FULL (shared UI tokens)        |
| 6    | Chapter 1's items (title, frame, stamp, Encore marks), six languages, README, balance runs (Expert, human-like, Hard; `raid-sim.ts` for T8); in an app build Apple approves; **chapter 1 ships as a stage list** when the owner turns the flag on | 2–5            | M               | FULL                           |
| 7    | Players try chapter 1: read its play (aggregates only: clears, stars, where people stop), adjust                                                                                                                                                  | 6              |                 |                                |
| 8    | Chapters 2–7 as stage lists, one App Store release each: `escort` (chapter 4), each Keeper's phase and story hint                                                                                                                                 | 6              | L each, falling | mixed                          |
| 9    | Pure moves: the walk kit out of `plaza-scene.ts`                                                                                                                                                                                                  | 7 (fun proven) | XL              | FAST (Plaza)                   |
| 10   | `WalkMap`: the Plaza walks on a map passed in                                                                                                                                                                                                     | 9              | M               | FULL (shared rules)            |
| 11   | The region scene and Stonewool Vale; quest log, bag, side quests, collectibles; then each chapter's region                                                                                                                                        | 10             | XL, then L each | FAST after step 10             |
| F    | Fawnfare's design, approved by the owner, then its rig (section 10): a session of its own, any time after 0                                                                                                                                       | 0              | L               | FAST until it is in a fight    |
| 12   | The finale: Fawnfare in its stages, the Octave's medley, the den, the Mythical-tier pieces (its root cavern with step 11)                                                                                                                         | 8, F           | L               | FULL                           |

Steps 0.5, 4 and F don't touch each other and can run at once. Step 3 is
the one most likely to need a second try (the allies must look clever and
not carry): give it a session at effort `high` (CLAUDE.md, "Model and
effort": a large change across the game server's match handling). Step 9
changes `plaza-scene.ts`: its session talks first to whoever has that file
open.

Rough total to chapter 1 in players' hands as a stage list: 22–30 PRs
(steps 0.5–6, counting the ally AI, the party rule and the version
gating). The walk kit and the first region are another 12–18. After that a
chapter is about 250 lines of words in six languages, eight stage rows, its
Keeper's phase and story hint, a few items of art, an App Store release,
and later a map.

## Risks

- **Every chapter is an App Store release.** Its words and comic are in the
  client, so a chapter waits for Apple's review and for players to update
  (section 0.5). Plan each chapter's release around the review time (not
  checked: how long Apple takes for this app).
- **The ally AI** is new work in seven raids, and every climax rests on
  it (section 3a). Measured per chapter before it ships.
- **The walk kit is a refactor of the Plaza's biggest file.** It is the
  step most likely to turn main red. Pure moves only, one job a PR, the
  Plaza's specs after each, as the code-health plan does it
  (docs/code-health-plan.md).
- **Words are the long pole.** Eight chapters at 250 lines in six
  languages is 12,000 lines to write and to look at on a 667×375 screen,
  plus the twin and friendship lines. Plan one review pass per chapter,
  not one per PR.
- **Art that doesn't exist:** eight region maps (in the Plaza's kit, plus
  each region's own props), Fawnfare, a den, nine frames, three pet looks,
  two Mythical-tier Look pieces. Costed in section 10.
- **Balance.** Eight stages a chapter against bots, for new players and for
  third stars. Each chapter needs its runs with the Expert, human-like and
  Hard bots.
- **Scope.** If the owner wants it smaller: chapters 1–3 and a cliffhanger
  first (the story works as "season one"), with the walk kit and the comic
  paid for once.
