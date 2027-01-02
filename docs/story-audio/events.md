# What happens on a page, and what is heard

Owner, 31 Dec (about 9:26 PM PT): "lúc rùa rả đá xuống hiện ra có âm thanh rã
đất đá nữa, đó ý t là chú ý làm trọn vẹn mấy cái âm thanh như vậy cho sinh
động á. ráng làm giống nhất có thể và dài đúng thời gian cái chi tiết đó diễn
ra."

So: one sound for each thing that plainly happens, one at a time, as like the
real thing as can be, from its first frame to its last. Small moves stay
silent, and so do the written silences; the plot's notes stay as they are.

Below, every event on every page, by its times in the code, with a verdict, as
the pages stood before this. Nobody has listened: lengths are measured, and
likeness goes by each recording's source (sounds.md). ★ is what a player most
plainly misses.

**No giggles, since 31 Dec** (the owner, of the kids' giggle on the beach: "chỗ mấy con pet có tiếng cười hay gì á? cười ghê quá"). The giggling group and the small voices made higher than they were are out: `cheer`, `copyGiggle`, `boo`, `aww` and `softCheer`. Nothing took their place, so the rows below that name them say what was there before. Lumiwick's laugh stays (the owner, 1 Jan 2027, just past midnight PT, on a clip of it: "Giữ Lumiwick cười"): it is a boss's, the pictures letter it, and they talk about it. `tests/unit/story-events.test.ts` holds it.

**Done: the ★ of chapters 1 to 7 and the finale's,** held to their motion by
`tests/unit/story-events.test.ts`, which lists them. Seven have a new recording
(`scripts/sounds/cut-moments-sounds.py`): rocks coming down, a column leaning
over, the gate, a slide on ice, a pencil, a cloth on crystal, two soft brows meeting. Three stay as
they were:

- `ch1.goAway` alone: its quake is one the owner heard and approved ("Tiếng
  động đất thì ok rồi đó"), and a rockfall on top of it would bury it.
- `ch3.teahouse` hush: two Echoes sing it, and the sour note stays there until
  there is a recording of two small, off-key voices.
- `ch3.yard` boo: small voices going "aww" have no free recording either.

In the finale, `come-out` and the two landings of `seven-land` beside its ★ are
done too. `dig` lands on earth, so it has `touchDown`, not a stone.

**Not done:** the other events without a ★. `ch1.opening` wake, the
stone that breaks, has its own module.

## Chapters 1 and 2: what happens, and what is heard

Times are ms after the panel opens, worked out from the pages' data, the motion CSS and the cast's moves. "Heard" is a recording's audible part (within 30 dB of its peak, its lead-in and tail left out); nobody has listened. Frames of films already in the scratchpad confirmed: ch1.planA `every-morning`, `this-week`; ch1.askWhy `gate-wins`; ch1.goAway `alone`; ch1.oneNight `bonk`, `all-day-long`, `slipped`; ch2.slide `made-a-slide`. Everything else is from the code alone. ★: what a player most plainly notices.

Two new recordings fix most of what has none that fits: a **rockfall landing** (`this-week`, `alone`, perhaps `roof`) and a **slide on ice** (`the-way-down`, `the-road`, `one-more-go`). The gate, the tipping column and the coach's whistle each need their own.

## Chapter 1

| comic `page`                              | what happens                                                                   | from–to (ms)                                                      | sound now (cue, at, length ms)                         | verdict                 | what it should be                                                                                                                                                                                                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------ | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ch1.opening `burst`                       | Wombolder bursts out of the road, clods fly past the eye                       | 300–1400                                                          | burst 300, 1180                                        | fits                    | the dirt's own `patter` (750) was removed in #2194; one sound is enough                                                                                                                                                                                                                                   |
| ch1.opening `reply`                       | the ground trembles, pebbles hop                                               | 2000–3580                                                         | quakeFar 1400, 2100 (heard 1500–3500)                  | late or early           | starts 500 ms before anything moves: its first 600 ms are a swell. `quakeFar` with that swell cut off, at 2000, about 1580 long                                                                                                                                                                           |
| ch1.opening `rock`                        | the boulder snores (Zzz lettered)                                              | 300–2200                                                          | none (removed in #2194)                                | missing                 | `snore`, soft (it was 0.45), at 300. Optional: the line is spoken over it                                                                                                                                                                                                                                 |
| ch1.planA `feel-that`                     | pebbles hop, dust on the far hills, with the Hum                               | 3750–5250 (dust to 6800)                                          | quakeFar 3750, 2100, under the hum (plot)              | fits                    | the Hum leads; leave                                                                                                                                                                                                                                                                                      |
| ch1.planA `the-hum`                       | pebbles hop on the beats of the Hum                                            | 450–2120, 2850–4350                                               | hum 300 and 2700 (plot)                                | fits                    | the Hum alone sounds; no pebbles                                                                                                                                                                                                                                                                          |
| ch1.planA `it-naps`                       | Terradon is asleep again (Zzz lettered)                                        | 300–2200                                                          | none (removed in #2194)                                | missing                 | `snore`, soft, at 300, once                                                                                                                                                                                                                                                                               |
| ch1.planA `every-morning`                 | Cragmuff's head hits the pillar (the village's shutters fly open at 1800–1960) | 1855–2700                                                         | bonk 1740, 520                                         | late or early           | 115 ms early, seen in the film: the head comes down between 1830 and 1850, and the lettering (1780), shake and shutters (1800) also come before it. `bonk` at 1850; better, all four at once. The bonk covers the shutters                                                                                |
| ch1.planA `this-week`                     | the village snores (two Zzz)                                                   | 500–3000                                                          | none (removed in #2194)                                | missing                 | `snore`, soft, once at 500: it ends (2280) before the rocks come into view                                                                                                                                                                                                                                |
| ★ ch1.planA `this-week`                   | about twenty rocks drop from the sky on the paving and become a heap           | in view 2340, hit 2865–2950, heap in by 3110, dust to 5100        | quake 2550, 2260 (heard 2590–4810)                     | not like the real thing | a ground-shake growl over rocks that visibly hit stone (`patter`, `stoneLands` removed in #2194). Needs a recording of a rockfall landing on stone: first hit 2865, heavy until 3110, a last trickle to about 4000. It replaces the quake                                                                 |
| ch1.planB `roof`                          | a crack runs along the cave's roof                                             | 400–900                                                           | none (`pebbles` 400 removed in #2194)                  | missing                 | needs a recording of rock cracking, about 500. `iceCrack` is ice, not rock                                                                                                                                                                                                                                |
| ch1.planB `roof`                          | the roof comes down past the eye                                               | in view 1640, KRUMP and shake 1950, last rocks 2500, dust to 4800 | burst 1900, 1180                                       | not like the real thing | the same explosion as Wombolder's entrance (sounds.md: unsure). Needs a recording of a cave-in, 1640 to about 3500, its crash at 1950                                                                                                                                                                     |
| ch1.planB `three-heads`                   | three heads push up out of the loose stones, one after another                 | 150–1100 (dust to 2500)                                           | none (`pebbles` 200 removed in #2194)                  | missing                 | `pebbles` at 150, cutAfter 1000: one sound for all three                                                                                                                                                                                                                                                  |
| ch1.sprout `twelve-holes`                 | Pangrove pops up out of its hole                                               | 300–620 (dust to 2120)                                            | burst 300, 1180                                        | fits                    | but big for a small hop with no shake: it now plays at 1, it was 0.5 before #2194. The Echoes only fade in: silent                                                                                                                                                                                        |
| ch1.sprout `pointing`                     | the sprout tugs, once                                                          | 1700–2120                                                         | leavesStir 450, 300–400                                | late or early           | 1250 ms early: nothing moves at 450. `leavesStir` at 1700                                                                                                                                                                                                                                                 |
| ch1.sprout `probably`                     | close on the sprout, which tugs twice, and twice again                         | 500–1340, 2300–3140                                               | none (`leavesStir` 700 removed in #2194)               | missing                 | `leavesStir` at 500 and 2300 (one a pair). It is all the page shows                                                                                                                                                                                                                                       |
| ★ ch1.planC `four-seconds`                | the stone column tips over with all three on it                                | 1000–2600 (dust 1100–3500)                                        | none (`pebbles` 300 and `rumble` 900 removed in #2194) | missing                 | needs a recording of a tall stone column grinding as it leans over, 1600. Until then `settle` at 1000 (falling grit, 1760)                                                                                                                                                                                |
| ch1.planC `bottom`                        | the three hit the ground: KRUMP, a strong shake                                | 0–540, dust to 2900                                               | touchDown 100, 270, 440 (heard 100–970)                | fits                    | one thud a body. Light for a KRUMP with a strong shake: each is a footstep in sand, slowed, on the ordinary effect rung, and the picture jolts only for the first                                                                                                                                         |
| ch1.acorn `stop`                          | Coach Cocoa blows the whistle (TWEET!)                                         | 250–about 950                                                     | whistle 250, 460                                       | not like the real thing | a steam whistle played 3.7 times as fast (sounds.md: misses). Needs a recording of a coach's pea whistle, one hard blast                                                                                                                                                                                  |
| ch1.acorn `i-am-here`                     | Terradon, heavy, trudges across the camp                                       | 0–3000                                                            | settle 300, 1760 (heard 300–2060)                      | too short               | starts 300 late and stops 940 before Terradon does (three more `settle` removed in #2194). Needs a recording of slow heavy steps dragging on sand, 3000                                                                                                                                                   |
| ch1.coach `echoes`                        | the training dummy rocks on its post from somebody's hit                       | 0–1900, less and less                                             | none                                                   | missing                 | `creak` at 0 (20–1420): a wooden creak. It never had one; its `whistle` (250), removed in #2194, belonged to nothing in the picture                                                                                                                                                                       |
| ch1.coach `still-ringing`                 | two Echoes appear and spar                                                     | 2700–3600                                                         | crystalChime 900, 1480                                 | late or early           | 1800 ms early: it has died away before they come. `crystalChime` at 2700                                                                                                                                                                                                                                  |
| ch1.canyon `plan-c`                       | a handful of pebbles drops down the wall and lands                             | in view 1790, lands 2260                                          | patter 2200, 660                                       | fits                    | 60 ms early; 2260 is exact                                                                                                                                                                                                                                                                                |
| ch1.canyon `you-and-i`                    | two handfuls land, a light shake with the first                                | 2660 and 2960                                                     | patter 2600, 660                                       | fits                    | one sound covers both                                                                                                                                                                                                                                                                                     |
| ch1.askWhy `gate-wins`                    | Wombolder charges the gate                                                     | 700–1900 (in view about 950)                                      | none (`stepStone` ×7 removed in #2194)                 | missing                 | a run-up in `stepGround` (it is sand, not stone), quiet, from about 950 to 1750, silent before the blow. Only if the blow stays the loudest                                                                                                                                                               |
| ch1.askWhy `gate-wins`                    | BONK: head first into the timber gate                                          | 1900                                                              | gateBonk 1840, 340                                     | fits                    | timber now. 40 ms early; 1880 is exact                                                                                                                                                                                                                                                                    |
| ★ ch1.askWhy `gate-wins`                  | thrown back, Wombolder lands on its bottom                                     | 1940–2380, dust to 4180                                           | none (`sitDown` 2380 removed in #2194)                 | missing                 | `touchDown`, semitones -4, at 2360: a clear gap after the blow (it ends 2180)                                                                                                                                                                                                                             |
| ch1.askWhy `three-plans`                  | something big snorts behind the gate (SNORT)                                   | 2350–about 3700                                                   | snort 2300, 1420                                       | fits                    | made from horse snorts (sounds.md: unsure)                                                                                                                                                                                                                                                                |
| ch1.askWhy `planted-what`                 | Terradon falls asleep (Zzz)                                                    | 1300–3200                                                         | snore 1300, 1780                                       | fits                    | leave                                                                                                                                                                                                                                                                                                     |
| ★ ch1.knockWon `gate-opens`               | the great timber gate rises into the wall (GRRRND)                             | 1300–3900, one even pull                                          | quake 1000, 2260 (heard 1040–3260)                     | not like the real thing | an earth tremor, which starts 260 early and stops 640 before the gate does. Needs a recording of a heavy wooden gate grinding up in stone, 2600, with a knock as it seats at 3900 (`settle` 3800 removed in #2194). Under the pillar's DO (plot, 300–2420): keep the gate low until about 2400, then full |
| ch1.goAway `alone`                        | the mountain shakes: pebbles hop, a light shake                                | 900–2750, shake 2700–3120                                         | quake 2350, 2260 (heard 2390–4610)                     | fits                    | swells into the shake at 2700. Should give way to the stones below, and end with them                                                                                                                                                                                                                     |
| ★ ch1.goAway `alone`                      | two falls of stones come down on either side of Cragmuff                       | in view 2300, hit 2770–2910, dust to 5000                         | none of their own (`patter` 2750 removed in #2194)     | missing                 | the same rockfall recording, on sand, at 2770, heavy until 2910, trickling to about 3500. It is what the eye follows: quiet the quake under it or end the quake at 2770                                                                                                                                   |
| ch1.goodWhile `kept-away`                 | a handful of pebbles lands by Cragmuff                                         | in view about 1520, lands 2060                                    | patter 2000, 660                                       | fits                    | 60 ms early                                                                                                                                                                                                                                                                                               |
| ch1.goodWhile `quiet`                     | Terradon sits down, heavily                                                    | 2000–about 2700                                                   | sitDown 2150, 640–830                                  | fits                    | leave                                                                                                                                                                                                                                                                                                     |
| ch1.goodWhile `quiet`                     | Wombolder sits down first, you last                                            | 500 and 3500                                                      | none (`sitDown` 620 and 3600 removed in #2194)         | missing                 | `sitDown` at 600 (semitones -2) and 3600 (semitones 2), soft: three sit, one is heard. Each is alone in its moment                                                                                                                                                                                        |
| ★ ch1.oneNight `bonk`                     | the headbutt is back; every shutter flies open (560–720)                       | 615 (head down in the film at 620)                                | bonk 500, 520                                          | late or early           | 115 ms before the head touches the pillar: the chapter's biggest blow. `bonk` at 610, with the lettering (540), shake, shiver, dust and shutters (560) moved to match. DO (1000) stays. Shutters: covered by the bonk                                                                                     |
| ch1.oneNight `all-day-long` (first panel) | Cragmuff butts at Pangrove: a play blow, in the air                            | 1415–1800                                                         | pound 1260, 180                                        | late or early           | 155 ms early, and in the film the two never touch. `pound` at 1410, or nothing, as no blow lands                                                                                                                                                                                                          |
| ch1.oneNight `slipped`                    | the mountain shakes: strong jolt                                               | 1700–2120, dust to 4000                                           | quakeBig 1300, 2860 (heard 1320–4160)                  | fits                    | loudest at 1740, on the jolt. The caption says the mountain shook                                                                                                                                                                                                                                         |
| ch1.oneNight `slipped`                    | stones come down at both edges                                                 | in view 1270, hit 1740–1880                                       | inside the quake (`patter` 1750 removed in #2194)      | fits                    | small, pale and at the edges: the quake should sound                                                                                                                                                                                                                                                      |
| ch1.oneNight `royal-order`                | sea water in the well, the royal bubble bobbing on it                          | 0–6000                                                            | water 100, 2240                                        | fits                    | the water itself is a still picture                                                                                                                                                                                                                                                                       |
| ch1.oneNight `still-pointing`             | Pangrove's sprout tugs, over its shoulder                                      | 900–1740, 2700–3120                                               | none (`leavesStir` 700 removed in #2194)               | missing                 | `leavesStir` at 900, once, soft. Small here: the least of the sprout's three pages                                                                                                                                                                                                                        |

40 events: 16 fits, 13 missing, 0 too long, 1 too short, 6 late or early, 4 not like the real thing.

Nothing to hear:

- ch1.opening: road (Hum and sour note only), why (you walk in). `wake` skipped as asked.
- ch1.planA: wonky, bulldoze, coming-with-me, softly (the mayor walks in), echoes (Echoes fade in 200–1400; its crystalChime at 300 suits them), copy (both swing at the air).
- ch1.planB: over.
- ch1.planC: top, scout (Wombolder walks off).
- ch1.acorn: one-note, dry-well (plot: mm), card, headbutts, for-them.
- ch1.rump: champion, the-other-me.
- ch1.rumpWon: new-champion (see below).
- ch1.askWhy: why, holding, once-before.
- ch1.knock: halt, they-want-in (Echoes fade in, swing at the air).
- ch1.goAway: no (old dust, a hush), hmph.
- ch1.goodWhile: holding-it (old dust), with-your-face, did-not-ask, then-dont, horns (see below), bonked-it-wrong, never-me (plot: hum), tell-no-one.
- ch1.oneNight: in-tune (plot), gate-open, everybody (sparring at the air; the crowd's bed), all-day-long second panel, not-only-ours, pop-up, follow-the-water, note-back, down-the-well, hummed-back (plot), next (a still shape; `water` 200 is a teaser).

A sound with nothing in the picture that makes it (not counted above):

- ch1.rumpWon `new-champion`: `whistle` at 250, but Cocoa only gestures, at 900, and nothing is lettered. Same steam whistle as in `stop`. Drop it, or move it to 900 with the new recording.
- ch1.goodWhile `horns`: `cardTurn` at 300, but the card hangs still under your arm; Cragmuff only looks. Drop it, or leave it as the card being shown.

## Chapter 2

| comic `page`               | what happens                                                                            | from–to (ms)                      | sound now (cue, at, length ms)                              | verdict                 | what it should be                                                                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------- | --------------------------------- | ----------------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ch2.opening `wobbling`     | Captain Barnacle's bubble shivers, and the tea in it                                    | 400–1360, five shakes             | wobble 300, 320 (heard 340–620)                             | too short               | a third of it. `wobble` at 400, repeat 3 every 320, or a recording of one long water wobble, 960                                                                                             |
| ch2.opening `decree`       | the tide comes in at once: the long wave nears (FWOOOSH 700, shake 700)                 | 100–2000                          | wave 200, 2140 (heard 340–2340)                             | fits                    | also covers the king's column of water, which comes up at 700–1200                                                                                                                           |
| ★ ch2.opening `decree`     | the king's giant bubble on its column of water bursts (POP)                             | 2400–2900                         | none (`corkPop` 2400 removed in #2194)                      | missing                 | `corkPop` at 2400: heard 2420–2900, exactly the picture; the wave is over at 2340                                                                                                            |
| ch2.opening `tidefin`      | Tidefin leaps out of the water (SPLOOSH), lands on the planks at 620                    | 60–700                            | splash 50, 960 (heard 70–1010)                              | fits                    | leave                                                                                                                                                                                        |
| ch2.opening `tidefin`      | it runs to you, snatches the order (1350), runs back                                    | 850–2300                          | none (`wetSteps` 900 removed in #2194)                      | missing                 | the snatch: `cardTurn` at 1350. The runs: small, or `wetSteps` at 850 cutAfter 450; not both                                                                                                 |
| ch2.pearls `land-creature` | Glacelle floats down and is there                                                       | 0–3000                            | chime 2900, 440                                             | fits                    | marks the arrival                                                                                                                                                                            |
| ch2.pearls `marbles`       | an Echo shoots a pearl over the sand, toward the others                                 | 500–1600                          | glassTink 900, 80                                           | late or early           | falls in the middle of the roll. `glassTink` at 500, as it is shot. The roll on sand needs a recording of a marble rolling, 1100, if it is to be heard at all                                |
| ch2.pearls `marbles`       | the other Echo shoots one back                                                          | 1900–3000                         | none (`blip` 2300 removed in #2194)                         | missing                 | `glassTink` at 1900                                                                                                                                                                          |
| ch2.pearls `marbles`       | Tidefin jumps off the dock on to the wet sand                                           | 6100–6460                         | none (`wetSteps` 6100 removed in #2194)                     | missing                 | `touchDown` at 6440, soft (`Keep up!` comes at 6700)                                                                                                                                         |
| ★ ch2.wreck `the-wave`     | a great wave stands up behind Tidefin, grows and bears down on it                       | 900–3100                          | none (`wave` 1100 removed in #2194)                         | missing                 | `wave` at 900 (heard 1040–3040), straight into the crash. No words on the page: the build-up is the joke                                                                                     |
| ch2.wreck `the-wave`       | it breaks on Tidefin (SPLOOSH, strong shake)                                            | 3100–3480, the spray stands       | greatSplash 3100, 1940                                      | fits                    | leave                                                                                                                                                                                        |
| ch2.wreck `washed-up`      | Tidefin slides in upside down and stops at your feet                                    | 100–1300                          | none (`wave` 0 removed in #2194)                            | missing                 | the page has no word and no sound at all. Needs a recording of something wet dragged up the sand by a last wash of water, 1200; till then `wave` at 0, semitones 8, cutAfter 1250, soft      |
| ch2.wreck `riding-it`      | a wave rolls in from the right with two Echoes on it                                    | 2000–5000                         | wave 2200, 2140 (heard 2340–4340)                           | too short               | 340 late, and over 660 before the wave stops. `wave` at 1900, semitones -4 (heard about 2080–4600)                                                                                           |
| ch2.roof `fleet`           | two Echoes rummage in the boat on the roof                                              | 700–2200                          | creak 700, 1420                                             | fits                    | leave                                                                                                                                                                                        |
| ch2.roof `stowaways`       | the same, close: one digs, then the other                                               | 700–1400, 1500–2200               | creak 200, 1420 (heard 220–1620)                            | late or early           | 500 early; over before the second has dug. `creak` at 700 (the second, 1500, removed in #2194)                                                                                               |
| ch2.slide `made-a-slide`   | a wave as tall as the wreck rolls in at the children                                    | in view about 200, stands at 1100 | none (`wave` 100 removed in #2194)                          | missing                 | `wave` at 50, semitones 8, cutAfter 1050 (heard 140–1100), then the freeze. Checked in the film; a close seventh ★                                                                           |
| ch2.slide `made-a-slide`   | it freezes where it stands (KRRRIK)                                                     | 1100–1900                         | iceCrack 1100, 960                                          | fits                    | made from ice breaking (sounds.md: unsure)                                                                                                                                                   |
| ch2.slide `again`          | Flurry, alone, shouts for another go                                                    | 650–3650                          | cheer 750, 1740                                             | not like the real thing | several people giggling, for one child's shout (sounds.md: unsure). Needs one small creature's squeal, about 600, or silence: the shout is in its bubble                                     |
| ★ ch2.ice `the-way-down`   | Glacelle, then you, slide down the whole ice wave                                       | 600–2250                          | slide 700, 780 (heard 740–1480)                             | too short               | half the ride, and a beach wave played 2.4 times as fast, not ice (sounds.md: misses). Needs a recording of sliding on ice, 1650, gathering speed and running out                            |
| ch2.reeds `snoring`        | the heap of moss snores (zzz)                                                           | 900 on                            | snore 800, 2240                                             | fits                    | Terradon's snore, slowed by 4 semitones                                                                                                                                                      |
| ch2.came `eventually`      | Mossloth, done waving, sits down                                                        | 2300–about 2900                   | none                                                        | missing                 | `sitDown` at 2350, semitones -3, soft                                                                                                                                                        |
| ch2.stuck `my-face`        | an Echo blows a slow bubble, which swells                                               | 300–1700                          | longBubble 300, 1200                                        | fits                    | its drifting after that is silent                                                                                                                                                            |
| ch2.stuck `my-face`        | and a second                                                                            | 2400–3800                         | none (`longBubble` 2400 removed in #2194)                   | missing                 | `longBubble` at 2400, softer. Optional: a line comes at 3000                                                                                                                                 |
| ch2.stuck `watch`          | another, far bigger, swells right at Tidefin                                            | 1500–2900                         | none (`longBubble` 1500 removed in #2194)                   | missing                 | `longBubble` at 1500, semitones -3 (heard about 1620–2930)                                                                                                                                   |
| ch2.stuck `little-help`    | Tidefin, inside the bubble, is lifted off                                               | 200–3800                          | wobble 100, 320                                             | fits                    | marks the start; a bubble floating is silent                                                                                                                                                 |
| ch2.marsh `thanks`         | the last bubble bursts (pip)                                                            | 700–810                           | blip 700, 120                                               | fits                    | leave                                                                                                                                                                                        |
| ch2.marsh `half-right`     | you hit the Echo and it pops (POP)                                                      | 700–860                           | blip 700, 120                                               | fits                    | thin for a whole Echo (sounds.md: unsure); the two that come, and the royal bubble, only float in                                                                                            |
| ch2.practice `the-road`    | the gaps in the road freeze over (krik)                                                 | 1500–2200                         | iceCrack 1450, 960                                          | fits                    | leave                                                                                                                                                                                        |
| ★ ch2.practice `the-road`  | all three slide across it, one behind the other, you spinning                           | 2700–5000                         | none (`slide` 2700 removed in #2194)                        | missing                 | the same new ice-slide recording, 2300: one long slide for all three                                                                                                                         |
| ch2.idol `halt`            | the court's water shoots up and falls, and there is the king (SPLASH, strong shake 800) | 560–1800                          | greatSplash 600, 1940 (heard 600–2540)                      | fits                    | its tail is the water coming down; cutAfter 1400 would end it with the picture                                                                                                               |
| ★ ch2.idol `my-waves`      | two great waves rear up on either side of the king (shake 3400)                         | 2900–4200, then they stand        | fanfare 3300, 2320; no water (`wave` 2900 removed in #2194) | missing                 | `wave` at 2900 (heard 3040–5040). It should sound instead of the fanfare, which nobody is seen to blow                                                                                       |
| ch2.ending `nobody-left`   | the sea comes back round the island, very slowly                                        | 600–6600                          | lap 5000, 2260 (heard 5060–7320)                            | late or early           | silent for the first 4.4 s of the page's whole event (`lap` 2600 removed in #2194). `lap` at 600, 2700 and 4800, rising from very soft, or a recording of water creeping in over stone, 6000 |
| ch2.ending `nobody-left`   | Tidefin walks off and back; the friends sit down one by one                             | 500–3400; sits 3500, 4300, 5000   | none (`paddle` ×8, `sitDown` ×3 removed in #2194)           | missing                 | leave silent: the water should sound. At most one soft `sitDown` at 3550, for “so do we”                                                                                                     |
| ch2.ending `one-more-go`   | Glacelle's ice grows up under the king and lifts it (krik)                              | 550–1250                          | none (`iceCrack` 500 removed in #2194)                      | missing                 | `iceCrack` at 500, cutAfter 750                                                                                                                                                              |
| ch2.ending `one-more-go`   | the king rides down it                                                                  | 1650–2350                         | none (`slide` 1700 removed in #2194)                        | missing                 | the new ice-slide recording, its last 700, at 1650, straight into the splash                                                                                                                 |
| ch2.ending `one-more-go`   | and hits the water (SPLOOSH, light shake)                                               | 2280–3180                         | splash 2350, 960 (heard 2370–3310)                          | fits                    | leave                                                                                                                                                                                        |
| ch2.ending `on-time`       | the tea bell is rung and swings (DING)                                                  | 500–3900, less and less           | teaBell 500, 920                                            | fits                    | two strokes; RE (plot) takes over at 1000                                                                                                                                                    |

37 events: 15 fits, 15 missing, 0 too long, 3 too short, 3 late or early, 1 not like the real thing.

Nothing to hear:

- ch2.opening: hum-so-far (plot), previously (a memory, silent by design but for its water), flats (the bubble floats by), tea-bell (only spoken of), sulks, reply, related.
- ch2.pearls: echoes, my-line (Tidefin steps up).
- ch2.wreck: all-of-them (it runs off), the-scroll, obviously.
- ch2.roof: crew-list (the same rummaging, under a line; heard twice already). ch2.roof-clear: clear.
- ch2.rules: i-go-first, the-rules, one-more-in-line (an Echo walks up).
- ch2.ice: together, not-mean, alone.
- ch2.reeds: the-note (see below), things-grow, came-by-itself (Echoes walk in).
- ch2.marsh: no, left-two.
- ch2.practice: far-below, deeper (see below), nobody-laugh (a hush).
- ch2.idol: familiar (see below), not-related (a hush).
- ch2.ending: everybody-leaves (see below), send-them-away (silent by design), sorry (see below), what-is-it, not-the-sea, note-back, in-the-dark (plot), bottle (see below), note-to-self, what-gardener, easy, went-dark (eight lanterns go out one by one, 800–4100, but far across the water, with a written hush from 3000), who-stays, come-back, coming, next.

A sound with nothing in the picture that makes it (not counted above):

- ch2.reeds `the-note`: `cardTurn` at 450; the note hangs still on Mossloth.
- ch2.practice `deeper`: `blip` at 500; the king only raises its arms, no bubble is drawn.
- ch2.idol `familiar`: `longBubble` at 300; the king leans down, no bubble is drawn.
- ch2.ending `everybody-leaves`: `trickle` at 200; the court is dry and still. It tells the story (the last water gone): keep or drop, but the picture doesn't show it.
- ch2.ending `sorry`: `wobble` at 1000; nothing wobbles in the picture. It goes with the line “my sea is still wobbling”: a clue, leave.
- ch2.ending `bottle`: `cork` at 1900; the bottle stays corked and still under Tidefin's arm.
- The other way round, ch2.slide `again`: a hum (mm~) is lettered at 1500 and nothing plays, nor did it before #2194. If it is the hidden hum, its `mm` cue is missing. Not counted below.

## Chapters 3 and 4: what the pictures show happening, and what is heard

Times are ms after the panel opens, from the code (pitch changes a cue's length: playback rate). “By meaning only”: nothing moves in the picture, the sound says what the page says. Nothing was listened to or watched: lengths are the recordings' own.

## Chapter 3

### ch3.opening

| comic `page`             | what happens                                         | from–to (ms)                                                          | sound now (cue, at, length ms)          | verdict | what it should be                                                                             |
| ------------------------ | ---------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| ch3.opening `gardens`    | Tidefin's boat glides in to the jetty                | 0–3500 (in view from about 1500, the camera comes down from the moon) | `oars`, 900, 2332 (to 3232)             | fits    | as it is                                                                                      |
| ch3.opening `gardens`    | You leap from the bow and land on the jetty's planks | 3600–4080, lands 4080                                                 | none                                    | missing | `stepPlanks` (about 250) at 4080                                                              |
| ch3.opening `last-flame` | A copy blows the lantern out                         | 1000–1600                                                             | `puff`, 1000, 450                       | fits    | as it is (150 short, the flame's last glow fades silently)                                    |
| ch3.opening `boo`        | ★ Duskveil sweeps up out of the hedge                | 800–1400                                                              | none (`whoosh` at 550 removed in #2194) | missing | `whoosh` at 800, `cutAfter` 600, so it ends as the BOO lands. The written silence 0–550 stays |
| ch3.opening `boo`        | BOO!, the page shakes                                | 1400–2050                                                             | `boo`, 1400, 649                        | fits    | as it is                                                                                      |

nothing to hear: hum-so-far, previously, well, after-terrifying, after-aww

### ch3.row

| comic `page`            | what happens                               | from–to (ms)                     | sound now (cue, at, length ms)                | verdict                 | what it should be                                                                                 |
| ----------------------- | ------------------------------------------ | -------------------------------- | --------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| ch3.row `just-one-cat`  | The copies only grin; nothing moves        | no event                         | `copyGiggle`, 700, 1200                       | not like the real thing | drop it, or needs a recording of a small cat-like snicker: this one is a group of people laughing |
| ch3.row `wrong-door`    | ★ Ash knocks on a hedge, lettered TOK TOK  | 1800–2500 (the wave starts 1750) | none (`knockLeaves` at 1800 removed in #2194) | missing                 | `knockLeaves` (650) at 1800: two knocks with leaves over them, over well before 4000              |
| ch3.row `wrong-door`    | The rock was Shadopus: it springs up, dust | 4000–4700                        | `wetPop`, 4000, 501                           | fits                    | as it is. You jump back 4080–4500 at the same time: stays silent                                  |
| ch3.row `win-them-back` | Three copies appear, one after another     | 300–700, 600–1000, 900–1300      | `pops`, 300, 605 (pops at 300, 560, 800)      | too short               | `pop` (160) at 300, `repeat` 3 every 300: one a copy                                              |

nothing to hear: okay, swapped-faces

### ch3.gardener

| comic `page`               | what happens                     | from–to (ms)      | sound now (cue, at, length ms) | verdict | what it should be                                                                           |
| -------------------------- | -------------------------------- | ----------------- | ------------------------------ | ------- | ------------------------------------------------------------------------------------------- |
| ch3.gardener `under-a-cat` | Bramble asleep, a cat on top, zz | all page (zz 500) | `snore` +4 at 300, about 1500  | fits    | as it is for length. It is Terradon's big snore pitched up; a small soft one would be truer |

nothing to hear: one-in-the-maze, stay-in-my-light (the far crow is a place sound, not an event), i-do-hedges, its-favorite

### ch3.maze

| comic `page`                  | what happens                                              | from–to (ms)       | sound now (cue, at, length ms) | verdict | what it should be                                 |
| ----------------------------- | --------------------------------------------------------- | ------------------ | ------------------------------ | ------- | ------------------------------------------------- |
| ch3.maze `smudging`           | Painted ink hangs in drops; nothing falls                 | still picture      | `drip`, 700, 346               | fits    | by meaning only; one drop, fine                   |
| ch3.maze `echoes-on-the-roof` | The Echoes of Mystowl and Lumoth float down onto the roof | 300–1200, 600–1500 | none                           | missing | one sound for both: `flutter` (843) at 600, quiet |

nothing to hear: up-on-the-roofs

### ch3.wick

| comic `page`           | what happens                    | from–to (ms) | sound now (cue, at, length ms) | verdict | what it should be |
| ---------------------- | ------------------------------- | ------------ | ------------------------------ | ------- | ----------------- |
| ch3.wick `lamplighter` | Wick swallows; no gulp is drawn | about 3200   | `swallow`, 3200, 340           | fits    | by meaning only   |

nothing to hear: lit-window

### ch3.wick-lit

| comic `page`           | what happens                                        | from–to (ms) | sound now (cue, at, length ms)                                       | verdict   | what it should be                                                                                                                         |
| ---------------------- | --------------------------------------------------- | ------------ | -------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| ch3.wick-lit `catches` | Wick's lantern catches, the light fills the doorway | 900–1800     | `lanternCatch`, 800, 490 (to 1290); `flame` at 1500 removed in #2194 | too short | start at 900 with the picture and last 900: `fireCatch`, `cutAfter` 900, quiet, or needs a recording of a lamp wick catching, about 0.9 s |

nothing to hear: –

### ch3.teahouse

| comic `page`           | what happens                                   | from–to (ms)                  | sound now (cue, at, length ms)                  | verdict                 | what it should be                                                                                                                                                                                                                            |
| ---------------------- | ---------------------------------------------- | ----------------------------- | ----------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ch3.teahouse `hush`    | ★ Two Echoes sing LA LAAA at the door, hopping | 200–3730 (lettering from 300) | `sour`, 300, 1020; `sour` +3 at 2300, about 860 | not like the real thing | needs a recording of two small off-key voices, “la laaa”, about 3.4 s from 300. `sour` is the Hum's wrong note and here it is only a bad singer, so this page spends the plot note. The brief keeps `sour` as it is: the owner or you decide |
| ch3.teahouse `hush`    | Cups and tables jump                           | 300–1200                      | none (`cup` at 700 removed in #2194)            | missing                 | silent: the singing is the event to hear                                                                                                                                                                                                     |
| ch3.teahouse `quietly` | Cups and tables rattle again                   | 200–1100                      | none (`cup` at 200 removed in #2194)            | missing                 | needs a recording of china rattling on a table, about 0.9 s, quiet; nearest today `cup` (382) at 200                                                                                                                                         |

nothing to hear: no-luck, lost-ones, spoilers

### ch3.hint

nothing to hear: bring-a-light (all)

### ch3.workshop

| comic `page`            | what happens             | from–to (ms)                      | sound now (cue, at, length ms) | verdict  | what it should be                                                                          |
| ----------------------- | ------------------------ | --------------------------------- | ------------------------------ | -------- | ------------------------------------------------------------------------------------------ |
| ch3.workshop `a-tussle` | The shadow punches twice | blows about 640–920 and 1440–1720 | `whoosh`, 550, 940 (to 1490)   | too long | `whoosh`, `cutAfter` 300, at 640, `repeat` 2 every 800. The second blow has no sound today |

nothing to hear: left-behind

### ch3.back-on

| comic `page`                   | what happens                                | from–to (ms) | sound now (cue, at, length ms)                                | verdict       | what it should be                                                      |
| ------------------------------ | ------------------------------------------- | ------------ | ------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------- |
| ch3.back-on `a-little-crooked` | The shadow slides off the wall to your feet | 500–1400     | `clothStir`, 1300, 375–620 (`whoosh` at 500 removed in #2194) | late or early | start at 500, 900 long: `whoosh`, `cutAfter` 900, soft; drop the cloth |

nothing to hear: second panel

### ch3.roof

| comic `page`            | what happens                                            | from–to (ms) | sound now (cue, at, length ms) | verdict                 | what it should be                                   |
| ----------------------- | ------------------------------------------------------- | ------------ | ------------------------------ | ----------------------- | --------------------------------------------------- |
| ch3.roof `its-best-boo` | The leap and the BOO, the page shakes                   | 600–1350     | `boo`, 700, 649                | fits                    | as it is                                            |
| ch3.roof `lost-once`    | The lanterns are lit from the first frame; none catches | no event     | `lanternCatch`, 400, 490       | not like the real thing | drop it, or let a light catch at 400 in the picture |

nothing to hear: properly, after-aaah, after-aah, the-lost-one, after-found, after-scary

### ch3.gate

| comic `page`             | what happens                  | from–to (ms) | sound now (cue, at, length ms)              | verdict  | what it should be               |
| ------------------------ | ----------------------------- | ------------ | ------------------------------------------- | -------- | ------------------------------- |
| ch3.gate `it-is-scary`   | A huge Echo swells up behind  | 200–1100     | `whoosh` −7 at 200, about 1410 (to 1610)    | too long | same, `cutAfter` 900            |
| ch3.gate `it-grew-hands` | The floor goes dark           | 700–1400     | `puff` −5 at 700, about 600                 | fits     | as it is                        |
| ch3.gate `it-grew-hands` | Hands come up out of the dark | 1500–2300    | none (`wetPop` −5 at 1500 removed in #2194) | missing  | `wetPop` −5 (about 670) at 1500 |

nothing to hear: where-it-began, ill-hold-the-lantern

### ch3.gate-held

nothing to hear: the-whole-time (all)

### ch3.yard

| comic `page`       | what happens                           | from–to (ms)                  | sound now (cue, at, length ms) | verdict                 | what it should be                                                                                                                          |
| ------------------ | -------------------------------------- | ----------------------------- | ------------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| ch3.yard `welcome` | The yard of cats purrs, lettered PURRR | 1000–2500                     | `purrs`, 900, 2900 (to 3800)   | too long                | at 1000, `cutAfter` 1600: bubbles start at 2600                                                                                            |
| ch3.yard `boo`     | ★ Every copy goes “aww” at once        | 1900–about 2900 (bubble 2000) | `aww`, 1900, 1240              | not like the real thing | needs a recording of several small voices going “aww”, about 1 s: this one is a war shout slowed to half. The written silence 0–1900 stays |

nothing to hear: shine-the-light

### ch3.shadow

| comic `page`                 | what happens                                                   | from–to (ms)                                            | sound now (cue, at, length ms)                                 | verdict       | what it should be                                                                       |
| ---------------------------- | -------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------- |
| ch3.shadow `which-one`       | One small breath in the silence; nothing moves                 | about 1400                                              | `breath`, 1400, 550                                            | fits          | by meaning only                                                                         |
| ch3.shadow `eyes-everywhere` | ★ Three copies pop up out of the shadow                        | 200–500, 500–800, 800–1100                              | none (`pops` at 200 removed in #2194)                          | missing       | `pop` (160) at 200, `repeat` 3 every 300                                                |
| ch3.shadow `one-inkpurr`     | The copies slip home into one shadow, one by one               | gone 1050–1500, 1450–1900, 1850–2300 (sliding from 600) | `pops` −4 at 600, about 760 (to 1360)                          | late or early | `pop` −4 at 1300, `repeat` 3 every 400: today it is over before the first copy has gone |
| ch3.shadow `mi`              | ★ The garden's lanterns catch, group by group, before the note | 600–1100, 1400–1900                                     | none (`lanternCatch` at 600 and, +4, at 1400 removed in #2194) | missing       | `lanternCatch` (490) at 600 and 1400, over before the Keeper's note at 2800             |
| ch3.shadow `in-the-dark`     | A small TOK in the black                                       | 3000                                                    | `tinyBump`, 3000, 192                                          | fits          | as it is (the rest are plot notes)                                                      |

nothing to hear: a-spare-me, thats-you, hides-better, no-need-to-hide, note-back (plot note)

### ch3.boat

| comic `page`             | what happens                       | from–to (ms) | sound now (cue, at, length ms) | verdict | what it should be |
| ------------------------ | ---------------------------------- | ------------ | ------------------------------ | ------- | ----------------- |
| ch3.boat `the-other-oar` | The oar turns into Shadopus, steam | 700–1200     | `wetPop`, 700, 501             | fits    | as it is          |

nothing to hear: it-waited, a-gardener, keep-looking

### ch3.yawn

| comic `page`               | what happens                        | from–to (ms)             | sound now (cue, at, length ms)                       | verdict       | what it should be                                                                                                            |
| -------------------------- | ----------------------------------- | ------------------------ | ---------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| ch3.yawn `not-yet`         | The cup of tea tips over and spills | 400–660, then still      | `drip`, 1100, 346 (`cup` −3 at 400 removed in #2194) | late or early | at 400: `cup` now, better a recording of a cup tipping with a small spill, about 0.5 s. Drop the drip: nothing falls at 1100 |
| ch3.yawn `nobody-finished` | A yawn rolls down the lane          | 600–3200 (cloud to 4400) | `yawn`, 500, 2450 (to 2950)                          | fits          | as it is (could start at 600)                                                                                                |
| ch3.yawn `next`            | A huge shape asleep in the dark     | all page                 | `greatSnore`, 200, 2800                              | fits          | as it is                                                                                                                     |

nothing to hear: alone, in-its-cup

**Chapter 3:** fits 14, missing 9, not like the real thing 4, too long 3, late or early 3, too short 2.

## Chapter 4

### ch4.opening

| comic `page`             | what happens                                     | from–to (ms)                | sound now (cue, at, length ms) | verdict | what it should be                                                                                                                                     |
| ------------------------ | ------------------------------------------------ | --------------------------- | ------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| ch4.opening `deck`       | Astrabun falls and lands on you, BOING           | 1600–2250 (falls from 1150) | `boing`, 1600, 1300            | fits    | as it is; the fall stays silent                                                                                                                       |
| ch4.opening `thats-skye` | Skye asleep over the log                         | all page                    | `snore` +2 at 200, about 1680  | fits    | as it is for length (Terradon's recording). The pencil also writes here, small: the snore sounds, the pencil waits for the next page                  |
| ch4.opening `logbook`    | ★ Close-up: a pencil writes in the log by itself | 300–2080                    | none                           | missing | needs a recording of a pencil scratching on paper, about 1.8 s, at 300. The page is written as silent of its place; the pencil would be its one sound |
| ch4.opening `catch-me`   | Astrabun blinks off, FWIP                        | 4500–4700                   | `hop`, 4500, 207               | fits    | as it is                                                                                                                                              |

nothing to hear: hum-so-far, previously, arrival, not-asleep, it-yawned, go-up (a far snore, by meaning), last-word, know-the-way

### ch4.roof

| comic `page`         | what happens                                  | from–to (ms) | sound now (cue, at, length ms) | verdict                 | what it should be                        |
| -------------------- | --------------------------------------------- | ------------ | ------------------------------ | ----------------------- | ---------------------------------------- |
| ch4.roof `it-leaked` | Mystowl nods off                              | 4600 on      | `snore` +8 at 4800, about 1190 | fits                    | as it is for length                      |
| ch4.roof `its-dream` | A dream hangs and bobs; nothing happens to it | no event     | `wobble`, 300, 380             | not like the real thing | drop it: it is a bubble rolling in water |

nothing to hear: on-the-bridge

### ch4.field

| comic `page`           | what happens                              | from–to (ms)  | sound now (cue, at, length ms)           | verdict | what it should be                                                                                              |
| ---------------------- | ----------------------------------------- | ------------- | ---------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------- |
| ch4.field `zest-won`   | The popped dream's last sparks fade       | 500–2700      | none (`pop` at 200 removed in #2194)     | missing | `shimmer` (2160) at 500, very quiet. Small                                                                     |
| ch4.field `lost-count` | Painted sheep                             | still picture | `bleat`, 250, 1026                       | fits    | by meaning only                                                                                                |
| ch4.field `in-we-go`   | ★ The dream closes over the whole picture | 3600–4700     | none (`wobble` at 3600 removed in #2194) | missing | `longBubble`, `cutAfter` 1100, at 3600, or needs a recording of something big and soft closing over you, 1.1 s |

nothing to hear: –

### ch4.captain

| comic `page`                  | what happens                                       | from–to (ms) | sound now (cue, at, length ms) | verdict | what it should be |
| ----------------------------- | -------------------------------------------------- | ------------ | ------------------------------ | ------- | ----------------- |
| ch4.captain `on-you-in-three` | Mystowl foresees a star; none falls in the picture | no event     | `shimmer`, 1500, cut at 1200   | fits    | by meaning only   |

nothing to hear: small-again, keep-moving

### ch4.edge

| comic `page`              | what happens                       | from–to (ms)                     | sound now (cue, at, length ms)          | verdict | what it should be                                                                       |
| ------------------------- | ---------------------------------- | -------------------------------- | --------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| ch4.edge `dont-look-down` | Five dreams sink into a slow whirl | 0–4750 (the whirl slows to 9000) | none (`breeze` at 100 removed in #2194) | missing | needs a recording of air swirling slowly downward, about 4.7 s; nearest `breeze` (1900) |

nothing to hear: bring-them-back

### ch4.back-again

nothing to hear: all-five (all)

### ch4.dome

| comic `page`         | what happens                              | from–to (ms) | sound now (cue, at, length ms)       | verdict                 | what it should be                                             |
| -------------------- | ----------------------------------------- | ------------ | ------------------------------------ | ----------------------- | ------------------------------------------------------------- |
| ch4.dome `nice-view` | The telescope is painted and doesn't move | no event     | `lanternCreak` −4 at 300, about 1250 | not like the real thing | drop it: a lantern's handle for a telescope that stands still |
| ch4.dome `anyway`    | Astrabun blinks off, FWIP                 | 1700–1900    | `hop`, 1700, 207                     | fits                    | as it is                                                      |

nothing to hear: nebula-slept, in-the-eyepiece, prove-me-wrong

### ch4.bridge

| comic `page`                 | what happens                           | from–to (ms)                   | sound now (cue, at, length ms)          | verdict | what it should be                                                  |
| ---------------------------- | -------------------------------------- | ------------------------------ | --------------------------------------- | ------- | ------------------------------------------------------------------ |
| ch4.bridge `zzz`             | A pretend sleep                        | 300 on                         | `snore` +8 at 500, about 1190           | fits    | as it is                                                           |
| ch4.bridge `guard-my-mortar` | The mallet lands three times           | 2900, 3650, 4400               | `pound` at each, 339                    | fits    | as it is                                                           |
| ch4.bridge `they-smelled-it` | ★ The mallet lands and the mochi dents | 700                            | none (`pound` at 700 removed in #2194)  | missing | `pound` (339) at 700: the page before sounds all three             |
| ch4.bridge `they-smelled-it` | Nightmares rise out of the clouds      | 300–1600, 1100–2400, 1900–3200 | none (`breeze` at 200 removed in #2194) | missing | one low `whoosh` −7 (about 1410) at 1100; the pound has 700. Small |

nothing to hear: didnt-see, do-it-wrong, go-and-ask, home, sit-still, to-make-mochi

### ch4.nest

| comic `page`        | what happens                                    | from–to (ms) | sound now (cue, at, length ms)        | verdict | what it should be               |
| ------------------- | ----------------------------------------------- | ------------ | ------------------------------------- | ------- | ------------------------------- |
| ch4.nest `one-more` | Your last step lands, and the “mm” stops for it | 1400         | none (`hop` at 1400 removed in #2194) | missing | `stepStone` (about 330) at 1400 |
| ch4.nest `one-more` | Snoozaku asleep, ZZZZ                           | 2400 on      | `greatSnore`, 2300, 2800              | fits    | as it is                        |

nothing to hear: done, get-out, the-dreamer, just-keep-going

### ch4.morning

| comic `page`                | what happens                                     | from–to (ms)                               | sound now (cue, at, length ms)      | verdict   | what it should be                                                                        |
| --------------------------- | ------------------------------------------------ | ------------------------------------------ | ----------------------------------- | --------- | ---------------------------------------------------------------------------------------- |
| ch4.morning `first-light`   | ★ Snoozaku wakes with a great yawn               | 100–1800 (mouth open about 270–1630)       | `yawn`, 300, 2450 (to 2750)         | too long  | `yawn`, `cutAfter` 1500: today it yawns on for about a second with its mouth shut        |
| ch4.morning `got-out`       | Three little nightmares vanish                   | 2600–3300, 3020–3720, 3440–4140            | none (three `pop` removed in #2194) | missing   | `pop` (160), soft, at 3000, `repeat` 3 every 420                                         |
| ch4.morning `just-nice`     | ★ It chews the mochi, four chews                 | 2000–3800                                  | `chew`, 2000, 1160 (to 3160)        | too short | needs a recording of soft chewing, 1.8 s, four chews 450 apart                           |
| ch4.morning `cant-shake`    | ★ It is still chewing, then stops, its face sour | 0–about 700 (the mouth is ordered to 1800) | none (`chew` at 0 removed in #2194) | missing   | `chew` at 0, `cutAfter` 700, where the face changes. The written silence from 2200 stays |
| ch4.morning `smelled-mochi` | The airship bumps the balcony, BONK              | 300–800                                    | `bump`, 300, 503                    | fits      | as it is                                                                                 |
| ch4.morning `smelled-mochi` | Wombolder steps off and lands                    | 1080                                       | none                                | missing   | `stepStone` (about 330) at 1080. Small                                                   |
| ch4.morning `the-note`      | Dew's bell, DING                                 | 300–1180                                   | `handBell`, 300, 880                | fits      | as it is                                                                                 |

nothing to hear: try-this, it-hid (silent on purpose), in-shifts, note-back (plot note), finished-boo

### ch4.evening

| comic `page`                 | what happens                             | from–to (ms)                              | sound now (cue, at, length ms)                        | verdict   | what it should be                                                                                                                                               |
| ---------------------------- | ---------------------------------------- | ----------------------------------------- | ----------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ch4.evening `the-wrong-note` | A cup is set down; the prop doesn't move | about 2900                                | `cup`, 2900, 382                                      | fits      | by meaning only                                                                                                                                                 |
| ch4.evening `missed-a-beat`  | The Plaza's fountain runs, misses a beat | dips 2000–2600, low to 3100, back by 3900 | `fountain` 0, cut at 2300; again 3050, 2700 (to 5750) | too short | the missed beat fits; the second run stops about 450 ms before the page ends (6200) while the water still runs: let it run on. Small, the bed's water covers it |

nothing to hear: not-the-mountain, not-the-sea, hides-better, in-my-mouth, not-a-keeper, hear-nothing, nothing-at-all, we-find-it, every-song, are-you-in, nobodys-slept, midnight-sun, in-the-dark (plot notes), next

**Chapter 4:** fits 13, missing 10, not like the real thing 2, too short 2, too long 1.

## Chapters 5, 6, 7 and the finale: what happens, and what is heard

Times are ms from the panel opening, read from the pages' own data (slides, legs, shakes, lettering, backdrop layers); lengths are the recordings', after any cut. "About" is an estimate. `page/1` is a page's second panel. ★ = a player would most plainly notice.

"nothing to hear" also lists pages whose only sound is plot (a Keeper's note, mm, the Hum, the Eighth Note), which stays. A line "Sounds with nothing seen happening" lists cues that have no event behind them; they are not in the counts.

Checked in the code and data; only chapter 6's square was also looked at in a film. Nothing was listened to: what a recording is comes from docs/story-audio/sounds.md.

## Chapter 5

### ch5.opening

| comic `page`                | what happens                                                 | from–to (ms)                    | sound now (cue, at, length ms)             | verdict   | what it should be                                                                  |
| --------------------------- | ------------------------------------------------------------ | ------------------------------- | ------------------------------------------ | --------- | ---------------------------------------------------------------------------------- |
| ★ ch5.opening `sunglasses`  | Three pairs of sunglasses go on, lettered “clik” three times | 2400–2660, 2600–2860, 2800–3060 | none (removed in #2194: glassTink at each) | missing   | glassTink@2400, 2600, 2800; better, needs a recording of sunglasses’ arms clicking |
| ch5.opening `at-your-speed` | Tidefin and Wombolder walk home side by side, slowly         | 0–5400                          | stepsAway@300, 1640                        | too short | slow, sparse steps to about 5400 (stepStone), fading as they go                    |
| ch5.opening `a-lamp`        | Lumoth flies in to the lamp                                  | 0–1400                          | none (flutter@0 removed in #2194)          | missing   | flutter@500 (844), so that it ends at the touch                                    |
| ch5.opening `a-lamp`        | Lumoth bumps the lamp’s glass                                | 1400                            | glassTink@1400, 291                        | fits      | —                                                                                  |

Sounds with nothing seen happening: `midnight` shimmer@600, 2160 (steady light); `previously` fountain@800, 2700 (a memory, its water is still); `madame-sunny` creak@300, 1580 (she doesn’t move; the recording is a tree. Drop it).

nothing to hear: hum-so-far, welcome, ask-the-light, nobody-knows-why, your-reply, shiny-too, a-tussle-first

### ch5.dojo

| comic `page`                     | what happens                   | from–to (ms) | sound now (cue, at, length ms) | verdict   | what it should be                                                                                                      |
| -------------------------------- | ------------------------------ | ------------ | ------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------- |
| ★ ch5.dojo `someone-in-the-pond` | Two Echoes wade toward Sunbara | 1200–4200    | wetSteps@1300, 1093            | too short | paddle (about 500) repeated at a slow walk, 1200–4200; wetSteps is wet feet on planks, paddle is feet in shallow water |

Sounds with nothing seen happening: `so-pretty` shimmer@300, 2160 (steady light).

nothing to hear: fly-with-me, night-light, not-worried

### ch5.pond

| comic `page`            | what happens                                                               | from–to (ms) | sound now (cue, at, length ms) | verdict       | what it should be                                                        |
| ----------------------- | -------------------------------------------------------------------------- | ------------ | ------------------------------ | ------------- | ------------------------------------------------------------------------ |
| ch5.pond `the-plan`     | Sunbara gets up out of the water                                           | 200–1100     | trickle@200, 2000              | too long      | trickle cut to about 1000 (a little dripping after is right: it “drips”) |
| ch5.pond `ooh-a-mirror` | Lumoth turns (500) and walks to the mirror; nothing is seen touching glass | 700–1700     | glassTink@500, 291             | late or early | glassTink@1700, as it gets there                                         |

Sounds with nothing seen happening: `wall-of-light` shimmer@300, 2160 (steady light).

nothing to hear: friend, lonely, your-question

### ch5.mirrors

| comic `page`          | what happens                                   | from–to (ms) | sound now (cue, at, length ms) | verdict | what it should be |
| --------------------- | ---------------------------------------------- | ------------ | ------------------------------ | ------- | ----------------- |
| ch5.mirrors `rainbow` | A beam, then the rainbow comes up on the hedge | 1700–2600    | glassChime@1900, 924           | fits    | —                 |

Sounds with nothing seen happening: `hush` shimmer@0, 2160 (the light swells between the pages).

nothing to hear: being-kind, street-is-full

### ch5.photo

| comic `page`          | what happens                                                        | from–to (ms)   | sound now (cue, at, length ms)                                        | verdict | what it should be                                                      |
| --------------------- | ------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| ★ ch5.photo `ta-daa`  | Halcyra drops onto the stand; the picture shakes, lettered “TA-DAA” | 300–620        | none for the landing (flap@100 removed in #2194); crowdGasp@700, 1840 | missing | touchDown@620 (500–550) for the landing; the gasp right after it stays |
| ch5.photo `ta-daa`    | The crowd gasps at it                                               | about 700–2100 | crowdGasp@700, 1840                                                   | fits    | — (under the landing for its first moment; move to 900 if they blur)   |
| ch5.photo `one-photo` | The camera’s bulb glows up                                          | 600–3000       | none (glassTink removed in #2194)                                     | missing | needs a recording of an old flash charging, about 2.4 s, soft          |
| ch5.photo `the-flash` | Lumoth leaps at the bulb                                            | 600–about 1300 | flutter@500, 844                                                      | fits    | —                                                                      |

nothing to hear: autograph, last-one-standing

### ch5.picture

| comic `page`                      | what happens                               | from–to (ms)             | sound now (cue, at, length ms)      | verdict       | what it should be                                                                          |
| --------------------------------- | ------------------------------------------ | ------------------------ | ----------------------------------- | ------------- | ------------------------------------------------------------------------------------------ |
| ch5.picture `all-white`           | Gilt shakes the instant photo              | 500–2400                 | none (flutter@300 removed in #2194) | missing       | needs a recording of a photo print being shaken (paper is the nearest we have)             |
| ch5.picture `doing-you`           | Three long beams sweep over the roofs      | 500, 900, 1300 (to 1900) | glassRise@500, 1450                 | fits          | —                                                                                          |
| ch5.picture `an-echo-of-me`       | The same three beams again                 | 500–1900                 | none                                | missing       | glassRise@500, softer than the page before; or leave it, the page before has just said it  |
| ch5.picture `they-pick-things-up` | A lance’s light gathers at the Echo’s beak | 900–3300                 | glassRise@500, 1450                 | late or early | glassRise@900 (it still ends about 950 early: a longer gathering would be a new recording) |

nothing to hear: thats-once

### ch5.court

| comic `page`     | what happens               | from–to (ms)        | sound now (cue, at, length ms) | verdict   | what it should be                                       |
| ---------------- | -------------------------- | ------------------- | ------------------------------ | --------- | ------------------------------------------------------- |
| ch5.court `yuzu` | The yuzu smokes, two puffs | 200–1700, 1300–2900 | sizzle@150, 1376               | too short | sizzle to about 2900: the same one again, softer, @1500 |

nothing to hear: twice-now, main-character, me-a-bit, duel-me

### ch5.shade

| comic `page`               | what happens                                                                         | from–to (ms)          | sound now (cue, at, length ms)               | verdict                 | what it should be                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------ | --------------------- | -------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------- |
| ch5.shade `bench`          | Halcyra drops onto the bench                                                         | 700–1000              | none (mm@300–1000 just before is plot)       | missing                 | pawOnWood@1000 (180–230), after the mm                                              |
| ch5.shade `polished-daily` | The cloth goes up and down the beak (said in the code; no motion in the page’s data) | about the whole panel | squeak@1300, 383                             | not like the real thing | needs a recording of a soft cloth rubbing something smooth; squeak is a squeaky toy |
| ch5.shade `a-gray-one`     | Lumoth drops out of the vines and lands                                              | 250–630               | none (flutter@250, hop@560 removed in #2194) | missing                 | touchDown@630                                                                       |
| ch5.shade `come-on`        | Halcyra jumps down off the bench                                                     | 1500–1920             | none (hop, touchDown@1920 removed in #2194)  | missing                 | touchDown@1920                                                                      |

nothing to hear: a-smudge, you-saw-it

### ch5.doorstep

Sounds with nothing seen happening: `a-show` chime@2900, 685 (no glint in the data).

nothing to hear: my-lens, how-many

### ch5.window

| comic `page`        | what happens           | from–to (ms) | sound now (cue, at, length ms)    | verdict | what it should be           |
| ------------------- | ---------------------- | ------------ | --------------------------------- | ------- | --------------------------- |
| ch5.window `a-deal` | The lens changes hands | 1500         | none (glassTink removed in #2194) | missing | glassTink@1500, soft; minor |

Sounds with nothing seen happening: `the-kingfisher` crystalChime@700, 2010 (nothing moves).

nothing to hear: obviously

### ch5.atrium

| comic `page`                | what happens                                                 | from–to (ms)            | sound now (cue, at, length ms)                          | verdict | what it should be                                 |
| --------------------------- | ------------------------------------------------------------ | ----------------------- | ------------------------------------------------------- | ------- | ------------------------------------------------- |
| ch5.atrium `it-sounded-sad` | Four of them walk up the steps behind Sir Gleam’s back       | 900–5880                | none (stepStone ×9 removed in #2194)                    | missing | a few soft stepStone; minor, they are sneaking by |
| ch5.atrium `very-warm`      | The light dips and comes back                                | 5300–7200               | breathOut@5400, 2300                                    | fits    | —                                                 |
| ★ ch5.atrium `no-photos`    | Prismell bursts out of a shape of light, lettered “SHIIIING” | 300–1200, glare to 2500 | none (glassRise@100, crystalChime@500 removed in #2194) | missing | glassRise@300 (1450), alone                       |

Sounds with nothing seen happening: `no-shadows` shimmer@0, really 2160 (its cutAfter 4200 can’t lengthen it) (steady light, 6200); `see-what` shellScrape@3400, 772 (Prismell doesn’t turn here, and it breaks into the written hush 2500–3900. Drop it).

nothing to hear: sir-gleam, turn-it-down, focus

### ch5.gray

| comic `page`          | what happens         | from–to (ms) | sound now (cue, at, length ms) | verdict   | what it should be                           |
| --------------------- | -------------------- | ------------ | ------------------------------ | --------- | ------------------------------------------- |
| ch5.gray `dont-look`  | The glare goes down  | 900–3000     | breathOut@700, 2300            | fits      | — (200 early)                               |
| ch5.gray `no-refunds` | Its colors come back | 2600–5000    | glassChime@2600, 924           | too short | crystalChime@2600 (2010): nearer the length |

nothing to hear: if-anyone-saw, turned-it-up, favorite-rock, still-here, something-sang, up-to-no-good, you-hid-too, find-it

### ch5.dusk

| comic `page`             | what happens                                                                 | from–to (ms)                | sound now (cue, at, length ms)                    | verdict                 | what it should be                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| ★ ch5.dusk `bedtime`     | Three pairs of sunglasses fall into the basket                               | they land 1000, 1600, 2200  | none (glassTink@900, 1500, 2100 removed in #2194) | missing                 | glassTink@1000, 1600, 2200; better, needs a recording of glasses dropped on glasses               |
| ch5.dusk `bedtime`       | Madame Sunny, stuck, turns her head                                          | 4000–about 5000             | creak@4000, 1580                                  | not like the real thing | needs a recording of a green stem bending, about 1 s; creak is a tree                             |
| ★ ch5.dusk `same-polish` | A cloth slides over Prismell’s shell                                         | 300–2900                    | polish@200, 2103                                  | not like the real thing | needs a recording of a cloth on crystal, 2.6 s, soft; polish is a squeaky toy and stops 600 early |
| ch5.dusk `the-photo`     | One photo is taken                                                           | 0–about 250                 | shutters@0, cut 250                               | fits                    | —                                                                                                 |
| ch5.dusk `note`          | The street’s lamps catch in three groups (the Keeper’s note ends about 3120) | 4400, 5100, 5800 (600 each) | none (lanternCatch ×3 removed in #2194)           | missing                 | lanternCatch@4400, 5100, 5800, soft                                                               |

nothing to hear: we-saw, ive-got-you, thank-you, one-photo-please, note-back, in-the-dark

### ch5.night

| comic `page`           | what happens                            | from–to (ms)       | sound now (cue, at, length ms)                        | verdict   | what it should be                                            |
| ---------------------- | --------------------------------------- | ------------------ | ----------------------------------------------------- | --------- | ------------------------------------------------------------ |
| ch5.night `home`       | The fountain’s jets run                 | whole panel (5200) | fountain@0, 2700, then only the place’s lapping water | too short | fountain for the panel’s length (loop or a longer recording) |
| ch5.night `your-face`  | Your Echo pops out of sight             | 3000–3500          | blip@3000, 156                                        | fits      | —                                                            |
| ch5.night `your-face`  | The jets drop with it and come back low | 3000–4900          | no cue; the place’s water is hushed 2700–4400         | fits      | — (the water going quiet is its sound)                       |
| ch5.night `looked-sad` | The jets run, low                       | whole panel        | fountain@0, 2700                                      | fits      | — (place’s water carries on)                                 |
| ch5.night `next`       | A far flame                             | from 200           | flame@200, 2300                                       | fits      | —                                                            |

nothing to hear: didnt-see, up-there, go-to-bed, see-you, call-me, all-by-itself, listening

**Chapter 5: fits 12, missing 14, too long 1, too short 5, late or early 2, not like the real thing 3. ★ 6.**

## Chapter 6

### ch6.opening

| comic `page`               | what happens                                                                   | from–to (ms)    | sound now (cue, at, length ms)         | verdict | what it should be                             |
| -------------------------- | ------------------------------------------------------------------------------ | --------------- | -------------------------------------- | ------- | --------------------------------------------- |
| ★ ch6.opening `road-in`    | Lumiwick laughs far up in the sky, lettered “hah-hah-hah”; the caption says so | 3000–about 5000 | none (cackleFar@3000 removed in #2194) | missing | cackleFar@3000 (2414)                         |
| ch6.opening `soup-kitchen` | Cindrake heats the teapot, it starts to sing                                   | from about 400  | kettleSings@600, 2200                  | fits    | —                                             |
| ch6.opening `soup-kitchen` | Puff puffs damp steam, lettered “pff”                                          | 3250–4550       | none (not cued before #2194 either)    | missing | puff@3250 (450); after the kettle has stopped |
| ch6.opening `you-cant`     | A cackle                                                                       | 300–about 1900  | cackle@200, 1744                       | fits    | —                                             |

Sounds with nothing seen happening: `woodpile` logs@900, 1493 (the logs lie still; only Pyranda hides behind them).

nothing to hear: hum-so-far, previously, one-question, keeper-person, our-keeper, no-fire, waxed-shut, it-loves-that

### ch6.canyon

| comic `page`            | what happens                          | from–to (ms)           | sound now (cue, at, length ms)                    | verdict                 | what it should be                                                                                                                          |
| ----------------------- | ------------------------------------- | ---------------------- | ------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| ch6.canyon `brave`      | Pyranda squeaks                       | about 1050             | pyrandaSqueak@1050, 275                           | not like the real thing | needs a recording of a small furry squeak like a red panda’s (this one is a mouse); also `still-warm`, `did-nine`, `not-it`, `forty-eight` |
| ch6.canyon `ember-rain` | The first hot ember lands on the sand | falls 300, lands 1400  | sizzle@1500, 1376                                 | fits                    | — (100 late)                                                                                                                               |
| ch6.canyon `ember-rain` | The second lands                      | falls 1900, lands 3000 | none (sizzle@3700 removed in #2194, was 700 late) | missing                 | sizzle@3000, softer                                                                                                                        |

nothing to hear: very-brave, twelve, two-echoes

### ch6.wall

| comic `page`            | what happens                                  | from–to (ms)              | sound now (cue, at, length ms)       | verdict                 | what it should be   |
| ----------------------- | --------------------------------------------- | ------------------------- | ------------------------------------ | ----------------------- | ------------------- |
| ch6.wall `nice-dodging` | Lumiwick cackles                              | about 600–2300            | cackle@600, 1744                     | fits                    | —                   |
| ch6.wall `say-that`     | An ember comes down and dies on the sand      | lands 2600, out 2700–3900 | sizzle@2400, 1376                    | fits                    | — (2600 is exact)   |
| ch6.wall `still-warm`   | An ember drifts to Pyranda’s tail; it squeaks | 1500–2700                 | pyrandaSqueak@2600, 275              | not like the real thing | as `brave`          |
| ch6.wall `company`      | Lumoth flies up (the mm before is plot)       | 1500–4100                 | none (flutter@1600 removed in #2194) | missing                 | flutter@1600; minor |
| ch6.wall `so-i-came`    | A small yawn                                  | about 700–2300            | smallYawn@700, 1633                  | fits                    | —                   |

nothing to hear: past-us, one-spot, it-knows, five-embers, walk-with-me

### ch6.wishes

Sounds with nothing seen happening: `every-year` paper@200, 1250 (the lanterns hang still); `granny-maple` chair@100, 986 (the chair doesn’t rock in the data).

nothing to hear: gently-now

### ch6.wishesSafe

Sounds with nothing seen happening: `all-safe` paper@200, 1250 (the lanterns are still).

nothing to hear: whose-it-is

### ch6.square

| comic `page`                | what happens                                 | from–to (ms)               | sound now (cue, at, length ms)                                           | verdict       | what it should be                                                                       |
| --------------------------- | -------------------------------------------- | -------------------------- | ------------------------------------------------------------------------ | ------------- | --------------------------------------------------------------------------------------- |
| ★ ch6.square `first-hearth` | The first hearth catches, lettered “fwoosh”  | 300–1200, lettered to 1700 | none (fireCatch@300 removed in #2194); the page’s place is the cold wind | missing       | fireCatch@300, cut about 2200 so the cheer@2600 follows it                              |
| ch6.square `first-hearth`   | Everyone is glad                             | from 2600                  | cheer@2600, 1800                                                         | fits          | — (the recording is a giggling group)                                                   |
| ★ ch6.square `first-bowl`   | Zip runs in                                  | 1700–2600                  | stepStone@2400 ×6 every 120 (to about 3330)                              | late or early | the same small quick steps @1700 to 2600: today they start as it stops                  |
| ch6.square `wax-melts`      | The wax over the road sags, runs and lets go | 500–2900                   | trickle@500, 2000                                                        | too short     | needs a recording of something thick running and dripping, 2.4 s; trickle is thin water |

nothing to hear: with-me

### ch6.grove

| comic `page`              | what happens                                             | from–to (ms) | sound now (cue, at, length ms)    | verdict | what it should be                       |
| ------------------------- | -------------------------------------------------------- | ------------ | --------------------------------- | ------- | --------------------------------------- |
| ★ ch6.grove `a-dragon`    | Puff tries fire and damp steam comes out, lettered “pff” | 1950–3450    | none (puff@1900 removed in #2194) | missing | puff@1950 (450): the joke of the page   |
| ch6.grove `playing-catch` | The Echoes toss the chestnut and giggle                  | 400–1800     | copyGiggle@400, 1200              | fits    | — (the giggle alone; no catch under it) |

Sounds with nothing seen happening: `forty-six` nut@1500, 1584 (a chestnut rolls off unseen; a written hush starts 2100).

nothing to hear: one-a-day

### ch6.fortySeven

| comic `page`                    | what happens                                  | from–to (ms) | sound now (cue, at, length ms) | verdict                 | what it should be                                                                                                         |
| ------------------------------- | --------------------------------------------- | ------------ | ------------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| ★ ch6.fortySeven `the-last-one` | The forty-seventh chestnut is put on the pile | 500–1200     | nut@1100, 1584                 | not like the real thing | needs a recording of one nut set down on nuts, about 200 ms, @1200; nut rolls away for 1.5 s, the opposite of the picture |

nothing to hear: you-just-did

### ch6.oldRing

| comic `page`         | what happens    | from–to (ms) | sound now (cue, at, length ms) | verdict                 | what it should be |
| -------------------- | --------------- | ------------ | ------------------------------ | ----------------------- | ----------------- |
| ch6.oldRing `not-it` | Pyranda squeaks | about 1900   | pyrandaSqueak@1900, 275        | not like the real thing | as `brave`        |

nothing to hear: festival-fire, held-the-string, this-year, one-warm-spot, only-fits-one

### ch6.ring

| comic `page`        | what happens                                 | from–to (ms) | sound now (cue, at, length ms) | verdict                 | what it should be |
| ------------------- | -------------------------------------------- | ------------ | ------------------------------ | ----------------------- | ----------------- |
| ch6.ring `did-nine` | Pyranda bolts out of the ring, with a squeak | 150–850      | pyrandaSqueak@150, 275         | not like the real thing | as `brave`        |

nothing to hear: nine, nine-more, on-the-stair, got-the-dive, you-take-this

### ch6.steps

| comic `page`              | what happens                                                        | from–to (ms) | sound now (cue, at, length ms)        | verdict | what it should be             |
| ------------------------- | ------------------------------------------------------------------- | ------------ | ------------------------------------- | ------- | ----------------------------- |
| ch6.steps `proper-tussle` | A soap bubble pops                                                  | 300          | blip@300, 156                         | fits    | —                             |
| ch6.steps `that-laugh`    | The laugh far off again, lettered “hah-hah-hah”; they talk about it | 100–2000     | none (cackleFar@100 removed in #2194) | missing | cackleFar@100, cut about 1900 |

nothing to hear: so-we-ask, ask-first

### ch6.terrace

| comic `page`                   | what happens                                                            | from–to (ms)                | sound now (cue, at, length ms)     | verdict  | what it should be                         |
| ------------------------------ | ----------------------------------------------------------------------- | --------------------------- | ---------------------------------- | -------- | ----------------------------------------- |
| ★ ch6.terrace `all-the-way-up` | Lumiwick swoops over the terrace, lettered “WHOOSH”, the picture shakes | 100–1200, lettered 500–1600 | none (hotAir@100 removed in #2194) | missing  | whoosh@300 (941); the cackle@1500 follows |
| ch6.terrace `all-the-way-up`   | It cackles                                                              | 1500–3200                   | cackle@1500, 1744                  | fits     | —                                         |
| ch6.terrace `hide-in-the-sky`  | It cackles, going                                                       | 3300                        | cackle@3300, 1744                  | fits     | —                                         |
| ch6.terrace `your-flame`       | Its flame gutters                                                       | from 100                    | flameFlutters@100, 2200            | fits     | — (the written hush starts 1900)          |
| ch6.terrace `somewhere-warm`   | It flies up, out of reach                                               | 1700–2700                   | hotAir@1700, 2200                  | too long | hotAir@1700 cut about 1100                |

nothing to hear: where-it-hides, make-you, three-braziers, i-can-do-nine

### ch6.landing

| comic `page`               | what happens                                                                                     | from–to (ms) | sound now (cue, at, length ms)                                     | verdict | what it should be                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------ | ------- | -------------------------------------------------------------- |
| ch6.landing `t-twelve`     | Three tall fires                                                                                 | whole panel  | fires@0, 3200                                                      | fits    | —                                                              |
| ch6.landing `its-shaking`  | Its flame shakes                                                                                 | from 0       | flameFlutters@0, 2200                                              | fits    | —                                                              |
| ch6.landing `comes-down`   | The terrace’s fires burn while it comes down (its silence is written “only the fires are heard”) | 0–4200       | none (fires@0 and @2400 removed in #2194): the page is dead silent | missing | fires@0 to about 4200, low; or change the written reason       |
| ch6.landing `comes-down`   | It sits down in the tail, lettered “fwmp”                                                        | 4000–4200    | softLanding@4200, 964                                              | fits    | —                                                              |
| ch6.landing `didnt-go-out` | The fires still burn                                                                             | whole panel  | fires@0, 3200                                                      | fits    | —                                                              |
| ch6.landing `up-again`     | Puff pushes the coil of string in                                                                | 0–2200       | none                                                               | missing | needs a recording of rope dragged on stone, 2.2 s, soft; minor |
| ch6.landing `the-string`   | The string is tied on                                                                            | about 300    | knot@300, 591                                                      | fits    | —                                                              |

nothing to hear: open-your-eyes, nobody-move, no, warm-here-now, a-job-too, not-telling, more-string, only-for-you, where-you-started

### ch6.festival

| comic `page`               | what happens                    | from–to (ms) | sound now (cue, at, length ms) | verdict                 | what it should be     |
| -------------------------- | ------------------------------- | ------------ | ------------------------------ | ----------------------- | --------------------- |
| ch6.festival `it-is-now`   | The village cheers              | from 1500    | softCheer@1500, 2600           | fits                    | —                     |
| ch6.festival `forty-eight` | Pyranda squeaks                 | 4600         | pyrandaSqueak@4600, 275        | not like the real thing | as `brave`            |
| ch6.festival `oldest-wish` | The old paper lantern lifts off | 200–4800     | paper@200, 1250                | fits                    | — (the lift-off only) |

nothing to hear: all-nine, youre-late, done-with-it

### ch6.promise

| comic `page`            | what happens                                                       | from–to (ms)                     | sound now (cue, at, length ms)                                          | verdict | what it should be                                           |
| ----------------------- | ------------------------------------------------------------------ | -------------------------------- | ----------------------------------------------------------------------- | ------- | ----------------------------------------------------------- |
| ch6.promise `ride-home` | Lumiwick and eight lanterns rise                                   | 600–5600                         | none until keeperNote@5400 (paper@600, softCheer@2600 removed in #2194) | missing | paper@900, soft, for the first one; then quiet for the note |
| ch6.promise `argument`  | Two forks of lightning, lettered “KRRAKA-BOOM”, the picture shakes | 3600–4000, 4100–4500; shake 3800 | thunder@3700, 2480                                                      | fits    | —                                                           |
| ch6.promise `next`      | The storm far off                                                  | from 200                         | grumble@200, 3160                                                       | fits    | —                                                           |

nothing to hear: note-back, in-the-dark, dont-let-them, what-is-it, go-be-brave

**Chapter 6: fits 21, missing 11, too long 1, too short 1, late or early 1, not like the real thing 6. ★ 6.**

## Chapter 7

### ch7.opening

| comic `page`               | what happens                                     | from–to (ms) | sound now (cue, at, length ms)                                              | verdict  | what it should be                                    |
| -------------------------- | ------------------------------------------------ | ------------ | --------------------------------------------------------------------------- | -------- | ---------------------------------------------------- |
| ch7.opening `town`         | Half the town’s lights go over to the other side | 2000–2600    | none (powerDown@2000 removed in #2194); thunder@3000 with nothing seen then | missing  | powerDown@2000, cut about 700; drop the thunder here |
| ch7.opening `change-sides` | The sky shouts; the picture shakes               | 1600         | none (thunder@1500 removed in #2194)                                        | missing  | leave silent: one sound here, the lights 400 later   |
| ch7.opening `change-sides` | The lights go over again                         | 2000–2600    | powerDown@2000, 2002                                                        | too long | cut about 700                                        |
| ch7.opening `rinse-hello`  | A spark of static                                | 500          | static@500, 85                                                              | fits     | —                                                    |
| ch7.opening `thwack`       | Voltkit hits Coilemur’s tail, lettered “THWACK”  | 950          | clang@950, 2094                                                             | fits     | — (a long ring for one hit; could be cut about 1200) |

Sounds with nothing seen happening: `town` thunder@3000, 2480 (no flash, no shake (see its row)); `sky-fight` grumble@800, 3160 (a memory; its forks come at 3600 and 4100).

nothing to hear: hum-so-far, only-you, on-everything, laundry, off-key, way-up, let-go, let-go/1, stuck, who-leads, reply, clingy

### ch7.roof

| comic `page`             | what happens                                               | from–to (ms)                   | sound now (cue, at, length ms)         | verdict       | what it should be                         |
| ------------------------ | ---------------------------------------------------------- | ------------------------------ | -------------------------------------- | ------------- | ----------------------------------------- |
| ★ ch7.roof `good-tussle` | Voltkit, on its side, is dragged over the roof by the tail | 1000–2700                      | none (tailSlide@1000 removed in #2194) | missing       | tailSlide@1000 (1755): exactly its length |
| ch7.roof `surge-coming`  | A surge runs across the street and wakes three Echoes      | 1700–2400, they wake 2300–3400 | surge@1500, 1600                       | late or early | surge@1700                                |

nothing to hear: attached

### ch7.listen

| comic `page`                    | what happens                                                    | from–to (ms) | sound now (cue, at, length ms)                                    | verdict  | what it should be                                                                      |
| ------------------------------- | --------------------------------------------------------------- | ------------ | ----------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------- |
| ★ ch7.listen `out`              | The whole town goes dark, lettered “BZZRT”, the picture shakes  | 500–1000     | none (powerDown@450 removed in #2194)                             | missing  | powerDown@500, cut about 1300 (the lettering goes at 1800)                             |
| ch7.listen `tug`                | The sky grumbles                                                | 1900         | grumble@1900, 3160                                                | fits     | —                                                                                      |
| ch7.listen `on-the-transformer` | A transformer hums                                              | whole panel  | current@100, 2903                                                 | fits     | —                                                                                      |
| ch7.listen `last-of-seven`      | Two claps of thunder, “never at the same time” (said, not seen) | 1200, 1900   | thunder@1200, 2480 and grumble@1900, 3160: they overlap 1900–3680 | too long | thunder@1200 cut about 650, so the second clap comes after the first, as the line says |

nothing to hear: holding-on, no-idea, on-the-transformer/1, tufts, two-short, missing-word, missing-word/1, to-the-tram, one-is-mine, one-is-mine/1

### ch7.tram

| comic `page`                | what happens                                                          | from–to (ms)          | sound now (cue, at, length ms)                                      | verdict | what it should be                                                                             |
| --------------------------- | --------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| ch7.tram `back-on-the-wire` | The pole snaps onto the wire, the lamps come up                       | 1200–1360             | onTheWire@1150, 1370                                                | fits    | —                                                                                             |
| ★ ch7.tram `arrives`        | The tram rolls in and stops, lettered “ding-ding”, the picture shakes | 1100–2200, shake 1900 | none (tramBell@1200 removed in #2194); the mm@300 before it is plot | missing | tramBell@1200 (1306); better, needs a recording of a tram rolling up and braking, about 1.1 s |

nothing to hear: never-late, why-they-came, asleep, find-it, rail, secret, being-weird

### ch7.marks

| comic `page`                | what happens                               | from–to (ms)               | sound now (cue, at, length ms) | verdict | what it should be |
| --------------------------- | ------------------------------------------ | -------------------------- | ------------------------------ | ------- | ----------------- |
| ch7.marks `end-of-the-line` | The tram’s bell at the stop                | about 200                  | tramBell@200, 1306             | fits    | —                 |
| ch7.marks `the-marks`       | Two magnet buckets slide together and snap | 800–1500, snap 1500        | clang@1500, 2094               | fits    | —                 |
| ch7.marks `sproing`         | The leap, lettered “sproing”               | 700–1500, lettered to 2100 | sproing@700, 1461              | fits    | —                 |

nothing to hear: captain

### ch7.band

| comic `page`           | what happens                            | from–to (ms) | sound now (cue, at, length ms)           | verdict | what it should be |
| ---------------------- | --------------------------------------- | ------------ | ---------------------------------------- | ------- | ----------------- |
| ch7.band `off-beat`    | Amp strums; every chord comes out twice | 500 and 1500 | strum@500 and @1500, 1225                | fits    | —                 |
| ch7.band `sound-check` | Amp strums                              | 1100         | none (strum@1100, 2100 removed in #2194) | missing | strum@1100 (1225) |

nothing to hear: off-beat/1, eighth-chair, front-row, big-screen

### ch7.bandAfter

| comic `page`              | what happens         | from–to (ms) | sound now (cue, at, length ms) | verdict | what it should be |
| ------------------------- | -------------------- | ------------ | ------------------------------ | ------- | ----------------- |
| ch7.bandAfter `one-chord` | The band’s one chord | about 300    | bandChord@300, 1225            | fits    | —                 |

### ch7.yard

| comic `page`           | what happens                                                                   | from–to (ms) | sound now (cue, at, length ms)                                   | verdict | what it should be     |
| ---------------------- | ------------------------------------------------------------------------------ | ------------ | ---------------------------------------------------------------- | ------- | --------------------- |
| ch7.yard `two-minutes` | Voltkit runs into Coilemur’s tail again, lettered “THWACK”, the picture shakes | 1200         | clang@1200, 2094                                                 | fits    | —                     |
| ★ ch7.yard `catch`     | Fizz throws the ball of lightning to Crackle, who catches it                   | 900–1900     | sparkThrow@900, 358; no catch (sparkCatch@1850 removed in #2194) | missing | sparkCatch@1900 (250) |

nothing to hear: shush, superpup, last-switch, right-here

### ch7.beat

| comic `page`           | what happens                                             | from–to (ms)         | sound now (cue, at, length ms)                           | verdict | what it should be                                     |
| ---------------------- | -------------------------------------------------------- | -------------------- | -------------------------------------------------------- | ------- | ----------------------------------------------------- |
| ch7.beat `a-beat`      | The lever is pulled                                      | about 200            | lever@200, 722                                           | fits    | —                                                     |
| ★ ch7.beat `the-climb` | Four flights of lamps come on, one after another         | 400, 800, 1200, 1600 | breaker@400, 230 only (the other three removed in #2194) | missing | breaker@800, 1200, 1600 too: four lights, four clacks |
| ch7.beat `the-climb`   | Two Echoes fall off the Ring onto the stair (shake 2100) | 2300–2800, 2600–3100 | none (thunder@2000 removed in #2194)                     | missing | touchDown@2800 and @3100, soft                        |

nothing to hear: plan

### ch7.ring

| comic `page`          | what happens                                                               | from–to (ms) | sound now (cue, at, length ms)   | verdict       | what it should be                                      |
| --------------------- | -------------------------------------------------------------------------- | ------------ | -------------------------------- | ------------- | ------------------------------------------------------ |
| ★ ch7.ring `visitors` | The ribbon between the Twins sparks, lettered “KRZZZT”, the picture shakes | 800–1800     | none (fray@700 removed in #2194) | missing       | fray@800 cut about 1000, and the thunder moved to 1800 |
| ch7.ring `visitors`   | Fizz’s shout is thunder                                                    | bubble 1800  | thunder@1500, 2480               | late or early | thunder@1800, with the bubble and after the sparks     |
| ch7.ring `we-know`    | The ribbon frays                                                           | about 300    | fray@300, 1457                   | fits          | —                                                      |
| ch7.ring `they-turn`  | The sky shouts, the picture shakes                                         | 250          | thunder@200, 2480                | fits          | —                                                      |

nothing to hear: top, why-not-let-go, tussle-first

### ch7.answer

| comic `page`             | what happens                           | from–to (ms)   | sound now (cue, at, length ms)         | verdict | what it should be    |
| ------------------------ | -------------------------------------- | -------------- | -------------------------------------- | ------- | -------------------- |
| ch7.answer `same-moment` | Both ring together                     | 300            | twoThroats@300, 2598                   | fits    | —                    |
| ch7.answer `heard-you`   | The rain stops                         | about 200–3800 | rainEnds@200, 3600                     | fits    | —                    |
| ch7.answer `play-catch`  | Fizz throws the ball                   | 700–1500       | none (sparkThrow@700 removed in #2194) | missing | sparkThrow@700 (358) |
| ch7.answer `play-catch`  | Crackle catches it                     | 1500           | sparkCatch@1450, 250                   | fits    | —                    |
| ch7.answer `town-lit`    | The dark half comes up, the band plays | 800–1700       | band@600, 4240                         | fits    | —                    |

nothing to hear: not-apart, rang-first, rang-first/1, good-here, a-pair

### ch7.lastNote

nothing to hear: answering, each-other, each-other/1, listen-now, note, note-back, in-the-dark, wasnt-it, the-wrong-note, told-you, told-you/1, remember, go-back, by-dawn, so-where, the-hunt, the-hunt/1, promise, promise/1, the-owl, the-owl/1, all-started, next

**Chapter 7: fits 18, missing 11, too long 2, too short 0, late or early 2, not like the real thing 0. ★ 6.**

## Finale (c8.*)

### c8.opening

| comic `page`         | what happens                           | from–to (ms)   | sound now (cue, at, length ms) | verdict | what it should be                                |
| -------------------- | -------------------------------------- | -------------- | ------------------------------ | ------- | ------------------------------------------------ |
| c8.opening `boulder` | The “boulder” snores                   | about 200–1900 | snore@200, cut 1700            | fits    | —                                                |
| c8.opening `echoes`  | Seven Echoes come up out of the ground | 200–1900       | none (none before #2194)       | missing | leave it, or one soft patter of earth@200; minor |

nothing to hear: hum-so-far, where-you-started, road, hello, sprout-down

### c8.tunnel

| comic `page`      | what happens                                          | from–to (ms)                  | sound now (cue, at, length ms) | verdict | what it should be                                            |
| ----------------- | ----------------------------------------------------- | ----------------------------- | ------------------------------ | ------- | ------------------------------------------------------------ |
| c8.tunnel `dig`   | Pangrove digs down: earth flies, the hole opens       | 200–2300, shake 400           | burst@400, 1300                | fits    | —                                                            |
| ★ c8.tunnel `dig` | Cindrake leaps into the hole and lands, dust comes up | 4640–5200, dust to about 6470 | none (none before #2194)       | missing | stoneLands@5200 (460–600), muffled: it lands on earth, below |

nothing to hear: whispering, old-ones, guarding, guarding/1

### c8.reveal

| comic `page`            | what happens                                                                       | from–to (ms)          | sound now (cue, at, length ms) | verdict | what it should be                                                                |
| ----------------------- | ---------------------------------------------------------------------------------- | --------------------- | ------------------------------ | ------- | -------------------------------------------------------------------------------- |
| c8.reveal `come-out`    | The whole hunt bursts over the ridge, its light flares up, the picture shakes hard | 100–360, shake 200    | none (none before #2194)       | missing | stoneLands@200, one thump, out well before the echo and the written hush at 1800 |
| ★ c8.reveal `this-side` | Glacelle draws a rail of ice round the ring, the picture shakes                    | 4300–5300, shake 4600 | none (none before #2194)       | missing | iceCrack@4300, cut about 1000                                                    |

nothing to hear: first-tussle, baby, everybody, scared-of-me, wrong-note, dont-snuff, mystowl, i-was-wrong, one-hoof

### c8.seed

| comic `page`           | what happens                                         | from–to (ms)                | sound now (cue, at, length ms)       | verdict  | what it should be                                                                                                                                      |
| ---------------------- | ---------------------------------------------------- | --------------------------- | ------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| c8.seed `up-already`   | Terradon walks in, slowly, Mossloth on its back      | 0–4000                      | none (stepStone ×7 removed in #2194) | missing  | a heavy slow step every 600 or so, soft; minor                                                                                                         |
| c8.seed `seven-land`   | Cragmuff runs in and stops, dust, the picture shakes | 0–400, dust to 1700         | settle@400, 1900                     | too long | settle cut about 500, or stoneLands@400: the next one lands at 930                                                                                     |
| ★ c8.seed `seven-land` | Crabalot drops into a puddle                         | 510–930                     | none (splash@930 removed in #2194)   | missing  | splash@930, cut about 900                                                                                                                              |
| c8.seed `seven-land`   | The Twins drop last, dust under them                 | 3160–3580                   | none (none before #2194)             | missing  | touchDown@3580. The other four (Inkpurr 960–1660, Snoozaku’s cloud –2300, Prismell –2520, Lumiwick –3050) come down without a knock: leave them silent |
| c8.seed `was-kicking`  | The ground kicks, pebbles hop                        | shake 700, pebbles 700–2290 | quake@350, 2500 (its jolt is 350 in) | fits     | —                                                                                                                                                      |
| c8.seed `small-light`  | Lumiwick settles                                     | 0–1500                      | none                                 | missing  | softLanding@1500; minor, the page is meant soft                                                                                                        |

nothing to hear: sat-down, you-planted-it, day-we-met, wobble-stopped, ask-the-gardener, very-polite, seven-names, sang-along, seven-wobbled, tried-to-hush, seven-leaned-in, just-new, holding-its-roof, one-each, walk-it-through

### c8.shy

| comic `page`         | what happens                  | from–to (ms) | sound now (cue, at, length ms)       | verdict | what it should be   |
| -------------------- | ----------------------------- | ------------ | ------------------------------------ | ------- | ------------------- |
| c8.shy `sniper-rule` | Halcyra walks up              | 0–3000       | none (stepStone ×7 removed in #2194) | missing | leave silent; minor |
| c8.shy `ting`        | A feather touches the crystal | 1800         | crystalChime@1800, cut 210           | fits    | —                   |

nothing to hear: deep-breath, nobody-look, had-it-too, scared-to-sing, your-line

### c8.bump

| comic `page`     | what happens                                  | from–to (ms)            | sound now (cue, at, length ms) | verdict                 | what it should be                                                                                                          |
| ---------------- | --------------------------------------------- | ----------------------- | ------------------------------ | ----------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| ★ c8.bump `note` | Fawnfare’s brow touches you, lettered “bonk.” | 1950 (lettered to 2300) | bonk@1950, 833                 | not like the real thing | needs a recording of a small soft bump of fur on fur, about 200 ms (tinyBump, 190, is the nearest); bonk is a slowed stone |

nothing to hear: dirt-in-my-eye, what-do-we-call-it, fan-fawn-fawnfare, stopped-wincing, stopped-wincing/1, a-draw, a-draw/1, nobody-move, two-notes-meet, since-hello

### c8.evening

| comic `page`               | what happens                                       | from–to (ms)            | sound now (cue, at, length ms)               | verdict                 | what it should be            |
| -------------------------- | -------------------------------------------------- | ----------------------- | -------------------------------------------- | ----------------------- | ---------------------------- |
| ★ c8.evening `its-manners` | The same bump, with the newcomer, lettered “bonk.” | 3600 (lettered to 3900) | bonk@3600, 833; it runs into eighthNote@4200 | not like the real thing | the same soft bump as `note` |

nothing to hear: eight-jets, the-bench, was-i-wrong, how-big, wake-me, everybody-visits, dont-knock, i-exit, just-off, roads-open, good-at-waiting, hm, the-title

**Finale (c8.\*): fits 4, missing 9, too long 1, too short 0, late or early 0, not like the real thing 2. ★ 5.**

## All four

fits 55, missing 45, too long 5, too short 6, late or early 5, not like the real thing 11; 127 events. 17 sounds with nothing seen happening.
