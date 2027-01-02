# The Plaza's animals

The corgi and the cat first; the birds, ducks, koi, butterflies and
dragonflies are under ["The small ones"](#the-small-ones).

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
- **`animal-life.ts`**: steps both, a frame on.
- **`plaza-animals.ts`**: draws both for `plaza-scene.ts`.

Day or night is each phone's own clock, so it never changes where they are,
only what they do there (`atNight`).

## Giving way

Owner, 1 Jan: "tất cả con vật trong plaza đều thông minh biết né người khi di
chuyển và tương tác đúng ko?" `giving-way.ts` stands between the timetable and
where an animal is:

- **It steers.** Fifteen times a second it weighs a few ways and speeds: how
  near each would bring it to everybody in the next second and a half, how far
  it is from where it wants to go, and what a change of side costs, so it
  doesn't dither. It goes round people, the ball and the other animal, waits
  where there is no room, and takes another way round (`plaza-path.ts`) when it
  is stuck.
- **Its day runs late, and catches up.** Held up, it goes on with its day from
  where it is and hurries (1.4 times its walk); what it has missed of standing
  about is skipped. Undisturbed it is where the timetable has it, to the pixel,
  so everybody sees the same dog again soon after.
- **Nobody can pin it or push it off open ground.** Trodden on, it steps out at
  a dash; cornered, it slips by. Somebody who dashes at the corgi over and over
  can overlap it at moments, never hold it.
- **Resting, it makes room** for somebody who takes its place: the corgi shifts
  a step, the cat slips off further (`shy`).
- **Its own places are ground to it** though a player can't stand there: each
  has a way in from the nearest open ground (`animal-life.ts`).

A body's width is the player's own (`PLAZA.radius`) and the animal's
(`CORGI_GAIT`, `CAT_GAIT`).

## How they are drawn

In `apps/client/src/hub-art/animals/`. `heading.ts` puts a body's joints on the
page for each of five ways it can face; `turned-body.ts` draws it from baked
parts, with live legs. Walking, standing and sitting are drawn from every side.
All other poses (`corgi-poses.ts`, `cat-poses.ts`) are drawn from the side, so
the animal turns side on first. A pose says how far each joint is from
standing, and the body eases from the last one. Feet stay where they are put
on the ground (`gait.ts`).

**Every view is one body.** `scripts/plaza-animals/figures.py` holds each
animal as simple solids, and `measure.py` renders them in Blender for the five
ways and for standing, walking and sitting. The drawing is corrected to that;
Blender is the measure, never the picture. They are seen from 22 degrees up,
as the champions beside them are drawn, not from the ground's own 40.5
([world-art-perspective.md](world-art-perspective.md)): from there one looks
down on their backs, and the neck stretches. From behind, the head stands over
the back, in front of it.

Everything baked is baked while the Plaza opens (`warmAnimalPoses`).

## The small ones

`apps/client/src/plaza/wildlife/`, a file each. Each phone works them out for
itself. With nobody near, the ducks, koi and butterflies are on the rounds they
always had, and leave them by a `Stray` (`stray.ts`): an offset that eases out and
back, so nothing jumps.

- **Pigeons and the sparrow** (`square-birds.ts`) fly up from who runs or walks
  at them and from the corgi and the cat, and land where nobody is. Round
  somebody who stands they walk; after six seconds one comes near.
- **Ducks** (`ducks.ts`) look up and glide over to somebody at the pond's edge,
  one each side, and swim off from a splash. Never on the fishing line, never
  over each other.
- **Koi** (`koi.ts`) gather below them, and dart from a splash.
- **Butterflies** (`butterflies.ts`) lift aside and keep off everybody's body;
  one at a time comes down beside somebody who stands still.
- **Dragonflies** (`dragonflies.ts`) do the same over the pond, east of the
  anglers' water.

Whoever comes waits where the person doesn't hide them (`hides` in
`round-them.ts`).

Nobody on the dock draws the ducks or the koi: that water is the anglers'. The
ball can't leave its pitch, which ends 180 px short of the pond.

## Low and Reduce motion

Low keeps everything they do, with fewer bits of earth and drops. Reduce motion
keeps the poses without the fidgeting: no flying earth or drops. Both give way
just the same. The small ones are not on Low.

## Looking at them

`LOOK=pets-film` in `scripts/plaza-look/` films each scene in the real Plaza,
waiting for the animal to come there by itself; `LOOK=manners-film` films them
all among people.

## What they cost

Drawn whole, either takes 0.35 to 0.5 ms on a desktop's canvas. At rest they
are kept as a picture (`rest-picture.ts`) painted again 24 times a second, 12
on Low. On the emulated slow phone (`LOOK=perf`, standing in the square, four
pairs, 1 Jan) the Plaza drew 9.75 frames a second on High against 9.85 before
this work, and 27.6 against 28.1 on Low, where the corgi used to be left out.
Without the pictures (seven pairs) it
lost about 5% on High and 6% on Low; single runs differ by more than that.

Giving way and the small ones' manners (2 Jan) take about 0.04 ms of a frame
with thirteen people near. In the square (six pairs) the slow phone drew 26.3
frames a second on Low against 26.9 before, and 9.5 on High, the same as
before. At the pond among twelve people it drew 32.3 on
Low against 32.6 (seven pairs). On High there, each frame draws the same animals
with as many strokes and pictures as before (three counted runs each), and the
frame rate came out 9% lower, level and 1% higher in three batches (26 runs
against 20): no cost found, a few percent not ruled out. Two earlier batches, 4
and 5% lower, had pigeons set down by the pond, which now fly off from people. The baked
parts of all the Plaza's animals take 1.66 MB.

While the camera moves the picture is painted every frame: held over, it
would fall between two pixels and its edges go soft 24 times a second. And
when an animal leaves a resting pose it is first brought up to the frame
before, or it would start with a jump.
