# Adding a chapter's comic

A story comic is data, played by `apps/client/src/story/comic/`. Chapters
are written at the same time by different sessions, so each thing a chapter
adds is a **file of its own and one line in an index**. You never edit
another chapter's files, and one chapter's new place never asks another's
pictures to be painted again.

Read first: [scenery-style.md](scenery-style.md) and
[story-scenery.md](story-scenery.md) before you draw,
[localization.md](localization.md) for the words. The panels' script is the
chapter's document on `claude/story-design` (`docs/story/`).

## The steps

1. **The comic:** `comic/chapters/chapter-<n>-<name>.ts` exports one
   `Comic` (`comic-types.ts`; copy `chapter-1-opening.ts`). One comic per
   place on the trail. Then its line in `comic/comics.ts`.
2. **Its place:** `place: { before: "c2-t1" }` or `{ after: "c2-t8" }`, a
   stage's id. `after` plays once that stage is won, before the side stage
   it opens. Two comics at one place play in `comics.ts`'s order. The map
   takes it from there: it locks the comic until its place is reached,
   Continue plays it once, and the Notebook keeps it to read again. A side
   stage's `before` comic plays on the way to that stage and its `after` comic
   once it is won, never in the middle of the main trail (`world-model.ts`).
3. **Its stop on the map:** the comic that opens the chapter has a scene of
   its own: a row in `TRAIL_SCENES` (`story/world/trail/trail-scenes.ts`)
   for its id, then paint the trail ([story-trail.md](story-trail.md)).
   Every other comic finds its own place, a small book on the road between
   the two stages it plays between: nothing to add or paint.
4. **Its words:** keys in `i18n/areas/story/c<n>-<language>.ts`, all six languages. A line is
   at most `COMIC_LINE_MAX` characters (a Chinese, Japanese or Korean one
   counts two).
5. **Its places:** see "A new place".
6. **Its sounds:** see "A new sound".
7. **Look at it:** `?story-comic=<id>` on a development build, or
   `window.__storyComic.open(id)` in a visual test. Film it ("Filming a
   comic") and check the frames 0.2 s apart, in English and Vietnamese:
   nothing appears, vanishes or jumps that the script doesn't ask for, and
   each face agrees with its words and its sound.

`tests/unit/story-comic.test.ts`, `story-scenery.test.ts` and
`story-sounds.test.ts` check every comic, place and sound in the indexes:
whole data, six languages, line lengths, cameras that keep the panel
covered, painted pictures up to date, credits and levels. Add a test only
for what your chapter alone must hold.

## A new place

| What                                  | Where                                                            | Index                   |
| ------------------------------------- | ---------------------------------------------------------------- | ----------------------- |
| Its painter: a `ScenerySet`           | `comic/scenery/paint/<place>.ts` (parts it uses: `<place>-*.ts`) | `scenery/paint/sets.ts` |
| Its backdrops: which picture, where   | `comic/backdrops/<place>.ts`                                     | `backdrops/index.ts`    |
| Its pictures and their hash (written) | `comic/scenery/painted/<picture>.webp`, `<place>.inputs.json`    | none                    |

The set's `id` is its file's name. Paint one place with

```bash
PLACES=<place> npx playwright test --config scripts/story-paint/playwright.config.ts
```

Take brushes, pen and props from `brush.ts`, `palette.ts` and the Vale's
parts (`vale-props.ts`, `vale-land.ts`, `vale-sky.ts`) by importing them.
Changing one of those shared files changes every place that imports it, and
the trails: they must all be painted again, so add a new function to a file
of your own rather than an option to a shared one. `burst`, `close`
and `black` (`backdrops/plain.ts`) are no place: any comic can use them.

## "Previously"

A chapter after the first opens on a still from the one before. Name the
panel, as it stands in its own file, and give the caption and at most one
sound:

```ts
previously(CHAPTER_1_ONE_NIGHT, "royal-order", {
  caption: "story.ch2.previously",
  cue: "water",
}),
```

It is a page (`comic/previously.ts`): the panel as it ended, its bubbles,
lettering and motion gone, cooler and a little darker, fading in.

A chapter opens on two such pages (`docs/story/read-through/arc.md` on
`claude/story-read-through`, A4). The first is the same in every chapter:
the seven Keepers' lights on the thread of the Hum, as many of them lit as
are back in tune (`comic/hum-so-far.ts`; 7 is the finale's). The newest one
catches as you look, with its Keeper's note. `lines` are the Hum, the count
and, once the hunt is on, the wrong note:

```ts
humSoFar({
  tuned: 2,
  lines: ["story.ch3.before.hum", "story.ch3.before.count"],
}),
previously(CHAPTER_2_ENDING, "went-dark", {
  caption: "story.ch3.previously",
  then: ["story.ch3.before.rowed"],
}),
```

`then` puts up to two more lines under a "Previously" caption; any panel can
do the same with `captionThen`. Where the lines would lie on something in the
picture (a lamp), `camera` gives it another shot than the one it ended on.

## A new sound

What is heard behind a page, its place's own sound, is data of its own: [audio/story-soundscapes.md](audio/story-soundscapes.md). A comic has no voices (owner, 27 Dec).

| What                  | Where                                                          | Index                   |
| --------------------- | -------------------------------------------------------------- | ----------------------- |
| The recording         | `sounds/<id>.m4a`, its row in `sounds/CREDITS.md`              | none                    |
| Its file and level    | `sounds/files/<set>.ts`                                        | `sounds/sound-files.ts` |
| What was measured     | `sounds/files/<set>.levels.json` (only the test reads it)      | none                    |
| The cue a panel names | `comic/cues/<place>.ts`: its recording and its stand-in recipe | `comic/cues/index.ts`   |

Recordings are CC0, as close to life as can be found, each with its page,
author and licence in the credits. Use a cue another chapter already has
before adding one: `NOTE_CUES` (the hidden "mm~" and a Keeper's clean note,
which every chapter plays), `VALE_CUES` (hum, sour note, breeze, snore,
burst, dirt) and `CHAPTER_1_CUES` (rumble, whistle, crystals, snort, stone
settling, pebbles, bonk, water, a bubble), `QUAKE_CUES` (the ground shaking,
in three sizes).

Cut it with a script beside `scripts/sounds/cut-chapter-1-sounds.py` (its
tools are in `sound_cut.py`), then measure the set and copy the gains it
prints into `files/<set>.ts`:

```bash
SET=<set> npx playwright test --config scripts/sounds/playwright.config.ts
```

**Measure with that script, not by hand.** It plays each sound through the
game's own effects bus after a second of silence. A limiter that has just
started holds the first moments down: without that second, a short sound can
read up to 16 dB quieter than it plays. The levels first saved for the opening's sounds
and the stars (#1505) read low, the hum by 4.5 dB and the stars by 6 to 11.
The cold limiter explains part of that, not all: it doesn't change the
hum's. The comic's are measured again; the stars' saved ones
(`files/stars.levels.json`) are not.

## The music it is read to

Each chapter's comics are read to one quiet piece of the chapter's own (owner, 2 Jan 2027, in place of no music at all). It starts by itself: a new comic of a chapter needs nothing.

- **The piece** is the chapter's row in `comic/reading-music.ts`, by what the comic's id begins with. A chapter with no row is silent.
- **The pages without it** come from `comic/music-rests.ts`: a written silence, a place with a `noMusic` of its own (crickets, a dark well), and a page alone among those. To keep one more page quiet, write why in its `sound.noMusic`.
- **It gives way by itself** to every sound of the page, and far down for a note of the plot: a new sound needs no line for it.
- **It is the last thing a comic loads,** after every page's pictures. Only the piece being read is kept, 19 to 22 MB, until the comic closes.

Why, and the owner's words: [story-audio/direction.md](story-audio/direction.md), "The music while reading". How a piece is made and levelled: [music.md](music.md), "The music the story is read to". Held by `tests/unit/comic-music.test.ts` and `tests/visual/story-reading-music.spec.ts`.

## Bubbles, and what reads every comic

A panel gives each line its speaker, its words, a place and a time:

```ts
{ who: "wombolder", line: "story.ch1.opening.bringIt", left: 2, right: 60, top: 6, at: 300 }
```

The bubble shapes itself round the words, in the player's language and at
the screen's size (`comic/comic-bubbles.ts`, which says what each file in
`comic/bubbles/` does). `left`, `right` and `top` (percent of the panel) are
a wish: the bubble goes near there, clear of every face, of lettering and of
the other bubbles, close to its speaker, and read in the order the lines are
listed. So nothing is tuned by hand for one language. If a bubble has
nowhere good to go, move the figures or shorten the line.

**The tail says who speaks.** It ends by the speaker's head, nearer to it
than to anyone else's. A name is lettered over the bubble only at a
speaker's first line in the comic, and again wherever the tail alone can't
say it (someone small in front of someone big, a voice from outside). A
screen reader hears the name on every line. Two lines in a row by one
speaker are joined into one outline, and the tail passes to the second as it
comes in. Till then the first bubble has a tail of its own, which keeps off
everybody just as the second's does.

All of these are optional:

| Field      | What it does                                                                                                                                                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `voice`    | `shout` (a burst, heavier letters), `whisper` (a broken line), `small` (shy or shaky: a thinner line), `grand` (a Keeper's double line), `speech`. Without it: `grand` for a Keeper, `speech` for anyone else. No voice makes the letters smaller. |
| `tight`    | Letters a size smaller, where the page is short of room. A bubble gives way; a champion keeps its size (owner, 31 Dec).                                                                                                                            |
| `offstage` | The speaker is outside the panel, past this edge: the tail leaves by it and the name shows.                                                                                                                                                        |
| `with`     | Who says it with them, in one breath: a tail toward each, and both names.                                                                                                                                                                          |
| `from`     | Which of the panel's actors, by its place in their list, when several are the same one. The real one is taken before an Echo (`echo: true`) without it.                                                                                            |
| `until`    | When the bubble fades out again while its panel plays on, ms.                                                                                                                                                                                      |

An Echo (`echo: true` on its actor) is see-through and violet, as the one a
player then fights (`figure-wash.ts`), whoever it copies: a green champion's
violet has its green taken out, or it would look gray. Somebody's copy that is
no Echo (Inkpurr's, chapter 3) takes `copy: true` instead: see-through, in its
own colours. `echo: "dense"` shows more of an Echo, for one before a busy wall
whose lines would cross its face.

A guest (below) may need a word about itself in `comic/cast/`: `keeper: true`
for a Keeper; `face` when its face isn't at its top, or has ribbons or gills
round it, so tails go to the face itself (a shellkin has one already,
`cast/pet-face.ts`), and `crown` with it for what it wears there (Tidelotl's
pearl, Snoozaku's nightcap), which words keep off as off a champion's ears;
`faceless: true` for a thing.

Bubbles are placed before their page shows: the first page's as the comic
opens, the others' one panel at a time while it is read, in slices of about
6 ms (`bubbles/in-slices.ts`) so the page that plays keeps its frames. Most
panels take under 100 ms in the cloud container. One the quick search finds
no good way for is searched wider and takes a few hundred (22 Dec; 95 slices
in 100 stayed under 12 ms with its processor slowed to a quarter). Not
measured on a real phone. `story-comic-bubbles.spec.ts` holds the work in
calls of the bubbles' functions a panel, which no slow CI runner changes
(`tests/visual/function-calls.ts`).

**How much one panel holds** (667×375, Spanish and Vietnamese, measured
22 Dec with one to seven bubbles of 40, 60 and 80 characters):

- Comfortably: four bubbles of up to 60 characters each, or three of up to 80
  (about 240 characters in all, counted in the longest language), with at
  most three in a row by one speaker.
- At most: five of 60. It reads, but the panel is full of paper.
- More than that: split it into two pages (or two panels). Nothing turns the
  page by itself, and a bubble that goes (`until`) keeps its room.
- Whoever speaks first stands left of who answers. The other way round the
  first bubble has to be fitted over the second, and its tail is long.

**Read in the order said** (`tests/visual/comic-reading-order.ts`, and the
same rule in `bubbles/place-costs.ts`, `readFrom`): an answer stands clear to
the right of what it answers, or begins at least half a bubble lower and no
further left, or waits under the whole of it. No name stands on another
bubble. Where a page can't, its cast stands in the wrong order, or it says
too much.

**Words over somebody else are read as theirs** (`bubbles/hangs-over.ts`, and
`tests/visual/comic-bubble-over.ts`): a bubble with a tail may lean over a
neighbour, one with neither a tail nor a name over nobody but its speaker,
and none over you, who never speak in bubbles. The bubbles keep to it by
themselves where there is room.

**Bubbles are placed by where everyone ends up.** Somebody who walks in late
may stand under one till then: `tests/visual/comic-on-the-way.ts` finds a head
a tenth covered for a second or more. The cure is in the staging: they wait
somewhere else, or the line comes once they have gone.

A page's replies come once its last bubble is up (or at Next, which stands in
their place till then and brings the whole page up at once), so nobody answers
a line not said yet. Their
room is kept till then, and it is the same with Reduce motion. On a page
answered before they are there at once.

**What a line speaks of is seen in every setting.** With Reduce motion a
picture that goes (`until`) is never there, unless it has `always`. On Low
graphics the cast are stills of how the panel ends, so a figure that `leaves`
is never there, unless it has `leaves.inStills`: its still then stays till it
leaves, and fades. `tests/unit/story-comic-calm.test.ts` lists what each comic
leaves out, falling stones and the like; a new one goes on its list only if no
line speaks of it.

**Nobody is there before they come, in any setting.** A still of somebody who
`comes`, `rise`s or `fall`s into the panel isn't there until the moment its
live figure would be, and then fades in where it will stand, its shadow with
it (`fadeInStills` in `comic-timing.ts`): nothing moves, and no surprise is
given away. With Reduce motion it is the same fade. Nothing needs setting for
it, except where one figure takes the place of another (its next face, its
older self): the one that goes takes `leaves.inStills`, or there is nobody
there till the other comes (`story-comic-calm.test.ts`, "leaves no gap"). Who
comes in from outside the picture (`walkIn`, `begins`) is there as its live
figure gets to its spot; who can be seen where it starts is there all along.
Where that moment is wrong for a still, the page gives its own, `stillComes`:
with a line it says on its way in (Voltkit's first), or once the wave is under
it. Add `lowOnly` if what brings it moves on Low graphics but is at rest with
Reduce motion (a boat, the camera).

**Every comic in the list is read by a test**, in six languages at 667×375,
in Vietnamese and Spanish at 844×390, and on an island phone and a desktop
(`tests/visual/story-comics-every.spec.ts`):
words whole and inside their paper, each tail at its own speaker and across no other tail, no face
under a bubble, a tail or a name (`tests/visual/comic-bubble-problems.ts`
measures them from what is drawn), and the rules above. Ears, crests and
other tips count too: no bubble covers more than a twentieth of a listener's.
On the phones every page's bubbles are placed again with the letters 2%
narrower and 2% wider (`tests/visual/comic-bubble-widths.ts`): a line's width
is its browser's to say, and one that rounds letters to whole pixels (CI's)
sent a bubble's tail over Pangrove's sprout. Every rule about a bubble's
place is read at each width (`bubblePlaceProblems`; a new one goes there). A page that fails with "letters
0.98 times as wide" needs its bubble's `left`, `right` or `top` moved to where
it has room. `COMIC_WIDTHS=0.96,1.04` in front of the run tries other widths, to
see how much room a page has.
A new comic needs no test of its own for that. Every kind of bubble, how it
comes in and goes, and Reduce motion are in
`tests/visual/story-comic-bubbles.spec.ts`.

## Someone who isn't a champion

Cragmuff, Mayor Plod, Acorn and Coach Cocoa stand and speak in chapter 1.
Each is a **guest** (`comic/cast/guest.ts`): a file in `comic/cast/` and a
line in `cast/index.ts`, drawn with the art the game already has for it (a
raid boss's rig, a pet's), and posed by the same data as a champion. A pet
needs only its row in `villagers.ts`; a Keeper needs a rig of its own
(`cragmuff-rig.ts`), with a face for every `Mood`, lying down for `sit` and
the moves its panels play.

A figure is as tall as its spot says and stands on its foot by its **body**,
measured from its solid pieces (`figure-box.ts`): a skin's sparks and glow,
which fly wider, change neither. "You" in a skin is sized and stood by the
champion's own look in the same pose, so a tall hat or a halo rises over the
spot instead of making the body smaller: leave a little room over "you".
`tests/visual/story-comic-skins.spec.ts` holds every skin in the game to it,
standing and sitting; a new skin is in it by itself. A costume's long cloth
(an áo dài's panels, marked with `drape` in `skins/drape.ts`) folds away under
a champion who sits (`animation/seat-cloth.ts`).

A guest whose art is one texture a part lists them in `parts`: the comic then
draws each from a copy shrunk once to the size the figure stands at
(`animation/shrunk-texture.ts`). A canvas skips pixels of a picture it draws
under half its size, and a small figure's outlines come out in steps
(`tests/visual/story-comic-figures.spec.ts`).

Every champion can `sit` (`animation/champion-sits.ts`): bottom, thigh and
heel on the line its feet stood on, on legs drawn for sitting from its own
standing ones (`animation/seated-leg-art.ts`), so every costume has them. The
birds settle onto their toes, Shadopus among its arms, Glacelle on its curled
tail. Auralynx floats a little over the ground on its own hanging legs,
standing, moving and with `meditates` in its `sit`; a plain `sit` is flat on
the ground like everybody's (owner, 31 Dec). A thing with `hugged` (`has`) lies between the two arms
(`animation/hugging-arms.ts`). `headLean` turns a champion's head on its neck
and leaves the body where it is: use it for one who looks up, looks down or is
sorry. `tilt` turns all of it and lifts its feet or its seat off the floor
(`tests/unit/story-comic-head-lean.test.ts`). `holds` changes a pose on the
way, `moods` a face, `light` how brightly a guest's lights burn,
`crest` bends a champion's crest and tugs it, `bears` puts Cragmuff's forehead
to the ground under its mountain (`lifts`: when it looks up from it).
`emptyHands` draws a champion without the piece it holds (Duskveil while its
lantern hangs on a post). A thing in hand with `fillsHands` (`has`) does the
same for a champion whose own look holds something, which would lie over it.

`asleep` shuts a champion's or a pet's eyes, from the start or from `at` ms
on (it nods off). `silhouette` draws only a figure's shape, dark: a shadow on
a wall. Its `wave` is one plain wave (`animation/plain-wave.ts`), the same
for all, so a silhouette of "you" may wave.

**A place whose light throws everybody's shape.** Inkwell Gardens is about who
has a shadow, so there everybody throws their own shape besides the soft shadow
(owner, 1 Jan). The light is the place's, never a figure's: `throws` on its
backdrop says where it stands (`x`, percent of the panel, where one sees it
painted) or, for a light out of the picture, which way it throws (`lean`).
`cast-shadow.ts` does the rest: the shape falls away from that light, clearest
at the feet, longer aside the farther from it, and only as far as there is
ground in front. So a place never changes its light from page to page, and two
side by side never look lit by two worlds.
On Low graphics it comes and goes with its figure's still, as the soft one does
(`fadeShadow` in `shade-node.ts`).

Left out are only those with a reason: `noShadow` ("a copy", "an Echo", your
own shadow gone, "cut off" at the knees by the panel), whoever is `on` a thing or
in the air, and `onlySoft`: another chapter's page in the same street, or a
recap of this one. `crooked` has a shape fall some degrees nearer toward
us than everybody else's: yours, put back on by Shadopus. Keep a figure's feet
far enough up the ground that the shape has room to lie (about 12% of the
panel), and every shape whole inside the panel (`story-clear-shadow.spec.ts`; `tests/unit/story-comic-light.test.ts` names
whoever is left out without a reason). Whoever stands by a post has their feet
level with its foot, or nearer.

A figure that needs more room round it than a champion does (a long cast
shadow) says so in its guest's `room` (`figure-room.ts`): what reaches past it
is cut off its still. A pet guest may take other `colors` than its look's
(`villagers.ts`). Where one guest stands in a panel more than once
(Inkpurr's copies), a bubble's `from` says which of them speaks, by its place
among the panel's actors.

`glasses: { pair: "coral", at: 2600 }` puts painted sunglasses on anyone: a
champion in any skin, or a pet (`cast/sunglasses.ts`). They sit on the eyes
that figure's own rig draws, so there is no place to give. With `at` they
fade on as the panel plays; `slipped: 0.5` has them halfway down the nose,
`crooked: -12` askew.
A champion seen from behind shows the ends of its arms at the edges of its
head; a pet shows none. A Keeper's guest rig that wears a pair answers
`glassesOn()`.

## Where the cast stands

Feet in one row share one line; a row behind is at least 4 % higher, and
smaller. Whoever's feet are lower is nearer, and comes later in `actors`, so
it is drawn on top. Nobody stands inside a thing.
`tests/visual/comic-feet.ts` measures it on every page the comics' test reads.

- **`floor`** on a backdrop is its perspective, read off its picture once:
  the eye line (`eye`), where the floor ends (`wall`) and what stands on it
  (`things`: from, to, `foot`). A low thing (a nest, a root lying on the
  floor) also says how high it reaches, `top`: feet above that are behind it.
- **`on`** says what somebody is up on ("the step", "the air") when their
  feet are meant to be off their row's line.
- **A crowd keeps its rows in one file** the pages share
  (`chapters/hall-rows.ts`), so a cut from one page to the next moves nobody.
- **`layer: "mid"`** puts somebody in the scenery's own percent: they stay on
  their stone at every panel shape. Without it a spot is in percent of the
  panel, and the scenery behind it shifts from a phone to a desktop.

### From page to page

Read each page right after the one before it. Whoever was in the place is
still there, or is seen leaving; whoever is new comes in (`legs`, `rise`); a
thing somebody needs is brought, not found lying there (Puff and the
festival's string); a lamp once lit stays lit; and somebody in the air starts
from where the last page left them. When a page needs the room, the others
stand further off or half behind, as the big Echo does in the Magnet Yard. A
close-up may leave the rest out. `tests/unit/story-comic-page-to-page.test.ts`
holds the ones that once jumped.

## More of what a figure can do

| Field                | What it does                                                                                                                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `asleep`             | eyes closed on its feet, or nodding off from `at` on                                                                                                                                                                                         |
| `legs`, `begins`     | goes about the panel, in real time; the last leg ends at its `spot`                                                                                                                                                                          |
| `goesFar`            | goes off down a road, away from us, at `pace` of its own heights a second, a step every `stepMs`; its feet tread that ground, and the place's perspective (`eye`: its eye line) makes it smaller; with Reduce motion it stands at its `spot` |
| `sways`              | sways on its feet to a song, `by` degrees each way, a side every `every` ms                                                                                                                                                                  |
| `into`               | goes down a hole: nothing of it shows under the near lip                                                                                                                                                                                     |
| `looms`              | a crowd as tall as it looks to someone small, then its own size                                                                                                                                                                              |
| `changes`            | into its next look (Fawnfare's coat); `has.grows` opens a leaf as it does                                                                                                                                                                    |
| `leaves.inStills`    | its going shows on Low graphics too, where the cast are stills                                                                                                                                                                               |
| `silhouette`, `haze` | only its shape, with that much night air before it                                                                                                                                                                                           |

A backdrop's `lamp` is the one light of a dark place, drawn live over everybody
(`panel-lamp.ts`); its `glow` is how much of its warmth falls on them (all of it
turns a dark coat beside it grey). A picture prop with a `layer` belongs to the
scenery like somebody of a layer, and
`runs` makes it running water: a second picture fading in and out over it.

A touch out of a fight has two times: `touch.at`, the knock, and `rings.at`,
where the note, its name and the first ring start on one frame. A comic
opening out of that fight (`carried`) opens on the second (`opensAt`,
`comic-timing.ts`).

**`touch.strikes`** is for a figure who reaches another with what it has in
its paw (you poke Terradon's stone): it is measured in the pose it strikes in,
from the place it stands at, so every champion's spear, mallet or bare paw
meets the other and none goes through it. It steps in for that by its `legs`,
`steps` percent of the panel, and back.

**`heading`** on a panel letters a title in its middle, large, from `at` on: the
story's own name on its last page.

## Acting

A champion who talks or listens acts: `acts: [{ does: "worry", at: 500 }]`
names a gesture (`acting/gestures.ts`), and its arms, body, head, ears, tail
and face go into it together and out again. `until` ends it; without one it
passes into the next, or stays to the panel's end and its still. `paw` says
which paw leads from the front. The gestures are the same for every champion
and skin; how big and how slow each makes them is its manner
(`acting/manners.ts`).

The story's acting is written in sheets, one a chapter
(`acting/sheets/chapter-3.ts`, registered in `acting/sheets/index.ts`), not in
the chapters: words, places, walks and cameras stay in one file, and who feels
what in another. A sheet names a comic, a panel and a figure, and gives its
cues: `["b0", "explain", { until: 2300, mood: "gentle" }]` starts as the first
bubble does, `"b1+300"` 300 ms after the second, `"open"` with the panel.

- Every champion who speaks has cues, or `{ still: "why" }`. Who speaks no word
  acts where they have a reason to. Echoes don't act; guests (bosses, villagers)
  have faces only, in their own panel.
- `front: true` turns somebody side on to the reader for that cue, where they
  stand, their eyes on whom they faced, and back to them at its `until`
  (`acting/sheets/turned-in-place.ts`). It is for who tells, explains, boasts or says
  an aside: side on, a phone shows little of what the arms say. About every
  second such line, not each. A line thrown straight at somebody, a look or a
  paw on a thing, a walk and a seat stay side on.
- `faces: "left"` turns somebody who has their back to us side on for that
  cue, and back again: from behind, a champion's head hides its paws.
- `instead: true` puts a cue in the place of the page's own move at that moment
  (a `basic` swing on an angry word).
- Somebody standing in the scenery (`layer`) is one still picture all page: one
  cue, at `"open"`.
- Acting never holds a page up, and a sheet that names a panel, figure or
  bubble that isn't there fails (`tests/unit/story-acting-sheets.test.ts`).
- Who sits keeps bottom, thighs and heels where they are; head, shoulders and
  arms act (`tests/unit/rig-acting.test.ts`).

Choosing them:

- **From the words, and to whom they are said.** Write down for each bubble who
  speaks, what they feel and why they move, then pick the gesture. No reason,
  no gesture.
- **One at a time.** The speaker acts; a listener answers small (`listen`,
  `nod`, `think`), a little later, never everybody at once. About 0.4 s of rest
  comes before the next.
- **Look, act, rest.** The face goes first by itself, then head, body, upper
  arm and forearm, and the tail last.
  Once there it holds about 0.4 s, eases to a softer pose, and the weight
  shifts once to each side (`acting/rest.ts`); the still, and Reduce motion,
  show the softer one. So a gesture's numbers are its biggest moment: on a
  phone a paw has to come out past the body to be seen at all.
- **A wave has the paw up.** From the side the head is far wider than an arm
  is long, so a raised paw would be behind it: the body leans back with its
  chin up, the far shoulder goes ahead, and the paw swings out and up again
  three times before the face, clear of it. A near paw (the far one holds
  something) goes no higher than the chest: it lies under the head.
- **A tail on the ground stays on it.** It swings on for half a second after
  the body and rests, and no gesture has it lower than it hangs as the champion
  stands (`animation/tail-act.ts`).
- **Pride smiles.** `proud` and `hips` bring the `proud` face (brows up, a
  closed smile), a dare the `keen` one (brows down, a smile on one side).
  `determined` is for stern words only: give the actor that mood itself.
- **Paws stay clear** of faces, bubbles and each other. A paw that holds
  something stays as it is, and the other one acts. Somebody with a thing under
  their near arm talks facing `down`, `gaze` to the other one: side on, the
  free paw is hidden. Say `paw: "left"` there, so that the body leans along. (A paw
  that is full of its own thing, as Astrabun's, is found by itself.)
  An arm that hugs a costume's thing (a pie, a cake) stays round it, and the
  other one acts.
- **A head turns behind shut eyes.** Who acts shuts them for every turn of its
  panel by itself (`acting/turn-lids.ts`), and a change of face or gaze near
  the turn goes into that same blink: nothing to write.
- **Laughing eyes are shut already.** They open straight, and open eyes close
  straight into them, with no lid between (`animation/face-change.ts`).
- **Not while its legs walk.**

Arms keep their length and bend at the elbow (`animation/arm-bend.ts`): the
rig's own picture of the arm is laid along the bent line, so every skin's
sleeve comes along. Raised in a sleeve, the elbow folds little and the whole arm
goes up instead (`raisedInSleeve`): folded more, the hem is pulled to a spike.
A raised drawing's shoulder turns whole (`ArmLine.turnsWhole`), as in a fight: it
is open and lies over the torso, and bent there it lost its upper line and
showed its faded root. What lies on the shoulder (Terradon's stones, a strap)
stays over it.
A thing in a paw that reaches past any sleeve (a staff, a
sword, a fan) is found by its pixels (`ArmStrip.whole`), and that arm stays as
it is. Who has no arm to bend (tentacles, wings, fins, paws folded
under a cloth) acts with body, head, ears and tail.

Look at a gesture on any champion and skin, with the harness server running:
`npx tsx scripts/story-acting/pose-sheet.ts out.png down tidefin,voltkit:moonlit-tea rest,explain,hips`
(each eased, as its still has it; `PEAK=1` at its biggest moment).
`tests/unit/story-acting.test.ts` reads every comic for turns with open eyes,
two blinks in a row and gestures on the walk.

## Things in a panel

- **A painted thing** (`props`, `picture: "camp-dummy"`): a picture from any
  place. `front` puts it over the cast; `motion` moves it once or a few
  times (`wobble`, `shiver`, `bob`, `swing`, `hop`; `tip` leans it over to its
  `tilt`); `words` letters a line on it in the player's language, never in the
  picture. `at` and `until` say when it comes and goes, `slide` brings it in
  from the side (faster and faster with `falls`,
  and into the ground's dust with `lands`: a fall that then goes never stops in
  the air), and an actor named `aboard`
  rides it with the same easing (the boat). A sound `ofMotion` is dropped with
  Reduce motion, whose panel stands still.
- **`puffs`**: a puff of steam or dust that swells, drifts and fades.
- **`front`** on a piece of a layer puts it before who stands in that layer
  (`layer: "mid"`): the side of the boat they sit in.
- **A near piece** of a backdrop stands over the cast: a well's rim they
  lean on, a door they are seen through.
- **`element`** on a panel gives it another chapter's colour (the card that
  says what comes next).
- **"You"** is any champion in any skin: never its `wave` or `victory`, which
  are whole arena entrances and finales. A mood on `idle` says it.
- **A close panel** moves the camera to a figure (`zoom` 1.5 to 2), which
  stays where it stood, so its place comes nearer with it.
- **Feet on one line** (owner, 22 Dec). Figures in one row share one
  `spot.bottom`, at a height that leaves room for "you"'s name: lift the row,
  never one figure. A second row is at least 4 % away, and smaller if it is
  further back. Read the backdrop's `floor` first (`backdrops/backdrop.ts`: its
  eye line, where the floor ends, the foot of each pillar), and give a new
  backdrop one. A figure that is up on something says so (`on: "the step"`).
  `tests/visual/comic-feet.ts` checks every page at rest; look at walks
  yourself.
- **Nobody hangs in the air** (owner, 25 Dec: a turtle's wave was one endless
  hop). A villager's held `wave` or `victory` hops once and then goes on
  with its feet on the floor (`cast/pet-stance.ts`), a turtle's hop low and
  heavy. End it with a hold back to `idle`, a whole round on (0.7 s a wave,
  3 s a dance), or its arms drop at once.
  `tests/visual/story-comic-feet-down.spec.ts` plays every page past its end.
  Each foot of a villager on four legs has a small dark shade of its own
  (`cast/foot-shades.ts`), which fades as it lifts; a figure with `noShadow`
  or `floats` has none.
- **"You" with its name** stands at `bottom: 13` or higher, and needs room
  under its feet where the camera comes to rest (`story-comic-cast.test.ts`).
- **Your own champion can be in the cast too**, and then a panel shows it
  twice: a choice (24 Dec), in every chapter, not a fault. Where the two stand
  side by side and nothing else says which is you, give "you" its name
  (`tag`), as at the finale's fountain.

## Things that come and go

All times are ms from the panel's start. With Reduce motion everything is
where it ends up, at once.

**A picture**, a prop or a backdrop's piece alike (`timed-picture.ts`):

| Field            | What it does                                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `at`, `until`    | It fades in, and out, over `over` ms (600 if not given).                                                                                                          |
| `slide`          | It comes to its place from `from`. `asLeg: true` gives it the pace of an actor's leg, so a boat and who sits in it move as one: the same `at`, `ms` and distance. |
| `grow`           | It grows to its size from a point (`about`), or runs out over the ground from one: `from: { x: 0.2, y: 1 }` changes only its width.                               |
| `always`         | Its fades are the story itself (lanterns going out): they play with Reduce motion too.                                                                            |
| `front` (a prop) | Over the cast. It may be timed as well.                                                                                                                           |
| `rung` (a piece) | A bell: it swings from its `hook` and settles.                                                                                                                    |

**A figure** (`ComicActor`):

- `legs` take it off its spot, each to a place counted from the spot:
  `walk`, `run`, or no gait (it slides, it floats); `up` and `leap` lift it
  while its shadow stays on the ground. `begins` is where it starts.
- `turns` change the way it looks. Every way it looks is painted before the
  comic opens (`facingsOf`), so a new way to change it goes through there.
- `comes` and `leaves` fade it, on Low graphics too for `comes` (above); `echo` makes it see-through as one figure.
- `floats` lifts it off its shadow for the whole panel.
- `has` puts a painted thing in its hand or under its arm (`tucked`). Two
  figures hand it over with the same time: `until` on one, `from` on the
  other.
- `armsLow` lets both arms hang while it is side on, so what a champion or
  a costume holds points at the ground: somebody listening, not about to
  strike. Facing you or away, the arms are as ever.
- `turned` turns it over about its own middle, as one figure: washed up on
  its head, or (180, with `echo`) its own picture in the water.
- `layer: "mid"` or `"near"` stands it in that layer's picture, so it keeps
  its place in the scene at every panel shape. It keeps its still pose.
- A name tag doesn't walk with its figure: tag "you" only where it stands.

**Words and sounds.** A sound's `until` fades it out, for one that must be
gone before the words. A `\n` breaks its line, in every language's own
place. A bubble that would cover words said earlier moves down clear of
them, but never onto its speaker's head: if two lines and a head don't fit,
move the figure or split the page.

`tests/unit/story-comic-moves.test.ts` holds the figures' side,
`tests/visual/story-comic-timed.spec.ts` the pictures'.

## What must stay readable

**The narrator's caption** (owner, 25 Dec: "lời dẫn luôn là chữ trắng viền
đen, canh giữa phía trên khung") is cream with an even ink edge, in the
middle of the panel's top, on every page of every chapter; only a photo's
words are in ink, on its white margin. The caption never moves: the panel
arranges itself round it. Leave it a clear band at the top, as high as its
lines in the language that takes most, plus a quarter of a line under them.
Sky, a wall or a roof may be behind the words; a face, ears, a hat, a bubble,
a name, a lettered sound, the moon, an idol or a telescope may not, neither
settled nor while the camera moves in. To make room, move the camera (a few
percent lower, or past the thing), a prop or a bubble, and keep every rule
about figures. Bubbles and name tags stay out by themselves
(`bubbles/panel-map.ts`). `tests/visual/story-captions.spec.ts` checks every
caption in all six languages on two phones and a desktop; something painted
into a backdrop that must stay clear of words goes in
`tests/visual/painted-landmarks.ts`.

**What the words are about stays in sight.** A small thing a page speaks of
(the lantern somebody hung up, the cushion on the eighth chair) is marked
`keepClear`, on its `ScenePiece` or its `PictureProp`: the bubbles then keep
off it as off a face, in every language, and `story-comics-every.spec.ts`
fails where one covers it.

## Shadows

Every figure has one, and only one, drawn for you the way the films draw
theirs (`figure-shade.ts` works it out, `shade-node.ts` paints it; owner, 31
Dec): a soft shape at its feet, darkest under what stands there and fading to
nothing. No light throws it to a side, and no second one lies under it. A
tail on the ground has none of its own: on that side the one shadow reaches
softly past the tail's end. You say two things:

- **Where the ground stops,** `groundEnds`: a dock's end or a round
  balcony's rim, as a few points along it, and the height of its front edge.
  Shadows are cut there, but not those of who stands past it, on the sand. The cut
  goes along with a figure that walks, so nobody walks up to such an end.
  (Still open: the cut is worked out for a page 2.5 times as wide as it is
  tall, `PAGE_SHAPE`, and on a long phone it is 3. Who stands beside such an
  end: look at their shadow at 852×393 too.)
- **What a figure is on,** `on: "the bench"`: it is flatter and smaller
  then, so nothing hangs over the thing's front. It is as wide as the body near the
  ground, so set the figure on the thing's top, not in front of it, and give
  `onWide` where that top ends under the body (a post, a wave's crest), and
  `onDeep` where it is as deep as a floor (a crate's lid, grass far off):
  a bench's narrow strip is hidden behind a round body. That shadow comes
  nearer to us, so stand the figure back from the thing's front edge.
  Both its feet go on that top, with some of it behind the far one: on its
  back edge it looks as if it hovered. Note the top's two edges, once: in the
  backdrop's list of things (`tops`, backdrops/backdrop.ts; a stair has one a
  tread), or, for a prop (a rock, a log), down its picture in `PROP_TOPS`
  (tops.ts). The shadow ends at the back edge, and the visual tests measure
  both soles against the two (tests/visual/comic-feet.ts). Too thin a top for
  two feet is painted deeper; the figure isn't set lower, over its front.
  No test measures who is on a thing that has no top noted (a chair, a boat,
  a hammock): look at those at 3x.

The widths, and how far a tail lies out, are read from the painted figure: a
new skin or a new body needs nothing here.

`floats` lifts a figure off its shadow. In the air, in a hop too, it lies
straight below, and the higher the figure the wider, softer, paler and
rounder it is. A figure that falls in brings its shadow as it lands: a new motion that leaves the ground adds its height to `aloft`
(`comic-timing.ts`).

`noShadow` always gives its reason (`NoShadow` in `comic-types.ts`): `"cut
off"`, `"behind a thing"`, `"in the air"`... `story-comic-shadows.test.ts`
fails without one.

## Coming in from the side

`walkIn: { from, ms, at, how }` brings an actor in from `from` percent of the
panel to its side, starting at `at`: on foot, at a `run`, or `pulled` along in
the pose it holds (dragged by its tail). A thing that rolls in takes
`motion: { kind: "arrive", at }` (the tram, from the right).

**Dragged by the tail** (ch7.roof "good-tussle") is one story told by four
things at the same times: the one dragged digs in and scrapes (its act, and
`how: "pulled"`); water goes up at its feet (a puff `of: "spray"`); who pulls
has a tail that glows (`charged: { at, until }`, soft, in the champion's own
glow: `animation/tail-charge.ts`); and the sound. Low graphics draws the cast as
stills, so it gets its glow from a puff `of: "charge"` behind the tail.

## Held between two figures

A figure's size follows the panel's height, but two figures stand apart by its
width, so a thing held between them fits one panel shape only. Give its spot a
`width`, in percent of the panel's width: how far apart they stand, middle to
middle, and `x` halfway (the Storm Twins' ribbon). Their arms grow with its
height, so say how far those reach toward each other as `inset`, in percent of
the panel's height: the thing stops that far in from each end
(`spot-width.ts`). List it before them, so they stand over its ends.

## Filming a comic

```bash
COMICS=ch1.planA LANGS=en,vi STRIP=1 OUT=<folder> npx playwright test \
  --config scripts/comic-clip/playwright.config.ts --trace off
```

writes sheets of frames 0.2 s apart. Without `STRIP` it writes a clip with
its sounds, for LEAD. Time is stepped a frame at a time, so a
slow machine films what a phone shows. Look at the sheets whole, then crop
the small marks from the clip at 3 to 4×.

Two sounds are the same in every chapter and only change pitch (`NOTE_CUES`):
`mm`, the small hidden hum, and `keeperNote`, the clean note a Keeper gives
back. A panel's cue tunes them, and may stop them:

```ts
cues: [
  { at: 3400, cue: "keeperNote", semitones: KEEPER_NOTES.fa },
  { at: 600, cue: "mm", semitones: 5, cutAfter: 300 },
];
```

A comic's recordings load when it opens, all its panels' cues name and no
others (`comicRecordings`): nothing to list by hand.

## Someone in the scenery

An actor's spot is a part of the **panel**, and a panel's shape changes with
the screen: a figure put "on the street" at 667×375 stands off it on a
desktop. Someone who belongs to a place in the picture (asleep in a street,
on a crate) says which layer they stand in, and their spot is then a part
of **that layer's picture**:

```ts
{ who: "dew", pose: "wave", at: 0.3, asleep: true, tilt: -15,
  layer: "mid", spot: { x: 35, bottom: 23.4, height: 11.5 } }
```

They keep their still, breathe slowly, and move with the layer. A painted thing that moves takes `layer` too
(`motion: { kind: "stir", at: 2000 }`, a sheep turning in its sleep).

## Lying down, upside down, dropping in

`tilt` turns a figure about its own middle, in degrees clockwise: 90 lies on
its side, 180 hangs upside down. One who leans as it stands, a villager asleep
on its feet, takes `lean` instead: its feet stay flat on the floor and the rest
of it leans over them (`cast/pet-stance.ts`, `leanOnFeet`). A turtle in the
pose `sit` lets its shell down on the ground. A skin's
effects (a halo, sparks) turn with it (`FighterRig.turn`). Its spot is the
turned figure's: its lowest point, and its height as it lies. Give one in
the air or on a thing `noShadow`. A bubble points at an upside-down
speaker's cheek, on the bubble's own side.

**A turned figure needs a reason to stay up**, or it reads as a cut-out put in
upside down. Ask what holds it: its feet on a bar (Mystowl asleep), its head or
ears on the floor (Voltkit, Astrabun), water (Sunbara). Then:

- It keeps its own size: a turned figure's `height` is what it measures as it
  lies, in step with whoever stands beside it.
- What hangs, falls toward the ground, not toward its feet: the act `upended`
  lets the arms and tail go. A glider's wings are stiff and stay spread.
- It is never quite still: `rocks: { at, by, every, times }` rocks it on the
  point it stands on, less each time, until it rests. A few degrees do.
- It has its shadow where it touches the ground.

Two **stuck by their tails** (ch7.opening "let-go", "stuck") show it where the
tails meet: what is held lies in the open on the magnet's tip, over it, so its
owner comes later in the list of `actors`, and leans the way it is pulled.
`tailHeld: <degrees up>` keeps both tails from swaying, so they don't drift
apart. The magnet glows, weaker than in a pull: `charged: "holds"`, and a puff
`of: "hold"` for Low graphics.

`fall: { at, ms }` drops an actor in from over the panel, faster and
faster, landing at `at + ms`: put the landing's sound, lettering and shake
there. With Reduce motion it is simply there from the landing on.

A camera with an `at` holds its first shot until then ("holds, then pushes
in"). A bubble's tail aims where its speaker is **at the end**, so on a big
push in let the bubble pop in once the camera is most of the way there.
Rigs are drawn sharp for a zoom up to 2.

## Asleep

`asleep: true` closes a pet's eyes in soft curves (`cast/closed-eyes.ts`),
in every look and view; lean it well over too (`tilt` 14 or so), or at phone
size it only looks pleased. The `heights-bubble` picture with
`motion: { kind: "snooze", at }` is the bubble at its nose (its neck is the
picture's upper left), and a small "z" with a `layer` stays by its sleeper
at every size: over one sleeper at a time.

### Terradon in its stone

`stone: {}` on Terradon (`cast/stone-coat/`) covers it in the boulder it
sleeps in: the same sitting figure at the same size, with its own sprout
drooping on top, its crystal a dull bump, and a slow breath. Readers must see
that the rock is somebody, on the page, never swapped off it (owner, 31 Dec).

| `stone`            | What it is                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `{}`               | whole                                                                                                              |
| `{ wakes: 2300 }`  | whole till that ms, then poked: it shivers, its flower opens, a crack runs, the pieces drop and leave their rubble |
| `{ off: true }`    | off, its rubble at its feet: every page after                                                                      |
| `{ noGrass: true}` | without the tufts of grass at its foot, on a bare floor                                                            |

Give it `pose: "sit"`, `facing: "left"`, `at: 2` and `asleep`: the stone is
modeled round that pose (`scripts/comic-blender/sleeping_rock`). With Reduce
motion it is three stills that fade into each other (whole, halfway, off); on
Low the whole stone's still fades into Terradon's. When each thing happens to
it is in `cast/stone-coat/times.ts`, which its sound reads too
([story-audio/direction.md](story-audio/direction.md), "The stone that
breaks"): a page needs no cue for it.

## Lettered sound

A panel's `sounds` are drawn in the game's lettering, loud or soft, and may
drift up and fade (`drift: true`), or sink away from you (`drift: "down"`, a
hum into a well). One that doesn't drift stays: keep two apart. The letters
are the same in every language: `text: "KRUMP!"`. `until` takes one away again
before a bubble needs its place, and `tinted` gives it the scene's element
colour. For the few that are written in each (a note's name, a
sign), `text: { line: "story.ch1…" }`.

Their ink edge is an SVG outline under each line (`story/lettering.ts`,
`--edge` for its width), round at every corner: a text stroke's corners are
mitred, and Chromium has no other join for HTML words, so a Vietnamese mark
grew spikes. The words over a story's fight (`story-word.ts`) use it too.

## Quick to open

A comic shows once its first page is painted, and the others are painted
behind it (below), so a big crowd on a first page is what makes one slow. It
used to paint its whole cast first. Measured then, on 23 Dec 2026 in one
headless Chromium at 844 × 390, from `open` to the first page: the finale's
evening, everybody and all the Keepers, took 15.8 s and came to 2.8 (1.8 when
opened again); chapter 1's plan A 2.8 and 0.9. These things keep it short,
and a chapter gets them for free:

- **Parts are drawn many to an SVG** (`animation/part-sheet.ts`). Every SVG
  image a page holds is a small document, and Chromium looks after each of
  them at every task: 6 µs a task with none, 960 µs with 1,000. The finale
  loaded up to 1,000 (a head, an arm, each pair of eyes). This was nearly
  all of it: the opening went from 9.0 to 1.5 s, the evening to 5 to 6 s.
  Never load a comic's art as one SVG image a part.
- **A figure is painted as big as its panels show it** (`painted-size.ts`),
  and a view of it nobody sees at its smallest.
  A villager too, from four fifths of the pixels it fills
  (`Sharpness.guests`), and never under 3.2 px a unit: 1.8 MB more in the
  comic it costs most.
  `story-comic-rig-game.spec.ts` checks that none is blurred.
- **Few pixels are read back** (`cut-out.ts`, `figure-box.ts`): a pose is
  found on a half-size copy of its cell, and measured only about there.
- **The Keepers come painted**: each on the page its 2.0 design ships
  (`boss-redesign/painted/`), the one its raid loads. A Keeper has nothing of
  its own to paint for a comic but its guest (`cast/`).
- **A villager is painted only in the views a page shows**
  (`cast/pet-views.ts`): a pet has five, and most villagers never turn round.
  A turn passes the views between, so those count too, and sunglasses are
  measured on the front.
- **It is got ready behind the map** (`comic-ahead.ts`). Once the map or the
  trail has drawn, the comic it leads to next is painted a little at a time
  while the page is idle (`pace.ts`: slices of 6 ms, a file at a time), and
  all at once from the moment it is opened. It is let go when the player goes
  elsewhere, and leaving while it is still coming calls it off. One comic at
  a time. New work on opening a comic asks `pace.pause()` before each small
  piece, or the trail stutters.
- **While there is still a wait, the map says so** (`world/comic-wait.ts`):
  bare words, faded in after 0.3 s, where no stop and no line of the Notebook
  is.

Measured on 27 Dec 2026 on the harness built as the game is, in one headless
Chromium at 667 × 375 with nothing else running: from the moment a comic is
asked for to the moment it shows, before and after. Slowed 4× stands for a
slow phone.

| Comic                               | as it is      | slowed 4×       |
| ----------------------------------- | ------------- | --------------- |
| the first one, map opened 3 s ago   | 0.44 → 0.13 s | 1.6–1.8 → 0.7 s |
| the first one, trail tapped at once | 0.40 → 0.15 s | 1.5–1.6 → 1.7 s |
| chapter 1's last, after a win       | 1.2 → 0.2 s   | 5.2 → 1.8–2.6 s |

While the trail plays its arrival meanwhile, no frame takes over 50 ms as it
is (one in 715 before and after took 33 to 50), and slowed 4× up to ten in
640, against one to three before. A real phone and Safari have not been
measured.

### It opens at its first page

Since 31 Dec 2026 a comic paints page by page, in reading order
(`comic-stage.ts`, `pages-in-turn.ts`), each figure on a canvas of its own,
off the screen (`still-painter.ts`), while the page being read plays on:

- **A page shows whole or not at all.** One that isn't there yet is an empty
  node. A step onto it waits: after 0.3 s the foot says so in the words the
  map uses (`page-wait.ts`, `coming-sign.ts`), more presses are no more steps,
  and Back, Skip and leaving work. It is painted at full speed while somebody
  waits for it, and behind the reader again once Back has called the wait off.
- **A page that fails still comes.** Whatever goes wrong on one is logged with
  the comic and the page, and the pages after it are made all the same. A
  panel that can't have its cast and things (a phone short of memory gives no
  canvas) has its words without them.
- **What a page needs, only that page loads** (`cast-art.ts`): its figures'
  parts, its backdrops, its things. Sizes still come from the whole comic, so
  a figure is as sharp on page 9 as if it were painted first.
- **The figure that plays may be painted at the same time.** Its parts are
  drawn small while it plays (docs/network-performance.md); a still gets them
  at full size (`atFullSize` in `comic-rig-game.ts`). Checked on 474 poses of
  ten comics: painted while panels play, each came out the same to the bit.
- **A slow phone's cast makes room** (`restOf`, `comic-stage.ts`). Its live
  figures, breathing where they stand, can take every idle moment there is, and
  the next pages would never be painted. So where the page has no idle moments,
  or somebody waits, a panel that has played out comes to rest: its stills come
  up behind its figures, which fade off them, and its rigs stop. The painting
  takes a short turn every quarter second all the same (`pace.ts`). Sitting on
  the reveal's first page slowed 4×, page 2 wasn't there after 25 s; now all
  eleven are after 26. (Breathing in ten frames a second or fewer made room
  too, and looked like lag.) A browser without `requestIdleCallback` (Safari)
  can't say that it has no idle moments: there the pages are painted a little
  after each frame, and the cast rests only while somebody waits. To look at
  on a real iPhone.
- **First Tussle's last page is made whole** before the fight
  (`buildComic`'s `whole`): nothing may be painted in one. The evening after
  it is painted while its later pages are read.
- **A test that looks at every page waits for `data-whole`** on
  `.story-comic` (`allPagesIn`, `comic-reading.ts`), or for `stage.whole()`.

Before and after, opened over the Lobby at once: from asking for the comic to
seeing it, and the longest a later page then keeps its reader waiting, tapping
every second (slowed 4×: every five; there, a turn alone takes up to 1.4 s, the
page being ready). 667 × 375 and 2×, one run each in one headless Chromium; a
real phone and Safari have not been measured.

| Comic                | as it is    | longest turn | slowed 4×    | longest turn |
| -------------------- | ----------- | ------------ | ------------ | ------------ |
| finale 1, opening    | 1.2 → 0.1 s | 0.1 s        | 7.3 → 0.3 s  | 0.4 s        |
| finale 2, tunnel     | 1.4 → 0.3 s | 0.6 s        | 6.9 → 1.3 s  | 3.9 s        |
| finale 3, reveal     | 3.1 → 0.5 s | 0.6 s        | 16.2 → 2.8 s | 4.2 s        |
| finale 4, seed       | 3.4 → 1.0 s | 0.2 s        | 15.3 → 3.7 s | 2.3 s        |
| finale 5, shy        | 2.2 → 1.0 s | none         | 10.1 → 4.5 s | 1.7 s        |
| finale 6, bump       | 3.0 → 0.3 s | 0.2 s        | 13.5 → 1.3 s | 2.3 s        |
| finale 7, evening    | 3.6 → 2.0 s | none         | 16.8 → 8.5 s | 0.3 s        |
| chapter 3's teahouse | 1.0 → 0.4 s | none         | 5.1 → 2.0 s  | 0.2 s        |

From the map, where the comic is prepared while the player looks at the trail,
slowed 4× and opened after 3 s: opening 2.1 → 0.3 s, reveal 9.1 → 1.2 s, seed
6.9 → 1.4 s, evening 7.8 → 2.9 s. Opened after 12 s it was quick before, and is
as quick now (0.4 to 1.7 s).

Out of First Tussle, from the last tap to the evening: 2.4–2.6 → 1.2 s, slowed
4× 13.3–14.3 → 6.6 s. Frames while pages are painted: as they are, median 17 ms and 95 in 100 under 34, as before; slowed 4×, median 17–50 ms.

## What stays in memory

Measured on 24 Dec 2026 in Chromium at 844 × 390 and 3×, on the game's own
build: the page's own private memory after a low-memory signal and a garbage
collection, playing chapters 1 to 3 to their ends (48 comics, 24 stages)
without a reload.

| Lobby  | after chapter 1 | after chapter 2 | after chapter 3 |
| ------ | --------------- | --------------- | --------------- |
| 290 MB | 374 MB          | 420 MB          | 466 MB          |

Back in the Lobby it stayed at 471 MB. What stays is mostly the comics'
decoded pictures (`scenery/pictures.ts` keeps every one) and the songs.

- **Turn the browser's experiments off** (`--disable-field-trial-config`).
  Chromium started by hand runs Google's trial experiments, and one of them
  kept every canvas's sheet: the same playthrough then read 335, 476, 792 and
  1,010 MB. A player's browser may run it too, so the pets let go of theirs
  (docs/network-performance.md, "A part kept its whole sheet").
- **An older reading** (23 Dec: 307 MB in the Lobby, 427 after chapters 1 to
  4's comics, 445 after reading them twice) is another measurement: comics
  only, and it didn't note whether the experiments were off. The three points
  below come from it.
- **Don't measure it with Playwright alone.** It turns on the browser's
  network recorder, which keeps a copy of every file the page loads: the
  same readings then came to 317, 496 and 534 MB, and memory seemed to climb
  with every reading. Drive Chromium over its own debugging port, without
  `Network.enable`, and read `private_footprint_bytes` from a memory dump.
- **About 27 MB is villagers.** They are pets, and the pet painter
  (`parting` in `pets/pet-paint.ts`) keeps every pet it has painted until the
  page closes. It grows with new villagers, not with readings. One painted
  finer than 3.2 px a unit, for a close panel, is kept for the last four pets
  only.
- **About 18 MB is the pictures' files,** as downloaded.
- **No closed comic was found kept:** after 48 readings of chapter 1 one
  Phaser game was left, and each picture was held once.

LEAD left this as it is (23 Dec): the owner's phone, tried before story mode
is turned on, decides whether it matters. If it does, start with the
villagers: when a comic closes, let go of the pets it painted, except those
the Lobby or the Plaza shows. A real phone and Safari have not been measured.

## What a comic holds while it is open

A phone lets a page go that takes too much memory. On a phone with a sharp
screen (852 × 393 at 3×) the finale's reveal held 650 MB of pictures, its
evening 566 and the premiere about 460, the Lobby's 35 among them (2 Jan
2027). They hold about 300 each now:

- **A still or a prop is held once** (`pictures-to-place.ts`). The first page
  that shows it takes the picture itself, every later one a copy. A copy has
  pixels on the page being read and the two beside it, and while its bubbles
  are placed round it (`ComicStage.lend`). Those further off go once a page
  has been read for half a second: never in the turn itself, which it held up.
- **A champion's parts shrink once they are done with** (`cast/parts-held.ts`,
  `cast/parts-room.ts`). Stills need them whole; the panels, which draw them
  smaller, need less. Over 140 MB with the stills painted so far, the parts
  painted from again last keep only what their biggest panel draws.
  A panel that grows (an iPad turned, a window made wider) shows its stills
  for the moment its cast is painted finer (`is-sharpening`).
- **The sheets parts are cut from are let go** (`animation/rig-raster.ts`).
- **The film lets go of the scenes behind it** (`ComicStage.doneWith`).

"You" in the heaviest Mythical (Tidefin's Moontide, last stage) is more: 399 MB
at most for the film, 560 before; 353 and 627 for the reveal.

The stills are what they were. A live figure is too, to the pixel, unless its
champion has a close-up in the same comic that needs over half of its parts'
size: its smaller panels then draw from parts shrunk once already, and edges
differ by a shade nobody sees at 3×. Keeping those parts whole costs 137 MB in
the film and 73 in the reveal.

`tests/visual/story-comic-memory.spec.ts` counts every canvas and bitmap of
the page (`pictures-held.ts`) while the three are made and read.

## The buttons, and Skip that is held

Only the buttons act (owner, 31 Dec 2026: "chỉ bấm nút được thôi"): a tap on
the picture, the chapter's name or the black round them does nothing (it may
start the sound). It is the same wherever the story is read:

| Where                                  | What acts                             |
| -------------------------------------- | ------------------------------------- |
| A comic (`comic-screen.ts`)            | Next, Back, Auto, Skip, the replies   |
| The chapter's end card, "Previously"   | the same: they are pages of a comic   |
| The lines before a stage (`openings/`) | its one button: Next, then your reply |
| The Notebook and the map (`world/`)    | their buttons, as before              |

On a computer the keys stay: →, Space and Enter for Next, ← for Back, Esc to
leave.

- **A quick double tap is one press** (`press-guard.ts`, 0.4 s): the second
  would pass a line nobody has seen. Next, the replies and the lines before a
  stage ask it.
- **Next and the replies take turns** (`foot-turn.ts`): on a page that asks,
  Next stands where the replies will come until they do, and they take a press
  0.4 s after they are seen.
- **Skip is held, and says so** (`story/hold-skip.ts`, with
  `story-hold-skip.css`; any story on the whole screen uses it, never a copy).
  "Hold to skip" with a ring; held for a second the ring fills clockwise and
  cream fills the block, then it leaves. Let go or slid off before, both run
  back and a line says "Hold it a little longer" for 1.5 s, in the room of the
  chapter's name, so it covers no panel. From the keyboard or a screen reader
  one press leaves. Reduce motion keeps the fill: it is the clock.
- **The finger that held it presses nothing as it lifts**
  (`liftPressesNothing`): the comic has gone from under it, and what came out
  there (the Lobby's coins) would open.
- **Skip isn't red.** It goes on to the story's next thing and loses nothing
  (the Notebook keeps the comic); red beside a gold Next would say "quit".
- **A longer title or a longer word for Skip** has to fit one line beside the
  buttons at 667×375: `story-comic-buttons.spec.ts` tries every comic's title in
  the six languages. On a phone a side story's "Earlier in Chapter 4" stands
  over its title (`is-earlier`), since beside it some titles broke in two.

## Rules the owner set for every comic

- The page round the panels is black, never cream (owner, 24 Dec), so
  the eye goes to the panels. Words on it are cream, and each panel has a
  thin cream line inside its ink frame, so a night panel still ends
  somewhere. Look at a chapter's darkest and lightest panel on it
  (`themes/poster/story.css`; "the page is black" in
  `tests/visual/story-comic.spec.ts`).
- Effects fade in and out. Nothing is drawn over a figure that belongs
  behind it. No picture holds words.
- No text falls back to a phone's font, and every small mark is whole at 3
  to 4× zoom.
- Pictures sent for approval come from the game itself.
- Everything stays behind `STORY_MODE_ON`.
