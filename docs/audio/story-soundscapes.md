# How the story's comics sound: a place behind every page

The owner, 27 Dec: "ko cần lồng tiếng cho cốt truyện đâu, t chỉ cần âm thanh khung cảnh phù hợp thôi, ví dụ cảnh có biển thì có tiếng biển ào ạc, cảnh đêm khuya thì có tiếng côn trùng hay gì đó kêu cho giống ... thêm sound effect phù hợp nữa cho đỡ nhàm chán."

So nobody speaks in the story. Each page sounds like its place, more of what it shows is heard, and some pages are silent on purpose. Only a comic has this: **a court never has a background sound** (CLAUDE.md, [docs/music.md](../music.md)), nor does a story stage.

## The rules

1. **Two or three layers.** One or two beds that loop, and now and then a single sound of the place's own (a bird, a gull, a frog, a drop) at uneven times: a new chance each time, never sooner than 5 s, never two alike running.
2. **It follows the story.** Pages in one place share one sound that never starts again. Another place, or another hour, fades in over 1.2 s. A bed two places share goes on through the change.
3. **The notes come first.** The Hum, the sour note, Acorn's "mm" and a Keeper's note carry the plot. The place drops 18 dB from 0.5 s before each until it has rung out (`clear` on the cue). The beds hold nothing below 180 Hz, where the Hum lives, and no sound of a place is a note.
4. **Silence is written down,** with its reason: a hurt pause, a held breath, the moment before the Hum.
5. **It gives nothing away.** No place sounds different because of who is in it, so nothing points at the wrong note's owner or the eighth note before its page.
6. **One clear sound for an action,** at its frame, in several takes. Quiet pages stay quiet.

## In the code

| What | Where |
| --- | --- |
| The places: beds, filters, their own sounds, hour | `story/comic/soundscapes/places.ts` |
| A backdrop's place, or its silence | `soundscapes/backdrops.ts` |
| A page's own: another place, softer, a hush, more effects | `soundscapes/chapter-1.ts` to `chapter-3.ts` |
| Following the reader | `story/comic/comic-soundscape.ts` |
| Playing and looping the beds | `sounds/sound-beds.ts` |
| The recordings | `sounds/files/story-beds.ts`, `story-foley.ts`, [CREDITS.md](../../apps/client/src/sounds/CREDITS.md) |

**A chapter that joins** needs a line in `backdrops.ts` for each new backdrop. That is all it needs; a sheet of its own (`chapter-N.ts`, one line in `index.ts`) adds hushes and effects, or a panel in the chapter's file can say `sound: { place, silent, soft, hush }` itself. `tests/unit/story-soundscapes.test.ts` fails for a page with neither a place nor a written silence. After a change, run `npx tsx scripts/sounds/soundscape-table.ts` for the tables below.

## The places

A bed's share is of its own level; `<` and `>` are the filters. The level is what a phone gives (300 Hz to 9 kHz) at the default slider, most of the time and at its loudest 50 ms, in dBFS.

<!-- places -->

| Place | Hour | Beds | Now and then | Level, dB |
| --- | --- | --- | --- | --- |
| vale-day | day | meadow 100% | `birdCall` every 6–17 s | -47.9 / -40.1 |
| village-asleep | morning | leaves 60% <3000 Hz | `birdCall` every 10–24 s | -50.5 / -47.7 |
| vale-evening | evening | leaves 60%<br>night 35% | `reedFrog` every 7–19 s | -49.3 / -46.6 |
| vale-night | night | night 100%<br>leaves 35% <1500 Hz | `reedFrog` every 7–19 s | -46.3 / -40.6 |
| under-the-vale | day | wind 80% <500 Hz | `drip` every 5–15 s | -51.1 / -42.9 |
| high-stone | day | wind 115% |  | -47.7 / -40.1 |
| among-columns | day | wind 85% <2500 Hz | `birdCall` every 6–17 s | -50 / -42.5 |
| canyon | day | wind 90% <1800 Hz | `pebbles` every 11–27 s | -49.5 / -41.8 |
| camp | day | meadow 70%<br>wind 40% <1500 Hz | `birdCall` every 6–17 s | -49.7 / -42.9 |
| coliseum-day | day | wind 85% <1500 Hz | `pebbles` every 11–27 s | -49.9 / -42.2 |
| coliseum-evening | evening | wind 60% <1200 Hz<br>night 30% |  | -50.9 / -44.5 |
| coliseum-night | night | night 80%<br>wind 35% <900 Hz |  | -48.1 / -42.7 |
| coliseum-full | day | crowd 100% |  | -45.7 / -41.9 |
| shore-tide-out | day | surf 50% <900 Hz<br>wind 45% <2000 Hz | `farGull` every 8–21 s | -50.8 / -43.1 |
| shore-tide-in | day | surf 110%<br>lap 50% | `farGull` every 8–21 s | -45.7 / -37.2 |
| reeds | day | leaves 70% >900 Hz<br>lap 50% <2500 Hz | `reedFrog` every 7–19 s | -49.7 / -45.3 |
| sea-temple | day | lap 80%<br>surf 50% <1200 Hz | `drip` every 5–15 s | -47.2 / -41.3 |
| under-water | day | surf 90% <400 Hz |  | -50.7 / -40.7 |
| harbor-evening | evening | surf 90% <4000 Hz<br>lap 60% | `farGull` every 8–21 s<br>`creak` every 9–23 s | -46.4 / -39.1 |
| sea-night | night | surf 80% <1600 Hz<br>night 35% | `creak` every 9–23 s | -47.9 / -40.3 |
| gardens-night | night | leaves 60%<br>night 40% |  | -48.9 / -46.1 |
| gardens-landing | night | lap 80%<br>night 50% | `creak` every 9–23 s | -46.8 / -42 |
| teahouse | night | hearth 80%<br>leaves 25% <1000 Hz |  | -48.3 / -37.5 |
| workshop | night | leaves 65% <1100 Hz |  | -49.6 / -46.6 |
| lantern-yard | night | leaves 55% <1500 Hz |  | -51.2 / -48.4 |

<!-- end places -->

## The pages

"Heard" is the place, and how much of its level where the page asks for less. The effects are the new ones; those the chapters already had are in their files. Times are seconds from the panel's start.

### Chapter 1, Stonewool Vale

<!-- pages ch1 -->

| Page | Heard | Hour | Silent, and why (s) | New effects (s) |
| --- | --- | --- | --- | --- |
| ch1.opening `road` | vale-day | day |  |  |
| ch1.opening `why` | vale-day | day |  | `stepGround` 0.12 ×6 |
| ch1.opening `wake` | vale-day | day |  |  |
| ch1.opening `burst` | vale-day | day |  |  |
| ch1.opening `reply` | vale-day | day |  |  |
| ch1.opening `rock` | vale-day | day |  |  |
| ch1.planA `feel-that` | vale-day | day | 2.9–3.7: “Feel that?”: the Vale holds still for the Hum. |  |
| ch1.planA `the-hum` | vale-day | day |  |  |
| ch1.planA `it-naps` | vale-day | day |  |  |
| ch1.planA `every-morning` | village-asleep (60%) | morning |  |  |
| ch1.planA `this-week` | village-asleep (60%) | morning |  | `stoneLands` 2.95 |
| ch1.planA `wonky` | vale-day | day |  |  |
| ch1.planA `bulldoze` | vale-day | day |  |  |
| ch1.planA `coming-with-me` | vale-day | day |  |  |
| ch1.planA `softly` | village-asleep | morning |  | `stepGround` 0.15 ×7 |
| ch1.planA `echoes` | under-the-vale | day |  |  |
| ch1.planA `copy` | under-the-vale | day |  |  |
| ch1.planB `roof` | under-the-vale | day |  |  |
| ch1.planB `three-heads` | village-asleep | morning |  | `stoneLands` 2.5 |
| ch1.planB `over` | village-asleep | morning |  |  |
| ch1.sprout `twelve-holes` | among-columns | day |  |  |
| ch1.sprout `pointing` | among-columns | day |  | `leavesStir` 0.45 |
| ch1.sprout `probably` | among-columns | day |  | `leavesStir` 0.7 |
| ch1.planC `top` | high-stone | day |  |  |
| ch1.planC `four-seconds` | high-stone | day |  |  |
| ch1.planC `bottom` | among-columns | day |  |  |
| ch1.planC `scout` | among-columns | day |  | `stepGround` 0.24 ×4 |
| ch1.acorn `one-note` | vale-day | day |  |  |
| ch1.acorn `dry-well` | vale-day | day | 1.9 on: It listens down the well. The well has never hummed back. |  |
| ch1.acorn `card` | vale-day | day |  | `cardTurn` 2.3 |
| ch1.acorn `headbutts` | vale-day | day |  |  |
| ch1.acorn `for-them` | vale-day | day |  | `cardTurn` 1.9 |
| ch1.acorn `stop` | camp | day |  | `stepGround` 0.1 ×4 |
| ch1.acorn `i-am-here` | camp | day |  |  |
| ch1.coach `echoes` | camp | day |  |  |
| ch1.coach `still-ringing` | high-stone | day |  |  |
| ch1.rump `champion` | camp | day |  |  |
| ch1.rump `the-other-me` | camp | day |  |  |
| ch1.rumpWon `new-champion` | camp | day |  |  |
| ch1.canyon `plan-c` | canyon | day |  | `stoneLands` 2.23 |
| ch1.canyon `you-and-i` | canyon | day |  | `stoneLands` 2.63, `stoneLands` 2.93 |
| ch1.askWhy `gate-wins` | canyon | day |  | `stepStone` 0.72 ×7, `sitDown` 2.38 |
| ch1.askWhy `three-plans` | canyon | day |  |  |
| ch1.askWhy `why` | canyon | day |  |  |
| ch1.askWhy `holding` | canyon (50%) | day |  |  |
| ch1.askWhy `once-before` | canyon (70%) | day |  |  |
| ch1.askWhy `planted-what` | canyon | day |  |  |
| ch1.knock `halt` | canyon | day |  |  |
| ch1.knock `they-want-in` | canyon | day |  |  |
| ch1.knockWon `gate-opens` | canyon | day |  |  |
| ch1.goAway `alone` | coliseum-day | day |  |  |
| ch1.goAway `no` | coliseum-day | day | 2–3.4: “Go away.” …“No.” |  |
| ch1.goAway `hmph` | coliseum-day | day |  |  |
| ch1.goodWhile `holding-it` | coliseum-day | day |  |  |
| ch1.goodWhile `kept-away` | coliseum-day | day |  | `stoneLands` 2.03 |
| ch1.goodWhile `with-your-face` | coliseum-day | day |  |  |
| ch1.goodWhile `did-not-ask` | coliseum-day | day | 1.7 on: “A mountain doesn't ask.” Nothing else is said, or heard. |  |
| ch1.goodWhile `then-dont` | coliseum-day (60%) | day |  |  |
| ch1.goodWhile `quiet` | coliseum-evening | evening |  | `sitDown` 0.62, `sitDown` 2.15, `sitDown` 3.6 |
| ch1.goodWhile `horns` | coliseum-evening | evening |  | `cardTurn` 0.3 |
| ch1.goodWhile `bonked-it-wrong` | coliseum-evening (60%) | evening |  |  |
| ch1.goodWhile `never-me` | coliseum-evening (60%) | evening | 0–1: It lets go: only the Hum is left. |  |
| ch1.goodWhile `tell-no-one` | coliseum-evening | evening |  |  |
| ch1.oneNight `bonk` | vale-day | day |  |  |
| ch1.oneNight `in-tune` | vale-day | day |  |  |
| ch1.oneNight `gate-open` | canyon | day |  |  |
| ch1.oneNight `everybody` | coliseum-full | day |  | `touchDown` 1, `touchDown` 2.2 |
| ch1.oneNight `all-day-long` | coliseum-full | day |  |  |
| ch1.oneNight `all-day-long/1` | coliseum-evening | evening |  |  |
| ch1.oneNight `slipped` | coliseum-evening | evening |  |  |
| ch1.oneNight `royal-order` | vale-day | day |  |  |
| ch1.oneNight `not-only-ours` | vale-evening | evening |  |  |
| ch1.oneNight `pop-up` | vale-evening | evening |  |  |
| ch1.oneNight `still-pointing` | vale-evening | evening |  | `leavesStir` 0.7 |
| ch1.oneNight `follow-the-water` | vale-evening | evening |  |  |
| ch1.oneNight `note-back` | — | — | **All of it.** The tally of the notes: only the Keeper's note is heard. |  |
| ch1.oneNight `down-the-well` | vale-night | night | 1.9–2.9: The night waits with it for the well to answer. |  |
| ch1.oneNight `hummed-back` | coliseum-night | night | 0–0.9: Cragmuff hears it before we do. |  |
| ch1.oneNight `next` | — | — | **All of it.** A shape in the dark: what comes next has no place yet. |  |

<!-- end ch1 -->

### Chapter 2, Pearlwater Shallows

<!-- pages ch2 -->

| Page | Heard | Hour | Silent, and why (s) | New effects (s) |
| --- | --- | --- | --- | --- |
| ch2.opening `hum-so-far` | — | — | **All of it.** The tally of the notes: only the Keeper's note is heard. |  |
| ch2.opening `previously` | — | — | **All of it.** A memory: only what it remembers is heard, the water in the well. |  |
| ch2.opening `flats` | shore-tide-out | day |  |  |
| ch2.opening `tea-bell` | shore-tide-out | day |  |  |
| ch2.opening `wobbling` | shore-tide-out | day |  |  |
| ch2.opening `decree` | shore-tide-in | day |  | `cardTurn` 3.25 |
| ch2.opening `tidefin` | shore-tide-in | day |  |  |
| ch2.opening `sulks` | shore-tide-in | day |  |  |
| ch2.opening `reply` | shore-tide-in (70%) | day |  |  |
| ch2.opening `related` | shore-tide-in | day |  |  |
| ch2.pearls `land-creature` | shore-tide-out | day |  |  |
| ch2.pearls `echoes` | shore-tide-out | day |  |  |
| ch2.pearls `my-line` | shore-tide-out | day |  |  |
| ch2.pearls `marbles` | shore-tide-out | day |  |  |
| ch2.wreck `all-of-them` | shore-tide-out | day |  |  |
| ch2.wreck `the-wave` | shore-tide-out | day |  |  |
| ch2.wreck `washed-up` | shore-tide-in | day |  |  |
| ch2.wreck `the-scroll` | shore-tide-in | day |  | `cardTurn` 2 |
| ch2.wreck `obviously` | shore-tide-in | day |  |  |
| ch2.wreck `riding-it` | shore-tide-in | day |  |  |
| ch2.roof `fleet` | shore-tide-out | day |  |  |
| ch2.roof `stowaways` | shore-tide-out | day |  |  |
| ch2.roof `crew-list` | shore-tide-out | day |  |  |
| ch2.roof-clear `clear` | shore-tide-out | day |  |  |
| ch2.slide `made-a-slide` | shore-tide-in | day |  |  |
| ch2.slide `again` | shore-tide-in | day |  |  |
| ch2.rules `i-go-first` | shore-tide-in | day |  |  |
| ch2.rules `the-rules` | shore-tide-in | day |  |  |
| ch2.rules `one-more-in-line` | shore-tide-in | day |  |  |
| ch2.ice `together` | shore-tide-in | day |  |  |
| ch2.ice `the-way-down` | shore-tide-in | day |  |  |
| ch2.ice `not-mean` | reeds (80%) | day |  |  |
| ch2.ice `alone` | reeds (50%) | day |  |  |
| ch2.reeds `snoring` | reeds | day |  |  |
| ch2.reeds `the-note` | reeds | day |  | `cardTurn` 0.45 |
| ch2.reeds `things-grow` | reeds | day |  |  |
| ch2.reeds `came-by-itself` | reeds | day |  | `leavesStir` 0.7 |
| ch2.came `eventually` | reeds | day |  |  |
| ch2.stuck `my-face` | reeds | day |  |  |
| ch2.stuck `watch` | reeds | day |  |  |
| ch2.stuck `little-help` | reeds | day |  |  |
| ch2.marsh `thanks` | reeds | day |  |  |
| ch2.marsh `no` | reeds | day |  |  |
| ch2.marsh `half-right` | reeds | day |  |  |
| ch2.marsh `left-two` | reeds | day |  |  |
| ch2.practice `the-road` | shore-tide-in | day |  |  |
| ch2.practice `far-below` | under-water | day |  |  |
| ch2.practice `deeper` | under-water | day |  |  |
| ch2.practice `nobody-laugh` | sea-temple | day | 1.5–3.2: Three faces trying not to laugh. |  |
| ch2.idol `halt` | sea-temple | day |  |  |
| ch2.idol `familiar` | sea-temple | day |  |  |
| ch2.idol `not-related` | sea-temple | day | 1 on: It looks at them. Nobody blinks. |  |
| ch2.idol `my-waves` | sea-temple | day |  |  |
| ch2.ending `everybody-leaves` | — | — | **All of it.** The tide is out, and it has taken its sound with it. |  |
| ch2.ending `send-them-away` | — | — | **All of it.** Tidelotl alone: the sea it sent away is not heard. |  |
| ch2.ending `nobody-left` | shore-tide-in | day |  | `paddle` 0.6 ×4, `paddle` 2.45 ×4, `sitDown` 3.6, `sitDown` 4.4, `sitDown` 5.1 |
| ch2.ending `sorry` | shore-tide-in (70%) | day |  |  |
| ch2.ending `what-is-it` | shore-tide-in | day |  |  |
| ch2.ending `not-the-sea` | shore-tide-in | day |  |  |
| ch2.ending `one-more-go` | shore-tide-in | day |  |  |
| ch2.ending `on-time` | harbor-evening | evening |  |  |
| ch2.ending `note-back` | — | — | **All of it.** The tally of the notes: only the Keeper's note is heard. |  |
| ch2.ending `in-the-dark` | — | — | **All of it.** In the dark there is only the small hum, for whoever listens. |  |
| ch2.ending `bottle` | sea-night | night |  |  |
| ch2.ending `note-to-self` | sea-night | night |  | `cardTurn` 0.35 |
| ch2.ending `what-gardener` | sea-night | night |  |  |
| ch2.ending `easy` | sea-night | night |  |  |
| ch2.ending `went-dark` | sea-night | night | 3–4.3: The last lantern goes: the night listens. |  |
| ch2.ending `who-stays` | sea-night | night |  | `pawOnWood` 0.35 |
| ch2.ending `come-back` | sea-night | night |  |  |
| ch2.ending `coming` | sea-night (60%) | night |  |  |
| ch2.ending `next` | — | — | **All of it.** A shape in the dark: what comes next has no place yet. |  |

<!-- end ch2 -->

### Chapter 3, Inkwell Gardens

<!-- pages ch3 -->
<!-- end ch3 -->
