# The direction: no music, one sound a panel

**In one line:** the sounds matter more than music, so let each be heard.

## No music in the story

The owner, 31 Dec 2026, after hearing chapter 1 with a tune of its own: "t nghĩ là bỏ nhạc nền đi như m đề xuất từ ngay ban đầu viết truyện. tại vì vừa có nhạc nền vừa có âm thanh thì khó mà nghe được âm thanh vì nó quan trọng hơn. với lại nếu người chơi bấm next thì sao đúng ko? nhạc nó sẽ ko được mạch lạc."

- **A comic has no music:** none from the start and none at the KRUMP (one of the fight songs came in there from 21 Dec). The scene's song fades out as a comic opens and comes back as it closes.
- **The map keeps the Lobby's song,** and a story fight its fight song. Courts still have no background sound.
- **Don't write or buy any for it.** `tests/unit/no-comic-music.test.ts` fails if a comic reaches for a song.

## What is cut

The owner, the same day: "hiện tại âm thanh tùm lum quá rối".

- **Every page turn and stray** (birds, gusts, drips nobody asked for). With the pops they were about two thirds of all sounds.
- **A speech bubble's pop,** where it would cover something: within 0.4 s of a sound of the page, while a plot note rings, or on the part of a sound that is heard late (a snore's breath out); and bubbles in quick turns share one pop a second. Elsewhere a bubble pops ("The bubbles' pop", below).
- **Steps,** unless the step is what happens.
- **Effects the lettering already says,** unless it is a blow (KRUMP, BONK).

What is left, besides the pops, is at most one sound a panel, about four a comic, up to eight in an action comic. A blow and the note it rings count as one. Two sounds want the same second: one is deleted, not turned down. One page is more, on the owner's word: Terradon's stone breaking off it ("The stone that breaks", below).

## The mix

Loudest 50 ms in a phone's range at the default sliders; a place's is its median:

| Sound                  | Level                  | What the place behind does |
| ---------------------- | ---------------------- | -------------------------- |
| The one big hit        | −29 dB                 | Goes on                    |
| A Keeper's note        | −30 dB                 | Down 24 dB                 |
| The Hum, the sour note | The owner's, about −42 | Down 24 dB                 |
| The "mm"               | The owner's, about −49 | Down 24 dB                 |
| The ground underfoot   | −32 dB                 | Goes on                    |
| An effect              | −34 dB                 | Goes on                    |
| What goes on and on    | −40 dB                 | Goes on                    |
| A bubble's pop         | −28 dB, for 0.04 s     | Goes on                    |
| A place                | −53 to −49 dB          |                            |

- **The Hum and the sour note** (21 Dec) **and the "mm"** (22 Dec) keep the level and the pitch the owner chose by ear.
- **A place** is 10 dB under the level the owner approved on 27 Dec, holds no animal and has nothing above 3 kHz ("The place behind a page", below).

## The place behind a page

The owner, 31 Dec: "Sao tiếng gì giống chim kêu ở background vậy. Ồn và nhức đầu". It was the meadow's birds by day and the insects by night, which went on under every line.

- **No animal behind a page.** One is heard only where the picture shows it making the sound.
- **Quiet, and nothing shrill:** wind, leaves, water, rain, a fire or people, 6 dB lower than before, with nothing left above 3 kHz. `tests/unit/story-soundscapes.test.ts` holds both.

## The bubbles' pop

The owner, 31 Dec: "Có tiếng bong bóng nhưng rõ hơn xíu", then of a clip 3.5 dB louder "Cần rõ hơn nữa", and of three levels "Chọn mức 3".

- **Why louder was not enough:** the recorded plop is over in 2 ms, too short to hear well at any level. The one they chose has a round bubble of our own under it, which lasts 36 ms (`scripts/sounds/bubble_pop.py`).
- **One level,** `BUBBLE_POP` in `bubble-pops.ts`, 10 dB over the first pop. On a soft or silent page it plays softer with the page, by 6 dB at the most.
- **The effects stand 2 dB higher beside it.** Over 0.2 s, which is about how long the ear adds a sound up, the pop is level with them: it marks a bubble and never beats what the page is about.

## The stone that breaks

The owner, 31 Dec, of `ch1.opening` wake, which had only its snore: "lúc rùa rả đá xuống hiện ra có âm thanh rã đất đá nữa, đó ý t là chú ý làm trọn vẹn mấy cái âm thanh như vậy cho sinh động á. ráng làm giống nhất có thể và dài đúng thời gian cái chi tiết đó diễn ra".

- **One short sound for each thing seen** (`stone-sounds.ts`): a pebble comes loose and lands, a burst of cracks runs, a piece lets go, a piece lands, and the dust after the last. A large piece is louder and lower than a small one.
- **One table for the picture and the sound** (`cast/stone-coat/times.ts`): change how the stone breaks there and its sound follows. `tests/unit/story-stone-sounds.test.ts` reads the times off what is drawn and holds the two within two frames.
- **It stops with the picture.** Each is under half a second, so a tap or a page turned drops the rest. Reduce motion and Low show no breaking, only stills, so nothing of it is heard there.
- **Its level is its sum's:** the crumbling together stands on the effects' rung, 5 dB under the KRUMP of the next page; the cracks and the pebbles are 4 to 7 dB under that. Of its energy, 3% is over 3 kHz.
- **The snore goes before it and comes back after,** with its "Zzz".

## The ground shaking

The owner, 31 Dec: "những lúc động đất thấy có đất cát rung rinh mà tiếng nghe ko giống động đất". It was a fall of gravel on two pages, and on the others nothing.

- **Three sizes** (`cues/quakes.ts`): far off, underfoot, the whole mountain. Each is a growl from 80 to 500 Hz, with overtones a phone's speaker plays, over which pebbles rattle and sand trickles; far off, only the growl.
- **With the picture:** it swells up to the jolt and dies with the dust. `tests/unit/story-quakes.test.ts` fails where pebbles hop in silence.
- **Only when the ground moves.** A blow that lands, a wave, thunder or a shout shakes the camera too, and has a sound of its own.
