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

- Step 1 (voice test) is approved, voice style `words`. Step 2 (rough cut) is
  `renders/ep1-step2-rough.mp4`, 2:29.1. The film in code is newer: 2:31.6.
- The owner is choosing a revised script. Until the agreed one arrives: change
  no word, film no new scene, make no final render.
- Posted nowhere. Nothing goes to main, no pull request, no game code.
  Commit subjects end with `[skip ci]`.
- Read no line again: the voices are being chosen elsewhere. The new recipe
  comes with the agreed script, and the mouths are filmed to it then.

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
| Peeking         | Mossloth R         | Voltkit, ear to it   | Pyranda, a ball       | on the table, 10  | night |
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

## Takes

`episodes/ep1/takes/<line id>.wav` and `takes.json`. Changing a line's words
means a new take (`voices/make_takes.py`, `takes-recipe.json`) and
`voices/hear_takes.py`, the recognizer, on that line. The model's files stay
out of the repo.

## Rules the code holds

- A head can't be pushed sideways: its face would stay behind
  (`engine/figures.ts`). A head on its side is `props/listening.ts`.
- Music ends in its own time, or is marked `stops` because something happens.
  `sound/music.ts` refuses a cue that would cut its closing note.
- The box has one size and one label; only its number changes. The stamp
  can't be read, even paused.

## Open

- The agreed script, then step 3.
- Nobody here can hear: the sound is measured and read by a recognizer only.
