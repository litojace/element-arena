# The direction: what happens is heard, over quiet music

**In one line:** the sounds matter more than the music, so let each be heard.

## The music while reading

The owner, 2 Jan 2027: "1 bài nhạc nền chill chill có thể nối lại và chạy liên tục cho những lúc đọc truyện của cốt truyện đi, mỗi chương có 1 bài khác nhau. ... nhạc nền sẽ ko có những âm thanh làm chìm đi hiệu ứng âm thanh nhỏ riêng của truyện". Then, of the pieces themselves: "Duyệt nhạc chương 1" and, of chapters 2 to 7 and the finale, "Duyệt A & bảy bài". And of a clip of the game playing them, quiet pages included: "Duyệt nhạc truyện".

It replaces "no music in the story" of 31 Dec 2026, which was for two reasons: "vừa có nhạc nền vừa có âm thanh thì khó mà nghe được âm thanh vì nó quan trọng hơn", and "nếu người chơi bấm next ... nhạc nó sẽ ko được mạch lạc". Both are answered by how it plays:

- **One quiet piece a chapter, going round without a joint.** Next, Back and a fight don't start it again: it goes on from where it was.
- **The sounds lead.** It goes down with the page's place: 8 dB under every sound of the page, 24 dB under the Hum, the "mm" and a Keeper's note, all the way for a written hush. While the place itself sounds (a wave, a gust) it is 6 dB down: about a second to go, two to come back, and it doesn't climb between two close together (`music/give-way.ts`).
- **None where a page is meant to be quiet:** the written silences; where crickets sing; a dark well, a maze; and a page alone among such pages, where it would come only to go again.
- **None from the finale's eighth note on.** Its piece climbs the Keepers' seven notes and never plays the eighth.
- **Never with another song.** The Lobby's is held until it is gone, it is gone before a fight's begins, and the premiere keeps its own.
- **The player's Music slider is its slider.** With the music off it isn't even downloaded.

Which piece is whose: `story/comic/reading-music.ts`; the pages without: `story/comic/music-rests.ts`. `tests/unit/comic-music.test.ts` and `tests/visual/story-reading-music.spec.ts` hold it. How the pieces are made, cut and measured: [docs/music.md](../music.md), "The music the story is read to".

## What is cut

The owner, the same day: "hiện tại âm thanh tùm lum quá rối".

- **Every page turn and stray** (birds, gusts, drips nobody asked for). With the pops they were about two thirds of all sounds.
- **A speech bubble's pop,** where it would cover something: within 0.4 s of a sound of the page, while a plot note rings, or on the part of a sound that is heard late (a snore's breath out); and bubbles in quick turns share one pop a second. Elsewhere a bubble pops ("The bubbles' pop", below).
- **Steps,** unless the step is what happens.
- **Effects the lettering already says,** unless it is a blow (KRUMP, BONK).

Two sounds want the same second: the one that matters more stays, the other is deleted, not turned down.

## What a picture shows happening

The owner, 31 Dec, about 9:26 PM PT, of a stone that breaks: "lúc rùa rả đá xuống hiện ra có âm thanh rã đất đá nữa, đó ý t là chú ý làm trọn vẹn mấy cái âm thanh như vậy cho sinh động á. ráng làm giống nhất có thể và dài đúng thời gian cái chi tiết đó diễn ra". This replaces "one sound a panel or none" from earlier that day.

- **A thing that plainly happens is heard,** from its first frame to its last: a gate that rises for 2.6 s grinds for 2.6 s, four lamps come on with four clacks. Small moves stay silent, and so do the written silences.
- **As like the real thing as can be,** from a real recording. Each rock knocks as it lands. Where there is no good one, the picture stays silent: a wrong sound is worse than none.
- **At most two on a panel, one after the other,** unless the picture counts them itself (three pairs of glasses), or a note is given back. One page has more, on the owner's word: Terradon's stone breaking off it ("The stone that breaks", below).
- **Tied to the motion:** `tests/unit/story-events.test.ts` reads when each thing happens from the panel's own data, and fails when its sound drifts away from it. What was found on every page, and what was done: [events.md](events.md). The recordings cut for it: `cues/moments.ts`.

## The mix

Loudest 50 ms in a phone's range at the default sliders; a place's too:

| Sound                  | Level                  | What the place behind does |
| ---------------------- | ---------------------- | -------------------------- |
| The one big hit        | −29 dB                 | Down 8 dB                  |
| A Keeper's note        | −30 dB                 | Down 24 dB                 |
| The Hum, the sour note | The owner's, about −42 | Down 24 dB                 |
| The "mm"               | The owner's, about −49 | Down 24 dB                 |
| The ground underfoot   | −32 dB                 | Down 8 dB                  |
| An effect              | −34 dB                 | Down 8 dB                  |
| What goes on and on    | −40 dB                 | Down 8 dB                  |
| A bubble's pop         | −28 dB, for 0.04 s     | Down 8 dB                  |
| A place                | −49 to −41 dB          |                            |

- **The Hum and the sour note** (21 Dec) **and the "mm"** (22 Dec) keep the level and the pitch the owner chose by ear; who hums them is new (1 Jan, "The voices", below).
- **A place** holds no animal but the crickets, and is silent most of the time ("The place behind a page", below). Its level is one number, `PLACE_LEVEL` in `comic-soundscape.ts`.

## The voices

The owner, 1 Jan, of the small "Hmmm": "làm lại mấy âm thanh Hmmm đồ đó ngon lành sinh động và hay hơn được không?", and, of three voices for Fawnfare in the real comic: **"Nai con giọng 1"**, the mew.

Before, one recording of a ghostly voice hummed for Fawnfare, the Sproutlings, the Hum and the Keepers alike, run faster or cut short to fit.

- **Fawnfare has one voice:** a small cat's mew (CC0), its mouth a little open, taken apart and sung again at the note (`scripts/sounds/voices/fawnfare.py`). Each place has a take of its own, with its own feeling: it tries, misses, nearly has it, hides, hiccups, asks, loves its name. Where it hums twice, the second is another take.
- **It is never run faster or cut short in the game:** it would be somebody else. How flat it is, and where it breaks off, is in the take.
- **As loud as before, but for two:** "HMMM!" at its name, lettered over half the picture, is 12 dB higher (`HMMM`), and the newborn's first sounds in the open 6 dB (`OUT_IN_THE_OPEN`, both in `cues/notes.ts`).
- **The Sproutlings share its note, never its throat:** the "mm" of chapter 1 is theirs, three takes.
- **The Hum, the sour note, the seven held, the yawns and the gasps** are throats we made, each the size of who sings (`voices/mouths.py`, `voices/keepers.py`).
- **The note a Keeper gives back** is the same struck bar, and under it the Keeper that gives it (the owner, of both side by side: "Nốt mới", 1 Jan; `cues/keepers.ts`). The Plaza's fountain rings the same seven, with the player's own high DO as the eighth (the owner: "Dùng nốt mới", 2 Jan). Only the newcomer's SOL keeps the old one.
- **Talk is real people, at their own pitch.** The voices behind the wall (chapter 4, in the dark) were made by a script too, and the owner heard it: "âm thanh tiếng nói chỗ này hơi weird nha" (1 Jan).
- `tests/unit/story-voices.test.ts` holds it.

## The place behind a page

The owner, 31 Dec: "Sao tiếng gì giống chim kêu ở background vậy. Ồn và nhức đầu". It was the meadow's birds by day and the insects by night, which went on under every line.

Then, about 9:11 PM PT: "nếu ko làm nhạc nền cho truyện, thì làm nhẹ nhàng âm thanh thiên nhiên khung cảnh xung quanh mô phỏng đi ... nếu ở tập có biển thì có tiếng sóng ào ạt nhỏ ở background cho sống động".

The owner, about 10:28 PM PT, of a clip of three levels: "tiếng khung cảnh truyện nó còn cái tiếng gì nữa ồ ồ á là tiếng gì, nó kiểu lấn át tiếng chính". It was the wind, the leaves and the surf, which never rested, with their tops cut off: what was left from 200 Hz to 1 kHz was a roar.

- **Nothing runs on under a page.** One soft wave comes, hisses and leaves; a gust or a rustle of 2 to 4 s, then 8 s of rest or more; drops of rain; the fire's crackles; a fountain's trickle. Where the picture shows nothing that sounds, nothing is heard.
- **With its air, without its roar:** cut below 450 to 600 Hz, not muffled from above.
- **The page's own sounds lead.** At its loudest a place is 12 dB under a bubble's pop, from 200 Hz to 2 kHz too, and goes down 8 dB more under every pop, step and event (80 ms down, 600 ms back).
- **No animal goes on and on:** crickets late at night among trees, a few chirps and a rest, 23 dB under a clear sound, with nothing under them; a bird or a crow two or three times on an eerie page.
- **No giggles, and no small voice made higher than it was:** they sound eerie (the owner, 31 Dec: "cười ghê quá"). Lumiwick's laugh, a boss's, stays.
- `tests/unit/story-soundscapes.test.ts` holds all of it.

## The bubbles' pop

**A short round pop, its note running up** (the owner, 1 Jan, of four rounder and more cartoon ones beside the wooden tok there was: "chọn số 3 cho bong bóng, nhưng cho âm lượng nhỏ lại chút").

- **Round and short:** heard for 40 ms, its note rising from about 500 to 850 Hz, nothing over 2 kHz to bite and no thump. It is over too soon to be taken for a Keeper's note (`scripts/sounds/cut-story-sounds.py`).
- **Three takes,** from three recordings of one set, a little apart in pitch and as loud as each other, never the same one twice running.
- **Never a rattle:** two on a panel are at least 1 s apart, and after a knock it waits.
- **One level,** `BUBBLE_POP` in `bubble-pops.ts`: 3 dB under the one the owner heard in the clip they chose from. On a soft or silent page it plays softer with the page, by 6 dB at the most.
- **The place makes the room for it,** not the pop: by the time a bubble pops, the place behind it is 20 dB under it, on every page (`tests/unit/story-soundscapes.test.ts`).
- **The effects stand over it.** It marks a bubble and never beats what the page is about.

## The gestures

Small cartoon sounds go with some of the champions' gestures (owner, 1 Jan:
"ở những cử chỉ hành động của tướng m cho âm thanh hoạt họa vui vui ở những
chỗ thích hợp"). They are real instruments, plucked and struck, never a voice:

| Gesture     | Heard                                     | With             |
| ----------- | ----------------------------------------- | ---------------- |
| start       | a violin's two plucks, the second quivers | the head's jump  |
| cheer       | a soft xylophone, three steps up          | the paws up      |
| shrug       | a cello string pulled up and let down     | the shoulders    |
| point       | a cello string run up                     | the paw stopping |
| offer       | a kalimba's two notes                     | the paw held out |
| hips, proud | a plucked chord rolled up                 | the pose         |
| laugh       | a plucked note a bounce                   | each bounce      |
| wave        | a kalimba's note a sway                   | each sway        |

- **The gesture has the sound, not the page** (`acting/gesture-sounds.ts`).
  Its time comes from the act's own (`acting/moments.ts`), slower for a slow
  champion. No page writes one down.
- **The others have none:** talking, listening, thinking, nodding, and all
  that is sad or shy. A page is full of them.
- **At most two a panel**, far apart; who speaks goes before who listens.
  Never over another sound of the page, a bubble's pop included.
- **None where it is sad or still:** on a silent, hushed or softened page, with
  a sad or ashamed face on it, or from a gentle face (but for a giggle and a
  shrug). A page whose light gesture is meant tenderly says `plain: "why"` in
  its sheet of sounds; one act says `sound: false`.
- **3 dB and more under the bubbles' pop** (rung `light`), so the bubble stays the clearer of the two; nothing that bites over 2.6 kHz, all in
  C's five notes, so none is sour beside a Keeper's.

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

## The storm, and the great fires

Since their pictures move (1 Jan), chapter 7's two bolts strike by turns on
every page under the storm, and chapter 6's fires burn.

- **Most bolts are silent:** they are far off, and a clap at each would be a din. Where a page is about the storm, one is heard.
- **Light first, then the thunder:** within 1.6 s of a bolt, sooner the nearer it is, and with it at the Ring. The blue bolt claps (Fizz), the gold one rolls (Crackle); from far away both roll, softer (`farThunder`). `tests/unit/story-thunder.test.ts` holds it.
- **The rain is its drops,** soft, with no roar under them, in the whole town.
- **The surge** is heard as it runs, then spits twice where it lies.
- **The fires crackle and rest.** While Lumiwick comes down they are all there is to hear, until it lands.
