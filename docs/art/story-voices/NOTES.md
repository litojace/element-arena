# Story chapter 1 with voices: a demo to judge

> **Stopped on 27 Dec 2026.** The owner decided the story gets no spoken
> voices, only sounds. This page was not brought up to date with the last
> round: the voices in the clips are now American, the background is in both
> scene videos, and the voice table, times, file list and `checks.txt` below
> describe the earlier round. The film's accent clip has its own page:
> [film-accent/NOTES.md](film-accent/NOTES.md); holding the chosen voices is in
> [film-one-voice/NOTES.md](film-one-voice/NOTES.md).

Nothing in the game changed: no code in `apps/client`, no pull request, the
story switches as they were. **Nobody has listened to any of this yet.** It
was made and checked by machine only.

| File                             | What it is                                                               | Length |
| -------------------------------- | ------------------------------------------------------------------------ | ------ |
| `a-good-while-en.mp4`            | "A Good While", pages 1 to 7 of 10: English words, English voices        | 45.2 s |
| `a-good-while-vi.mp4`            | The same pages: Vietnamese words, the same English voices                | 46.5 s |
| `a-good-while-en-background.mp4` | Video 1 again, with a new background under the voices                    | 45.2 s |
| `a-good-while-vi-background.mp4` | The Vietnamese one, with the same background                             | 46.5 s |
| `casting.mp4`                    | Each speaker's picture, name and one other line of theirs from chapter 1 | 20.2 s |
| `takes/`, `checks.txt`           | Each line by itself; what the check found                                |        |

The scenes are the game's own comic player, read by its Auto at 852 × 393,
with its own sounds. **This comic has no song in the game, so the first two
videos have no music.** To compare, play `a-good-while-en.mp4`, then
`a-good-while-en-background.mp4`: same picture, same voices, same loudness of
voice; only what is behind them differs. Its sounds dip under a voice. The casting clip has the Lobby's song
quietly under it, to show a song dipping; that clip is made for this demo and
is no page of the game (its header still says "A Good While").

## Who speaks

| Speaker   | Stock voice (Kokoro's grade) | Shaping                                                    | Middle pitch |
| --------- | ---------------------------- | ---------------------------------------------------------- | ------------ |
| Cragmuff  | `bm_lewis` (D+), British     | Down 1 semitone, a bigger mouth, a fast rough shake        | about 86 Hz  |
| Terradon  | `bm_george` (C), British     | Down 1, a slightly bigger mouth, airy, slow, an old quiver | about 135 Hz |
| Wombolder | `am_eric` (D), American      | Up 3, a mouth 1.12 times smaller, blunt; pauses put in     | about 190 Hz |
| Narrator  | `bf_emma` (B-), British      | None: a person telling a story                             | about 183 Hz |

None is a voice of the film (Voltkit `af_heart`, Pyranda `bf_isabella`,
Mossloth `am_michael`), and those three don't speak here. Everything follows
`scripts/series/VOICES.md` on `claude/series-do-not-open-ep1`.
Exact numbers: `scripts/story-voices/lines.json`.

## The new background

The rule that courts have no ambience stands. This is one comic, and a demo.

| When (English) | What you should hear behind the voices                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 0 to 12 s      | The mountain's low, out-of-tune hum, a rumble as the dust falls, open air. No music. A rock lands beside Cragmuff at 10.2 s             |
| 12 to 21 s     | The hum dies away. Air and two birds. After "Hmph", only a bird answers                                                                 |
| 21.7 s         | The song comes in, slowly, between "Why didn't you ask for help?" and "A mountain doesn't ask."                                         |
| 33 to 41 s     | The quiet page: the song has the room to itself. Day air crosses into evening air and crickets; each of the three is heard sitting down |
| 41.2 s         | The song reaches its home chord exactly as the card page opens, and rings out. A rustle of paper                                        |
| 42.7 s         | "They drew my horns too small.": no music, only crickets, so the joke stands alone                                                      |

**The song is the owner's own:** seven bars from the middle of the Lobby's
song (98 to 114 s), where the band stops and one gentle tune is left, played at
82% speed at the same pitch. It ends on a chord from an earlier bar, because
the drums come back where the passage ends.

**Left out:** the far-off village. The scene is by the mountain's north wall,
and I found no CC0 recording that said "village" and nothing else.

Through a phone speaker's range (300 Hz to 9 kHz), where both sound at once,
the voice is over the song by 16 dB, the new effects by 18 dB, the hum by 24 dB
and the bed by 26 dB. On the quiet page, with nobody speaking, the song comes up
to about 5 dB under a voice. The song goes down
0.6 s before a voice and stays down through short rests, so it doesn't pump.
Second by second: `scripts/story-voices/layers.py`.

### Sources

Each license was read on the file's own page on 27 Dec 2026. All are CC0 1.0
except the song.

| Used for              | File                                                                          | Author                       | Source                                                                |
| --------------------- | ----------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------- |
| Song                  | `music/lobby.m4a`                                                             | The owner (made with Gemini) | In the game ([music.md](../../music.md))                              |
| Day air and birds     | `park_ambience_birds.wav`                                                     | Thimras                      | <https://opengameart.org/content/park-ambiences>                      |
| Evening air           | `park_ambience_wind.wav`                                                      | Thimras                      | <https://opengameart.org/content/park-ambiences>                      |
| Crickets              | `crickets_1.mp3`                                                              | Wolfgang\_ (names Ted Kerr)  | <https://opengameart.org/content/crickets-ambient-noise-loopable>     |
| Three near birds      | `birds-isaiah658_0.ogg`                                                       | isaiah658                    | <https://opengameart.org/content/ambient-bird-sounds>                 |
| Rock landing, sitting | `Fantozzi-StoneL1`, `-SandL2`, `-SandR1`, `-SandL3` (`Fantozzi-footsteps.7z`) | Fantozzi, sent in by qubodup | <https://opengameart.org/content/fantozzis-footsteps-grasssand-stone> |
| Cloth                 | `cloth2.ogg`, `cloth4.ogg` (`RPGsounds_Kenney.zip`)                           | Kenney                       | <https://opengameart.org/content/50-rpg-sound-effects>                |
| Card                  | `Paper Sound - 1.wav` (`sounds_6.zip`)                                        | Luckius                      | <https://opengameart.org/content/various-paper-sound-effects>         |
| Hum, rumble           | `story-hum.m4a`, `story-rumble.m4a`                                           | In `sounds/CREDITS.md`       | In the game                                                           |

### In the game (a proposal, nothing built)

- **Size:** measured as AAC, the song's passage is 0.29 MB, a 20 s day bed
  0.13 MB, an evening bed about 0.13 MB, the hum 0.09 MB: about 0.65 MB for
  this comic. The beds are places, so other comics in the same place reuse
  them. Decoded, the song's 24 s take about 6 MB and each 20 s bed 2.6 MB
  (32 kHz), let go when the comic closes.
- **Loading:** asked for as the comic opens, like its sounds. A bed or song
  that hasn't arrived stays silent; nothing waits for it.
- **Sliders:** the song follows Music; the bed, hum and effects follow Sound.
  Either at 0 is silent.
- **Reading by hand:** a player may stay on a page. So a bed loops (the repeat
  crosses over 1 s, no seam), and the song starts on its page, may run out,
  and never restarts; its ending then can't be timed to the card. A tap on
  "Next" to the card page fades it over 1 s. The exact landing is Auto's only.
- A page would name its bed and song as data, as `ComicSong` does today.

## Finding: the pages are too short for voices

Seven pages last 38.6 s today and need 45.2 s with voices, 17% more. Times are
for English; with Auto on.

| Page             | Today  | With voices | Second bubble         |
| ---------------- | ------ | ----------- | --------------------- |
| `holding-it`     | 6.1 s  | 8.2 s       | 2.4 s, moved to 4.2 s |
| `kept-away`      | 3.8 s  | 4.0 s       |                       |
| `with-your-face` | 4.8 s  | 7.2 s       | 2.6 s, moved to 5.5 s |
| `did-not-ask`    | 4.8 s  | 5.0 s       | 1.9 s, moved to 2.5 s |
| `then-dont`      | 6.7 s  | 8.5 s       | 2.1 s, moved to 2.8 s |
| `quiet`, `horns` | 12.4 s | 12.4 s      |                       |

The page's length is the small part. **On all four pages with two bubbles, the
second came up while the first was still being said**, so it has to wait too.
The game would work both out from each line's length, as this demo does
(`scripts/story-voices/before.ts`), with nothing timed by hand. The camera
and faces keep today's times, so a camera can rest before the last word.

## Mouths

The comic's figures can't move their mouths with a voice today, so they don't
here. A champion's head is one picture with one mouth. The film's code that
draws more (`talking-heads.ts`) could be brought over, but the comic paints
its figures ahead another way, and Cragmuff and the villagers are drawn by
other code again. That is a piece of work of its own, not a switch.

## How much there is to say

Bubbles and captions, counted from the comics' data. Minutes are the words
times this demo's own pace (0.31 s a word, 15 lines), so an estimate. Size is
AAC, mono, 48 kbit/s, measured on these lines at 0.40 MB a minute.

| Chapter   | Lines     | Words     | Minutes | Size       |
| --------- | --------- | --------- | ------- | ---------- |
| **1**     | **106**   | **1,033** | **5.3** | **2.1 MB** |
| 2         | 99        | 796       | 4.1     | 1.6 MB     |
| 3         | 113       | 907       | 4.7     | 1.9 MB     |
| 4         | 98        | 837       | 4.3     | 1.7 MB     |
| 5         | 164       | 1,425     | 7.4     | 2.9 MB     |
| 6         | 154       | 1,286     | 6.6     | 2.6 MB     |
| 7         | 146       | 1,214     | 6.3     | 2.5 MB     |
| Finale    | 120       | 855       | 4.4     | 1.7 MB     |
| **Total** | **1,000** | **8,353** | **43**  | **17 MB**  |

Chapters 3 to 7 and the finale were counted on `claude/story-all-trial`
(27 Dec), which isn't on this branch, so their words may still change. Not
counted: the player's 45 replies, lettered sounds, and lines said in fights.

## In the game (a proposal, nothing built)

- **Loading:** one file a line, fetched when a comic opens, the way its sounds
  already are (`comicRecordings`), and let go when it closes. A chapter 1
  comic is about 20 s of speech: some 0.13 MB to fetch and 4 MB decoded.
  Nothing at the game's start, nothing in a fight, nothing in the offline
  bundle. A line that hasn't arrived is left silent; the comic never waits
  for it beyond the short wait its sounds have now.
- **Tap:** a first tap finishes the page, as now: all bubbles are up and the
  voice fades out in about 0.1 s. The next tap turns the page. A voice never
  crosses to another page, and Skip and Back fade it too.
- **Replies:** they come after the last bubble, as now, not after the last
  word, so nobody is held up. Picking one fades the voice. "You" stays
  silent: it can be any of 18 champions, in any skin.
- **Auto:** the page goes at whichever is later, the reading time or the last
  word, as in this demo.
- **Settings → Voices:** a switch and its own volume beside Music and Effects.
  Off, no voice is fetched and pages keep today's times. A note says the
  voices are in English. Suggested: on for English; for other languages, the
  owner's call after the Vietnamese clip.

## Voices for everyone

The story has **59 named speakers and a narrator**, more than the 40-odd we
had in mind. 29 have ten lines or more; the other 30 say nine or fewer.

Of Kokoro's 28 English voices I would use **18**. I leave out ten whose names
match, or look like, big providers' own: `alloy`, `aoede`, `kore`, `nova`,
`sky`, `echo`, `fenrir`, `onyx`, `puck`, `fable`. Several of the 18 have everyday names (Sarah,
George, Eric, Lewis…) that other companies' voices may have too; that was not
checked, and Cragmuff's, Terradon's and Wombolder's are among them.

1. The three film voices stay with Voltkit, Pyranda and Mossloth, and the
   narrator keeps `bf_emma`, unshaped, for that voice alone.
2. The best of the other 14 go first to those with the most lines (Wombolder,
   Tidefin, Cindrake, Halcyra, Duskveil, Lumoth).
3. Then each stock voice is shared by about four speakers, told apart by
   pitch, mouth size, air and pace, and **never two of them in one chapter**
   where it can be helped. The finale, with 24 named speakers, is where it
   can't: there, never two in one comic.
4. Villagers with a line or two come last and may share a shape across
   chapters. Fizz and Crackle share one stock voice on purpose, one up and
   one down. Inkpurr and its copies are one voice.

## Checked

- **Words:** the recognizer heard every line right in the finished mix but
  one: "Hmph" comes out as "Humf", or spelled out.
- **Time:** each voice starts 0.10 s after the first trace of its bubble, and
  is over about half a second or more before its page goes. No two voices overlap.
- **Level:** every line within 0.8 dB of the others; no clipping, highest peak
  −4.5 dBFS. The biggest jumps between samples are "s" sounds, not clicks.
- **Picture:** pictures 0.5 s apart looked at in both scenes, and every
  frame's words read by script: none cut, early, late or out of order.
- **With the new background:** the same check on the two new videos. Voices
  are as loud as in video 1 (within 0.5 dB), highest peak −4.4 dBFS, nothing
  clipped. One more line is misheard, in the Vietnamese cut only: "Me neither"
  as "you mean neither". The recognizer slips there with almost any sound
  behind it, even the air alone, so that take is the least clear one.
- **Not checked:** how any voice or the background sounds, whether the song's
  slowing down can be heard, whether the acting fits, whether the
  "s" sounds are harsh, and playing on a real iPhone (the files are H.264 High
  4.0 and AAC, which iPhones play).

Making it again: `make_takes.py` from the film's branch with `lines.json`,
then `plan.mjs`, `scripts/comic-clip` with `BEFORE` and `BEFORE_WITH`, then
`mix.py` (`--background` with a folder of the files above) and `check.py`, all in `scripts/story-voices/`.
