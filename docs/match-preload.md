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

| What                                              | Made where                                               | Waited for by                              |
| ------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------ |
| The engine and the battle kit                     | warmed from the hub (`warmPhaser`)                       | `phaserWaitStarted`                        |
| Every fighter's rig, in its Shop skin             | `preload()`, or painted ahead (`fighter-prepaint.ts`)    | `scene.fightersReady`                      |
| A Spire climb's Echoes                            | the same (they are in `sceneLooks`)                      | `scene.fightersReady`                      |
| The boss's atlas, the arena's pieces              | `create()` (`prewarmBossAtlas`, `prewarmRaidArena`, ...) | the scene existing (it is set in `create`) |
| **The court and its ground**                      | one picture a frame (`court-paint/`)                     | `scene.groundReady()` (since 17 Dec)       |
| Effect sprites, the additive blend, surface marks | `create()` (`fxFor`, `prepareSurfaceTextures`)           | the same                                   |
| **Each pet's picture and parts**                  | `PetFollower.load`, off the frame loop                   | `matchWarm`: `scene.petsReady`             |
| **The match's music, decoded**                    | `audio.prepare(matchMusic(state))`                       | `matchWarm`: `audio.prepared`, 4 s at most |

The last two were added on 8 Dec 2026, with a third, all-fighter Skins,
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
- **A big picture in stages** (`StagedPaint`, `courts/types.ts`). A
  painter may be a generator that yields between its stages; the frame
  paints one stage (more while its budget lasts) on the picture's canvas
  and adds the picture only once every stage is in. Nothing else draws on
  that canvas between stages, and the stages are the painter's own calls in
  its own order, so the picture is the one painted in one go
  (`paintEveryStage`, which every other caller uses). The court kit's
  `textureStages` works out a texture's texels a band of rows at a time and
  lays them on the canvas once. Staged so far: Sandstorm Canyon's floor
  (five stages; 1.25–1.5 s in one piece at a 6x CPU throttle, 0.15–0.4 s a
  stage) and the Bamboo Dojo's floor (three) and surround (four), each about
  1 s in one piece; every raid floor (and so the Spire's summits) and the
  Coliseum's, Lagoon's, Cloud Deck's and Sky Terrace's worlds (1.1–2.1 s
  in one piece, at most about 0.55 s a stage). A new picture over about
  half a second at 6x is staged the same way.
- **The canvas draws each stage in its frame.** Chromium queues a canvas's
  drawing and draws it when the canvas is next read (a raid floor's whole
  drawing used to land at `finishPainting`'s read, 60–70% of its time).
  After each stage that isn't the last, `GroundTextures` copies one pixel
  of the picture onto a scratch canvas (`settle`), which makes it draw then,
  without reading the picture back.
- **Where a stage may end is checked, not assumed.** Drawing a queue part
  way through (at a frame's end, or `settle`) gave a few different pixels at
  some places in some painters: tens to hundreds of bytes in the Lantern
  Yard's and Sun Atrium's worlds at almost any point, and at one point each
  in the Lantern Yard's floor and Sky Terrace's world. Those stay one piece
  or lose that stage end. Before adding a stage end, paint the picture with
  a frame (or `settle`) after every stage and compare it with `paintJob` to
  the bit; `court-paint-pixels.spec.ts` does it for the courts and four
  raids in the game.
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
  has. The break does not wait for it.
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
On `main` before the change it failed in each PvP mode with the 36
restyled layers of all-fighter Skins (since removed).

The Spire's is a climb of two floors (two climbers; the first floor's
Echoes fall four seconds in, everyone takes a blessing, the second floor
is fought). The second floor's sky and court are the only textures made,
and only between the floors, with the first cleared and no fight on.
Measured 8 Dec, on this container: nothing made, read back, fetched or
decoded in either floor's fight, nor in practice.

Two more duels load on a slow device, made the same on any machine: one
slow at restyling itself (fifty layers take half a second each, 25 s: the
loading screen must hold until every layer is made) and one at four
frames a second (restyling must take a dozen frames, not a hundred).
`tests/unit/arena-wait.test.ts` holds the wait's rules.

`tests/visual/match-flow-budget.spec.ts` (fighter art, layout reads, the
scene's size), `battle-preload.spec.ts` and `battle-loading.spec.ts` hold
the rest of the table above.
