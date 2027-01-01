# Moment Reels

Short upright Reels (1080 x 1920, 30 a second) that each tell one moment of one
real bot match: a hook, the round as it was played, a knockout, the end card.
Nothing is staged and nothing is slowed. What a Reel may add is here, once, for
every Reel: lines, a count, a mark on a spot of the court, a photo, a
quick rewind and cuts inside the match.

## Make one

1. **Find the round:** `scripts/pvp-video/cast-moments.ts` plays duels and
   lists the rounds that hold a moment, best first
   (`scripts/pvp-video/README.md`, "Casting by a moment").
2. **Tell it** in `reels.ts`: the round, whose story it is, the edit, the
   lines. Times in the fight are the round's ticks; times on the Reel's clock
   are seconds. `tests/unit/moment-reels.test.ts` holds each entry to the rules
   (over 20 s, lines long enough to read twice, words we never use).
3. **Look before filming.** `REEL_OUT` is a folder outside the repo; films and
   stills are never committed to a branch that reaches main.

```bash
export REEL_OUT=<folder> REEL=sloth
PLAY="npx playwright test --config scripts/instagram/moment-reels/playwright.config.ts --trace off"
npx tsx scripts/instagram/moment-reels/dump.ts $REEL   # the round, seconds
STILLS=72,286,435 $PLAY record.spec.ts                 # those ticks, about 2 min
STILLS=0,300 npx tsx scripts/instagram/moment-reels/draw.ts $REEL # Reel frames with their words
```

4. **Film it:**

```bash
$PLAY record.spec.ts                                   # the whole fight
$PLAY sound.spec.ts                                    # the game's own sound
npx tsx scripts/instagram/moment-reels/draw.ts $REEL
npx tsx scripts/instagram/moment-reels/cut.ts $REEL    # length, size, md5
```

Or all of it with one command, the same again after the game has changed:
`make.sh $REEL draft` makes one film to judge, `make.sh $REEL` all four.

`draw.ts` and `cut.ts` take `tiktok` after the Reel's name: the same film with
the logo alone on its end card. `draw.ts` lists the frames where a word or the
logo lies over a fighter, its name or its bar: that list must be empty before
the end card.

## Who does what

| File                      | Its job                                                |
| ------------------------- | ------------------------------------------------------ |
| `reel.ts`, `reels.ts`     | What a Reel is; the Reels                              |
| `edit-list.ts`            | Which tick each frame shows, and how                   |
| `camera.ts`, `upright.ts` | Both fighters large and in the picture; the page       |
| `film-patches.ts`         | The hero's bar in green; combo words left out          |
| `dump.ts`                 | Plays the round again and saves it                     |
| `record.spec.ts`          | Films it in the real client                            |
| `overlay.ts`              | What lies over each frame, as numbers                  |
| `page.ts`, `end-card.ts`  | How that looks                                         |
| `clear.ts`, `draw.ts`     | Draws the frames, and checks nothing covers fighters   |
| `sound.spec.ts`, `cut.ts` | The sound; the finished file                           |
| `after-end.ts`            | Everyone stands after the last blow, the winner cheers |
| `punch.ts`                | A blow the camera feels, over running play             |
| `photo.ts`                | A stop: a flash, and the picture is a photo            |
| `tags.ts`                 | A close photo's words, each with its arrow             |
| `cues.ts`                 | The count's pop, the photo's whistle                   |
| `make.sh`                 | Every step, from the round to the finished films       |
| `songs.ts`                | Each Reel's song, a bar of it on the knockout          |
| `voice.ts`                | The narrator over the sound                            |

Every Reel has its own song, never the last one's: `song` says which bar opens on
which tick, best a bar where the band comes back, on the knockout. The recording
is the game's own (`apps/client/src/music/`).

**To replace before the next filming:** the songs in `reels.ts` are the game's
own, and a new Reel doesn't play them any more (owner, 31 Dec: "Reel sau này
dùng nhạc riêng không phải AI đi"; docs/instagram.md on main, "New Reels carry
music of their own"). Each Reel gets its own music, two or three versions for
the owner to choose from, with its strongest beat on the knockout (`on`).

The fight never just stands: a still picture reads as a lagging video (owner,
30 Dec), even with a slow push-in. To stress a blow, `punches` has the camera
jump in and ease back while play runs, best with the count going up on the same
tick. Where the idea needs a stop, it is a `photo`: a flash, then a tilted,
framed still over the dark court, which drops back before play goes on.
A moment too quick to read (a pull is one tick) is a photo taken `close`: its card
shows only those two, larger, and `tags` point at each with a word. `draw.ts`
prints any word or arrow that lies over a fighter, its name or its bar.

`voice` puts a recorded take's lines on the film's clock; the take is
`$REEL_OUT/voice/<take>.mp3`. A Reel has to work without sound, so a line never
says what the picture and its words don't, and never the result early.
`cut.ts <reel> instagram plain` makes the same film without the narrator.

A rewind leaps back through the fight and stays four frames at each place, so it
never flickers.

A photo and a rewind have no sound of the fight, only the song, which never
breaks, and the Reel's own cues (`cues.ts`).

`without` leaves the game's own words out of the picture: the combo words where
they lie across the moment a Reel tells ("How did the sloth win?"), an
ultimate's name where it lies over its fighter's face ("Goodbye").
The match, its damage and its result stay as played.
