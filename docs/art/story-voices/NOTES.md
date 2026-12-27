# Story chapter 1 with voices: a demo to judge

Nothing in the game changed: no code in `apps/client`, no pull request, the
story switches as they were. **Nobody has listened to any of this yet.** It
was made and checked by machine only.

| File                   | What it is                                                               | Length |
| ---------------------- | ------------------------------------------------------------------------ | ------ |
| `a-good-while-en.mp4`  | "A Good While", pages 1 to 7 of 10: English words, English voices        | 45.2 s |
| `a-good-while-vi.mp4`  | The same pages: Vietnamese words, the same English voices                | 46.5 s |
| `casting.mp4`          | Each speaker's picture, name and one other line of theirs from chapter 1 | 20.2 s |
| `takes/`, `checks.txt` | Each line by itself; what the check found                                |        |

The scenes are the game's own comic player, read by its Auto at 852 × 393,
with its own sounds. **This comic has no song in the game, so the scene has no
music.** Its sounds dip under a voice. The casting clip has the Lobby's song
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
- **Not checked:** how any voice sounds, whether the acting fits, whether the
  "s" sounds are harsh, and playing on a real iPhone (the files are H.264 High
  4.0 and AAC, which iPhones play).

Making it again: `make_takes.py` from the film's branch with `lines.json`,
then `plan.mjs`, `scripts/comic-clip` with `BEFORE` and `BEFORE_WITH`, then
`mix.py` and `check.py`, all in `scripts/story-voices/`.
