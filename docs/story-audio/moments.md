# The films' orchestra where a page turns

The owner asked on 31 Dec 2026 whether the music already bought for the films could serve the story's tense, funny and eerie moments. This is that idea on paper, and [bc-turns.mp4](bc-turns.mp4) is how it sounds: the direction with the story's own music (B), then the same with the films' orchestra where a page turns (C). **Nobody here can hear:** levels, timing and notes are measured, beauty is not.

## The rule

- **The story's tune plays the calm** and everything about the notes. The orchestra only plays a turn: a charge, a plot, a fright, a race.
- **It stops dead on the punch line,** or on its own last hit. That is what makes a moment, more than the music itself.
- **Never on a page with a Keeper's note, the Hum, the sour note or the "mm"** (checked by `plan_tables.py` for all 28 moments), and never two pieces touching without a rest.

## Do the two sound like one family?

**Not quite: cousins.** They share plucked strings, and their tunes sit in the same register (500–1,000 Hz), but the story's is a guitar and a kalimba, small and close, in a slow 3/4; the films' is a cartoon orchestra with clarinet, bassoon and brass, fast, in 4/4.

**The story's tune should lead.** It carries the Keepers' notes, which is the plot; the orchestra visits. To bring them closer, give the story's tune the orchestra's clarinet and bassoon in place of the guitar. That is the first of two other instrument sets of the same tune, both free; the second is piano and music box.

| Theme    | Key as made           | Beside the story's seven notes (C major)                                         |
| -------- | --------------------- | -------------------------------------------------------------------------------- |
| Everyday | About C major         | Fits as it is                                                                    |
| Sneaking | A minor, with some C# | Fits after a rest                                                                |
| Dread    | G minor               | Raised two semitones to A minor, its violins only: the low pulse reads as knocks |
| Chase    | A major               | Two of its notes are outside. Only after a rest, and it leaves for a fight       |

## Where it would play

28 moments in 28 of 107 comics. "Up to" is how long those pages last on Auto; most stop sooner.

**Dread is best kept for two:** `ch3.gate`, the first Echo that really is scary, and `ch5.night`, the one with your face. It closes a film episode, and the films' session asked that it stay rare. The other three then take the story's own tense loop. The sample was cut before that answer, so it plays dread in `ch3.opening`.

| Comic          | Pages                                 | Theme    | Part of it                        | What turns                                                       | How it stops                                                             | Up to |
| -------------- | ------------------------------------- | -------- | --------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ | ----- |
| `ch1.planA`    | softly                                | sneaking | figure                            | Turns to hiding: Plan A goes underground, on tiptoe              | Dead on "Too loud."; the crystal cave opens in silence                   | 8 s   |
| `ch1.planC`    | top to four-seconds                   | everyday | full                              | Plan B works, then the column tips: triumph turns to a fall      | Dead on the lettered KRUMP at the start of page bottom                   | 10 s  |
| `ch1.askWhy`   | gate-wins to three-plans              | everyday | full, then tune                   | Wombolder charges the gate, and the gate wins                    | Dead on BONK!, and again on SNORT; the answer is the story's own tune    | 9 s   |
| `ch1.oneNight` | everybody to all-day-long             | everyday | full                              | One match turns into the whole village playing all day           | End hit on Cragmuff's bonk in all-day-long; the sunset panel stays quiet | 10 s  |
| `ch2.wreck`    | the-wave                              | chase    | climb                             | Tidefin runs and the sea stands up behind it                     | End hit on the lettered SPLOOSH at 3100 ms; washed-up is silent          | 4 s   |
| `ch2.stuck`    | watch                                 | everyday | light                             | Tidefin's boast, one page before it is caught                    | Dead at the page's end; "…Okay. A little help?" plays in silence         | 4 s   |
| `ch2.practice` | far-below to deeper                   | sneaking | figure                            | Turns to spying: the feared king is practicing its HALT          | Dead on the third "HALT."; "…It's practicing." plays in silence          | 9 s   |
| `ch3.opening`  | last-flame to boo                     | dread    | violin, or the story's tense loop | The last light goes out, and something giggles in the dark       | Dead on the lettered BOO!, before "Did that work?"                       | 10 s  |
| `ch3.maze`     | up-on-the-roofs to echoes-on-the-roof | sneaking | tune                              | The hunt turns round: they hide and let the copies come          | Rests on "Then the one not grinning."                                    | 12 s  |
| `ch3.gate`     | it-is-scary to it-grew-hands          | dread    | violin; first choice              | Duskveil meets an Echo that really is scary                      | Dead on "And it never asks if it worked."                                | 12 s  |
| `ch3.yawn`     | in-its-cup to not-yet                 | dread    | violin, or the story's tense loop | Mystowl sees something in its tea and hides it                   | Dead on "…Not yet."; the giant yawn follows in silence                   | 9 s   |
| `ch4.opening`  | know-the-way to catch-me              | everyday | tune                              | Astrabun dodges the question and turns it into a game            | Dead on the lettered fwip at 4600 ms: it is gone                         | 10 s  |
| `ch4.captain`  | keep-moving                           | chase    | strings                           | The dozing owl's Echo drops stars on you: run                    | End hit on "Keep moving!"                                                | 9 s   |
| `ch4.bridge`   | they-smelled-it                       | dread    | violin, or the story's tense loop | A calm night of mochi turns: nightmares rise round the bridge    | Dead on "All of them."                                                   | 5 s   |
| `ch5.photo`    | ta-daa to the-flash                   | everyday | full                              | Halcyra's grand entrance turns a quiet street into a photo fight | Dead on "I want to be in it!"; silence for the last Echo joke            | 18 s  |
| `ch5.doorstep` | a-show to how-many                    | everyday | light                             | Lens standoff turns into a costume parade                        | Dead on "How many costumes?"; "ALL of them." lands in silence            | 12 s  |
| `ch5.atrium`   | sir-gleam to it-sounded-sad           | sneaking | figure                            | From "Halt!" the party sneaks past a guard who can't see         | Dead on "I can't see anyone."                                            | 15 s  |
| `ch5.night`    | your-face                             | dread    | violin; first choice              | A calm homecoming turns eerie: an Echo stands at the fountain    | Dead before "It had your face."; the line lands in silence               | 9 s   |
| `ch6.canyon`   | ember-rain to two-echoes              | chase    | strings, then bass and tune       | Embers rain down and two Echoes appear: real danger              | End hit on "Then I'm yelling at the sky."                                | 13 s  |
| `ch6.grove`    | forty-six                             | sneaking | figure                            | The count comes up one short: who took the chestnut?             | Dead on Puff's "I only wanted to roast it."                              | 6 s   |
| `ch6.square`   | first-bowl to wax-melts               | everyday | full                              | First hearth lit: the frozen village wakes and the road opens    | End hit on "The road's open!"                                            | 10 s  |
| `ch6.terrace`  | three-braziers                        | chase    | strings                           | Talking fails; the rescue plan starts                            | End hit on "Let's go!"                                                   | 6 s   |
| `ch7.opening`  | let-go to stuck                       | everyday | tune                              | After the THWACK, two rivals find they are stuck together        | Dead on "We're stuck."                                                   | 11 s  |
| `ch7.roof`     | surge-coming                          | chase    | strings                           | A surge wakes every Echo in the street                           | End hit on "Every one for itself!"                                       | 9 s   |
| `ch7.listen`   | two-short to missing-word             | sneaking | figure                            | Counting notes turns up the story's puzzle: something is missing | Dead on "So what's the word?!"; the answer is silence                    | 14 s  |
| `ch7.beat`     | the-climb                             | chase    | bass and tune                     | A race up the stair between two thunderclaps                     | End hit on "Go, go, go!"                                                 | 8 s   |
| `ch7.lastNote` | so-where to the-hunt/1                | chase    | strings                           | The whole hunt sets off to snuff the note                        | Dead on Tidefin's "No."                                                  | 13 s  |
| `c8.opening`   | echoes                                | sneaking | figure                            | Eighteen friends try to sneak past Echoes that hate noise        | Dead on "I WAS WHISPERING!"                                              | 7 s   |

## The film

`ch1.askWhy` (funny), `ch3.opening` from the gardens to BOO! (eerie), `ch7.beat` (tense): 70 s a side, 2 min 26 s with the cards. Both sides are evened to −25.6 LUFS and have the same 8 sounds; only the music differs.

| In the comic       | B                                            | C                                                                                                                      |
| ------------------ | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Funny, 0–27.3 s    | Wind, then the story's tune from 10.3 s      | Everyday for the charge, dead on BONK (1.8 s); again for 2 s, dead on SNORT; the same tune from 10.3 s                 |
| Eerie, 28.9–46.5 s | The tense loop from the last flame to BOO!   | One violin from the last flame, 15 dB louder by BOO!, dead on it (42.9 s)                                              |
| Tense, 48.1–68.2 s | The tense loop from "So we tussle them both" | Only the storm until the climb; then the chase (60.3 s), its bass and tune on "Then we climb", its last hit at the end |

In both, `ch3` and `ch7` borrow chapter 1's loops, because their own aren't written. The sneaking theme isn't in the film.

## Size, memory, license

- Cut to the parts used, the four themes are 129 s: **1.6 MB** as AAC at 96 kbit/s, fetched with the first chapter that needs them. Decoded, all four take about 33 MB, and one moment needs one theme (3 to 12 MB). They are dropped for a fight.
- Together with a chapter's two loops (35 MB) that is less than two fight songs (41–46 MB each).
- **The films' session agreed** to all four themes, copies and cuts only (issue #320, 31 Dec 2026). It read ElevenLabs' terms again that day: a small developer's game may use them on the Starter plan, as [../music.md](../music.md) says. No new credits.
- My time: this sample and the lists took about a quarter of an hour, six minutes of it filming. Putting the 28 moments in the game is about half an hour more on top of the direction's six, plus the tests' waiting.
