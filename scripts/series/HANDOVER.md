# Episode 1: where it stands

Written for whoever carries on. How the studio works is in
[README.md](README.md), the voices in [VOICES.md](VOICES.md).

## The gate: nothing reaches the owner before this (episodes 1 to 5)

A mistake is found while it is cheap. In this order, never a full render to
look for faults:

1. The script is agreed.
2. One still for each shot, its key pose, all on one sheet. Checked by whoever
   films, then by the coordinator.
3. A low-resolution moving cut with voices and music. Checked by both again.
4. Only then one full-size render. The owner sees this one only, unless a
   choice is theirs.

Every shot, from the stills on:

- **At a glance.** 300 px high, no sound, no caption: who, doing what, with
  what. If it needs explaining, draw it again.
- **In black.** Each key pose as a filled black shape, 200 px high, still says
  who and what. Start from the action, then draw the parts. Where a thing
  hides the body and the outline is one lump (somebody behind a box, a bag
  held before the belly), the color picture at 300 px decides instead.
- **Hands.** Which paw holds what; both seen, and apart; arms from the
  shoulders; no thumb; nothing in a lump; nothing held over a mouth or eyes.
- **Bodies, at 3x.** Face on the head; neck, shoulders, back, cape and tail
  join up; no cut ends; the right thing in front.
- **Things** have thickness, material and a shadow where they stand. The words
  on them are right.
- **Over each cut:** sides, direction of travel, what each one holds
  and wears, the box's number and lid, day or night, the light.
- **Faces** fit the line. Eyes are on what is talked about.
- **Captions** are clear of faces and can be read twice. Music ends on its
  last note.
- **The scripts** are green on the final film: `check-faces.mts`,
  `check-tunes.mts`, and no jump between frames but the cuts.

Then a fresh look: the final file from its first frame, as somebody who has
never seen it. List everything odd before sending it on, with the shots looked
at and what could not be checked.

## State

As of 27 Dec 2026. The picture was last changed in `c2e0d92f`. Nothing is
being built: this waits on the script and the final takes.

- Step 1 (voice test) is approved, voice style `words`. Step 2 (rough cut) is
  `renders/ep1-step2-rough.mp4`, 2:29.1. The film in code is newer, 2:31.6,
  and has never been rendered whole. Step 3 (the finished film) is not begun.
- Posted nowhere. Nothing goes to main, no pull request, no game code.
  Commit subjects end with `[skip ci]`.

**Accepted by the coordinator** since the rough cut; the owner's own word on
each is still to come, unless the coordinator says otherwise:

| What                                                        | Where           | To look at                                           |
| ----------------------------------------------------------- | --------------- | ---------------------------------------------------- |
| Pyranda hugs a paper bag of chestnuts                       | 0:03.6 – 0:20.4 | `ep1-bag-and-ear-clip.mp4`, first part               |
| The door: thickness, hinges, a knob that turns              | 0:20.4 – 0:44.3 | `ep1-door-clip.mp4` (older than the knob's last fix) |
| Voltkit on the ceiling, and the cut from there to the ember | 1:04 – 1:12.4   | `ep1-bag-and-ear-clip.mp4`, second part              |
| Voltkit over the lid, one ear on it                         | 1:12.4 – 1:29.0 | the same                                             |
| The box's lid and its stamp                                 | wherever it is  | any clip                                             |
| The others come back from the right                         | 1:29.0 – 1:57.2 | `ep1-road-clip.mp4`                                  |

Left as they are, on purpose: at 1:13.7 – 1:15.1 Voltkit blinks three times,
since each look changes behind a blink; its pupils move little there, the
head's lean carries the look.

**Waits on whom:**

- The owner: the edits to the script. The voices are chosen: ElevenLabs, for
  Voltkit, Pyranda and Mossloth (this replaces number 4, chosen earlier the
  same day). Until the script is agreed: change no word, film nothing.
- The coordinator: has the final lines recorded once the script is agreed,
  the owner being told the credits first, and brings the files here with the
  script. Nobody here calls that service or uses the owner's account. Changes
  to the script go to the coordinator first.
- Whoever films, then: the list under "Takes", the changed scenes, and the
  gate above from its second step.

## Scenes in the film as it is now

| Starts | Ends   | Scene                                      | Files in `episodes/ep1/` |
| ------ | ------ | ------------------------------------------ | ------------------------ |
| 0:00.0 | 0:02.2 | Cold open                                  | `cold-open*`             |
| 0:02.2 | 0:03.6 | Name card                                  | `name-card`              |
| 0:03.6 | 0:20.4 | A slow day                                 | `slow-day*`              |
| 0:20.4 | 0:44.3 | At the door                                | `at-the-door*`           |
| 0:44.3 | 1:12.4 | The first knock (its own seconds 1.9 – 30) | `first-knock*`           |
| 1:12.4 | 1:29.0 | Peeking                                    | `peeking*`               |
| 1:29.0 | 1:57.2 | On the road                                | `on-the-road*`           |
| 1:57.2 | 2:31.6 | Night, and the 9                           | `night-and-nine*`        |

`x.ts` is what happens and when; `x-stage.ts` is who stands and moves how.

## Who is where, cut by cut

Left to right as seen. L and R: which way they face; F: to us.

| Shot            | Left               | Middle               | Right                 | Box               | Time  |
| --------------- | ------------------ | -------------------- | --------------------- | ----------------- | ----- |
| A slow day      | Mossloth R         | Voltkit F, on table  | Pyranda F, with a bag | none yet          | night |
| Door, all three | Mossloth R         | Voltkit F, behind it | Pyranda L             | on the sill, 10   | night |
| First knock     | Mossloth R         | Voltkit F, behind it | Pyranda L             | on the table, 10  | night |
| … its end       | Mossloth R         |                      | Pyranda, a ball       | on the table, 10  | night |
| Peeking         | Mossloth R         | Voltkit F, over it   | Pyranda, a ball       | on the table, 10  | night |
| Road, gliding   |                    | Voltkit R            |                       | on its head, 10   | day   |
| Road, running   |                    | Pyranda R, behind it |                       | with Voltkit      | day   |
| Road, a step    |                    | Mossloth R, last     |                       | with Voltkit      | day   |
| Road, the trip  |                    | Voltkit L, then sits |                       | flies off, left   | day   |
| Road, watching  | Pyranda R, runs up | Voltkit L, sitting   |                       | in the air, left  | day   |
| Road, the fall  |                    |                      | Mossloth R            | in from the right | day   |
| Road, back      | Pyranda L, then R  | Voltkit L, then F    | Mossloth R            | behind Mossloth   | day   |
| Night           | Pyranda R          | Voltkit F            | Mossloth L            | by the fire, 10   | night |
| Morning         | Pyranda R          | Voltkit F            | Mossloth L            | same place, 9     | day   |

On the first knock's end Voltkit is stuck to the ceiling, and the next scene
starts with it at the box: time has passed (Pyranda says five minutes). The
bag of the slow day is not seen again. The chestnut in Pyranda's paw is part
of its own look in the game.

## Film a piece again

```bash
npx tsx scripts/series/render-sound.mts <work> words
npx tsx scripts/series/check-tunes.mts <work>
npx tsx scripts/series/check-faces.mts
npx tsx scripts/series/stills.mts <folder> 105.4 106.1
npx tsx scripts/series/record.mts <work> <out.mp4> words 90-121
```

About five seconds of work for each second of film. Frames stay in
`<work>/frames` by number (second × 30): delete those a change touches. Don't
edit sources while it records, or the page reloads. The stems are
`<work>/stem-{voice,music,sounds,rain}.wav`; none are in the repo, they are
made again by the first command.

## Takes: all to be made again

`episodes/ep1/takes/<line id>.wav` and `takes.json` hold today's voices
(Kokoro, shaped by `voices/shape.py`). They stay only so that the film still
runs. The voices, the lines with their acting tags and the **trial** takes
(MP3) are in `docs/art/story-voices/film-elevenlabs/` on
`claude/film-voices-elevenlabs-1798404` (`3df3d200`). Trials are for the ear:
none goes into the film. Once the coordinator has brought the final files:

1. Replace all 27 takes, the three screams included. The film mixes no old
   voice with a new one. `takes-recipe.json`, `voices/kokoro.py` and
   `shape.py` go.
2. Turn the files into the WAV the film reads, and measure them for
   `takes.json`: length, last word, `mouth`. The lips are filmed to that. The
   measuring is in `voices/make_takes.py` (`mouth_of`, `level_of`, `evened`,
   `end_pitch`): move it out, it has nothing to do with Kokoro.
3. Time every line again to the final takes. In the 18 lines that have a trial
   take, what is heard grows from 27.1 s to 33.7 s, silence at the ends left
   out: "It says to the last door" by 1.5 s, "Is it okay?" by 1.2 s. Mossloth's
   get shorter. So: `at` and `until` of the captions, the cuts after them, and
   what the acting does on a word (a scene's `faces`, and the times in its
   `x-stage.ts`). The film stays under 2:50; it is 2:31.6 now.
4. `voices/hear_takes.py`, the recognizer, on every line. It couldn't make out
   the old "Polite." (Mossloth).
5. Write the new voices into `VOICES.md`: whose they are, and what the
   service's terms ask for a published film (its plan, a credit). Not looked
   up yet.

## Rules the code holds

- A head can't be pushed sideways: its face would stay behind
  (`engine/figures.ts`). Voltkit's head on the
  box is laid there whole, by `props/over-the-lid.ts`.
- Music ends in its own time, or is marked `stops` because something happens.
  `sound/music.ts` refuses a cue that would cut its closing note.
- The box has one size and one label; only its number changes. The stamp
  can't be read, even paused.

## Open

- The agreed script, then step 3.
- Nobody here can hear: the sound is measured and read by a recognizer only.
