# How the story's comics sound: a place behind every page

The owner, 27 Dec: "ko cần lồng tiếng cho cốt truyện đâu, t chỉ cần âm thanh khung cảnh phù hợp thôi, ví dụ cảnh có biển thì có tiếng biển ào ạc, cảnh đêm khuya thì có tiếng côn trùng hay gì đó kêu cho giống ... thêm sound effect phù hợp nữa cho đỡ nhàm chán."

So nobody speaks in the story. Each page sounds like its place, more of what it shows is heard, and some pages are silent on purpose. Only a comic has this: **a court never has a background sound** (CLAUDE.md, [docs/music.md](../music.md)), nor does a story stage.

**Approved by the owner, by ear, on 27 Dec 2026** ("Duyệt âm thanh truyện"), as they stand in 2.0 (#1946).
Later chapters follow the same levels and style without a new approval.

## The rules

1. **Two or three layers.** One or two beds that loop, and now and then a single sound of the place's own (a bird, a gull, a frog, a drop) at uneven times: a new chance each time, never sooner than 5 s, never two alike running.
2. **It follows the story.** Pages in one place share one sound that never starts again. Another place, or another hour, fades in over 1.2 s. A bed two places share goes on through the change.
3. **The notes come first.** The Hum, the sour note, Acorn's "mm" and a Keeper's note carry the plot. The place drops 24 dB from 0.5 s before each until it has rung out (`clear` on the cue), stays down when another follows within 2.5 s, and comes back over 2.4 s, so it is never heard to pump. The beds hold nothing below 180 Hz, where the Hum lives, and no sound of a place is a note.
4. **Silence is written down,** with its reason: a hurt pause, a held breath, the moment before the Hum.
5. **It gives nothing away.** No place sounds different because of who is in it, so nothing points at the wrong note's owner or the eighth note before its page.
6. **One clear sound for an action,** at its frame, in several takes. Quiet pages stay quiet.

## In the code

| What                                                      | Where                                                                                                 |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| The places: beds, filters, their own sounds, hour         | `story/comic/soundscapes/places.ts`                                                                   |
| A backdrop's place, or its silence                        | `soundscapes/backdrops.ts`                                                                            |
| A page's own: another place, softer, a hush, more effects | `soundscapes/chapter-1.ts` to `chapter-7.ts`, `finale.ts`                                             |
| Following the reader                                      | `story/comic/comic-soundscape.ts`                                                                     |
| Playing and looping the beds                              | `sounds/sound-beds.ts`                                                                                |
| The recordings                                            | `sounds/files/story-beds.ts`, `story-foley.ts`, [CREDITS.md](../../apps/client/src/sounds/CREDITS.md) |

**A chapter that joins** needs a line in `backdrops.ts` for each new backdrop: chapters 3 to 7 and the finale have theirs already, and a sheet each, checked against their comics as they stood on `claude/story-all-trial` on 27 Dec. Their own notes then need `clear` on their cues (`answer`, `answerFar`, `twoThroats`, `eighthNote`, `fawnHum`, `heldDo` to `heldTi`, `sevenHeld`), or the test fails: how many ms the place gives way for. A panel in a chapter's file can also say `sound: { place, silent, soft, hush }` itself. `tests/unit/story-soundscapes.test.ts` fails for a page with neither a place nor a written silence. After a change, run `npx tsx scripts/sounds/soundscape-table.ts` for the tables below.

## The places

A bed's share is of its own level; `<` and `>` are the filters. The level is what a phone gives (300 Hz to 9 kHz) at the default slider, most of the time and at its loudest 50 ms, in dBFS.

<!-- places -->

| Place                | Hour    | Beds                                      | Now and then                                   | Level, dB     |
| -------------------- | ------- | ----------------------------------------- | ---------------------------------------------- | ------------- |
| vale-day             | day     | meadow 117%                               | `birdCall` every 6–17 s                        | -40.6 / -32.7 |
| village-asleep       | morning | leaves 80% <3000 Hz                       | `birdCall` every 10–24 s                       | -41.9 / -39.1 |
| vale-evening         | evening | leaves 75%<br>night 44%                   | `reedFrog` every 7–19 s                        | -41.2 / -38.4 |
| vale-night           | night   | night 106%<br>leaves 37% <1500 Hz         | `reedFrog` every 7–19 s                        | -39.4 / -34.3 |
| under-the-vale       | day     | wind 109% <500 Hz                         | `drip` every 5–15 s                            | -42.3 / -34.2 |
| high-stone           | day     | wind 133%                                 |                                                | -40.3 / -32.8 |
| among-columns        | day     | wind 110% <2500 Hz                        | `birdCall` every 6–17 s                        | -41.7 / -34.3 |
| canyon               | day     | wind 113% <1800 Hz                        | `pebbles` every 11–27 s                        | -41.4 / -33.8 |
| camp                 | day     | meadow 90%<br>wind 51% <1500 Hz           | `birdCall` every 6–17 s                        | -41.5 / -34.6 |
| coliseum-day         | day     | wind 110% <1500 Hz                        | `pebbles` every 11–27 s                        | -41.7 / -34   |
| coliseum-evening     | evening | wind 82% <1200 Hz<br>night 41%            |                                                | -42.3 / -36   |
| coliseum-night       | night   | night 93%<br>wind 41% <900 Hz             |                                                | -40.6 / -35.4 |
| coliseum-full        | day     | crowd 104%                                |                                                | -39.4 / -35.5 |
| shore-tide-out       | day     | surf 68% <900 Hz<br>wind 61% <2000 Hz     | `farGull` every 8–21 s                         | -42.1 / -35.1 |
| shore-tide-in        | day     | surf 112%<br>lap 52%                      | `farGull` every 8–21 s                         | -39.3 / -31.5 |
| reeds                | day     | leaves 89% >900 Hz<br>lap 63% <2500 Hz    | `reedFrog` every 7–19 s                        | -41.6 / -37   |
| sea-temple           | day     | lap 89%<br>surf 56% <1200 Hz              | `drip` every 5–15 s                            | -40.2 / -34   |
| under-water          | day     | surf 120% <400 Hz                         |                                                | -42.2 / -32.1 |
| harbor-evening       | evening | surf 97% <4000 Hz<br>lap 65%              | `farGull` every 8–21 s<br>`creak` every 9–23 s | -39.7 / -32.5 |
| sea-night            | night   | surf 94% <1600 Hz<br>night 41%            | `creak` every 9–23 s                           | -40.7 / -32.8 |
| gardens-night        | night   | leaves 74%<br>night 49%                   |                                                | -41.2 / -37.9 |
| gardens-landing      | night   | lap 89%<br>night 55%                      | `creak` every 9–23 s                           | -40 / -35.2   |
| teahouse             | night   | hearth 74%<br>leaves 23% <1000 Hz         |                                                | -43.1 / -32.1 |
| workshop             | night   | leaves 82% <1100 Hz                       |                                                | -41.6 / -38.6 |
| lantern-yard         | night   | leaves 75% <1500 Hz                       |                                                | -42.5 / -39.6 |
| heights-dusk         | evening | wind 100% <1500 Hz<br>leaves 43% <2500 Hz | `creak` every 9–23 s                           | -41.1 / -34.5 |
| heights-night        | night   | wind 106% <700 Hz                         |                                                | -42 / -33.9   |
| heights-morning      | morning | wind 106% <1200 Hz                        | `birdCall` every 10–24 s                       | -41.9 / -34.2 |
| plaza-evening        | evening | lap 85% >700 Hz<br>leaves 55% <2500 Hz    |                                                | -40.8 / -36   |
| plaza-night          | night   | night 78%<br>lap 60% >700 Hz              |                                                | -40.7 / -36   |
| promenade-bright     | night   | crowd 63% <900 Hz<br>lap 56% >900 Hz      |                                                | -41.3 / -37.7 |
| promenade-garden     | night   | lap 74%<br>leaves 55%                     |                                                | -41.5 / -36.4 |
| promenade-shade      | night   | leaves 87%                                | `drip` every 5–15 s                            | -41.4 / -38.5 |
| sun-atrium           | night   | wind 107% <600 Hz                         |                                                | -42.2 / -33.9 |
| promenade-dusk       | evening | crowd 52% <900 Hz<br>leaves 58%           |                                                | -41.6 / -38.3 |
| promenade-night      | night   | night 88%<br>leaves 41% <1500 Hz          |                                                | -40.9 / -35.7 |
| peaks-cold           | day     | wind 122%                                 | `pebbles` every 11–27 s                        | -41.1 / -33.6 |
| peaks-indoors        | day     | wind 111% <600 Hz                         |                                                | -41.8 / -33.6 |
| sandstorm            | day     | wind 131% >400 Hz                         |                                                | -40.1 / -32.3 |
| peaks-night          | night   | wind 87% <1000 Hz<br>night 40%            |                                                | -42 / -35.7   |
| peaks-morning        | morning | wind 106% <1300 Hz                        | `birdCall` every 10–24 s                       | -41.9 / -34.2 |
| peaks-hearth         | day     | hearth 73%<br>wind 52% <1000 Hz           |                                                | -42.2 / -32.2 |
| peaks-grove          | day     | leaves 80%<br>wind 49% <1000 Hz           | `birdCall` every 6–17 s                        | -41.2 / -37.2 |
| sky-terrace          | evening | wind 124% <2500 Hz                        |                                                | -40.7 / -33.2 |
| sky-terrace-lit      | night   | hearth 71%<br>wind 66% <1500 Hz           |                                                | -41.6 / -32.3 |
| festival             | night   | crowd 65% <1200 Hz<br>hearth 59%          |                                                | -40.6 / -33.2 |
| coilworks-rain       | night   | rain 116%                                 |                                                | -39.8 / -34.7 |
| coilworks-indoors    | night   | rain 102% <1100 Hz                        |                                                | -40.9 / -37.1 |
| ring-storm           | night   | rain 94%<br>wind 82% <1200 Hz             |                                                | -39.5 / -35.3 |
| coilworks-clear      | night   | wind 89% <900 Hz<br>night 34%             |                                                | -42.3 / -35.2 |
| magnet-yard-long-ago | evening | wind 102% <1300 Hz                        |                                                | -42.3 / -34.6 |
| ring-dawn            | morning | wind 90% <1500 Hz<br>crowd 39% <900 Hz    |                                                | -41.6 / -35.6 |
| roots                | night   | wind 107% <450 Hz                         | `drip` every 8–23 s                            | -42.8 / -34.8 |

<!-- end places -->

## Levels

The sessions that made this can't hear it, so these are measurements, in Chromium, rendered offline through the game's own bed player and effects bus at the default slider (`scripts/sounds/measure-places.spec.ts`, which writes `places.levels.json`; `tests/unit/story-soundscapes.test.ts` holds them), through a phone's range.

| What                                                                                                              | dBFS            |
| ----------------------------------------------------------------------------------------------------------------- | --------------- |
| The game's songs, on average, and at their loudest 50 ms                                                          | −36, −30 to −24 |
| A place, most of the time: the sea in, insects, rain and a crowd at the loud end, wind and quiet rooms at the low | −43 to −39      |
| A place at its loudest 50 ms                                                                                      | −40 to −32      |
| A place's highest peak, full range                                                                                | −18             |
| A place's own sounds now and then, loudest 50 ms                                                                  | −40 to −36      |
| Steps and the other small sounds, loudest 50 ms                                                                   | −39 to −35      |
| A bubble's pop                                                                                                    | −37             |
| "mm" (its level is the owner's, by ear, 22 Dec)                                                                   | −45             |
| The place under a note, at its loudest                                                                            | −56             |

A comic has no song under most of its pages, so a place has to carry on a phone by itself: the first pass (−52 to −45) was too quiet for that (27 Dec).

So the notes stand 10 dB or more over the loudest moment of any place, and nothing clips. The beds follow the Effects slider and mute, and stop with the comic, a skip, and the app going to the background. Reduce motion keeps the sound; only steps nobody is seen taking are left out.

### The seams

Each bed holds its last 3 s faded into its first, and loops from where its two ends agree best (`meeting_point` in `scripts/sounds/sound_cut.py`: AAC writes the same sound a little differently at each end). The change in spectrum from one 10 ms to the next at the seam, against every other moment of the loop:

| Bed    | Loop | Seam | Median | Most |
| ------ | ---- | ---- | ------ | ---- |
| surf   | 28 s | 3.1  | 3.2    | 4.6  |
| lap    | 24 s | 2.7  | 3.2    | 5.5  |
| night  | 24 s | 3.3  | 3.4    | 5.4  |
| leaves | 24 s | 3.0  | 3.1    | 7.1  |
| rain   | 24 s | 3.6  | 3.3    | 8.4  |
| wind   | 28 s | 3.5  | 3.4    | 8.8  |
| meadow | 28 s | 3.5  | 3.5    | 5.3  |
| hearth | 24 s | 8.0  | 4.1    | 14.2 |
| crowd  | 22 s | 3.3  | 3.2    | 17.0 |

The hearth's is one of its crackles, which falls there. In the spectrograms below the white line is the seam.

![The nine beds' spectrograms, each looped once](../art/story-soundscapes/beds-spectrograms.png)

### In the player

[story-soundscapes-en.mp4](../art/story-soundscapes/story-soundscapes-en.mp4) (78 s, English, filmed from the game with `scripts/comic-clip/`, which stayed some seconds longer on four pages so that each place is heard alone; [its frames](../art/story-soundscapes/story-soundscapes-en-sheet.jpg)):

- 0:00, chapter 1's "A Good While": the wind, a silence, then the evening's insects.
- 0:24, chapter 2's "Who Stays": no sea, then the sea coming back.
- 0:49, the same comic's dock at night: the sea lower, insects, planks.
- 1:05, chapter 1's "For One Day": the night, Acorn's "mm", and the Hum answering in the space made for it.

It measures −37.5 LUFS, silences included (the first film was −44), with its highest peak at −16 dBFS. Its bubbles' pops start within a film frame (33 ms) of their moment in the page's data. Through a phone's range the sea has a mean of −36 to −38 dB and the night dock −37 to −40.

### Memory and loading

The nine beds are 1.4 MB to download, mono at 32 kHz, 2.8 to 3.6 MB each once decoded. A comic loads only its own, after its effects, behind its cover, and the wait has the cap it had (3 s after the pictures). Most hold two (about 6 MB); the most is `ch1.oneNight`, five (16 MB). They are let go when the comic closes. Nothing is fetched or decoded when due: a bed that isn't ready comes in when it is.

## The pages

"Heard" is the place, and how much of its level where the page asks for less. The effects are the new ones; those the chapters already had are in their files. Times are seconds from the panel's start.

### Chapter 1, Stonewool Vale

<!-- pages ch1 -->

| Page                            | Heard                  | Hour    | Silent, and why (s)                                                     | New effects (s)                               |
| ------------------------------- | ---------------------- | ------- | ----------------------------------------------------------------------- | --------------------------------------------- |
| ch1.opening `road`              | vale-day               | day     |                                                                         |                                               |
| ch1.opening `why`               | vale-day               | day     |                                                                         | `stepGround` 0.12 ×6                          |
| ch1.opening `wake`              | vale-day               | day     |                                                                         |                                               |
| ch1.opening `burst`             | vale-day               | day     |                                                                         |                                               |
| ch1.opening `reply`             | vale-day               | day     |                                                                         |                                               |
| ch1.opening `rock`              | vale-day               | day     |                                                                         |                                               |
| ch1.planA `feel-that`           | vale-day               | day     | 2.9–3.7: “Feel that?”: the Vale holds still for the Hum.                |                                               |
| ch1.planA `the-hum`             | vale-day               | day     |                                                                         |                                               |
| ch1.planA `it-naps`             | vale-day               | day     |                                                                         |                                               |
| ch1.planA `every-morning`       | village-asleep (60%)   | morning |                                                                         |                                               |
| ch1.planA `this-week`           | village-asleep (60%)   | morning |                                                                         | `stoneLands` 2.95                             |
| ch1.planA `wonky`               | vale-day               | day     |                                                                         |                                               |
| ch1.planA `bulldoze`            | vale-day               | day     |                                                                         |                                               |
| ch1.planA `coming-with-me`      | vale-day               | day     |                                                                         |                                               |
| ch1.planA `softly`              | village-asleep         | morning |                                                                         | `stepGround` 0.15 ×7                          |
| ch1.planA `echoes`              | under-the-vale         | day     |                                                                         |                                               |
| ch1.planA `copy`                | under-the-vale         | day     |                                                                         |                                               |
| ch1.planB `roof`                | under-the-vale         | day     |                                                                         |                                               |
| ch1.planB `three-heads`         | village-asleep         | morning |                                                                         | `stoneLands` 2.5                              |
| ch1.planB `over`                | village-asleep         | morning |                                                                         |                                               |
| ch1.sprout `twelve-holes`       | among-columns          | day     |                                                                         |                                               |
| ch1.sprout `pointing`           | among-columns          | day     |                                                                         | `leavesStir` 0.45                             |
| ch1.sprout `probably`           | among-columns          | day     |                                                                         | `leavesStir` 0.7                              |
| ch1.planC `top`                 | high-stone             | day     |                                                                         |                                               |
| ch1.planC `four-seconds`        | high-stone             | day     |                                                                         |                                               |
| ch1.planC `bottom`              | among-columns          | day     |                                                                         |                                               |
| ch1.planC `scout`               | among-columns          | day     |                                                                         | `stepGround` 0.24 ×4                          |
| ch1.acorn `one-note`            | vale-day               | day     |                                                                         |                                               |
| ch1.acorn `dry-well`            | vale-day               | day     | 1.9 on: It listens down the well. The well has never hummed back.       |                                               |
| ch1.acorn `card`                | vale-day               | day     |                                                                         | `cardTurn` 2.3                                |
| ch1.acorn `headbutts`           | vale-day               | day     |                                                                         |                                               |
| ch1.acorn `for-them`            | vale-day               | day     |                                                                         | `cardTurn` 1.9                                |
| ch1.acorn `stop`                | camp                   | day     |                                                                         | `stepGround` 0.1 ×4                           |
| ch1.acorn `i-am-here`           | camp                   | day     |                                                                         |                                               |
| ch1.coach `echoes`              | camp                   | day     |                                                                         |                                               |
| ch1.coach `still-ringing`       | high-stone             | day     |                                                                         |                                               |
| ch1.rump `champion`             | camp                   | day     |                                                                         |                                               |
| ch1.rump `the-other-me`         | camp                   | day     |                                                                         |                                               |
| ch1.rumpWon `new-champion`      | camp                   | day     |                                                                         |                                               |
| ch1.canyon `plan-c`             | canyon                 | day     |                                                                         | `stoneLands` 2.23                             |
| ch1.canyon `you-and-i`          | canyon                 | day     |                                                                         | `stoneLands` 2.63, `stoneLands` 2.93          |
| ch1.askWhy `gate-wins`          | canyon                 | day     |                                                                         | `stepStone` 0.72 ×7, `sitDown` 2.38           |
| ch1.askWhy `three-plans`        | canyon                 | day     |                                                                         |                                               |
| ch1.askWhy `why`                | canyon                 | day     |                                                                         |                                               |
| ch1.askWhy `holding`            | canyon (50%)           | day     |                                                                         |                                               |
| ch1.askWhy `once-before`        | canyon (70%)           | day     |                                                                         |                                               |
| ch1.askWhy `planted-what`       | canyon                 | day     |                                                                         |                                               |
| ch1.knock `halt`                | canyon                 | day     |                                                                         |                                               |
| ch1.knock `they-want-in`        | canyon                 | day     |                                                                         |                                               |
| ch1.knockWon `gate-opens`       | canyon                 | day     |                                                                         |                                               |
| ch1.goAway `alone`              | coliseum-day           | day     |                                                                         |                                               |
| ch1.goAway `no`                 | coliseum-day           | day     | 2–3.4: “Go away.” …“No.”                                                |                                               |
| ch1.goAway `hmph`               | coliseum-day           | day     |                                                                         |                                               |
| ch1.goodWhile `holding-it`      | coliseum-day           | day     |                                                                         |                                               |
| ch1.goodWhile `kept-away`       | coliseum-day           | day     |                                                                         | `stoneLands` 2.03                             |
| ch1.goodWhile `with-your-face`  | coliseum-day           | day     |                                                                         |                                               |
| ch1.goodWhile `did-not-ask`     | coliseum-day           | day     | 1.7 on: “A mountain doesn't ask.” Nothing else is said, or heard.       |                                               |
| ch1.goodWhile `then-dont`       | coliseum-day (60%)     | day     |                                                                         |                                               |
| ch1.goodWhile `quiet`           | coliseum-evening       | evening |                                                                         | `sitDown` 0.62, `sitDown` 2.15, `sitDown` 3.6 |
| ch1.goodWhile `horns`           | coliseum-evening       | evening |                                                                         | `cardTurn` 0.3                                |
| ch1.goodWhile `bonked-it-wrong` | coliseum-evening (60%) | evening |                                                                         |                                               |
| ch1.goodWhile `never-me`        | coliseum-evening (60%) | evening | 0–1: It lets go: only the Hum is left.                                  |                                               |
| ch1.goodWhile `tell-no-one`     | coliseum-evening       | evening |                                                                         |                                               |
| ch1.oneNight `bonk`             | vale-day               | day     |                                                                         |                                               |
| ch1.oneNight `in-tune`          | vale-day               | day     |                                                                         |                                               |
| ch1.oneNight `gate-open`        | canyon                 | day     |                                                                         |                                               |
| ch1.oneNight `everybody`        | coliseum-full          | day     |                                                                         | `touchDown` 1, `touchDown` 2.2                |
| ch1.oneNight `all-day-long`     | coliseum-full          | day     |                                                                         |                                               |
| ch1.oneNight `all-day-long/1`   | coliseum-evening       | evening |                                                                         |                                               |
| ch1.oneNight `slipped`          | coliseum-evening       | evening |                                                                         |                                               |
| ch1.oneNight `royal-order`      | vale-day               | day     |                                                                         |                                               |
| ch1.oneNight `not-only-ours`    | vale-evening           | evening |                                                                         |                                               |
| ch1.oneNight `pop-up`           | vale-evening           | evening |                                                                         |                                               |
| ch1.oneNight `still-pointing`   | vale-evening           | evening |                                                                         | `leavesStir` 0.7                              |
| ch1.oneNight `follow-the-water` | vale-evening           | evening |                                                                         |                                               |
| ch1.oneNight `note-back`        | —                      | —       | **All of it.** The tally of the notes: only the Keeper's note is heard. |                                               |
| ch1.oneNight `down-the-well`    | vale-night             | night   | 1.9–2.9: The night waits with it for the well to answer.                |                                               |
| ch1.oneNight `hummed-back`      | coliseum-night         | night   | 0–0.9: Cragmuff hears it before we do.                                  |                                               |
| ch1.oneNight `next`             | —                      | —       | **All of it.** A shape in the dark: what comes next has no place yet.   |                                               |

<!-- end ch1 -->

### Chapter 2, Pearlwater Shallows

<!-- pages ch2 -->

| Page                          | Heard               | Hour    | Silent, and why (s)                                                              | New effects (s)                                                                |
| ----------------------------- | ------------------- | ------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ch2.opening `hum-so-far`      | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.          |                                                                                |
| ch2.opening `previously`      | —                   | —       | **All of it.** A memory: only what it remembers is heard, the water in the well. |                                                                                |
| ch2.opening `flats`           | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.opening `tea-bell`        | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.opening `wobbling`        | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.opening `decree`          | shore-tide-in       | day     |                                                                                  | `cardTurn` 3.25                                                                |
| ch2.opening `tidefin`         | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.opening `sulks`           | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.opening `reply`           | shore-tide-in (70%) | day     |                                                                                  |                                                                                |
| ch2.opening `related`         | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.pearls `land-creature`    | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.pearls `echoes`           | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.pearls `my-line`          | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.pearls `marbles`          | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.wreck `all-of-them`       | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.wreck `the-wave`          | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.wreck `washed-up`         | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.wreck `the-scroll`        | shore-tide-in       | day     |                                                                                  | `cardTurn` 2                                                                   |
| ch2.wreck `obviously`         | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.wreck `riding-it`         | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.roof `fleet`              | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.roof `stowaways`          | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.roof `crew-list`          | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.roof-clear `clear`        | shore-tide-out      | day     |                                                                                  |                                                                                |
| ch2.slide `made-a-slide`      | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.slide `again`             | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.rules `i-go-first`        | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.rules `the-rules`         | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.rules `one-more-in-line`  | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.ice `together`            | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.ice `the-way-down`        | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.ice `not-mean`            | reeds (80%)         | day     |                                                                                  |                                                                                |
| ch2.ice `alone`               | reeds (50%)         | day     |                                                                                  |                                                                                |
| ch2.reeds `snoring`           | reeds               | day     |                                                                                  |                                                                                |
| ch2.reeds `the-note`          | reeds               | day     |                                                                                  | `cardTurn` 0.45                                                                |
| ch2.reeds `things-grow`       | reeds               | day     |                                                                                  |                                                                                |
| ch2.reeds `came-by-itself`    | reeds               | day     |                                                                                  | `leavesStir` 0.7                                                               |
| ch2.came `eventually`         | reeds               | day     |                                                                                  |                                                                                |
| ch2.stuck `my-face`           | reeds               | day     |                                                                                  |                                                                                |
| ch2.stuck `watch`             | reeds               | day     |                                                                                  |                                                                                |
| ch2.stuck `little-help`       | reeds               | day     |                                                                                  |                                                                                |
| ch2.marsh `thanks`            | reeds               | day     |                                                                                  |                                                                                |
| ch2.marsh `no`                | reeds               | day     |                                                                                  |                                                                                |
| ch2.marsh `half-right`        | reeds               | day     |                                                                                  |                                                                                |
| ch2.marsh `left-two`          | reeds               | day     |                                                                                  |                                                                                |
| ch2.practice `the-road`       | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.practice `far-below`      | under-water         | day     |                                                                                  |                                                                                |
| ch2.practice `deeper`         | under-water         | day     |                                                                                  |                                                                                |
| ch2.practice `nobody-laugh`   | sea-temple          | day     | 1.5–3.2: Three faces trying not to laugh.                                        |                                                                                |
| ch2.idol `halt`               | sea-temple          | day     |                                                                                  |                                                                                |
| ch2.idol `familiar`           | sea-temple          | day     |                                                                                  |                                                                                |
| ch2.idol `not-related`        | sea-temple          | day     | 1 on: It looks at them. Nobody blinks.                                           |                                                                                |
| ch2.idol `my-waves`           | sea-temple          | day     |                                                                                  |                                                                                |
| ch2.ending `everybody-leaves` | —                   | —       | **All of it.** The tide is out, and it has taken its sound with it.              |                                                                                |
| ch2.ending `send-them-away`   | —                   | —       | **All of it.** Tidelotl alone: the sea it sent away is not heard.                |                                                                                |
| ch2.ending `nobody-left`      | shore-tide-in       | day     |                                                                                  | `paddle` 0.6 ×4, `paddle` 2.45 ×4, `sitDown` 3.6, `sitDown` 4.4, `sitDown` 5.1 |
| ch2.ending `sorry`            | shore-tide-in (70%) | day     |                                                                                  |                                                                                |
| ch2.ending `what-is-it`       | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.ending `not-the-sea`      | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.ending `one-more-go`      | shore-tide-in       | day     |                                                                                  |                                                                                |
| ch2.ending `on-time`          | harbor-evening      | evening |                                                                                  |                                                                                |
| ch2.ending `note-back`        | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.          |                                                                                |
| ch2.ending `in-the-dark`      | —                   | —       | **All of it.** In the dark there is only the small hum, for whoever listens.     |                                                                                |
| ch2.ending `bottle`           | sea-night           | night   |                                                                                  |                                                                                |
| ch2.ending `note-to-self`     | sea-night           | night   |                                                                                  | `cardTurn` 0.35                                                                |
| ch2.ending `what-gardener`    | sea-night           | night   |                                                                                  |                                                                                |
| ch2.ending `easy`             | sea-night           | night   |                                                                                  |                                                                                |
| ch2.ending `went-dark`        | sea-night           | night   | 3–4.3: The last lantern goes: the night listens.                                 |                                                                                |
| ch2.ending `who-stays`        | sea-night           | night   |                                                                                  | `pawOnWood` 0.35                                                               |
| ch2.ending `come-back`        | sea-night           | night   |                                                                                  |                                                                                |
| ch2.ending `coming`           | sea-night (60%)     | night   |                                                                                  |                                                                                |
| ch2.ending `next`             | —                   | —       | **All of it.** A shape in the dark: what comes next has no place yet.            |                                                                                |

<!-- end ch2 -->

### Chapter 3, Inkwell Gardens

<!-- pages ch3 -->

| Page                             | Heard               | Hour  | Silent, and why (s)                                                          | New effects (s)      |
| -------------------------------- | ------------------- | ----- | ---------------------------------------------------------------------------- | -------------------- |
| ch3.opening `hum-so-far`         | —                   | —     | **All of it.** The tally of the notes: only the Keeper's note is heard.      |                      |
| ch3.opening `previously`         | —                   | —     | **All of it.** A memory: only its words are heard.                           |                      |
| ch3.opening `gardens`            | gardens-landing     | night |                                                                              | `touchDown` 4.08     |
| ch3.opening `last-flame`         | gardens-night       | night | 0.7–1.8: The last flame goes out, and the dark comes in.                     |                      |
| ch3.opening `boo`                | gardens-night       | night | 0–0.55: Something is about to jump out.                                      |                      |
| ch3.opening `well`               | gardens-night       | night |                                                                              |                      |
| ch3.opening `after-terrifying`   | gardens-night       | night |                                                                              |                      |
| ch3.opening `after-aww`          | gardens-night       | night |                                                                              |                      |
| ch3.row `okay`                   | gardens-night       | night |                                                                              |                      |
| ch3.row `just-one-cat`           | gardens-night       | night |                                                                              |                      |
| ch3.row `wrong-door`             | gardens-night       | night |                                                                              |                      |
| ch3.row `swapped-faces`          | gardens-night       | night |                                                                              |                      |
| ch3.row `win-them-back`          | gardens-night       | night |                                                                              |                      |
| ch3.gardener `one-in-the-maze`   | gardens-night       | night |                                                                              | `cardTurn` 1.5       |
| ch3.gardener `stay-in-my-light`  | gardens-night       | night |                                                                              |                      |
| ch3.gardener `under-a-cat`       | gardens-night       | night |                                                                              | `leavesStir` 2.6     |
| ch3.gardener `i-do-hedges`       | gardens-night       | night |                                                                              |                      |
| ch3.gardener `its-favorite`      | gardens-night       | night |                                                                              |                      |
| ch3.maze `smudging`              | gardens-night       | night |                                                                              |                      |
| ch3.maze `up-on-the-roofs`       | gardens-night       | night |                                                                              |                      |
| ch3.maze `echoes-on-the-roof`    | gardens-night       | night |                                                                              |                      |
| ch3.wick `lamplighter`           | gardens-night (70%) | night |                                                                              |                      |
| ch3.wick `lit-window`            | gardens-night       | night |                                                                              |                      |
| ch3.wick-lit `catches`           | gardens-night       | night |                                                                              |                      |
| ch3.teahouse `no-luck`           | gardens-night       | night |                                                                              |                      |
| ch3.teahouse `lost-ones`         | teahouse            | night |                                                                              |                      |
| ch3.teahouse `spoilers`          | teahouse            | night |                                                                              |                      |
| ch3.teahouse `hush`              | teahouse            | night |                                                                              |                      |
| ch3.teahouse `quietly`           | teahouse            | night |                                                                              | `stepPlanks` 0.58 ×5 |
| ch3.hint `bring-a-light`         | teahouse (60%)      | night |                                                                              |                      |
| ch3.workshop `left-behind`       | workshop            | night |                                                                              |                      |
| ch3.workshop `a-tussle`          | workshop            | night |                                                                              | `clothStir` 1        |
| ch3.back-on `a-little-crooked`   | workshop            | night |                                                                              |                      |
| ch3.back-on `a-little-crooked/1` | workshop            | night |                                                                              | `clothStir` 0.25     |
| ch3.roof `properly`              | workshop (70%)      | night |                                                                              |                      |
| ch3.roof `its-best-boo`          | workshop            | night |                                                                              |                      |
| ch3.roof `after-aaah`            | workshop            | night |                                                                              |                      |
| ch3.roof `after-aah`             | workshop            | night |                                                                              |                      |
| ch3.roof `lost-once`             | gardens-night       | night |                                                                              |                      |
| ch3.roof `the-lost-one`          | gardens-night (50%) | night |                                                                              |                      |
| ch3.roof `after-found`           | —                   | —     | **All of it.** “…Oh.” Nothing else needs to be heard.                        |                      |
| ch3.roof `after-scary`           | gardens-night       | night |                                                                              |                      |
| ch3.gate `where-it-began`        | gardens-night       | night |                                                                              |                      |
| ch3.gate `it-is-scary`           | gardens-night (60%) | night |                                                                              |                      |
| ch3.gate `it-grew-hands`         | gardens-night (60%) | night |                                                                              |                      |
| ch3.gate `ill-hold-the-lantern`  | gardens-night       | night |                                                                              |                      |
| ch3.gate-held `the-whole-time`   | gardens-night       | night |                                                                              |                      |
| ch3.yard `welcome`               | lantern-yard        | night |                                                                              |                      |
| ch3.yard `shine-the-light`       | lantern-yard (50%)  | night |                                                                              |                      |
| ch3.yard `boo`                   | lantern-yard        | night | 0–1.9: A yard full of cats, deciding.                                        |                      |
| ch3.shadow `which-one`           | —                   | —     | **All of it.** One small voice, after all that purring.                      |                      |
| ch3.shadow `a-spare-me`          | lantern-yard (50%)  | night |                                                                              |                      |
| ch3.shadow `thats-you`           | lantern-yard (70%)  | night |                                                                              |                      |
| ch3.shadow `eyes-everywhere`     | lantern-yard        | night |                                                                              |                      |
| ch3.shadow `hides-better`        | lantern-yard        | night |                                                                              |                      |
| ch3.shadow `no-need-to-hide`     | lantern-yard        | night |                                                                              |                      |
| ch3.shadow `one-inkpurr`         | lantern-yard (70%)  | night |                                                                              |                      |
| ch3.shadow `mi`                  | gardens-night       | night |                                                                              |                      |
| ch3.shadow `note-back`           | —                   | —     | **All of it.** The tally of the notes: only the Keeper's note is heard.      |                      |
| ch3.shadow `in-the-dark`         | —                   | —     | **All of it.** In the dark there is only the small hum, for whoever listens. |                      |
| ch3.boat `it-waited`             | gardens-landing     | night |                                                                              | `pawOnWood` 0.3      |
| ch3.boat `the-other-oar`         | gardens-landing     | night |                                                                              |                      |
| ch3.boat `a-gardener`            | gardens-landing     | night |                                                                              |                      |
| ch3.boat `keep-looking`          | gardens-landing     | night |                                                                              |                      |
| ch3.yawn `alone`                 | teahouse (60%)      | night |                                                                              |                      |
| ch3.yawn `in-its-cup`            | —                   | —     | **All of it.** The picture is the inside of a cup: the room goes away.       |                      |
| ch3.yawn `in-its-cup/1`          | teahouse            | night |                                                                              |                      |
| ch3.yawn `not-yet`               | —                   | —     | **All of it.** The picture is the inside of a cup: the room goes away.       |                      |
| ch3.yawn `not-yet/1`             | teahouse            | night |                                                                              |                      |
| ch3.yawn `nobody-finished`       | gardens-night       | night |                                                                              |                      |
| ch3.yawn `next`                  | —                   | —     | **All of it.** A shape in the dark: what comes next has no place yet.        |                      |

<!-- end ch3 -->

### Chapter 4, Dozy Heights

<!-- pages ch4 -->

| Page                           | Heard               | Hour    | Silent, and why (s)                                                                      | New effects (s)      |
| ------------------------------ | ------------------- | ------- | ---------------------------------------------------------------------------------------- | -------------------- |
| ch4.opening `hum-so-far`       | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                  |                      |
| ch4.opening `previously`       | —                   | —       | **All of it.** A memory: only its words are heard.                                       |                      |
| ch4.opening `arrival`          | heights-dusk        | evening |                                                                                          |                      |
| ch4.opening `deck`             | heights-dusk        | evening |                                                                                          |                      |
| ch4.opening `thats-skye`       | heights-dusk        | evening |                                                                                          | `sitDown` 0.1        |
| ch4.opening `logbook`          | —                   | —       | **All of it.** A shape in the dark: what comes next has no place yet.                    |                      |
| ch4.opening `not-asleep`       | heights-dusk        | evening |                                                                                          |                      |
| ch4.opening `it-yawned`        | heights-dusk        | evening |                                                                                          |                      |
| ch4.opening `go-up`            | heights-dusk        | evening |                                                                                          |                      |
| ch4.opening `last-word`        | heights-dusk (50%)  | evening |                                                                                          |                      |
| ch4.opening `know-the-way`     | heights-dusk        | evening |                                                                                          |                      |
| ch4.opening `catch-me`         | heights-dusk        | evening |                                                                                          |                      |
| ch4.roof `it-leaked`           | heights-dusk        | evening |                                                                                          |                      |
| ch4.roof `its-dream`           | heights-dusk        | evening |                                                                                          |                      |
| ch4.roof `on-the-bridge`       | heights-dusk        | evening |                                                                                          |                      |
| ch4.field `zest-won`           | heights-dusk        | evening |                                                                                          |                      |
| ch4.field `lost-count`         | heights-dusk        | evening |                                                                                          |                      |
| ch4.field `in-we-go`           | heights-dusk        | evening |                                                                                          |                      |
| ch4.captain `small-again`      | heights-dusk        | evening |                                                                                          |                      |
| ch4.captain `on-you-in-three`  | heights-dusk        | evening |                                                                                          |                      |
| ch4.captain `keep-moving`      | heights-dusk        | evening |                                                                                          |                      |
| ch4.edge `dont-look-down`      | heights-dusk        | evening |                                                                                          |                      |
| ch4.edge `bring-them-back`     | heights-dusk        | evening |                                                                                          |                      |
| ch4.back-again `all-five`      | heights-dusk        | evening |                                                                                          |                      |
| ch4.dome `nebula-slept`        | heights-dusk        | evening |                                                                                          |                      |
| ch4.dome `nice-view`           | heights-dusk        | evening |                                                                                          |                      |
| ch4.dome `in-the-eyepiece`     | —                   | —       | **All of it.** The picture is what the telescope sees: the place it stands in goes away. |                      |
| ch4.dome `anyway`              | heights-dusk        | evening |                                                                                          |                      |
| ch4.dome `prove-me-wrong`      | heights-dusk        | evening |                                                                                          |                      |
| ch4.bridge `didnt-see`         | heights-night (70%) | night   |                                                                                          |                      |
| ch4.bridge `zzz`               | heights-night       | night   |                                                                                          |                      |
| ch4.bridge `do-it-wrong`       | heights-night       | night   |                                                                                          |                      |
| ch4.bridge `go-and-ask`        | heights-night       | night   |                                                                                          |                      |
| ch4.bridge `home`              | heights-night       | night   |                                                                                          | `stepPlanks` 0.15 ×3 |
| ch4.bridge `sit-still`         | heights-night (60%) | night   |                                                                                          |                      |
| ch4.bridge `to-make-mochi`     | heights-night       | night   |                                                                                          |                      |
| ch4.bridge `guard-my-mortar`   | heights-night       | night   |                                                                                          |                      |
| ch4.bridge `they-smelled-it`   | heights-night       | night   |                                                                                          |                      |
| ch4.nest `done`                | heights-morning     | morning |                                                                                          |                      |
| ch4.nest `one-more`            | heights-night       | night   |                                                                                          |                      |
| ch4.nest `get-out`             | heights-night (60%) | night   |                                                                                          |                      |
| ch4.nest `the-dreamer`         | heights-night (70%) | night   |                                                                                          |                      |
| ch4.nest `just-keep-going`     | heights-night       | night   |                                                                                          |                      |
| ch4.morning `first-light`      | heights-morning     | morning |                                                                                          |                      |
| ch4.morning `got-out`          | heights-morning     | morning |                                                                                          |                      |
| ch4.morning `try-this`         | heights-morning     | morning |                                                                                          |                      |
| ch4.morning `just-nice`        | heights-morning     | morning |                                                                                          |                      |
| ch4.morning `cant-shake`       | heights-morning     | morning | 2.2 on: “Loud. Wrong.” The morning stops for it.                                         |                      |
| ch4.morning `it-hid`           | —                   | —       | **All of it.** What hid is still out there: nothing covers the line.                     |                      |
| ch4.morning `smelled-mochi`    | heights-morning     | morning |                                                                                          | `touchDown` 0.75     |
| ch4.morning `in-shifts`        | heights-morning     | morning |                                                                                          |                      |
| ch4.morning `the-note`         | heights-morning     | morning |                                                                                          |                      |
| ch4.morning `note-back`        | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                  |                      |
| ch4.morning `finished-boo`     | gardens-night       | night   |                                                                                          |                      |
| ch4.evening `not-the-mountain` | heights-night       | night   |                                                                                          |                      |
| ch4.evening `not-the-sea`      | heights-night       | night   |                                                                                          |                      |
| ch4.evening `hides-better`     | heights-night       | night   |                                                                                          |                      |
| ch4.evening `in-my-mouth`      | heights-night       | night   |                                                                                          |                      |
| ch4.evening `not-a-keeper`     | heights-night       | night   |                                                                                          |                      |
| ch4.evening `hear-nothing`     | heights-night       | night   | 2.6 on: “And hear nothing”: this is what that would be.                                  |                      |
| ch4.evening `nothing-at-all`   | —                   | —       | **All of it.** Nothing. At all.                                                          |                      |
| ch4.evening `we-find-it`       | heights-night       | night   |                                                                                          |                      |
| ch4.evening `every-song`       | heights-night       | night   |                                                                                          |                      |
| ch4.evening `the-wrong-note`   | heights-night (40%) | night   |                                                                                          |                      |
| ch4.evening `are-you-in`       | heights-night       | night   | 1.2–3.4: Mystowl takes too long to answer.                                               |                      |
| ch4.evening `nobodys-slept`    | heights-night       | night   |                                                                                          |                      |
| ch4.evening `midnight-sun`     | heights-night       | night   |                                                                                          |                      |
| ch4.evening `in-the-dark`      | —                   | —       | **All of it.** In the dark there is only the small hum, for whoever listens.             |                      |
| ch4.evening `missed-a-beat`    | plaza-evening       | evening |                                                                                          |                      |
| ch4.evening `next`             | —                   | —       | **All of it.** A shape in the dark: what comes next has no place yet.                    |                      |

<!-- end ch4 -->

### Chapter 5, Prism Promenade

<!-- pages ch5 -->

| Page                              | Heard                  | Hour    | Silent, and why (s)                                                                         | New effects (s)                      |
| --------------------------------- | ---------------------- | ------- | ------------------------------------------------------------------------------------------- | ------------------------------------ |
| ch5.opening `hum-so-far`          | —                      | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                     |                                      |
| ch5.opening `previously`          | —                      | —       | **All of it.** A memory: only its words are heard.                                          |                                      |
| ch5.opening `midnight`            | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `welcome`             | promenade-bright       | night   |                                                                                             | `stepStone` 0.15 ×5                  |
| ch5.opening `sunglasses`          | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `ask-the-light`       | promenade-bright (80%) | night   |                                                                                             |                                      |
| ch5.opening `at-your-speed`       | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `madame-sunny`        | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `nobody-knows-why`    | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `a-lamp`              | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `your-reply`          | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `shiny-too`           | promenade-bright       | night   |                                                                                             |                                      |
| ch5.opening `a-tussle-first`      | promenade-bright       | night   |                                                                                             |                                      |
| ch5.dojo `fly-with-me`            | promenade-garden       | night   |                                                                                             |                                      |
| ch5.dojo `night-light`            | promenade-garden (60%) | night   |                                                                                             |                                      |
| ch5.dojo `so-pretty`              | promenade-garden       | night   |                                                                                             |                                      |
| ch5.dojo `someone-in-the-pond`    | promenade-garden       | night   |                                                                                             |                                      |
| ch5.dojo `not-worried`            | promenade-garden       | night   |                                                                                             |                                      |
| ch5.pond `friend`                 | promenade-garden       | night   |                                                                                             |                                      |
| ch5.pond `lonely`                 | promenade-garden (60%) | night   |                                                                                             |                                      |
| ch5.pond `the-plan`               | promenade-garden       | night   |                                                                                             |                                      |
| ch5.pond `wall-of-light`          | promenade-garden       | night   |                                                                                             |                                      |
| ch5.pond `your-question`          | promenade-garden       | night   |                                                                                             |                                      |
| ch5.pond `ooh-a-mirror`           | promenade-garden       | night   |                                                                                             | `stepStone` 0.75 ×3                  |
| ch5.mirrors `rainbow`             | promenade-garden       | night   |                                                                                             |                                      |
| ch5.mirrors `hush`                | promenade-garden (70%) | night   |                                                                                             |                                      |
| ch5.mirrors `being-kind`          | promenade-garden       | night   | 4.4 on: Everybody saw, and nobody said a word.                                              |                                      |
| ch5.mirrors `street-is-full`      | promenade-bright       | night   |                                                                                             | `stepStone` 0.15 ×4                  |
| ch5.photo `autograph`             | promenade-bright       | night   |                                                                                             |                                      |
| ch5.photo `ta-daa`                | promenade-bright       | night   |                                                                                             |                                      |
| ch5.photo `one-photo`             | promenade-bright       | night   |                                                                                             |                                      |
| ch5.photo `the-flash`             | promenade-bright       | night   |                                                                                             |                                      |
| ch5.photo `last-one-standing`     | promenade-bright       | night   |                                                                                             | `stepPlanks` 0.15 ×3                 |
| ch5.picture `all-white`           | promenade-bright       | night   |                                                                                             |                                      |
| ch5.picture `thats-once`          | promenade-bright       | night   |                                                                                             |                                      |
| ch5.picture `doing-you`           | promenade-bright       | night   |                                                                                             |                                      |
| ch5.picture `an-echo-of-me`       | promenade-bright       | night   |                                                                                             |                                      |
| ch5.picture `they-pick-things-up` | promenade-garden       | night   |                                                                                             |                                      |
| ch5.court `yuzu`                  | promenade-garden       | night   |                                                                                             |                                      |
| ch5.court `twice-now`             | promenade-garden       | night   |                                                                                             |                                      |
| ch5.court `me-a-bit`              | promenade-garden       | night   |                                                                                             |                                      |
| ch5.court `duel-me`               | promenade-garden       | night   |                                                                                             |                                      |
| ch5.shade `bench`                 | promenade-shade        | night   |                                                                                             |                                      |
| ch5.shade `polished-daily`        | promenade-shade        | night   |                                                                                             |                                      |
| ch5.shade `a-smudge`              | promenade-shade (60%)  | night   |                                                                                             |                                      |
| ch5.shade `you-saw-it`            | promenade-shade        | night   |                                                                                             |                                      |
| ch5.shade `a-gray-one`            | promenade-shade        | night   |                                                                                             |                                      |
| ch5.shade `come-on`               | promenade-shade        | night   |                                                                                             | `touchDown` 1.92, `stepStone` 3.6 ×3 |
| ch5.doorstep `my-lens`            | promenade-bright       | night   |                                                                                             |                                      |
| ch5.doorstep `a-show`             | promenade-bright       | night   |                                                                                             |                                      |
| ch5.doorstep `how-many`           | promenade-bright       | night   |                                                                                             |                                      |
| ch5.window `a-deal`               | promenade-bright       | night   |                                                                                             |                                      |
| ch5.window `the-kingfisher`       | —                      | —       | **All of it.** The camera's own page: one clear lens, and only its sound.                   |                                      |
| ch5.window `obviously`            | promenade-bright (40%) | night   |                                                                                             |                                      |
| ch5.atrium `sir-gleam`            | sun-atrium             | night   |                                                                                             |                                      |
| ch5.atrium `it-sounded-sad`       | sun-atrium             | night   |                                                                                             | `stepStone` 1 ×9                     |
| ch5.atrium `no-shadows`           | sun-atrium             | night   |                                                                                             |                                      |
| ch5.atrium `very-warm`            | sun-atrium             | night   |                                                                                             |                                      |
| ch5.atrium `no-photos`            | sun-atrium             | night   |                                                                                             |                                      |
| ch5.atrium `turn-it-down`         | sun-atrium             | night   |                                                                                             |                                      |
| ch5.atrium `see-what`             | sun-atrium             | night   | 2.5–3.9: “…Nothing.” It is asked, and does not say.                                         | `stepStone` 0.25 ×3                  |
| ch5.atrium `focus`                | sun-atrium             | night   |                                                                                             |                                      |
| ch5.gray `dont-look`              | —                      | —       | **All of it.** The light goes down for the first time in weeks, and it asks nobody to look. |                                      |
| ch5.gray `if-anyone-saw`          | —                      | —       | **All of it.** It tells what it has hidden. Nobody moves.                                   |                                      |
| ch5.gray `turned-it-up`           | sun-atrium (50%)       | night   |                                                                                             |                                      |
| ch5.gray `favorite-rock`          | sun-atrium (60%)       | night   |                                                                                             |                                      |
| ch5.gray `still-here`             | sun-atrium             | night   | 0–4: It waits for them to leave.                                                            |                                      |
| ch5.gray `no-refunds`             | sun-atrium             | night   |                                                                                             |                                      |
| ch5.gray `something-sang`         | sun-atrium             | night   |                                                                                             |                                      |
| ch5.gray `up-to-no-good`          | sun-atrium             | night   |                                                                                             |                                      |
| ch5.gray `you-hid-too`            | sun-atrium             | night   |                                                                                             |                                      |
| ch5.gray `find-it`                | sun-atrium             | night   |                                                                                             |                                      |
| ch5.dusk `bedtime`                | promenade-dusk         | evening |                                                                                             |                                      |
| ch5.dusk `we-saw`                 | promenade-dusk (60%)   | evening |                                                                                             |                                      |
| ch5.dusk `ive-got-you`            | promenade-night (80%)  | night   |                                                                                             |                                      |
| ch5.dusk `same-polish`            | promenade-dusk         | evening |                                                                                             |                                      |
| ch5.dusk `thank-you`              | promenade-dusk (50%)   | evening |                                                                                             |                                      |
| ch5.dusk `one-photo-please`       | promenade-dusk         | evening |                                                                                             |                                      |
| ch5.dusk `the-photo`              | promenade-dusk         | evening |                                                                                             |                                      |
| ch5.dusk `note`                   | promenade-dusk         | evening |                                                                                             |                                      |
| ch5.dusk `note-back`              | —                      | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                     |                                      |
| ch5.dusk `in-the-dark`            | —                      | —       | **All of it.** In the dark there is only the small hum, for whoever listens.                |                                      |
| ch5.night `didnt-see`             | promenade-night        | night   |                                                                                             |                                      |
| ch5.night `up-there`              | promenade-night        | night   |                                                                                             |                                      |
| ch5.night `go-to-bed`             | promenade-night        | night   |                                                                                             |                                      |
| ch5.night `see-you`               | promenade-night        | night   |                                                                                             |                                      |
| ch5.night `call-me`               | promenade-night        | night   |                                                                                             | `stepStone` 0.35 ×4                  |
| ch5.night `all-by-itself`         | promenade-night (70%)  | night   |                                                                                             |                                      |
| ch5.night `home`                  | plaza-night            | night   |                                                                                             | `stepStone` 0.15 ×7                  |
| ch5.night `your-face`             | plaza-night            | night   | 2.7–4.4: It has your face. Then it is gone.                                                 |                                      |
| ch5.night `listening`             | plaza-night            | night   | 5.9 on: “To what?” So everybody listens.                                                    |                                      |
| ch5.night `looked-sad`            | plaza-night            | night   |                                                                                             |                                      |
| ch5.night `next`                  | —                      | —       | **All of it.** A shape in the dark: what comes next has no place yet.                       |                                      |

<!-- end ch5 -->

### Chapter 6, Candlewax Peaks

<!-- pages ch6 -->

| Page                            | Heard                 | Hour    | Silent, and why (s)                                                                       | New effects (s)      |
| ------------------------------- | --------------------- | ------- | ----------------------------------------------------------------------------------------- | -------------------- |
| ch6.opening `hum-so-far`        | —                     | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                   |                      |
| ch6.opening `previously`        | —                     | —       | **All of it.** A memory: only its words are heard.                                        |                      |
| ch6.opening `road-in`           | peaks-cold            | day     |                                                                                           |                      |
| ch6.opening `one-question`      | peaks-cold            | day     |                                                                                           |                      |
| ch6.opening `soup-kitchen`      | peaks-indoors         | day     |                                                                                           |                      |
| ch6.opening `keeper-person`     | peaks-indoors         | day     |                                                                                           |                      |
| ch6.opening `you-cant`          | peaks-cold            | day     |                                                                                           |                      |
| ch6.opening `our-keeper`        | peaks-cold            | day     |                                                                                           |                      |
| ch6.opening `no-fire`           | peaks-cold            | day     |                                                                                           |                      |
| ch6.opening `waxed-shut`        | peaks-cold            | day     |                                                                                           |                      |
| ch6.opening `woodpile`          | peaks-cold            | day     |                                                                                           |                      |
| ch6.opening `it-loves-that`     | peaks-cold            | day     |                                                                                           |                      |
| ch6.canyon `brave`              | sandstorm             | day     |                                                                                           |                      |
| ch6.canyon `very-brave`         | sandstorm             | day     |                                                                                           |                      |
| ch6.canyon `twelve`             | sandstorm             | day     |                                                                                           |                      |
| ch6.canyon `ember-rain`         | sandstorm             | day     |                                                                                           | `stepGround` 0.05 ×4 |
| ch6.canyon `two-echoes`         | sandstorm             | day     |                                                                                           |                      |
| ch6.wall `nice-dodging`         | sandstorm             | day     |                                                                                           |                      |
| ch6.wall `say-that`             | sandstorm             | day     |                                                                                           |                      |
| ch6.wall `past-us`              | sandstorm (60%)       | day     |                                                                                           |                      |
| ch6.wall `still-warm`           | sandstorm             | day     |                                                                                           |                      |
| ch6.wall `company`              | peaks-night (80%)     | night   |                                                                                           | `stepStone` 0.7 ×8   |
| ch6.wall `so-i-came`            | peaks-morning         | morning |                                                                                           |                      |
| ch6.wall `one-spot`             | peaks-morning         | morning |                                                                                           |                      |
| ch6.wall `it-knows`             | peaks-morning         | morning |                                                                                           | `stepStone` 0.05 ×4  |
| ch6.wall `five-embers`          | peaks-morning         | morning |                                                                                           |                      |
| ch6.wall `walk-with-me`         | peaks-morning         | morning |                                                                                           |                      |
| ch6.wishes `every-year`         | peaks-morning         | morning |                                                                                           |                      |
| ch6.wishes `granny-maple`       | peaks-morning         | morning |                                                                                           |                      |
| ch6.wishes `gently-now`         | peaks-morning         | morning |                                                                                           |                      |
| ch6.wishesSafe `all-safe`       | peaks-morning         | morning |                                                                                           |                      |
| ch6.wishesSafe `whose-it-is`    | peaks-morning (60%)   | morning |                                                                                           |                      |
| ch6.square `first-hearth`       | peaks-cold            | day     | 0–0.3: Nine cold hearths, and one ember going in.                                         |                      |
| ch6.square `first-bowl`         | peaks-hearth          | day     |                                                                                           | `stepStone` 1.75 ×4  |
| ch6.square `wax-melts`          | peaks-cold            | day     |                                                                                           |                      |
| ch6.square `with-me`            | peaks-cold            | day     |                                                                                           |                      |
| ch6.grove `one-a-day`           | peaks-grove           | day     |                                                                                           |                      |
| ch6.grove `forty-six`           | peaks-grove           | day     | 2.1–3.1: One is missing.                                                                  |                      |
| ch6.grove `a-dragon`            | peaks-grove           | day     |                                                                                           |                      |
| ch6.grove `playing-catch`       | peaks-grove           | day     |                                                                                           |                      |
| ch6.fortySeven `the-last-one`   | peaks-grove           | day     |                                                                                           |                      |
| ch6.fortySeven `you-just-did`   | peaks-grove           | day     |                                                                                           |                      |
| ch6.oldRing `festival-fire`     | peaks-cold            | day     |                                                                                           |                      |
| ch6.oldRing `held-the-string`   | peaks-cold (60%)      | day     |                                                                                           |                      |
| ch6.oldRing `this-year`         | peaks-cold (60%)      | day     |                                                                                           |                      |
| ch6.oldRing `one-warm-spot`     | peaks-cold            | day     |                                                                                           |                      |
| ch6.oldRing `only-fits-one`     | peaks-cold            | day     |                                                                                           |                      |
| ch6.oldRing `not-it`            | peaks-cold            | day     |                                                                                           |                      |
| ch6.ring `nine`                 | peaks-cold            | day     |                                                                                           |                      |
| ch6.ring `did-nine`             | peaks-cold            | day     |                                                                                           | `stepStone` 0.2 ×3   |
| ch6.ring `nine-more`            | peaks-cold            | day     |                                                                                           |                      |
| ch6.ring `on-the-stair`         | peaks-cold            | day     |                                                                                           |                      |
| ch6.ring `got-the-dive`         | peaks-cold            | day     |                                                                                           |                      |
| ch6.ring `you-take-this`        | peaks-cold            | day     |                                                                                           |                      |
| ch6.steps `proper-tussle`       | peaks-cold            | day     |                                                                                           |                      |
| ch6.steps `that-laugh`          | peaks-cold            | day     | 4 on: “So nobody asks.”                                                                   |                      |
| ch6.steps `so-we-ask`           | peaks-cold (40%)      | day     |                                                                                           |                      |
| ch6.steps `ask-first`           | peaks-cold            | day     |                                                                                           |                      |
| ch6.terrace `all-the-way-up`    | sky-terrace           | evening |                                                                                           |                      |
| ch6.terrace `where-it-hides`    | sky-terrace           | evening |                                                                                           |                      |
| ch6.terrace `make-you`          | sky-terrace (70%)     | evening |                                                                                           |                      |
| ch6.terrace `hide-in-the-sky`   | sky-terrace           | evening |                                                                                           |                      |
| ch6.terrace `your-flame`        | sky-terrace           | evening | 1.9–5.2: Somebody asked whether it is okay. It has to think.                              |                      |
| ch6.terrace `somewhere-warm`    | sky-terrace           | evening |                                                                                           |                      |
| ch6.terrace `three-braziers`    | sky-terrace           | evening |                                                                                           |                      |
| ch6.terrace `i-can-do-nine`     | sky-terrace           | evening |                                                                                           |                      |
| ch6.landing `t-twelve`          | sky-terrace-lit       | night   |                                                                                           |                      |
| ch6.landing `open-your-eyes`    | sky-terrace-lit       | night   |                                                                                           |                      |
| ch6.landing `nobody-move`       | sky-terrace-lit (60%) | night   |                                                                                           |                      |
| ch6.landing `its-shaking`       | sky-terrace-lit       | night   | 2.6 on: “Nobody even sneeze.”                                                             |                      |
| ch6.landing `comes-down`        | —                     | —       | **All of it.** It comes down, and everybody holds their breath: only the fires are heard. |                      |
| ch6.landing `didnt-go-out`      | —                     | —       | **All of it.** It waits to go out, and doesn't.                                           |                      |
| ch6.landing `no`                | —                     | —       | **All of it.** One word.                                                                  |                      |
| ch6.landing `up-again`          | sky-terrace-lit       | night   |                                                                                           |                      |
| ch6.landing `warm-here-now`     | sky-terrace-lit (70%) | night   |                                                                                           |                      |
| ch6.landing `the-string`        | sky-terrace-lit       | night   |                                                                                           |                      |
| ch6.landing `a-job-too`         | sky-terrace-lit       | night   |                                                                                           |                      |
| ch6.landing `not-telling`       | sky-terrace-lit       | night   |                                                                                           |                      |
| ch6.landing `more-string`       | sky-terrace-lit       | night   |                                                                                           |                      |
| ch6.landing `only-for-you`      | sky-terrace-lit (50%) | night   |                                                                                           |                      |
| ch6.landing `where-you-started` | —                     | —       | **All of it.** A whisper for one person: nobody else hears it, and nothing covers it.     |                      |
| ch6.festival `all-nine`         | festival              | night   |                                                                                           |                      |
| ch6.festival `youre-late`       | festival              | night   | 1.6 on: The whole village waits for the answer.                                           |                      |
| ch6.festival `it-is-now`        | festival              | night   | 0–0.9: The whole village waits for the answer.                                            |                      |
| ch6.festival `forty-eight`      | festival              | night   |                                                                                           |                      |
| ch6.festival `oldest-wish`      | festival              | night   |                                                                                           |                      |
| ch6.festival `done-with-it`     | festival              | night   |                                                                                           |                      |
| ch6.promise `ride-home`         | festival              | night   |                                                                                           |                      |
| ch6.promise `note-back`         | —                     | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                   |                      |
| ch6.promise `in-the-dark`       | —                     | —       | **All of it.** In the dark there is only the small hum, for whoever listens.              |                      |
| ch6.promise `dont-let-them`     | festival              | night   | 2.8 on: It whispers. The festival goes away.                                              |                      |
| ch6.promise `what-is-it`        | —                     | —       | **All of it.** Asked, and never answered.                                                 |                      |
| ch6.promise `argument`          | festival              | night   |                                                                                           |                      |
| ch6.promise `go-be-brave`       | festival              | night   |                                                                                           |                      |
| ch6.promise `next`              | —                     | —       | **All of it.** A shape in the dark: what comes next has no place yet.                     |                      |

<!-- end ch6 -->

### Chapter 7, Coilworks

<!-- pages ch7 -->

| Page                              | Heard                   | Hour    | Silent, and why (s)                                                                   | New effects (s) |
| --------------------------------- | ----------------------- | ------- | ------------------------------------------------------------------------------------- | --------------- |
| ch7.opening `hum-so-far`          | —                       | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.               |                 |
| ch7.opening `only-you`            | —                       | —       | **All of it.** A memory: only its words are heard.                                    |                 |
| ch7.opening `sky-fight`           | —                       | —       | **All of it.** A memory: only its words are heard.                                    |                 |
| ch7.opening `town`                | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `change-sides`        | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `rinse-hello`         | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `on-everything`       | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `laundry`             | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `off-key`             | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `way-up`              | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `thwack`              | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `let-go`              | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `let-go/1`            | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `stuck`               | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `who-leads`           | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `reply`               | coilworks-rain          | night   |                                                                                       |                 |
| ch7.opening `clingy`              | coilworks-rain          | night   |                                                                                       |                 |
| ch7.roof `good-tussle`            | coilworks-rain          | night   |                                                                                       |                 |
| ch7.roof `attached`               | coilworks-rain          | night   |                                                                                       |                 |
| ch7.roof `surge-coming`           | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `out`                  | coilworks-rain (60%)    | night   |                                                                                       |                 |
| ch7.listen `tug`                  | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `holding-on`           | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `no-idea`              | coilworks-rain (50%)    | night   |                                                                                       |                 |
| ch7.listen `on-the-transformer`   | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `on-the-transformer/1` | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `tufts`                | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `last-of-seven`        | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `two-short`            | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `missing-word`         | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `missing-word/1`       | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `to-the-tram`          | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `one-is-mine`          | coilworks-rain          | night   |                                                                                       |                 |
| ch7.listen `one-is-mine/1`        | coilworks-rain          | night   |                                                                                       |                 |
| ch7.tram `back-on-the-wire`       | coilworks-rain          | night   |                                                                                       |                 |
| ch7.tram `never-late`             | coilworks-rain          | night   |                                                                                       |                 |
| ch7.tram `arrives`                | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.tram `why-they-came`          | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.tram `asleep`                 | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.tram `find-it`                | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.tram `rail`                   | coilworks-rain          | night   |                                                                                       |                 |
| ch7.tram `secret`                 | —                       | —       | **All of it.** Everybody looks at you, and you know.                                  |                 |
| ch7.tram `being-weird`            | coilworks-indoors (50%) | night   |                                                                                       |                 |
| ch7.marks `end-of-the-line`       | coilworks-rain          | night   |                                                                                       |                 |
| ch7.marks `captain`               | coilworks-rain          | night   |                                                                                       |                 |
| ch7.marks `the-marks`             | coilworks-rain          | night   |                                                                                       |                 |
| ch7.marks `sproing`               | coilworks-rain          | night   |                                                                                       |                 |
| ch7.band `off-beat`               | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.band `off-beat/1`             | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.band `sound-check`            | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.band `eighth-chair`           | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.band `front-row`              | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.band `big-screen`             | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.bandAfter `one-chord`         | coilworks-indoors       | night   |                                                                                       |                 |
| ch7.yard `two-minutes`            | coilworks-rain          | night   |                                                                                       |                 |
| ch7.yard `shush`                  | coilworks-rain (60%)    | night   |                                                                                       |                 |
| ch7.yard `superpup`               | coilworks-rain          | night   |                                                                                       |                 |
| ch7.yard `catch`                  | magnet-yard-long-ago    | evening |                                                                                       |                 |
| ch7.yard `last-switch`            | coilworks-rain          | night   |                                                                                       |                 |
| ch7.yard `right-here`             | coilworks-rain          | night   |                                                                                       |                 |
| ch7.beat `a-beat`                 | ring-storm (70%)        | night   |                                                                                       |                 |
| ch7.beat `plan`                   | ring-storm              | night   |                                                                                       |                 |
| ch7.beat `the-climb`              | ring-storm              | night   |                                                                                       |                 |
| ch7.ring `top`                    | ring-storm              | night   |                                                                                       |                 |
| ch7.ring `visitors`               | ring-storm              | night   |                                                                                       |                 |
| ch7.ring `why-not-let-go`         | ring-storm (60%)        | night   |                                                                                       |                 |
| ch7.ring `we-know`                | ring-storm              | night   | 0.5–2.5: They both know it, and are too tired to say.                                 |                 |
| ch7.ring `tussle-first`           | ring-storm              | night   |                                                                                       |                 |
| ch7.ring `they-turn`              | ring-storm (80%)        | night   |                                                                                       |                 |
| ch7.answer `same-moment`          | —                       | —       | **All of it.** The two ring together, and the storm stops for it. No rain comes back. |                 |
| ch7.answer `heard-you`            | coilworks-clear (50%)   | night   |                                                                                       |                 |
| ch7.answer `not-apart`            | coilworks-clear         | night   |                                                                                       |                 |
| ch7.answer `rang-first`           | coilworks-clear         | night   |                                                                                       |                 |
| ch7.answer `rang-first/1`         | coilworks-clear         | night   |                                                                                       |                 |
| ch7.answer `good-here`            | coilworks-clear (60%)   | night   |                                                                                       |                 |
| ch7.answer `play-catch`           | coilworks-clear         | night   |                                                                                       |                 |
| ch7.answer `town-lit`             | coilworks-clear         | night   |                                                                                       |                 |
| ch7.answer `a-pair`               | coilworks-clear         | night   |                                                                                       |                 |
| ch7.lastNote `answering`          | coilworks-clear         | night   |                                                                                       |                 |
| ch7.lastNote `each-other`         | coilworks-clear         | night   |                                                                                       |                 |
| ch7.lastNote `each-other/1`       | coilworks-clear         | night   |                                                                                       |                 |
| ch7.lastNote `listen-now`         | coilworks-clear         | night   | 1.4 on: They are about to show what answered.                                         |                 |
| ch7.lastNote `note`               | coilworks-clear         | night   | 2.5 on: After the last note there should be nothing, and everybody is listening.      |                 |
| ch7.lastNote `note-back`          | —                       | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.               |                 |
| ch7.lastNote `in-the-dark`        | —                       | —       | **All of it.** In the dark there is only the small hum, for whoever listens.          |                 |
| ch7.lastNote `wasnt-it`           | —                       | —       | **All of it.** Something answered, and everybody up here holds still to hear it.      |                 |
| ch7.lastNote `the-wrong-note`     | coilworks-clear         | night   | 0–1.5: Nobody has breathed yet.                                                       |                 |
| ch7.lastNote `told-you`           | coilworks-clear         | night   |                                                                                       |                 |
| ch7.lastNote `told-you/1`         | —                       | —       | **All of it.** “…You.”                                                                |                 |
| ch7.lastNote `remember`           | —                       | —       | **All of it.** A memory: only its words are heard.                                    |                 |
| ch7.lastNote `go-back`            | coilworks-clear         | night   |                                                                                       |                 |
| ch7.lastNote `by-dawn`            | ring-dawn               | morning |                                                                                       |                 |
| ch7.lastNote `so-where`           | ring-dawn (80%)         | morning |                                                                                       |                 |
| ch7.lastNote `the-hunt`           | ring-dawn               | morning |                                                                                       |                 |
| ch7.lastNote `the-hunt/1`         | ring-dawn               | morning |                                                                                       |                 |
| ch7.lastNote `promise`            | ring-dawn               | morning |                                                                                       |                 |
| ch7.lastNote `promise/1`          | ring-dawn (40%)         | morning |                                                                                       |                 |
| ch7.lastNote `the-owl`            | ring-dawn               | morning |                                                                                       |                 |
| ch7.lastNote `the-owl/1`          | ring-dawn               | morning | 0 on: Mystowl sees everything, and does not say yes.                                  |                 |
| ch7.lastNote `all-started`        | —                       | —       | **All of it.** A map is no place: only the Hum is on it.                              |                 |
| ch7.lastNote `next`               | —                       | —       | **All of it.** In the dark there is only the small hum, for whoever listens.          |                 |

<!-- end ch7 -->

### The finale

<!-- pages c8 -->

| Page                           | Heard            | Hour    | Silent, and why (s)                                                                     | New effects (s)      |
| ------------------------------ | ---------------- | ------- | --------------------------------------------------------------------------------------- | -------------------- |
| c8.opening `hum-so-far`        | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                      |
| c8.opening `where-you-started` | —                | —       | **All of it.** A map is no place: only the Hum is on it.                                |                      |
| c8.opening `road`              | vale-night       | night   |                                                                                         | `stepGround` 0.6 ×9  |
| c8.opening `hello`             | vale-night       | night   |                                                                                         |                      |
| c8.opening `boulder`           | vale-night       | night   |                                                                                         |                      |
| c8.opening `sprout-down`       | vale-night (80%) | night   |                                                                                         |                      |
| c8.opening `echoes`            | vale-night       | night   |                                                                                         |                      |
| c8.tunnel `whispering`         | vale-night (60%) | night   |                                                                                         |                      |
| c8.tunnel `dig`                | vale-night       | night   |                                                                                         |                      |
| c8.tunnel `old-ones`           | roots            | night   |                                                                                         |                      |
| c8.tunnel `guarding`           | roots            | night   |                                                                                         |                      |
| c8.tunnel `guarding/1`         | roots            | night   |                                                                                         |                      |
| c8.reveal `first-tussle`       | roots            | night   |                                                                                         |                      |
| c8.reveal `come-out`           | roots            | night   | 1.8 on: The echo goes down the hall. Something down there heard it.                     |                      |
| c8.reveal `baby`               | —                | —       | **All of it.** Something small and frightened: the whole hunt stops at once.            |                      |
| c8.reveal `everybody`          | —                | —       | **All of it.** Eighteen of them, and it is a baby.                                      |                      |
| c8.reveal `scared-of-me`       | roots (40%)      | night   |                                                                                         |                      |
| c8.reveal `wrong-note`         | —                | —       | **All of it.** “That's all it ever was.”                                                |                      |
| c8.reveal `dont-snuff`         | roots            | night   |                                                                                         |                      |
| c8.reveal `mystowl`            | roots (40%)      | night   |                                                                                         |                      |
| c8.reveal `i-was-wrong`        | roots (40%)      | night   |                                                                                         |                      |
| c8.reveal `one-hoof`           | roots            | night   |                                                                                         |                      |
| c8.reveal `this-side`          | vale-night       | night   |                                                                                         |                      |
| c8.seed `sat-down`             | roots (40%)      | night   |                                                                                         |                      |
| c8.seed `up-already`           | roots            | night   |                                                                                         | `stepStone` 0.2 ×7   |
| c8.seed `you-planted-it`       | roots            | night   | 0–0.5: Everybody turns to look at one sloth.                                            |                      |
| c8.seed `day-we-met`           | —                | —       | **All of it.** A memory: only its words are heard.                                      |                      |
| c8.seed `wobble-stopped`       | roots            | night   |                                                                                         |                      |
| c8.seed `ask-the-gardener`     | roots            | night   |                                                                                         |                      |
| c8.seed `very-polite`          | roots            | night   |                                                                                         |                      |
| c8.seed `seven-names`          | —                | —       | **All of it.** Seven notes, one after another, and a gap at the end.                    |                      |
| c8.seed `sang-along`           | roots            | night   |                                                                                         |                      |
| c8.seed `seven-wobbled`        | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                      |
| c8.seed `tried-to-hush`        | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                      |
| c8.seed `seven-leaned-in`      | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                      |
| c8.seed `just-new`             | roots            | night   |                                                                                         |                      |
| c8.seed `seven-land`           | roots            | night   |                                                                                         |                      |
| c8.seed `holding-its-roof`     | roots (60%)      | night   |                                                                                         |                      |
| c8.seed `was-kicking`          | roots            | night   |                                                                                         |                      |
| c8.seed `small-light`          | roots (50%)      | night   |                                                                                         |                      |
| c8.seed `one-each`             | roots            | night   |                                                                                         |                      |
| c8.seed `walk-it-through`      | roots            | night   |                                                                                         |                      |
| c8.shy `deep-breath`           | —                | —       | **All of it.** Seven notes, then the gap they leave: it is asked to fill it, and can't. |                      |
| c8.shy `nobody-look`           | roots            | night   | 2.2 on: Nobody looks. Nobody makes a sound.                                             |                      |
| c8.shy `had-it-too`            | roots            | night   |                                                                                         |                      |
| c8.shy `scared-to-sing`        | roots            | night   |                                                                                         |                      |
| c8.shy `sniper-rule`           | roots            | night   |                                                                                         | `stepStone` 0.15 ×7  |
| c8.shy `ting`                  | —                | —       | **All of it.** “Aim, breathe, wait.”                                                    |                      |
| c8.shy `your-line`             | —                | —       | **All of it.** Everybody waits for one hello.                                           |                      |
| c8.bump `note`                 | —                | —       | **All of it.** Only the two of them, and what is heard there.                           |                      |
| c8.bump `dirt-in-my-eye`       | roots            | night   | 0–2.8: The note is still going round the hall.                                          |                      |
| c8.bump `what-do-we-call-it`   | roots            | night   |                                                                                         |                      |
| c8.bump `fan-fawn-fawnfare`    | roots            | night   |                                                                                         |                      |
| c8.bump `stopped-wincing`      | —                | —       | **All of it.** The first time anyone hears it: nothing beside it.                       |                      |
| c8.bump `stopped-wincing/1`    | coilworks-clear  | night   |                                                                                         |                      |
| c8.bump `a-draw`               | shore-tide-in    | day     |                                                                                         |                      |
| c8.bump `a-draw/1`             | roots            | night   |                                                                                         |                      |
| c8.bump `nobody-move`          | roots (60%)      | night   |                                                                                         |                      |
| c8.bump `two-notes-meet`       | roots (50%)      | night   |                                                                                         |                      |
| c8.bump `since-hello`          | roots (50%)      | night   |                                                                                         |                      |
| c8.evening `eight-jets`        | plaza-evening    | evening |                                                                                         |                      |
| c8.evening `the-bench`         | plaza-evening    | evening |                                                                                         |                      |
| c8.evening `was-i-wrong`       | plaza-evening    | evening |                                                                                         |                      |
| c8.evening `how-big`           | plaza-evening    | evening |                                                                                         |                      |
| c8.evening `wake-me`           | plaza-evening    | evening |                                                                                         |                      |
| c8.evening `everybody-visits`  | village-asleep   | morning |                                                                                         |                      |
| c8.evening `dont-knock`        | village-asleep   | morning |                                                                                         |                      |
| c8.evening `i-exit`            | village-asleep   | morning |                                                                                         |                      |
| c8.evening `just-off`          | village-asleep   | morning |                                                                                         |                      |
| c8.evening `roads-open`        | vale-day         | day     |                                                                                         |                      |
| c8.evening `good-at-waiting`   | canyon           | day     |                                                                                         | `stepGround` 0.25 ×7 |
| c8.evening `its-manners`       | plaza-evening    | evening |                                                                                         | `stepStone` 1.5 ×5   |
| c8.evening `hm`                | plaza-evening    | evening |                                                                                         |                      |
| c8.evening `the-title`         | plaza-evening    | evening | 1 on: The last thing heard in the story is its new note.                                |                      |

<!-- end c8 -->
