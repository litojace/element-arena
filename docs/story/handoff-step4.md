# Story step 4 → the client: handoff

From the step-4 session (stage rooms on the game server), 19 Dec 2026, for
the session that builds the client side. Everything below is on main as of
`5168a7e` unless marked "#1461" (the allies' raid tricks, open when this was
written). The whole mode is behind `STORY_ENABLED` (server, off unless set;
production doesn't set it) and the client's `STORY_MODE_ON` /
`storyScreensAllowed()` (`apps/client/src/story/story-flag.ts`, in #1445).

## What the server does now

| PR    | What                                                                                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| #1451 | `packages/shared/src/story/`: `room-plan.ts` (a stage row → its room; `storyStageRequestSchema`), `allies.ts` (`STORY_ALLY`, `STORY_KEEPER`), `fight-facts.ts` (`StoryFightFacts`, `judgeStars`) |
| #1453 | Duel, 2v2, free-for-all and rockfall rooms; the `story-stage` socket event; the ally rule; win → stars → `arena_story_record_stage`                                                              |
| #1454 | Wave and elite stages as the one floor of a Spire room                                                                                                                                           |
| #1456 | The Keeper (T8): the party rule, "Hold the Mountain", the allies bait the charge                                                                                                                 |
| #1460 | A flaky test fixed (tests only)                                                                                                                                                                  |
| #1461 | The allies' raid tricks on cue (Terradon blocks, Wombolder rams)                                                                                                                                 |

Server files: `apps/server/src/handlers/story.ts` (the socket event),
`apps/server/src/story/story-room.ts` (the factory), `story-arena.ts` (the
story mixin over match, arcade, Spire and raid rooms; `storyRunOf`),
`story-run.ts` (what the room counts), `story-finish.ts` (saving the win),
`story-keeper.ts` (the Keeper's party rule, phase and hint by boss),
`apps/server/src/raid-story.ts` (the holding state, `RaidPartyRule`,
`RaidStoryPhase`, `RaidStoryHint`), `raid-story-cragmuff.ts` (chapter 1's
phase and the allies' moves).

## The wire, for the client

**Start a stage** (socket, ack callback, as `bot-match`):

```ts
request("story-stage", {
  stageId: "c1-t1", // a stage id from the catalog
  encore: false, // optional; open only once the stage has ★★★
  character: selected, // the fighter picked
  name, // display name, 1–20 chars
  content: STORY_CONTENT, // packages/shared/src/story/releases.ts
});
// reply: { ok: true, id, token, code } as any room; or { ok: false, error }
```

The schema refuses any other field (a client can't send stars or a result).
Refusals players can see, all in six languages under
`apps/client/src/i18n/areas/server/` (`server.story.*`): switch off, not
released, not opened in saved progress, app too old, Encore before three
stars, a guest, "Leave your current room first.", "This account already has
a room.", "This story stage isn't ready to play yet.".

After the reply the room is in `briefing` like a bot match: the client sends
`instructions-ready` and the countdown starts. Story bots are listed as
having read the briefing; the fight waits for the player alone.

**The result** (server → the player's sockets), once the room is finished:

```ts
socket.on("story-result", (r: {
  stageId: string; encore: boolean;
  status: "lost" | "saved" | "unavailable";
  stars: number;          // star bits this fight earned (bit 0 = clear)
  seconds: number;
  recorded?: { stars: number; added: number; encore: boolean; paid: StoryPayout[] };
}) => …);
```

A saved win also sends `account-changed` and `economy-changed`. Rematch is
refused in a story room ("Play the stage again from the story."): a replay
goes through `story-stage` again. `GET /api/story?content=<n>` (#1446) gives
the player's progress for the stage list.

**The room on screen** is the game's own: a story duel / 2v2 / FFA is a bot
match (`vsBot` set; the court is the stage's, sent in `court`), rockfall an
arcade room (`arcade` in the snapshot), waves and elite a Spire room
(`raid.spire`), the Keeper a raid room. So arena loading and match preload
(docs/match-preload.md) need nothing new: no new art, effect or texture is
drawn. Echoes are fighters with `echo: true`; allies are bots titled "Ally".

**The Keeper's phase**, in the raid state (`packages/shared/src/raid.ts`):

```ts
raid.story?: { holding: boolean; tries: number }
```

- `holding` true: Cragmuff can't be hit and doesn't attack; it walks to the
  north wall (800, 150). A `share` warning (the Shared Meteor) forms on it,
  radius 250 (twice the usual), `targetId` = the boss, falling 8 s after it
  forms; `sharers` on the warning is the raiders standing in it.
- `tries`: landings that missed the player (0, 1, 2…). The design's cues:
  at 1 the allies look at the player; at 2 or more the green "go here" arrow
  (`--tx-ok`, the raid's way-out arrow) points at the circle.
- The phase's server lines, English only for now (`raid.message`): "It
  isn't looking at you anymore.", "It lands on them. They stand, and it
  forms again.", "Cragmuff sits down." (the stage's end); the allies' lines
  "Terradon: Mm. Got it.", "Wombolder: Pillar! Mine!" (#1461).

## Decided (with the lead), so the client follows them

- **Ally rule:** foes pick an ally a third as often; dizzy 6 s at 0 health,
  then up at half health (no revive); 50% damage; allies play at Hard.
- **Keeper:** health ×1.7 the solo raid's on the trail, ×1 in the Encore,
  which is harder by being a two-person party's health and rhythm with no
  self-revive (`STORY_KEEPER`, with the measured table in its comment).
- **Stars:** the Keeper's ★3 counts the charges the player baited
  (`contributions[player].pillars`), not the team's.
- **Chapter 1 rows changed** by the balance runs: T3 waves 1, 2, 3; S1
  1, 1, 2, 2 (`chapters/c1.ts`; docs/story/03-chapter-1.md on
  `claude/story-design`, commit 9e68ff9).
- **A story stage files no match:** no match coins, no missions, no
  `recordActivity`; rewards only through `arena_story_record_stage`.

Balance numbers per stage are in the PRs (#1453, #1454, #1456, #1461) and the
raw Keeper runs on the data-only branch `claude/story-keeper-balance-data`
(never merged). The tool: `scripts/balance/story-stages.ts`
(`STORY_STAGE_OVERRIDE`, `STORY_ALLY_OVERRIDE`, `STORY_KEEPER_OVERRIDE`).

## What is left for the client

1. **PR E, the way in** (agreed with the comic session, #1445): after #1445
   merges, a new file `apps/client/src/story/story-stage-dev.ts`, dev builds
   only: `?story-stage=c1-t1` and `window.__storyStage.start(id, encore?)`,
   sending `story-stage` as `startAdventure` sends `bot-match`
   (`apps/client/src/lobby/menu.ts`) and showing `story-result` (a toast is
   enough). Wire it with one line at the end of `main.ts`, after the comic's,
   the same pattern: `if (import.meta.env.DEV) void import("./story/story-stage-dev").then(…)`
   (`tests/unit/story-comic.test.ts` checks the comic's line by regex; keep
   it). Don't chain the comic before the stage here: the stage-select step
   does that from the chapter's data (`openStoryComic(id)` resolves when read
   or skipped; it holds the Lobby's music meanwhile).
2. **The Keeper's phase on screen:** a "Holding" state on the boss bar when
   `raid.story.holding`; the circle's pips from `sharers` (+1 for Cragmuff);
   the allies' look at `tries` 1; the answer arrow at `tries` ≥ 2; the dust
   when it lands (Reduce motion: no shake, the dust a still frame; effects
   fade in and out, CLAUDE.md). Battle UI writes through `hud-dom.ts`; run
   `battle-style-budget.spec.ts` and `match-nothing-loads.spec.ts`.
3. **Lines in six languages:** the phase's and the allies' lines above, and
   the story room's names ("<Champion> Echo", the "Ally" title), which are
   English server strings today. A client lookup like the Spire's
   (`spireServerLine`) or line keys sent by the server.
4. **The no-ultimate stage (T2):** the server keeps the meter at 0; the
   design wants a hush mark on the ultimate button and the stage card saying
   why. The plan has `noUltimate`; the client has nothing yet.
5. **Not built on the server either:** escort stages (chapter 4 and the
   finale), other Keepers' phases, the `story` activity kind for missions and
   replay XP (needs a migration), friendship.

## Tests to keep green

`tests/integration/story-stages.test.ts` (24 with #1461),
`tests/unit/story-room-plan.test.ts`, `tests/unit/story-goals.test.ts`,
`tests/unit/bot-target-weight.test.ts`, `tests/integration/story-routes.test.ts`,
`tests/integration/story-storage.test.ts`.
