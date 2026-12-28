# The story's finale, "The Eighth Note": how it is built

The design is `docs/story/finale.md` on the branch `claude/story-design`.
This page holds what the build measured and decided. Story mode is off for
players (`STORY_MODE_ON`, `STORY_ENABLED`) and the finale is unreleased.

## The Octave: seven Keepers in one room

The risk the design named first: seven raids' art held at once on an older
phone. Measured with `scripts/story/octave-measure/` (22 Dec 2026) in the
cloud container's Chromium with a software renderer. "4×" is Chromium's CPU
throttle. Nothing here was measured on a real phone.

**Memory.** Each Keeper draws from one atlas (Tidelotl from two), phase 1:

| Keeper      | Atlas               | MB of pixels |
| ----------- | ------------------- | -----------: |
| Cragmuff    | 2048×688            |          5.4 |
| Tidelotl    | 2048×457 + 2048×487 |          7.4 |
| Inkpurr     | 2048×766            |          6.0 |
| Snoozaku    | 2048×885            |          6.9 |
| Prismell    | 2048×643            |          5.0 |
| Lumiwick    | 2048×693            |          5.4 |
| Storm Twins | 1024×503            |          2.0 |
| **Seven**   |                     |     **38.0** |

A Cragmuff raid today holds 41.8 MB of textures (its floor is 22 of them).
Adding the other six Keepers to that fight, with Prismell's mirrors (4.8 MB,
which the Octave doesn't need), brought it to 79.3 MB in each of four runs.
What Chromium's own memory dump says all its processes hold grew by 74 to
86 MB (an atlas is held twice, as a canvas and as a texture):

| Run | Raid (MB) | With seven (MB) |  Grew | of it the page | the GPU process |
| --- | --------: | --------------: | ----: | -------------: | --------------: |
| 1   |     718.5 |           804.9 | +86.4 |          +49.6 |           +35.8 |
| 2   |     731.5 |           808.6 | +77.1 |          +49.1 |           +28.3 |
| 3   |     731.3 |           805.1 | +73.8 |          +47.3 |           +27.3 |
| 4   |     722.9 |           805.5 | +82.6 |          +49.5 |           +33.4 |

**iPhone's WebKit was not measured.** It closes a page that takes too much
memory, sooner than Chromium does, so on Low graphics each of the seven is
held at half its size, a quarter of the memory (`story/octave/half-texture.ts`): 9.5 MB
instead of 38. They are a little softer there, as the whole of Low is, and
stand in the same places; looked at side by side at 844×390.

**Painting them** is the real cost: the first frame of each, which paints
its atlas, took 2.2 s for all seven here and 10.2 s at 4×.

**A frame** (our own code, 4×, median of 120 frames): 0.2 to 1.5 ms for one
Keeper, 5.5 ms for all seven. Their pieces cover a third of a court view
together (shadows and auras not counted).

**What the Octave does with that.** All seven are in the room, and nothing
is loaded in the fight:

- The atlases are painted once by a script and shipped as pictures
  (`story/keeper-art/`, every pixel kept), as the comics' Keepers are, with a
  hash test that fails when a Keeper's art has changed. If a picture can't be
  had, the Keeper is painted as in its raid. The Storm Twins paint in no time
  and have none. The raids themselves still paint theirs.
- They come in one a frame behind the loading screen, which counts them
  (`story/octave/keepers-arrive.ts`), so the page never holds still for all
  seven. The longest it did, 24 Dec, at 844×390 on this container with other
  work running, one run each (Cragmuff's was in the harness's room already, so
  both are of the other six):

  | Graphics | CPU slowed | Painted at once | Now   |
  | -------- | ---------- | --------------- | ----- |
  | High     | 1×         | 4.5 s           | 0.4 s |
  | High     | 4×         | 18.9 s          | 1.4 s |
  | Low      | 1×         | 4.3 s           | 0.3 s |
  | Low      | 4×         | 11.9 s          | 1.4 s |

- The Keeper whose note it is moves. The other six stand still, dimmed, as
  one frozen copy each, and fade between the two
  (`apps/client/src/story/octave/octave-keeper.ts`).

Not known: how a real older phone takes it (`?perf=1`).

## The Octave: how it plays and sounds

- **The room** (`apps/server/src/story/floor/octave/`) decides everything:
  whose note, which step, since when, how often it was missed. The client
  draws that (`story/octave/octave-timeline.ts`), so someone who comes back
  in mid-song finds the notes before theirs held.
- **Your party** stands by the wall (`OCTAVE_PARTY`), clear of the Keepers and
  of every note's floor. Your own name is hidden: it lay over the Keepers'
  faces.
- **A note wears its Keeper's roster colour** (`RAID_BOSSES[id].color`,
  `story/octave/note-colours.ts`) on the HUD, on the floor and in panel 17's
  rings, as it does in the Plaza; the eighth is `--el-nature`. Its picture is
  the Plaza's note (`plaza/notes/note-mark.ts`).
- **The camera** (`octave-camera.ts`) keeps you and the Keeper whose note it
  is in view, with the line over its head clear of the HUD and the touch
  controls, as it does a raid's boss. A line stands over the highest head
  its Keeper has (the Storm Twins are two) and is never under 12 px or more
  than two rows. Where the view is the whole court (a computer, Reduce
  motion, the whole-court setting), it takes in the heads over the court's
  edge; on a phone in that view some Keepers still stand under the buttons.
- **What the note asks** has a whole edge of ink, since the notes that hold
  pass under it as the view turns.
- **Rings on the floor** (`story/floor/inked-ring.ts`) are a colour between
  two lines of ink: on the painted earth a bare colour was 1.5 to 3.5 : 1.
- **Sound** (`octave-sounds.ts`): Fawnfare hums each note flat, a little less
  each time; the Keeper's clean note answers and is held from then on. The
  Keepers' own moves (`move-sounds.ts`) use recordings the story already
  has, none of them a tone, so nothing but the notes is heard as a note.
  SOL's light and TI's ribbon have no sound of their own.

## The sounds the owner hasn't heard

The finale's own recordings (the eighth note, the seven notes held, Fawnfare's
hum) are not in the game yet: nothing a player will hear goes in before the
owner has heard it. Until then `story/comic/cues/finale.ts` plays sounds the
chapters already have: "DO!" is the Keepers' note an octave up, as loud as at
the Plaza's fountain; Fawnfare hums with the small hum of the chapters' dark
pages; a Keeper's note is struck and not held, so the Octave and the wait for
the last press are silent between the strikes. The code that holds them
(`octave-sounds.ts`, `last-note.ts`, `sounds/held-sound.ts`) stays as it is and
finds nothing with loop points to hold.

The recordings came out in one commit. When the owner says yes, revert it.

## The root court, and its eight lights

"Shh", the Octave and First Tussle are played on `roots-court`
(`story/comic/scenery/paint/roots-court*.ts`): a floor, what stands round it,
the four standing stones "Shh" is fought between (the other two are on the
open floor), and the light sheet. Each held
note lights one part of the hall in its Keeper's colour
(`scenery/roots-court-lights-frame.ts`), and the eighth lights what the seven
leave dark. The sheet is painted from the picture's own bark, paving and moss,
so the light lies on what is there and not on the air. In the fight a light is
one additive picture, up over 1.4 s (`story/octave/hall-light.ts`,
`story/court/court-lights.ts`).

## DO!: the touch, the hall, the page

You press, and the note is there at once. The room answers it, in seconds from
the press (`story/finale/hall-awakes.ts`):

| From | What is seen                                                       |
| ---- | ------------------------------------------------------------------ |
| 0    | The touch, close; DO!; the rings start; the touch controls fade    |
| 0.6  | The shot goes out with the rings (`story-shot.ts`), 1.2 s, no jump |
| 1.8  | The whole hall, all eight lights in the view, the green ring home  |
| 2.25 | The light opens where the two touch, and panel 17 is under it      |

With Reduce motion the view cross-fades to the whole hall at 0.6 s
(`story/finale/cross-fade.ts`). The room rings on for 3 s
(`FIRST_TUSSLE.note`), so its results never show before the page;
`story-shot.test.ts` holds the two together. Opened out of the fight, the page
opens on the note, not on the touch (`opensAt`): it leaves out "bonk.", which
the fight has lettered (`ComicSound.carried`), and the note's sound, which is
still ringing. The page is made behind the stage's loading screen
(`story/finale/last-page.ts`, asked by `matchWarm`) and goes with its room if
it is never opened. Read to its end, that evening follows, and the results
wait for both; skipped, the results come at once and the evening opens on the
map. Like every comic it opens by itself only once: played again, the note
goes to the results. Opened from the map it has both, in order: at the touch only
"bonk." and its knock; 0.65 s held; then the note, DO!, the first ring and the
coat on the same frame.

## Panel 17: the note

- **The rings.** Seven go out, one in each Keeper's colour. Then one, green,
  comes in on the two of them: the script's "coming back as one", the Hum
  coming home. That one closing in is meant.
- **DO!'s level.** The recording was recut on 22 Dec and peaks higher in its
  file, so its gain went from 0.335 to 0.243: in the game it plays at -27.3
  LUFS (whole file, gain applied) where the one before played at -26.4.
- **A thrown shadow** (`story/comic/panel-shades.ts`) starts under the feet,
  darkest there, and leans away from the place's lamp. A pose whose feet
  are not under its middle says so with `shade.aside`.

## A secret until the reveal

Nothing on the map says what hides under the Coliseum before the player has
met it. The reveal comic says `reveals: true` (`comic-types.ts`), and every
stop after it on the trail then carries `toldBy`, the comic to read first
(`world-model.ts`, `keepSecrets`), until that comic is read on this device or
a stage past it is won. Such a stop's card has its number and "A secret", as
the sticker pack keeps its own (`secret-packs.ts`, which waits for the end),
and once the stop is open, the comic to read instead of Play. A new screen
that names a stage reads `toldBy` too.
`tests/unit/story-finale-secret.test.ts` walks every page a player can open
before then, in six languages.

## The opening by lamplight

The opening's night scenes have `light: "lanterns"` (`backdrops/vale.ts`):
the hunt's lamps, on the left, light the cast. `story/comic/cast-light.ts`
lays it on the figures' own pixels, a still's once and a playing panel's in
each frame: a thin night shade, warmth that thins across the panel, and a
warm edge on the lamps' side. In the sky, the seven Keepers' colours are the
script's "seven bands that don't quite meet" (`paint/vale-night.ts`).

Panel 1 has Terradon itself where chapter 1's first shot had its boulder, its
back to us, its sprout up. Pangrove's sprout, bent over double, is a drawing
of its own (`cast/bent-sprout.ts`), seen from the side.

No picture file of the finale has a champion painted into it: all of them are
drawn from the game's rigs, so a champion's new body changes them by itself.

### What it costs a frame

Measured on the opening's `road` page at 844×390 in the harness (software
drawing, 6 s a run), the median frame with the light and without it:

| CPU slowed | Without  | As three layers | Now   |
| ---------- | -------- | --------------- | ----- |
| 1×         | 17 ms    | 34–38 ms        | 18 ms |
| 4×         | 41–57 ms | 189–200 ms      | 87 ms |

It was three layers over the whole canvas and an edge cut from three more
full copies. Now the night, the lift and the warmth are one colour worked out
beforehand (`shadeAt`, the same to the eye: `tests/unit/story-cast-light.test.ts`),
the edge is cut at half size, and both stay inside the box the cast is drawn
in. It isn't measured on a real phone.

## Balance

`npx tsx scripts/balance/story-stages.ts <level> 144 finale-t1,finale-t3`,
27 Dec, 144 seeded games a level, the player's champion turning through the
roster. LEAD's targets: Easy 70 to 80% and Normal 85 to 90% of games won, and
in "Shh" Fawnfare above half health in about half of Normal's.

| Played by  | The Hunt | Shh | Shh, above half |
| ---------- | -------- | --- | --------------- |
| Easy       | 85%      | 83% | 42%             |
| Normal     | 86%      | 87% | 38%             |
| Hard       | 100%     | 95% | 51%             |
| Human-like | 100%     | 97% | 49%             |
| Expert     | 100%     | 96% | 51%             |

Easy is over its target in both. With allies doing most of the hitting, how
well the player plays moves a stage little: Hard foes throughout "The Hunt"
took Easy to 33% and Normal to 57% (60 games, 22 Dec). What makes "Shh" is
Fawnfare's health, 80 (`packages/shared/src/story/escort.ts`): at 300 nobody
lost it. The most it lost within one second in any of these games was 50.

## Where a wave's Echoes start

`apps/server/src/story/wave-spots.ts`, for every story stage of waves. The
Spire's own spots reach the court's far edge, and in "Shh" the player stands
low, so a phone showed the Echoes behind the wave bar with their names on
each other. Now an Echo starts under the bar in the player's view, its name
plate never on another's, and clear of the touch buttons where it can be: an
ally close by keeps it back, so about 7% of a wave's second Echoes in "Shh"
still start under a button, which fades for them (12 of 180 waves).

The other chapters' nine wave stages take the same rule (LEAD, 27 Dec), and
win about as often as before: 960 and then 923 of 1,728 Normal games in all. The one
that looked harder, `c7-t7`, isn't: 198 and then 200 of 768 on the same seeds
(26%), and 92% and then 91% of 384 for the human-like bot. With the player
in the middle of the court, 55 to 60% of their Echoes started behind the bar
on a 667x375 phone and 31 to 36% under a button; now none and 8 to 29%.
