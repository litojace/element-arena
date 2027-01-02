# How the story's comics sound: a place behind every page

The owner, 27 Dec: "ko cần lồng tiếng cho cốt truyện đâu, t chỉ cần âm thanh khung cảnh phù hợp thôi, ví dụ cảnh có biển thì có tiếng biển ào ạc, cảnh đêm khuya thì có tiếng côn trùng hay gì đó kêu cho giống ... thêm sound effect phù hợp nữa cho đỡ nhàm chán."

So nobody speaks in the story. Each page sounds like its place, more of what it shows is heard, and some pages are silent on purpose. Only a comic has this: **a court never has a background sound** (CLAUDE.md, [docs/music.md](../music.md)), nor does a story stage.

**Approved by the owner, by ear, on 27 Dec 2026** ("Duyệt âm thanh truyện"), as they stand in 2.0 (#1946).
Later chapters follow the same levels and style without a new approval.

**Fewer sounds since 31 Dec 2026** (owner: "hiện tại âm thanh tùm lum quá rối"): a panel plays one sound, the one it is about, or none; a page turns without a sound, and a bubble pops only where it covers nothing; a place has no birds, gulls, frogs or drips of its own any more. No comic has music. What stays and why: [docs/story-audio](../story-audio/README.md).

**A page is quiet since 31 Dec 2026** (owner, of a clip with the meadow's birds and the night's insects behind it: "Sao tiếng gì giống chim kêu ở background vậy. Ồn và nhức đầu"): both recordings are gone, every place plays about 10 dB under the approved level, and nothing in one is left above 3 kHz.

**Crickets, and a crow, since then** (owner, 31 Dec, a little after 8:08 PM PT): "tiếng dế kêu côn trùng gì đó kêu nhỏ nhỏ trong background là hay được dùng cho đêm khuya mà khung cảnh có cây cối", and "tiếng chim kêu hay quạ kêu lúc rùng rợn kinh dị thì thường chỉ kêu vài tiếng là ok chứ ko có kêu liên tục". What tired the ear was calling that never stops.

**The places are heard, and what happens is too, since 31 Dec 2026, about 9:11 PM PT** (owner: "nếu ko làm nhạc nền cho truyện, thì làm nhẹ nhàng âm thanh thiên nhiên khung cảnh xung quanh mô phỏng đi ... nếu ở tập có biển thì có tiếng sóng ào ạt nhỏ ở background cho sống động"): the sea has waves again, and a picture of water, a fire or a full stand sounds like one. At about 9:26 PM PT: "chú ý làm trọn vẹn mấy cái âm thanh như vậy cho sinh động á. ráng làm giống nhất có thể và dài đúng thời gian cái chi tiết đó diễn ra" ([events.md](../story-audio/events.md)).

**Nothing runs on under a page any more, since 31 Dec 2026, about 10:28 PM PT** (the owner, about 10:28 PM PT, of a clip of three levels: "tiếng khung cảnh truyện nó còn cái tiếng gì nữa ồ ồ á là tiếng gì, nó kiểu lấn át tiếng chính". It was the wind, the leaves and the surf, which never rested, with their tops cut off: what was left from 200 Hz to 1 kHz was a roar). Every bed but the crickets was cut again, as single moments with quiet between them, and the place makes room for each sound of the page. Of the clip of these places, the owner had two remarks (the giggle on the beach, the crow too soft); with both done, 1 Jan 2027, just past midnight PT: "Tiếng ổn".

## The rules

1. **What the picture plainly shows, now and then, with quiet between:** a wave, a gust, drops, crackles. Two beds at most, and none where nothing in the picture sounds. **No animal goes on and on.** One is heard on a page that shows it making the sound, once and softly (the sheep that bleats in chapter 4's field), and in two more cases (owner, 31 Dec, below):
   - **Crickets** late at night, where the picture has trees or grass: three or four chirps, then 3.5 to 5 s of nothing, the loudest 23 dB under the clear sound of a panel, and nothing under them. Not in a street, indoors, on water or in the clouds.
   - **A bird or a crow** on an eerie page: two or three calls, once, then quiet, its first call 6 dB under a bubble's pop, so a phone's speaker carries it, and dull above 2.4 kHz (the maze in chapter 3, `stay-in-my-light`; the owner, 31 Dec, when it was 8.5 dB softer: "còn hơi nhỏ").
2. **Nothing runs on, and nothing roars.** Over -55 dBFS (200 Hz to 2 kHz) at most half the time, a gust or a rustle at most a quarter; cut below 450 to 600 Hz, with its air kept (`scripts/sounds/cut-story-beds.py`). **The page's own sounds lead:** a place is 15 dB or more under a bubble's pop at its loudest, and goes down 8 dB more under every pop, step and event, 80 ms down and 600 ms back (`UNDER_SOUND` in `comic-soundscape.ts`).
3. **It follows the story.** Pages in one place share one sound that never starts again. Another place, or another hour, fades in over 1.2 s. A bed two places share goes on through the change.
4. **The notes come first.** The Hum, the sour note, Acorn's "mm" and a Keeper's note carry the plot. The place drops 24 dB from 0.5 s before each until it has rung out (`clear` on the cue), stays down when another follows within 2.5 s, and comes back over 2.4 s, so it is never heard to pump. The beds hold nothing below 180 Hz, where the Hum lives, and no sound of a place is a note.
5. **Silence is written down,** with its reason: a hurt pause, a held breath, the moment before the Hum.
6. **It gives nothing away.** No place sounds different because of who is in it, so nothing points at the wrong note's owner or the eighth note before its page.
7. **What plainly happens is heard,** one thing at a time, at its frame and for as long as it lasts, on its level: a hit −29, a Keeper's note −30, any other −34, what goes on and on −40 (`story/comic/cues/rungs.ts`; loudest 50 ms in a phone's range). Quiet pages stay quiet.

## In the code

| What                                                      | Where                                                                                                 |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| The places: beds, hour                                    | `story/comic/soundscapes/places.ts`                                                                   |
| A backdrop's place, or its silence                        | `soundscapes/backdrops.ts`                                                                            |
| A page's own: another place, softer, a hush, more effects | `soundscapes/chapter-1.ts` to `chapter-7.ts`, `finale.ts`                                             |
| Following the reader                                      | `story/comic/comic-soundscape.ts`                                                                     |
| Playing and looping the beds                              | `sounds/sound-beds.ts`                                                                                |
| The recordings                                            | `sounds/files/story-beds.ts`, `story-foley.ts`, [CREDITS.md](../../apps/client/src/sounds/CREDITS.md) |

**A chapter that joins** needs a line in `backdrops.ts` for each new backdrop: chapters 3 to 7 and the finale have theirs already, and a sheet each, checked against their comics as they stood on `claude/story-all-trial` on 27 Dec. Their own notes then need `clear` on their cues (`answer`, `answerFar`, `twoThroats`, `eighthNote`, `fawnSits`, `heldDo` to `heldTi`, `sevenHeld`), or the test fails: how many ms the place gives way for. A panel in a chapter's file can also say `sound: { place, silent, soft, hush }` itself. `tests/unit/story-soundscapes.test.ts` fails for a page with neither a place nor a written silence. After a change, run `npx tsx scripts/sounds/soundscape-table.ts` for the tables below.

## The places

A bed's share is of its own level. Then the share of the time it is heard (over -55 dBFS, 200 Hz to 2 kHz), and its loudest 50 ms through a phone's range at the default slider, in dBFS.

<!-- places -->

| Place                | Hour    | Beds                      | Heard | Loudest, dB |
| -------------------- | ------- | ------------------------- | ----- | ----------- |
| vale-day             | day     | leaves 100%               | 20%   | -32.4       |
| village-asleep       | morning | leaves 80%                | 20%   | -34.4       |
| vale-evening         | evening | leaves 90%                | 21%   | -33.3       |
| well-runs-over       | evening | trickle 90%               | 40%   | -33.8       |
| vale-night           | night   | crickets 58%              | 3%    | -43.1       |
| well-night           | night   | —                         | —     | —           |
| under-the-vale       | day     | drips 80%                 | 3%    | -36.5       |
| high-stone           | day     | wind 100%                 | 20%   | -33.2       |
| among-columns        | day     | wind 80%                  | 19%   | -35.2       |
| canyon               | day     | wind 90%                  | 20%   | -34.1       |
| camp                 | day     | wind 80%                  | 19%   | -35.2       |
| coliseum-day         | day     | wind 80%                  | 19%   | -35.2       |
| coliseum-evening     | evening | wind 75%                  | 19%   | -35.7       |
| coliseum-full-late   | evening | crowd 80%                 | 27%   | -34.6       |
| coliseum-night       | night   | wind 70%                  | 19%   | -36.3       |
| coliseum-full        | day     | crowd 100%                | 28%   | -32.7       |
| shore-tide-out       | day     | surf 50%                  | 28%   | -38.3       |
| shore-tide-in        | day     | surf 100%                 | 37%   | -32.2       |
| reeds                | day     | leaves 70%<br>lap 60%     | 36%   | -35.4       |
| sea-temple           | day     | lap 90%                   | 34%   | -33.2       |
| harbor-evening       | evening | surf 90%                  | 38%   | -33.2       |
| sea-night            | night   | surf 85%                  | 37%   | -33.7       |
| gardens-night        | night   | leaves 80%                | 20%   | -34.4       |
| gardens-trees        | night   | crickets 58%              | 3%    | -43.1       |
| gardens-maze         | night   | —                         | —     | —           |
| gardens-lakeside     | night   | lap 60%                   | 29%   | -36.7       |
| gardens-landing      | night   | lap 90%                   | 31%   | -33.2       |
| teahouse             | night   | hearth 80%                | 14%   | -36.4       |
| workshop             | night   | —                         | —     | —           |
| lantern-yard         | night   | leaves 70%                | 16%   | -35.5       |
| heights-dusk         | evening | wind 80%                  | 19%   | -35.2       |
| heights-night        | night   | wind 60%                  | 18%   | -37.7       |
| heights-morning      | morning | wind 70%                  | 19%   | -36.3       |
| plaza-evening        | evening | trickle 90%               | 38%   | -33.8       |
| plaza-night          | night   | trickle 90%               | 39%   | -33.8       |
| promenade-bright     | night   | trickle 70%               | 30%   | -36         |
| promenade-garden     | night   | trickle 80%<br>leaves 50% | 47%   | -34.9       |
| promenade-shade      | night   | leaves 80%                | 19%   | -34.4       |
| sun-atrium           | night   | —                         | —     | —           |
| atrium-fountains     | night   | trickle 60%               | 25%   | -37.4       |
| promenade-dusk       | evening | leaves 80%                | 18%   | -34.4       |
| promenade-empty      | evening | trickle 60%               | 25%   | -37.4       |
| promenade-night      | night   | leaves 80%                | 20%   | -34.4       |
| peaks-cold           | day     | wind 100%                 | 20%   | -33.2       |
| peaks-indoors        | day     | —                         | —     | —           |
| sandstorm            | day     | storm 100%                | 42%   | -32.2       |
| peaks-night          | night   | wind 70%                  | 19%   | -36.3       |
| peaks-morning        | morning | wind 75%                  | 19%   | -35.7       |
| peaks-hearth         | day     | hearth 100%               | 15%   | -34.5       |
| peaks-grove          | day     | leaves 90%                | 21%   | -33.3       |
| sky-terrace          | evening | wind 90%                  | 20%   | -34.1       |
| sky-terrace-lit      | night   | hearth 80%                | 14%   | -36.4       |
| festival             | night   | crowd 60%<br>hearth 70%   | 36%   | -35         |
| coilworks-rain       | night   | rain 100%                 | 31%   | -33.6       |
| coilworks-indoors    | night   | rain 50%                  | 15%   | -39.7       |
| ring-storm           | night   | rain 80%<br>wind 70%      | 39%   | -35.6       |
| coilworks-clear      | night   | wind 70%                  | 19%   | -36.3       |
| magnet-yard-long-ago | evening | wind 70%                  | 19%   | -36.3       |
| ring-dawn            | morning | wind 70%                  | 19%   | -36.3       |
| roots                | night   | drips 80%                 | 3%    | -36.5       |

<!-- end places -->

## Levels

The sessions that made this can't hear it, so these are measurements, in Chromium, rendered offline through the game's own bed player and effects bus at the default slider (`scripts/sounds/measure-places.spec.ts`, which writes `places.levels.json`; `tests/unit/story-soundscapes.test.ts` holds them), through a phone's range.

| What                                                                            | dBFS               |
| ------------------------------------------------------------------------------- | ------------------ |
| The game's songs, on average, and at their loudest 50 ms                        | −36, −30 to −24    |
| A place at its loudest 50 ms                                                    | −40 to −32         |
| A place's highest peak, full range                                              | −20                |
| A bubble's pop, at its loudest                                                  | −26                |
| A panel's sound, loudest 50 ms: a hit, a Keeper's note, any other, what goes on | −29, −30, −34, −40 |
| "mm" (its level is the owner's, by ear, 22 Dec)                                 | −45                |
| The place under a note, at its loudest                                          | −65                |

A comic plays its places 9 dB under these (`PLACE_LEVEL` in `comic-soundscape.ts`), and 17 dB under them while the page plays a sound of its own.

So the notes stand 10 dB or more over the loudest moment of any place, and nothing clips. The beds follow the Effects slider and mute, and stop with the comic, a skip, and the app going to the background. Reduce motion keeps the sound; only the sound of a motion nobody is shown is left out.

### The seams

Most beds loop in a stretch of silence. Rain and the trickle go on, so their last 3 s fade into their first, and they loop from where their two ends agree best (`meeting_point` in `scripts/sounds/sound_cut.py`: AAC writes the same sound a little differently at each end). The change in spectrum from one 10 ms to the next at the seam, against every other moment of the loop (mean dB, 600 Hz to 6 kHz): rain 16.0 against a median of 7.1 and a most of 41.4 (a drop falls there), the trickle 6.6 against 6.1 and 9.9.

### Memory and loading

The eleven beds are 1.1 MB to download, mono at 32 kHz, 3.1 to 4.7 MB each once decoded. A comic loads only its own, after its effects, behind its cover, and the wait has the cap it had (3 s after the pictures). Most hold one or two (up to 8 MB); the most is `ch1.oneNight`, four (about 16 MB). They are let go when the comic closes. Nothing is fetched or decoded when due: a bed that isn't ready comes in when it is.

## The pages

"Heard" is the place, and how much of its level where the page asks for less. The effects are the new ones; those the chapters already had are in their files. Times are seconds from the panel's start.

### Chapter 1, Stonewool Vale

<!-- pages ch1 -->

| Page                            | Heard                  | Hour    | Silent, and why (s)                                                     | New effects (s)   |
| ------------------------------- | ---------------------- | ------- | ----------------------------------------------------------------------- | ----------------- |
| ch1.opening `road`              | vale-day               | day     |                                                                         |                   |
| ch1.opening `why`               | vale-day               | day     |                                                                         |                   |
| ch1.opening `wake`              | vale-day               | day     |                                                                         |                   |
| ch1.opening `burst`             | vale-day               | day     |                                                                         |                   |
| ch1.opening `reply`             | vale-day               | day     |                                                                         |                   |
| ch1.opening `rock`              | vale-day               | day     |                                                                         |                   |
| ch1.planA `feel-that`           | vale-day               | day     | 2.9–3.7: “Feel that?”: the Vale holds still for the Hum.                | `quakeFar` 3.75   |
| ch1.planA `the-hum`             | vale-day               | day     |                                                                         |                   |
| ch1.planA `it-naps`             | vale-day               | day     |                                                                         |                   |
| ch1.planA `every-morning`       | village-asleep (60%)   | morning |                                                                         |                   |
| ch1.planA `this-week`           | village-asleep (60%)   | morning |                                                                         |                   |
| ch1.planA `wonky`               | vale-day               | day     |                                                                         |                   |
| ch1.planA `bulldoze`            | vale-day               | day     |                                                                         |                   |
| ch1.planA `coming-with-me`      | vale-day               | day     |                                                                         |                   |
| ch1.planA `softly`              | village-asleep         | morning |                                                                         |                   |
| ch1.planA `echoes`              | under-the-vale         | day     |                                                                         |                   |
| ch1.planA `copy`                | under-the-vale         | day     |                                                                         |                   |
| ch1.planB `roof`                | under-the-vale         | day     |                                                                         |                   |
| ch1.planB `three-heads`         | village-asleep         | morning |                                                                         |                   |
| ch1.planB `over`                | village-asleep         | morning |                                                                         |                   |
| ch1.sprout `twelve-holes`       | among-columns          | day     |                                                                         |                   |
| ch1.sprout `pointing`           | among-columns          | day     |                                                                         | `leavesStir` 0.45 |
| ch1.sprout `probably`           | among-columns          | day     |                                                                         |                   |
| ch1.planC `top`                 | high-stone             | day     |                                                                         |                   |
| ch1.planC `four-seconds`        | high-stone             | day     |                                                                         |                   |
| ch1.planC `bottom`              | among-columns          | day     |                                                                         |                   |
| ch1.planC `scout`               | among-columns          | day     |                                                                         |                   |
| ch1.acorn `one-note`            | vale-day               | day     |                                                                         |                   |
| ch1.acorn `dry-well`            | vale-day               | day     | 1.9 on: It listens down the well. The well has never hummed back.       |                   |
| ch1.acorn `card`                | vale-day               | day     |                                                                         |                   |
| ch1.acorn `headbutts`           | vale-day               | day     |                                                                         |                   |
| ch1.acorn `for-them`            | vale-day               | day     |                                                                         |                   |
| ch1.acorn `stop`                | camp                   | day     |                                                                         |                   |
| ch1.acorn `i-am-here`           | camp                   | day     |                                                                         |                   |
| ch1.coach `echoes`              | camp                   | day     |                                                                         |                   |
| ch1.coach `still-ringing`       | vale-day               | day     |                                                                         |                   |
| ch1.rump `champion`             | camp                   | day     |                                                                         |                   |
| ch1.rump `the-other-me`         | camp                   | day     |                                                                         |                   |
| ch1.rumpWon `new-champion`      | camp                   | day     |                                                                         |                   |
| ch1.canyon `plan-c`             | canyon                 | day     |                                                                         | `patter` 2.2      |
| ch1.canyon `you-and-i`          | canyon                 | day     |                                                                         |                   |
| ch1.askWhy `gate-wins`          | canyon                 | day     |                                                                         |                   |
| ch1.askWhy `three-plans`        | canyon                 | day     |                                                                         |                   |
| ch1.askWhy `why`                | canyon                 | day     |                                                                         |                   |
| ch1.askWhy `holding`            | canyon (50%)           | day     |                                                                         |                   |
| ch1.askWhy `once-before`        | canyon (70%)           | day     |                                                                         |                   |
| ch1.askWhy `planted-what`       | canyon                 | day     |                                                                         |                   |
| ch1.knock `halt`                | canyon                 | day     |                                                                         |                   |
| ch1.knock `they-want-in`        | canyon                 | day     |                                                                         |                   |
| ch1.knockWon `gate-opens`       | canyon                 | day     |                                                                         | `gateRises` 1.3   |
| ch1.goAway `alone`              | coliseum-day           | day     |                                                                         | `quake` 2.35      |
| ch1.goAway `no`                 | coliseum-day           | day     | 2–3.4: “Go away.” …“No.”                                                |                   |
| ch1.goAway `hmph`               | coliseum-day           | day     |                                                                         |                   |
| ch1.goodWhile `holding-it`      | coliseum-day           | day     |                                                                         |                   |
| ch1.goodWhile `kept-away`       | coliseum-day           | day     |                                                                         | `patter` 2        |
| ch1.goodWhile `with-your-face`  | coliseum-day           | day     |                                                                         |                   |
| ch1.goodWhile `did-not-ask`     | coliseum-day           | day     | 1.7 on: “A mountain doesn't ask.” Nothing else is said, or heard.       |                   |
| ch1.goodWhile `then-dont`       | coliseum-day (60%)     | day     |                                                                         |                   |
| ch1.goodWhile `quiet`           | coliseum-evening       | evening |                                                                         | `sitDown` 2.15    |
| ch1.goodWhile `horns`           | coliseum-evening       | evening |                                                                         | `cardTurn` 0.3    |
| ch1.goodWhile `bonked-it-wrong` | coliseum-evening (60%) | evening |                                                                         |                   |
| ch1.goodWhile `never-me`        | coliseum-evening (60%) | evening | 0–1: It lets go: only the Hum is left.                                  |                   |
| ch1.goodWhile `tell-no-one`     | coliseum-evening       | evening |                                                                         |                   |
| ch1.oneNight `bonk`             | vale-day               | day     |                                                                         |                   |
| ch1.oneNight `in-tune`          | vale-day               | day     |                                                                         |                   |
| ch1.oneNight `gate-open`        | canyon                 | day     |                                                                         |                   |
| ch1.oneNight `everybody`        | coliseum-full          | day     |                                                                         |                   |
| ch1.oneNight `all-day-long`     | coliseum-full          | day     |                                                                         |                   |
| ch1.oneNight `all-day-long/1`   | coliseum-full-late     | evening |                                                                         |                   |
| ch1.oneNight `slipped`          | coliseum-evening       | evening |                                                                         | `quakeBig` 1.3    |
| ch1.oneNight `royal-order`      | vale-day               | day     |                                                                         |                   |
| ch1.oneNight `not-only-ours`    | well-runs-over         | evening |                                                                         |                   |
| ch1.oneNight `pop-up`           | well-runs-over         | evening |                                                                         |                   |
| ch1.oneNight `still-pointing`   | well-runs-over         | evening |                                                                         |                   |
| ch1.oneNight `follow-the-water` | well-runs-over         | evening |                                                                         |                   |
| ch1.oneNight `note-back`        | —                      | —       | **All of it.** The tally of the notes: only the Keeper's note is heard. |                   |
| ch1.oneNight `down-the-well`    | well-night             | night   | 1.9–2.9: The night waits with it for the well to answer.                |                   |
| ch1.oneNight `hummed-back`      | coliseum-night         | night   | 0–0.9: Cragmuff hears it before we do.                                  |                   |
| ch1.oneNight `next`             | —                      | —       | **All of it.** A shape in the dark: what comes next has no place yet.   |                   |

<!-- end ch1 -->

### Chapter 2, Pearlwater Shallows

<!-- pages ch2 -->

| Page                          | Heard               | Hour    | Silent, and why (s)                                                              | New effects (s) |
| ----------------------------- | ------------------- | ------- | -------------------------------------------------------------------------------- | --------------- |
| ch2.opening `hum-so-far`      | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.          |                 |
| ch2.opening `previously`      | —                   | —       | **All of it.** A memory: only what it remembers is heard, the water in the well. |                 |
| ch2.opening `flats`           | shore-tide-out      | day     |                                                                                  |                 |
| ch2.opening `tea-bell`        | shore-tide-out      | day     |                                                                                  |                 |
| ch2.opening `wobbling`        | shore-tide-out      | day     |                                                                                  |                 |
| ch2.opening `decree`          | shore-tide-in       | day     |                                                                                  |                 |
| ch2.opening `tidefin`         | shore-tide-in       | day     |                                                                                  |                 |
| ch2.opening `sulks`           | shore-tide-in       | day     |                                                                                  |                 |
| ch2.opening `reply`           | shore-tide-in (70%) | day     |                                                                                  |                 |
| ch2.opening `related`         | shore-tide-in       | day     |                                                                                  |                 |
| ch2.pearls `land-creature`    | shore-tide-out      | day     |                                                                                  |                 |
| ch2.pearls `echoes`           | shore-tide-out      | day     |                                                                                  |                 |
| ch2.pearls `my-line`          | shore-tide-out      | day     |                                                                                  |                 |
| ch2.pearls `marbles`          | shore-tide-out      | day     |                                                                                  |                 |
| ch2.wreck `all-of-them`       | shore-tide-out      | day     |                                                                                  |                 |
| ch2.wreck `the-wave`          | shore-tide-out      | day     |                                                                                  |                 |
| ch2.wreck `washed-up`         | shore-tide-in       | day     |                                                                                  |                 |
| ch2.wreck `the-scroll`        | shore-tide-in       | day     |                                                                                  |                 |
| ch2.wreck `obviously`         | shore-tide-in       | day     |                                                                                  |                 |
| ch2.wreck `riding-it`         | shore-tide-in       | day     |                                                                                  |                 |
| ch2.roof `fleet`              | shore-tide-out      | day     |                                                                                  |                 |
| ch2.roof `stowaways`          | shore-tide-out      | day     |                                                                                  |                 |
| ch2.roof `crew-list`          | shore-tide-out      | day     |                                                                                  |                 |
| ch2.roof-clear `clear`        | shore-tide-out      | day     |                                                                                  |                 |
| ch2.slide `made-a-slide`      | shore-tide-in       | day     |                                                                                  |                 |
| ch2.slide `again`             | shore-tide-in       | day     |                                                                                  |                 |
| ch2.rules `i-go-first`        | shore-tide-in       | day     |                                                                                  |                 |
| ch2.rules `the-rules`         | shore-tide-in       | day     |                                                                                  |                 |
| ch2.rules `one-more-in-line`  | shore-tide-in       | day     |                                                                                  |                 |
| ch2.ice `together`            | shore-tide-in       | day     |                                                                                  |                 |
| ch2.ice `the-way-down`        | shore-tide-in       | day     |                                                                                  |                 |
| ch2.ice `not-mean`            | reeds (80%)         | day     |                                                                                  |                 |
| ch2.ice `alone`               | reeds (50%)         | day     |                                                                                  |                 |
| ch2.reeds `snoring`           | reeds               | day     |                                                                                  |                 |
| ch2.reeds `the-note`          | reeds               | day     |                                                                                  | `cardTurn` 0.45 |
| ch2.reeds `things-grow`       | reeds               | day     |                                                                                  |                 |
| ch2.reeds `came-by-itself`    | reeds               | day     |                                                                                  |                 |
| ch2.came `eventually`         | reeds               | day     |                                                                                  |                 |
| ch2.stuck `my-face`           | reeds               | day     |                                                                                  |                 |
| ch2.stuck `watch`             | reeds               | day     |                                                                                  |                 |
| ch2.stuck `little-help`       | reeds               | day     |                                                                                  |                 |
| ch2.marsh `thanks`            | reeds               | day     |                                                                                  |                 |
| ch2.marsh `no`                | reeds               | day     |                                                                                  |                 |
| ch2.marsh `half-right`        | reeds               | day     |                                                                                  |                 |
| ch2.marsh `left-two`          | reeds               | day     |                                                                                  |                 |
| ch2.practice `the-road`       | shore-tide-in       | day     |                                                                                  |                 |
| ch2.practice `far-below`      | sea-temple          | day     |                                                                                  |                 |
| ch2.practice `deeper`         | sea-temple          | day     |                                                                                  |                 |
| ch2.practice `nobody-laugh`   | sea-temple          | day     | 1.5–3.2: Three faces trying not to laugh.                                        |                 |
| ch2.idol `halt`               | sea-temple          | day     |                                                                                  |                 |
| ch2.idol `familiar`           | sea-temple          | day     |                                                                                  |                 |
| ch2.idol `not-related`        | sea-temple          | day     | 1 on: It looks at them. Nobody blinks.                                           |                 |
| ch2.idol `my-waves`           | sea-temple          | day     |                                                                                  |                 |
| ch2.ending `everybody-leaves` | —                   | —       | **All of it.** The tide is out, and it has taken its sound with it.              |                 |
| ch2.ending `send-them-away`   | —                   | —       | **All of it.** Tidelotl alone: the sea it sent away is not heard.                |                 |
| ch2.ending `nobody-left`      | shore-tide-in       | day     |                                                                                  |                 |
| ch2.ending `sorry`            | shore-tide-in (70%) | day     |                                                                                  |                 |
| ch2.ending `what-is-it`       | shore-tide-in       | day     |                                                                                  |                 |
| ch2.ending `not-the-sea`      | shore-tide-in       | day     |                                                                                  |                 |
| ch2.ending `one-more-go`      | shore-tide-in       | day     |                                                                                  |                 |
| ch2.ending `on-time`          | harbor-evening      | evening |                                                                                  |                 |
| ch2.ending `note-back`        | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.          |                 |
| ch2.ending `in-the-dark`      | —                   | —       | **All of it.** In the dark there is only the small hum, for whoever listens.     |                 |
| ch2.ending `bottle`           | sea-night           | night   |                                                                                  |                 |
| ch2.ending `note-to-self`     | sea-night           | night   |                                                                                  |                 |
| ch2.ending `what-gardener`    | sea-night           | night   |                                                                                  |                 |
| ch2.ending `easy`             | sea-night           | night   |                                                                                  |                 |
| ch2.ending `went-dark`        | sea-night           | night   | 3–4.3: The last lantern goes: the night listens.                                 |                 |
| ch2.ending `who-stays`        | sea-night           | night   |                                                                                  |                 |
| ch2.ending `come-back`        | sea-night           | night   |                                                                                  |                 |
| ch2.ending `coming`           | sea-night (60%)     | night   |                                                                                  |                 |
| ch2.ending `next`             | —                   | —       | **All of it.** A shape in the dark: what comes next has no place yet.            |                 |

<!-- end ch2 -->

### Chapter 3, Inkwell Gardens

<!-- pages ch3 -->

| Page                             | Heard               | Hour  | Silent, and why (s)                                                          | New effects (s) |
| -------------------------------- | ------------------- | ----- | ---------------------------------------------------------------------------- | --------------- |
| ch3.opening `hum-so-far`         | —                   | —     | **All of it.** The tally of the notes: only the Keeper's note is heard.      |                 |
| ch3.opening `previously`         | —                   | —     | **All of it.** A memory: only its words are heard.                           |                 |
| ch3.opening `gardens`            | gardens-landing     | night |                                                                              |                 |
| ch3.opening `last-flame`         | gardens-lakeside    | night | 0.7–1.8: The last flame goes out, and the dark comes in.                     |                 |
| ch3.opening `boo`                | gardens-trees       | night | 0–0.55: Something is about to jump out.                                      |                 |
| ch3.opening `well`               | gardens-trees       | night |                                                                              |                 |
| ch3.opening `after-terrifying`   | gardens-trees       | night |                                                                              |                 |
| ch3.opening `after-aww`          | gardens-trees       | night |                                                                              |                 |
| ch3.row `okay`                   | gardens-trees       | night |                                                                              |                 |
| ch3.row `just-one-cat`           | gardens-trees       | night |                                                                              |                 |
| ch3.row `wrong-door`             | gardens-night       | night |                                                                              |                 |
| ch3.row `swapped-faces`          | gardens-trees       | night |                                                                              |                 |
| ch3.row `win-them-back`          | gardens-trees       | night |                                                                              |                 |
| ch3.gardener `one-in-the-maze`   | gardens-trees       | night |                                                                              |                 |
| ch3.gardener `stay-in-my-light`  | gardens-maze        | night |                                                                              | `farCrow` 1.1   |
| ch3.gardener `under-a-cat`       | gardens-trees       | night |                                                                              |                 |
| ch3.gardener `i-do-hedges`       | gardens-trees       | night |                                                                              |                 |
| ch3.gardener `its-favorite`      | gardens-trees       | night |                                                                              |                 |
| ch3.maze `smudging`              | gardens-trees       | night |                                                                              |                 |
| ch3.maze `up-on-the-roofs`       | gardens-trees       | night |                                                                              |                 |
| ch3.maze `echoes-on-the-roof`    | gardens-trees       | night |                                                                              |                 |
| ch3.wick `lamplighter`           | gardens-night (70%) | night |                                                                              |                 |
| ch3.wick `lit-window`            | gardens-night       | night |                                                                              |                 |
| ch3.wick-lit `catches`           | gardens-night       | night |                                                                              |                 |
| ch3.teahouse `no-luck`           | gardens-trees       | night |                                                                              |                 |
| ch3.teahouse `lost-ones`         | teahouse            | night |                                                                              |                 |
| ch3.teahouse `spoilers`          | teahouse            | night |                                                                              |                 |
| ch3.teahouse `hush`              | teahouse            | night |                                                                              |                 |
| ch3.teahouse `quietly`           | teahouse            | night |                                                                              |                 |
| ch3.hint `bring-a-light`         | teahouse (60%)      | night |                                                                              |                 |
| ch3.workshop `left-behind`       | workshop            | night |                                                                              |                 |
| ch3.workshop `a-tussle`          | workshop            | night |                                                                              |                 |
| ch3.back-on `a-little-crooked`   | workshop            | night |                                                                              |                 |
| ch3.back-on `a-little-crooked/1` | workshop            | night |                                                                              |                 |
| ch3.roof `properly`              | workshop (70%)      | night |                                                                              |                 |
| ch3.roof `its-best-boo`          | workshop            | night |                                                                              |                 |
| ch3.roof `after-aaah`            | workshop            | night |                                                                              |                 |
| ch3.roof `after-aah`             | workshop            | night |                                                                              |                 |
| ch3.roof `lost-once`             | gardens-trees       | night |                                                                              |                 |
| ch3.roof `the-lost-one`          | gardens-trees (50%) | night |                                                                              |                 |
| ch3.roof `after-found`           | —                   | —     | **All of it.** “…Oh.” Nothing else needs to be heard.                        |                 |
| ch3.roof `after-scary`           | gardens-trees       | night |                                                                              |                 |
| ch3.gate `where-it-began`        | gardens-night       | night |                                                                              |                 |
| ch3.gate `it-is-scary`           | gardens-night (60%) | night |                                                                              |                 |
| ch3.gate `it-grew-hands`         | gardens-night (60%) | night |                                                                              |                 |
| ch3.gate `ill-hold-the-lantern`  | gardens-night       | night |                                                                              |                 |
| ch3.gate-held `the-whole-time`   | gardens-night       | night |                                                                              |                 |
| ch3.yard `welcome`               | lantern-yard        | night |                                                                              |                 |
| ch3.yard `shine-the-light`       | lantern-yard (50%)  | night |                                                                              |                 |
| ch3.yard `boo`                   | lantern-yard        | night | 0–1.9: A yard full of cats, deciding.                                        |                 |
| ch3.shadow `which-one`           | —                   | —     | **All of it.** One small voice, after all that purring.                      |                 |
| ch3.shadow `a-spare-me`          | lantern-yard (50%)  | night |                                                                              |                 |
| ch3.shadow `thats-you`           | lantern-yard (70%)  | night |                                                                              |                 |
| ch3.shadow `eyes-everywhere`     | lantern-yard        | night |                                                                              |                 |
| ch3.shadow `hides-better`        | lantern-yard        | night |                                                                              |                 |
| ch3.shadow `no-need-to-hide`     | lantern-yard        | night |                                                                              |                 |
| ch3.shadow `one-inkpurr`         | lantern-yard (70%)  | night |                                                                              |                 |
| ch3.shadow `mi`                  | gardens-lakeside    | night |                                                                              |                 |
| ch3.shadow `note-back`           | —                   | —     | **All of it.** The tally of the notes: only the Keeper's note is heard.      |                 |
| ch3.shadow `in-the-dark`         | —                   | —     | **All of it.** In the dark there is only the small hum, for whoever listens. |                 |
| ch3.boat `it-waited`             | gardens-landing     | night |                                                                              |                 |
| ch3.boat `the-other-oar`         | gardens-landing     | night |                                                                              |                 |
| ch3.boat `a-gardener`            | gardens-landing     | night |                                                                              |                 |
| ch3.boat `keep-looking`          | gardens-landing     | night |                                                                              |                 |
| ch3.yawn `alone`                 | teahouse (60%)      | night |                                                                              |                 |
| ch3.yawn `in-its-cup`            | —                   | —     | **All of it.** The picture is the inside of a cup: the room goes away.       |                 |
| ch3.yawn `in-its-cup/1`          | teahouse            | night |                                                                              |                 |
| ch3.yawn `not-yet`               | —                   | —     | **All of it.** The picture is the inside of a cup: the room goes away.       |                 |
| ch3.yawn `not-yet/1`             | teahouse            | night |                                                                              |                 |
| ch3.yawn `nobody-finished`       | gardens-night       | night |                                                                              |                 |
| ch3.yawn `next`                  | —                   | —     | **All of it.** A shape in the dark: what comes next has no place yet.        |                 |

<!-- end ch3 -->

### Chapter 4, Dozy Heights

<!-- pages ch4 -->

| Page                           | Heard               | Hour    | Silent, and why (s)                                                                      | New effects (s) |
| ------------------------------ | ------------------- | ------- | ---------------------------------------------------------------------------------------- | --------------- |
| ch4.opening `hum-so-far`       | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                  |                 |
| ch4.opening `previously`       | —                   | —       | **All of it.** A memory: only its words are heard.                                       |                 |
| ch4.opening `arrival`          | heights-dusk        | evening |                                                                                          |                 |
| ch4.opening `deck`             | heights-dusk        | evening |                                                                                          |                 |
| ch4.opening `thats-skye`       | heights-dusk        | evening |                                                                                          |                 |
| ch4.opening `logbook`          | —                   | —       | **All of it.** A shape in the dark: what comes next has no place yet.                    |                 |
| ch4.opening `not-asleep`       | heights-dusk        | evening |                                                                                          |                 |
| ch4.opening `it-yawned`        | heights-dusk        | evening |                                                                                          |                 |
| ch4.opening `go-up`            | heights-dusk        | evening |                                                                                          |                 |
| ch4.opening `last-word`        | heights-dusk (50%)  | evening |                                                                                          |                 |
| ch4.opening `know-the-way`     | heights-dusk        | evening |                                                                                          |                 |
| ch4.opening `catch-me`         | heights-dusk        | evening |                                                                                          |                 |
| ch4.roof `it-leaked`           | heights-dusk        | evening |                                                                                          |                 |
| ch4.roof `its-dream`           | heights-dusk        | evening |                                                                                          |                 |
| ch4.roof `on-the-bridge`       | heights-dusk        | evening |                                                                                          |                 |
| ch4.field `zest-won`           | heights-dusk        | evening |                                                                                          |                 |
| ch4.field `lost-count`         | heights-dusk        | evening |                                                                                          |                 |
| ch4.field `in-we-go`           | heights-dusk        | evening |                                                                                          |                 |
| ch4.captain `small-again`      | heights-dusk        | evening |                                                                                          |                 |
| ch4.captain `on-you-in-three`  | heights-dusk        | evening |                                                                                          |                 |
| ch4.captain `keep-moving`      | heights-dusk        | evening |                                                                                          |                 |
| ch4.edge `dont-look-down`      | heights-dusk        | evening |                                                                                          |                 |
| ch4.edge `bring-them-back`     | heights-dusk        | evening |                                                                                          |                 |
| ch4.back-again `all-five`      | heights-dusk        | evening |                                                                                          |                 |
| ch4.dome `nebula-slept`        | heights-dusk        | evening |                                                                                          |                 |
| ch4.dome `nice-view`           | heights-dusk        | evening |                                                                                          |                 |
| ch4.dome `in-the-eyepiece`     | —                   | —       | **All of it.** The picture is what the telescope sees: the place it stands in goes away. |                 |
| ch4.dome `anyway`              | heights-dusk        | evening |                                                                                          |                 |
| ch4.dome `prove-me-wrong`      | heights-dusk        | evening |                                                                                          |                 |
| ch4.bridge `didnt-see`         | heights-night (70%) | night   |                                                                                          |                 |
| ch4.bridge `zzz`               | heights-night       | night   |                                                                                          |                 |
| ch4.bridge `do-it-wrong`       | heights-night       | night   |                                                                                          |                 |
| ch4.bridge `go-and-ask`        | heights-night       | night   |                                                                                          |                 |
| ch4.bridge `home`              | heights-night       | night   |                                                                                          |                 |
| ch4.bridge `sit-still`         | heights-night (60%) | night   |                                                                                          |                 |
| ch4.bridge `to-make-mochi`     | heights-night       | night   |                                                                                          |                 |
| ch4.bridge `guard-my-mortar`   | heights-night       | night   |                                                                                          |                 |
| ch4.bridge `they-smelled-it`   | heights-night       | night   |                                                                                          |                 |
| ch4.nest `done`                | heights-morning     | morning |                                                                                          |                 |
| ch4.nest `one-more`            | heights-night       | night   |                                                                                          |                 |
| ch4.nest `get-out`             | heights-night (60%) | night   |                                                                                          |                 |
| ch4.nest `the-dreamer`         | heights-night (70%) | night   |                                                                                          |                 |
| ch4.nest `just-keep-going`     | heights-night       | night   |                                                                                          |                 |
| ch4.morning `first-light`      | heights-morning     | morning |                                                                                          |                 |
| ch4.morning `got-out`          | heights-morning     | morning |                                                                                          |                 |
| ch4.morning `try-this`         | heights-morning     | morning |                                                                                          |                 |
| ch4.morning `just-nice`        | heights-morning     | morning |                                                                                          |                 |
| ch4.morning `cant-shake`       | heights-morning     | morning | 2.2 on: “Loud. Wrong.” The morning stops for it.                                         |                 |
| ch4.morning `it-hid`           | —                   | —       | **All of it.** What hid is still out there: nothing covers the line.                     |                 |
| ch4.morning `smelled-mochi`    | heights-morning     | morning |                                                                                          |                 |
| ch4.morning `in-shifts`        | heights-morning     | morning |                                                                                          |                 |
| ch4.morning `the-note`         | heights-morning     | morning |                                                                                          |                 |
| ch4.morning `note-back`        | —                   | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                  |                 |
| ch4.morning `finished-boo`     | gardens-night       | night   |                                                                                          |                 |
| ch4.evening `not-the-mountain` | heights-night       | night   |                                                                                          |                 |
| ch4.evening `not-the-sea`      | heights-night       | night   |                                                                                          |                 |
| ch4.evening `hides-better`     | heights-night       | night   |                                                                                          |                 |
| ch4.evening `in-my-mouth`      | heights-night       | night   |                                                                                          |                 |
| ch4.evening `not-a-keeper`     | heights-night       | night   |                                                                                          |                 |
| ch4.evening `hear-nothing`     | heights-night       | night   | 2.6 on: “And hear nothing”: this is what that would be.                                  |                 |
| ch4.evening `nothing-at-all`   | —                   | —       | **All of it.** Nothing. At all.                                                          |                 |
| ch4.evening `we-find-it`       | heights-night       | night   |                                                                                          |                 |
| ch4.evening `every-song`       | heights-night       | night   |                                                                                          |                 |
| ch4.evening `the-wrong-note`   | heights-night (40%) | night   |                                                                                          |                 |
| ch4.evening `are-you-in`       | heights-night       | night   | 1.2–3.4: Mystowl takes too long to answer.                                               |                 |
| ch4.evening `nobodys-slept`    | heights-night       | night   |                                                                                          |                 |
| ch4.evening `midnight-sun`     | heights-night       | night   |                                                                                          |                 |
| ch4.evening `in-the-dark`      | —                   | —       | **All of it.** In the dark there is only the small hum, for whoever listens.             |                 |
| ch4.evening `missed-a-beat`    | plaza-evening       | evening |                                                                                          |                 |
| ch4.evening `next`             | —                   | —       | **All of it.** A shape in the dark: what comes next has no place yet.                    |                 |

<!-- end ch4 -->

### Chapter 5, Prism Promenade

<!-- pages ch5 -->

| Page                              | Heard                  | Hour    | Silent, and why (s)                                                                         | New effects (s) |
| --------------------------------- | ---------------------- | ------- | ------------------------------------------------------------------------------------------- | --------------- |
| ch5.opening `hum-so-far`          | —                      | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                     |                 |
| ch5.opening `previously`          | —                      | —       | **All of it.** A memory: only its words are heard.                                          |                 |
| ch5.opening `midnight`            | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `welcome`             | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `sunglasses`          | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `ask-the-light`       | promenade-bright (80%) | night   |                                                                                             |                 |
| ch5.opening `at-your-speed`       | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `madame-sunny`        | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `nobody-knows-why`    | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `a-lamp`              | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `your-reply`          | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `shiny-too`           | promenade-bright       | night   |                                                                                             |                 |
| ch5.opening `a-tussle-first`      | promenade-bright       | night   |                                                                                             |                 |
| ch5.dojo `fly-with-me`            | promenade-garden       | night   |                                                                                             |                 |
| ch5.dojo `night-light`            | promenade-garden (60%) | night   |                                                                                             |                 |
| ch5.dojo `so-pretty`              | promenade-garden       | night   |                                                                                             |                 |
| ch5.dojo `someone-in-the-pond`    | promenade-garden       | night   |                                                                                             |                 |
| ch5.dojo `not-worried`            | promenade-garden       | night   |                                                                                             |                 |
| ch5.pond `friend`                 | promenade-garden       | night   |                                                                                             |                 |
| ch5.pond `lonely`                 | promenade-garden (60%) | night   |                                                                                             |                 |
| ch5.pond `the-plan`               | promenade-garden       | night   |                                                                                             |                 |
| ch5.pond `wall-of-light`          | promenade-garden       | night   |                                                                                             |                 |
| ch5.pond `your-question`          | promenade-garden       | night   |                                                                                             |                 |
| ch5.pond `ooh-a-mirror`           | promenade-garden       | night   |                                                                                             |                 |
| ch5.mirrors `rainbow`             | promenade-garden       | night   |                                                                                             |                 |
| ch5.mirrors `hush`                | promenade-garden (70%) | night   |                                                                                             |                 |
| ch5.mirrors `being-kind`          | promenade-garden       | night   | 4.4 on: Everybody saw, and nobody said a word.                                              |                 |
| ch5.mirrors `street-is-full`      | promenade-bright       | night   |                                                                                             |                 |
| ch5.photo `autograph`             | promenade-bright       | night   |                                                                                             |                 |
| ch5.photo `ta-daa`                | promenade-bright       | night   |                                                                                             |                 |
| ch5.photo `one-photo`             | promenade-bright       | night   |                                                                                             |                 |
| ch5.photo `the-flash`             | promenade-bright       | night   |                                                                                             |                 |
| ch5.photo `last-one-standing`     | promenade-bright       | night   |                                                                                             |                 |
| ch5.picture `all-white`           | promenade-bright       | night   |                                                                                             |                 |
| ch5.picture `thats-once`          | promenade-bright       | night   |                                                                                             |                 |
| ch5.picture `doing-you`           | promenade-bright       | night   |                                                                                             |                 |
| ch5.picture `an-echo-of-me`       | promenade-bright       | night   |                                                                                             |                 |
| ch5.picture `they-pick-things-up` | promenade-shade        | night   |                                                                                             |                 |
| ch5.court `yuzu`                  | promenade-shade        | night   |                                                                                             |                 |
| ch5.court `twice-now`             | promenade-shade        | night   |                                                                                             |                 |
| ch5.court `main-character`        | promenade-shade        | night   |                                                                                             |                 |
| ch5.court `me-a-bit`              | promenade-shade        | night   |                                                                                             |                 |
| ch5.court `duel-me`               | promenade-shade        | night   |                                                                                             |                 |
| ch5.shade `bench`                 | promenade-shade        | night   |                                                                                             |                 |
| ch5.shade `polished-daily`        | promenade-shade        | night   |                                                                                             |                 |
| ch5.shade `a-smudge`              | promenade-shade (60%)  | night   |                                                                                             |                 |
| ch5.shade `you-saw-it`            | promenade-shade        | night   |                                                                                             |                 |
| ch5.shade `a-gray-one`            | promenade-shade        | night   |                                                                                             |                 |
| ch5.shade `come-on`               | promenade-shade        | night   |                                                                                             |                 |
| ch5.doorstep `my-lens`            | promenade-bright       | night   |                                                                                             |                 |
| ch5.doorstep `a-show`             | promenade-bright       | night   |                                                                                             |                 |
| ch5.doorstep `how-many`           | promenade-bright       | night   |                                                                                             |                 |
| ch5.window `a-deal`               | promenade-bright       | night   |                                                                                             |                 |
| ch5.window `the-kingfisher`       | —                      | —       | **All of it.** The camera's own page: one clear lens, and only its sound.                   |                 |
| ch5.window `obviously`            | promenade-bright (40%) | night   |                                                                                             |                 |
| ch5.atrium `sir-gleam`            | sun-atrium             | night   |                                                                                             |                 |
| ch5.atrium `it-sounded-sad`       | sun-atrium             | night   |                                                                                             |                 |
| ch5.atrium `no-shadows`           | atrium-fountains       | night   |                                                                                             |                 |
| ch5.atrium `very-warm`            | atrium-fountains       | night   |                                                                                             |                 |
| ch5.atrium `no-photos`            | atrium-fountains       | night   |                                                                                             |                 |
| ch5.atrium `turn-it-down`         | atrium-fountains       | night   |                                                                                             |                 |
| ch5.atrium `see-what`             | atrium-fountains       | night   | 2.5–3.9: “…Nothing.” It is asked, and does not say.                                         |                 |
| ch5.atrium `focus`                | atrium-fountains       | night   |                                                                                             |                 |
| ch5.gray `dont-look`              | —                      | —       | **All of it.** The light goes down for the first time in weeks, and it asks nobody to look. |                 |
| ch5.gray `if-anyone-saw`          | —                      | —       | **All of it.** It tells what it has hidden. Nobody moves.                                   |                 |
| ch5.gray `turned-it-up`           | atrium-fountains (50%) | night   |                                                                                             |                 |
| ch5.gray `favorite-rock`          | atrium-fountains (60%) | night   |                                                                                             |                 |
| ch5.gray `still-here`             | atrium-fountains       | night   | 0–4: It waits for them to leave.                                                            |                 |
| ch5.gray `no-refunds`             | atrium-fountains       | night   |                                                                                             |                 |
| ch5.gray `something-sang`         | atrium-fountains       | night   |                                                                                             |                 |
| ch5.gray `up-to-no-good`          | atrium-fountains       | night   |                                                                                             |                 |
| ch5.gray `you-hid-too`            | atrium-fountains       | night   |                                                                                             |                 |
| ch5.gray `find-it`                | atrium-fountains       | night   |                                                                                             |                 |
| ch5.dusk `bedtime`                | promenade-empty        | evening |                                                                                             |                 |
| ch5.dusk `we-saw`                 | promenade-dusk (60%)   | evening |                                                                                             |                 |
| ch5.dusk `ive-got-you`            | promenade-night (80%)  | night   |                                                                                             |                 |
| ch5.dusk `same-polish`            | promenade-dusk         | evening |                                                                                             |                 |
| ch5.dusk `thank-you`              | promenade-dusk (50%)   | evening |                                                                                             |                 |
| ch5.dusk `one-photo-please`       | promenade-dusk         | evening |                                                                                             |                 |
| ch5.dusk `the-photo`              | promenade-dusk         | evening |                                                                                             |                 |
| ch5.dusk `note`                   | promenade-empty        | evening |                                                                                             |                 |
| ch5.dusk `note-back`              | —                      | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                     |                 |
| ch5.dusk `in-the-dark`            | —                      | —       | **All of it.** In the dark there is only the small hum, for whoever listens.                |                 |
| ch5.night `didnt-see`             | promenade-night        | night   |                                                                                             |                 |
| ch5.night `up-there`              | promenade-night        | night   |                                                                                             |                 |
| ch5.night `go-to-bed`             | promenade-night        | night   |                                                                                             |                 |
| ch5.night `see-you`               | promenade-night        | night   |                                                                                             |                 |
| ch5.night `call-me`               | promenade-night        | night   |                                                                                             |                 |
| ch5.night `all-by-itself`         | promenade-night (70%)  | night   |                                                                                             |                 |
| ch5.night `home`                  | plaza-night            | night   |                                                                                             |                 |
| ch5.night `your-face`             | plaza-night            | night   | 2.7–4.4: It has your face. Then it is gone.                                                 |                 |
| ch5.night `listening`             | plaza-night            | night   | 5.9 on: “To what?” So everybody listens.                                                    |                 |
| ch5.night `looked-sad`            | plaza-night            | night   |                                                                                             |                 |
| ch5.night `next`                  | —                      | —       | **All of it.** A shape in the dark: what comes next has no place yet.                       |                 |

<!-- end ch5 -->

### Chapter 6, Candlewax Peaks

<!-- pages ch6 -->

| Page                            | Heard                 | Hour    | Silent, and why (s)                                                                       | New effects (s) |
| ------------------------------- | --------------------- | ------- | ----------------------------------------------------------------------------------------- | --------------- |
| ch6.opening `hum-so-far`        | —                     | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                   |                 |
| ch6.opening `previously`        | —                     | —       | **All of it.** A memory: only its words are heard.                                        |                 |
| ch6.opening `road-in`           | peaks-cold            | day     |                                                                                           |                 |
| ch6.opening `one-question`      | peaks-cold            | day     |                                                                                           |                 |
| ch6.opening `soup-kitchen`      | peaks-indoors         | day     |                                                                                           |                 |
| ch6.opening `keeper-person`     | peaks-indoors         | day     |                                                                                           |                 |
| ch6.opening `you-cant`          | peaks-cold            | day     |                                                                                           |                 |
| ch6.opening `our-keeper`        | peaks-cold            | day     |                                                                                           |                 |
| ch6.opening `no-fire`           | peaks-cold            | day     |                                                                                           |                 |
| ch6.opening `waxed-shut`        | peaks-cold            | day     |                                                                                           |                 |
| ch6.opening `woodpile`          | peaks-cold            | day     |                                                                                           |                 |
| ch6.opening `it-loves-that`     | peaks-cold            | day     |                                                                                           |                 |
| ch6.canyon `brave`              | sandstorm             | day     |                                                                                           |                 |
| ch6.canyon `very-brave`         | sandstorm             | day     |                                                                                           |                 |
| ch6.canyon `twelve`             | sandstorm             | day     |                                                                                           |                 |
| ch6.canyon `ember-rain`         | sandstorm             | day     |                                                                                           |                 |
| ch6.canyon `two-echoes`         | sandstorm             | day     |                                                                                           |                 |
| ch6.wall `nice-dodging`         | sandstorm             | day     |                                                                                           |                 |
| ch6.wall `say-that`             | sandstorm             | day     |                                                                                           |                 |
| ch6.wall `past-us`              | sandstorm (60%)       | day     |                                                                                           |                 |
| ch6.wall `still-warm`           | sandstorm             | day     |                                                                                           |                 |
| ch6.wall `company`              | peaks-night (80%)     | night   |                                                                                           |                 |
| ch6.wall `so-i-came`            | peaks-morning         | morning |                                                                                           |                 |
| ch6.wall `one-spot`             | peaks-morning         | morning |                                                                                           |                 |
| ch6.wall `it-knows`             | peaks-morning         | morning |                                                                                           |                 |
| ch6.wall `five-embers`          | peaks-morning         | morning |                                                                                           |                 |
| ch6.wall `walk-with-me`         | peaks-morning         | morning |                                                                                           |                 |
| ch6.wishes `every-year`         | peaks-morning         | morning |                                                                                           |                 |
| ch6.wishes `granny-maple`       | peaks-morning         | morning |                                                                                           |                 |
| ch6.wishes `gently-now`         | peaks-morning         | morning |                                                                                           |                 |
| ch6.wishesSafe `all-safe`       | peaks-morning         | morning |                                                                                           |                 |
| ch6.wishesSafe `whose-it-is`    | peaks-morning (60%)   | morning |                                                                                           |                 |
| ch6.square `first-hearth`       | peaks-hearth          | day     | 0–0.3: Nine cold hearths, and one ember going in.                                         |                 |
| ch6.square `first-bowl`         | peaks-hearth          | day     |                                                                                           |                 |
| ch6.square `wax-melts`          | peaks-cold            | day     |                                                                                           |                 |
| ch6.square `with-me`            | peaks-cold            | day     |                                                                                           |                 |
| ch6.grove `one-a-day`           | peaks-grove           | day     |                                                                                           |                 |
| ch6.grove `forty-six`           | peaks-grove           | day     | 2.1–3.1: One is missing.                                                                  |                 |
| ch6.grove `a-dragon`            | peaks-grove           | day     |                                                                                           |                 |
| ch6.grove `playing-catch`       | peaks-grove           | day     |                                                                                           |                 |
| ch6.fortySeven `the-last-one`   | peaks-grove           | day     |                                                                                           |                 |
| ch6.fortySeven `you-just-did`   | peaks-grove           | day     |                                                                                           |                 |
| ch6.oldRing `festival-fire`     | peaks-cold            | day     |                                                                                           |                 |
| ch6.oldRing `held-the-string`   | peaks-cold (60%)      | day     |                                                                                           |                 |
| ch6.oldRing `this-year`         | peaks-cold (60%)      | day     |                                                                                           |                 |
| ch6.oldRing `one-warm-spot`     | peaks-cold            | day     |                                                                                           |                 |
| ch6.oldRing `only-fits-one`     | peaks-cold            | day     |                                                                                           |                 |
| ch6.oldRing `not-it`            | peaks-cold            | day     |                                                                                           |                 |
| ch6.ring `nine`                 | peaks-cold            | day     |                                                                                           |                 |
| ch6.ring `did-nine`             | peaks-cold            | day     |                                                                                           |                 |
| ch6.ring `nine-more`            | peaks-cold            | day     |                                                                                           |                 |
| ch6.ring `on-the-stair`         | peaks-cold            | day     |                                                                                           |                 |
| ch6.ring `got-the-dive`         | peaks-cold            | day     |                                                                                           |                 |
| ch6.ring `you-take-this`        | peaks-cold            | day     |                                                                                           |                 |
| ch6.steps `proper-tussle`       | peaks-cold            | day     |                                                                                           |                 |
| ch6.steps `that-laugh`          | peaks-cold            | day     | 4 on: “So nobody asks.”                                                                   |                 |
| ch6.steps `so-we-ask`           | peaks-cold (40%)      | day     |                                                                                           |                 |
| ch6.steps `ask-first`           | peaks-cold            | day     |                                                                                           |                 |
| ch6.terrace `all-the-way-up`    | sky-terrace           | evening |                                                                                           |                 |
| ch6.terrace `where-it-hides`    | sky-terrace           | evening |                                                                                           |                 |
| ch6.terrace `make-you`          | sky-terrace (70%)     | evening |                                                                                           |                 |
| ch6.terrace `hide-in-the-sky`   | sky-terrace           | evening |                                                                                           |                 |
| ch6.terrace `your-flame`        | sky-terrace           | evening | 1.9–5.2: Somebody asked whether it is okay. It has to think.                              |                 |
| ch6.terrace `somewhere-warm`    | sky-terrace           | evening |                                                                                           |                 |
| ch6.terrace `three-braziers`    | sky-terrace           | evening |                                                                                           |                 |
| ch6.terrace `i-can-do-nine`     | sky-terrace           | evening |                                                                                           |                 |
| ch6.landing `t-twelve`          | sky-terrace-lit       | night   |                                                                                           |                 |
| ch6.landing `open-your-eyes`    | sky-terrace-lit       | night   |                                                                                           |                 |
| ch6.landing `nobody-move`       | sky-terrace-lit (60%) | night   |                                                                                           |                 |
| ch6.landing `its-shaking`       | sky-terrace-lit       | night   | 2.6 on: “Nobody even sneeze.”                                                             |                 |
| ch6.landing `comes-down`        | —                     | —       | **All of it.** It comes down, and everybody holds their breath: only the fires are heard. |                 |
| ch6.landing `didnt-go-out`      | —                     | —       | **All of it.** It waits to go out, and doesn't.                                           |                 |
| ch6.landing `no`                | —                     | —       | **All of it.** One word, after all that waiting.                                          |                 |
| ch6.landing `up-again`          | sky-terrace-lit       | night   |                                                                                           |                 |
| ch6.landing `warm-here-now`     | sky-terrace-lit (70%) | night   |                                                                                           |                 |
| ch6.landing `the-string`        | sky-terrace-lit       | night   |                                                                                           |                 |
| ch6.landing `a-job-too`         | sky-terrace-lit       | night   |                                                                                           |                 |
| ch6.landing `not-telling`       | sky-terrace-lit       | night   |                                                                                           |                 |
| ch6.landing `more-string`       | sky-terrace-lit       | night   |                                                                                           |                 |
| ch6.landing `only-for-you`      | sky-terrace-lit (50%) | night   |                                                                                           |                 |
| ch6.landing `where-you-started` | —                     | —       | **All of it.** A whisper for one person: nobody else hears it, and nothing covers it.     |                 |
| ch6.festival `all-nine`         | festival              | night   |                                                                                           |                 |
| ch6.festival `youre-late`       | festival              | night   | 1.6 on: The whole village waits for the answer.                                           |                 |
| ch6.festival `it-is-now`        | festival              | night   | 0–0.9: The whole village waits for the answer.                                            |                 |
| ch6.festival `forty-eight`      | festival              | night   |                                                                                           |                 |
| ch6.festival `oldest-wish`      | festival              | night   |                                                                                           |                 |
| ch6.festival `done-with-it`     | festival              | night   |                                                                                           |                 |
| ch6.promise `ride-home`         | festival              | night   |                                                                                           |                 |
| ch6.promise `note-back`         | —                     | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                   |                 |
| ch6.promise `in-the-dark`       | —                     | —       | **All of it.** In the dark there is only the small hum, for whoever listens.              |                 |
| ch6.promise `dont-let-them`     | festival              | night   | 2.8 on: It whispers. The festival goes away.                                              |                 |
| ch6.promise `what-is-it`        | —                     | —       | **All of it.** Asked, and never answered.                                                 |                 |
| ch6.promise `argument`          | festival              | night   |                                                                                           |                 |
| ch6.promise `go-be-brave`       | festival              | night   |                                                                                           |                 |
| ch6.promise `next`              | —                     | —       | **All of it.** A shape in the dark: what comes next has no place yet.                     |                 |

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
| ch7.lastNote `told-you/1`         | —                       | —       | **All of it.** “…You.”, and nothing else: the one word it was all for.                |                 |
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

| Page                           | Heard            | Hour    | Silent, and why (s)                                                                     | New effects (s) |
| ------------------------------ | ---------------- | ------- | --------------------------------------------------------------------------------------- | --------------- |
| c8.opening `hum-so-far`        | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                 |
| c8.opening `where-you-started` | —                | —       | **All of it.** A map is no place: only the Hum is on it.                                |                 |
| c8.opening `road`              | vale-night       | night   |                                                                                         |                 |
| c8.opening `hello`             | vale-night       | night   |                                                                                         |                 |
| c8.opening `boulder`           | vale-night       | night   |                                                                                         |                 |
| c8.opening `sprout-down`       | vale-night (80%) | night   |                                                                                         |                 |
| c8.opening `echoes`            | vale-night       | night   |                                                                                         |                 |
| c8.tunnel `whispering`         | vale-night (60%) | night   |                                                                                         |                 |
| c8.tunnel `dig`                | vale-night       | night   |                                                                                         |                 |
| c8.tunnel `old-ones`           | roots            | night   |                                                                                         |                 |
| c8.tunnel `guarding`           | roots            | night   |                                                                                         |                 |
| c8.tunnel `guarding/1`         | roots            | night   |                                                                                         |                 |
| c8.reveal `first-tussle`       | roots            | night   |                                                                                         |                 |
| c8.reveal `come-out`           | roots            | night   | 1.8 on: The echo goes down the hall. Something down there heard it.                     |                 |
| c8.reveal `baby`               | —                | —       | **All of it.** Something small and frightened: the whole hunt stops at once.            |                 |
| c8.reveal `everybody`          | —                | —       | **All of it.** Eighteen of them, and it is a baby.                                      |                 |
| c8.reveal `scared-of-me`       | roots (40%)      | night   |                                                                                         |                 |
| c8.reveal `wrong-note`         | —                | —       | **All of it.** “That's all it ever was.”                                                |                 |
| c8.reveal `dont-snuff`         | roots            | night   |                                                                                         |                 |
| c8.reveal `mystowl`            | roots (40%)      | night   |                                                                                         |                 |
| c8.reveal `i-was-wrong`        | roots (40%)      | night   |                                                                                         |                 |
| c8.reveal `one-hoof`           | roots            | night   |                                                                                         |                 |
| c8.reveal `this-side`          | roots            | night   |                                                                                         |                 |
| c8.seed `sat-down`             | roots (40%)      | night   |                                                                                         |                 |
| c8.seed `up-already`           | roots            | night   |                                                                                         |                 |
| c8.seed `you-planted-it`       | roots            | night   | 0–0.5: Everybody turns to look at one sloth.                                            |                 |
| c8.seed `day-we-met`           | —                | —       | **All of it.** A memory: only its words are heard.                                      |                 |
| c8.seed `wobble-stopped`       | roots            | night   |                                                                                         |                 |
| c8.seed `ask-the-gardener`     | roots            | night   |                                                                                         |                 |
| c8.seed `very-polite`          | roots            | night   |                                                                                         |                 |
| c8.seed `seven-names`          | —                | —       | **All of it.** Seven notes, one after another, and a gap at the end.                    |                 |
| c8.seed `sang-along`           | roots            | night   |                                                                                         |                 |
| c8.seed `seven-wobbled`        | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                 |
| c8.seed `tried-to-hush`        | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                 |
| c8.seed `seven-leaned-in`      | —                | —       | **All of it.** The tally of the notes: only the Keeper's note is heard.                 |                 |
| c8.seed `just-new`             | roots            | night   |                                                                                         |                 |
| c8.seed `seven-land`           | roots            | night   |                                                                                         |                 |
| c8.seed `holding-its-roof`     | roots (60%)      | night   |                                                                                         |                 |
| c8.seed `was-kicking`          | roots            | night   |                                                                                         |                 |
| c8.seed `small-light`          | roots (50%)      | night   |                                                                                         |                 |
| c8.seed `one-each`             | roots            | night   |                                                                                         |                 |
| c8.seed `walk-it-through`      | roots            | night   |                                                                                         |                 |
| c8.shy `deep-breath`           | —                | —       | **All of it.** Seven notes, then the gap they leave: it is asked to fill it, and can't. |                 |
| c8.shy `nobody-look`           | roots            | night   | 2.2 on: Nobody looks. Nobody makes a sound.                                             |                 |
| c8.shy `had-it-too`            | roots            | night   |                                                                                         |                 |
| c8.shy `scared-to-sing`        | roots            | night   |                                                                                         |                 |
| c8.shy `sniper-rule`           | roots            | night   |                                                                                         |                 |
| c8.shy `ting`                  | —                | —       | **All of it.** “Aim, breathe, wait.”                                                    |                 |
| c8.shy `your-line`             | —                | —       | **All of it.** Everybody waits for one hello.                                           |                 |
| c8.bump `note`                 | —                | —       | **All of it.** Only the two of them, and what is heard there.                           |                 |
| c8.bump `dirt-in-my-eye`       | roots            | night   | 0–2.8: The note is still going round the hall.                                          |                 |
| c8.bump `what-do-we-call-it`   | roots            | night   |                                                                                         |                 |
| c8.bump `fan-fawn-fawnfare`    | roots            | night   |                                                                                         |                 |
| c8.bump `stopped-wincing`      | —                | —       | **All of it.** The first time anyone hears it: nothing beside it.                       |                 |
| c8.bump `stopped-wincing/1`    | coilworks-clear  | night   |                                                                                         |                 |
| c8.bump `a-draw`               | shore-tide-in    | day     |                                                                                         |                 |
| c8.bump `a-draw/1`             | roots            | night   |                                                                                         |                 |
| c8.bump `nobody-move`          | roots (60%)      | night   |                                                                                         |                 |
| c8.bump `two-notes-meet`       | roots (50%)      | night   |                                                                                         |                 |
| c8.bump `since-hello`          | roots (50%)      | night   |                                                                                         |                 |
| c8.evening `eight-jets`        | plaza-evening    | evening |                                                                                         |                 |
| c8.evening `the-bench`         | plaza-evening    | evening |                                                                                         |                 |
| c8.evening `was-i-wrong`       | plaza-evening    | evening |                                                                                         |                 |
| c8.evening `how-big`           | plaza-evening    | evening |                                                                                         |                 |
| c8.evening `wake-me`           | plaza-evening    | evening |                                                                                         |                 |
| c8.evening `everybody-visits`  | village-asleep   | morning |                                                                                         |                 |
| c8.evening `dont-knock`        | village-asleep   | morning |                                                                                         |                 |
| c8.evening `i-exit`            | village-asleep   | morning |                                                                                         |                 |
| c8.evening `just-off`          | village-asleep   | morning |                                                                                         |                 |
| c8.evening `roads-open`        | vale-day         | day     |                                                                                         |                 |
| c8.evening `good-at-waiting`   | canyon           | day     |                                                                                         |                 |
| c8.evening `its-manners`       | plaza-evening    | evening |                                                                                         |                 |
| c8.evening `hm`                | plaza-evening    | evening |                                                                                         |                 |
| c8.evening `the-title`         | plaza-evening    | evening | 1 on: The last thing heard in the story is its new note.                                |                 |

<!-- end c8 -->
