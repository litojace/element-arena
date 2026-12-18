# Story mode: what has to be built

For the build sessions that come after the owner approves the design. It
names the modules each part extends, as they are on main at `29cdd54`
(18 Dec 2026), gives a rough size, and proposes an order. Sizes are rough:
S is one small PR, M one or two, L three to five, XL more.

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

## 1. Story data (shared)

`packages/shared/src/story/`, one file per job, each under the 1,500-line
cap for new files (`tests/unit/file-size-cap.test.ts`):

- `chapters.ts`: the eight chapters: id, element, Keeper (`RaidBossId`),
  region id, leads (`CharacterId[]`), what opens it.
- `stages.ts`: every stage as a row: id, chapter, kind (`duel`, `teams`,
  `waves`, `rule`, `elite`, `keeper`), court, opponents, bot level, rules,
  allies, three star goals as data (`{ kind: "under", seconds: 90 }`,
  `{ kind: "no-ultimate" }`, `{ kind: "champion-of", ids: [...] }`…).
- `quests.ts`: main and side quests as steps (`talk`, `reach`, `find`,
  `carry`, `stage`), each naming what must be done before it.
- `rewards.ts`: every reward as a row with its ledger ref (the one table
  the database is seeded from, as `SPIRE_REWARDS` is).
- `regions/<id>.ts`: each map as data (section 5).
- `progress.ts`: the progress a client is sent, and pure functions on it
  (what is open, how many stars, what the next step is).

Ids are stable strings (`c1-t3`, `c1-sq2`, `c1-amber-5`): saved progress
points at them, so they are never renamed, as the raid boss ids never are.

Tests: every reward ref is unique; the totals equal 05-rewards.md's; every
quest step's prerequisite exists; every stage's court and champions exist;
the database's reward rows equal `rewards.ts` (an integration test, as
`tests/integration/plaza-rewards.test.ts` does for the Plaza).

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

Tables (all keyed by player; row-level security as the Spire's tables
have):

| Table                 | Key                   | Holds                                                                                                         |
| --------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `arena_story_stages`  | (player_id, stage_id) | `stars` as three bits, best time, first-clear time                                                            |
| `arena_story_steps`   | (player_id, quest_id) | the step reached; done-at                                                                                     |
| `arena_story_found`   | (player_id, item_id)  | collectibles found, Notebook pages opened                                                                     |
| `arena_story_claims`  | (player_id, ref)      | one row per reward ever paid: the first guard                                                                 |
| `arena_story_friends` | (player_id, champion) | friendship level                                                                                              |
| `arena_story_rewards` | (ref)                 | the reward rows, seeded from `rewards.ts`: kind (coins, xp, shards, title, item, pet-skin, den), amount, item |

Refs, so a replay can never pay again: `stage:c1-t3` (first clear),
`chest:c1:20` (a star chest), `quest:c1-sq2`, `set:c1` (all collectibles),
`friend:wombolder:3`, `story:finale`, `story:all-sets`. One ref, one claim
row, one ledger row.

Functions:

- `arena_record_story_stage(p jsonb)`: called by the game server with the
  service role when a stage room ends, as `arena_record_spire_floor` is. It
  ors the new star bits into the row, then for every reward ref now due
  (first clear, any chest whose star count is reached) inserts the claim
  and pays. Stars only ever go up.
- `arena_story_step(quest text, step int)` and `arena_story_find(item
text)`: called through the game server with the player's own token (the
  client never calls Supabase: docs/hub-redesign/PLAN.md). The game server
  checks the step against `quests.ts` (is it the next one, are its
  prerequisites done, is its stage cleared) before the call; the function
  checks again that the row moves forward by one.
- `arena_story_state()`: everything the client needs to draw progress, in
  one read.

**What a walking step is worth, and why that is safe.** A stage is decided
on the server, so a stage's reward can't be faked. A step like "talk to
Pebble" or "find chip 5" is reported by the client. So no walking step
pays by itself more than a side quest's 30 coins, every one is paid once
per account, each must follow the one before it, and a side quest's last
step is checked against a cleared stage where it has one. The most a
tampered client can do is collect, early, the 1,470 coins of side quests
and collectibles (05-rewards.md) that the account could earn once anyway.

Deleting or exporting a player's data already covers every `arena_*` table
keyed by player; the migration's session checks the account-deletion
function lists the new tables (not checked here).

## 3. Stage rooms (server)

`apps/server/src/story/`: nothing added to `server.ts` beyond one
registration (it is capped at 3,522 lines).

- `story-room.ts`: `createStoryArena(code, stageId)`, the one factory. It
  reads the stage's row and builds a room the game already has:
  - duel, teams: `Arena`, with `BotBrain`s at the row's level, as the
    "bot-match" event in `handlers/new-room.ts` does;
  - a rule stage: `ArcadeArena`. Two small changes to
    `apps/server/src/arcade.ts`: let a caller name the court (it is always
    `conductor-ring` today) and skip the "this week's event" check for
    story rooms;
  - waves, elite: the Spire's wave runner. It lives inside the `SpireRules`
    mixin (`apps/server/src/spire.ts`) with the climb's blessings and
    checkpoints; the story needs the waves without the climb, so the wave
    runner is first moved out into its own module (a pure move, its own
    PR), then used by both;
  - the Keeper: `createRaidArena(code, boss, { variant: "story" })` beside
    today's `ascendant`.
- `story-goals.ts`: star goals judged from facts the arena already has or
  can count: time, health, downs, ultimates and skills cast, hazard hits,
  seconds in a ring, pillars broken, the champion picked. Pure functions,
  unit-tested.
- `story-allies.ts`: seats one or two champions beside the player, driven
  as a disconnected raider's champion already is (`RaidArena.standIn`), with
  a few scripted lines in the callout row and, in a Keeper's story phase,
  scripted walks.
- `handlers/story.ts`: the socket events (`story-stage`, `story-step`,
  `story-find`), by the pattern of `handlers/raid.ts`.
- New rules, as `MUTATORS` entries (`packages/shared/src/index.ts`, which
  is 4,014 lines under a 4,208 cap: the rule's logic goes in the
  simulation, only its name and line go in the table):
  - `no-ult`: the ultimate can't be cast, the meter doesn't fill, and the
    button shows a hush mark. Chapter 1.
  - `escort`: one more body on your team that enemies target and you keep
    alive (your pet's art, a lantern, a villager, Fawnfare). Chapter 2.
- The Keepers' story phases: seven, one per raid, each in that raid's own
  file (`raid.ts` for Cragmuff, `raid-tidewyrm.ts`…), each built from that
  raid's existing mechanics with a different target or timer (chapter 1:
  the Shared Meteor on the boss, 03-chapter-1.md). A shared "holding"
  state (can't be hit, doesn't attack) in `RaidArena`. Each has a unit test
  that the phase can't be failed and ends when the player joins in.

What a story stage is, to the rest of the game: a bot match. It pays no
match coins, moves no rank, gives 25 XP on a replay (`PVP_XP.bot`), and
pets' powers work in it (docs/pets.md: "only when no enemy is a person").
Whether it counts for the daily missions' "play" goals: to be decided with
the missions' rules open (not checked).

Fairness: every Keeper's story stage keeps the raid's honesty rules
(`tests/unit/raid-fairness.test.ts`): no hit without its warning.

## 4. Comic and dialogue (client)

`apps/client/src/story/comic/`, styles in
`apps/client/src/themes/poster/story.css`, every selector under
`:root[data-ui="poster"]`.

- A **panel** is a row: a layout (wide, close, split, full-colour), a
  backdrop (a region painting or a court's ground art), actors (who, pose,
  mood, facing, which slot; `"you"` for the player), bubbles (who, line
  key), lettered sound (text, colour token, tilt), a caption.
- **Actors are the game's rigs**, in the rig's own poses
  (`AnimationState`: idle, wave, hurt, victory, dash, the attacks) and
  moods (`Mood`: happy, hurt, dizzy, focus), in the player's own skin where
  the actor is "you". Each is painted once to pixels when the comic opens
  and placed as a picture: a canvas never gets an SVG image in a frame
  (CLAUDE.md, "Keeping battles smooth"; docs/network-performance.md,
  section 28). The stage rigs' painter (`animation/rig-raster.ts`) is the
  path.
- **Poster vocabulary it reuses:** the halftone (`--board-dots`), the ray
  burst (`play-modes.css`), ink panels, the lettering of the ultimate's
  name (`battle/ult-callout.ts`: heavy italic with a stroke in a colour).
  New: the panel frame, the bubble with its tail, lettered sound.
- **Colour by the rules:** bubbles are cream with ink words (words are ink
  or cream). A speaker's name tag takes its element token (`--el-*`), a
  Keeper's its roster colour. Lettered sound is cream with an ink edge and
  the element's colour as its hard shadow (filled with the element's
  colour it vanished on a panel of that colour: seen in the mock).
  **Skip** is not leaving (it is a panel's own close) and stays an ink
  block; **Next** is gold (what to press). Reply choices are ink blocks;
  the chosen one turns cream.
- **Vietnamese:** captions in Oswald, bubbles in Archivo, and a bubble's
  one-line name tag gets the room above its marks
  (`themes/poster/vietnamese.css`). Bubble text wraps; nothing is cut with
  "…".
- **Reading it:** a tap anywhere goes on; hold Skip to leave; a comic seen
  once can be read again from the Notebook. Reduce motion: panels cut in,
  no slide. Panels fade in; lettered sound never blinks.
- **Dialogue in the region** (a resident's two lines) is the same bubble
  drawn on the region's canvas, as the Plaza draws chat bubbles
  (`chat/bubble-text.ts`, `bubbleLines`).

Checks: a language spec per chapter at 667×375 in Spanish and Vietnamese
(`expectMarksWhole`, `tests/visual/clearance.ts`), `poster-contrast`, the
font-fallback check on every panel, and a spec that opening a comic
fetches and paints nothing after its first frame.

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
   and the day and night light. The Plaza imports them back. No behaviour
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
  clock, the region's Map, Emote, Dash and Jump stay where players know
  them.
- **Bag:** what a quest has you carrying (three letters, an amber plug).
  It is small on purpose: a row of at most six, no numbers, nothing to
  manage. Collectibles don't go in it; they go to the Notebook.
- **World Notebook** (vi: Sổ Tay Thế Giới): one spread per region. Pages
  opened by side quests (short lore, 60–90 words, with a drawing from the
  game's art), the region's collectibles as a row of eight, friendship
  with its two champions, its comics to read again, and the chapter's
  stamp. Opened from the world map and from the Lobby's Journey.

Colour: a done page's tick is `--tx-ok`; a new page's mark `--tx-new`;
coins on a reward line gold (`--tx-coin`). Locked pages are ink on ink
with a plain line saying what opens them.

## 7. World map (client)

A screen of the Raids and Spire family: PLAY's ray burst in the story's
colour, the masthead (`raid-masthead.ts`) with a red Back (leaving), the
gold kicker "STORY" and the title, and in the masthead's middle a switch:
**Map | Notebook**.

The map itself: one painted picture of the eight regions round the Spire,
each a medallion in its Keeper's colour (the roster colours:
`RAID_BOSSES[id].color`) with the Keeper's splash portrait
(`art/raid-splash/`), its stars (n/30), and a lock that says what opens
it. The selected region's card: the chapter's title, its leads, "Continue"
in gold. A mock:
[mockups/03-world-map-en.webp](mockups/03-world-map-en.webp).

**A colour for the mode.** The story has none yet (rule 3: pick a new
colour only for what has none, and say so). Proposed: `--mode-story`, a
leaf green (`#a6e06e`, near the Nature champions' own `#7fcf6a` and
`#9bd36a`), light like every mode colour, so ink goes on it. It is not
red, gold or cream, and it is no element's token, and it quietly matches
where the story ends. It is close in hue to `--tx-ok` (done, online), which
is a word colour on ink while this is a field under ink words; if the
owner finds them too close, the alternative is a parchment tan, which sits
near Practice's sand. The owner picks.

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
- **When it opens: level 7.** Features open one a level, "so each early
  level-up brings something new" (`feature-unlocks.ts`: Raids 2, Missions
  3, the Plaza 4, the Shop 5, Ranks 6). Story takes the next free level,
  7: 975 XP from a new account, a few sessions. The alternative is to open
  it with the Plaza at level 4, as "the Plaza and its gate"; that breaks
  one-a-level, so it is the owner's call.
- **The fountain.** One jet per chapter finished, in the Keeper's colour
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
until step 11 of the order below. Until its design is approved, every
picture shows it as a silhouette or a "?", as the mocks do.

**The items, and what each costs to make.** All are reward-only: rows the
Shop doesn't sell, granted by the story's functions (section 2).

| Item                                       | Count | Made in                                                                                                                                        | Also needs                                                                                                                                                                                                                                                              | Size    |
| ------------------------------------------ | ----: | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| The den, **Trailhead Camp**                |     1 | `apps/client/src/lobby-dens/dens/`, painted by `scripts/den-paint` and committed (`lobby-dens/painted/`), at the dens' line weight of 0.6      | A new unlock kind `story` in `packages/shared/src/lobby-dens.ts`; ownership beside `arena_dens_owned`; its name in six languages. The dearest den today is 3,500 coins, and "the dearer a den, the more there is to see and the more it moves", so this one should move | M       |
| Pet looks (Sproutling, Quillpup, Shellkin) |     3 | `apps/client/src/pets/pet-art.ts`, each with its accessory and, being Epic, its particles (the Sproutling's: "notes", which pets already have) | Rows in `PET_SKINS` that the Shop doesn't list; owned through `arena_pet_skins_owned`; a name and a line each in six languages                                                                                                                                          | S each  |
| Portrait frames                            |     9 | the frame scripts (`scripts/frame-art.mjs` and its kin)                                                                                        | Reward-only rows in `arena_shop_items`, as the level frames have                                                                                                                                                                                                        | S each  |
| The aura and the entrance (Mythical tier)  |     2 | the effects engine (`fx-engine.ts`), in `skins/`                                                                                               | The effect budget (`tests/visual/effect-budget.spec.ts`); fades, never blinks; Reduce motion                                                                                                                                                                            | M       |
| Chapter stamps                             |     8 | small marks in the Keepers' colours, with a gold state                                                                                         | A place on the player card (a small new thing: the game has no badge of this kind)                                                                                                                                                                                      | M, once |
| Comic portraits                            |    18 | painted by a script from the comic's rigs                                                                                                      | A place among the avatars (`packages/shared/src/avatars.ts`)                                                                                                                                                                                                            | S, once |
| Titles                                     |     9 | rows                                                                                                                                           | A source `"story"` in `packages/shared/src/title-tier.ts`; six languages                                                                                                                                                                                                | S, once |

## Order

Each step is a PR or a few, mergeable alone, with the lane it will likely
take (`scripts/merge-lane.mjs` decides).

| Step | What                                                                                                        | Depends on | Size            | Lane (likely)                      |
| ---- | ----------------------------------------------------------------------------------------------------------- | ---------- | --------------- | ---------------------------------- |
| 0    | The owner approves the story, the two decisions, the rewards, the mocks                                     |            |                 |                                    |
| 1    | Pure moves: the walk kit out of `plaza-scene.ts`; the wave runner out of `spire.ts`                         | 0          | L               | FAST (Plaza) / FULL (server rooms) |
| 2    | `WalkMap`: the Plaza walks on a map passed in                                                               | 1          | M               | FULL (shared rules)                |
| 3    | Story data, the migration, `/api/story/*`, the state read                                                   | 0          | M               | FULL (a migration)                 |
| 4    | Stage rooms: factory, goals, allies, `no-ult`; stages playable from a plain list                            | 1, 3       | L               | FULL (the battle, rooms)           |
| 5    | The comic: panels from data, with chapter 1's opening                                                       | 0          | L               | FAST (its own screen)              |
| 6    | The region scene and Stonewool Vale; quest log, bag                                                         | 2, 3       | XL              | FAST after step 2                  |
| 7    | The world map, the Notebook, the Plaza gate, PLAY's tile, the mode colour                                   | 3          | M               | FULL (shared UI tokens)            |
| 8    | Cragmuff's `story` variant and "Hold the Mountain"                                                          | 4          | M               | FULL                               |
| 9    | Chapter 1's items (title, frame, stamp), README, six languages, balance runs; **chapter 1 ships**           | 4–8        | M               | FULL                               |
| 10   | Chapter 2 (`escort`, the tide), then chapters 3–7 as content, one at a time                                 | 9          | L each, falling | mixed                              |
| F    | Fawnfare's design, approved by the owner, then its rig (section 10): a session of its own, any time after 0 | 0          | L               | FAST until it is in a fight        |
| 11   | The finale: the root cavern, Fawnfare in its stages, the Octave, the den, the Mythical-tier pieces          | 10, F      | L               | FULL                               |

Steps 1, 3 and 5 don't touch each other and can run at once in three
sessions. Step 1 changes `plaza-scene.ts` and `spire.ts`: its session
talks first to whoever has those files open (on 18 Dec: nobody; the five
open PRs are #1426, #1424, #1421, #1401 and #1185, none in them).

Rough total to chapter 1 in players' hands: 20–30 PRs. After it, a chapter
is a map, about 250 lines of words in six languages, ten stage rows, a
story phase in one raid's file, and three or four items of art.

## Risks

- **The walk kit is a refactor of the Plaza's biggest file.** It is the
  step most likely to turn main red. Pure moves only, one job a PR, the
  Plaza's specs after each, as the code-health plan does it
  (docs/code-health-plan.md).
- **Words are the long pole.** Eight chapters at 250 lines in six
  languages is 12,000 lines to write and to look at on a 667×375 screen.
- **Art that doesn't exist:** eight region maps (in the Plaza's kit, plus
  each region's own props), Fawnfare, a den, nine frames, three pet looks,
  two Mythical-tier Look pieces. Costed in section 10.
- **Balance.** Ten stages a chapter against bots, for new players and for
  third stars. Each chapter needs its runs with the Expert, human-like and
  Hard bots.
- **Scope.** If the owner wants it smaller: chapters 1–3 and a cliffhanger
  first (the story works as "season one"), with the walk kit and the comic
  paid for once.
