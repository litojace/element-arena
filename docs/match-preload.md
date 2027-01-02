# What a match makes before it starts

Nothing a match needs may be made or fetched while its fight runs (owner,
8 Dec 2026: "preload everything a match needs, in every mode, so nothing
loads mid-match and stutters. The game is light, so a longer loading
screen is fine"). This page says what the loading screen waits for, what
was found still being made in the fight, and the test that holds it.

## The loading screen

A match's loading screen is the briefing's held "I'm ready" (the PvP
Reveal, a raid's or the Spire's briefing) and, in practice, its own cover.
All of them ask `arenaLoading` (`apps/client/src/main.ts`), which holds
while any of these is still to come, until nothing new has loaded for 20
seconds (`ARENA_WAIT_MAX_MS` in `arena-wait.ts`: art that never loads must
not hold a match for good), and for a minute at most
(`ARENA_WAIT_TOTAL_MAX_MS`). See "A slow device" below.

| What                                                             | Made where                                                               | Waited for by                                     |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------- |
| The engine and the battle kit                                    | warmed from the hub (`warmPhaser`)                                       | `phaserWaitStarted`                               |
| Every fighter's rig, in its Shop skin                            | `preload()`, or painted ahead (`fighter-prepaint.ts`)                    | `scene.fightersReady`                             |
| A Spire climb's Echoes                                           | the same (they are in `sceneLooks`)                                      | `scene.fightersReady`                             |
| The boss's atlas, the arena's pieces                             | `create()` (`prewarmBossAtlas`, `prewarmRaidArena`, ...)                 | the scene existing (it is set in `create`)        |
| **The court, its ground and its water's swells**                 | one picture a frame (`court-paint/`)                                     | `scene.groundReady()` (since 17 Dec)              |
| **The lagoon's hills and what lies on them**                     | `lagoonReady` (`raid-tidewyrm-art.ts`): drawn once their picture is here | `scene.groundReady()`                             |
| Effect sprites, the additive blend, surface marks                | `create()` (`fxFor`, `prepareSurfaceTextures`)                           | the same                                          |
| **Each pet's picture and parts**                                 | `PetFollower.load`, off the frame loop                                   | `matchWarm`: `scene.petsReady`                    |
| **A story floor game's own art**                                 | `prepareFloor` (the Octave: a Keeper a frame)                            | `matchWarm`: `scene.floorWaitsFor`                |
| **First Tussle's last page**                                     | `lastPage.readyFor` (`story/finale/last-page.ts`)                        | `matchWarm`: until it is made or failed           |
| **Your move tiles, and a raid's rites or the Spire's blessings** | `skill-tiles.ts` (kept, so none is fetched twice)                        | `matchWarm`: `skillTilesReady`, `dealtTilesReady` |
| **The match's music, decoded**                                   | `audio.prepare(matchMusic(state))`                                       | `matchWarm`: `audio.prepared`, 4 s at most        |
| **Every effect, played once**                                    | `rehearsal/`, a slice a frame                                            | `matchWarm`: `scene.effectsReady`                 |

The pets and the music were added on 8 Dec 2026, with a third, all-fighter Skins,
that left the game with Colors (owner, 16 Dec 2026):

- **All-fighter Skins** (removed 17 Dec 2026; a raid clear's colours:
  Galaxy, Winter, Cragbound and the rest). A Skin is a restyled copy of each layer of the wearer's
  rig, made the first time the layer is drawn (`cosmeticLayer`: a canvas
  read, a pass over its pixels, a write, a new texture). Only the facing on
  screen was ever drawn, so each fighter's first turn to another side made
  a dozen copies in that frame of the fight. Measured on `main` in the
  browser, twelve seconds of a fight with every fighter in a Skin: 36
  textures made and 36 canvas read-backs, in a duel, a 2v2 and a
  free-for-all alike. Now every facing's layers are restyled ahead, 4 ms of
  a 60 fps frame and the same share of a longer one (`restyleBudget`),
  while the battle loads and between rounds, never while a round is
  played. (A champion in a Shop skin wears no all-fighter Skin, so most
  dressed-up fighters were not affected; one in its own look with a raid
  Skin was.)
- **Pets.** Their pictures were painted when the room's first snapshot
  came and added whenever the painting finished, and their parts on the
  first frame the battle "had room for decorations": on a phone that starts
  at Low, the moment Auto stepped up, mid-fight. Both are now made with the
  pet, and the loading screen waits for them (two failed paints and it
  stops waiting).
- **Music.** A match's four recordings (its background and the three
  endings) were asked for from the room in the Lobby and decoded whenever
  they arrived; a room entered straight into its briefing never asked. The
  loading screen now asks too, and waits for them. Since 9 Dec it waits
  until they are decoded and no other song is downloading or decoding,
  with no cap of its own (the loading screen's own limits still end any
  wait):
  a fight never opens quiet for a decode under way. Not waited for with
  the music off, or after a failed download or decode (that fight is
  quiet; asked for again from the hub).

## Effects are rehearsed

The first time an effect plays, the browser compiles its code, and what
stands still in it is cut into triangles (`graphics-list/stills.ts`). On a
slow phone the first cast of a move so took two to three times as long as
the second. So every move of the match's champions is played once behind the
loading screen, in the colours they fight in (`rehearsal/`, since 23
Dec 2026):

- `play-move.ts` plays one move through: wind-up, cast, shot, zone, breath,
  what holds on, impact and hit, by the functions the battle draws them with,
  in about twenty frames. A new move is played without being named here. Only
  what `arena-scene.ts` draws by a function of its own while a move holds on
  has a line in `HOLDS`.
- `stand-in-scene.ts` is the scene it plays on: its own layers, clock, tweens,
  events and camera, on no display list. Effects keep what they remember
  under their scene, so it goes with the stand-in. An effect that asks a
  scene for something new fails here by name: add it to the stand-in, never
  hand it the real scene.
- `effect-rehearsal.ts` decides who still has to play and gives each frame its
  slice. It runs in the briefing, the countdown, between rounds (Roulette's
  new champions) and in practice, never in a fight. Who has played needn't
  again until the page is opened anew, at another graphics level either.
- Pictures a move puts whole (`graphics-list/picture-sheet.ts`) are not left to
  the rehearsal: who watches or comes back in the middle of a fight has none.
  They are painted once a page and added to each battle's textures as their
  champion comes into it, with its rig's art (`skill-fx/champion-pictures.ts`).

It is unheard, takes no random number from the match, and a failed effect is
logged and skipped: the match starts all the same.

Measured 23 Dec in the cloud container with the CPU at a quarter: the
loading screen of a free-for-all of four takes about 1 s longer (14.5 s
without; twelve pairs, from 1.3 s less to 2.8 s more), 0.6 s of it the
rehearsal's own script. A climb's thirteen take 1.1 to 1.9 s of script. In
the fight, four champions casting all they have for ten seconds, the 95th
percentile of a frame's script (each frame the better of two runs) goes from
73 to 74 ms and from 59 to 54 on Low, from 81 to 72 and from 69 to 65 on
High. Textures take the same memory; the drawings kept cut take 0.2 to
0.9 MB more. What the fight still cuts is each cast's own (a storm's ice
flowers, a bolt's burn, lava: their shapes come from the cast's id): 27 to
90 ms in those ten seconds, 19 ms at most in one frame.

`tests/unit/effect-rehearsal.test.ts` holds that every drawing of
every champion is played and that nothing is left behind;
`tests/visual/effect-rehearsal.spec.ts` the same in a real match, and that
leaving one that still loads stops it.

## The court is painted across frames

Until 17 Dec 2026 the first frame a court showed painted its floor, stands,
apron, the world beyond, its surround and its blocks, and uploaded them,
all in that one frame (`ArenaScene.showArena`). The Reveal and its loading
bar froze over it: 0.9 s on a fast machine, 3.6 s at a 4x CPU throttle and
5.3 s at 8x on the Bamboo Dojo at a phone's pixel density (#1391's record;
every court 1.9 to 5.9 s at 4x). A raid's floor and world and the Spire's
floors were painted the same way.

Now (`apps/client/src/court-paint/`):

- **One table of jobs** (`jobs.ts`) names each picture (its texture key,
  size and density, the keys the scene always used) and paints it with the
  court's own painters.
- **One picture a frame** (`ground-textures.ts`): `showArena` asks for every
  picture of its ground; each frame paints the next on the page's own
  canvas and adds it as a texture. The court shows once all are in; until
  then the last ground stays. What it still waits for is in
  `scene.floorPending`; `arenaLoading` (the Reveal, the briefings,
  practice's cover) waits for `scene.groundReady(snapshot)` (the ground
  that snapshot's battle shows is on show with nothing pending: a new
  boss's briefing never opens on the last boss's court) and counts it in
  its bar. A ground that stops moving (nothing asked, painted or added for
  `GROUND_STALL_MS`, 4 s: no frame came, or a picture never finished) is
  let go with a warning naming it and the boss (`GroundTextures.stalled`),
  so no player is left on "Loading the arena"; the court comes in when
  frames do. Their load bars fill in place, so the panels are
  not built again as the load moves on (a scroll under a finger went on
  being cut short). The Spire's next boss
  floor is asked for ahead, while its stairs are open, as before.
- **A big picture's pure work over frames** (`Prepare`,
  `courts/types.ts`). A court's floor or surround may have a `prepare`: a
  generator that does the picture's pure work (texels worked out into
  `ImageData`, `texelStages` in the court kit; no canvas touched), yields
  between its parts, and returns the picture's drawing. The battle runs a
  part a frame, then draws the picture in one step: the same canvas calls
  in the same order as painting it in one go (`finish`, which every other
  caller uses), so the picture is the one painted in one go. Only the Bamboo
  Dojo had one, until it was modeled in Blender.
- **A court modeled in Blender waits for its pictures first**
  ([modeled-courts.md](modeled-courts.md)). `showArena` asks for them
  (`paintedFrom`) before it asks for any painting; while they come the ground
  isn't stalled (`GroundTextures.ready`; `waits` for a story court's).
  `downloadPicture` (`art/picture-download.ts`) counts every byte as progress
  for the loading screen, asks again when the connection breaks off, and gives
  a picture up only after 15 s with nothing at all or 45 s in all. One given
  up gives way to the court's plain colors, its cover still in sight, and the
  loading screen never lets go before there is a ground (`ArenaWait.holds`).
  Drawn into the ground's textures, the pictures are let go: a phone never
  holds both. `court-slow-network.spec.ts` plays both on a throttled line.
- **And they are fetched before they are needed** (`courts/court-ahead.ts`):
  a raid's ground as soon as its room is known, the duel courts quietly from
  the Lobby or a private room, one at a time, in no special order (the server
  draws a match's court at random as it begins). Everything stops, a download
  under way too, the moment a match is found or begins, and nothing is fetched
  for a player who saves data. The service worker keeps them in a cache of their own
  (`arena-courts-v1`, up to 200 files), so a court seen once is there at once.
- **A part never draws on the picture.** A first version (#1412) drew the
  picture in stages, a stage a frame. Chromium draws a canvas's queued work
  later, and drawing it part way through gave a few different pixels: none
  here, but up to 344,413 bytes of a floor on CI's Chromium (and so,
  likely, on some phones). `court-paint-pixels.spec.ts` checks that a
  picture's steps before its last make no canvas call, and attaches the
  shown, expected and diff pictures to a test that finds one different.
- **The same to the bit, checked in memory.** That difference comes from
  the GPU (see "Two GPU paintings are not the same to the bit", below), so
  the pixel test draws every canvas in memory.
- **Not in a worker.** A worker would paint on an OffscreenCanvas, which
  never antialiases a clip (Chromium reads that setting only for a page's
  canvas), and the painters clip hundreds of times: slab, snow-cap and
  shadow edges came out stair-stepped. Emulating soft clips there made the
  worker's painting 2.5 to 5 times the page's, so a slow phone's loading
  screen waited longer than before (measured 17 Dec, PR #1395).

Measured in the visual harness at a pixel density of 2, a duel's start at a
4x CPU throttle: the longest task went from 3.6 s to about 0.7 s on the
Bamboo Dojo (the biggest picture, the floor, painted in its frame), and the
court is ready about when it was. `tests/visual/court-paint.spec.ts` checks
that no frame adds more than one picture and that the cover holds until the
court shows; `court-paint-pixels.spec.ts` that every picture is the same to
the bit as its painter's, also on a 1 ms budget at a 6x CPU throttle (each
picture painted and added in frames of its own); `battle-cover.spec.ts`
that a briefing whose court stops painting lets "I'm ready" go in seconds.

### Two GPU paintings are not the same to the bit

Found on 18 Dec 2026, when `court-paint-pixels.spec.ts` turned main red
(the issue #1447): Tide Pools' surround read back from the battle differed
from the same painting made a moment later by 18,701 bytes, then 19,458 on
the retry, of its 6.7 million. The game was right both times; the browser
is why.

- **CI's Chromium draws a 2D canvas on its emulated GPU** (it reports
  "2d_canvas: enabled"; the cloud container's reports "software only" with
  the same flags, so nothing differs there). Most phones draw on the GPU
  too.
- **On the GPU, the same canvas calls don't always give the same pixels.**
  The browser queues a canvas's drawing and sends it to the GPU when it
  sees fit, and where the picture's drawing is cut changes how small
  shapes are anti-aliased, by one level. Measured on CI by forcing the
  queue out part way through Tide Pools' surround (10,436 fills and 1,722
  strokes, most of them small: reeds, willow twigs, lily pads): every 4,000
  draws, 24,356 bytes change, 17,434 of the 17,491 pixels by one level,
  along thin strokes; every 40 draws, 48,531. Left alone, two paintings of
  the Coliseum's surround, one right after the other, came out 3 bytes
  apart. To the eye they are one picture.
- **What moves the cut is the page itself.** A big picture's drawing
  reaches the browser's GPU process in parts. When the page's own raster
  (the tiles of the HTML over the game: the loading screen, the HUD) is
  scheduled between two parts, it flushes the GPU's drawing, and the
  picture's is cut there. Seen in browser traces in the cloud container
  (Chromium 158 with its GPU switched on): of 4 paintings of Tide Pools'
  surround in a battle, 2 were cut that way, after 9,830 and 9,909 of the
  picture's 12,478 draws, and each came out its own picture; the 2 that
  went through in one piece matched a fresh painting to the bit. Nothing
  in the game can keep the page's raster out of a picture's drawing.
- **In memory they do.** With every 2D canvas of the page drawn in memory
  (`willReadFrequently`), the picture from the battle, its fresh painting
  and the paintings with the queue forced out every 40 to 4,000 draws are
  the same to the bit, on CI and here, GPU on or off. (Forced out after
  every single draw, one byte changes.) The helper canvases count: a
  picture in memory that draws a GPU helper canvas comes out as the GPU
  draws it (378,115 bytes from the picture all in memory, on CI).

So a test that holds a canvas to the bit calls `canvasesInMemory(page)`
(`tests/visual/memory-canvases.ts`) before the page opens, as
`court-paint-pixels.spec.ts` does; that spec fails on a picture whose
canvas isn't one drawn in memory. What it proves is what it is for: the
court painted across frames makes the same canvas calls as the court
painted in one go. No test can hold two GPU paintings to the bit.

**The other pixel tests, checked on 19 Dec 2026.** Every visual spec that
reads a canvas or a screenshot back was looked at for the same assumption,
with CI's record beside it (the first tries that failed in the 3,510
visual jobs that ran to the end, 16 to 19 Dec):

- **Two GPU paintings held to the bit: only the "steady" check in
  `ring-bake.spec.ts`**: the stages' renderer (Phaser's canvas) draws one
  frame twice, and the two must not differ at all. It stays on the GPU on
  purpose. The scene is small, with no HTML over it to cut the queue: it
  never failed a first try in the 99 full runs of those days, nor in 32
  pairs here with the GPU flags of the issue #1447. And the test is there for how a
  picture's edges come out next to the live drawing on a phone's GPU: its
  `near` limit was set from CI's GPU (1,309 pixels at most, 15 Dec),
  wider than in memory (846 here, 19 Dec). Drawing in memory would stop it
  measuring that.
- **One painting, read twice:** `arenas.spec.ts` ("a block's picture is
  exactly its solid area") compares the stone in two rooms. The second
  room runs in the same game, so the court is not painted again (checked
  here). Its two failures on main (17 and 18 Dec) were the camera still
  easing (the issue #1442), not this.
- **Not to the bit:** `welcome.spec.ts` and `skin-thumbnails.spec.ts` allow
  a level of difference. `rig-svg-size.spec.ts` already draws in memory.
  `boss-rigs.spec.ts` reads one WebGL frame twice, drawn from the same
  textures. `catalogue-still`, `new-collections`, `shop-spotlight`,
  `missions` and `lobby-dens` only ask that two pictures differ.
- **One still picture, read twice, in memory:** `pets.spec.ts` ("the
  stage's pet stands still", since 22 Dec). On CI's GPU the second read of
  a pet painted once came back with the same pixels painted and other
  colours, both tries the same (run 51423979019); it could not be
  reproduced here, GPU on or off. The test now draws in memory and counts
  the paintings too.

## A slow device

Until 10 Dec 2026 the loading screen let go 20 seconds after it began,
whatever was still coming in, and Skins (removed with Colors, 17 Dec 2026) were restyled for 4 ms of every frame, however long the frame. A
slow device ran out of the 20 seconds with layers left, and they were
made in the fight after all:

- Measured in Chromium with the CPU at a quarter, a Spire climb of two in
  all-fighter Skins: "I'm ready" opened 28 s in with none of the 100
  layers restyled (the fighters' art had only just arrived), and 28 were
  made in the fight.
- On CI's software renderer frames are long, so one layer in each frame's
  4 ms took a hundred frames. `match-nothing-loads.spec.ts` (spire) made
  27 layers in the fight and turned main red (full run 48688579081); it
  had failed once and passed on its retry in run 48529350775 too.

Now (`apps/client/src/arena-wait.ts`):

- **The wait counts from the last thing that loaded.** `scene.loadMark`
  says how far the load is (fighters ready, files loaded, the floor, pets
  ready, the music); each change starts the 20
  seconds again. Nothing new for 20 seconds, or a minute in all, ends the
  wait. Once it has ended it stays ended until everything is in: "I'm
  ready" never closes again under a finger.

### Where a slowed device's wait goes

Measured 1 Jan 2027 on the first raid of a session (Tidelotl's lagoon,
844×390), from creating the room until "I'm ready" opens. One run each, in
desktop Chromium with its processor slowed down, not on a phone:

| Until the button says                                | CPU 4× slower | CPU 8× slower |
| ---------------------------------------------------- | ------------- | ------------- |
| past 5%: the engine has started, the scene is made   | 9.0 s         | 16.2 s        |
| 95%: the fighters, the ground and the effects are in | 9.9 s         | 23.9 s        |
| I'm ready: the rest of `matchWarm`                   | 12.4 s        | 30.6 s        |

The largest costs the profile names are `texImage2D` (handing pictures to the
graphics card: 1.7 s of the 4× run) and the court's painting
(`world-art/lagoon.ts` and `world-art/kit.ts`, with their `getImageData`,
`drawImage` and `stroke`: about 2.5 s). A court shipped as pictures skips most
of the painting. The briefing's own picture is not waited for
([docs/stage-briefings.md](stage-briefings.md)).

## What is still made in a fight, on purpose

- **A floating label** (a damage number, a combo, an ultimate's name) is a
  new Phaser Text: its own small canvas and texture, and Phaser reads one
  pixel from every new canvas texture. Its font is not measured by a
  read-back any more: Phaser 3.90 takes the measure from the browser's own
  text metrics.
- **The Storm Twins' atlas** is painted again when they change chapter
  (`boss-vector-twins-rig.ts`, a few ms), and **Tidelotl's skin** is
  repainted over several frames on its chapters 2 and 3
  (`boss-tidelotl-rig.ts`). Both are tested as they are
  (`vector-twins.spec.ts`, `tidelotl.spec.ts`).
- **The Spire's next floor** is painted while the stairs are open, after
  the floor is cleared (`spire-court.spec.ts`).
- **Fighter roulette** gives each fighter a new champion each round: its
  rig loads in the break between rounds, and a stand-in is drawn until it
  has. The break does not wait for it. Its skill sounds load then too
  (`battle/match-recordings.ts`, asked again by every snapshot after the
  briefing), and so do those of a match come back to or watched mid-fight;
  until they are in, the synthesized ones play.
- **A look at the fighters' art** (`rig-health.ts`): a 16 px copy of each
  layer read back, one fighter a frame, 0.7 s and 3 s after a moment that
  can lose a canvas's pixels (the page shown again, a resumed connection,
  a restored WebGL context, a new renderer). A match's renderer is made
  for its briefing, and a 3 s countdown follows "I'm ready", so its own
  two looks are over before the fight; one after a return to the app or a
  reconnect mid-fight is meant to run then. The test starts its fight the
  moment the loading screen lets go, so it waits for the renderer's looks
  to be over first.
- **A fighter who was not in the briefing** (a seat filled late, a renderer
  rebuilt after a reconnect) loads when it appears.

## The test

`tests/visual/match-nothing-loads.spec.ts` plays a match in its real order
(the room's first snapshot in its briefing, the loading screen, then a
fight in which everyone runs in circles, so every facing is shown, and
casts every skill and their ultimate), with every fighter in no Shop skin
and with a pet. While the fight runs it counts:

- textures added to the game (but a floating label's own canvas),
- canvas read-backs (`getImageData`, but Phaser's one pixel per new
  canvas texture),
- files fetched,
- audio decoded,

and all four must be none, in a duel, a 2v2, a free-for-all, a raid
(Cragmuff, kept in its first chapter), a practice room and a Spire climb.

It also holds the recorded sounds to being there in time
(`tests/visual/sheets-heard.ts`): when the loading screen lets go, the
menus', the Plaza pitch's and fishing's, the fight's, the courts' and the match's sheets, the
raid boss's and every champion's skills (a climb's Echoes too) are decoded, and in the fight
none is reached for that isn't. A sheet that is late says nothing by itself:
the old synthesized sound plays in its place.
On `main` before the change it failed in each PvP mode with the 36
restyled layers of all-fighter Skins (since removed).

The Spire has two climbs. One is of its first two floors (two climbers; the first floor's
Echoes fall four seconds in, everyone takes a blessing, the second floor
is fought). The second floor's sky and court are the only textures made,
and only between the floors, with the first cleared and no fight on.
Measured 8 Dec, on this container: nothing made, read back, fetched or
decoded in either floor's fight, nor in practice. The other climbs from floor 9
to the boss on 10, the top of its zone: the boss's ground is another arena's, so
its pictures are fetched and its textures made while the stairs are open, and
nothing of it after. (A climb ends with its zone: floor 11 is a new room, behind
a loading screen of its own.)

Two more duels load on a slow device, made the same on any machine: one
slow at restyling itself (fifty layers take half a second each, 25 s: the
loading screen must hold until every layer is made) and one at four
frames a second (restyling must take a dozen frames, not a hundred).
`tests/unit/arena-wait.test.ts` holds the wait's rules.

`tests/visual/match-flow-budget.spec.ts` (fighter art, layout reads, the
scene's size), `battle-preload.spec.ts` and `battle-loading.spec.ts` hold
the rest of the table above.

## Ready before the load is done

"I'm ready" can be tapped while this device still loads
(`kept-ready.ts` and `press-ready.ts` in `apps/client/src/battle/`). The tap is kept on the device and
told to the room once, when everything is in; until then the others see a
player who is not ready. In the Reveal it also waits for the last card to
turn over. A second tap takes it back. Leaving, a lost connection, a rematch
or the briefing's end clears it. Nobody tapping changes nothing: loaded, the
button waits for its press.

The button says where it is (`data-ready-state`): `loading` (gold, with how
far the arena is), `kept` (cream, a check, "Starts when
loaded", or "Ready once loaded" while others still have to say ready), `ready`
(gold) and `sent` (gray). A test that waits for the load waits for `ready`,
not for an enabled button. Tests: `tests/unit/kept-ready.test.ts`,
`tests/visual/kept-ready.spec.ts`.
