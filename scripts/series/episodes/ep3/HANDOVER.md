# Episode 3, "Stuck on You": where it stands

**Paused on 29 Dec 2026, 10:55 PM PT**, by the LEAD: the owner has changed how
the films are made (a moving draft first, then scenes of 15 to 20 s, each
approved and locked). Episode 2 tries it first. The LEAD wakes this session.
There is no joined cut of this version; `shots/pictures/whole-cut/episode-3.mp4`
is an older one, before these mends.

## What stands

- **Places and stills are approved.** The LEAD and the story room looked at the
  first and last frame of all 64 shots (commit f498c881cc,
  `film/pictures/first-and-last-1.jpg` to `-4.jpg`) and said: film on. The
  table of who is where is the story room's:
  `docs/series/story-room/continuity/ep3.tsv` on `claude/series-story-room`
  (its 29 and 30 follow this film since 360cf700b).
- **45** was mended after that: the chestnut lies on both paws
  (`film/pictures/45-chestnut.jpg`, agreed) and Coilemur looks down at it from
  1.6 s on (4685b3fa1d; told to the story room, not yet answered).
- **Captions**: `film/pictures/captions-before-after.jpg`.
- **The sound** is made by `render-sound.mts <folder> ep3`; its last levels read
  -16.4 LUFS, peak -2.0 dBFS. **Nobody has heard it.**

## Filmed

`film/filmed/shot-<shot>.mp4`, 47 clips, without words and sound, 720 x 1280:
good for a draft. The join takes the single frames at full size, which were too
big to keep (they are in the session's scratchpad, `k/`, as long as its container
lives), so a final cut films these shots again.

| Shots                                              | Filmed on                                                |
| -------------------------------------------------- | -------------------------------------------------------- |
| 4 to 8, 11                                         | f498c881cc                                               |
| 9, 10, 13 to 37, 39 to 45, 47                      | 4685b3fa1d (new sad and shout mouths, 45 as agreed)      |
| 2 (name-card), 2b (forty-floors), 3, 12,           | the cut before; their first and last frames are the same |
| 38 (five-shadows), 47b (the-night-passes)          | as on f498c881cc, to 0.1% of the picture                 |
| **Not filmed: 1, 46, 48 to 62**; **2b once more**: | its climber is "sad", and that mouth has changed         |

`film-clip` found nothing wrong in the 41 filmed that night. Looked at in strips
of small frames: 4, 8, 9, 10, 13 to 37. Not looked at: 5, 6, 7, 11, 39 to 45, 47.
Nobody has watched any at speed or on a phone.

## Left to do

1. Tremble flags of 9, 15, 27, 29 and 33: `clips/check-trembles.mts`, look, and
   a strip of each for the LEAD. Not begun on the new clips.
2. The LEAD's three points:
   - 29, the box is seen coming in from the left: **yes** (it slides in from
     0.27 s to 0.4 s).
   - 30, Pyranda is seen running out: **yes** (gone by 5.8 s, before the sheet
     flies up at 5.9 s; Voltkit takes the box along).
   - 59, Coilemur is seen leaving before the roof stands empty: **not filmed**.
     It hops off at 2.8 to 3.1 s of 3.3; the story room wants the empty roof for
     0.3 to 0.5 s, not longer: count the frames.
3. The arm check on the new clips (`clips/check-ends.mts <shot>`). It is proven:
   on the code of the old shot 40 it flags both arms in all 16 looks.
4. `film/check-jumps.mts --table <the story room's table>`: 150 jumps, 42 changes
   nobody saw, 23 holes, before 45's mend. Of the holes, 21 are those inside the
   cab once it is below the roof, one is the box in the close-up of 23, one is
   Mossloth in 35, where nobody is meant to be.
5. For the story room: strips of 12 frames a second of 4, 18 and 19, 30, 32 and
   33, 45, 51, 59 and 60.
6. Join (175 s at most), the sound under it, then the gate in
   `../../HANDOVER.md`.

7. Go through what the measuring desk found on 4685b3fa1d:
   `docs/series/story-room/continuity/ep3-found.md` at ebfa775ab on
   `claude/series-ep1-arms-1798453` (8 things there at once inside a shot, 19
   cuts where somebody is far off or up from its seat, 23 empty spots). It is
   read from the code, not the pictures: look at each before mending it.

8. Take episode 2's mend of Pyranda's lowered ears (71ccd1953 on
   `claude/series-do-not-open-ep2`, `EAR_ROOTS` in `engine/lay-parts.ts`: from the
   front both roots crossed on top of the head like a bow; the owner saw it
   there). Then look again at every shot where Pyranda's ears are `turned`:
   clips/down-the-stairs, it-said-hi and why-nobody-stays, and the stills they
   start from. The same branch gives each port its own package cache in
   `page.ts` (two servers at once spoiled each other's), which our two filming
   pages want too.

Known: 15 has part of Mossloth's face behind the door's frame.
`tests/unit/series-sound-script.test.ts` fails here on episode 1's sound script,
which is episode 1's to renew.

## Next step

Wait for the LEAD. Then, by the way that worked in episode 2: a moving draft of
the whole film from the code as it is, then scene by scene. Film with two pages at
most (a third makes them crash), from a checkout nobody edits.
