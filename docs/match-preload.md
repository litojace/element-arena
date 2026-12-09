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
while any of these is still to come, for at most 20 seconds
(`ARENA_WAIT_MAX_MS`: art that never loads must not hold a match for good):

| What                                              | Made where                                                                             | Waited for by                              |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------ |
| The engine and the battle kit                     | warmed from the hub (`warmPhaser`)                                                     | `phaserWaitStarted`                        |
| Every fighter's rig, in its Shop skin             | `preload()`, or painted ahead (`fighter-prepaint.ts`)                                  | `scene.fightersReady`                      |
| A Spire climb's Echoes                            | the same (they are in `sceneLooks`)                                                    | `scene.fightersReady`                      |
| The boss's atlas, the arena's pieces, the court   | `create()` (`prewarmBossAtlas`, `prewarmRaidArena`, ...), the floor on the first frame | the scene existing (it is set in `create`) |
| Effect sprites, the additive blend, surface marks | `create()` (`fxFor`, `prepareSurfaceTextures`)                                         | the same                                   |
| **All-fighter Skins, every facing**               | `scene.restyleAhead`, a few ms a frame                                                 | `matchWarm` (since 8 Dec)                  |
| **Each pet's picture and parts**                  | `PetFollower.load`, off the frame loop                                                 | `matchWarm`: `scene.petsReady`             |
| **The match's music, decoded**                    | `audio.prepare(matchMusic(state))`                                                     | `matchWarm`: `audio.prepared`, 4 s at most |

The last three were added on 8 Dec 2026:

- **All-fighter Skins** (a raid clear's colours: Galaxy, Winter, Cragbound
  and the rest). A Skin is a restyled copy of each layer of the wearer's
  rig, made the first time the layer is drawn (`cosmeticLayer`: a canvas
  read, a pass over its pixels, a write, a new texture). Only the facing on
  screen was ever drawn, so each fighter's first turn to another side made
  a dozen copies in that frame of the fight. Measured on `main` in the
  browser, twelve seconds of a fight with every fighter in a Skin: 36
  textures made and 36 canvas read-backs, in a duel, a 2v2 and a
  free-for-all alike. Now every facing's layers are restyled ahead, 4 ms a
  frame, while the battle loads and between rounds, never while a round is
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
  loading screen now asks too, and waits for them (and, since 9 Dec, for every song still decoding from launch): 8 seconds at most once
  everything else is ready (the songs decode one at a time; a slow
  connection's song must not hold a match: the music is quiet until the
  recording comes). Not waited for with the music off, or after a failed
  download or decode (asked for again by the next room).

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
- **A fighter who was not in the briefing** (a seat filled late, a renderer
  rebuilt after a reconnect) loads when it appears.

## The test

`tests/visual/match-nothing-loads.spec.ts` plays a match in its real order
(the room's first snapshot in its briefing, the loading screen, then a
fight in which everyone runs in circles, so every facing is shown, and
casts every skill and their ultimate), with every fighter in an
all-fighter Skin, no Shop skin, and a pet. While the fight runs it counts:

- textures added to the game (but a floating label's own canvas),
- canvas read-backs (`getImageData`, but Phaser's one pixel per new
  canvas texture),
- files fetched,
- audio decoded,

and all four must be none, in a duel, a 2v2, a free-for-all, a raid
(Cragmuff, kept in its first chapter), a practice room and a Spire climb.
On `main` before the change it fails in each PvP mode with the 36 restyled
layers.

The Spire's is a climb of two floors (two climbers; the first floor's
Echoes fall four seconds in, everyone takes a blessing, the second floor
is fought). The second floor's sky and court are the only textures made,
and only between the floors, with the first cleared and no fight on.
Measured 8 Dec, on this container: nothing made, read back, fetched or
decoded in either floor's fight, nor in practice.

`tests/visual/match-flow-budget.spec.ts` (fighter art, layout reads, the
scene's size), `battle-preload.spec.ts` and `battle-loading.spec.ts` hold
the rest of the table above.
