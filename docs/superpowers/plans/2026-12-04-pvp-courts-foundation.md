# PvP Courts, Step 1: Foundation. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give PvP matches the plumbing that the redesigned and new courts need. Each match sends its court layout in the match state, so new clients draw and predict from it. Rooms that hold an old build fall back to today's courts. Fighters spawn by player count, the court is a random draw that never repeats the room's last court, and a phone's camera scrolls past the court's walls the way a raid's does. This step changes no court's walls or hazards.

**Architecture:**

- Shared rules gain:
  - per-court spawn zones;
  - a `CourtLayout` type (walls, shifting wall, hazards);
  - a layout-based `wallsAt`;
  - `LEGACY_ARENAS`, a frozen copy of today's four PvP courts.
- The server picks spawns in a new pure module (`apps/server/src/spawns.ts`) and draws the court with `drawCourt`. It sends `court` and `rushGoals` in the snapshot only when every seated human's client sent the capability `courts: 1`.
- The client reads `state.court ?? ARENAS[state.arena]` everywhere it reads walls or hazards today.
- The phone follow camera borrows the raid camera's overscroll and control apron. Each court gets one plain painted surround canvas under its stands, apron and beyond pictures.

**Tech Stack:** TypeScript, Phaser 3 (client), Socket.IO, Vitest (unit), Playwright (visual).

**Spec:** `docs/superpowers/specs/2026-12-04-pvp-courts-redesign-design.md`.

## Global Constraints

- **Branch.** Do the work on `claude/festive-lamport-dpwmav` only after PR #891 has merged and the branch has restarted from `origin/main`. Until then, commit on a local branch and push nothing, because a push would join #891.
- **Ids.** The old ids `classic`, `tide-pools`, `ember-forge` and `shifting-ruins` stay. `ARENA_ROTATION` stays these four in this step.
- **Out of scope.** Raids, Spire, Plaza and arcade behave exactly as before. Grumblecrag keeps reading `OBSTACLES` by index.
- **Tests stay fixed.** An `Arena` built without `rotateArenas` keeps today's spawns and Classic, so existing tests don't move.
- **Capability.** The capability flag is `courts: 1` in the Socket.IO handshake `auth`. Bots count as capable.
- **Legacy rooms.** A legacy room uses `LEGACY_ARENAS`, today's fixed spawns (`260/1340`, teams `330/570`, `FFA_SPAWNS`) and the static `rushGoals(mode)`. It sends no `court` and no `rushGoals`.
- **Spawn spacing.** Spawn zones follow half-turn symmetry about (800, 450). `minApart` (opponents only): duel 1000, teams 800, ffa 520. Up to 12 jittered tries, then the zone's fallback point.
- **Camera.** The overscroll is `RAID_OVERSCROLL` (120 world px) at the left, right and bottom only. The top keeps today's stands, plus the `COURT_BEYOND` limit. The control apron is `apronFor(sides, zoom)` from `raid-camera.ts`.
- **Surround size.** `COURT_SURROUND = 600` world px past the left and right walls and below the apron. Bake it at density 0.5.
- **Project rules.**
  - Poster theme only.
  - Never `@media (prefers-reduced-motion)`.
  - No layout reads per frame. Measure control sides once, as `measureRaidControls` does.
  - Run Prettier on changed files only.
  - No model ids in commits.
  - Commit footer:
    ```
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01GGURqRdTjE4U8iQRrqxX9k
    ```
- **Words.** No new player-facing words in this step. The briefing tip stays the English `ARENAS[id].tip`; the six-language tips come with step 2.

## Review Focus

1. **A player reconnecting with an old build into a non-legacy room mid-match.** The court was chosen at `start()`. Expect no crash: the old client reads `ARENAS[state.arena]`, which still exists for the four ids. Test: the Task 1 integration test reconnects a socket without `courts` and asserts it still gets snapshots.
2. **FFA with 2 or 3 players, and 2v2 down to one player a side.** Expect no two fighters in one zone, a diagonal pair for 2, and one empty corner for 3. Tests are in Task 2.
3. **A spawn zone overlapping a wall or hazard on any rotation court.** Expect every zone point to be clear of `wallsAt(layout, 0)` grown by the fighter radius, and outside every hazard radius. Test: Task 2, "zones are clear on every court".
4. **The camera at a corner on a phone with a wide skill column (667×375).** Expect the fighter clear of the controls and nothing unpainted on screen. Tests: Task 4 unit and visual.
5. **A watcher (spectator) on an old build.** Watchers are not checked for capability. In this step the layouts are identical, so the only difference is that an old watcher sees the static FFA goals while the room uses shuffled ones. That is accepted and noted in the PR. Step 2 must count watchers or keep showing them correct art; record this as an open item in the spec.

---

### Task 1: Court layout in state, legacy fallback, capability

**Files:**

- Modify:
  - `packages/shared/src/index.ts` (ArenaDef ~4817, ARENAS ~4843, `obstaclesAt` ~4960, Snapshot ~3318)
  - `apps/server/src/simulation.ts` (fields ~358, `start()` ~614, `courtWalls` ~2611, ~2621, snapshot ~4590–4622)
  - `apps/server/src/bot.ts:1629`
  - `apps/server/src/server.ts` (~826, 2322, 3033, 3296, 3414)
  - `apps/client/src/main.ts` (747, 1311, 2452, 4919, 4933, 5280, 5360, 5479, 8818, 9484, 9563, 10870)
- Create: `apps/client/src/networking/client-caps.ts`
- Test:
  - `tests/unit/arenas.test.ts`
  - new `tests/unit/court-layout.test.ts`
  - `tests/integration/` (new `court-capability.test.ts`, following the socket setup used by the existing integration tests)

**Interfaces:**

- Produces, in `@arena/shared`:
  - `interface CourtLayout { obstacles: Rect[]; shifting?: ArenaDef["shifting"]; hazards: Hazard[] }`
  - `const LEGACY_ARENAS: Record<"classic"|"tide-pools"|"ember-forge"|"shifting-ruins", ArenaDef>`: a deep-frozen structural copy of today's four.
  - `function wallsAt(layout: CourtLayout, t: number): Rect[]`: today's `obstaclesAt` logic, with the with-centre list cached in a `WeakMap<CourtLayout, Rect[]>`.
  - `obstaclesAt(id, t)` keeps its signature and delegates to `wallsAt(ARENAS[id ?? "classic"] ?? ARENAS.classic, t)`.
  - `function layoutOf(s: { arena?: ArenaId | string; court?: CourtLayout }): CourtLayout`: returns `s.court`, else `ARENAS[s.arena]`, else `ARENAS.classic`. An unknown id never throws.
  - `shiftingUp` and `shiftingRisesIn` accept `CourtLayout`; today's `ArenaDef` arguments still type-check.
  - On `Snapshot`: `court?: CourtLayout` and `rushGoals?: Vec[]`.
- Produces, on the server:
  - `Arena.courtsCapable: (id: string) => boolean`, defaulting to `() => true`.
  - `Arena.legacyCourts: boolean`, set in `start()`.
  - `Arena.layout(): CourtLayout`: the `LEGACY_ARENAS` entry when legacy and the id is one of the four, else `ARENAS[arenaId]`.
- Produces, on the client: `CLIENT_CAPS = { courts: 1 } as const`.

- [ ] **Step 1: Write failing unit tests in `tests/unit/court-layout.test.ts`.**
  - `layoutOf({ arena: "neon-rooftop" as never })` returns `ARENAS.classic`.
  - `layoutOf({ arena: "classic", court: X })` returns `X`.
  - `wallsAt(ARENAS["shifting-ruins"], 0)` has length 5, and `wallsAt(ARENAS["shifting-ruins"], 8)` has length 4. Mirror the existing cycle in `arenas.test.ts`.
  - `wallsAt` returns the same array object on repeated calls (cache).
  - `LEGACY_ARENAS[id]` deep-equals `ARENAS[id]` for all four ids in this step, and `Object.isFrozen(LEGACY_ARENAS.classic.obstacles)` is true.
- [ ] **Step 2: Write failing simulation tests in `tests/unit/arenas.test.ts`.**
  - **"sends its court only when every seat can read it."**
    - Build an `Arena`, set `rotateArenas = true`, add "one" and "two", set `courtsCapable = (id) => id !== "two"`, call `start()`.
    - Expect `legacyCourts` true, `snapshot().court` undefined and `snapshot().rushGoals` undefined.
    - Then set `courtsCapable = () => true` and call `start()` again.
    - Expect `snapshot().court` to deep-equal the walls, shifting wall and hazards of `ARENAS[arena.arenaId]`.
  - **"a bot never makes a room legacy."** Seat "b" as a bot (`arena.bots.set`) with `courtsCapable = (id) => id === "one"`, then `start()`. Expect `legacyCourts` false: bots are always capable, so the hook is checked only for humans. Implement this as `this.bots.has(id) || this.courtsCapable(id)`.
- [ ] **Step 3: Run the tests and see them fail.** Run `npx vitest run tests/unit/court-layout.test.ts tests/unit/arenas.test.ts`. Expect failures on the missing exports and fields.
- [ ] **Step 4: Implement the shared parts.** Add `CourtLayout`, `LEGACY_ARENAS`, `wallsAt`, `layoutOf` and the Snapshot fields in `packages/shared/src/index.ts`. Build `LEGACY_ARENAS` with `structuredClone`, then a recursive `Object.freeze`. It must never share arrays with `ARENAS`, because step 2 edits `ARENAS` in place.
- [ ] **Step 5: Implement the server side.**
  - **`start()`.** Compute `legacyCourts` as `this.rotateArenas && !this.practice && this.players.some((p) => !this.bots.has(p.id) && !this.courtsCapable(p.id))`.
  - **Walls and hazards.** `courtWalls()` returns `wallsAt(this.layout(), this.arenaTime())`. The hazard code at ~2621 reads `this.layout().hazards`, and so does `bot.ts:1629` (`arena.layout().hazards`).
  - **Snapshot.** Add `court` when `this.rotateArenas && !this.legacyCourts && !this.raid`, built once per `start()` and reused, so snapshot deltas see no change after the keyframe.
  - **`server.ts`.**
    - Read `socket.data.courts = (socket.handshake.auth as { courts?: unknown } | undefined)?.courts === 1` next to `snapshotDelta` (~2322).
    - Add `enableCourts(arena)`, which sets `arena.rotateArenas = true` and `arena.courtsCapable = (id) => io.sockets.sockets.get(id)?.data.courts === true`.
    - Call it at each of the four sites that set `rotateArenas = true` today.
- [ ] **Step 6: Implement the client side.**
  - Create `client-caps.ts`. Spread `CLIENT_CAPS` into the socket `auth` at `main.ts:747`.
  - Replace the `ARENAS[state.arena ?? "classic"]` and `obstaclesAt(state.arena, …)` reads at the listed lines with `layoutOf(state)`. That covers walls and hazards: `prepareBattlePrediction`, `hazardBurst`, `drawArenaLive` and the hazard markers.
  - Keep `.name` and `.tip` reads on `ARENAS[...]`, with an `?? ARENAS.classic` fallback so an unknown id can't throw.
  - `drawArenaLive` takes a `CourtLayout` in place of the `ArenaId` it reads walls from. Keep its id parameter for art.
- [ ] **Step 7: Write a failing integration test, `tests/integration/court-capability.test.ts`.**
  - Socket A connects with `auth: { courts: 1, delta: 1 }` and socket B with `auth: { delta: 1 }`. They play a quick duel against each other. The first `state` has no `court`.
  - Two sockets that both send `courts: 1` get a `state` with `court.obstacles` of length ≥ 4 (any of the four layouts).
  - Review Focus 1: after the capable pair's match starts, disconnect one and reconnect it without `courts`. It still receives `state` or `state-delta` messages and its server-side seat is kept.
  - Copy the room setup from the nearest existing integration test that starts a duel between two sockets. Find it with `grep -l "state-delta\|quick" tests/integration/*.ts`.
- [ ] **Step 8: Run the tests and see them pass.** Run `npx vitest run tests/unit/court-layout.test.ts tests/unit/arenas.test.ts tests/integration/court-capability.test.ts`, then `npm run -s typecheck`. Expect all PASS and no type errors.
- [ ] **Step 9: Commit.** Use the message `PvP courts: send the court layout in the match state; old builds play today's courts`.

### Task 2: Smart spawns and Orb Rush goals in state

**Files:**

- Modify:
  - `packages/shared/src/index.ts` (ArenaDef: `spawns`; the four PvP entries)
  - `apps/server/src/simulation.ts` (`resetRound` spawn block ~690–712; Orb Rush goal reads ~4428 and ~4439; snapshot)
  - `apps/client/src/main.ts:9744`
- Create: `apps/server/src/spawns.ts`
- Test: new `tests/unit/spawns.test.ts`, plus `tests/unit/arenas.test.ts`

**Interfaces:**

- Consumes: `CourtLayout`, `Arena.legacyCourts` and `Arena.layout()` from Task 1.
- Produces, in shared:
  - `type SpawnZones = [tl: Rect, tr: Rect, br: Rect, bl: Rect]`
  - `ArenaDef.spawns?: SpawnZones`
  - `const PVP_SPAWNS: SpawnZones = [{x:120,y:110,w:260,h:200}, {x:1220,y:110,w:260,h:200}, {x:1220,y:590,w:260,h:200}, {x:120,y:590,w:260,h:200}]`, set on all four rotation courts
  - `const CORNER_GOALS: [Vec, Vec, Vec, Vec] = [{x:130,y:130}, {x:1470,y:130}, {x:1470,y:770}, {x:130,y:770}]`, in TL, TR, BR, BL order
- Produces, in `spawns.ts`:
  - `interface SpawnPlan { spots: Map<string, Vec>; corners: Map<number, 0|1|2|3> }`, with `corners` holding side → corner index, for ffa
  - `function planSpawns(zones: SpawnZones, layout: CourtLayout, mode: MatchMode, fighters: { id: string; side: number }[], random: () => number): SpawnPlan`
  - `const MIN_APART = { duel: 1000, teams: 800, ffa: 520 }`
  - `function fallbackPoint(zone: Rect): Vec`: the zone's corner farthest from (800, 450), moved 40 toward the centre on each axis.
  - `function rushGoalsFor(mode, plan): Vec[]`: ffa returns `CORNER_GOALS[corners.get(side)]` per side; other modes return `rushGoals(mode)`.

- [ ] **Step 1: Write failing tests in `tests/unit/spawns.test.ts`.** Seed `random` with a small LCG and loop each test over 200 seeds.
  - **"duel: a diagonal pair, side 0 on the left."** Corners are {TL,BR} or {TR,BL}. Side 0's x < 800 and side 1's x > 800. The distance is ≥ 1000 on every seed: the second fighter's `fallbackPoint` is more than 1140 from any point in the opposite zone.
  - **"2v2: each team on its own side, one top one bottom."** Side 0 has both x < 800, one y < 450 and one y > 450. Side 1 is the mirror.
  - **"ffa 4: every corner used once."**
  - **"ffa 3: three distinct corners, the empty one varies across seeds."** All 4 corners appear empty at least once over 200 seeds.
  - **"ffa 2: a diagonal pair."**
  - **"2v2 with one fighter left on a side."** That fighter still spawns on its own side.
  - **"zones are clear on every court."** For every id in `ARENA_ROTATION`, take the 4 zone corners, the 4 `fallbackPoint`s and 500 random points inside the zones. Each is ≥ 30 px (fighter radius) from every rect in `wallsAt(layout, 0)` and from `wallsAt(layout, 1e6)`, and outside every hazard's `radius + 30`.
  - **"zones are half-turn symmetric."** `zones[0]` maps to `zones[2]` and `zones[1]` to `zones[3]` under (x,y) → (1600−x−w, 900−y−h).
  - **"ffa goals follow the corners."** Each side's `rushGoalsFor` goal is the `CORNER_GOALS` entry of that side's corner.
- [ ] **Step 2: Write failing simulation tests in `tests/unit/arenas.test.ts`.**
  - **"without rotateArenas spawns stay where they always were."** A duel starts at (260,450) and (1340,450).
  - **"a court room re-draws spawns each round."** With `rotateArenas`, a duel's two rounds give different spot pairs for at least one of 20 seeds (`new Arena("seed"+i)`).
  - **"a legacy room keeps fixed spawns and sends no rushGoals."**
  - **"an Orb Rush ffa court room sends rushGoals matching its spawn corners."**
- [ ] **Step 3: Run the tests and see them fail.** Run `npx vitest run tests/unit/spawns.test.ts tests/unit/arenas.test.ts`. Expect FAIL.
- [ ] **Step 4: Implement `planSpawns`.**
  - **Corner choice.**
    - Duel and ffa with 2: a random diagonal. Side 0 takes the left corner of the pair.
    - Teams: side 0 gets TL and BL, side 1 gets TR and BR, with a random swap of top and bottom per team.
    - Ffa with 3 or 4: a Fisher–Yates shuffle of the 4 corners. Side _i_ gets `shuffled[i]`.
  - **Points.** Place fighters in seat order. Each takes a uniform point in its zone, re-tried up to 12 times until it is ≥ `MIN_APART[mode]` from every opponent placed so far, then `fallbackPoint`.
  - **Facing.** Keep today's rule in `resetRound`: facing the centre in ffa, otherwise 0 or π by side. For duel and teams, use `atan2` toward (800, 450) as in ffa, because diagonal spawns no longer face straight across.
- [ ] **Step 5: Wire it into the simulation.**
  - **`resetRound`.** When `this.rotateArenas && !this.practice && !this.legacyCourts && this.layout()` has `spawns`, call `planSpawns(..., this.random)` and store the plan. Otherwise keep today's spawn block unchanged.
  - **Orb Rush.** `this.rushGoals` is set from `rushGoalsFor`, or from `rushGoals(this.mode)` on the fixed path. The reads at ~4428 and ~4439 use it.
  - **Snapshot.** Add `rushGoals` to the snapshot under the same condition as `court`.
  - **Client.** `main.ts:9744` uses `state.rushGoals ?? rushGoals(state.mode)`.
- [ ] **Step 6: Run the tests and see them pass.** Run `npx vitest run tests/unit/spawns.test.ts tests/unit/arenas.test.ts tests/unit/mutators.test.ts`, then `npm run -s typecheck`. Expect PASS.
- [ ] **Step 7: Commit.** Use the message `PvP courts: spawn by player count in the court's corners`.

### Task 3: A random court that never repeats

**Files:**

- Modify:
  - `apps/server/src/simulation.ts` (`start()` ~614–619; field `arenaTurn` ~361)
  - `packages/shared/src/index.ts` (next to `ARENA_ROTATION`)
- Test: `tests/unit/arenas.test.ts` (replace "rotates through every arena, one per match")

**Interfaces:**

- Produces: `function drawCourt(pool: readonly ArenaId[], last: ArenaId | undefined, random: () => number): ArenaId`, in shared. It is a uniform pick from `pool` without `last`, or `pool[0]` when the pool has one entry.
- Replaces the field `arenaTurn` with `private lastCourt?: ArenaId`.

- [ ] **Step 1: Write failing tests.**
  - **"drawCourt never repeats the last court and reaches every other."** Over 2000 draws with a seeded random, the result is never `last`. Every other id appears at least once.
  - **"a room never plays the same court twice in a row, and sees all four within 40 matches."** Use `rotateArenas = true` and call `start()` 40 times.
  - **"calm and practice still play Classic."**
- [ ] **Step 2: Run the tests and see them fail.** Run `npx vitest run tests/unit/arenas.test.ts`. Expect FAIL on `drawCourt`.
- [ ] **Step 3: Implement it.** `drawCourt` goes in shared. `start()` sets `this.arenaId = drawCourt(ARENA_ROTATION, this.lastCourt, this.random); this.lastCourt = this.arenaId`.
- [ ] **Step 4: Run the tests and see them pass.** Run `npx vitest run tests/unit/arenas.test.ts`. Expect PASS.
- [ ] **Step 5: Commit.** Use the message `PvP courts: a random court each match, never the last one again`.

### Task 4: A phone camera that scrolls past the walls, over a painted surround

**Files:**

- Modify:
  - `apps/client/src/follow-camera.ts` (`update`, lines ~25–95)
  - `apps/client/src/raid-camera.ts` (export `apronFor`; `ControlSides` already exported)
  - `apps/client/src/arena-courts.ts` (new `COURT_SURROUND`, `paintCourtSurround`)
  - `apps/client/src/battle-kit.ts` (re-export both)
  - `apps/client/src/main.ts` (follow-camera call ~9262–9298; `showArena` surround image near the `court-beyond-` bake ~7444)
- Test:
  - `tests/unit/follow-camera.test.ts`
  - `tests/visual/court-apron.spec.ts`

**Interfaces:**

- Consumes: `apronFor(sides: ControlSides, zoom: number): ControlSides`, `RAID_OVERSCROLL`, and `measureRaidControls()` (main.ts:976, cached in `raidControlSides`).
- Produces:
  - `FollowCamera.update(..., coveredLimit = Infinity, sides?: ControlSides)`, with one new trailing parameter. When `sides` is given:
    - x is clamped to `[halfW − apron.left/zoomX − RAID_OVERSCROLL, 1600 − halfW + apron.right/zoomX + RAID_OVERSCROLL]`, where `apron = apronFor(sides, zoomX)`;
    - the bottom limit becomes `900 + bottom − halfH + RAID_OVERSCROLL`;
    - the top is unchanged.
    - The target x also shifts so the focus fighter sits inside `clearBand`. Copy raid-camera's `clearBand` logic: export it and reuse it, don't duplicate it.
  - Without `sides`, behaviour is exactly today's, so desktop, spectating and the whole-court fit don't change.
  - `COURT_SURROUND = 600` and `paintCourtSurround(c: Ctx, id: CourtId)`. It paints a canvas of world size `(1600 + 2·COURT_SURROUND) × (STANDS + COURT_BEYOND + 900 + COURT_APRON + COURT_SURROUND)`, with origin at world (−COURT_SURROUND, −STANDS − COURT_BEYOND), at 0.5 density.
  - The surround's look is plain: each court's ground colours from its `STONE`/floor palette, a soft vertical gradient and sparse texture specks, seeded. Step 2 replaces it with real worlds.

- [ ] **Step 1: Write failing unit tests in `tests/unit/follow-camera.test.ts`.** Use a 667×375 landscape view, `sides = { left: 150, right: 230 }`, and compute screen positions as `(fx − view.x)·zoomX + width/2` (same for y).
  - **"a fighter at the right wall stands clear of the skill column."** Focus at (1580, 450). The fighter's screen x + 30·zoom ≤ `width − sides.right`.
  - **"a fighter in the bottom-right corner stands clear."** Focus at (1580, 880). Same as above, and the fighter's screen y is ≥ 30·zoom above the screen's bottom.
  - **"never shows past the painted surround."** For focus points at all four corners and zooms 1.2 and 1.65, the view's world rect stays inside x ∈ [−600, 2200] and y ≤ 900 + 96 + 600.
  - **"without sides it is today's camera."** Same inputs, `sides` undefined. The result equals a recorded call with today's arguments (x clamped to [halfW, 1600−halfW]).
- [ ] **Step 2: Run the tests and see them fail.** Run `npx vitest run tests/unit/follow-camera.test.ts`. Expect FAIL.
- [ ] **Step 3: Implement the camera.** In `follow-camera.ts`, export `clearBand` and `apronFor` from `raid-camera.ts` and use them.
- [ ] **Step 4: Run the tests and see them pass.** Run `npx vitest run tests/unit/follow-camera.test.ts tests/unit/raid-camera.test.ts tests/unit/camera-clear.test.ts`. Expect PASS.
- [ ] **Step 5: Wire it into `main.ts`.**
  - **Camera.** Pass `raidControlSides ??= measureRaidControls()` as `sides` to the follow camera when `touch.enabled && landscape && this.activeCourt && !this.courtRaid && !ringside`.
  - **Surround picture.** In `showArena`, bake `court-surround-${court}` once per court, as `court-beyond-` is baked, at depth −11 and `setScale(2)` for the 0.5 density. Show it with the stands.
  - **Hide it.** Raid, Spire and arcade must hide it. Mirror the `courtAprons` visibility code.
- [ ] **Step 6: Update and add visual tests in `tests/visual/court-apron.spec.ts`.**
  - **Bottom-edge test.** The existing bound `expect(geometry.bottom).toBeLessThanOrEqual(996.1)` becomes `≤ 996.1 + 120`. Add an assertion that a visible `courtSurrounds` image covers `worldView`.
  - **New test, "phone camera keeps a corner fighter clear of the controls at W×H."**
    - Sizes: 667×375, 844×390 and 852×393. Courts: all 4.
    - Set `me` to (1560, 860), then to (40, 860) and (1560, 40), with `__push()`.
    - Poll until `activeCourt` matches, then `await settle(page)`.
    - Assert the fighter's screen rect does not intersect any visible `.touch-buttons button` or the joystick's box.
    - Assert `worldView` lies inside the surround's world rect.
    - Take a `snap()` for each.
- [ ] **Step 7: Run the visual tests.** Run `PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx playwright test --config tests/visual/playwright.config.ts tests/visual/court-apron.spec.ts --trace off --workers=2 --reporter=line`. Expect all passed.
  - Then break the control apron on purpose (pass `undefined` as `sides`), run `pkill -f tests/visual/vite.config`, and check the corner test fails. Restore the fix.
- [ ] **Step 8: Check the screenshots.** Use `VISUAL_SHOTS=<folder>` at 667×375, 844×390, 852×393 and desktop. Check that:
  - the fighter is clear of the buttons;
  - there's no seam between the surround and the stands, apron or beyond;
  - there's no black band.
- [ ] **Step 9: Commit.** Use the message `PvP courts: phone camera scrolls past the walls like a raid's, over a painted surround`.

### Task 5: Budgets, balance check, README, PR

**Files:**

- Modify:
  - `scripts/balance/round-robin.ts` (env `RR_COURTS=1`: set `rotateArenas = true` on each arena, so spawns and courts are drawn as in real rooms)
  - `README.md` (only if the duel or teams pictures change visibly)
  - `docs/superpowers/plans/` and `docs/superpowers/specs/` (commit both docs)

- [ ] **Step 1: Run the performance specs**, each alone, on one worker:
  - `tests/visual/battle-style-budget.spec.ts`
  - `tests/visual/match-flow-budget.spec.ts`
  - `tests/visual/battle-performance.spec.ts`
  - `tests/visual/pvp-performance.spec.ts`

  Expect passed. The surround is one more large image, so check frame time against main's numbers in the spec output.

- [ ] **Step 2: Run the balance check.**
  - In a worktree of `origin/main`, run `npx tsx scripts/balance/round-robin.ts` at the `expert` level (the current fixed spawns).
  - On the branch, run it again with `RR_COURTS=1`.
  - Repeat both at `hard`.
  - Expect no champion further from 50% than on main beyond noise (±3 points). If one is, report it in the PR and don't tune stats in this step.
- [ ] **Step 3: Run the full local suite.** Run `npx vitest run tests/unit tests/integration && npm run -s typecheck && npm run -s build`. Expect all green.
- [ ] **Step 4: Retake the README pictures.** Run `SCENES=duel,teams npx playwright test --config scripts/readme/playwright.config.ts`, then `python3 scripts/readme/to-webp.py`, and look at both. Commit them only if they changed visibly.
- [ ] **Step 5: Check the merge lane.** Run `node scripts/merge-lane.mjs`. Expect FULL (shared rules, battle, game server).
- [ ] **Step 6: Open the PR.**
  - **Title:** `PvP courts, step 1: court in the match state, smart spawns, random draw, raid-style phone camera`.
  - **Body sections:**
    - What changed.
    - Legacy builds.
    - The lane and why.
    - Balance numbers, before and after, Expert and Hard.
    - Perf spec output.
    - Screenshots looked at.
    - Left for step 2: layouts, art, tips in six languages, watchers.
  - **Footer:** the attribution lines.
  - **Session handling.** Subscribe to the PR's activity. Merge when verify and the 30 shards are green, with no main-red issue open.
