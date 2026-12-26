# PvP courts: eight courts, painted all round, with smart spawns

Owner's ask (4 Dec 2026, in Vietnamese, session
`https://claude.ai/code/session_01GGURqRdTjE4U8iQRrqxX9k`): the four PvP courts
"look boring and play the same". Redesign and upgrade them, add four more so
each match draws one at random and players can't predict it, paint them out
past their edges like the raid arenas (no dark band at an edge, a fighter in a
corner never hidden under the touch controls), and spawn players randomly by
player count, each in a corner, never close together.

## Why

- **They look plain next to the raids.** The seven raid arenas are painted on
  every side (`apps/client/src/world-art/`), so a phone's camera always shows
  scenery. The PvP courts paint only the floor, a 96-unit strip of stands above
  it and a 96-unit apron below (`arena-courts.ts`). On a phone, the strip
  above the stands showed an empty band (PR #891 paints it as a stopgap), and
  at the bottom-right corner the fighter sits under the skill buttons because
  the follow camera is clamped at the court's left and right edges.
- **They play the same.** All four use the same four pillars in the same
  places (`OBSTACLES` in `packages/shared/src/index.ts`); only the middle tile
  and one hazard differ.
- **The rotation is predictable.** `ARENA_ROTATION` starts at a random court,
  then cycles in a fixed order (`simulation.ts`, `start()`).

## Goals

1. Eight PvP courts, each with its own layout of cover, its own hazard and its
   own painted world all round:
   - the four that exist, redrawn and re-laid-out: **Coliseum Sands**, **Tide
     Pools**, **Ember Forge**, **Shifting Ruins** (names and themes kept;
     players know them);
   - four new ones: **Neon Rooftop**, **Frostbite Lake**, **Crystal Hollow**,
     **Sandstorm Canyon** (themes and hazards below; the owner approved the
     mockups of 4 Dec).
2. Each match draws its court at random from the courts in the pool, never the
   same court as the room's last match.
3. On a phone, the PvP camera may look past the court's edges like a raid's
   (`RAID_OVERSCROLL`, the control apron in `raid-camera.ts`), so a fighter at
   any wall or corner stays clear of the joystick and the skill buttons, and
   everything it shows is painted.
4. Smart spawns (below), the same rules on every court.
5. Fair on every court: each layout is symmetric under a half-turn about the
   court's centre (800, 450), so both sides (and every corner in a
   free-for-all) get the same cover and hazards.
6. Battles stay as smooth on older phones as today.

## Non-goals

- Per-court special mechanics beyond each court's one hazard (tides that move
  the shore, conveyor belts, breakable pillars, gates). They come later, one
  small PR each, after all eight courts ship (the owner picked "option 3").
- Raid arenas, the Spire, the Plaza, the arcade's Conductor Ring: unchanged.
- Grumblecrag's (Cragmuff's) raid keeps its pillars: it breaks `OBSTACLES`
  by index (`raid.ts`), so `OBSTACLES` stays and the raid (and the Spire's
  fallback in `spire.ts`) read it directly instead of through
  `ARENAS.classic`, which gets the new Coliseum layout.
- No new court ids for the old four: the ids `classic`, `tide-pools`,
  `ember-forge`, `shifting-ruins` stay, because match history and the server's
  `arena` field already carry them.

## Anti-goals (a failure even if it works)

- A court where one side or one corner is better: a spawn with more cover, a
  hazard nearer one side.
- Something that looks solid but can be walked through, or the reverse
  (CLAUDE.md: "the game world agrees with its art").
- A hazard with no warning before it hurts, or a warning the Low graphics
  level shrinks (`fx.essential`).
- Frame rate down on older phones, or a court's art loading mid-fight.
- A spawn that drops a player in a hazard, inside cover, or within reach of an
  enemy's opening attack.

## Smart spawns

Each court declares its **spawn zones** by mode (`SpawnZones`: four corners
for a free-for-all, a left and a right area for a duel, a top and a bottom
area per side for 2v2), each clear of its cover and its hazards. At the start
of every round:

| Mode               | Corners                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Duel               | Each side's area about its old start, (260, 450) and (1340, 450), 160 wide: side 0 left, side 1 right (measured, below).                |
| 2v2                | Each team's two areas on its own side (side 0 left), about the old starts (y 330 and 570); which teammate goes top or bottom is random. |
| Free-for-all (3–4) | The four corners shuffled, one each; with three players one random corner stays empty.                                                  |
| Practice           | Fixed spots on the redesigned Coliseum, clear of its new blocks (today's are (650, 180) and (950, 180)).                                |

Within its zone each spawn is jittered at random, then checked: at least
`SPAWN.minApart` from every opponent (teammates don't count), outside every
wall, hazard radius and goal circle. The distance is a target, not a failure
condition: in a 4-player free-for-all the same-side corners can only be about
600–700 apart on a 1600×900 court (today's corners are 400 apart), so
`minApart` is about 600 there and larger in a duel; no spawn protection is
added. If a jittered spot fails, try again a few
times, then fall back to the zone's centre, which is known to pass. Everyone
faces the court's centre. Each round draws again (a rematch too).

Why side 0 stays left and side 1 right, rather than a random side (a change
from what was first said in chat): the yellow and blue spawn plates, the
team colours on the HUD and the Orb Rush goals (`rushGoals`: left and right in
duel and 2v2) are tied to the side, so swapping sides would move the goal
away from the team. Up/down is where the randomness goes. In an Orb Rush
free-for-all the goals sit in the corners, one per player: the shuffled corner
and that player's goal must be the same corner, so the shuffle maps goals too.

Distances: today's duel spawns are 1080 apart (x 260 and 1340); diagonal
corners about (260, 250)–(1340, 650) are about 1150 apart, so the time to
first contact barely changes. Measured with the bots anyway, and the corners
failed (ruling, step 1, 4 Dec; Hard bots, 612 games a champion, against main
with its own random courts): from diagonal corners Pangrove won 67% of duels
(56% before) and Mystowl 41% (49%), a melee fighter pinning the other in a
corner from the start; a wide area mid-side still moved Wombolder 6 points;
2v2 partners from the corners started twice as far apart and Sunbara lost 11
points. Duels and 2v2 therefore start about their old spots, jittered within
a small area, and only a free-for-all of three or four uses the corners.

## The courts

Every layout: cover blocks are rectangles in world units (the server's
collision, as today); symmetric under a half-turn about (800, 450); the
spawn zones (duel, 2v2 and corners), the two side-middle Orb Rush goals and the four corner
goals kept clear; every spot reachable on foot; the ring's centre (800, 450)
open enough to stand in at its smallest radius (170). Each hazard telegraphs
before it acts and hurts everyone the same (as `Hazard` does today).

| Court                            | Theme and world all round                                            | Cover                                                             | Hazard                                                                                      |
| -------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Bamboo Dojo (id `classic`)       | A wooden dojo deck in a bamboo grove, paper lanterns, falling petals | Long paper screens and stone lanterns, a tatami mat in the middle | None: the plain, skill-only court                                                           |
| Lily Marsh (id `tide-pools`)     | A boardwalk over a lotus marsh, reeds, fireflies                     | Hollow logs and frog statues                                      | Two lily ponds a half-turn apart (the pool: slows, surges), surging in turn                 |
| Sweet Kitchen (id `ember-forge`) | A pink checker counter, shelves and jars round it, sprinkles         | A giant mixing bowl in the middle, cakes                          | Four oven grates (the vents: glow, then puff heat; jump to avoid), in turn                  |
| Toy Box (id `shifting-ruins`)    | A play rug with a toy road, toy shelves and blocks round it          | Building-block towers, a toy train                                | The toy box in the middle (the shifting wall: shakes, pops up, sinks)                       |
| Neon Rooftop                     | A rainy rooftop at night, neon signs, the city below                 | AC units, a water tank in the middle                              | Two electric rails: glow, then zap, in turn                                                 |
| Frostbite Lake                   | Snow, pines, mountains                                               | Ice boulders round the lake                                       | The frozen lake in the middle: inside it a fighter slides (low friction)                    |
| Crystal Hollow                   | A dark cave, glowing crystals round the walls                        | Crystal pillars on diagonals (many corners to hide behind)        | None at first (cover is its identity); its own mechanic comes later                         |
| Sandstorm Canyon                 | Red canyon walls, cactus, dust                                       | Staggered red rock pillars                                        | Two sand bands blowing opposite ways, one after the other: a fighter inside is pushed along |

The four old courts are redesigned from scratch, with new themes and names
(owner, 4 Dec: "thiết kế lại từ đầu 4 sân cũ luôn đi cho mới mẻ"); their ids
stay, because match history, the client's art keys and older builds use them.
The mockups of 4 Dec (shown to the owner in the design session) show the themes and a first layout for all eight; final layouts are
the builder's, within the rules above, and are checked with the bots.

**Art bar** (owner, 4 Dec: "hình vẽ thật của cả 8 sân đều phải đạt độ chi
tiết cao, đẹp và chuyên nghiệp"): every court's final art is as detailed and
finished as the raid arenas' (`world-art/`, the illustrated raid floors):

- the floor in several layers (base material, wear, edges, shadows, small
  props), never a flat fill with specks;
- the world painted all round, out to the surround, with depth (near, middle,
  far), its own light and a seam-free join to the stands and apron;
- cover blocks drawn as objects in the court's theme (front and top faces,
  contact shadows) that match their collision rects;
- hazards with idle art and a clear warning state;
- checked at 667×375, 844×390, 852×393 and desktop, side by side with a raid
  arena; a court that reads flatter than the raids is not done.
  The mockups are layout sketches only.

New hazard kinds (rails, ice, wind bands) join `Hazard` in the shared rules;
the server applies them in `stepArena`; the bot learns to avoid them (the
`hazards` loop in `bot.ts` scores today's pool and vents); the client draws
their warnings in `drawArenaLive` through the effects engine with the warning
inside `fx.essential`.

## Approaches considered

1. **New layouts, today's hazard kinds; mechanics later** (chosen by the
   owner as "option 3": this first, then per-court mechanics in later PRs).
   The players see eight different courts soon, each step can be checked with
   the Expert bot, and a mechanic that isn't fun can be dropped alone.
2. New layouts plus a full mechanic per court in one go: the most variety, but
   the most work and balance risk at once.
3. New layouts only, same hazards: least risk, but the owner wanted the
   courts to play differently.

For the painting: reuse the raid worlds' system (`world-art/`: a painter per
world, the court and everything round it out to `WORLD`, baked once at
`WORLD_DENSITY`, nothing per frame), with the courts' floors at the floor's
density as today, rather than growing the stands/apron/beyond strips of
`arena-courts.ts`. PR #891's strip above the stands is replaced by it.

## Constraints

- **Shared rules:** `ArenaDef` gains per-court spawn zones; the server's spawn
  code (`simulation.ts`, around `FFA_SPAWNS`) reads them; `OBSTACLES` stays as
  the classic court's pillars for Grumblecrag's raid, practice and the Spire's
  fallback (`spire.ts` `courtWalls`). The client's prediction uses the same
  shared walls (`useObstacles`).
- **Older builds (the iPhone app):** a browser loads the new client by
  itself (`pwa.ts`), but the iPhone app (TestFlight beta) carries the client
  of the day it was built (`app-outdated.ts`). Checked in the code: a build
  given an `arena` id it doesn't know fails on every battle frame
  (`obstaclesAt` reads `ARENAS[id]`, undefined), and a build given a known id
  whose layout changed would draw and predict the old blocks while the server
  collides on the new ones (walls you can't see). There is no minimum client
  version today; the server only tells the app what's new (`game-content`).
  So step 1 adds:
  - **A court capability in the handshake.** The client sends the version of
    the court data it knows (`courts: 1` for the redesign's data; old builds
    send nothing). The server keeps it per socket.
  - **The court in the match state.** The server sends the match's court
    (walls, hazards, spawn zones, Orb Rush goals) with the snapshot, and
    clients from step 1 on draw and predict from that, not from their own
    copy of `ARENAS`, so layout changes to the four known courts reach them
    without an update. A build's art knows only the courts it shipped with,
    so a court it doesn't know is drawn only by builds that say so: each new
    court raises the capability (`courts: 2`, `3`…), and the draw uses a
    court only when every seat's capability covers it. A step-1 build
    (`courts: 1`) plays the four known ids, with whatever layout the server
    sends (ruling, final review of step 1, 4 Dec).
  - **The court in every court room's state, legacy too.** A legacy room
    sends the legacy layout, so a new build in it draws what the server
    plays once the four courts are re-laid-out; old builds ignore the key.
  - **Rooms with an old build play the legacy courts.** The draw uses only
    courts every player in the room can play. A player without the
    capability limits the room to today's four courts with today's layouts,
    hazards and spawns, kept on the server as `LEGACY_ARENAS` (and to
    today's fixed spawns: an old build reads Orb Rush goals by seat). When
    the owner says the old builds are gone, the legacy courts are deleted.
- **Smoothness:** run `effect-budget`, `battle-performance`,
  `pvp-performance`, `match-flow-budget` and `battle-style-budget` for every
  court PR (CLAUDE.md, "Keeping battles smooth on older phones"); the painted
  world is one baked texture per court visited, no per-frame painting and no
  download mid-fight.
- **Balance:** each layout PR measures the Expert bot and then Hard on that
  court against `origin/main` on today's courts (CLAUDE.md, "Balancing
  champions and skills"; `scripts/balance/round-robin.ts` learns to pick the
  court). On main the Expert spread is already 20.8–77.9%
  (`docs/balance-overhaul.md`, "Sixth pass"), so the bar is relative: on each
  court no champion ends further from 50% than on main, beyond the noise of
  the seeds measured (Expert and Hard), and 2v2 and free-for-all stay near
  the fair rate. A layout that fails it is changed (cover, hazard, distances);
  champion stats are not changed in these PRs. Numbers before and after in
  the PR.
- **Six languages:** court names stay proper nouns; the briefing's tips
  (today English-only in `ARENAS[...].tip`, shown in `main.ts`) go through
  `t()` with all six languages in the `match` area, for every court touched.
- **README and pictures:** the README's duel picture is on Tide Pools and the
  2v2 one on a court; retake the pictures a court change alters, and say so
  in the PR. App Store screenshots and the website show courts too: list them
  in the PR for the owner rather than changing store listings (owner first).
- **Visual tests** place fighters by coordinates on the classic court
  (`arenas.spec.ts`, `court-apron.spec.ts`, many practice scenes). The new
  Coliseum layout moves its blocks, so those tests are adjusted in the PR
  that changes it.
- Lanes: these PRs are FULL (shared rules, battle, `main.ts`).

## Order of work (one PR each unless noted)

1. **Foundation.** The court capability in the handshake, the court in the
   match state (clients draw and predict from it), the legacy courts for
   rooms with an old build; per-court spawn zones and the smart-spawn rules
   (on today's four courts, today's layouts), with the Orb Rush goals in the
   state; the random draw that never repeats the room's last court; the PvP phone camera with raid-style overscroll and
   the control apron; the painted-world plumbing for courts. Today's courts get
   a plain painted surround so the overscroll never shows background.
2. **The four courts redrawn and re-laid-out** (one PR, or one per court if a
   court's balance needs more rounds).
3. **Each new court**, one PR each, into the pool when done: Neon Rooftop,
   Frostbite Lake, Crystal Hollow, Sandstorm Canyon.
4. **Per-court mechanics**, small PRs, later.

PR #891 (the strip above the stands) merges as it is; step 1 or 2 replaces
the strip with the painted world.

## Decided in the conversation

- Both look and play change (owner).
- Option 3: layouts and today's hazards first, mechanics later (owner).
- Eight courts, random each match (owner); never the same court twice in a
  row (my call, for variety).
- Painted all round and camera overscroll like the raids, so nothing hides
  under the controls (owner).
- The four new themes as mocked up (owner: "Được đó").
- The four old courts redesigned from scratch with new themes (owner);
  Bamboo Dojo, Lily Marsh, Sweet Kitchen and Toy Box (owner approved,
  4 Dec: "duyệt 4 chủ đề mới thay cho sân cũ").
- Final art for all eight: high detail, beautiful, professional (owner).
- Spawns by player count, random, apart, in corners (owner); the per-mode
  table above (owner: "Ok làm thôi" to the proposal, with 2v2 a side per team).

## My calls (the owner can overrule)

- Keep the four old names, themes and ids.
- Side 0 stays left, side 1 right; randomness goes into up/down (reason above).
- (Practice moved to Lily Marsh without its ponds on 25 Dec 2026:
  `apps/server/src/practice-court.ts`.)
- Practice and the "calm" rule play the redesigned Coliseum Sands (the id
  `classic`): players practise on the court they meet. Practice gets new
  fixed spots clear of its blocks.
- Rooms with an old iPhone build play the legacy four courts; new courts and
  layouts reach builds from step 1 on through the match state.
- The balance bar is relative to main (no champion further from 50% than on
  main), with no champion stat changes in these PRs.
- In a free-for-all, spawns aim for about 600 apart, no spawn protection.
- Crystal Hollow ships without a hazard; its cover is its identity.
- Replace PR #891's strip with the painted world in a later step.

## Left to the builder

- Exact block rectangles, hazard positions and timings per court, within the
  rules above and the balance targets.
- The painters' art, in the raid worlds' style (`docs/raid-arena-style.md`,
  `docs/world-art-perspective.md`).
- `SPAWN.minApart`, jitter radius and retry count.
- How the new hazard kinds are represented in `Hazard`.
