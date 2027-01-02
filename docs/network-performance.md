# Multiplayer networking and battle performance

This pass targeted the two things players reported: delayed or jerky
multiplayer movement, and choppy rendering when several fighters and effects
are on screen. Everything below was measured before and after under the same
conditions; the scripts that produced the numbers are in `scripts/perf/` and
`tests/visual/battle-performance.spec.ts`, and can be re-run.

The first pass below used 30 simulation ticks and 15 battle snapshots a
second. **The current game uses 30 ticks and 30 snapshots a second**
(section 17), since 30 Dec 2026 on Render's **0.5c-512mb: 0.5 CPU / 512 MB
in Oregon** ("Current capacity" below). The "Historical results" for that
size were measured at 15 snapshots a second, not today's 30.
The server decides movement, damage, cooldowns and outcomes; clients send
one input per tick.

## What changed

### 1. One network input per server tick (biggest smoothness win)

The server used to apply "the latest input wins" between ticks. Because the
client's 30 Hz input clock and the server's 30 Hz tick are not phase-locked,
two inputs often arrived in one tick (one step of movement lost) and none in
the next (one step repeated). Each snapshot then disagreed with the client's
prediction by one step of running (about 9 px), so your own fighter twitched
even on a perfect connection.

Inputs now go through a small queue (`Arena.enqueue` / `Arena.drainInputs`,
`apps/server/src/simulation.ts`), applied one per tick, so each acknowledged
input stands for exactly one simulated step, exactly as the client predicts:

- A burst after a stall is applied at once (merged as before), so stale
  movement never piles up; at most 2 inputs (67 ms) are left waiting.
- A queue that stays two deep for a second is shortened by one, so no
  standing latency builds.
- A flood can never queue more than 8.
- Every skill press, dash, jump and Basic press still reaches `submit()`,
  which keeps all existing validation (cooldowns, knockouts, raid crawling,
  Tidewyrm prisons and so on). Bots are unaffected.
- If a client's inputs stop for 0.5 s (a silent mobile drop), its fighter
  stops walking instead of running on its last input until Socket.IO notices
  the disconnect (which can take tens of seconds).
- Queued inputs are dropped on disconnect, resume and between rounds, so a
  reconnect never replays a stale cast or stale movement.
- Activity ("participated") counts when an input arrives, even if the match
  ends before the next tick.
- A tick with nothing queued runs your last input again; that step is owed
  and the late inputs are folded in when they arrive, and the phone is told
  (`Fighter.owed`) so it predicts the same steps (section 12).

### 2. Adaptive, never-jumping remote playback

`apps/client/src/networking/interpolation.ts` now:

- measures how irregularly snapshots arrive (95th percentile lateness over
  the last ~4 s) and plays other fighters about one snapshot interval plus
  that lateness behind the server, bounded to **80–200 ms** (it was a fixed
  100 ms). Steady connections get a shorter delay; jittery ones get enough
  buffer not to freeze. The 200 ms ceiling protects aiming at opponents.
- moves its playhead at 0.8–1.6× real time towards where it should be,
  instead of jumping, so after a stall an opponent fast-forwards briefly
  rather than teleporting. A gap over 0.5 s resynchronises immediately
  (e.g. returning from the background), never rewinding.
- when the newest snapshot runs out, keeps an opponent moving along its own
  reported velocity for up to 50 ms / 14 px, then holds.

### 3. Smaller battle snapshots

Names, titles, title colours, mastery flair, equipped skins/collections and
boss clears made up about a third of every snapshot, 15 times a second, for
every fighter. They now travel as a versioned appearance block
(`packages/shared/src/snapshot-meta.ts`):

- The server sends the block only when an appearance changes (equip,
  unequip, profile refresh, join/leave), and whenever a socket joins, resumes
  or starts watching. Each snapshot carries the current `metaRev`.
- The client caches the block (`MetaCache`) and merges it back into each
  fighter, so the rest of the client is unchanged. If it ever sees a
  revision it does not have (a missed block), it asks once with
  `snapshot-meta` and is answered with the full current block.
- Change detection compares field identity each broadcast and re-verifies
  everything with a full comparison every 30 broadcasts, in case an object
  is ever edited in place.
- Values are always the server's own verified copies; nothing comes from
  clients. Equipment synchronization, frames and the Shop/Wardrobe previews
  are unaffected.
- Other fighters' `lastInput` is reduced to the aim point (the only part the
  client draws) and facing/aim/ultimate meter are rounded for display.
  Positions, velocities, dash vectors and all times stay exact: rounding a
  position by 0.005 px measurably flipped how prediction slid around pillar
  corners, so it was reverted.
- Old-format (full) snapshots are still understood, so the visual test
  harness and any older code path keep working.

### 4. Backpressure without losing events

If a player's WebSocket has more than 16 KB waiting for the network (or
Engine.IO has queued 4 messages behind an unfinished write), sending more
15 Hz snapshots only makes that player later. The server now skips that
socket, remembers the last event it received, and the first snapshot after
it drains carries every gameplay event it missed (from the room's 80-event
history) plus the appearance block. Other sockets in the room are
unaffected, nothing is volatile, and the event cursor logic is unchanged.
This needs the steady 15 Hz loop, so tests that step the server by hand
leave it off unless they ask for it (`createArenaServer({ backpressure })`).

### 5. Adaptive battle graphics

`apps/client/src/battle-quality.ts` extends Settings → Graphics to battles:

| Level  | Burst particles | Trail sparks | Mythical ambient motes | Stands' crowd | Canvas density |
| ------ | --------------- | ------------ | ---------------------- | ------------- | -------------- |
| High   | all             | normal       | 2 fighters (you first) | animated      | screen, ≤ 2×   |
| Medium | 60%             | 1.6× sparser | 1 (you)                | animated      | screen, ≤ 2×   |
| Low    | 35%             | 2.5× sparser | none                   | still         | ≤ 1.25×        |

Fighters, portraits, text, HUD, telegraphs, danger zones, projectiles,
status markers and every skill's shapes and colours are identical at every
level. Low reuses the particle density reduced motion already uses, so it is
an existing, reviewed look. Low draws the battle at 1.25 canvas pixels per
CSS pixel at most (owner's decision, 23 Nov 2026); High keeps the platform
cap from `rendererDensity` (1.5× on iPhones, 2× elsewhere). The earlier
1.5× Low cap helped older Android phones when skills went off (10 Nov).
A level change mid-battle
resizes the canvas on the next frame; the court keeps the density it was
baked at.

Why the density: in a duel against the AI bot, for each of the 18
champions, casting a skill every 0.7 s cost 19% of the frame rate on average
and 36–38% for the heaviest kits (Cindrake, Terradon). Drawing at 1.5×
instead of 2× gave 45% more frames while casting (516 against 355 frames
over the six heaviest kits, two runs each). One champion's effects cover at
most 0.3 screens of glow light, so the cost is drawing the whole court,
fighters and effects per pixel, and fewer pixels is what helps. These were
measured on this container's software renderer, which exaggerates fill
cost, so phones gain less, in the same direction.

(Corrected 10 Nov 2026. The first measurement swapped a new arena in for
each champion without carrying on its event numbering, so the client
skipped most casts after the first champion of each group: it reported 13%
and 50%, and a JavaScript cost that was not measured again.)

Low also holds decorative glow light to 0.75 screens a frame
(`glowBudget`): a duel never reaches it, and four fighters casting at once
(0.66 screens typically, about 1.4 at peak) lose about half their glow fill
at the busiest moments. Every decorative glow of the frame shrinks alike,
at once when a big effect starts and back over about 0.3 s, never below
half its size. Warnings never shrink: wind-ups and a boss's glows are drawn
inside `fx.essential`.

Auto watches frame times during live play only: it ignores a 3 s warm-up,
frame gaps over 250 ms (loading, stalls, background tabs) and every frame
while a menu or dialog is open or the round is not being played. It steps
down after two consecutive slow 4 s windows (median slower than ~45 fps, or
a tenth of the window's time spent in frames missing 30 fps) and steps up
after five comfortable ones (an average of 57 fps or better, 90% of frames
at ~45 fps or better and at most 2% of the time stuttering; until 15 Dec
2026 it asked 90% of frames at ~58 fps, which frames timed after their work
never show on Android, so no Android phone on Auto ever stepped up). A level it had to leave is not tried again on
that device for a week. The level is remembered per device. Before it has
learned a device, Auto starts at Low when the device reports 2 GB of memory
or less, or Auto found it slow in the Plaza within the last week (the
Plaza's own rule, `autoChoosesLow`; the verdict lasts `AUTO_LOW_DAYS`, 7,
then the Plaza measures afresh, since 15 Dec 2026: before, one slow spell
held a phone at Low for good), so an older phone's first battle does not lag
while Auto measures; at Low on Android too (Medium until 15 Dec 2026: an
8 GB Android phone stuttered 31% of its first battle's opening at Medium's
2× density, 1.28 Mpx against Low's 0.52 Mpx, until Auto stepped down about
11 s in; a capable phone climbs back to Medium in about 23 s and High in
about 46 s, once, since the level is remembered); at High otherwise. On Auto each
match report says where the match started (`start`) and why (`startWhy`:
`plaza`, `memory`, `software`, `android`, `default` for a new device,
`learned`, `measured` or `ceiling` after that), since `quality` is the level
at the end. It steps up after a
comfortable stretch if the device copes. Manual High/Low always win;
choosing Auto again forgets what it learned and re-measures. Reduced motion
keeps its own stricter limits at every level.

Made more careful on 13 Nov 2026, from the match reports' one Android phone
(10 cores, 8 GB, a 120 Hz screen): at Low it ran at 61–107 fps and spent
1–18% of the time in frames missing 30 fps, and its player had set Low by
hand. Auto would not have helped: a fifth of the time was its threshold for
"slow", so it would have stayed at High, and a window counted as
comfortable on pace alone, however much it stuttered, so a 120 Hz phone
could step up into a level that stutters. Retrying a level it had left, once
or twice every session, meant a lagging battle each time. Android starts at
Medium because its graphics chips vary the most and Medium looks almost the
same as High; a phone that copes is at High within its first battle. The
frame cap (section 13) also makes frame times on a 120 Hz screen comparable
with everyone else's.

The "fifth of the time" was "a fifth of the frames" until 10 Nov 2026. A
phone that runs at 60 fps but drops to 25 fps for half a second after each
skill, one every 2 s, stutters a quarter of the time, yet those slow frames
are only an eighth of the frames, so Auto never stepped down for it.

### 6. Diagnostics (optional, off by default)

`ARENA_DIAGNOSTICS=60` on the server logs one JSON line a minute
(`arena-diagnostics {...}`): rooms, sockets, combat tick and broadcast
durations (p50/p95/p99/max), event-loop delay, CPU as a percentage of one
core (the current 1 CPU plan is 100), RSS/heap, outgoing bytes and messages per
second, and congested-socket skips. When unset, every hook is a no-op.

## How to measure

```bash
# Prediction/interpolation quality under modelled latency, jitter and stalls
npx tsx scripts/perf/net-sim.ts 120
```

```bash
# Linux Docker/cgroup v2; pull outside the measured window
docker pull node:22.16.0-bookworm-slim
# Default profile: only the server is limited to Render's 1 CPU / 2 GB
npx tsx scripts/perf/server-load.ts --rooms 24 --mix pvp2,pvp4,raid4 --seconds 20
```

```bash
# Memory soak: rooms are created, fight and are left, repeatedly
npx tsx scripts/perf/server-load.ts --rooms 8 --cycles 10 --seconds 12
```

```bash
# Browser scenarios (Chromium; SwiftShader WebGL in CI/containers)
npx playwright test --config tests/visual/playwright.config.ts battle-performance
```

The default `render-1c-2g` profile runs the server alone in Linux Docker
with `--cpus=1 --memory=2g --memory-swap=2g`, Node 22.16.0 (as in
`render.yaml`), host networking and a read-only checkout mount. Install
the checkout's dependencies first (`npm ci --include=dev`). The driver and
its simulated players run outside that container, and the fake-account
server listens only on a random loopback port. No production connection or
credentials are needed. This requires local Linux Docker with cgroup v2;
it does not configure Docker Desktop host networking on macOS/Windows.

Before the driver connects, the child reads `cpu.max` and `memory.max`:
they must mean exactly one core and 2,147,483,648 bytes (2 GiB, the plan's
"2 GB"). A missing Docker daemon, an unapplied limit or an old `CGROUP`
setting fails the run rather than printing a misleading capacity result.
The JSON records `resources.profile`, `verified`, `cpu`, `memoryBytes` and
`node`. Inputs use `TickClock` at 30 Hz so the generator's own
`setInterval(1000 / 30)` drift does not manufacture extra input load.

For an explicitly uncapped diagnostic run:

```bash
npx tsx scripts/perf/server-load.ts --profile host --rooms 6 --seconds 20
```

That prints `resources.profile: "host", verified: false`; it is not a
Render capacity measurement. Neither mode simulates Oregon's network path,
phone GPUs, Wi-Fi or Render's exact CPU speed. Keep browser performance
tests and other CPU-heavy jobs out of the load measurement.

### 7. Closed battles no longer stay in memory

The browser soak found that every battle you left stayed in memory with its
whole Phaser game and WebGL renderer: about 6 MB per battle, so a long
session kept growing. The cause was Phaser's `Graphics.generateTexture`,
which draws through one static camera shared by every game
(`Graphics.TargetCamera`). Each bake (the court floor, town artwork) pushed
its Graphics onto that camera's render list, which nothing empties, and the
camera kept the last scene, so every closed battle and town stayed
reachable. Bakes now go through `generateGraphicsTexture`
(`apps/client/src/graphics-bake.ts`), which empties the list and detaches
the scene afterwards. The soak test now fails if memory keeps growing.

### 8. Keeping new champions and features light

Three changes from this work also make every battle lighter now:

- **Effects expire by unsmoothed elapsed time.** Raising the old 50 ms
  step cap to 200 ms was insufficient: Phaser's animation delta still
  clamps during warm-up/blur and replaces frames over 200 ms with older
  samples. Births follow real time, so particles and ground marks could
  accumulate while their age clock fell behind. Expiry now uses rendered
  timestamp gaps; only motion integration keeps the 200 ms cap
  (`FX_MAX_STEP`). New bursts keep their first visible frame. In a
  synthetic Low stream with 250 ms frames, the median fell from 700 to
  140 particles, with a peak of 175; settled 60 Hz counts stayed the same.
  See [session 2](battle-gpu-session-2.md) for controls, scene measurements
  and the remaining need to validate on an older iPhone at Low.
- **Circles cost less to draw.** Battles draw hundreds of filled and
  outlined circles a frame; each one had Phaser compute every outline point
  with cos/sin and make new objects. `circlePoints` (battle-curves.ts)
  reuses one table and one point list per point count, giving exactly the
  same points: in a four-player profile, `CircumferencePoint` went from
  about 100–114 ms to 36–38 ms per 10 s and `fillEllipse` from 129–169 to
  45 ms (what remains is code that draws ellipses directly).
- **An older phone's first battle starts at Low** (see Auto in section 5).

Fire kits draw fewer glow sprites (20 Nov 2026). Each flame particle drew
a gold glow and, while young, a second white-hot core glow, so Pyranda's
ultimate (about 130 flames landing at once) put some 200 glow sprites on
screen, against at most 58 for any other kit. Two opt-in burst options in
`fx-engine.ts` keep the flames and their shape and cut only the sprites:
`dotCore` draws the white-hot core as three additive dots on the particle
layer, and `shareGlow` gives one in every n flames of a dense burst a
glow as wide as the light of the n it stands for. Pyranda and Cindrake use
both. Measured with a fixed frame step (same frames before and after),
peak glow sprites at High: Pyranda's ultimate 191–221 → 87–90, Chestnut
Mortar 68 → 38, Ember Curtain 95–99 → 68–70, Cindrake's Magma Leap 77 → 25,
Sunfire Pillar 63 → 37–39. Glow cover, smoke and particles are unchanged
within run-to-run noise (a few percent).

Three checks run in CI with the visual suite, and two numbers come back
from players' phones:

- **Effect budget** (`tests/visual/effect-budget.spec.ts`): every champion
  casts its three skills, holds its basic attack and casts its ultimate at a
  still training dummy, with `Math.random` seeded, and its heaviest frame is
  judged by the effects engine's own counts (`FxFrameStats`): glow cover,
  smoke cover, live particles and the points of the shapes drawn (next item).
  A cast whose effects were never seen fails too. The limits are about twice the heaviest kit seen (glow 0.30
  screens, smoke 0.52, particles 218), because which frame a run catches
  moves a peak by up to about 40%. `EFFECT_BUDGET_MEASURE=1` prints every
  champion's numbers. A second check, for free-for-all, has the four
  heaviest kits (Pyranda, Cindrake, Mystowl, Sunbara on 20 Nov 2026) cast
  each skill on the same tick, aimed across one another, spaced in effect
  time like the first, and judges the heaviest frame against its own
  limits: glow 2.6 screens and smoke 2.9 (about twice the 1.23 and 1.15
  seen), particles 700, the engine's hard cap (583 seen at most). When a
  kit measures heavier than one of the four, it takes its place.
- **Drawn shapes** (same spec): effects drawn as solid shapes add no glow,
  so the counts above don't see them. `FxFrameStats.points` adds up the
  points of every shape on the effect layers, with a circle's or arc's steps
  as the game's own renderer cuts them (`graphics-list/drawn-points.ts`); it
  is counted only when a test or the perf overlay reads it. Limits: 40,000
  for one kit (about twice the heaviest, Mossloth's ultimate, 19,514),
  11,000 for one basic attack or skill (Pyranda's heaviest, 5,299) and
  100,000 for four kits at once. The four most drawn kits (Mossloth,
  Tidefin, Pyranda, Glacelle) have a free-for-all check of their own. To
  lighten a move, give small shapes fewer points first: Wing Dust's
  moths, under 30 px wide, went from 7,067 to 3,778 with no change to see.
- **A real match** (`tests/visual/match-flow-budget.spec.ts`, at High and at
  Low): dressed fighters from the first snapshot, the briefing, then the
  fight. No fighter art may load mid-fight (512 textures before and after),
  the game's own layout reads stay near zero a frame (measured: none;
  Phaser's own canvas size check, on a 500 ms timer, is counted apart), the
  page does not grow, nothing leaks (nobody casts for a while and the match
  goes on: once the effects have ended, the scene less the effects engine's
  pooled sprites is back to its size, none of those sprites is still drawn,
  their number stays bounded, and a second bout adds nothing. Not
  counted after the match: the battle sleeps under the results, effects and
  all), and at Low the glow budget holds
  decorative light to 0.75 screens (measured 0.74 at the 90th percentile,
  against about 1 at High).
- **Effect rules** (`tests/unit/effect-rules.test.ts`): skill effect files
  never add their own scene objects; they draw through the effects engine,
  so the graphics levels and the counts above see everything.
- **From players' phones:** at the end of each match the client sends
  `battle-perf` and the server logs `arena-perf`: seconds of play, frames,
  median fps, 95th percentile frame time, share of time in frames that
  missed 30 fps, frames over 250 ms (stalls), graphics level and setting,
  canvas density, device memory and cores, plus the mode, players, bots,
  raid boss and champion, and whether skills had their light (`skillLight`;
  an older app sends none). No account or name. Slow frames are kept (only
  gaps over 2 s are left out), so the slowest phones report too.
- **`?perf=1`** shows the same numbers over the battle (last second's fps,
  slowest frames, stutter, level and density, glow, smoke and particles),
  for a player to screenshot. A second table, over every screen
  (`perf-hud.ts`; also five taps on Settings → Graphics), shows in the Plaza
  how the frame rate held over the stay, its first minute against its last
  (`stay 14 min: 60 → 47 fps`, `perf/stay-pace.ts`): a browser tells no
  temperature, but a phone that heats up slows down. Shown only, never sent.

The Plaza's wishing-fountain fireworks (20 Nov 2026) were taken out with
the wishing fountain on 23 Nov 2026. Their own drawing had stayed small
(0.3–0.9 ms a frame on CI, 0.2 ms here), but their frame-rate test kept
failing on CI's slow software renderer.

### 9. Shots and wind-ups on your own timeline

Players on phones reported (10 Nov 2026) that skills stuttered when cast,
and that stepping out of a skill still got them hit. The `arena-perf` lines
from those PvP matches showed the phones drawing at a steady 58.8 fps with
almost no slow frames (`jank` 0–0.002), so the cause was not the GPU.

Two things were drawn on the wrong clock:

- **Shots sat where the last snapshot had them.** Snapshots come 15 times
  a second, so a 900 px/s shot jumped about 60 px every fourth frame at
  60 fps: the stutter when a skill goes off.
- **Your own fighter is predicted, shots were not.** You are drawn where
  the server will have you once it has run every input it has not
  answered yet (`pending` in main.ts: about one round trip plus its input
  queue). Shots, wind-up rings and zone timers were drawn from the last
  snapshot, a round trip plus the snapshot's age in the past. On good Wi-Fi
  (60 ms round trip) that is about 0.13 s: a spark dart (860 px/s) was
  drawn about 110 px short of where the server had it relative to you,
  more than four fighter radii. You saw yourself clear it; the server,
  where the shot was further along, hit you.

`apps/client/src/networking/timeline-lead.ts` now puts them on your
timeline. `LocalTimeline` is how far past the last snapshot your fighter is
drawn: the unanswered inputs (one tick each) plus the time since the
snapshot arrived, running smoothly between snapshots and easing over 0.1 s
when a snapshot changes it, capped at 0.3 s (beyond that it is a stall,
not latency). (Until 8 Dec 2026 the drawn lead sat about 90 ms too far on:
section 24.) Each shot is drawn that far along its straight path, stopped
by cover and the court's edge the way the server stops it
(`projectileContact`, now in `packages/shared`), never past its range, and
slowed inside an opposing time bubble. Boomerangs, which turn back, stay
where the snapshot had them. Your own shots go on the timeline at once
(your cast already played on the press); an opponent's eases in over
0.2 s so it leaves its caster's hand instead of appearing ahead of it.
Wind-up rings and zone timers count down on the same clock, so a wind-up
shows the time you really have to get out.

Hits, damage and every rule stay the server's. The trade-off: a shot you
fire at an opponent, who is drawn about 0.1 s in the past (section 2), now
looks a little further along than that opponent when it lands.

Follow-ups from a player report (22-23 Nov 2026: a basic flew past its
target, then the ground blew up under it):

- **A drawn shot stops on the fighter it strikes** (`leadProjectile`'s
  `targets`, the server's own hit test against where fighters are drawn),
  instead of flying on through until the snapshot with the impact.
- **Your shot's blast plays when it reaches a fighter standing still**
  (`ImpactPrediction`): drawn where the server last had it, so the server
  hits it too. The server's impact for that shot then plays nothing. A
  moving target is drawn in the past and may be missed on the server, so
  its blast still waits for the server. Damage numbers always come from
  the server.
- **Zones count down on the clock that fits them** (`zoneClock`): an
  opponent's on your timeline (the time you have to get out), yours and
  your allies' on the snapshot's own clock, where the hits they deal
  arrive. On your timeline your blast went off about a round trip before
  its damage showed. Now they land within one snapshot interval.
- Not done: sending a snapshot early on a hit. Snapshots go out every
  second tick, so a hit waits at most one tick (33 ms, about 17 ms on
  average), and an early snapshot per hit could double the traffic of a
  busy fight.

`tests/unit/timeline-lead.test.ts` checks a real shot from the server's
`Arena` against the drawn position tick by tick;
`tests/visual/shot-timeline.spec.ts` checks in the browser that shots run
on smoothly from their snapshot and within the cap. `arena-perf` now also
carries `ping` (the badge's smoothed round trip, ms) and `lead` (the
average lead over the match, ms), so the lag players feel can be read from
the log.

### 10. Match reports on GitHub

The `arena-perf` and `arena-disconnect` lines from Render's log are copied
to the `perf-reports` branch every three hours
(`.github/workflows/perf-reports.yml`, or Actions → Match reports → Run
workflow for an update now): `README.md` lists the latest matches (ping,
lead, frame rate, stutter, graphics level, device) and sums up each day,
and `reports/<day>.jsonl` keeps every report. Render keeps logs for a few
days only, so the branch is the long-term record of what can be public. It needs a
`RENDER_API_KEY` repository secret. The repository is public, so only the
fields listed in `KEEP` (`scripts/perf/export-perf-reports.mjs`) are
written: never an account, a name or a room code
(`tests/unit/perf-reports.test.ts`).

**Kept in the database too** (30 Nov 2026): the game server also saves each
report, every field the log line has, to `arena_perf_reports` (migration
`20261130090000_perf_reports.sql`, `recordPerf` in
`apps/server/src/accounts.ts`). It does not depend on Render's log API (which
answered 503 on 30 Nov, so an export run failed) or on its week of logs, and it
is private: only the service role can read it. Reports go after 180 days.
A failed save is logged once per server process as
`arena-perf-store-failed`; the `arena-perf` line is written either way. Read
it in the Supabase SQL editor, for example the last week's Android matches:

```sql
select created_at, report->>'mode' as mode, report->>'fps' as fps,
       report->>'jank' as jank, report->>'quality' as quality,
       report->>'cores' as cores, report->>'build' as build
from arena_perf_reports
where report->>'os' = 'android' and created_at > now() - interval '7 days'
order by created_at desc;
```

The README opens with **Needs attention**: each recent match with
something a player would notice (slow connection, late updates, slow
drawing, freezes, unexplained jumps, hits that landed while you were drawn
elsewhere, script errors, slow skill confirms, a phone on an old build),
each with where to start; it ends with a table from symptom to tool. To
make that possible each report also carries, from the device: corrections
a minute by cause (`correction-cause.ts`: hit, status, own move, other),
`correctionsResidual`, `correctionResidualP50` and `correctionResidualMax`
(hit corrections that land off the hits' designed push: section 11),
`hitsFar` and `hitGapMax` (hits on you that landed over 24 px from where
you were drawn), `errors`, `build` (the commit, stamped at build time from
`RENDER_GIT_COMMIT`) and `os`/`app` (system family, installed or not);
and from the server: `opponents` (champions only), `botLevel`, and
`match`, a random tag new at each match start so both players' rows read
together.

**Where a slow phone's time goes (22 Nov 2026).** A friend's iPhone 11
lagged in long Gloomshade raids, and the reports could not say which phone
it was, whether it was the app, whether the match got slower as it went, or
what was on screen. Each report now also carries:

- `shell`: `web`, `pwa` (home screen), `ios-app` or `android-app`. `app`
  only means "home screen", so the Xcode-built app reported `false`.
- `model` and `osVersion` from the app (`@capacitor/device`; an iPhone 11
  is `iPhone12,1`), and `screen`, the screen's CSS size and pixel ratio
  (`896x414@2`), which narrows a browser to a family of phones. An app
  binary built before the plugin was added sends no model.
- `sliceFps` and `sliceJank`: frame rate and stutter share for each 15 s of
  live play, so heat building up (or a heavy late phase) shows as a falling
  line instead of hiding in one average.
- `workP50` and `workP95`: our own work per frame (Phaser's step through
  rendering, in ms). Long frames with short work mean the graphics chip or
  heat set the pace; long work means our code.
- `glowP50`/`glowSlow`, `softP50`/`softSlow`, `particlesP50`/`particlesSlow`
  and `shownP50`/`shownSlow`: the effects engine's cover and particles and
  the scene's objects that show, at the median frame and over the slowest 5%
  of frames. Apps 1.0 and 1.1 and older pages send `objectsP50`/`objectsSlow`
  instead: the whole list, hidden pictures too, so not a cost (last section).
- In raids, `phases` (seconds, frame rate and stutter per boss phase) and
  `attacksSlow`, the boss attacks most often being warned of in the slowest
  frames.

- `longFrames` (22 Dec 2026): the three longest frames over 50 ms, longest
  first. `at` is the second of live play each ended at, `ms` its length,
  `work` our own step in it. Where the browser tells (Chrome and the
  Android app, `perf/longest-frames.ts`), `main` is how much of it the browser's
  long animation frames covered, waiting included (section 33), `blocked`
  how long the main thread was really held past 50 ms in them, `script` and
  `render` (style, layout, paint) how much was which, and `by` what started
  its longest script (`user-callback` is our drawing loop or a timer,
  `module-script` is code loading). A long frame with `blocked` near 0 was
  waiting on the graphics side. Rows before `blocked` came can't say.
- `near` (22 Dec 2026): the seconds of live play, and the frames that missed
  30 fps (`slow`), within 250 ms of a skill of yours going off or landing
  (`skill`; basics are not counted), of a hit on you (`hit`, which wins
  where the two overlap) and of neither. Compare `slow` per second across
  the three (`perf/fight-moments.ts`); each of `longFrames` carries the
  same tag. `workSlow` is our step's median over the slowest 5% of frames:
  as short as `workP50`, those frames waited on something else.
- `reducedMotion`: Settings → Reduce motion was on. It turns off the camera
  shake, which moves the picture to a new random place every frame and can
  be felt as a stutter at a full frame rate, but also cuts particles and
  our work per frame, so on against off is not a test of the shake alone.
- `sessionMatch`: which match this is since the game was opened. On the
  owner's Moto the first match of each of three sessions froze once for over
  250 ms, and none of the eleven after it did.

All of them are technical numbers in `KEEP`; still no account, name or
room code (`tests/unit/perf-reports.test.ts`, `tests/unit/battle-perf.test.ts`).

### 11. Why your own fighter jumps

The first matches with the network fields (an iPhone on school Wi-Fi
against the bot, 11 Nov 2026) showed a steady 65–73 ms ping, on-time
snapshots (0–0.2% late) and 58.8 fps, yet 56–205 corrections over 4 px a
minute, the largest 130–380 px. `scripts/perf/correction-sim.ts` replays
such a duel (the real Arena, input queue and bot brain, the wire packing
and the client's reconciliation, 33 ms each way) and names the cause of
every correction from the server's own state:

- Walking alone: none.
- In a fight: 30–50 a minute, every one a knockback or a status that just
  landed (stun, slow, root...). The phone cannot know a hit is coming, so
  the server's push shows up a lead later. Knockbacks go up to 600 px
  (Magnet Lash), so a 380 px correction is a hit, not a fault.
- Standing in Tidefin's Undertow added about 70 a minute of ~7 px: a
  twitch 15 times a second. The server refreshes the `current` status to
  `CURRENT_HOLD` (0.15 s) every tick you are in the lane, but inputs are
  replayed about 0.2 s past the snapshot, so the last of them lost the
  drift and every snapshot pulled you back. `carryCurrent`
  (predict-fighter.ts) keeps a freshly refreshed current through the
  replay; what is left is entering and leaving the lane (about 70 → 8 a
  minute). One reported match (205 a minute, none over 33 px) looks like
  this case.

`tests/unit/correction-sim.test.ts` holds all three: no corrections from
walking, none unexplained in a fight, and the Undertow twitch gone (it
fails without `carryCurrent`). The match reports on the `perf-reports`
branch (section 10) now also show the round trip p50/p95, late snapshots,
corrections a minute (and the largest) and the wait from a skill press to
its confirmation.

**A hit correction is the knockback, not a fault (21 Dec 2026).** A
Moto G Stylus 2025 on Wi-Fi (rtt 83–89 ms) reported 10.6–20.8 hit
corrections a minute, about 20 px each, and its player called the match a
bit laggy. The server moves a hit fighter its ability's `knockback` in one
tick (`Arena.damage`), and the phone cannot know an opponent's shot lands
until the snapshot says so, so your fighter jumps by the push a round trip
late. To tell that apart from a real prediction fault, each report now
also carries `correctionsResidual`: the hit corrections a minute that land
more than 4 px from the designed push, and the median and largest such gap
(`correctionResidualP50`, `correctionResidualMax`).
`networking/expected-push.ts` works the push out as the server does (the
ability's knockback, away from the attacker, from where it hit you, through
the shared `move`, so a wall or rock stops it alike), then replays your
pending inputs from the spot you would have been at without it: a walk
that slides along a rock from the pushed spot is still the push.
Subtracting the push instead read 23 of 51 hit corrections as off by up to
33 px against a Tidefin, all of them rocks. Pulls, point-blank pushes, combo
payoffs, Brace, an Earth partner close by, raids and abilities with no kit
on the phone are left out (unknown), not counted as faults.
`correction-sim.ts` prints it per cause. Over 120 s at 43 ms each way:
Pyranda against Tidefin, 51 hit corrections (all Tide Needle, median 20 px),
0 off the push on the default court and 0 of 65 on Lagoon; Cindrake against
Voltkit 0 of 61 Spark Dart and 3 of 7 Static Lance (at most 7 px); Tidefin
against Cindrake 1 of 71 Cinder Snap; Voltkit against Shadopus 1 of 117.
`tests/unit/correction-sim.test.ts` holds the Tidefin case (it fails when
the push is subtracted rather than replayed), `tests/unit/expected-push.test.ts`
the push against the server's own.

**A hit's knockback is drawn as a shove (21 Dec 2026).** Knowing the jump
is the push, the phone no longer draws it as a jump. Your fighter is drawn
between prediction steps (`battle/predicted-draw.ts`), and a push used to
cross one step (33 ms) or, past 160 px, be drawn at once. Now, when a
snapshot's correction is a hit (`correction-cause.ts`) whose push the phone
can work out, the push is taken out of your steps and drawn apart, eased
out over 100 ms (`SHOVE_MS`) from the frame the jump would have started:
fast at first, settling at the end, never back, and a second push mid-ease
adds to the first. The shove is what the push did to the spot you are
drawn at (the replay against the un-pushed replay, `knockback-shove.ts`),
and only when it goes the push's way and no further than it: a blink, a
respawn, a dash or a teleport is never shoved and still jumps. Hitboxes,
the server and every other fighter were unchanged (others slide too since
26 Dec, below); the camera follows where your fighter is drawn, as before, so it slides with the shove. Your own
hit's puff of court dust is kicked up at your fighter's drawn feet, not at
the server's pushed spot ahead of it (`surfaceEffect`); the hit's spark was
already where the hit landed, and the hurt flash is on the fighter. Filmed
with `scripts/knockback-clip` at 30 fps (a Tide Needle's 20 px, 43 ms each
way): before, the push crossed one frame (19.2 px) or two (about 10 each);
now three (about 6, 9 and 5 px). `tests/unit/predicted-draw.test.ts` holds
it (eased over about 100 ms, never back, ending where the steps do; a 400
px push shoved too; a second push mid-shove; a late step).

**Other fighters' pushes slide too (26 Dec 2026).** Everyone else is drawn on
a straight line between two snapshots, so a push, one server tick, was a leap:
Daybreak's 80 px in 2 or 3 frames at 60 a second, Shell Up's 300 px in 3, then
a dead stop. They seemed to teleport. Now their pushes are shoves as well
(`battle/shove.ts`, shared with your own fighter's), 100 ms for a small push,
growing to 175 ms at 250 px and over (`slideMs`). How far a hit pushed is read
from the snapshot, not worked out: the `hit` event says where the target stood
before its push, so what lies between it and the next hit, or where the
fighter ended up less its own step, is the push, whatever gave it
(`networking/measured-push.ts`). It is taken out of the played-back positions
(`networking/interpolation.ts`) and drawn apart from the moment the leap would
have begun. Pulls slide too (Magnet Lash, Live Wire's yank, Electromagnet's tugs),
and so does Kraken Grasp's drag to the arm; its splash, sound and "wall slam"
wait for the hurled body to land (`onceThere`). A blink, a swap, a dash, a
respawn, a fighter held in a grab and raid bosses are drawn as before.

What sits on the body goes with it: name, bar, marks, rings, shadow, the drawn
part of the hit (`HitShot`), and the damage number and combo word, also those
of a hit that lands while an earlier push still slides it, ahead of which the
server already has it (`struckBody`, `battle/ride-slide.ts`). A pet runs after
its fighter, as before. A wire or tentacle ends on the body it holds, on the
same frame: `ArenaScene.place` moves everyone before anyone is drawn. Sparks that fly off stay where the hit landed. While
it slides a fighter keeps the way it faced and its feet are still
(`ArenaScene.beingPushed`), unless it attacks. The blow that ends a round
slides its victim too, your own fighter included, once the hit-stop is over
(`battle/end-slide.ts`).

Drawing only: hits, auto-aim and the target line read the server's position.
The drawn body is behind it by the whole push at first, as it was before, and
for longer: 83 ms before against 150 ms now for Daybreak, 83 against 217 ms
for Shell Up (from the server's push, 40 ms each way), and shrinking all along
instead of at the end. A shot in flight stops at the drawn body and goes with
it, always in front: fired a tick apart over 11 ticks around a 300 px push, none
passed through and every blast played on the body.

World px a drawn frame, steady snapshots (up to 45 ms late: the same slide,
16 to 33 ms later):

| Push                | Frames a second | Before     | Now                            |
| ------------------- | --------------- | ---------- | ------------------------------ |
| Daybreak, 80        | 30              | 61 19      | 42 27 11 0                     |
|                     | 60              | 27 40 13   | 23 18 16 12 7 4 0              |
| Shell Up, 300       | 30              | 210 90     | 103 83 59 38 17 1              |
|                     | 60              | 60 153 86  | 56 47 45 39 31 28 22 16 11 6 1 |
| Into the edge, 140  | 60              | 28 72 40   | 34 28 25 20 15 11 6 2          |
| Tide Needle, 20     | 60              | 7 10 3     | 6 5 4 3 2 1                    |
| Magnet Lash, 296    | 60              | 67 151 79  | 55 46 44 38 31 27 22 16 11 5 1 |
| Live Wire, 210      | 60              | 58 101 52  | 38 36 32 25 22 18 12 9 4       |
| Kraken's throw, 360 | 60              | 72 184 105 | 67 60 50 47 40 31 27 20 12 7 1 |

A 120 Hz screen shows the 60 row: a fight draws 60 frames a second at most.
Measured and filmed with `scripts/push-clip`; held by
`tests/visual/push-slide.spec.ts` in the real client,
`tests/unit/measured-push.test.ts` (every pushing ability, against the
server's own) and `tests/unit/interpolation.test.ts`.

**A taunt by a taunter on the move (22 Dec 2026).** The owner's duel against
a Wombolder in Tide Pools reported 16.8 "other" corrections a minute, with
no folded input. `correction-sim.ts` replays it without any network gap,
on the classic court as well: every one came while Grudge Thump held you.
Taunted, you walk at the taunter, and the server points you at where it is
on every tick; the replay walked you at where the snapshot had seen it, a
round trip earlier, so nearly every snapshot nudged you about 8 px.
`carryTaunt` (predict-fighter.ts) carries the taunter on at the pace the
snapshot shows, in the server's step order. Voltkit against an easy
Wombolder in Tide Pools, 44 ms each way, three replays of 180 s: 125 such
corrections before, 34 after (`NO_TAUNT=1` replays it as before). What is
left is the taunter turning, or your reaching it, which the phone cannot
know: `correction-cause.ts` files it under status, as "taunted".
`tests/unit/carry-taunt.test.ts` holds the replay to the server's own steps.

**`hitsFar` read most hits as far until 20 Nov 2026.** Every PvP match
that day reported about 20 hits a minute that "landed while you were drawn
over 24 px away", some 300–500 px. `correction-sim.ts` now also measures
each hit on you the way the phone does and against the truth (the frame
that first showed the input the server ran on the hit's tick). The phone
looked back by `LocalTimeline.lead`, which is eased for drawing: the moment
a snapshot lands it still carries the previous snapshot's age, so it picked
a frame 66–99 ms too early, and a fighter walking at speed had moved more
than 24 px by then. Over 120 s against a Hard Coilemur that read 130 of 356
hits as far; really 3 were. `measureHitGap` (main.ts) now looks back by
`LocalTimeline.estimate`, the snapshot's own lead (`drawnGap` in
battle-perf.ts), and reads 2. `tests/unit/correction-sim.test.ts` holds it
(it fails with the eased lead). Reports from builds before this change
overcount `hitsFar` and `hitGapMax`; read them only against each other.

### 12. Late inputs: the "unexplained" jumps in Hard-bot fights

On 11–13 Nov 2026 the reports' Android phone (10 cores, 8 GB, Wi-Fi,
always against the Hard bot) showed 8–37 "unexplained" corrections a
minute on build 7c17f1d and 28–74 on ea78f6e, up to 120–400 px apart from
where hits landed. Nothing in the bot, prediction or movement code changed
between those builds. Across all 30 reports, the unexplained rate followed
the **lead** (correlation 0.78; lead 213–224 ms on the first build,
234–254 ms on the second, round trips about 12 ms longer) and not the
frame rate (0.22). The lead counts your unanswered inputs, so it grows when
inputs wait on the way or in the server's queue.

`scripts/perf/correction-sim.ts` reproduces it when the phone's uplink
holds packets now and then (Wi-Fi power saving does this on phones:
`STALL_CHANCE`, `STALL_MS`). With 3% of inputs held for 120 ms while just
walking: 63–73 corrections a minute, all "other", 8–28 px, and the lead up
from 133 ms (no holds) to 177–188 ms. Raising the bot to Hard (`BOT_LEVEL=hard`) or the
frame rate to 120 (`FPS=120`) adds hits and statuses, not unexplained
corrections, and steady jitter alone (in order, as over TCP) adds almost
none.

The cause: on a tick with none of your inputs queued, the server runs your
last input again (it is late, not lost), so it takes a step the phone had
not predicted, while `ack` stands still. Every snapshot during the hold put
the phone one step further ahead, and catching up (a burst, or the
once-a-second trim of a standing queue) pulled it back, or lost a step for
good. Both read as "other".

The fix keeps one step per input, on both sides:

- The server counts each repeated tick as owed and, when the late inputs
  arrive, folds that many into one tick (merged, as a burst always was).
  After `staleTicks` with nothing (a pause or a hidden tab, not a hiccup)
  it forgets the debt, and so it does when a burst is used up and part of
  the debt is still unpaid two ticks later: then the phone itself froze,
  its input clock (which catches up at most 100 ms) skipped those ticks,
  and no inputs are coming for them. Kept, that debt would have had the
  phone predict every later input a step short. The fighter carries the count (`Fighter.owed`, only
  while it is above 0).
- The phone replays its pending inputs as the server will step them
  (`serverSteps` and `newestStep`, predict-fighter.ts): the owed inputs take
  no step of their own and go in with the next one.

Same simulator, same holds: walking 63–73 → 8–10 corrections a minute
(what is left: a direction change during a hold), a Hard fight's
unexplained 48 → 15 a minute, and the lead 185 → 139 ms (133 without holds).
A phone on an older build (no `owed`) against the new server does slightly
worse than before (about 80 a minute walking) until it updates.
`tests/unit/correction-sim.test.ts` and `tests/unit/input-queue.test.ts`
hold this; both fail without it.

The same reports showed "hit while drawn far away" (`hitsFar`, up to
400 px). Some may come from the same holds (you were drawn steps from
where the server had you), but that is not measured; the largest are
knockbacks, which no prediction can show in advance (section 11). The
next reports will tell.

### 13. 60 frames a second on fast screens

Phones with 90–144 Hz screens call the game's animation loops that often.
The game looks no smoother past 60 (the server moves everything 30 times a
second), but a 120 Hz phone draws twice the pixels a second, and its
graphics chip heats up and slows down. The reports' Android phone ran
battles at 61–107 fps with frameP95 19–33 ms: fast frames mixed with slow
ones.

`frame-cap.ts` holds the battle (wrapping Phaser's step from `postBoot`),
the Plaza to about 60 fps on screens of 100 Hz or
more, on every system (iPhones with ProMotion too, where the browser runs
pages at 120). It learns the refresh from the frames themselves and draws
once about 1/60 s has passed since the last frame drawn: every other
refresh at 120 Hz, never two skipped in a row, and a late frame at once.
Skipped frames' time goes to the next frame drawn, so the game's clocks
(inputs, animation) keep real time. A 90 Hz screen is left alone: a cap
there means 45 fps or an uneven 60. Low in the Plaza keeps
its 30 fps. Reports now carry the screen's refresh rate (`hz`), shown
under Device, so a capped 120 Hz phone can be told from a 60 Hz one. It is
left out when the measure cannot be a screen's (below 30 or above 250 Hz):
a device too slow to draw every refresh measures its own pace, and two
calls of Phaser's step in one frame (0.05 ms apart) are not counted.

### 14. Battle style recalculation

The battle HUD is page elements over the canvas: skill buttons with a
cooldown sweep and countdown, nameplates, the enemy pointer. They change
about 26 times a second while skills cool down. Each change costs the
browser a style recalculation, normally of the few elements that changed.

Five `:has()` selectors elsewhere in the stylesheets (the Settings grid,
the Admin dialog, the Plaza and Farm glass at Low) made Chromium restyle
about 140 elements on every one of those changes, though none of them
applies in a battle: `.prefs-grid:has(> .prefs-display) > :first-child`,
`.prefs-grid:has(> .prefs-graphics)` (twice), `dialog:has(.admin-tabs) *`
and `body:has(:is(.plaza-layer, .farm-layer)[data-graphics="low"]) …`.
They are classes now, set where the content is built (`prefs-grid
has-display has-graphics`, `dialog.has-dialog-tabs`, `body.hub-graphics-low`
from `hub-graphics.ts`), with the same specificity
(`tests/unit/hub-graphics.test.ts` keeps them off `:has()`).

Measured 15 Nov 2026 in a duel at a phone viewport (Chromium tracing, two
runs each): style recalculation 5.4–5.7 ms a frame before, 2.5–2.7 after;
140 elements a recalculation before, 17 after; 60% fewer paints. Removing
every `:has()` rule would reach 5 elements; the rest are small. A new
`:has()` whose subject sits under a broad combinator (`*`, `> :first-child`)
or whose anchor is `body` or a dialog can bring this back: check a battle
trace (`UpdateLayoutTree` element counts) when adding one.

**It came back (25 Nov 2026).** A Pixel 8a (Chrome) spent 22 ms of every
battle frame in our own work (`workP50`) where an iPhone 17 Pro Max spent
1–2 ms in the same matches, so it played at 23–29 fps. Chrome's counters
over 20 s of a duel at Low (`Performance.getMetrics`, full-speed CPU in the
cloud container): style recalculation 3.8 s (19% of the time, about 1,100
recalculations), script 1.5 s, layout 0.07 s; with the CPU slowed 4×, 37%.
Removing all 114 `:has()` rules cut it to 1.0 s. Bisected by stylesheet and
then by rule, most of it was one Profile-screen rule, though that screen is
closed in battle: `.pf-main:has(> .pf-account) > *`. It is
`.pf-main.has-account` now, set by `profile-view.ts`: 3.8 s → 2.2–2.3 s in
two runs. `tests/unit/css-has-rules.test.ts` fails on `:has(...) > *` or
`:has(...) *` anywhere in the client CSS, and (26 Nov) on any new `:has()`
whose subject is `body`, `html`, `:root` or a `dialog`; the 32 already in
the CSS are listed in it and may only be removed. The other ~1.2 s is spread over
many rules: removing any one stylesheet's `:has()` rules made no
measurable difference, only removing all of them did.

**Guarded in CI.** `tests/visual/battle-style-budget.spec.ts` traces 12 s
of a seeded duel (Cindrake vs Voltkit, Low, 915×412) and counts the
elements each style recalculation touched (`UpdateLayoutTree`
`elementCount`): a count, the same on any machine. On 25 Nov 2026 it was a
median of 55 and a p90 of 109 in all five runs; with the old
Profile rule put back, 448 and 448. It fails above 120 and 220. Elements
per second is printed but not judged, since it follows the frame rate
(1,700–3,500 here).

### 15. The server's clock: exactly 30 ticks a second

The 18 Nov 2026 reports (22 matches, mostly 3-player free-for-all, two
iPhones and an Android phone on the same Wi-Fi, about 50 minutes each)
showed a good network (ping 45-60 ms, 1% late snapshots) and full frame
rate, yet 12-30 unexplained corrections a minute (median 17, about 9 px:
one step) on every phone, a lead of 165-200 ms where the round trip
explains about 120, and the unexplained rate again following the lead
(correlation 0.70).

Phones make exactly 30 inputs a second (the scene's accumulator on the
frame clock) and the server steps one input per tick, so the two clocks
must run at the same rate. The server ran `setInterval(step, 1000 / 30)`,
which does not: measured on Node 22, 30.10 ticks a second idle (timers
fire on whole milliseconds), and 28.6 with a 120 ms hold every 2 s (a
garbage collection, or a 0.5 CPU instance throttled), because setInterval
never makes up a late tick. A faster server runs the queue dry and repeats
your last input, a step the phone never predicted; a slower one piles
inputs up until the queue's depth cap or standing trim folds two into one
tick, a step lost, and the pile is the extra lead. `correction-sim.ts`
with `SERVER_HZ` (free-for-all against two Hard bots, `MODE=ffa BOTS=2`):

| Server  | Lead       | Unexplained a minute                       |
| ------- | ---------- | ------------------------------------------ |
| 28.6 Hz | 153-162 ms | 28-32                                      |
| 29.5 Hz | 132-149 ms | 13-15                                      |
| 30.1 Hz | 103-111 ms | 6-10                                       |
| 30.0 Hz | 117-124 ms | 0.5-8 (the rest: uplink holds, section 12) |

`TickClock` (`apps/server/src/tick-clock.ts`) runs the combat loop at
exactly 30 on average: each tick is due a fixed period after the last was
due, a late one is made up straight away (after `setImmediate`, so the
inputs that arrived during the hold are queued first), and more than 10
behind it starts afresh. Measured on Node 22 with the same holds: 30.0
ticks a second (setInterval: 28.6). `tests/unit/tick-clock.test.ts` holds
it with timers that fire late and on whole milliseconds, as Node's do (it
fails with a setInterval-style schedule).

Each `arena-perf` line now also carries `serverHz`, the combat loop's
real rate over the last minute, and the match reports flag one off 30 by
more than 0.05.

### 16. Held ticks: one step per input, whatever Wi-Fi does

With the clock fixed (section 15), what was left of the unexplained jumps
came from uplink holds (section 12): `correction-sim.ts` with 3% of inputs
held 120 ms gave 8-10 a minute, every one at a snapshot during or just
after a hold, and nearly all while the player turned. On a held tick the
server ran your last input again, so it walked you on in the old direction
while the phone had turned; folding the late inputs afterwards kept the
step count but could not take those steps back.

Now a tick that finds none of your inputs does not move you: it is held
(`Arena.drainInputs`, `Fighter.held` in the snapshot). When the late inputs
arrive, each takes its own step, in order, at its held tick's time (so a
dash, a slow or an Undertow that ran out meanwhile is stepped as the phone
saw it), before the tick's own step; inputs fill the oldest held ticks
first. The phone steps every unanswered input once (`serverSteps`), the
held ones at those ticks' times, so both sides take the same steps in the
same directions. Knockbacks still move a held fighter (they move it
directly). After `staleTicks` (half a second) of nothing, it is a pause:
the debt is dropped and the fighter steps again, standing.

A burst of more inputs than ticks steps only on credit: one step a tick
is banked (at most `credit`, 17) and each step spends one, so no client
moves faster than a step a tick on average, however many inputs it sends;
beyond the credit, inputs are folded as before (and counted). A new queue
starts with `startCredit` (5): a phone's first inputs arrive bunched, and
the standing queue they leave used to be cut short by folding one, a step
lost, every second until it drained. And at most `catchUp` (3) inputs
past one are stepped a tick: a long hold is made up over a few ticks, so
other players see a quick run (up to four steps a tick), not a teleport;
a "lag switch" (holding inputs on purpose) buys that brief run at most. The phone replays whatever is still unanswered from each snapshot,
so it agrees throughout. The queue now holds up to `cap` (20) inputs, a
held half second and a burst: at 8, the end of a long hold overflowed and
was folded on arrival.

`correction-sim.ts` (120 s each; before → after):

| Case                                        | Unexplained |
| ------------------------------------------- | ----------- |
| FFA, 2 Hard bots, 3% held 120 ms, jitter 20 | 19 → 0      |
| FFA, 6% held 200 ms, jitter 40              | 63 → 0      |
| Duel, Hard bot, 5% held 150 ms              | 25 → 0      |
| FFA at 120 fps, 3% held                     | 22 → 0      |
| Walking, 10% held 300 ms, jitter 40         | 344 → 0     |

Lead is unchanged (120-186 ms by case, as before; 253 in the last), and "move" corrections
fell too (a dash pressed during a hold now starts at its own step). A
server running fast no longer matters (its spare ticks are held); one
running slow still folds (there are more inputs than ticks), which is what
`TickClock` prevents. Tests: `tests/unit/input-queue.test.ts` (a turn and a
dash during a hold land exactly where on-time inputs would; a frozen phone
keeps one step per input; a flood of three inputs a tick stays within the
starting credit), `tests/unit/server-steps.test.ts`, and
`tests/unit/correction-sim.test.ts` (no corrections walking over held
Wi-Fi, none unexplained in a free-for-all). Each fails with the held tick
or the late steps undone; the flood tests (and the spam test in
`tests/multiplayer/network.test.ts`) fail without the credit and the
catch-up limit.

A phone still on an older build reads `owed`, which the server no longer
sends, so it folds nothing and steps every unanswered input once: the same
steps as the server. Only its dating of the held ones is off (it predicts
them after the snapshot), which matters only when a dash or status ends
during a hold.

The match reports carry more to tell the next problem apart: from the
phone, `inputHz` (its input clock, against `serverHz`), `holds` a minute
and `holdMax` ticks (how often Wi-Fi held its inputs), `link`/`linkSpeed`
(Wi-Fi or mobile data, where Android's browser says), `frameP99`,
`snapGapMax` and `correctionP50`; from the server, `tickLateP95` and
`tickMsP95` (how late its ticks ran and how long they took over the last
minute), `arena` (the court), and this player's queue over the match:
`heldTicks`, `lateSteps`, `extraSteps` (burst steps on credit), `folded`
(steps lost) and `queueAvg`. The README flags a server rate off 30, ticks
running 15 ms late or more, a phone input clock off 30, 5 or more folded
inputs, and 10 or more holds a minute.

### 17. Thirty snapshots a second

Until 23 Nov 2026 the server sent a snapshot every second tick (15 a
second). Every hit, blast and opponent move waited up to one tick (33 ms,
about 17 ms on average) for its slot, and opponents were drawn at least
80 ms behind the server to ride over the 67 ms gaps. Players are mostly in
Southern California, about 50 ms from the Oregon server, so after that
ping these waits were the larger share of what could still be cut.

`RULES.snapshot` is now 30: one snapshot every tick. The client's
interpolation follows (`INTERPOLATION` in `networking/interpolation.ts`):
`min` 0.08 → 0.06 s, `initial` 0.1 → 0.08 s, `margin` 0.01 → 0.02 s, the
lateness window 60 → 120 arrivals and the frame history 12 → 24 (both the
same seconds as before).

net-sim, 60 s per link, averaged over seeds 1-5 (opponent drawn behind the
server, p50, and how often a moving opponent is drawn standing still):

| Link         | 15 a second  | 30, old tuning   | 30, new tuning   |
| ------------ | ------------ | ---------------- | ---------------- |
| Good Wi-Fi   | 77 ms, 0.0%  | 63 ms, 0.7%      | **53 ms, 0.0%**  |
| Mobile 4G    | 127 ms, 0.5% | 103 ms, **5.4%** | **111 ms, 0.8%** |
| Congested    | 264 ms, 1.8% | 264 ms, 2.8%     | 267 ms, 2.3%     |
| Wi-Fi stalls | 200 ms, 4.5% | 200 ms, 3.5%     | 200 ms, **3.3%** |

The old tuning at 30 a second froze 4G opponents: with half the interval
the buffer no longer covered the link's jitter, hence the larger margin.
(A single seeded run is not enough to compare rates: the network's random
draws follow the number of snapshots, so each rate sees another network.)

The cost, `server-load.ts --rooms 24 --mix pvp2,pvp4,raid4 --seconds 20` on
this host (80 players fighting non-stop):

| Snapshots a second | Server CPU, % of one core | Tick p95 / p99      | Per player, downstream |
| ------------------ | ------------------------- | ------------------- | ---------------------- |
| 15                 | 25.7                      | 9.4 / 11.6 ms       | 78 KB/s                |
| 30 (two runs)      | 29.0-32.4                 | 9.7-11.7 / 14-17 ms | 147 KB/s               |

- CPU grows 13-26%, not 100%: inputs (30 a second per player) and the
  simulation cost the same; only the outgoing messages double. Every tick
  still ran on time. The capacity estimate below shrinks by about a fifth
  (roughly 65-80 people in battles at once on 0.5 CPU).
- Download doubles to about 150 KB/s per player in a battle (about 530 MB
  per hour of non-stop fighting). The whole service sent 2.5 GB in the week
  of 16-23 Nov 2026 (Render metrics), so this stays far inside the plan.
- `correction-sim.test.ts` measures the drift carry (Radiant Flare's pull)
  at 15 a second: at 30 a pull is corrected every tick and the carry barely
  shows (9 lure corrections with or without it in that replay).
- `SNAP_LATE` (a late snapshot in the match reports) stays 120 ms so the
  "Late updates" column compares across builds.

### 18. Raid frames on phones

The match reports' slowest phone (an iPhone, in the installed app, Low
graphics, 22 Nov 2026) ran Gloomshade raids at 30-45 fps with 10-50% of
the time stuttering, other raids and duels at 45-59 fps, and the long
Gloomshade raids (80-126 s) worst. In the same session Tidewyrm and
Grumblecrag reached 58.8 fps with the screen measured at 59 Hz, so the app
does not cap the frame rate: the phone runs out of time in the heaviest
scene, and a frame just over 16.7 ms waits for the next refresh (33 ms).

Counting the screen area every quad and triangle covers each frame (the
harness at 844×390, iPhone density 1.5, Low), a Gloomshade raid drew 3.3
screens of pixels, Tidewyrm 2.7, Grumblecrag and a duel 2.3. One of those
screens in every battle is Phaser's camera background: Phaser clears the
canvas, then paints the camera's background colour as a blended rectangle
over the whole view, and the court's floor covers it at once. Drawing that
colour as the clear instead (same pixels; 3.3 → 2.45 screens, median frame
on the software renderer about 12% shorter) was tried in #388 and taken
out again: with it, two visual specs failed on CI's runners every time
(the Spire page's first row never painted; a blanked fighter's art never
found) while passing locally. Bring it back only with those understood.

Back in #394 (23 Nov 2026), unchanged from the version that failed: it
restores the game's own clear colour after every frame, as it does the
camera's (`tests/unit/camera-clear.test.ts`). This time all 30 shards
passed, `spire.spec.ts` and `rig-art-health.spec.ts` included, so why they
failed under #388 is still not known; the Spire page has no battle game at
all (only the lobby fighter's hidden canvas), so camera-clear never runs
there. If they fail again, read CI's report for them before suspecting it.
Measured at Low 1.25×, 844×390 at 2×, 60 s raids, before and after
interleaved: Inkpurr 67.0/70.8 → 55.6/58.0 ms a frame (−17%), Cragmuff
61.4/60.8 → 53.4/53.8 ms (−12%), our code's own work per frame unchanged.
Every battle (each raid boss, the Spire, duels) skips the same one screen
of fill.

Damage numbers and combo text (`battle-text.ts`) are made with less work:
Phaser measured each label's font by drawing a test string and reading the
canvas back (`getImageData`, which on an iPhone waits for the graphics
chip), and `setResolution` drew and uploaded each label twice. The measure
is now taken once per font and the resolution passed with the style: one
draw and one upload a label, 40% less time making one (0.85 → 0.5 ms at
4× CPU throttle), and the same pixels (compared canvas for canvas).

Decided by the owner (23 Nov 2026):

- **Low draws at 1.25×** (`BATTLE_QUALITY.low.density`, was 1.5). iPhones
  are capped at 1.5 at every level, so Low used to give them no fill relief
  at all; 1.25 fills 31% fewer pixels than 1.5 and stays sharper than 1×.
  Android at Low goes from 1.5 to 1.25 as well. High and Medium unchanged.
- **The battle canvas keeps its 4× multisampling.** Phone graphics chips
  (Apple's, and most Android ones) draw in tiles and resolve multisampling
  on the chip, so turning it off would save little and roughen every ring
  and telegraph edge. Not measured on a phone: revisit only if the reports
  still show slow frames after the Low change.
- **Gloomshade's curse lands three times a second** (`GLOOMSHADE.curse
.tickEvery`): its damage adds up and hits as one, the same damage a
  second, instead of a hit every tick (30 a second per Haunted raider, each
  a spark, a tone and a "0"). In a live raid in the harness, three seconds
  Haunted played 90 hit sparks before and 8 after, and left the raider at
  111.0 and 111.5 health. Each hit now shows its number (about 3).

### 19. Input deadlines and local press timing

Battle inputs now follow monotonic deadlines in `battle-input-clock.ts`,
apart from Phaser's smoothed animation delta and the render frame cap. Each
wake emits at most three inputs and yields before catching up more; short
hitches retain their deadlines, while a suspension more than ten periods
behind starts afresh. A timer still waits for a blocked main thread. Each
emitted seq still adds one pending input and predicts one step; the server's
held ticks, credit and catch-up limits are unchanged.

The clock stops for a hidden page, pagehide, battle exit and disconnect.
Reconnect waits for the resume identity and its fresh snapshot. Action
latches and timestamps are cleared, and old queued callbacks cannot restart
the previous lifecycle. Blur clears controls; the next neutral input uses
the same clock rather than adding an extra seq outside its cadence.

Reports now separate DOM action to local emit (`pressToSendP50/P95/P99`,
`pressSamples`), event delivery (`eventToHandlerP95`), the subsequent wait
(`handlerToSendP95`), local send gaps (`sendGapP50/P95/P99/Max`), and confirmed
prediction waits (`confirmP50/P95/P99`). `confirmP50` retains its old starting
point at prediction, rather than the physical press; RTT remains separate.
Late echoes (13 Dec 2026): `lateEchoes`, `lateEchoSkill` and `lateEchoMax`
count the predicted casts whose server echo came after the prediction window
(`max(300, min(1200, rtt + 250))` ms, `cast-prediction.ts`) and so played a
second time: of every action, of skills, and the longest wait in ms. The
server takes the fields first; the client sends them from the next change.
Preview skills measure from commit on release, held Basic counts its first
press once, and gamepad polling is not labelled as a physical DOM press.
Raw timestamps remain local; only optional bounded aggregates enter the
report and public export. `Input` and server authority are unchanged.

**Stale touch stamps on iOS (28 Nov 2026).** Production lines from one iOS
home-screen app read `eventToHandlerP95` 0.7–0.8 s (1.35 s at worst) with
59 fps and frame p99 21 ms: no frame was long enough to hold a handler that
long. WebKit stamps every touch and pointer event with
`touches.anyObject.timestamp` (`WKTouchEventsGestureRecognizer`,
`_recordTouches`): the last change of any finger down. A thumb resting
still on the joystick hands a skill tap the time it last moved, so the
"delivery" was how long the thumb had rested. `touch-stamp.ts` refuses a
stamp no newer than one already delivered from an earlier dispatch (events
arrive in order), and the meter counts those presses as `pressStale`
instead of timing them. `tests/visual/press-latency.spec.ts` replays it
with CDP touch timestamps at 4× CPU: stale stamps read 9.6 s at p95 before,
none are timed after; real stamps keep all 12 taps timed.

**Verdict: the iOS wait was the meter, not the game (4 Dec 2026).** After
#702, the `arena-perf` lines (the `perf-reports` export for 28 Nov–4 Dec and
`arena_perf_reports` since 30 Nov, read as aggregates only) give, per
report's p95:

| Reports                                | n   | `eventToHandlerP95` median (max) | `pressToSendP95` median | fps   | timed / `pressStale` |
| -------------------------------------- | --- | -------------------------------- | ----------------------- | ----- | -------------------- |
| iOS, High, 4 cores, builds before #702 | 6   | 668 ms (834)                     | 699 ms                  | 58.8  | 145 / —              |
| iOS, High, 4 cores, builds with #702   | 11  | **32 ms** (104)                  | 58 ms                   | 58.8  | 184 / 40             |
| Windows desktop, High                  | 6   | 5 ms (9)                         | 40 ms                   | 54.9  | 414 / —              |
| Android (22–26 Nov, real stamps)       | 20  | 32 ms (15–75)                    | 42–154 ms               | 23–60 | —                    |

- The iOS rows before and after are the same class of phone (one screen
  size, 956×440@3, home-screen app and Xcode app), so the drop from ~0.7 s
  to ~32 ms is the stale stamps leaving, not a different device.
- 32 ms is about two frames at 59 fps, the same as Android's median; desktop
  Chromium delivers in ~5 ms. `handlerToSendP95` is no higher on iOS
  (25–37 ms) than on desktop (32–42 ms), so nothing after the handler is
  slower there.
- About 18% of iOS touch presses (40 of 224) carried another finger's stamp and
  were left out, as designed.
- One press reached 104 ms (`skill1`, `frameGapMs` 18): no long frame, one
  sample in 184. Not worth a change on its own; watch for more.
- Limits: every iOS line is one phone class at High with 4 cores (Safari
  gives no memory figure); no Android line since #702 has reached the
  database, so iOS is compared with Android's earlier lines. No change to
  the game. Reopen if iOS `eventToHandlerP95` passes ~60 ms across several
  reports, or on an older iPhone.

The battle/profile fixtures use `RULES.tick/snapshot` and wall-time catch-up,
so before/after browser profiles run at the current 30 Hz snapshot cadence.
The TimeStep replay, real-socket and browser regressions, measurements and
limits are recorded in [session 1](battle-input-clock-session-1.md). In the
250 ms hitch replay input recovers from 26.52 to 29.98 Hz; the ~262 ms
press-to-send tail still exposes the blocked main thread. This is not a
claim about phone FPS or a measured improvement in production RTT.

### 20. HUD writes that restyle one element, not the page

Section 14 removed the CSS rule that made each HUD change restyle hundreds
of elements. A duel still restyled about 55 elements per recalculation,
almost 3,000 a second, and a Pixel 8a at Low still spent 6.6 ms of each
frame on work other than drawing (p95 10.3). Traces with stacks (25 Nov
2026; a duel, Cindrake against Voltkit, Low, 915×412 at 2×, a fixed seed,
12 s; before and after run in turn) put it on how the code wrote to the
HUD, not on the rules:

1. **`innerWidth > innerHeight` read every frame** in `ArenaScene.update`.
   On Chrome for phones the read forces styles and layout in the middle of
   the frame: 340 of `update`'s 406 ms, and close to two recalculations a
   frame. `viewport-size.ts` keeps the size and reads it again on `resize`
   and at most every 250 ms. (`match-flow-budget` does not count this read.)
2. **`textContent =` makes a new text node.** Chromium answers every node
   going in or out by restyling everything a `:has()` rule could reach,
   about 55 elements: for each cooldown number (ten a second a button), the
   enemy arrow's name (every frame, the same word) and the chat badge (each
   snapshot). `setHudText` (`hud-dom.ts`) changes the text node's `data` in
   place and writes nothing when the text is the same. Taking out all 111
   `:has()` rules instead gave about the same result (0.64 s), so the rules
   stay and the writes changed.
3. **`--skill-sweep`**, an inherited copy of `--cooldown`, restyled the
   whole icon's SVG each time a cooldown ring moved (p90 109 elements). The
   ring now reads `--cooldown: inherit` itself, moves in half-percent steps
   (`sweepPercent`) and has no 70 ms transition on the main thread.
4. **`syncHub()` ran at every snapshot** in battle (closing the Lobby and
   Plaza, placing the chat button, timers). `syncHubInBattle` runs when
   something it reads has changed, and once a second.
5. **Writes of the same value**: `hidden` on the spectate banner, the chat
   button, nameplates and arrows restyled one element each time
   (`setHudHidden`); a button's `disabled` is guarded the same way
   (`setHudDisabled`).
6. **`dialog::backdrop` blurred the running battle** (5 px): no blur while
   `body.battle-active`.
7. **Down in a raid**, the revive card was rebuilt at every snapshot: its
   markup was compared with `innerHTML`, which reads an icon's `<path/>`
   back as `<path></path>` and never matched. And `main.ts` switched every
   touch button off after `touch.update` had switched the ready ones on:
   450 `disabled` writes a second. `setHudMarkup` remembers the markup;
   `TouchControls.downed` makes the one write.

| Scene (12 s)         | Style time, before → after   | Elements per recalculation (median / p90) | Elements per second |
| -------------------- | ---------------------------- | ----------------------------------------- | ------------------- |
| Duel                 | 1.34 → 0.41 s, 1.35 → 0.43 s | 55 / 109 → 4 / 16                         | 2,923 → 316         |
| Duel, CPU slowed 4×  | 2.55 → 0.88 s                | 55 / 109 → 4 / 20                         | 1,128 → 186         |
| Raid of four         | 0.21 → 0.16 s                | 5 / 85 → 7 / 23                           | 419 → 203           |
| Free-for-all of four | 0.32 → 0.16 s                | 5 / 90 → 6 / 16                           | 771 → 177           |

The software renderer here draws 6–30 frames a second, so the per-second
numbers are lower than a phone's at 60; they compare before with after and
say nothing about a phone's frame rate. The raid and free-for-all rows are
one pair of runs each. The duel's count per recalculation is the same in
every run (four out of four after: 4 / 16).

Rules that follow:

- **Write to the battle HUD through `hud-dom.ts`** (`setHudText`,
  `setHudHidden`, `setHudAttribute`, `setHudStyle`, `setHudDisabled`,
  `setHudMarkup`), never `textContent =` or `innerHTML =` at every
  snapshot, and never compare with `innerHTML` to decide.
- **Never read the window's or an element's size each frame**: use
  `viewport-size.ts`, or measure once and cache (section 8).
- `tests/visual/battle-style-budget.spec.ts` now allows a median of 20 and
  a p90 of 60 elements per recalculation (it was 120 and 220): `main` before
  this change fails it at 55 and 109.
  `tests/visual/raid-downed-writes.spec.ts` counts the writes while down.

**Auto forgets once what it learned before this.** Phones the old style
work slowed had been stepped down, and a level Auto leaves is not tried
again for a week (section 5): a Pixel 8a stepped down on 24 Nov would have
stayed at Low until 1 Dec for stutter its graphics chip did not cause.
`LEARNED_GENERATION` (`battle-quality.ts`) clears the remembered level and
its ceiling once per device; Auto starts again where it starts a new device
and steps down within about eleven seconds of play if the phone really
cannot keep up. A player's own High or Low is untouched.

Still to measure on a real phone: a Pixel 8a duel and raid at Auto after
this reaches production (`arena-perf`'s `work`).

### 21. Snapshots as changes: measured before designing (25 Nov 2026)

The performance sweep (S7) read from the code that "75-80% of every
snapshot does not change" and proposed a delta protocol. Before designing
one, `scripts/perf/snapshot-delta-probe.ts` measured it: a real server with
its own 30 Hz loop, real Socket.IO clients over WebSocket, 20 s of
non-stop fighting per room, one client keeping every snapshot it is sent.

```bash
npx tsx scripts/perf/snapshot-delta-probe.ts --seconds 20
```

**Nothing compresses today.** The handshake agrees on no WebSocket
extension (`Sec-WebSocket-Extensions` is empty: Socket.IO leaves
`perMessageDeflate` off), so the JSON's size is the size on the wire.

**What a player downloads, per room, and what three alternatives would
send** (bytes a second for one player; snapshots only, about 330 B/s of
pings and replies on top):

| Room                     | Snapshot, mean / p95 | Today   | Field delta       | Deflate, 32 KB memory | Delta, then deflate |
| ------------------------ | -------------------- | ------- | ----------------- | --------------------- | ------------------- |
| Duel                     | 2,628 / 3,025 B      | 78,800  | 25,400 (**−68%**) | 8,600 (−89%)          | 6,800 (−91%)        |
| Free-for-all, 4 players  | 4,639 / 5,451 B      | 139,200 | 44,300 (**−68%**) | 15,100 (−89%)         | 11,400 (−92%)       |
| Raid, 4 heroes, Cragmuff | 6,320 / 7,367 B      | 189,900 | 49,300 (**−74%**) | 18,300 (−90%)         | 12,600 (−93%)       |
| Raid, 4 heroes, Snoozaku | 7,561 / 9,084 B      | 227,200 | 50,000 (**−78%**) | 20,300 (−91%)         | 12,800 (−94%)       |
| Spire, solo (floor 1)    | 3,250 / 3,586 B      | 97,500  | 23,500 (**−76%**) | 9,100 (−91%)          | 6,700 (−93%)        |

"Field delta" is only what differs from the snapshot before: fighters,
shots, zones and events matched by id, changed fields only. "Deflate, 32 KB
memory" is WebSocket's per-message compression with its context kept
between messages, at level 3.

**Which parts repeat** (free-for-all; the others are alike). Fighters are
66% of a snapshot and 76% of their bytes repeat the tick before: `statuses`
(10% of a fighter, 98% unchanged), `stats` (10%, 98%), `cooldowns` (8%,
98%), the dash and jump times (99%), `id`, `character`, `connected`,
`team`, `rites` and the per-arena fields (100%). What does change every tick
is small: `x`, `y`, `vx`, `vy`, `angle`, `ack`, `ult`, the aim. Shots (18%)
change every tick, but only their position: each one's `owner`, `abilityId`,
`angle`, `team` and size repeat. A raid's own block (20-31% of a raid or
Spire snapshot) counted as "changed" whole, yet most of its fields repeat,
which is why raids gain the most. Measured field by field, 47-62% of the
bytes repeat; the delta saves more than that because a field that repeats
also stops sending its name.

**Compression saves more bytes and doubles the server's CPU.** Turning
`perMessageDeflate` on needs no protocol and every client already speaks it,
but it deflates each message once per connection.
`server-load.ts --profile host --rooms 24 --mix pvp2,pvp4,raid4 --seconds 20`
(80 players fighting), alternating runs on this host:

|                                   | Server CPU, % of one core | Heap     | RSS        |
| --------------------------------- | ------------------------- | -------- | ---------- |
| Today (two runs)                  | 26.8-33.8                 | 43 MB    | 146-171 MB |
| `perMessageDeflate` on (two runs) | **66.2-68.5**             | 60-67 MB | 209-212 MB |

A delta is built once per room, whatever the number of connections: about
0.03-0.08 ms per room and tick with the probe's unoptimised version (the
whole snapshot costs 0.014-0.05 ms to stringify, the delta 0.005-0.01 ms).
So the delta is the one to build, and compression stays off: the service
runs on one core.

**Decision: build it.** The benefit is smaller than the sweep's estimate in
one way (half to two thirds of the bytes repeat, not 75-80%) and as large in
the way that matters (68-78% fewer bytes: about 530 MB an hour of
free-for-all becomes about 170 MB, a raid's 690-820 MB about 180 MB). The
server's CPU is not expected to move much either way; the gain is the
player's: mobile data, and fewer bytes queued behind a weak link (section
4's backpressure sees it as congestion at 16 KB).

The design these numbers lead to:

- A client says in its handshake that it understands deltas. One that does
  not (the iPhone app's bundled game, an installed PWA not yet updated) is
  sent whole snapshots exactly as today.
- Per room, not per connection: the server keeps the last snapshot it sent
  the room and builds one delta from it each tick. A connection that has
  the snapshot before gets the delta; any other (it just joined, resumed,
  started watching, was held back by backpressure, or was sent a copy of
  its own such as Snoozaku's dream or a hidden-pick lobby) gets the whole
  snapshot, and deltas from the next tick.
- WebSocket delivers in order and drops nothing on a live connection, so no
  acknowledgements are needed. Snapshots are numbered all the same: a delta
  that does not follow what the client holds is dropped with it, the client
  asks for a whole snapshot and shows nothing until it arrives.
- The client rebuilds the whole snapshot from the delta and hands the game
  exactly what parsing it would have: nothing after that point changes
  (prediction, interpolation, the event cursor, the appearance block).

**What was built** (`packages/shared/src/snapshot-delta.ts`, `broadcast` in
`apps/server/src/server.ts`):

- **The switch.** On since 25 Nov 2026. `SNAPSHOT_DELTA=off` on the server
  (or `createArenaServer({ snapshotDelta: false })`) turns it off without a
  deploy of the client: nothing is numbered then and every client is sent
  whole snapshots, as before. On, a connection whose handshake says
  `auth.delta === 1` takes deltas; any other is sent whole snapshots.
- **Messages.** A keyframe is the usual `state` message with the room's
  count `n`. A delta is `state-delta`: `{ code, n, d }`, applying to the
  room's snapshot `n - 1`. `state-full` (`{ code }`) is the client asking
  for a keyframe; a quiet room (section 2 of the sweep, `quietRoom`) then
  sends on its next tick instead of its next beat. `quietRoom` itself is
  unchanged: a tick it skips sends nothing and counts nothing.
- **The format follows the data**, with no list of field names to keep up
  when a snapshot gains a field. An object's delta is `{ s, d, x }` (keys
  set, keys changed inside, keys gone); a list of things with an `id`
  (fighters, shots, zones, events) is matched by id, `{ o, a, u }` (the new
  order when members came or went, the new members, `[index, delta]` for
  each changed member); any other list is sent whole when it differs.
  Values are compared as JSON writes them.
- **Who holds what.** Per room, `synced` is the set of connections that
  were sent exactly the room's last snapshot. They get the delta. Everyone
  else gets the whole snapshot and, if they asked for deltas, joins the set.
  A connection leaves the set when it is held back by backpressure, gets a
  copy of its own (the catch-up after a hold, Snoozaku's dream for the
  Dreamer, each side's lobby while picks are hidden: none of those is
  numbered), joins or resumes, leaves the room, or asks for a keyframe.
  When nobody is left to take a whole snapshot, none is encoded.
- **One pass on the server.** The encoder walks the new snapshot against
  its copy of the last one, writing the differences down and bringing the
  copy up to date as it goes: 31-53 µs a room and tick where stringifying
  the whole snapshot takes 47-89 µs, plus 6-12 µs to stringify the delta.
- **The client's copy is its own.** The decoder applies the delta to a
  snapshot only it holds and hands the game a fresh copy (prediction
  changes what it is handed). A delta that does not follow, or does not
  fit, discards that snapshot: it is never half applied.

**The client** (`apps/client/src/networking/snapshot-stream.ts`): the
socket's handshake carries `delta: 1` (`SNAPSHOT_AUTH`), and
`followSnapshots` turns `state` and `state-delta` into the one stream of
whole snapshots the game has always read. A snapshot without a number (an
older server, or the switch off) passes straight through: nothing is kept
or copied. A delta that does not follow asks for `state-full` once, and
again each second it has not come. The connection dropping forgets what
was held.

To run any visual spec the way the server sends rooms with the switch on,
set `VISUAL_DELTA=1` (the harness's `__push` then sends one whole numbered
snapshot and deltas after it, through JSON, `tests/visual/harness/rooms.ts`).
`tests/visual/snapshot-delta.spec.ts` does it in every run: each snapshot
the game is handed is compared with the one the harness numbered, and a
delta that never arrives shows nothing until the whole snapshot comes.

Tests: `tests/unit/snapshot-delta.test.ts` rebuilds every snapshot of real
fights (duel, free-for-all, teams, the seven raid bosses, the seven Spire
zones, a whole match from lobby to results) and compares each with the
parsed whole; `tests/multiplayer/snapshot-delta.test.ts` runs both kinds of
client against the server over real connections: an older client beside a
newer one, the switch off, watching mid-fight, reconnecting, a lost delta, a
congested connection, Snoozaku's dream, changing rooms.

**Measured with the switch on**
(`server-load.ts --profile host --rooms 24 --mix pvp2,pvp4,raid4 --seconds 20`,
80 players fighting; `--delta off` for the left column; six alternating
pairs of runs):

|                                 | Whole snapshots    | Deltas                 |
| ------------------------------- | ------------------ | ---------------------- |
| Download per player             | 147.0 KB/s         | **41.5 KB/s (−72%)**   |
| Message, p50 / p95              | 4,880 / 7,050 B    | 1,270 / 2,660 B        |
| Server CPU, % of one core       | 29.2 (26.9-30.3)   | 31.2 (28.3-33.8)       |
| Tick, p50 / p95                 | 5.8 / 9.2 ms       | 6.2 / 10.2 ms          |
| Deltas refused by a client      | -                  | 0 of 288,000           |
| Client, rebuilding one snapshot | 0.01 ms (p95 0.02) | 0.04-0.05 ms (p95 0.1) |

The download falls by 72%. The server's CPU does not fall: the pairs
overlap, the average is 2 points higher, and the runs differ from each
other by more than that. The client's work per snapshot (apply, copy,
unpack) is a few hundredths of a millisecond, 30 times a second, and
nothing per frame.

**In production, the first day.** #460 went live at 10:27 AM PT on 25 Nov
with `SNAPSHOT_DELTA` on. The numbers below come from the `arena-perf` lines
in Render's log up to 10:30 AM PT on 26 Nov. Our own headless test runs
(4 cores, 16 GB, density 1) are left out. The "before" set is the 41
matches logged before #460.

Few players played. On delta builds there were 10 matches: 9 duels against
bots, on two Android phones, and 1 Tidelotl raid on an iPhone. Before #460
there were 41 matches, 28 of them duels. Over the day `errors` was 0 in every
match, and the log shows no server faults. The download per player is not
in `arena-perf`; the −72% above comes from the load test.

Duels only, medians (the raid is another load):

|                            | Before, 28 duels | Deltas, 9 duels |
| -------------------------- | ---------------- | --------------- |
| Gap between snapshots, p95 | 56.5 ms          | 53.0 ms         |
| Press to confirmed, p95    | 166.5 ms (n=16)  | 133.0 ms        |
| Round trip, p50            | 60 ms            | 77 ms           |
| Corrections per minute     | 26.1             | 28.4            |
| … from movement            | 0                | 0               |
| … from hits                | 19.5             | 25.8            |

Read this as "nothing got worse", not as a gain from deltas. The two sets
come from different phones and networks: before is mostly an iPhone (21 of
the 28 duels), after only two Android phones. Hit corrections depend on the bot
and the fight.

A phone with the same profile (Android, 9 cores, 8 GB) played on both
sides, 6 duels before and 6 after:

- Gap between snapshots, p95: 66 → 53 ms.
- Press to confirmed, p95: 176.5 → 139.5 ms.
- Round trip: 118.5 → 78.5 ms.
- Frame rate: 30.6 → 57.8 fps.

The frame rate rose with other changes shipped in those days (a delta
costs the phone a few hundredths of a millisecond a snapshot), and the
round trip moved with the network. None of these four numbers can be
put down to deltas.

What the day does show is this. Snapshots arrive at least as evenly as
before, and corrections from movement stay at zero. Movement is where a
wrongly applied delta would show first.

The one outlier was the iPhone's Tidelotl raid: 129 "other" corrections a
minute. Deltas did not cause it. Replaying Tidelotl offline (normal and
ascendant, 2 and 4 seats, all three chapters), every decoded delta equals
its whole snapshot. The cause was a gap in the phone's prediction, closed in
section 22 (#534). The switch stays on.

### 22. Tidelotl moves you before your input does (26 Nov 2026)

An iPhone's Tidelotl raid (26 Nov, 172 s, Lagoon) reported 142.5
corrections a minute, 129.2 of them "other": the prediction disagreed with
the server for no hit, status or movement skill of yours
(`networking/correction-cause.ts`). Raids before it never passed 5.3
"other" a minute. Deltas were ruled out first: a 9,000-tick Tidelotl run
through all three chapters rebuilds every snapshot exactly
(`toStrictEqual`), so the prediction is handed the same data either way.

**Reproduced** with a raid mode in `scripts/perf/correction-sim.ts`
(`RAID=tidewyrm HUMANS=2`, 180 s, 33 ms each way, a third of the run in
each chapter): about 150 "other" corrections a minute, nearly all in
chapters 2 and 3. Tagged by what was running (`DIAG=1`): the Undertow
(about 300 in 180 s), a Bubble Prison (150 to 175) and, in chapter 1, a
bubble's root (about 20). The server does all three to you every tick,
before your input moves you (`RaidArena.tick` runs the boss's attacks
before `Arena.tick`):

- **Undertow**: pulls every raider toward its centre, `min(dist, pull·dt)`
  a tick (140 px/s; Rip Current 160). Not a status, so the phone never knew.
- **Bubble Prison**: puts its prisoner on the bubble each tick as it drifts
  to the boss's mouth, and runs no input of theirs.
- **Bubble root**: holds a raider still for 0.8 s; it lived in a private
  map on the server, so the snapshot never showed it.

**The fix**: `packages/shared/src/tidelotl-drift.ts` holds the server's own
arithmetic (`undertowPull`, `pullIntoUndertow`, `driftPrison`,
`heldInput`); the server calls it, and so does the phone's
`stepRaidCarry` (predict-fighter.ts) before each predicted tick, in the
server's order, from what the snapshot shows (`raid.undertow`,
`raid.prisons`, `raid.trait`, and the root, now `raid.rooted`). A late
input for a tick the server held only moves you: that tick's pull is in
the snapshot already. The server plays exactly as before: four seeded
raids (normal and ascendant, 2 and 4 raiders, about 24,000 ticks with
1,300 Undertow and 1,600 prison ticks) hash to the same snapshots, apart
from the new `rooted` field.

**Measured** (`correction-sim`, 180 s, 33 ms each way;
`NO_RAID_CARRY=1` for "before"):

| Tidelotl             | Corrections a minute | "Other" a minute | "Other" per chapter (1 / 2 / 3) |
| -------------------- | -------------------- | ---------------- | ------------------------------- |
| Normal, 2 raiders    | 175 → 12             | 152.7 → **4.0**  | 10 / 205 / 243 → 0 / 5 / 7      |
| Normal, 4 raiders    | 206 → 9.7            | 157.3 → **2.3**  | 5 / 192 / 275 → 0 / 2 / 5       |
| Ascendant, 2 raiders | 176 → 10.3           | 156.3 → **2.0**  | 18 / 198 / 253 → 0 / 3 / 3      |
| Ascendant, 4 raiders | 143 → 10.3           | 125.0 → **2.7**  | 41 / 116 / 218 → 0 / 5 / 3      |

What is left is one correction as an Undertow or a prison starts, ends or
is popped (the phone learns of it a round trip late), and the statuses and
hits it cannot see coming. The other six bosses were already at 0 to 3
"other" a minute and are unchanged (Lumiwick's few are large, 140 to 220
px: see below). Sure Footing (15-25% further through water)
is not predicted either; its error stays under the 4 px a correction
needs, so it is left out.

Tests: `tests/unit/tidelotl-prediction.test.ts` steps a real Tidelotl room
and the phone's prediction from the same snapshot through the same inputs,
for the Undertow, Rip Current's pull, a prison, a root and the ascendant
Undertow: within 0.01 px for ten ticks, and over 15 px apart with the
prediction left out.

**Lumiwick's blows, the same way (26 Nov 2026).** Its Wing Gust blows
everyone in its cone 220 px in the tick the warning lands, and the
ascendant's Snuffing Gale everyone in its lane outside a brazier's ring
140 px. Both are telegraphed (1.1 s and 1.9 s), and the snapshot carries
the warning, its aim (fixed when it is warned) and its time (the telegraph
floor is settled once, as it is made). The phone left them out, so the
snapshot after the blow jumped you: 1 to 3 times a minute, each 140 to 220
px. `packages/shared/src/raid-volley.ts` now holds the volley cone and line
test (the server's `inVolley` and `lineClear`), Lumiwick's lane and ring
tests and both blows; the server calls them, and `stepRaidCarry` lands each
blow in the first tick that starts at or after its time, unless the boss is
staggered, before Tidelotl's carry and the hold. Seeded raids for all seven
bosses, normal and ascendant, hash to the same snapshots as before.

| Lumiwick  | "Other" a minute, 2 raiders | 4 raiders   |
| --------- | --------------------------- | ----------- |
| Normal    | 0.7 → **0**                 | 1.7 → **0** |
| Ascendant | 2.7 → **0**                 | 3.0 → **0** |

Tests: `tests/unit/lumiwick-prediction.test.ts` (a gust down its cone, a
dash into the wind, outside the cone, a staggered boss, a Gale down its
lane, a brazier's shelter): within 0.01 px for ten ticks, and over 100 px
apart with the prediction left out.

### 23. The Plaza's rubber band (8 Dec 2026)

The owner reported that walking the Plaza with the joystick sometimes pulls
you back. The Plaza predicts your own walker (the shared `plazaStep`), sends
each stick, jump and dash numbered and stamped on the browser's own clock,
and the server plays them at their moments and answers with the newest one
it applied and for how long (`ack`), so its position is compared with where
the browser had you at that moment (`plaza-predict.ts`). Laps of the dash
track were clean (`plaza-correction-sim.ts`). A player doesn't run laps:
`scripts/perf/plaza-roam-sim.ts` walks the way one does (a stick that
wanders, walks and rests, a dash now and then) with the real `PlazaWorld`,
a modelled link and a modelled phone (long frames, the scene asleep behind
the Shop), the browser's side following `plaza-scene.ts`'s frame loop step
for step. It found five faults in the browser's prediction. None was in the
server.

1. **The stop you stand on was forgotten after three seconds.** The browser
   forgot when it had sent a number after `keepMs`. Stand that long and walk
   off: the snapshots still on their way answer with the old stop (the
   server hasn't your new stick yet), nothing lines up with it, and the
   fallback compared the server's position with where you were _now_,
   already walking. Every start after a rest drew you back a network trip's
   walk, then on again. In the browser at 120 ms each way (the visual spec
   below), such a walk's slowest quarter second went at 0.29-0.46 of walking
   speed and its fastest at 1.5-1.7. Now a number is remembered until the
   server has answered with a later one.
2. **The clock inputs are stamped on stopped while the scene slept.** It
   counted steps run, and none run behind the Shop, Settings, the polaroid,
   or past one second of a long frame. The next stick then looked that late
   to the server, which played it, and every input until you next stood
   still, up to its 0.4 s rewind in the past: its copy of you ran up to
   96 px ahead, the correction drew you after it, and when you let go you
   were drawn back to where it had stopped (30-46 px in the browser at 20 ms
   each way). `plaza-step-clock.ts` keeps real time: the time no step
   covered goes on the clock as well.
3. **Snapshots that came during a long frame were compared too early.** A
   phone's dropped frames queue the snapshots up, and they are handled
   before the frame that walks you through that time. With no path to
   compare them with, they were compared with where you stood before the
   frame: the server looked a whole hitch ahead, you were drawn on, the
   frame then walked you through the hitch as well, and the next snapshots
   drew you back. A snapshot of a moment the browser hasn't stepped to now
   waits until it has (`PlazaPrediction.caughtUp`). The path is also
   remembered step by step, with a dash ending on a step's edge, so a slow
   phone's long steps no longer read a dash as a straight line (5-12 px off
   at 20 fps).
4. **A diagonal ran 0.4-0.7% faster than the server's copy.** The stick goes
   out rounded to hundredths, and the browser walked with it as sent while
   the server reads a stick's length up to 1 (`plazaStick`): (0.71, 0.71) is
   1.004 long. Two seconds of it is 2 px, four is the 4 px at which the
   correction draws you back. The browser now walks with the stick as the
   server reads it.
5. **A hidden tab never sent its stop** (computers: a phone closes its
   connection when it leaves). No frame runs in a hidden page, so the stick
   stayed down on the server, which walked you on into a wall. The stop now
   goes out with the page's `visibilitychange`.

Measured with `plaza-roam-sim.ts`, 180 s each, eight seeds a row: frames a
minute in which the correction moved you over 2 px, and the largest pull
against your walk or while you stood (px, the median seed and the worst).
"Before" is `main` at caabcca with `BEFORE=1` (the frame loop as it was);
links are one-way latency ± jitter.

| On open ground (`OPEN=1`) | Link   | Frames pulled a minute | Largest pull back, median (worst) |
| ------------------------- | ------ | ---------------------- | --------------------------------- |
| Walks, rests of 0.3-5 s   | 20±10  | 18.6 → **0**           | 35 (36) → **0**                   |
|                           | 50±20  | 90.6 → **0**           | 104 (110) → **0**                 |
|                           | 120±60 | 263.7 → **0**          | 232 (274) → **0**                 |
| Asleep 3 s every 10 s     | 20±10  | 92.7 → **0**           | 108 (146) → **0**                 |
|                           | 50±20  | 24.6 → **0**           | 68 (96) → **0**                   |
|                           | 120±60 | 14.5 → **0**           | 50 (98) → **0**                   |
| A 150 ms hitch every 3 s  | 20±10  | 1.8 → **0**            | 20 (21) → **0**                   |
|                           | 50±20  | 1.7 → **0**            | 20 (34) → **0**                   |
|                           | 120±60 | 2.0 → **0**            | 18 (29) → **0**                   |
| A 600 ms hitch every 7 s  | 20±10  | 56.5 → **0**           | 172 (178) → **0**                 |
|                           | 50±20  | 61.9 → **0**           | 124 (177) → **0**                 |
|                           | 120±60 | 48.8 → **0**           | 97 (120) → **0**                  |
| 20 frames a second        | 20±10  | 11.2 → **0**           | 8 (10) → **0**                    |
|                           | 50±20  | 18.2 → **0**           | 11 (12) → **0**                   |
|                           | 120±60 | 12.8 → **0**           | 13 (15) → **0**                   |

The browser and the server now end a walk within 2 px of each other in
every row (3.5-4.5 px before; 29 px in one).

**What was left: running into things.** Roaming the whole Plaza, trees,
benches, lamps and walls included, the same change takes the frames pulled
from 19.5 / 75.6 / 198.5 a minute to 5.2 / 15.9 / 15.5 (the three links),
but the largest pulls stay (107-530 px in the worst seed, and once the two
copies of you at rest 127 px apart). They come from one cause: the browser
steps you every frame (16 ms) and the server every 50 ms, and a slide round
a tree or a dash past a lamp post comes out differently at the two step
sizes. Section 25 steps both on one shared time grid, and with it a packet
held longer than the server's rewind (0.4 s then), which still moved you
here (56-90 px in the sim at 120±80 ms with 3% of packets held 0.5 s).

Not changed: a frame over a second still walks you one second of it (the
server walked all of it: you are drawn on, not back).

Tests: `tests/unit/plaza-predict.test.ts` (a walk after a long rest is
compared with where you stood; a snapshot ahead of the browser waits, and
every one has its turn), `tests/unit/plaza-step-clock.test.ts`,
`tests/unit/plaza-roam-sim.test.ts` (the table's open-ground rows hold at
zero on three links; the old clock is kept as a control and still shows its
fault) and `tests/visual/plaza-rubber-band.spec.ts` in the real scene
(a steady walk after a 3.6 s rest at 120 ms each way; a walk after the
scene slept behind Settings ends where you stop; leaving the tab stops your
walker). Each of the three visual tests fails with its fix taken out.

### 24. Your timeline was drawn a tenth of a second too far on (8 Dec 2026)

Section 9 put shots, wind-up rings and zone timers on your own timeline:
the snapshot's time plus a lead, the unanswered inputs (a tick each) and
the snapshot's age, "easing over 0.1 s when a snapshot changes it". The
match reports have carried that drawn lead since, and it never fitted. Of
the 17 matches in `arena_perf_reports` from 30 Nov to 6 Dec (an iPhone and
a Windows PC), 16 had a round trip of 37-70 ms, at 55-59 frames a second,
with the server at 30.0 ticks a second and its ticks 1 ms late: they report
a lead of 142-176 ms, always the round trip plus about 95 ms, where the
round trip, the wait for the server's tick and half a snapshot interval
explain 55-85. (The 17th: a 211 ms round trip, a lead of 288 ms.)

The cause is in the easing, not the network. Each frame the drawn lead ran
on by the frame's time and eased toward the newest estimate. A new snapshot
moves the server's clock on by a tick, and the estimate drops by that tick
(its age starts again), but the drawn lead was left as it was and only eased
down over `settle` (0.1 s). That happens thirty times a second, so it never
caught up: it settled where the easing gives back 33 ms every 33 ms, about
`settle` too high.

Measured with the class itself (a snapshot every tick, a steady number of
unanswered inputs; the drawn lead less the snapshot's own, averaged):

| Frames a second | 30    | 59    | 60    | 120   |
| --------------- | ----- | ----- | ----- | ----- |
| Before          | 84 ms | 92 ms | 92 ms | 96 ms |
| After           | 0 ms  | 0 ms  | 0 ms  | 0 ms  |

And in a whole duel (`scripts/perf/correction-sim.ts`, the real Arena, its
input queue, the bot and the client's prediction; 60 s): the moment drawn
(the snapshot's time plus the drawn lead) against the moment your own
fighter is drawn at, when the server runs your newest input. `OLD_LEAD=1`
is the timeline as it was.

| Link, one way         | Drawn past your fighter, before | After              | The lead as drawn |
| --------------------- | ------------------------------- | ------------------ | ----------------- |
| 20 ms                 | +84 ms (68 to 100)              | −8 ms (−17 to 0)   | 167 → 75 ms       |
| 33 ms                 | +82 ms (60 to 100)              | −10 ms (−22 to 0)  | 197 → 105 ms      |
| 60 ms                 | +84 ms (68 to 100)              | −8 ms (−17 to 0)   | 234 → 142 ms      |
| 45 ms, jitter ±20     | +78 ms (52 to 98)               | −14 ms (−28 to −1) | 224 → 132 ms      |
| 33 ms, 3% held 120 ms | +76 ms (29 to 100)              | −16 ms (−67 to 0)  | 197 → 105 ms      |

(The mean, and the 5th to 95th percentile of frames.) What it meant in a
fight: an opponent's spark dart (860 px/s) was drawn about 70 px, three
fighter radii, further along than the server had it against you. It looked
past you while the server still had it coming, and a shot you watched go
through you had not reached you yet. A wind-up ring closed about 0.08 s
before its blast. The few ms behind that are left are the estimate's own
ramp against your inputs' steps; your own fighter is drawn about 30 ms
behind its newest step (the scene eases it), so the two now sit within a
frame or two of each other.

The fix: `LocalTimeline.snapshot` is told the snapshot's own time, and
takes back from the drawn lead what the server's clock moved since the last
one. The moment drawn then runs on with the clock, without a step at each
snapshot, and the easing is left with what it was meant for: the number of
unanswered inputs changing. A new round, or a stream that stalled half a
second, starts from the snapshot's own estimate.

Nothing in the rules, the server, the prediction or the hit test changed:
only where the client draws what is on your timeline. `hitsFar` already
used the un-eased estimate (section 11, 20 Nov: that reading was 66-99 ms
off for this same reason, and was worked round rather than traced).
**Match reports from builds before this read `lead` about 90 ms high:**
compare a build's leads with each other, not across this change.

Also seen in those 17 reports, and left alone: in eight of them the server
found none of your inputs on 5-19% of its ticks (`heldTicks` 129-530 in
72-175 s, each made up on the next tick), in the others almost none (1-24).
The phone's 30 inputs a second and the server's 30 ticks are not in step,
and a match where they land on each other's edge flips between "just
before" and "just after" the tick. Your own fighter is predicted through it
(movement corrections were 0-2.8 a minute in the duels); what it costs is
that opponents see your fighter step unevenly, eased by their
interpolation. Steering the phone's input clock to land mid-tick would
remove it; it needs a measure from the server first, and is not done here.

Tests: `tests/unit/timeline-lead.test.ts` (a steady stream at 30-120 frames
a second, with jitter, with the unanswered inputs flickering: the drawn lead
stays within 2-4 ms of the snapshots' own and the moment drawn never steps;
a new round starts afresh) and `tests/unit/correction-sim.test.ts` (in a
real duel the timeline is drawn at your own fighter's moment over three
links, jitter and held Wi-Fi; `oldLead` keeps the old one as a control,
which still reads +60 ms and more).

### 25. The Plaza: one grid of steps for the browser and the server (8 Dec 2026)

Section 23 left the pulls that come with scenery. `plazaStep` moves a body
and then `plazaCollide` pushes it out of whatever it is in, straight out
from the thing's middle, so how fast you slide along a tree depends on how
long the step was. The browser stepped you a frame at a time (16.7 ms, or
whatever the frame took) and the server a 50 ms tick at a time, each cut
where an input fell. One lamp post, walked into 2 px off its middle for
1.2 s: the two come out 11 px apart
(`tests/unit/plaza-step-grid.test.ts`). The correction then draws you after
the server's copy, round the other side of the post if need be.

**One grid.** `PLAZA_STEP_MS` (10 ms, `packages/shared/src/plaza.ts`) is one
step of a player's walk, for both:

- **The browser** (`plaza-scene.ts`, `plaza-step-clock.ts`) steps a body `C`
  in whole steps on its real-time clock, and stamps every stick, jump and
  dash with the moment the next step starts (`steps.core`), so it applies
  from a step's edge. What you see, `P`, is `C` plus the part of a step up
  to the frame's own moment, stepped afresh from `C` each frame
  (`showBody`): you glide at any frame rate, and nothing a frame drew feeds
  the next.
- **The server** (`apps/server/src/plaza.ts`, `advance`) keeps each
  visitor's own moment `t` and steps the body in whole steps from the last
  input's moment. A stamp plus the lead falls on that grid again, so it
  runs the very steps the browser ran. What is left of a step when the tick
  ends waits for the next tick: you are told the body as stepped and how
  long it has moved with your stick (`ack`), everyone else sees you at the
  tick's end (`shown`, a part step on a copy). An input off the grid (an
  older browser; a stamp the hold moved) gets a short step to its moment,
  and the grid starts again there.

With the same steps, three more things had to be the same to the last
decimal, or a hundredth of a pixel becomes a body's width at the next lamp
post (near its middle, a slide doubles a gap every tenth of a second):

1. **The dash.** The browser dashed its own way and told the server that
   way rounded to thousandths: 0.05 px apart after every dash. It now
   dashes the way it sends (`plazaDashWay`).
2. **The correction's own collide.** After easing, the frame loop asked
   `plazaCollide` every frame, owed or not. Between two things that overlap
   (a bench by a tree), each ask moves a body again, and the server asks
   once a step: you crept out of such a corner. Now only when something is
   eased, and `PlazaPrediction.ease` finishes instead of owing a little for
   ever.
3. **Where you stand.** A snapshot rounds positions to whole px. Yours now
   comes unrounded, and once you have stood still since a snapshot's moment
   the browser eases onto it to a hundredth of a px (`stillZone`), under the
   4 px that still pass while you move. Every walk starts from one point.

A hurdle you trip over is told with the step it happened in
(`plaza-trip`, `g: 1`): the server runs that step by the browser's hurdle
rule and falls at the same spot (its own rule stays the lenient one).

**Stalled connections.** A phone's link that stalls for half a second (a
retransmit, a cell handover) hands over everything it held at once. The
server rewound 0.4 s, and for anything later raised the lead at once: the
rest of your walk then played that late, cut to 0.4 s after each arrival.
Now (`PLAZA_INPUT`):

- a rewind reaches **1 s** (`rewindMs`), and an input older still plays at
  the oldest step kept, with the lead left alone;
- the lead learned while you stand covers the link's usual lateness only:
  an arrival more than `spreadMs` (250) over the quickest lately isn't
  counted. Counted, one held packet raised the lead for two seconds, and
  when it fell again while a stick was still on its way, that walk played
  squeezed (57 px off, once in 24 minutes of the sim);
- the browser leaves a snapshot that lacks an input alone for 2.5 s
  (`PLAZA_PREDICT.wait`, 1 s before): the rewind's second and a stalled
  trip down;
- a rewind past 0.4 s ends the lap you are running on the dash track, and
  the next needs a fresh run-up (`lapMs`, `LapTimer.lose`): the lap timer
  reads the clock when it sees you cross the start line, and a longer
  rewind would show it the crossing later. Within 0.4 s it is as before.

Volt Boba: the browser started its 30 s when the server's answer came, a
network trip after the server started its own, ran on at Boba speed that
much longer and was drawn back when the drink ended (about 11 px at 150 ms).
It now starts with the trip taken off (`net.lag`).

Measured with `plaza-roam-sim.ts` roaming the **whole Plaza**, 180 s each,
eight seeds a row, one-way latency ± jitter: frames a minute in which the
correction moved you over 2 px; the largest pull against your walk or while
you stood (px, the median seed and the worst); the largest pull of any kind
in the worst seed; jumps straight to the server's spot, all seeds. Before is
`main` at c67a9b7 (after section 23's fixes).

| Whole Plaza               | Link   | Frames pulled a minute | Largest pull back, median (worst) | Largest pull  | Jumps     |
| ------------------------- | ------ | ---------------------- | --------------------------------- | ------------- | --------- |
| Walks, rests of 0.3-5 s   | 20±10  | 5.2 → **0**            | 20 (107) → **0 (0)**              | 196 → **0**   | 0 → **0** |
|                           | 50±20  | 15.9 → **0**           | 62 (394) → **0 (0)**              | 411 → **0**   | 0 → **0** |
|                           | 120±60 | 15.5 → **0**           | 24 (532) → **0 (0)**              | 619 → **0**   | 0 → **0** |
| A 150 ms hitch every 3 s  | 20±10  | 30.2 → **0**           | 150 (272) → **0 (0)**             | 340 → **0**   | 1 → **0** |
|                           | 50±20  | 32.7 → **0**           | 188 (337) → **0 (0)**             | 341 → **0**   | 1 → **0** |
|                           | 120±60 | 36.5 → **0**           | 122 (516) → **0 (0)**             | 522 → **0**   | 5 → **0** |
| A 600 ms hitch every 7 s  | 20±10  | 22.8 → **0**           | 152 (161) → **0 (2.3)**           | 232 → **4.9** | 0 → **0** |
|                           | 50±20  | 19.1 → **0**           | 82 (138) → **0 (2.2)**            | 340 → **4.6** | 3 → **0** |
|                           | 120±60 | 29.0 → **0**           | 125 (147) → **0 (1.7)**           | 427 → **2.8** | 0 → **0** |
| 20 frames a second        | 20±10  | 26.0 → **0**           | 103 (220) → **0 (0)**             | 220 → **0**   | 0 → **0** |
|                           | 50±20  | 24.2 → **0**           | 122 (298) → **0 (0)**             | 298 → **0**   | 0 → **0** |
|                           | 120±60 | 26.5 → **0**           | 85 (274) → **0 (0)**              | 274 → **0**   | 0 → **0** |
| Asleep 3 s every 10 s     | 20±10  | 32.7 → **0**           | 179 (561) → **0 (0)**             | 562 → **0**   | 3 → **0** |
|                           | 50±20  | 47.5 → **0**           | 191 (735) → **0 (0)**             | 758 → **0**   | 3 → **0** |
|                           | 120±60 | 48.9 → **0**           | 296 (711) → **0 (0)**             | 727 → **0**   | 4 → **0** |
| 1% of packets held 300 ms | 20±10  | 33.6 → **0**           | 127 (778) → **0 (1.2)**           | 797 → **1.2** | 6 → **0** |
|                           | 50±20  | 31.8 → **0**           | 129 (188) → **0 (1.1)**           | 323 → **1.1** | 7 → **0** |
|                           | 120±60 | 41.4 → **0**           | 139 (694) → **0 (0.8)**           | 713 → **0.8** | 6 → **0** |
| 1% of packets held 700 ms | 20±10  | 99.0 → **0**           | 196 (776) → **0 (1.2)**           | 796 → **1.2** | 6 → **0** |
|                           | 50±20  | 102.2 → **0**          | 191 (723) → **0 (1.1)**           | 754 → **1.1** | 7 → **0** |
|                           | 120±60 | 114.5 → **0**          | 171 (677) → **0 (3.3)**           | 913 → **3.3** | 7 → **0** |

In the first row and at 20 fps and asleep, the two paths are the same
number: `apart`, their distance at the same moment over every snapshot
compared, reads 0 to a millionth of a px. (The sim runs both sides in one
JavaScript engine. A phone's own engine may round `Math.hypot` or `sin` a
last bit differently; that hasn't been measured on a phone. It would be
13 decimals down, and standing still lines the two up again.)

An older browser (cached, stepping a frame at a time) against this server
is no better and no worse than before: 6.9 / 18.1 / 18.4 frames pulled a
minute in the first row (`OLD_STEPS=1`; 5.2 / 15.9 / 15.5 against the old
server, within what seeds differ by), and a new browser against the old
server walks as an old one did.

Not changed: a connection stalled for longer than the rewind's second
still moves you when it comes back (with 0.3% of packets held 1.5 s: one or
two jumps in three minutes, pulls of 300-560 px), and a frame over a second
still walks you one second of it.

The server now runs five steps a tick for each visitor where it ran one,
3.4 µs each on this container (`plazaStep`, standing or walking): a full
Plaza of 40 players takes 14 ms of every second, 1.4% of one core (0.3%
before).

Tests: `tests/unit/plaza-step-grid.test.ts` (one lamp post, to the last
decimal, at three latenesses and through a dash; the fault as it was; the
part of a step at a tick's end; an older browser's stamps; a trip in its
step; a packet held 0.7 s; one older than a rewind; the lead and a held
packet; a lap and a long rewind), `tests/unit/plaza-roam-sim.test.ts`
("roaming the whole Plaza": the table's rows at zero on three links, with
the frame-at-a-time browser kept as the control that still shows the
fault), `tests/unit/plaza-step-clock.test.ts` (whole steps only, none lost
at 60 and 120 Hz or after a sleep), `tests/unit/plaza-predict.test.ts`
(standing still, a pixel is eased in and the easing ends) and
`tests/visual/plaza-rubber-band.spec.ts`.

### 26. Battle frames cover the time that passed (9 Dec 2026)

`court-apron.spec.ts` ("phone camera keeps a corner fighter clear of the
controls") failed once on a slow CI runner and passed on retry: 20 s after a
snapshot put the fighter in a corner, the scene still hadn't drawn it there.
In this container the same step takes 0.15-0.45 s, and 1.3 s with the CPU
throttled six times, so it was not plain slowness.

The battle scene eased everything by the `delta` Phaser hands `update`: where
a fighter is drawn (`1 - exp(-delta / 30)` a frame), both cameras, the rigs'
and pets' animation clock (`feelClock`). That delta is smoothed, and for the
120 frames after Phaser's loop starts, the window gets focus or the page
comes back (`TimeStep.resetDelta`, its "cool down"), it is never more than a
60 fps frame's 16.7 ms, however long the frame took. A page just opened, as
every test's is, sits inside those 120 frames.

| Frames forced this far apart | Frames until the fighter is drawn at its new spot | Seconds |
| ---------------------------- | ------------------------------------------------- | ------- |
| 183 ms                       | 14                                                | 2.4     |
| 433 ms                       | 15                                                | 6.1     |
| 1.5 s (a starved CI runner)  | 13                                                | 18.4    |

The number of frames is the same whatever they cost; only the seconds grow,
up to the spec's 20.

For players it is slow motion on a slow phone. With frames 67-83 ms apart in
Chromium, Phaser's delta read 16.7 for 120 frames, nine seconds, then 76.7.
At 30 fps that is the first four seconds of the first battle, and of every
return to the app, at half speed: your own fighter drawn trailing where it
is, the camera easing late, walk cycles dragging. At 60 fps nothing changes
(a frame is 16.7 ms).

**The change.** `ArenaScene.update` takes the time that really passed since
the frame before (`apps/client/src/frame-time.ts`, at most 250 ms a frame,
so a loop that slept or a frame that hung doesn't throw an animation clock
seconds on). Phaser's own tweens and scene timers still run on its delta.

| Twelve frames about 230 ms apart, inside the cool down | Phaser's delta | Real frame time |
| ------------------------------------------------------ | -------------- | --------------- |
| Time the animation clock counted, of 2.77 s            | 0.20 s         | all of it       |
| Frames until a moved fighter is drawn at its spot      | not in 12      | 3 or fewer      |

(`tests/visual/battle-frame-time.spec.ts`, which holds frames 180 ms apart
whatever the machine; the left column is the control, the scene on Phaser's
delta again.) With frames a second apart, each corner of the court-apron
test now ends in about 28 s, the camera's dozen frames included (it eases at
most 100 ms a frame on purpose, `follow-camera.ts`); before, the first
corner timed out or was judged with the camera half way. The spec now waits
for the camera to stand still instead of a fixed 1.5 s.

Not checked: a real phone. Not changed: Phaser's tweens (floating numbers,
some UI) still slow down in those 120 frames on a slow phone.

### 27. The first thing you do after coming into the Plaza (9 Dec 2026)

Found while measuring why `plaza-rubber-band.spec.ts` failed on main (the
lamp post test's first walk; that failure itself was a frame over a second,
which sections 23 and 25 leave as it is). One more pull was left, and only
on the first walk or dash of a visit.

The server answers with the newest stick or dash it has applied (`ack`),
and from then on its spot for you is compared with where the browser had
you at that moment (section 23). Until your first one is answered there is
nothing to compare with, and the frame loop follows the server's spot
directly: onto it while you stand, eased toward it once you are 100 px
away while you move, straight to it past 160 px. That is right while you
have sent nothing: you have just come in, and the two should start from
one point. But it carried on while your first stick or dash was on its
way, when the server's spot is by definition from before you moved:

- **A dash as the first thing you do** takes you 122 px in 0.18 s, on any
  link. You then stood 122 px from the server's spot and were eased back
  toward it (0.15 s time constant) until the answer came, and on again.
- **A first walk** gets 100 px away after 0.42 s. The answer takes two
  network trips and up to a snapshot's 0.1 s, so on a link slower than
  about 190 ms each way the walk was eased back, and drawn on again after.
  A short first walk (a tap of the stick) ends standing away from the
  server's spot like a dash, and is eased back on any link.

Measured in the real scene (the visual harness's in-page `PlazaWorld` over
a delayed link, open ground, 60 frames a second), the first input of a
visit on `main` at 642dd93:

| First input | Each way | Slid back                  | Corrected in all |
| ----------- | -------- | -------------------------- | ---------------- |
| Dash        | 60 ms    | 11 px                      | 28 px            |
| Dash        | 120 ms   | 38, 72 px (two runs)       | 55, 84 px        |
| Dash        | 250 ms   | 103 px                     | 114 px           |
| Walk, 0.9 s | 250 ms   | (slowed)                   | 20 px            |
| Walk, 0.9 s | 400 ms   | (to 0.34 of walking speed) | 60, 62 px        |

**Now** the frame loop leaves you alone while your first stick, jump or
dash is on its way (`PlazaPrediction.awaitingFirst`): sent, with no answer
to any yet, for at most `PLAZA_PREDICT.wait` (2.5 s), the same wait a
snapshot that lacks a later input already gets. The answer comes with the
path to compare, and whatever the two really disagree on is eased in or
jumped to as for every later input. A server that never answers (an older
one) gets the old rule back after those 2.5 s. Every row above reads 0
slid back and 0 corrected with it.

**A dash or jump pressed in a long frame** (the same day, from main's full
run on 25c4069: the first-dash test failed on a runner that drew frames of
5.6 and 7.8 s right after the Plaza opened). A dash was started, and
stamped, at the key press: on the clock as of the frame before. The next
frame steps you from there, so that was the same thing, until that frame
ran past a second. The time past a second goes on the clock first
(`plaza-step-clock.ts`), so the browser stepped the dash that much after
its stamp, while the server played it at its stamp: the server's dash was
eased in on top of your own, and then taken back. The first dash of a
visit, 120 ms each way, the frame the key went down in forced to a length;
where you were drawn (px from where you stood):

| Frame at the press | Before #1138                      | With #1138, dash at the press  | Now          |
| ------------------ | --------------------------------- | ------------------------------ | ------------ |
| 0.9 s              | back to 0 for 2 s, then eased out | lands at 122                   | lands at 122 |
| 1.3 s              | out to 105, back to 4, out again  | out to 222, slides back to 122 | lands at 122 |
| 2.0 s              | out to 120, back to 14            | out to 240, slides back        | not run      |

Now a jump or dash asked for between frames starts in the next frame's own
steps, after the catch-up, and is stamped there, as the stick always was
(`plaza-scene.ts`, `startAsked`): the frame the key goes down in can take
any time. (The simulator already dashed this way; the scene now matches
it.) Not changed: a frame over a second while a dash, a jump or a walk is
already under way still steps the rest of it late (sections 23 and 25).

`plaza-roam-sim.ts` did not model the time before the first answer at all,
which is how sections 23 and 25 missed this. It now follows the frame loop
there too, with `OLD_FIRST=1` as the control, `FIRST_WALK_AT` and
`DASH_AFTER` to place the first walk and dash. Six seconds from coming in,
no jitter, on open ground: the largest pull against you (px).

| First input                | 20 ms | 60 ms      | 120 ms     | 250 ms      | 400 ms      |
| -------------------------- | ----- | ---------- | ---------- | ----------- | ----------- |
| Walk, before → now         | 0 → 0 | 0 → 0      | 0 → 0      | 74 → **0**  | 86 → **0**  |
| Dash at once, before → now | 0 → 0 | 37 → **0** | 66 → **0** | 112 → **0** | 113 → **0** |

Tests: `tests/unit/plaza-predict.test.ts` ("your first stick or dash of a
visit, still on its way"), `tests/unit/plaza-roam-sim.test.ts` ("the first
walk or dash after coming in": five links, jitter, 20 fps, walking off
before the first snapshot, and the old rule kept as the control that still
shows the fault) and `tests/visual/plaza-rubber-band.spec.ts` in the real
scene (a first walk at 400 ms each way; a first dash at 120 ms, pressed in
an ordinary frame and in one forced to 1.3 s; each fails with its rule
taken out). The lamp post test there also leaves out a walk
with a frame over a second now, as the first test always did.

#### A late packet that came alone (25 Dec 2026)

The server plays each stick at its stamp plus a lead, which it learns while
you stand from the last two seconds' arrivals. A stop that came 0.8 s late
with nothing else in those two seconds was the only word on the link, so the
lead became 0.8 s. On the next walk a stick on time was held only 0.4 s
(`holdMs`) and one that came late the whole lead, so the server walked you a
different time than your screen did and drew you after it as you stopped.

- The first input that comes as you stand now brings the lead down again.
- `holdMs` is 1 s, as far as a rewind reaches: a walk that set out on a long
  lead keeps it to its stop.

Modelled (the real server, step clock and prediction; a quarter of your
packets 0.3 to 0.9 s late): 58 of 400 walks ended more than 4 px off, up to
113 px, and now none, with nothing to correct. With no late packets, before
and after, none. `tests/unit/plaza-step-grid.test.ts`, "after a stop that came
alone", fails without either change.

Apps 1.0 (`1957671`) and 1.1 (`cfb6c90`) gain from it as they are: only the
server changes, no message does, and their prediction and step clock
(`plaza-predict.ts`, `plaza-step-clock.ts`) are the files measured here.

### 28. A stage's rig is painted once (15 Dec 2026)

The owner, 15 Dec: Mythic skins (Goldmend and the Void Knights, Stage III
most of all) make the Lobby lag, on a PC (3440×1440, 164 Hz) and on phones.
The PC's read-out in the Lobby said where not to look: page 164 Hz, fighter
59 fps, a quarter of its frames late, our own drawing 0.4 ms a frame. The
time was not in the game's script.

**Cause.** The menus' stages (`shop-preview.ts`: the Lobby, the Shop, the
Wardrobe, the pick room) draw a fighter's rig with Phaser's canvas renderer,
and their parts came from Phaser's SVG loader, which leaves each texture an
`<img>` whose source is the SVG. WebGL uploads such an image once. A 2D
canvas renders its vectors again on every `drawImage`: every part's paths,
masks, patterns and filters, sixty times a second. Battles never did this
(`fighter-prepaint.ts` paints each layer once), nor the Plaza
(`plaza/plaza-sprite.ts`, for the same reason); the stages did.

Measured in Chromium, four draws a frame of one 300×300 SVG image against a
painted copy of it:

| Paths in the image | SVG image, software raster | SVG image, GPU raster\* | Painted copy |
| ------------------ | -------------------------- | ----------------------- | ------------ |
| 10                 | 2.0 ms                     | 35 ms                   | 3 / 34 ms    |
| 300                | 13.3 ms                    | 299 ms                  | 3 / 34 ms    |
| 3,000              | 123 ms                     | 2,764 ms                | 3 / 34 ms    |

Software raster: the page's own CPU time a frame. \*GPU raster: the
browser's GPU process, here a software Vulkan device (SwiftShader), so only
the ratios mean anything. There the page's script stayed at 2 to 5 ms
whatever the image held: the work lands where the game's frame timer cannot
see it, which is what the PC's read-out showed.

On the Lobby's canvas, 30 frames drew 496 SVG images with a Goldmend at
Stage III (its light layers are extra images, each with a blur filter) and
390 with a Void Knight or a champion's own look.

**Fix.** A stage asks for its rig parts to be kept as pixels
(`animation/rig-raster.ts`, `keepRigPartsAsPixels`): each part is painted
once into a canvas the moment its texture is added, handed over as an
`ImageBitmap`, and drawn from that. The SVG image is kept beside it, and
every part is painted again when the page is shown after being hidden,
because Safari may let a canvas's pixels go meanwhile (`rig-health.ts`).

It needs the rig's crop boxes measured from the art (`docs/rig-bounds.md`).
With the hand-set boxes before them, a Goldmend's parts were cropped to
340 × 270 art units each: painted at a 3× phone's scale, the Lobby's three
looks (the one on show and its two neighbours) held 100 MB of pixels, and
drawing such a bitmap cost as much as rendering its SVG. With measured
boxes they hold 14 MB at 3× and 7 MB at 2×.

**Measured** (the Lobby, Voltkit in Goldmend at Stage III with a Mythical
pet, 844×390 at 1×, the den hidden, variants interleaved in one page,
medians; headless Chromium, not a phone):

| A frame's raster work               | Parts as SVG images | Parts painted once | Nothing of the fighter drawn |
| ----------------------------------- | ------------------- | ------------------ | ---------------------------- |
| Software raster, the page's CPU     | 12.3 ms             | 7.4 ms             | 3.0 ms                       |
| GPU raster\*, the GPU process's CPU | 403 ms              | 160 ms             | 12.5 ms                      |

What is left on the GPU path is mostly a Mythical's effects drawn as
vectors every frame (the back halo, the ground ring), which is why their
still parts are painted once too (`skins/ring-bake.ts`).

**The picture.** A part painted once is a bitmap placed with smoothing; a
live SVG image was rendered again at each frame's exact place and turn. The
texture is already made at the size it is drawn (within 5%), so the two
differ only on outlines. Of one frozen frame's fighter pixels (Voltkit, at
844×390 3× and at 1440×900, measured on main at 0d0176e with this change):

| Differ by more than | Goldmend III | Void Knight III (3× only) | Its own look |
| ------------------- | ------------ | ------------------------- | ------------ |
| 8 of 255            | 6.9 to 8.3%  | 5.9 to 6.2%               | 9.6 to 11.1% |
| 32                  | 1.0 to 1.4%  | 0.8 to 0.9%               | 1.8 to 2.1%  |
| 64                  | 0.04 to 0.1% | 0.02 to 0.03%             | 0.1 to 0.16% |

A champion's own look has the largest share because it has the fewest
pixels: no robe, wings or light round its outlines. Strips of the same
frame drawn both ways, with the difference and a 3× zoom:
`docs/perf/stage-rig-painted/`.

Tests: `tests/visual/stage-rig-pixels.spec.ts` counts what each frame draws
onto the Lobby's canvas (no SVG image, for a Goldmend III, a Void Knight III
and a champion's own look; 496, 390 and 390 without the fix),
`tests/unit/rig-raster.test.ts` (painted once at the texture's size, handed
over, painted again when the page is shown, let go with its texture) and
`tests/unit/shop-preview.test.ts` (a stage asks for it).

### 29. The Lobby pet stands over its fighter's canvas: no cut-out (15 Dec 2026)

A pet draws above its fighter's halo everywhere (owner, 15 Dec: "vòng nằm
sau pet"). In the Lobby the pet's canvas used to lie under the fighter's
(the pet stood a step behind, under the fighter's edge), so the stage cut
the pet's shape out of what it drew behind the fighter
(`pets/lobby-pet-cutout.ts`, #1339): the pet's whole canvas drawn five
times a frame with ERASE (the pet and four copies a little off it, to grow
its shape). That canvas is a fifth of the stage (336 by 336 of the stage's
650 by 825 pixels at 844×390), so the five draws were more pixels than the
stage has, every frame, for every look with a pet beside it, whether or not
anything lay behind the fighter.

**Now there is nothing to cut.** The owner chose the pet level with its
fighter (15 Dec: "Pet ngang hàng"): it stands on the fighter's ground line,
clear of the body, and its canvas lies over the fighter's
(`themes/poster/lobby-pet.css`; [pets.md](pets.md), "In the Lobby"). The
page puts the pet over everything the fighter's canvas draws, so the stage
does no work for it: the cut-out, its place reading and its calls are gone
from `shop-preview.ts` and `lobby-screen.ts`. A friend's pet by their seat
sorts against that friend's canvas the same way.

**Measured** (main with the five draws, against the same with this change:
both with the rig's parts painted once, section 28, and the Goldmend halo
at the Void seal's place; Voltkit with a Mythical pet, 844×390, the den
hidden; two checkouts, so two pages, measured in turn three times, the
middle value of each; headless Chromium, not a phone):

| A Lobby frame's raster work     | Main (five erase draws) | This change (no cut-out) |
| ------------------------------- | ----------------------- | ------------------------ |
| Goldmend III, software, 1×      | 10.0 ms                 | **7.3 ms**               |
| Void Knight III, software, 1×   | 9.2 ms                  | **7.2 ms**               |
| Its own look, software, 1×      | 8.3 ms                  | **5.8 ms**               |
| Goldmend III, software, 3×      | 18.9 ms                 | **12.8 ms**              |
| Void Knight III, software, 3×   | 18.4 ms                 | **12.2 ms**              |
| Its own look, software, 3×      | 17.4 ms                 | **10.0 ms**              |
| Goldmend III, GPU path\*, 1×    | 225                     | **215**                  |
| Void Knight III, GPU path\*, 1× | 152                     | **114**                  |
| Its own look, GPU path\*, 1×    | 53                      | **36**                   |

Software: the page's own CPU time a frame. \*The GPU process's CPU a frame
on a software Vulkan device: ratios only. Before the rig's parts were
painted once, the same comparison (main at 000e5fd) read 18.3 against
17.3 ms, 17.1 against 13.4 and 10.5 against 8.1 at 1×, and the GPU path's
runs spread too wide to tell the Mythics apart: the SVG parts were most of
every frame then.

Tests: `tests/visual/lobby-pet-layer.spec.ts` holds the page's clock and
compares a screenshot of the pet's box with the pet's own canvas
(`tests/visual/canvas-on-top.ts`): every solid pixel of the pet shows as
the pet drew it, beside each champion's Goldmend at Stage III through the
Lobby's moves, and for friends' pets on both sides of you. With the pet put
back under the canvas and moved into the halo, a third of its pixels read
as covered (571 of 1,698). Holding the clock also waits out the frames the
page had already asked the browser for (`holdClock`): one of those ran
late on CI, after the canvas was copied, and a pet mid-blink then read as
37 to 104 pixels covered (the issue #1370, 16 Dec;
`tests/visual/hold-clock.spec.ts`). `tests/visual/lobby-pet.spec.ts` checks its
place (the fighter's ground line, clear of the body, in front of the
canvas).

### 30. A Mythical's still rings are pictures, where a canvas draws (15 Dec 2026)

Section 28 took the fighter's parts out of each frame's vector work on the
stages. What a Mythical still drew as vectors every frame was its effects:
the Goldmend halo's seven bands (96 segments each) and soft light, and the
two rings on the ground that both lines have from Stage II. In the Plaza
they were the whole of a Mythical's cost: its fighters are sprites already.

**Measured per layer first** (one Voltkit at Stage III with a Mythical pet;
the browser's GPU process's CPU a frame on a software Vulkan device, so
only shares mean anything; main efc72df):

| The Plaza, one Mythical on screen | Of the frame | Its layers                                                                         |
| --------------------------------- | ------------ | ---------------------------------------------------------------------------------- |
| Goldmend III                      | 109 of 530   | halo bands 58, its turning ornaments 35, ground ring 48, particles 31              |
| Void Knight III                   | 88 of 529    | ground rune circle 74, orbiting shards 45, rune seal 21, smoke and sparks about 20 |

(The layers of one row are measured one at a time and need not add up. The
Void Knight's orbiting shards were taken out on 30 Dec 2026.)

**What is painted once** (`skins/ring-bake.ts`): what never turns and keeps
its size and colour. The halo's light and bands, one picture for each view
it stands in (facing the camera, away from it, edge-on to either side); a
still ring on the ground, its alpha the frame's. What turns (fleurons,
gems, diamonds, spokes, studs, rune ticks, the seal's runes) is
still drawn live, so its strokes keep their width at every angle. A ring
that grows or moves (a shockwave) is never a picture.

**Only where a 2D canvas draws:** the stages (`animation/rig-rings.ts`) and
the Plaza. Tried and left out, with the numbers:

- **A fight.** WebGL draws these strokes as a few triangles. Four Goldmends
  at Stage III (`battle-performance`, pvp4, two runs each): the scene's
  update took 3.0 and 3.1 ms a frame with the rings drawn live, 4.0 and
  5.4 ms with pictures. Fights draw their rings live, and nothing is
  painted for them.
- **The Void Knight's rune seal.** Three thin rings in a picture as big as
  the seal: no gain on the GPU path (105 against 102 in the Lobby, 500
  against 481 in the Plaza: noise) and slower in software raster at 3×
  (13.6 ms against 11.9), where a picture costs its whole box and a thin
  stroke only its own pixels.
- **The halo turned part-way.** Its width is then any value, and each would
  be its own picture: it draws live (a fight's turns; the stages and the
  Plaza only show the four views).

**Order.** A rig draws its effects on three layers: behind the fighter, a
back halo's own layer just over the body, and the front effects
(`animation/rig-depth.ts`). Each picture placed on a side opens a tier
there: the picture, then a fresh layer for what the frame draws next on
that side. So the frame's drawing order is kept by construction, however
many pictures it places. A picture is asked for only once the size on
screen has held for a quarter of a second: a zoom still easing would paint
one for every size on the way.

**A halo's picture stays under the pet.** A pet draws above its fighter's
halo everywhere (owner, 15 Dec). So the halo's picture goes where the live
halo goes (`RingSink.place(…, "halo")`): in a rig on the halo's layer, its
tiers a tenth of the pet's step apart; in the Plaza on the halo's own two
recorders, which the Plaza's mask erases where a pet behind its person
stands (`plaza/halo-mask.ts`). A ring on the ground stays on the effect's
own two layers.

**Measured** (main at 97ceb6c, every ring drawn live, against the same with
this change; one Voltkit at Stage III, in the Lobby with a Mythical pet
beside it; 844×390 at 1×, the Lobby's den hidden; two checkouts, so two
pages, measured in turn three times, the middle value of each; headless
Chromium, not a phone):

| A frame's raster work                  | Rings live (main) | Still rings as pictures |
| -------------------------------------- | ----------------- | ----------------------- |
| Lobby, Goldmend III, GPU path\*        | 207               | **84**                  |
| Lobby, Void Knight III, GPU path\*     | 110               | **89**                  |
| Plaza, one Goldmend III, GPU path\*    | 551               | **416**                 |
| Plaza, one Void Knight III, GPU path\* | 444               | 452                     |
| Lobby, Goldmend III, software          | 7.3 ms            | 6.9 ms                  |
| Lobby, Void Knight III, software       | 6.4 ms            | 6.5 ms                  |
| Plaza, one Goldmend III, software      | 17.4 ms           | 16.2 ms                 |
| Plaza, one Void Knight III, software   | 14.8 ms           | 14.6 ms                 |

\*The GPU process's CPU a frame on a software Vulkan device: ratios only.
The gain is on that path, and it is the Goldmend halo's: its seven bands
and light are most of what a picture replaces. A Void Knight has only the
two thin rings on the ground to paint: a fifth less in the Lobby, and in
the Plaza no gain this measure can see (its three runs: 444 to 455 live,
413 to 479 with pictures). In software raster the pictures change less
than the runs spread.

**The picture.** Painted by the code that draws the ring live, on the same
kind of surface, at the size on screen. Compared pixel by pixel in four
views at four turns (`tests/visual/ring-bake.spec.ts`): no pixel differs
by more than 96 of 255; on the stage's renderer at most 809 of 239,200
differ by more than 24 (the largest 60) in the cloud container's Chrome
158, and 1,309 (the largest 74) in CI's Chromium 141, all edge smoothing
where a picture lies between pixels; in the Plaza and for the Void
Knight's circle the largest difference is 2 (Chrome 158). A sheet of both lines, live, painted and
their difference: `docs/perf/ring-pictures/`.

Tests: `tests/visual/ring-bake.spec.ts` (the comparison, that the pictures
were really placed, and that a WebGL scene places none),
`tests/unit/ring-bake.test.ts` (which rings ask for a picture, the views
the halo stands in, the layers a halo's picture goes on, pictures kept and
let go, the Plaza's wait for a settled zoom), `tests/unit/rig-rings.test.ts`
(a rig's tiers: a halo's picture over the halo's layer and under the
pet's, a side's pictures in the order they were placed).

### 31. What each graphics level keeps (22 Dec 2026)

The owner's rules (CLAUDE.md, "Cosmetics show at every graphics level"):
what a player owns never disappears; Low cuts sharpness and decorative
particles first, then background scenery, then other players' cosmetics, and
your own last; Reduce motion is a still moment that fades, not nothing; High
and Medium are designed first; warnings and High's smoothness keep their
limits.

**Low in the menus.** The Lobby, its seats, the Fighters page, the Wardrobe
and the pick room mount no live rig at Low (it is a Phaser game drawing
every frame), and the rig is what drew the Aura and the skin's effects. So a
player at Low saw neither anywhere outside a fight. Now the still fighter
wears them (`art/still-cosmetics.ts`):

- `art/still-cosmetics-paint.ts` runs the game's own drawing
  (`drawCollectionAura`, `drawSkinFx`) once, at one moment
  (`STILL_AT_MS`), on two canvases through `canvasGraphics`: what is behind
  the fighter and what is in front.
- They become two pictures in the fighter's own `<svg>` box, on its ground
  point, so every stage places them right with no CSS of its own. The stage
  picture (`art/stage-picture.ts`) stays between them.
- One pair per look (champion, skin, stage, Aura), kept for the visit and
  shared by every screen (`STILL_BOX`). A side with nothing on it makes no
  picture.
- What the first screen shows is painted behind the loading curtain
  (`stillCosmeticsReady` in `startup-curtain.ts`, within its usual cap). It
  starts as soon as the curtain sees the Lobby drawn, waits for no idle
  moment, encodes at once (`art/canvas-png.ts`: `toBlob` took 1 to 3.5 s a
  picture during a slowed start) and decodes both pictures at the same time.
- The pictures are PNG, which every iOS the app runs on (15.0 and up)
  decodes. When the browser still fails to make or show one, the look is
  painted again, three times in all; after that the next stage to draw it
  starts over.
- Any other look waits until the player has stopped on it
  (`art/quiet-queue.ts`: 350 ms after the last pick, then one step at a time
  while the browser is idle), then fades in. A fighter swiped past is never
  painted, and a swipe during the painting puts the rest off.
- Going to Low with the Lobby open draws its stills again with them; a rig
  that comes back hides them (`style.css`, `image.still-fx`).

Cost: nothing per frame. Once per new look, four steps, with the CPU slowed
6 times: usually 4 to 19 ms each, 44 ms at worst (the first Goldmend III
painted; three looks, five times each). They used to be up to 133 ms
together, right after the tap. Ten swipes through the Lobby's fighters at
that speed, three runs: longest task 54 to 65 ms, against 56 to 81 ms on
main, which paints none, and no task over 50 ms after stopping
(`scripts/cosmetic-levels/swipe-cost.spec.ts`). Not measured on a real phone.

**The Wardrobe at Low** plays the Entrance and Victory as a still
moment: a second pair of pictures under and over the worn one
(`art/still-piece-paint.ts`). An Entrance's or a Victory's button shows only
while one is worn or the skin brings its own (a Legendary's landing or scene,
`skins/still-skin-piece.ts`): there is nothing else for it to change. Pictures are cut to the part
painted (`art/painted-part.ts`).

**A tap in the Lobby, at Low and with Reduce motion** (24 Dec) plays the
fighter's Entrance or Victory as the same still picture, behind it and in
front (`lobby/still-stage.ts`, `stillScene`): in over 350 ms, out over
450 ms, the times of a fight's. What a Legendary skin brings itself is in the same
picture, under the worn piece, or alone. No live rig starts and nothing is drawn per
frame. A friend who joins shows theirs, one after another when several join.
Your own two are painted ahead in a queue of their own: the loading curtain
doesn't wait for them, which held it 1.0 to 1.7 s longer. With the CPU slowed
6 times, the widest pair (Skyfall, Eclipse), three rounds: painted 1.9 to
3.2 s after a swipe, in steps of 83 ms at most, the swipe's slowest frame as
without them (450 to 600 ms either way), and no task over 50 ms after a tap.
Not measured on a real phone. `tests/visual/lobby-still-stage.spec.ts` also
checks that no piece lies over a face.

**Reduce motion.** The rig and the Plaza used to stop before their effects.
Now nothing moves, and everything shows:

- An Entrance or Victory is one picture of its own drawing, at the moment the
  piece names (`still`) or, for a burst of sparks, a set one
  (`skins/still-piece.ts`). It is drawn once, then only placed and faded: in
  over 350 ms, out over 450 ms (`animation/still-moment.ts`,
  `plaza/plaza-still.ts`).
- A skin's effects are held at `STILL_AT_MS` (`skins/still-skin.ts`). What a
  skin sheds is run up once per look and facing, then kept, so Stage I
  Mythicals, whose effects are only that, show them too. Held,
  nothing rests on the face: a scan line lies on the chest, and a spark over
  the eyes or mouth goes behind the head (`restOffFace`).
- A Mythical pet's aura is held the same way (`pets/mythic-still.ts`), and at
  Low too, outside a fight.

**Low in a fight: yours last** (`battle/own-first.ts`). Low has room for no
one's skin light or small effects (`mythicAmbient` 0), nor for a pet's glow
and aura. Now you keep your own at every level; the others' go first, as on
Medium, where there is room for one. Measured at Low with every fighter in
Goldmend III and a Comet King pet, three rounds each: 26.7 to 28.0 ms between
frames in a duel, 55.0 to 57.1 ms with four players, on the container's
software renderer (`PERF_QUALITY=low PERF_SKIN=goldmend
PERF_PET=pet-quillpup-cometking`, `battle-performance.spec.ts`). A player who
wears neither pays nothing.

**Auto says so.** When Auto lowers the level by itself, one line tells the
player (`battle/lowered-notice.ts`, `plaza/auto-low.ts`; in the Plaza under the
header, clear of your fighter): a fight's at its next break, never over live
play, and not if the level has gone back up by then; the Plaza's at once. How Auto
chooses is unchanged. Settings' notes for Auto, Low and Reduce motion say what
stays; phones have no room for them and don't show them.

`tests/visual/still-cosmetics.spec.ts` checks that you and a friend wear
them at Low, also when graphics drop while the Lobby is open, that yours are
there when the curtain lifts, also on a phone too busy to be idle or slow
to decode, that a swipe paints nothing until it stops, and that no skin's
effects, ultimate, Aura, Entrance or Victory reaches the picture's edge.
Reduce motion: `tests/unit/still-piece.test.ts`, `rig-still.test.ts`,
`plaza-still.test.ts`, `mythic-still.test.ts`. A fight at Low:
`tests/visual/own-cosmetics-low.spec.ts`, `own-first.test.ts`; Auto's line:
`auto-lowered.test.ts`. Pictures of every screen at every level:
`scripts/cosmetic-levels/`.

### 32. A stage's champion at the screen's own pixels (22 Dec 2026)

The owner, on an iPad Pro 13": the Lobby's champion is drawn less sharp than
the pet beside it. iPhones had it too. Four things softened it, one on top of
the other:

1. **Fewer canvas pixels than the screen's.** A pixel budget held the 13"
   iPad's canvas to 1.8 a point on a 2× screen, and iPhones were held to 2×
   on their 3× screens. The pet had neither limit but its own (1.65 on the
   13" iPad).
2. **Parts painted too small.** Textures stopped at 4 pixels an art unit; the
   iPads' canvas draws 5. Every part was stretched 1.25 times.
3. **Parts never painted again.** They kept the size of the first load. A
   stage that grew after it (a turned iPad, a wider window) drew them
   stretched, 1.25 times on an iPhone 16 and 1.5 on a 17 Pro Max.
4. **A canvas between the screen's pixels.** Its size went in quarter steps,
   and its box was 347.7 points wide, so the browser scaled the whole
   picture by up to 30% and smoothed every line. What the canvas held and
   what the screen showed differed even at the right density.

**Now** (`shop-preview.ts`; the Lobby, the Shop, the Wardrobe, the Fighters
page, the pick room):

- A stage is measured as it is laid out, never as it is seen on the way: the
  Lobby's row slides its stages down from their old size when a friend joins,
  and a champion measured then kept a canvas 10 to 40% too large for as long
  as the party stood (fixed 23 Dec). A resize empties the canvas after the
  frame's drawing, so it is drawn again in that same frame; until then a
  champion was gone for one frame each time a friend joined or left.
- `previewCanvas` gives the canvas exactly the pixels of the box it shows in,
  and that box is whole CSS pixels (`round()` in the stylesheets).
- `previewTextureScale` paints parts as fine as they are drawn, in quarter
  steps up, and `RigPixels.sharpen` (`animation/rig-raster.ts`) paints them
  again when the stage grows: one part after another, each in its place, so
  the fighter keeps its pose and nothing blinks.
- The pet's largest canvas went from 775 to 960 px a side, 2× on a 13" iPad.
- Low graphics is as it was: a still picture in the Lobby, 1× elsewhere.

**Measured** in the Lobby (Voltkit as a Void Knight, a pet beside it; Chromium with
each device's size, density and user agent). "Shown" is canvas pixels a
point, over how far the parts are stretched:

| Device            | Canvas                | Shown (screen) | Parts painted at | Pet shown |
| ----------------- | --------------------- | -------------- | ---------------- | --------- |
| iPad Pro 13"      | 1625×2063 → 1820×2288 | 1.44 → 2 (2)   | 4 → 5.75         | 1.65 → 2  |
| iPad 11"          | 1625×2063 → 1538×1932 | 1.71 → 2 (2)   | 4 → 4.75         | 1.95 → 2  |
| iPhone 17 Pro Max | 975×1238 → 1281×1611  | 2.31 → 3 (3)   | 3 → 4            | 3         |
| iPhone 16         | 813×1031 → 1053×1323  | 2.34 → 3 (3)   | 2.5 → 3.25       | 3         |
| iPhone SE         | 650×825 → 644×808     | 2.04 → 2 (2)   | 2                | 2         |

A screenshot now holds the canvas's pixels unchanged on all five (compared
patch by patch); on main 55 to 93% of the lines' contrast reached the screen.

What a frame costs, CPU of the page's process (ms; medians of three runs of
8 s, the den and the pet hidden, software raster: compare the columns, not
with a phone), and memory (canvas + the look's parts, MB):

| Device            | Own look    | Goldmend III | Memory, own look | Memory, Goldmend III |
| ----------------- | ----------- | ------------ | ---------------- | -------------------- |
| iPad Pro 13"      | 14.4 → 15.8 | 23.6 → 23.6  | 17.1 → 24.4      | 21.9 → 34.3          |
| iPad 11"          | 14.4 → 13.1 | 20.4 → 19.4  | 17.1 → 17.2      | 21.9 → 23.9          |
| iPhone 17 Pro Max | 9.5 → 12.7  | 12.3 → 20.5  | 6.9 → 12.0       | 9.6 → 16.8           |
| iPhone 16         | 7.5 → 10.3  | 9.0 → 15.1   | 4.9 → 8.1        | 6.7 → 11.2           |
| iPhone SE         | 6.2 → 7.2   | 10.1 → 9.4   | 3.0 → 3.0        | 4.2 → 4.2            |

(Runs differ by a tenth to a quarter.) All but the 13" iPad's Goldmend III,
at 41 frames a second on both here, kept over 50.

**Will an iPhone run hot again?** It ran hot on 17 Nov at 3× with SVG parts.
The same phone's size, at 3×, both ways in one build:

| iPhone 17 Pro Max at 3× | SVG parts, as on 17 Nov | Painted once |
| ----------------------- | ----------------------- | ------------ |
| Own look                | 19.7 ms                 | **14.2 ms**  |
| Void Knight             | 30.7 ms                 | **20.0 ms**  |
| Goldmend III            | 69.0 ms                 | **21.3 ms**  |

So it is well under what ran hot, and above what main draws. Only a phone
says how warm that is. `previewDensity` (`render-budget.ts`) is the one
number to lower if it is too much.

**Not done: a smaller canvas at rest.** Most of the Lobby's canvas is room
for a tapped move or an entrance. Cut to the fighter's own frame (948×975
instead of 1281×1611) a frame cost 7% less in its own look, 3% in Void
Knight and 20% in Goldmend III: the work is in what is drawn, not in the
empty pixels. Growing it back for each move was not worth that.

Tests: `tests/visual/stage-sharp.spec.ts` (the five devices, a stage that
grows, the way back from a match, the Shop, the Wardrobe and the Fighters page),
`tests/unit/rig-raster.test.ts`, `shop-preview.test.ts`,
`shop-preview-layout.test.ts` and `render-budget.test.ts`. The measuring
scripts and the pictures: branch `data/lobby-sharp` (never merged).

### 33. The owner's Moto: what is known, and where it stopped (22 Dec 2026)

A Moto G Stylus 2025 (the Android app, 965×434 at 2.81, 60 Hz) felt "giật
lag": a light jerking when casting and when being hit. After the camera push
(#1542) and the taunt prediction (#1543) the owner played four matches on
build 4925826 and felt no change ("vẫn giật lag như cũ"). Broad tuning for
this phone stopped there. This is the state of it.

**`main` in a report's `longFrames` is not a busy main thread.** Chrome's
long-animation-frame entry stays open until the frame is drawn. Tested in
Chromium with the page idle and only the compositor busy: one entry of
579 ms, `blockingDuration` 0, no script. So `main` near the whole frame with
`script` 0 fits a page that waited. `blocked` was added to tell that from
browser work that is not script (this section's matches have none). `by` can name a script that took under half a
millisecond of the frame.

**The freeze in the first second.**

| Match (since the app opened) | Freeze | Began, after live play | Our work |
| ---------------------------- | ------ | ---------------------- | -------- |
| duel, 1st                    | 364 ms | 0.04 s                 | 4 ms     |
| duel, 2nd                    | 83 ms  | 0.02 s                 | 2 ms     |
| raid, 3rd                    | 144 ms | 0.06 s                 | 5 ms     |
| duel, 1st of another launch  | 598 ms | 0.10 s                 | 5 ms     |

- It is always in the first frames of live play, longest in the first match
  after the app opens, and the same build froze again on its next launch.
- Not our script, and not the game's drawing: in a duel replayed in its real
  order (Low), the fight's start linked no WebGL program, drew with no new
  pair of program and blend mode, uploaded no texture over 4,096 px and
  resized no canvas.
- What does change is the page. The countdown leaves, the browser cuts its
  layers anew (`#hud`'s from 965×434 to 188×220, and one more for the menu
  bar), and it paints again what the countdown had held still.
- **Why it paints so much: the enemy arrow.** The arrow circling your
  fighter shows on the first live frames and moves every frame. It had no
  layer of its own, so the browser drew it into the layer of whatever lay
  over it (the score badge, or the menu button with an opponent standing
  still) and painted that again at each move.
- **Most likely cause of the freeze:** the page waits while the browser's
  compositor or the GPU works through that first repaint after the app
  opened. Not proven: the cloud container has no GPU compositing, so the
  freeze itself never showed there.

**The change: on Android each arrow is a layer of its own**, the raid's
toward an ally and toward an attack's answer too (`match-badge.css`,
`.arrow-layers`; `arena-scene.ts` marks the frame). Paint tasks a second in
the same replay (two runs each, software raster):

| Layer of its own                 | Fight's start | Two seconds in |
| -------------------------------- | ------------- | -------------- |
| none                             | 50, 51        | 19, 23         |
| **the enemy arrow**              | **16, 16**    | **3, 3**       |
| none, opponent standing          | 52            | 5              |
| the enemy arrow, opponent stands | 15, 16        | 2, 3           |

In a raid with all three arrows on the move: 179 paint tasks in three
seconds without the layers, **7** with them (one run each).

`#hud` on a layer of its own did as well with an opponent who moved, but
not with one who stood still (52), and it moved the badge's words by part
of a pixel. The menu button's or the countdown's own layer did nothing.
With the arrows' layers boxes stay the same and no pixel changes that an
eye could see (`tests/visual/arrow-layer.spec.ts`: 2 levels of 255 in an
arrow's glow; at 3× a dozen edge pixels of two icons, up to 23). A duel's
page has as many layers as before. iPhone is left alone: it is smooth, and
no iPhone browser runs here to check it on. Whether the freeze goes, only
the phone can say.

**Slow frames near hits and skills: cause not known.** Frames over 34 ms, in
the three duels together: 1.03 a second near a hit on you, 0.86 near your
own skill, 0.36 near neither. Our work was 4–7 ms in the slowest frames, so
it isn't game logic or building the draw calls.

- Near a skill the page paints about twice as much (50 tasks a second
  against 25; four casts, so a rough number): the touch buttons repaint
  while they cool down.
- Near a hit it paints no more than elsewhere. The GPU cost of the effects
  is what is left; it was not measured.
- Hit corrections don't explain it (the coordinator's count): over 7 days about 20 a minute in this
  phone's duels and 31 in iPhone duels, whose jank averages 0.000.

- Two hits of the last match (`farHits`: Pyranda against Lumoth, Sandstorm
  Canyon) left the fighter 65 and 66 px from the push the phone had worked
  out. Not looked into.

The scripts: branch `data/start-freeze` (data only, never merged).

### 34. A worn scene plays on its own canvas in the Lobby (23 Dec 2026)

After section 32 a fighter wearing a wide entrance or victory still stood
soft on iPads: 0.63 canvas pixels a screen pixel in Skyfall or Nova on a 13"
one, 0.75 on an 11" one, and 0.73 to 0.93 in many more once every scene grew
its own (#1611). The Lobby's canvas held the fighter and the room its scene
needs, for as long as the piece was worn, and a canvas two to three times the
fighter's own met the pixel budget (`PREVIEW_PIXEL_BUDGET`).

**Now** the fighter keeps a canvas of its own size, with the room its moves
need, that no scene ever touches. The scene is drawn on a second one behind
it (`stage-scene/scene-canvas.ts`), only while it plays:

- The rig draws the entrance or victory it wears, and the one its skin brings
  (since 25 Dec, `skins/own-scene.ts`), on two layers of their own
  (`FighterRig.worn`): behind the fighter, and in front of it. The one behind
  goes to the scene's canvas. The one in front stays on the fighter's, over
  the fighter; what of it reaches past the fighter's canvas goes on on the
  scene's, where no fighter stands.
- The scene's canvas covers what the scene reaches (`lobbyPad`) and the
  screen shows (`stage-room.ts`), and is let go when the last ink is gone.
  While a skin's own scene plays, for which the Lobby's camera steps back, it
  reaches at least 32 px past the screen (26 Dec). It is measured before the
  camera moves on for the same frame, so the strip that came into view was
  missing from it, and a Void Knight's rift was cut flat for one frame.
  Timed with that room and without, turn about, 12 taps each, CPU slowed
  four times: 50.9 → 50.9 ms a frame for the greatsword on an iPhone SE's
  screen and 114.1 → 119.0 on an iPhone 17 Pro Max's; 51.9 → 52.7 and
  128.5 → 131.3 for the gate. A worn scene moves no camera and gets none: it
  would only pay for it, and where the two canvases meet fell between
  pixels, a shade darker.
- A scene is drawn as finely as it was (`sceneDensityFor`).
- The scene's canvas stands in a box of its own beside the fighter's
  (`.stage-scene-place`), under every fighter in a party's row. Inside the
  fighter's box it lay as high as the fighter, so a friend who joined in a
  wide entrance hid whoever stood before them (found and mended 24 Dec).

One thing looks different: an Aura, and a Mythical's rings, now lie over the
part of the scene behind the fighter, where that part used to cover them.

**Tried first: growing the fighter's canvas while the scene plays**, at the
fighter's sharpness. Nothing could be seen of the switch, but the whole scene
was then drawn that finely too: 92 ms a frame against 56 in Nova on a 13"
iPad, 139 against 67 in Supernova.

**What a frame costs** (CPU of the page's and the drawing process, medians of
three runs of 6 s, software raster, the den and the pet hidden: compare the
columns, not with a phone; runs differ by a tenth to a quarter), and the
canvas pixels held, in millions (4 MB each). Before → now:

| Device            | Worn      | Standing, ms | Scene, ms | Standing, M px | Scene, M px |
| ----------------- | --------- | ------------ | --------- | -------------- | ----------- |
| iPad Pro 13"      | Nova      | 39 → 44      | 55 → 78   | 4.5 → 4.2      | 4.5 → 6.5   |
| iPad Pro 13"      | Flurry    | 37 → 48      | 48 → 81   | 4.5 → 4.2      | 4.5 → 8.2   |
| iPad Pro 13"      | Supernova | 38 → 52      | 68 → 102  | 4.5 → 4.2      | 4.5 → 6.5   |
| iPad Pro 13"      | Balloon   | 37 → 45      | 49 → 72   | 4.5 → 4.2      | 4.5 → 8.3   |
| iPad 11"          | Nova      | 32 → 31      | 45 → 58   | 4.5 → 3.0      | 4.5 → 5.5   |
| iPad 11"          | Flurry    | 37 → 33      | 48 → 60   | 4.5 → 3.0      | 4.5 → 6.9   |
| iPad 11"          | Supernova | 32 → 34      | 61 → 75   | 4.5 → 3.0      | 4.5 → 5.4   |
| iPad 11"          | Balloon   | 42 → 30      | 56 → 55   | 4.5 → 3.0      | 4.5 → 7.2   |
| iPhone 17 Pro Max | Nova      | 27 → 19      | 40 → 38   | 4.5 → 2.1      | 4.5 → 5.7   |
| iPhone 17 Pro Max | Flurry    | 25 → 22      | 37 → 37   | 3.4 → 2.1      | 3.4 → 5.1   |
| iPhone 17 Pro Max | Supernova | 26 → 21      | 56 → 60   | 4.5 → 2.1      | 4.5 → 5.6   |
| iPhone 17 Pro Max | Balloon   | 27 → 23      | 37 → 43   | 3.4 → 2.1      | 3.4 → 5.0   |
| iPhone 16         | Nova      | 23 → 18      | 34 → 39   | 4.0 → 1.4      | 4.0 → 4.5   |
| iPhone 16         | Flurry    | 18 → 21      | 26 → 29   | 2.3 → 1.4      | 2.3 → 3.4   |
| iPhone 16         | Supernova | 23 → 19      | 47 → 50   | 4.1 → 1.4      | 4.1 → 4.6   |
| iPhone 16         | Balloon   | 20 → 18      | 26 → 28   | 2.3 → 1.4      | 2.3 → 3.3   |

Standing, an iPhone holds about half the canvas it did and works no harder. A
13" iPad works 15 to 40% harder: that is the sharpness, on the same canvas as
a fighter who wears nothing. During a scene, for the two or three seconds it
plays, iPhones cost about what they did (6% less to 17% more), an 11" iPad up
to 30% more and a 13" one 41 to 71% more, with up to 15 MB more held.
`sceneDensityFor` is the number to lower if a tablet ever stutters there: the
scene gets softer, never the fighter. Not measured on a real iPad or in Safari.

Tests: `tests/visual/scene-canvas.spec.ts` (every frame of a scene on an iPad
and an iPhone; friends joining and leaving while three play; what crosses the
fighter's canvas edge), `lobby-own-scenes.spec.ts` (what skins bring),
`lobby-rig-edges.spec.ts` (every entrance and your fighter's moves, none cut),
`tests/unit/stage-room.test.ts` and `lobby-pad.test.ts`.

### 35. What a drawn shape costs the processor (22 Dec 2026)

Skill effects are Phaser Graphics: lists of commands that `graphics-render.ts`
turns into triangles every frame. With a big ultimate on the court that is most of
a busy frame: working out points, asking whether a path is convex, cutting it
into triangles, and writing each triangle through a chain of calls. Three
things make it cheap without any change to an effect's code:

- **Vertices go straight into the buffer** (`graphics-list/vertices.ts`): the
  same ones Phaser writes, to the byte (`tests/unit/graphics-vertices.test.ts`
  holds the two together).
- **A filled ellipse or circle is one command**, not a path of points.
- **Convex or not** is answered without angles, and a dot up to 3 pixels of
  radius is an octagon.

An effect's code can choose three more:

- **What stands still: `StillDrawings`** (`graphics-list/still-drawings.ts`). A thing that
  looks the same frame after frame (a hedge, a drift, a scorch mark) is cut
  once and then only put in place: `stills.put(g, name, x, y, alpha, draw)`.
  The name must say everything its look depends on but its place and alpha.
  Things that change size are drawn once too, with `wider` and `higher`, if
  they have no lines (a line would grow with them).
- **What is long between two edges: `BandShape`** (`graphics-list/band-shape.ts`). A
  ribbon, a tongue of fire, a vine, a band of light: `begin()`, `add()` a
  station at a time, `fill(g)`. As a path it isn't convex, and has to be cut
  into triangles anew each frame.

- **What is many small shapes: `PictureSheet`**
  (`graphics-list/picture-sheet.ts`, 24 Dec 2026). A still drawing saves the
  cutting, but the graphics card still paints every triangle: its edges, and
  what lies hidden under another. A picture sheet paints such drawings on one
  texture, once, and puts each as one flat shape close round it. It pays for
  a thing of many overlapping pieces that doesn't change or fade; for a few
  large shapes a still drawing is the lighter. What takes its caster's colour
  is two pictures: the thing without it, and what of it is tinted, in white,
  put over it in that colour. Thin lines ask for `density: "screen"`, and the
  move asks `fits(g)` first: closer than it was painted for, it draws anew.
- **A strip whose two edges you have as points: `fillBetween`**
  (`graphics-list/band-shape.ts`). A path out along one edge and back along
  the other isn't convex, so the general cutter has to find the strip again
  each frame. The edges must have as many points each.
- **A path's points are one command** (`FILL_POINTS`, `STROKE_POINTS`), not one
  for each point, and a row of single triangles is written in one go. The
  same vertices: 10–14% less time in the drawer on lists taken from three
  fights (25 Dec 2026, Node).
- **A layer's list keeps its room** (`graphics-list/command-list.ts`). Phaser
  empties its array at every clear, and the engine gives the storage away and
  makes it again while the next frame is pushed. Its `push` has named
  arguments and no loop on purpose: a rest parameter made twice the garbage of
  the array it replaces. Read a list with `numbersOf`, never by its index.

All three draw the plain way where Phaser's own renderer reads the list (its
Canvas renderer, or another version of Phaser).

Mossloth's garden (`ultimate-fx/garden-pictures.ts`: bed, hedge, flower heads)
is the first on a sheet. Milliseconds a frame takes with the garden in full
growth, painted by the processor in the cloud container (no graphics card,
so only the share saved carries over to a phone), two runs each:

| Level | Court alone | With the garden, before | After | Triangles' corners, before → after |
| ----- | ----------- | ----------------------- | ----- | ---------------------------------- |
| Low   | 9           | 21.3                    | 15.9  | 15,200 → 7,100                     |
| High  | 22          | 47.4                    | 37.6  | 20,300 → 10,600                    |

Whiteout's drifts and ice flowers (`ultimate-fx/storm-pictures.ts`, 25 Dec 2026) are the second. They are pictures only while they stand: on High they
grow, and on both levels the drifts melt, as drawings. A first trial on Low
wrote 289 triangles for them where 2,474 were. As finished they save no time
that can be measured in the cloud container: eight pairs of a 24 s fight on Low
came out 0.03 ms a frame apart, four each way, with 7% fewer vertices. On a
phone's High the sheet is 1,024 × 402 pixels, 1.6 MB.
`tests/visual/picture-sheet.spec.ts` holds each picture to its drawing.

The drawing methods are replaced for the whole page, but the menus' stages (the
Lobby's, the Shop's, a fighter's page) are games of their own on Phaser's Canvas
renderer, which can't read our commands: a layer not drawn by WebGL gets
Phaser's own methods (`graphics-list/webgl-layer.ts`). Without that, a stage was
right until the first match and wrong after it.
`tests/unit/graphics-canvas-games.test.ts` asks for a call of every method the
renderer replaces, and `tests/visual/stages-after-match.spec.ts` compares every
worn piece on those stages before and after a match.

### 36. The Plaza round the Dash Track (25 Dec 2026)

The owner's phones (S26 Ultra, Moto G Stylus 2025) dropped frames on a timed
lap, worst on the track's upper and lower bends, while the read-out said
"main 3% busy". Two things were hidden:

- **"main busy" counted only frames of 50 ms and more.** A page whose every
  frame takes 17–49 ms read as idle. The line is now called **long frames**,
  and two more say the rest: `frames p95` (95 of 100 of the browser's frames
  came no later than this) and `our code … ms a frame (p95 …)`, the Plaza's own.
- **Meeting somebody new was one long task.** All 12–21 drawings of a look's
  moving parts started loading together, and Chrome reads and lays out an SVG
  image on the page's thread the moment it starts loading. The top and bottom
  bends are where the townsfolk and the pitch come into view.

What changed, the picture the same:

- **Painted one picture a task** (`plaza-paint-queue.ts`): a job does one small
  step in a quiet moment, 8 ms at most, then lets the page draw. Your own
  fighter goes first, in the look you wear (what was left of your last look is
  dropped: `yourRigs`), then an emote on your screen, then who is nearest you. The Plaza's own people
  (`packages/shared/src/plaza-cast.ts`) are painted ahead, only in time the
  frames leave over, never on Low or where memory is short. Until then they
  are the still sprite they were before. Sprites are painted in 12 bands.
- **Drawn only where it can show** (`plaza-in-view.ts`): the pond, pads,
  spotlights, gantry, butterflies, dragonflies and birds. A new thing in
  `drawWorld` asks `inSeen(seen, x, y, REACH.…)` first, with room for its
  shadow, glow and moving parts.
- **The lap timer writes its digits** (`plaza-lap-timer.ts`), never its markup.

The gantry's sign stays drawn live: its time changes every frame of a lap, so
a kept picture would be repainted as often.

Measured with `scripts/perf/plaza-lap` (its README), the CPU slowed 4 times,
High, 832×384, the page's thread in ms a frame. Ratios only: this machine's
GPU is a software one.

| Where (everything ahead painted) | Mean |  p95 | Tasks over 50 ms | Longest |
| -------------------------------- | ---: | ---: | ---------------: | ------: |
| The top, day, before             | 28.6 | 39.4 |               10 |  143 ms |
| The top, day, after              | 25.6 | 32.9 |                3 |   57 ms |
| The right side, day, before      | 33.0 | 41.9 |                9 |   90 ms |
| The right side, day, after       | 28.8 | 38.8 |                4 |   71 ms |
| The bottom, day, before          | 26.9 | 38.7 |                8 |  103 ms |
| The bottom, day, after           | 21.0 | 29.8 |                0 |       – |
| The left side, day, before       | 23.1 | 29.7 |                4 |  127 ms |
| The left side, day, after        | 19.5 | 30.1 |                4 |   66 ms |
| Whole lap, day, before           | 27.6 | 37.1 |               31 |  143 ms |
| Whole lap, day, after            | 23.5 | 32.6 |               11 |   71 ms |
| Whole lap, night, before         | 31.4 | 42.6 |               66 |  181 ms |
| Whole lap, night, after          | 24.8 | 33.2 |               23 |   92 ms |
| The ball pitch, day, before      | 16.2 | 25.9 |                8 |  219 ms |
| The ball pitch, day, after       | 10.8 | 16.9 |                6 |  301 ms |
| The ball pitch, night, before    | 18.1 | 29.3 |                9 |   79 ms |
| The ball pitch, night, after     | 15.1 | 25.5 |                9 |  452 ms |

(Before is main with the kept ground and pictures of "Heat", c0e862758. Two
runs of two laps, day and night, turn about, and two at the pitch; p95 is the
places' own, averaged. The same code differs by about 10% from run to run,
the pitch by more.)

**On a real phone:** the owner's S26 Ultra, Chrome, `?perf=1`, 25 Dec 10:30 PM
PT. While running a lap it stays around 58 fps, from about 44 before; both are
what the owner read off the screen, not a capture, and the other Plaza changes
since are in it too (Heat, Orb Ball). The one capture is standing still at the
bottom bend, at night with a gem shower on: 61 fps, frames p95 16.7 ms, our
code 3.7 ms a frame (p95 5.5), long frames 0% (1664×768, a pixel ratio of
2.8125, level on Auto). Not measured: the Moto G, the ball pitch.

Just arrived, while the Plaza's people are still being painted, the mean is
the same as before (24.1 and 23.6 ms on e1f8c426: the painting takes what the
culling gave back), but tasks over 50 ms fall from 42 to 11 in four laps.

**Memory:** bitmaps held after standing still where you arrive settle at 46 MB,
from 32 (High, a pixel ratio of 2.81).

**What is left.** Chrome's own full garbage collections, before and after
alike. In six traced visits of 100 s to the pitch each: 24 before and 17
after, the longest 318 and 301 ms; the visit's longest task was one in 4 and
in 6 of the six (the longest, 549 ms after, was only partly the collection).
The pictures kept ahead don't make one dearer: forced with nothing to throw
away it takes 187 ms before, 183 after, and 181 with nobody painted ahead.
One that lands while people are still being painted may be longer (389 ms
after, 331 before, 305 with nobody painted ahead; six each, and the ranges
overlap). The night pitch keeps its long tasks. The right side stays the
dearest: the fountain's falls and rings are about 3 ms of script a frame at
this slowdown, and a quarter of the GPU's time there.

`tests/visual/plaza-lap-pace.spec.ts` counts the work: pictures a task, markup
written by the timer, pictures put out of sight; and compares 24 places round
the lap, and nine more, with and without what lies off the screen.

### 37. A Keeper's phase on Low: the night is one flat layer (22 Dec 2026)

"Lights On", the phase that ends chapter 3's raid stage, darkens the yard,
fills it with sixteen copies of Inkpurr and leaves one lantern burning. The
night is one flat fill over the court. The raid has a night of its own (a
pool of dark at each lantern that is out, and soft edges); on Low it fades
as the flat one comes in (`raid-gloomshade-art.ts`, `own`), so only one is
paid for.

Median ms a frame at 844×390, on Low, in software WebGL (the cloud
container; no real phone was measured):

|                | The fight before it | The phase, four runs   |
| -------------- | ------------------- | ---------------------- |
| Before         | 24                  | 31 to 31.6             |
| One flat layer | 26.8 and 28.5       | 28.7, 28.9, 30.1, 31.7 |

About 2 ms a frame over the fight it follows, from 7, with every copy kept.

## Historical results (0.5 CPU / 512 MB, 15 snapshots a second)

All measurements were taken on one Linux container (Intel Xeon 2.8 GHz). The
server child ran in a cgroup capped at 0.5 CPU and 512 MB to approximate
the $7 Render instance, while the simulated players ran outside it.
"Before" is the untouched `main` commit with the same, sampled diagnostics
added, so the two differ only in the changes above.

### Movement feel (net-sim, 120 s per link, seeded)

Local correction = how far your own fighter jumps when a snapshot reconciles
it. "Starved" = frames where a moving opponent is drawn standing still.
"Behind" = how far behind the server's present the opponent is drawn
(including the one-way latency).

| Link (one-way latency, jitter)         | Corrections > 4 px | Worst correction | Opponent starved | Opponent behind (p50) |
| -------------------------------------- | ------------------ | ---------------- | ---------------- | --------------------- |
| Good Wi-Fi (15 ms, ±4)                 | 32.4% → **0%**     | 28 → **0** px    | 0% → 0.2%        | 100 → **77** ms       |
| Mobile 4G (45 ms, ±30, spikes)         | 23.2% → **6.8%**   | 36 → 18 px       | 1.7% → **0.2%**  | 133 → 127 ms          |
| Congested (90 ms, ±70, spikes)         | 42.9% → **17.7%**  | 54 → 36 px       | 13.1% → **1.5%** | 183 → 267 ms          |
| Wi-Fi stalls (350 ms freeze every 4 s) | 23.1% → **7.2%**   | 209 → 175 px     | 6.6% → **3.5%**  | 117 → 201 ms          |

On bad links the adaptive buffer trades about 80 ms more opponent delay for
nearly freeze-free movement; the 200 ms ceiling bounds that trade.

### Server (real Socket.IO clients; rooms mix 1v1, 4-player FFA, 4-hero raid)

Two runs each, 20 s after a 5 s warm-up, every fighter fully dressed.

| Rooms (players)                    | CPU, % of one core | Combat ticks (of 600) | Snapshot p50     | Per player, downstream   | Server egress        |
| ---------------------------------- | ------------------ | --------------------- | ---------------- | ------------------------ | -------------------- |
| 24 (80)                            | 23–24 → 26         | 601 → 592–599         | 9.1 → **5.2 KB** | 129 → **75 KB/s**        | 10.3 → **6.0 MB/s**  |
| 48 (160)                           | 41–42 → 41–43      | 555–579 → 556–573     | 9.2 → **5.3 KB** | 120–124 → **70–72 KB/s** | 19.5 → **11.4 MB/s** |
| 72 (240), single instrumented runs | 50 (capped) both   | 444 → 426             | 9.1 → 5.1 KB     | 94 → 52 KB/s             | 22 → 13 MB/s         |

- Bandwidth fell by about 42%. CPU did not change within run-to-run
  noise: a profile shows the server's time going to fixed per-message
  Socket.IO work (30 inputs in and 15 snapshots out per player per second)
  and the simulation, not to payload size.
- At 24 rooms (80 players) ticks stayed on time (p95 9–10 ms against a
  33 ms budget).
- At 48 rooms (160 players) the 0.5 CPU quota was reached: CFS throttling
  dropped 4–7% of ticks, snapshots slowed to 14/s and the tick p99 reached
  60–70 ms.
- At 72 rooms the simulation fell to about 74% of real time. That is not
  playable.
- Memory is not the constraint: RSS stayed at 145–175 MB. Over ten soak
  cycles of creating, fighting in and leaving 8 rooms, the heap after GC
  went from 25.4 to 26.4 MB, and rooms and sessions returned to zero after
  every cycle.

### Browser client (Chromium, phone viewport 844×390 at 2×)

Measurements here are for main-thread JavaScript only. The container renders
WebGL in software (SwiftShader, 3–5 fps), so these are not phone frame
rates.

| Scenario                          | Snapshot size p50 | Snapshot handling p50 | Scene update p50 |
| --------------------------------- | ----------------- | --------------------- | ---------------- |
| 1v1                               | 3.5 → **1.8 KB**  | 0.9 → 1.0 ms          | 2.2 → 2.8 ms     |
| 4-player FFA, simultaneous skills | 6.9 → **3.4 KB**  | 1.2 → 1.3 ms          | 5.8 → 5.6 ms     |
| 4-hero Emberwing raid             | 9.5 → **5.8 KB**  | 3.2 → 3.5 ms          | 4.7 → 5.0 ms     |

Handling and update times are unchanged within noise. Memory across six
battle → Town → Shop → Wardrobe cycles (heap after GC):

| Cycle  | 0    | 1    | 2    | 3    | 4    | 5       |
| ------ | ---- | ---- | ---- | ---- | ---- | ------- |
| Before | 29.5 | 37.3 | 43.6 | 50.3 | 56.0 | 61.0 MB |
| After  | 31.0 | 31.9 | 30.7 | 31.6 | 31.7 | 31.1 MB |

## Current capacity: Render 0.5c-512mb (0.5 CPU / 512 MB, Oregon)

**Since 30 Dec 2026, 5:13 PM PT, the server runs on the 0.5 CPU / 512 MB
plan (`0.5c-512mb`, `render.yaml`)**, chosen by the owner while few people
play. In the week before, the busiest minute used 6% of one core and 203 MB
(Render's metrics), and the busiest hour of the last 14 days had 7 matches.

Measured the same day on main (d8a124c79) with `scripts/perf/server-load.ts
--profile host`, 10 s warm-up and 30 s measured, one run each, the server
process alone in a cgroup held to 0.5 CPU and 512 MB (Xeon 2.1 GHz, Node
22.23.5; Render's own CPU may be faster or slower):

| Rooms (players fighting) | CPU, % of one core | Tick p95 / p99 / max | Snapshots a second | Memory |
| ------------------------ | -----------------: | -------------------- | -----------------: | -----: |
| 6 (20)                   |                 12 | 3.1 / 3.6 / 6.3 ms   |                 30 | 187 MB |
| 12 (40)                  |                 18 | 5.4 / 6.5 / 9.4 ms   |                 30 | 185 MB |
| 18 (60)                  |                 23 | 6.5 / 7.7 / 56 ms    |                 30 | 210 MB |
| 24 (80)                  |                 30 | 8.1 / 11.6 / 69 ms   |                 30 | 229 MB |
| 36 (120)                 |                 45 | **59 / 87 / 191 ms** |                 30 | 191 MB |

A tick has 33.3 ms. So up to about 60 people fighting at once is smooth, 80
has a rare hitch, and 120 is not playable: the server spends its half core
in bursts and is then held back. People in the Lobby or the Plaza, bots and
spectators are not in this test. **Move back to `1c-2g` (here and in Render)
before 2.0 opens, before an ad or a feature, or once about 40 people fight
at the same time.**

## Before 30 Dec 2026: Render 1c-2g (1 CPU / 2 GB, Oregon)

**From 23 Nov to 30 Dec 2026 the server ran on the 1 CPU / 2 GB plan
(`1c-2g`, $25/month)**, chosen ahead of the App Store launch. Read-only
Render inspection on 23 Nov PT confirmed one instance in Oregon, a one-core
CPU limit and 2,147,483,648 bytes of memory. Use the verified default
`server-load.ts` profile above for all new capacity measurements. The
half-core tables above are retained as history; doubling their player
counts does not establish this plan's capacity, especially after moving
from 15 to 30 snapshots a second.

The current audit and measured 1c-2g baseline are in
[battle performance audit](battle-performance-audit-2026-11-23.md).
Treat any player-count estimate as specific to its workload: the current
load script uses default fighters and one raid boss, and does not include
Plaza visitors, spectators, player bot AI, all boss phases, real account refreshes
or a real mobile network. Profile these before publishing a supported
concurrent-player count.

On the one-core plan, `cpuPercent=100` consumes the full quota. Track tick
duration, tick lateness, event-loop delay and queueing, not only average
CPU: a tick that exceeds 33.3 ms misses the combat budget even when a
five-minute CPU average looks small. `ARENA_DIAGNOSTICS=60` enables the
detailed server log; changing production settings still needs the owner's
approval. Use the existing per-match `serverHz`, `tickLateP95` and
`tickMsP95` alongside client reports. More RAM cannot fix input arriving
late from a phone.

At 30 snapshots a second, the earlier 24-room test measured roughly
150 KB/s per player (section 17), about 530 MB per hour of continuous
fighting. Use the new run's actual byte count for bandwidth planning.

## Remaining bottlenecks and limits

- Server CPU per player is dominated by Socket.IO message overhead. Further
  gains would need fewer messages (for example batching two inputs per
  packet). That trades latency and prediction timing, so it was not done
  here.
- Raid clients redraw arena scenery into Graphics objects every frame.
  Caching the static parts would mean splitting the per-boss art functions.
  That should be profiled on a real phone GPU first; it was not changed here.
- Corrections on poor links come from inputs arriving bunched or late,
  which no client can predict. The input queue keeps them to one step per
  event instead of one per snapshot.
- Not tested on physical devices: iPhone/Android frame rates and thermal
  behaviour, the Auto quality governor on real GPUs, iOS Safari and the
  installed PWA's background/resume over a real mobile network. Lifecycle
  logic is covered by unit tests (governor pauses, interpolation resync,
  server stale-input stop) and the existing Chromium touch-recovery and
  iOS-app checks.

## Input và hit trace — 24 Nov 2026 (đợt 3)

`GameEvent.at` là simulation time của hit (giây, làm tròn ms). Phép đo
`hitsFar` nay tính cả tuổi hit trong snapshot và loại event `miss=true`.
`hitTraceVersion=1` đánh dấu cơ sở đo mới; không so trực tiếp việc số mẫu
giảm với bản cũ để kết luận hit-test đã tốt hơn. Server cũ thiếu `at` vẫn
được hỗ trợ và được ghi `timed=false` trong trace.

Report cuối trận có thể thêm `slowInputs` (tối đa tám action chậm nhất từ
80 ms) và `farHits` (tối đa tám gap trên 24 world px). Input trace giữ cùng
một thao tác: delivery, deadline, total ms, nguồn điều khiển và optional
`frameGapMs`. Khoảng frame này không có nếu thiếu lịch sử hoặc qua pause
trên 2 s; nó chưa phải phép đo GPU hoặc native event queue. Không xuất
input timestamp tuyệt đối, người chơi hoặc room id. Nested schema strict
và export whitelist áp dụng cho từng hàng. Xem
[báo cáo đợt 3](battle-input-hit-session-3.md) cho reproducer, chi phí wire,
negative control và giới hạn trước khi có trace thiết bị thật.

## Plaza capacity: 40 → 50 (16 Dec 2026)

One Plaza copy held 40 players (`PLAZA.capacity`); the owner asked for more
room. Measured with 40, 50, 60 and 80 visitors standing round the fountain,
all in each other's view (the worst case), walking with a wandering stick.
Raw numbers: branch `claude/plaza-capacity-data`,
`docs/balance-runs/plaza-capacity/`. Tools: `scripts/perf/plaza-capacity-server.ts`
(the real `PlazaWorld`), `scripts/perf/plaza-capacity-client.spec.ts` (the
visual harness with a CDP CPU throttle; run it with
`--config scripts/perf/plaza-capacity-playwright.config.ts`).

**Server** (20 Hz step, every view at 10 Hz, one core of the cloud container;
the budget is 50 ms a tick): `step` averages 1.4 ms at 40, 1.7 ms at 60 and
2.3 ms at 80 (p95 2.1 / 2.6 / 3.1); sending all views 0.4 / 0.7 / 1.0 ms;
bytes a second to one player 9.8 / 13.7 / 17.8 KB (JSON, with each player's
one-time profiles, 6.8 / 9.4 / 12.0 KB, inside). The server is not the limit.

**Client** (Chromium on the CPU renderer, so read it against the 40 row, not
as a phone's fps; the harness's server shares the page's thread, so its cost
is inside). A first 6 s sample looked like 60 cost +5%; it was noise. The
real test is 1440×900, 20 s samples, three repeats in alternating order,
median of the three:

|                             | 40      | 60               | 40 (again) | 50              |
| --------------------------- | ------- | ---------------- | ---------- | --------------- |
| frame, unthrottled          | 25.4 ms | 28.1 ms (+10.5%) | 24.9 ms    | 25.3 ms (+1.6%) |
| script a frame, unthrottled | 7.2 ms  | 7.9 ms (+9.6%)   | 6.9 ms     | 7.0 ms (+1.9%)  |
| frame, 4× throttle          | 139 ms  | 177 ms (+27%)    | 145 ms     | 144 ms (−1%)    |

On a phone-sized view (844×390) the cost does not move with the crowd. 60 is
over the 10% rule on a big view, 50 is inside the noise, so the capacity is 50. Not measured: a real GPU or phone (the CPU renderer dominates desktop
frame time), and account 1's finding that the 2× sprites'
`imageSmoothingQuality = "high"` draws are about 70% of Plaza script time;
the script cost is roughly 0.2 ms a visitor unthrottled, and that is the
first place to look to go past 50.

## A fight on tape: comparing two builds' frames (24 Dec 2026)

`PERF_GPU=1` of `tests/visual/battle-performance.spec.ts` plays one fight in
real time to compare two checkouts: `PERF_QUALITY=low|high`, `PERF_SECONDS=12`,
and `PERF_SQUAD` with four champions' ids (`mossloth,terradon,tidefin,auralynx`;
`heavy` as before). CI doesn't set it: its profiles are unchanged.

Since 24 Dec the fight is worked out before its clock starts, and each frame
first takes the snapshots due by then, as a page takes what a server of its
own has sent. Before, a timer in the page worked the fight out as it went.
Painting on the CPU keeps that page busy all the time, so the timer waited:
in 27 to 45% of the frames the fight was more than 0.2 s behind the clock, at
worst 2.5 s, and then it rushed. Two builds froze at different moments, so
they never drew the same fight. The check that the sample follows the
server's clock compares only the sample's two ends, and mostly passed; a
second one now asks it of every frame (`worstBehindMs`). The first check and
its limit are as they were.

It was found by a contradiction: main 7f3184f59 against the redrawn moves
(c33b068ae), Auralynx, Mystowl, Glacelle and Tidefin at High. Live, 17 to 23%
more time between frames; the same fight stepped frame by frame on both
sides, 6% less paint. With each frame taking what is due, the live fight and
one stepped at the live frames' own times draw the same vertices, second by
second. The rounds of every way of playing it, the discarded ones too, are in
`effect-cost/raw/` on the branch `claude/skills-upgrade-a-pictures`.

A build can weigh less than another at 30 frames a second and more at 12:
effects made of many short strokes and glows thin out when frames get long,
and drawn shapes do not. So compare at the frame rate the fight really has.

The match also opens in its countdown now, and waits for the effects'
rehearsal, so that both builds start the fight as a player's phone does. The
server's own work is left out of the frames: no player's page does it.

### The redrawn moves against 1.1: the verdict (24 Dec 2026)

Main c05b28971 (what 1.1 players have) against the 18 champions' redrawn moves
with every saving that changes no picture. Three squads of four dear kits,
every ultimate cast as soon as it is charged, six rounds of each, all on the
clock. **These are not a phone's milliseconds**: a cloud container, 4 cores of
an Intel Xeon at 2.3 GHz, Chromium painting on the CPU. Read the change, not
the size. Median frame, mean change and its 95% range:

|                              | Low                        | High                      |
| ---------------------------- | -------------------------- | ------------------------- |
| Time between frames          | +5.8%, +2.4 ms [−0.2, 5.1] | +3.1%, +2.4 ms [0.5, 4.4] |
| The browser's work, all told | +2.2 ms [−0.2, 4.5]        | +0.5 ms [−1.7, 2.4]       |
| Our script                   | +21%, +1.0 ms [0.7, 1.3]   | +17%, +1.0 ms [0.8, 1.2]  |
| Our script, 95th percentile  | +22%, +1.8 ms [1.2, 2.4]   | +20%, +2.0 ms [1.6, 2.5]  |

The aim was +5% at Low and +10% at High. The time between frames is there
at High and at the line, within the error, at Low. The script is not, and was
accepted: players' phones report 3 to 4 ms of it at the median (Android, 8–24
Dec), so it is about 1 ms of a 16.7 ms frame.

- **What the moves cost** is edges: more, smaller shapes. They cover about
  the same pixels as before (−9 to +8%), in fewer draws at Low. Painting on a
  CPU charges for edges; a graphics chip should charge little, but no phone
  has been measured.
- **What saved the most** was not in the moves. An ultimate's dim and its wash
  of colour were two layers over the whole view; `screen-veil.ts` lays them as
  one, with no pixel more than 2 steps of 255 away. A frame that shows it takes
  19.5 → 13.7 ms at Low and 49 → 34.5 ms at High here. **Count the layers over
  the whole view first**: they are the dearest thing a frame paints.
- **Six kits of 18** are over their share of the limit at Low by themselves
  (Mossloth, Tidefin, Terradon, Lumoth, Auralynx, Pangrove), one at High
  (Mossloth). All 18 together paint about as much as before.
- **Trimming the moves' art** at Low was tried in ten places and turned down:
  0.04 to 0.25 ms each, and three looked worse. The first thing to switch off
  if phones fall short at Low is the dim and wash itself (about 2 ms more a
  frame here): `Fx.drawUltimate`.

The table was measured before Overgrowth's garden stood as pictures
(section 35). That takes about half of what the garden adds to a frame, 5 of
12 ms at Low and 10 of 25 at High here, and no squad has been timed with it.

Every round, the tools and the pictures: `effect-cost/` on the branch
`claude/skills-upgrade-a-pictures` (`GAINS.md`, `ART-CUTS.md`).

**The slow frames** (script over 16.7 ms; 7 of 4,847 frames at Low and 15 of
2,659 at High, nearly all in the squad of Voltkit, Cindrake, Tidefin and
Lumoth) are the opening rush, not one move. All but one of that squad's came in
its first 3.6 seconds, when four fighters cast everything they have at once: at its fullest
second a frame of 2.0 (stepped frame by frame) draws 126 thousand vertices at High (main 73), a second
later 46. A processor profile shows no build, load or first paint in them, and
rehearsing every move twice behind the loading screen changed nothing. The
largest part is Riptide, about 40 of the 126 (its foam lip 17); its discs
already have as few corners as still look round. So fewer slow frames would
take less foam, not a cache.

### Checking it on real phones, in a few minutes

One Android and one iPhone, on the version that has the redrawn moves.

1. Turn the read-out on: tap the title **Graphics** in Settings five times
   within 3 seconds ("Frame rate read-out on"). In a browser, `?perf=1` in the
   address does it too.
2. Settings → Graphics: **Auto**. PLAY → **Free-for-all**, as **Voltkit**. Bots
   fill the empty seats. Stay near the others and cast the ultimate each time
   it is ready.
3. Take a screenshot while ultimates are on screen, and one near the end.
4. The same again with Graphics on **Low**.

The read-out's first line is the last second: `58 fps p95 21ms stut 0%`.
`p95`: 95 frames of 100 were shorter than this. `stut`: the share of the time
spent in frames that missed 30 a second. The second line starts with the
level Auto has picked. A 90 Hz screen that misses frames is held to an even
45 fps on purpose (`frame-cap.ts`): that is fine.

|      | Fine                              | Too slow                          |
| ---- | --------------------------------- | --------------------------------- |
| Auto | 45 fps or more, `stut` under 5%   | Auto falls to Low and stays there |
| Low  | 45 fps or more, `p95` under 33 ms | `stut` 5% or more in both matches |

Low too slow: look at the match's own report, saved as it ends (section 10),
before changing anything. `workP95` under 16.7 ms with long frames means the
graphics chip can't keep up: switch the dim and wash off at Low first.
`workP95` over 16.7 ms means our script: that switch won't help. Play one
match on 1.1 on the same phone if there is doubt: what it does there is what
2.0 is held to.

## Steps go out on time on a busy page (23 Dec 2026)

Your steps go out on a timer (`battle-input-clock.ts`). When every frame
fills the page, Chromium draws first and runs the timer late, about once in
two frames, and a wake sends three steps at most. So steps came in bunches,
and under about 15 fps some were never sent: the server holds your fighter
still on a tick with no input, so it ran slower than its speed. Now each
frame of a fight also asks the clock (`frame()`), before it draws. The
deadlines are the same, so nobody gets a step early or an extra one, and the
server's queue and limits don't change.

A duel on Low, 852×393, in the cloud container's Chromium (CPU renderer), 8 s
each; "busy" is a page that works that long every frame. Two runs each:

|                | fps before / after | steps a second, before | after      | longest 5% of gaps, before | after       |
| -------------- | ------------------ | ---------------------- | ---------- | -------------------------- | ----------- |
| CPU 4× slower  | 28, 27 / 28, 27    | 29.9, 30.0             | 29.9, 29.9 | 86, 90 ms                  | 50, 48 ms   |
| CPU 8× slower  | 20, 16 / 22, 21    | 30.6, 25.8             | 29.9, 30.1 | 109, 150 ms                | 63, 62 ms   |
| CPU 12× slower | 14, 9 / 11, 15     | 21.2, 13.0             | 29.7, 30.0 | 145, 282 ms                | 117, 79 ms  |
| Busy 60 ms     | 12, 12 / 12, 12    | 16.2, 15.5             | 30.1, 30.0 | 172, 173 ms                | 86, 86 ms   |
| Busy 120 ms    | 7, 7 / 7, 7        | 7.1, 6.9               | 30.0, 30.3 | 293, 293 ms                | 142, 143 ms |

`battle-frame-time.spec.ts` holds this: at five frames a second every frame
sends a step. Without `frame()`, 6 to 10 of its 12 frames send none (8 runs).

Who it helps: of the 116 match reports kept since 1 Dec, 115 ran at 55 fps or
more, their steps on time (median `sendGapP95` 38 ms). The one slow match
(25.6 fps) had 88 ms. Not checked: a real slow phone, and Safari, whose
timers may wait differently.

## A figure fades as one picture (25 Dec 2026, version 2.0)

A fighter is some twenty pictures one over another in a Phaser container, and
Phaser gives the container's alpha to each: at half strength (stealth as you
and your allies see it, a fighter down, Shadopus's and Duskveil's entrance and
victory) the shell showed through the belly and the flag through the hat. Now
a figure whose alpha is under 1 is drawn whole on a sheet, and the sheet laid
on the court at that alpha (`animation/whole-fade.ts`).

- **A fight** has one sheet for all its figures (`animation/fade-sheet.ts`),
  as wide as the screen and half as tall, made with the first fighter behind
  the loading screen. It is filled once a frame, before anything is drawn on
  the screen, so a phone's graphics card doesn't leave the screen's picture
  halfway. With nobody fading it isn't touched.
- **A stage's canvas** draws its figure on a sheet of its own size, let go once
  the figure is whole again.
- **Duskveil's wisps**, drawn round it as an effect, take the figure's strength
  themselves. A skin's floor rings and a team's ring keep their own.
- **Nothing is made in the fight:** `match-nothing-loads.spec.ts` has everyone
  in the teams fight go in and out of stealth all the time. A figure that
  doesn't fit on the sheet (a close-up) makes it as tall as the screen, once.

Measured in a 2v2 with two in stealth and one down (844×390 at 2×, the cloud
container's Chromium, CPU 4× slower, ten rounds each way in turn, medians):

| Graphics | frame, before / now | drawing it, before / now | draws, before / now |
| -------- | ------------------- | ------------------------ | ------------------- |
| Low      | 30.3 / 30.2 ms      | 1.95 / 2.23 ms           | 4 / 5               |
| High     | 54.5 / 54.7 ms      | 2.24 / 2.70 ms           | 4 / 5               |

Not checked: a real phone. `tests/visual/whole-fade.spec.ts` holds the look:
every pixel is the whole figure's mixed with the floor's.

## A refused decode is not a missing picture (24 Dec 2026)

`img.decode()` readies a painted picture before it shows. Chromium before
version 150 (May 2026) refuses it, with "EncodingError: The source image
cannot be decoded", once a page is decoding more than it may hold: 128 MB on
Android, 256 MB on a desktop with 4 GB of memory or more
(`cc/tiles/image_decode_cache_utils.cc`; Chromium's change cb0c0d8 stopped
it). The picture has loaded and still draws. So the client asks through
`pictureReady` (`art/picture-ready.ts`), which fails only for a picture that
can't be shown, and `tests/unit/picture-ready.test.ts` fails on a bare
`decode()`.

Measured in Chromium 141:

- **Which pictures:** with the limit full, 200 of 200 PNGs were refused and
  drew right all the same; 0 of 400 SVG drawings were. Files that decode only
  SVG (pets, rigs, stage pictures) keep their own `decode()`.
- **In play:** the Lobby and chapter 1's opening ask for 392 decodes, about
  100 MB in all but not at once: none refused.
- **With the limit kept full:** 320 were refused. The comic's panels lost
  every backdrop, and the Lobby fell back to its ink den.

It matters most for the story's comics, which decode all their pictures as
they open, up to 145 MB for one still to come. Not checked: a real Android
phone, and Safari.

## A part kept its whole sheet (24 Dec 2026)

A pet's parts are cut out of one sheet a view (`pets/pet-paint.ts`), about
98% of it empty: up to 9.6 MB on a 3× phone, five or more sheets a pet. The
sheet was emptied after the cut, yet its pixels could stay: a browser may
keep a canvas's drawing as a note and draw it only when somebody uses the
canvas, and the note holds what it draws from. Most of a pet's views are
never shown, so their parts held their sheets until the page closed.

`finishDrawing` (`pets/finish-drawing.ts`) draws each part once into a canvas of
one pixel, which makes the browser finish it, before the sheet goes. Nothing
is read back. Use it wherever a picture that is kept is drawn from one that
is let go.

Twelve pets painted at 3.2 px a unit, their parts 11 MB in all, memory of all
the browser's processes:

| Chromium with its test experiments | before → after painting |
| ---------------------------------- | ----------------------- |
| without `finishDrawing`            | 617 → 1,112 MB          |
| with it                            | 522 → 548 MB            |

Only Chromium with Google's test experiments on kept the sheets
(`--disable-field-trial-config`, which Playwright passes, turns them off, and
then nothing stayed). Chrome tries such experiments on some of its players;
which of them have this one, and what Safari does, is not known. So this
guards against it, and is not proof that phones lost this memory.
`tests/visual/pet-sheets-let-go.spec.ts` holds it, in a browser of its own
with the experiments on.

**Read again for the 2.0 pets (31 Dec 2026).** CI's Chromium (141, the
headless shell) read 667 → 861 and 670 → 847 MB for them, where nine earlier
runs of version 1's grew 34 to 110 MB. Why it read more is not known. In
Chromium 159 here the two casts hold the same, the second dozen pets grew by:

| Chromium 159                                 | Version 1's   | 2.0's         |
| -------------------------------------------- | ------------- | ------------- |
| whole Chromium, canvases in memory           | 99 to 139 MB  | 112 to 138 MB |
| the same, `finishDrawing` undone             | 641 to 655 MB | 650 to 691 MB |
| headless shell, canvases on its emulated GPU | 211 to 268 MB | 241 to 277 MB |

In the headless shell undoing `finishDrawing` changes nothing, even with
canvases in memory: a test there can't see the fault, and what grows is the
GPU's own store. So the reading that is judged runs in the whole Chromium with
canvases in memory, after a first dozen pets and once memory has fallen, at
the same limit as before. (The table's other readings were taken once and are
not in the test.)

## Fine pictures of pets: only the last few are kept (31 Dec 2026)

A pet's pictures are painted when it is first shown, never all 67 ahead, and
used to stay until the game was closed. The 2.0 pets' parts are bigger than
version 1's. It is their art, not empty room (they draw on 69% of their boxes,
version 1's on 71%): the coats, hats and what is on their backs are larger.
All five views of a pet's parts:

| Where                          | Paint, px a unit | All 67, v1 → 2.0 | Heaviest pet |
| ------------------------------ | ---------------- | ---------------- | ------------ |
| A match, every graphics level  | 1.6              | 23 → 34 MB       | 0.7 → 0.9 MB |
| The Shop's stage, on any phone | 6.4              | 341 → 498 MB     | 10 → 13 MB   |

A match holds only its own fighters' pets. But a player who looked at every
pet in the Shop held them all, 498 MB, until closing the game. Now paints
finer than 3.2 px a unit are kept for the last four pets looked at
(`pets/latest-kept.ts`, used by `pets/pet-paint.ts`): about 30 MB, at most
some 50. An older pet is painted again when picked again. A match's, the
Plaza's and the story's pictures stay as before, so nothing is painted twice
in a fight. `tests/visual/pet-fine-kept.spec.ts` holds it.

At Low the Lobby, the Shop and the Plaza paint no parts, only still pictures.
A match paints its pets' parts at Low too; only Reduce motion shows a still.

## The same fight on two builds (25 Dec 2026)

On 24 Dec a Moto G Stylus 2025 ran three battles in Chrome on e7abe1e far
below its pace of 21 Dec. Had something merged in between made battles
dearer to draw? One seeded fight was replayed on both builds, 965×434 at
2.81, on one machine without a graphics chip, so counts and ratios only
(`scripts/perf/battle-pace`, its numbers in `runs/`). "Dressed": one
fighter wears Borealis, Goldmend and a Comet King Quillpup. One run a case.

| Low, dressed | Draws, 4925826 → e7abe1e | Triangles       | Filled, screens | Our step, ms |
| ------------ | ------------------------ | --------------- | --------------- | ------------ |
| Duel         | 48 → 53                  | 10,025 → 9,982  | 1.98 → 2.03     | 3.6 → 2.9    |
| 2v2          | 85 → 90                  | 14,280 → 13,733 | 2.53 → 2.50     | 4.9 → 3.8    |
| Free-for-all | 90 → 96                  | 13,892 → 13,462 | 2.47 → 2.54     | 4.7 → 3.6    |

- **No case got dearer.** At Medium and High (duel, 2v2) draws differ by
  about one at most, triangles fell 15–21% and filled area stayed within 3%.
  54b059d, the build of the phone's smooth Chrome matches, counts like
  4925826 at Low.
- **The few draws more at Low** are your own pet's aura and skin's light,
  which stay at Low since #1592 (four to five draws, under 0.01 screens),
  and the shadows' one picture (#1616).
- **Any aura or skin:** 23 auras and 28 of Pyranda's skins, standing still
  at Low, differ by at most five draws and 0.01 screens between the builds.
- **Round the canvas** the browser puts together fewer tiles a frame (Low
  duel: 1.18 → 0.68 screens) and rasters less (416 → 159 tasks in 6 s).
- **Sound** (#1595) takes no more of a core: 2.5% → 2.1% in a duel, 3.9% →
  2.4% in 2v2 (means of two runs).
- **A session leaves nothing behind:** Plaza, Lobby, two duels, a 2v2: the
  old WebGL contexts are gone, a battle's textures stay at 42–46 MB.

What the phone's own reports add (`arena_perf_reports`): in the slow frames
our work was no longer than in the others, and on 21 Dec it held 83 fps at
High where on 24 Dec it could not hold 60 at Low, which fills far fewer
pixels. So the graphics side was slower whatever was drawn. The phone was
already hot from the Plaza when these three began.

**Heat is not the whole of it.** An hour later (1cd886b, 25 Dec, straight
into 2v2s with Hard bots, no Plaza) the first 15 s already ran at 47.6 fps,
the two matches at 51.3 and 55.6 fps with 12% stutter, and the second one's
last seconds were back at 59.9 with none: heat does not mend itself in a
match, a lighter court does. This phone has no older match of four in the
reports, so four fighters may always have been too much for it. The same
seeded 2v2 at Low, everyone standing and one a side down:

| Low, one dressed              | Draws | Triangles | Filled, screens | Vertices sent, KB |
| ----------------------------- | ----- | --------- | --------------- | ----------------- |
| Duel                          | 53    | 10,010    | 1.98            | 821               |
| 2v2, four up                  | 90    | 13,726    | 2.40            | 1,126             |
| 2v2, two down                 | 85    | 10,890    | 2.01            | 893               |
| 2v2, two down, you among them | 72    | 4,517     | 1.65            | 371               |

The last two rows have as many standing. What went in the last one is the
dressed Pyranda, her aura and her skills: well over half the triangles, nearly
all of them shapes built anew each frame (Phaser Graphics).

Of the 0.39 screens between four up and two down, 0.30 are an ultimate's dimming and
wash, two fills of the whole view. (In this fight somebody casts one every
few seconds, more than people do.)

**Which of these the phone is slow at, only the phone can say:** open the
game with `?perf=1&try=1` and play a match against bots
(`apps/client/src/perf/trial/`). Every three seconds it leaves one thing
undrawn (the names, everything of the page over the canvas, glows, rings and
auras, fighters, particles, the court, or all of it), or draws at density 1,
or sends its vertices another way, with a normal stretch before and after
each. When the match ends a table says what each was worth against the
normal stretches beside it; a second match adds to it. Gains that differ much
from one time to the next are chance. It sends no match report, saves
nothing and leaves Auto's level alone. A round takes a minute.

What it looked like in the rows, all on Auto: 58.8 fps in the first 15 s
(duel, Low), about 54 once Auto had climbed to Medium; 53 → 48 in the next
duel, which ended at Low; 51 → 41 within a minute in a 2v2 at Low, and flat
from there. The second duel's `start` says Low too, but it repeats the first
one's (a rematch keeps the scene, #1584): Auto had just climbed, and the 2v2
after it began at a Low it had `measured`. So Auto most likely stepped down
during that duel, and the pace did not come back.

Compare Chrome with Chrome and the app with the app: every match on this
class of phone from 21 Dec, 3:30 AM PT, to 23 Dec was in the Android app, the ones
before and after in Chrome.

Not measured: a real phone's graphics chip, its browser's version, and the
frames near hits (section 33).

**`objectsP50` in a report is not a cost.** It counts the scene's whole list,
hidden pooled pictures too, and grows from match to match: 87 to 203 over
five matches on 21 Dec, at the same pace. Newer builds send `shownP50`, only
what shows (`battle/shown-objects.ts`).

**The budget:** `tests/visual/low-frame-budget.spec.ts` holds four dressed
fighters at Low, 2v2 and free-for-all, to 110 draws and 1.95 megapixels
filled a frame. Both builds pass it. It fails when Low draws at 1.5 pixels
instead of 1.25 (2.4 megapixels).

## Requests a tap makes (30 Dec 2026)

The owner, trying 2.0: putting on several skins in a row, or changing
avatar again and again, said "too many requests". Every piece put on was
one request, and the server's "account-changed" after it made the app load
its whole account again: seven or eight more. All of `/api` then shared 120
requests a minute for one address, so about a dozen quick taps used it up,
and dressing 18 fighters in a set did so in one press.

**What a tap costs.** HTTP requests to `/api`, counted in the visual harness
with an answer 80 ms away (`tests/visual/net-server.ts` says what the real
server says after a change). "1.x server" is the new app on a server that
doesn't know `/api/wear`:

| Action                                | Before | After | After, 1.x server |
| ------------------------------------- | -----: | ----: | ----------------: |
| An avatar                             |      9 |     1 |                 7 |
| 10 avatars, each waiting for the last |     27 |    10 |                15 |
| A title                               |     11 |     2 |                 7 |
| An aura                               |     11 |     3 |                 8 |
| A pet's look                          |     10 |     2 |                 7 |
| A den                                 |      3 |     1 |                 1 |
| A skin                                |     10 |     1 |                 6 |
| Put on 5 pieces just bought           |     30 |     2 |                13 |
| Dress 18 fighters in a set            |    137 |     2 |                26 |
| Buy a cart (2 purchases)              |     18 |    10 |                14 |
| Buy the set of 18                     |     15 |     8 |                12 |
| Starting the game                     |     27 |    26 |                26 |
| Open the Shop                         |      3 |     5 |                 3 |
| Open the Wardrobe                     |      3 |     3 |                 3 |
| Open Fighters                         |      0 |     0 |                 0 |
| Open Friends                          |      1 |     1 |                 1 |
| Open Ranks                            |      1 |     1 |                 1 |
| Open Missions                         |      2 |     2 |                 2 |
| Open the Journey                      |      0 |     0 |                 0 |
| Open your profile                     |      7 |     7 |                 7 |
| A minute in the Lobby                 |      2 |     2 |                 3 |
| A match's end                         |      9 |     6 |                 6 |

40 avatar taps in about 2.4 s: at most 3 requests in all (`request-budget.spec.ts`). The harness has no daily gift, so the old numbers for an aura, a pet's look, a den and a skin hold one or two asks for it (18 of the 137).

**What you put on goes through one place**, `apps/client/src/wearing/`:

- `wardrobe.ts` holds what you wear and is the one way to change it
  (`wear`, `tap`). Screens read what shows (`AccountUI.economy`,
  `raidLook`, `avatar`, `account`, `dens`), which has your choice at the
  tap. Where the server's word matters (your party's friends read your look
  from the database), read `.saved`.
- `outbox.ts` keeps the last choice for each place (a fighter's skin, the
  aura, the avatar…), waits 350 ms for the next tap (2 s at most), and sends
  all of it in one request, never two at a time. A refused piece is dropped:
  what is truly worn shows again, with one line.
- `worn.ts` lays the choices over what the server said. What was saved in
  the last 6 s is laid over a load too: it may have been asked for earlier.
- `send-pieces.ts` asks `POST /api/wear` (up to 32 pieces; the answer names
  the refused ones), or the older one-piece routes on an older server.
- `account-news.ts` answers "account-changed": nothing for what this device
  put on, the account alone after its own purchase, everything for the rest.
- Leaving the app sends what waits at once. Before a match, a room or Ready,
  the request waits for it (2.5 s at most, `net/request.ts`).

A new thing to wear: a kind in `packages/shared/src/wearing.ts`, a line in
`worn.ts`, `send-pieces.ts` and the server's `wearing/wear-pieces.ts`. Never
a request of its own from the screen, and never a lock on the buttons while
it is saved. Buying is the opposite: it waits for the server, and is never
sent twice.

**The server's limits** (`apps/server/src/limits/`) count a signed-in player
by account, so a family behind one address isn't one player, with a ceiling
for the address. Purchases, friend codes, reports, photos and account
changes have smaller limits of their own. The app asks again quietly after
"too many requests" (`net/patience.ts`): a read or a choice of what to
wear, never a purchase or a claim.

`tests/visual/request-budget.spec.ts` taps 40 times on the real screens and
holds these numbers; `tests/unit/wearing.test.ts` has each rule by itself.

## Heat: what a resting screen costs (25 Dec 2026)

A fast phone ran hot with the game open and dropped a few frames in the
Plaza, though its match held 59.5 fps. Heat is the total work a second, on
every thread and the GPU, so a frame rate that holds says nothing of it.
`scripts/perf/heat/` measures it for each screen a player rests on (its
README says how, and how far to trust it).

Work of the GPU process for each frame drawn, on a **software GPU: ratios
only**, not a phone's milliseconds; one run each, 832×384 at 2.81, before the
mends below:

| Screen (High unless said)  | whole process | its main thread alone |
| -------------------------- | ------------- | --------------------- |
| Lobby, club den            | 42            | 2                     |
| Lobby, a Mythical worn     | 89            | 7                     |
| Lobby, three friends       | 57            | 3                     |
| Fighters, over the Lobby   | 25            | 1                     |
| Settings, over the Lobby   | 28            | 1                     |
| Duel                       | 124           | 15                    |
| Plaza, day, standing still | 665           | 47                    |
| Plaza, night               | 1,025         | 63                    |
| Plaza, day, Low            | 214           | 32                    |

The Plaza is the hot screen, and standing still cost as much as walking.

**The ground, enlarged 60 times a second** (`plaza/still-ground.ts`). One
picture, a pixel to a world unit, drawn over the whole screen with "high"
smoothing. While the camera rests its pixels are kept on a canvas the
screen's size and copied. Taking turns in one page, three times each:
759 → 569 a frame. The kept pixels are at most 1 level in 255 away.

**Shrunk pictures, blended again for every draw** (`plaza/kept-shrinks.ts`).
With "high" smoothing Chromium draws a picture under about 0.7 of its size
from smaller copies (mipmaps). A canvas or ImageBitmap brings none, so it
makes them for every draw, each in a render pass of its own: 60 to 75 a frame
in the Plaza at Low (its canvas is half as dense), 120 to 140 in a crowd at
High. The blend is made once and kept, up to 24 MB. Taking turns: 220 → 163 a
frame at Low, 601 → 420 in a crowd at High; the main thread about a third
less in both. A picture that may be painted again is never kept
(`still-pictures.ts`). Chromium only: another engine blends its own way.
A picture that changes each frame can't be kept, so draw it from one that is:
a soft tail bends from the kept smaller picture (`keptFor`, `plaza-tail.ts`).
Bent from the whole one, six tails cost 2.3 ms a frame here instead of 0.8
(1 Jan 2027, `scripts/effect-sheets/tail-cost-menus.spec.ts`).

That cost the page's own thread: on a lap with the CPU slowed 4x, 10.7 → 12.4
ms a frame at High, 8.1 → 9.0 at Low. A body that breathes and squashes runs
through many scales, and each got its own picture, up to 32 of one part and
several in one frame, 1 to 2.5 ms apiece. Now a picture made within 15% of the
size stands in, a size gets its own once it has stood for 60 frames, and one is
made a frame (the others draw themselves until their turn). The other half was
the asking: a bitmap's `width` is dear to read, so it is read once. 11.5 ms a
frame at High, 8.2 at Low, and the frames a second #1714 won stay
(`docs/perf/heat/kept-shrinks-page-time.txt`). What is left is mostly
`getTransform` at each draw.

When the room is full of pictures in use, the rest draw themselves as before, so
a crowd too big for it never makes one twice. All of it goes when the page is
hidden or you leave the Plaza (`plaza/kept-pictures.ts`).

`tests/visual/plaza-kept-pictures.spec.ts` counts both and compares the pixels.

**The night's light map, painted again for lamps that stand still**
(`world-light.ts`). The darkness over the whole screen, with every lamp cut
out of it, was made in each frame. Now the map is painted again only when a
light moved, the camera included, and it and the widest glows are enlarged
with plain smoothing: they are soft, so it doesn't show. Taking turns, three
times each, at High: 767 → 510 a frame standing still at night. Walking is not
measured; Low has no light map. `tests/unit/night-light.test.ts` counts the
paintings.

**The Plaza under its open Shop** (`plaza/under-panel.ts`,
`plaza/skip-hidden.ts`). The Shop's panel is opaque and covers three quarters
of a phone, and the Plaza went on drawing whole behind it. While the panel
rests there, each picture and shape that would land wholly under it is left
out, and what covers all of it (the ground, the night) is drawn only in the
four pieces round it. The strips that show keep their full rate. Taking turns,
five times each, by day: 383 → 277 a frame at High, 164 → 106 at Low; at night
384 → 270 and 161 → 104. The page's own drawing takes a little longer for the
asking: 3.3 → 4.1 ms at High, 1.6 → 1.9 ms at Low
(`docs/perf/heat/under-the-shop.txt`). With the Shop closed no cost could be
measured, and it opens as fast as before. Past the panel the pixels are the
same to the bit, compared at 70 spots at both levels, by day and at night (but
for the Dash Track's running clock, which moves on between any two drawings).
While the panel opens or closes the Plaza is drawn whole, and what a smaller
panel or a turned phone uncovers is drawn before the browser paints
(`tests/visual/plaza-under-panel.spec.ts`).

Tried first, and worse: one clip round the panel cost the GPU more than no clip
(406 → 589 at High). Drawing the whole scene in four clipped strips cost it
less (389 → 226), but ran the scene's code four times (2.9 → 8.1 ms a frame),
which an older phone can't spare; choosing what each strip draws by where
things stand lost the stage's speakers and the pads' beams, which reach
further than their places say.

**Tried, and no gain:** the fountain's strokes joined (its glints, splash
rings, coins and swell lines, each kind as one path or all of them: within the
noise at both levels); pictures held in CPU memory or as ImageBitmaps (their
smaller copies were made again all the same); the string lights' bulbs drawn
colour by colour at night at High (499 a frame against 501, twelve turns each;
without any string lights 460: `docs/perf/heat/string-lights.txt`).

**The fountain is all water.** It is 42% of a resting frame at Low and 34% at
High, but its stone, painted once long ago, is 2 of those 67 at Low and 14 of
120 at High. The rest moves in every frame, so there is nothing still left to
keep. Drawing the whole fountain again only every 2nd or 3rd frame would save
13% or 21% of the frame at Low, 6% or 15% at High (`docs/perf/heat/fountain.txt`);
a player could see that, so it is not done.

**On a real phone** (Galaxy S26 Ultra, Chrome, 25 Dec 2026, main at dd0c283ec,
with all the mends above): it no longer heats up fast in the Plaza, as felt by
hand. How long it was played was not noted, and no temperature was measured.
Its frame rate that evening is in section 36. Which mend did how much there is
not known.

**Not known:** a real phone's GPU time, watts or temperature; Safari.

## The court rests behind the results (25 Dec 2026)

The results are a sheet over the whole screen, and a player reads them for as
long as they like. Behind it the battle went on drawing 60 times a second:
about 2,300 ms of GPU-process work a second (a **software GPU**, so not a
phone's figure), for nothing on the glass.

Once the results' stage has faded in over the court (`stageCovers`,
`results/screen/stage-keeper.ts`), `battle/battle-renderer.ts` puts the
battle's loop to sleep, and that work falls to 0. It wakes with the next
phase: a rematch's first snapshot. Someone watching sees the court round a
small card, so there it never sleeps. The results' own animations are CSS and
canvases of their own, and the sounds have their own clock.

Change fighter is the rematch itself, so its art loads in the next briefing as
before: a median of 362 ms with the court awake and 361 ms after a rest, 32
loads each.

`tests/visual/results-rest.spec.ts` holds it: it counts WebGL draws.

## 2.0's battles against main's (27 Dec 2026)

A visual test had 2.0 at 78% of main's frame rate with four players. Its two
versions didn't play the same fight: 2.0's test works the fight out ahead
("A fight on tape"), main's still ran on a timer. Measured like for like
instead: main 74335cfac against 2.0 c419faf99, one seeded fight whose
fingerprint matches on both (`scripts/perf/battle-pace/matrix.sh`), 965×434 at
2.81, painted on the processor. **Read the change, not the size.**

Frames a second, main → 2.0, the mean of four rounds in turns, and in how many of
them 2.0 was the slower:

|                       | Low                     | Medium                 | High                    |
| --------------------- | ----------------------- | ---------------------- | ----------------------- |
| Duel                  | 27.1 → 28.0 (+3%), 0/4  | 13.1 → 14.2 (+8%), 0/4 | 12.7 → 14.4 (+13%), 0/4 |
| Four fighters         | 21.4 → 20.8 (−3%), 2/4  | 11.2 → 11.6 (+3%), 1/4 | 11.6 → 11.2 (−3%), 4/4  |
| The four dearest kits | 20.7 → 18.6 (−10%), 4/4 | 10.6 → 9.6 (−9%), 4/4  | 9.7 → 9.4 (−3%), 4/4    |
| Lumiwick raid, four   | 17.4 → 15.6 (−11%), 4/4 | 8.5 → 7.4 (−12%), 4/4  | 8.2 → 7.4 (−10%), 4/4   |
| Six, all dressed      | 12.4 → 13.3 (+7%), 0/4  | 6.6 → 6.3 (−4%), 3/4   | 6.0 → 6.0 (0%), 2/4     |

So a duel is lighter, four ordinary fighters and six dressed ones are about the
same, and the dearest kits (Mossloth, Terradon, Tidefin, Auralynx) and the raid
are about a tenth slower, less at High for the kits. One pair alone can be off by
10% or more. The slowest frames (95% are shorter) stay within 9% but for six at
Low, 15% shorter. Every run: `final.jsonl` on the branch `data/game-2-0-battle-cost`.

What a frame holds, at Low, on a stopped clock:

|                       | Draws     | Triangles       | Screens filled | Our step, ms |
| --------------------- | --------- | --------------- | -------------- | ------------ |
| Duel                  | 53 → 47   | 6,633 → 8,093   | 1.90 → 1.52    | 2.9 → 4.1    |
| Four fighters         | 101 → 93  | 9,538 → 12,750  | 2.29 → 2.19    | 4.2 → 5.9    |
| The four dearest kits | 89 → 78   | 7,472 → 10,721  | 2.08 → 1.98    | 4.0 → 6.2    |
| Lumiwick raid, four   | 76 → 70   | 10,598 → 12,438 | 2.51 → 1.89    | 4.3 → 5.8    |
| Six, all dressed      | 139 → 130 | 30,091 → 34,861 | 2.63 → 2.42    | 8.8 → 11.2   |

The profiles and the layers below were read on d1334ba85 against f8bfd8d3c, before
the mends.

- **Our script is what grew**, 1.2 to 2.4 ms a frame here at Low in the table; about
  2.5 under the profiler (the dearest four kits 4.8 → 7.3 ms, the Lumiwick raid
  5.3 → 7.9). It is spread out: the moves'
  own drawing about 1.3 ms, cutting shapes into triangles 0.3 to 0.5, the rigs
  0.3 to 0.4. No function stands out.
- **In the raid the whole gap is drawn shapes.** With every shape left out 2.0
  ran 15% faster than main (three rounds); with the figures left out the gap
  stayed. Floor marks, solid ground, floor patterns and what stands among the
  fighters each cost about 7 to 12 ms of a 143 ms frame. A processor charges for
  every edge; what a phone's graphics chip charges was not measured.
- **Lighter in 2.0**, at every level: 4 to 26% less of the screen filled and 4 to
  12% fewer draws. Its textures hold 14 to 28 MB more.
- **Mended:** a raid's HUD asked with every snapshot whether the match was
  loaded, and that worked out the results' stage each time. It would also have
  painted a new results ground in the middle of a raid when the window's size
  changed (a phone's browser bar). A stage that is made is now left alone until the
  next countdown or the end (`tests/unit/results-stage-keeper.test.ts`). A rig
  also keeps its layers' keys instead of writing some twenty of them a
  frame. Together about 0.15 ms.

Three things made the first numbers wrong, each found by a contradiction:

- **Auto changed the level.** At Medium both builds fell to Low within seconds,
  at different moments, so one squad of four looked 5% slower on 2.0. Held at
  Medium, it is 3% faster.
- **A raid's boss wasn't counted.** Its figure shows only in the frame it was
  posed for, and the counter painted under the next frame's number
  (`frame-cost.ts`).
- **The effects weren't rehearsed.** A fight started straight in play pays for
  each move's first time as it is measured, which no player sees.

Not measured: a real phone.
