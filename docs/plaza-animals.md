# The Plaza's corgi and cat

Owner, 1 Jan: "làm con chó và con mèo cử chỉ hành động đa dạng, thông minh và
kỹ xíu với nhiều góc hơn". Each thing they do has a reason in what is round
them, and they are drawn from every side.

## Who decides what

The code is in `apps/client/src/plaza/animals/`; nothing comes from the server.

- **`timetable.ts`: where they are.** Worked out from the server's clock alone,
  so everyone in the Plaza sees the same dog at the same bush. Time is cut into
  turns (20 s for the corgi, 30 s for the cat): a walk to the next place, then
  one of the things that place is for. Places are dealt like cards, so none
  comes twice running.
- **`corgi-mind.ts`, `cat-mind.ts`: what each place is for, and what they do
  about you.** A new place or act is a row in the list. What they notice is a
  _whim_ (`mind.ts`): only while they stand somewhere, never so far that they
  are late for the next walk. Each phone works these out for itself, so two
  phones can differ for a few seconds, and agree again at the next walk.
- **`facing.ts`: turning**, by way of every side between.
- **`people.ts`: how fast people walk**, from where they are drawn. A body's own
  `sp` reads 0 for somebody strolling by.
- **`plaza-animals.ts`**: steps and draws both for `plaza-scene.ts`.

Day or night is each phone's own clock, so it never changes where they are,
only what they do there (`atNight`).

## How they are drawn

In `apps/client/src/hub-art/animals/`. `heading.ts` puts a body's joints on the
page for each of five ways it can face; `turned-body.ts` draws it from baked
parts, with live legs. Walking, standing and sitting are drawn from every side.
All other poses (`corgi-poses.ts`, `cat-poses.ts`) are drawn from the side, so
the animal turns side on first. A pose says how far each joint is from
standing, and the body eases from the last one. Feet stay where they are put
on the ground (`gait.ts`).

Everything baked is baked while the Plaza opens (`warmAnimalPoses`).

## Low and Reduce motion

Low keeps everything they do, with fewer bits of earth and drops. Reduce motion
keeps the poses without the fidgeting: no flying earth or drops.

## Looking at them

`LOOK=pets-film` in `scripts/plaza-look/` films each scene in the real Plaza,
waiting for the animal to come there by itself.

## What they cost

Drawn whole, either takes 0.35 to 0.5 ms on a desktop's canvas. At rest they
are kept as a picture (`rest-picture.ts`) painted again 24 times a second, 12
on Low. On the emulated slow phone (`LOOK=perf`, standing in the square, four
pairs, 1 Jan) the Plaza drew 9.75 frames a second on High against 9.85 before
this work, and 27.6 against 28.1 on Low, where the corgi used to be left out.
Without the pictures (seven pairs) it
lost about 5% on High and 6% on Low; single runs differ by more than that. The baked parts of all the
Plaza's animals take 1.63 MB, against 1.28.

While the camera moves the picture is painted every frame: held over, it
would fall between two pixels and its edges go soft 24 times a second. And
when an animal leaves a resting pose it is first brought up to the frame
before, or it would start with a jump.
