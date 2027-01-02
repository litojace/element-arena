# Episode 3, "Stuck on You": where it stands

**Paused on 29 Dec 2026, 10:55 PM PT**, by the LEAD: the owner has changed how
the films are made (a moving draft first, then scenes of 15 to 20 s, each
approved and locked). Episode 2 tries it first. The LEAD wakes this session.
There is no joined cut of this version; `shots/pictures/whole-cut/episode-3.mp4`
is an older one, before these mends.

## As of 30 Dec 2026 (older: read "State on January 1, 2027" first)

The LEAD asked this session to rest (usage) until it writes. Everything is
pushed. What stands below this part is from 29 Dec: where the two differ, this
part holds. **No scene is filmed for the episode before the LEAD's word.**

Drawn since, all in `proofs/pictures/`:

- Voltkit hugs the box on the upright tail, 3 s (03a2700a41): passed by the LEAD.
- **What comes next** (31 Dec): scene 1 starts when episode 2 is locked, on the
  LEAD's word. Checks over the film as it stands: `check-far-legs` 499 looked at,
  0 over a tail; `check-breath` 311 rests, 0 not still; `check-flames` none that
  does not burn upward. `check-ground` 958 looks, one in 15 frames, off in 3: the shots
  below. It counted nobody on the floor in 35, 38 and 56: look at those by eye.
  One check at a time beside other work: their pages die for lack of memory. Then, for the scenes, the next part.
- **To mend with their scenes:** Coilemur hovers for a moment in three shots
  (`check-ground --every 3`, in hundredths of a champion's height, not pixels;
  0.5 is allowed): shot 14 up to 2.3, frames 15, 18, 27; shot 57 up to 1.3,
  frames 12, 15; shot 60 up to 1.8, frames 60, 72. Why is not looked into yet.
  Mossloth running, at 5x: a soft dark smudge at
  the top of the near sleeve, where it fades into the shoulder and the moss's
  line (`props/back-piece.ts`) passes under it.
- **Two rules from the owner for every scene** (30 Dec PT, through the LEAD):
  1. A contact shadow lies on the surface below a figure, never glued to its
     feet. In the air it stays down on the floor, paler and softer the higher the
     feet are, and tightens at the landing. Episode 2's session mends the engine:
     take its commit, don't write another.
  2. A paw or a held thing never changes from behind a table, box or bench to in
     front of it while it is seen: only hidden, or clear above the edge.
- **Episode 2's `kitchen/surfaces.ts` has changed** (this film imports it; first in
  9872dfbcf, the LEAD tells the final commit): long surfaces are cut to about the
  picture, so their far end no longer trembles. Names and arguments are the same.
  When taking it, compare a still of a shot with a long surface.
- **First, when work starts again:**
  1. The films' single sound files are in the private repository
     `litojace/tussletails-film-sounds`: clone it to
     `/home/user/tussletails-film-sounds`, then
     `bash scripts/series/sound/bring-sounds.sh`. New voices, effects and music
     are committed only there.
  2. No bird in shot 48 (from the film composer, agreed with the LEAD): take out
     `first-bird` in `plan/sounds.ts` and "First bird;" in `plan/shots.ts`, then
     make the sound script's sheet anew; the clacks stay, a
     light wind takes its place (story room). Night insects, very soft, are right
     only late at night where a scene has trees and plants (the owner, through the
     story room); the composer sets the level. The rule, from this
     film on: `docs/series/music-library.md`, "Birds and insects", on
     `claude/series-music-score` (fb544d7f9).
  3. Follow every mark (the LEAD; `script-rules.md`, "What touches what", no. 11
     and 12): a print, stain or spill stays until the story takes it away, and one
     place seen from two sides is the same place. Take `film/traces.ts` and
     `film/check-traces.mts` from `claude/series-do-not-open-ep2` (1cbe37c43)
     with the shared mends, list this film's marks (rain, puddles, wet prints,
     ink, the towel's water) and run the check before the first scene goes to the
     story room.
- **More care with the sound from this film on** (the owner, through the story
  room). Before drafting any sound read the owner's list: the last section of
  `docs/series/story-room/episode-2-what-they-hear.md` on
  `claude/series-story-room`. The story room and the composer check the drafts
  against it.
- **Sounds we already have come first** (the owner, through the story room): use
  the music and sounds already bought; new ones only if a scene really needs
  them. Whatever costs money or credits is asked of the owner first, through the
  LEAD.
- **Clips for the owner go only through the LEAD.** An answer that comes to this
  session goes to the LEAD in its exact words.
- **Which shot takes which model** of the Blender desk
  (`scripts/series/props-3d/README.md` on `claude/series-ep1-arms-1798453`, names,
  sizes, rests and grips; shots by the council's
  `things-episodes-3-and-4.md` on `claude/series-story-room`). None has been seen
  in a shot yet: send the desk the shot if one looks wrong. Paint each picture
  once, never in a frame.

  | Model                                              | Shots                       |
  | -------------------------------------------------- | --------------------------- |
  | `elevator(open)`, its two halves round who rides   | 3, 10, 12, 55, 60, 62       |
  | `stairsHouse(open)`                                | 3 to 8, 26                  |
  | `water-tank`, `vent-pipe` (grip `waist`)           | 3, 34, 57 to 62             |
  | `ironDoor(SET.houseDoor, open)`                    | 9, 13 to 15, then often     |
  | `umbrella`, `iron-spoon`, `bucket`                 | 15 to 51                    |
  | `bucket-handle-down`                               | where it stands or lies     |
  | `doorbell`                                         | 13, 18 to 51                |
  | `birthday-hat`, `-standing`, `-lying`, `-crumpled` | 33, 36, 51 to 53            |
  | `staff-badge`                                      | 56 to 59b                   |
  | `key-ring`, `key-ring-taut`                        | 58, 59, 59b, 60, 62         |
  | `goggles({ down, askew })`                         | 18a; any turn of the head   |
  | `duckCapWorn({ z, x })`                            | 4 (it slides); any turn     |
  | `leafCapWorn({ z, x })`                            | any turn of Mossloth's head |
  | `nut-bag`                                          | all with Pyranda's bag      |
  | `chestnut`                                         | 45, the big one held out    |

  In a still, plain profile the game's own goggles and duck cap stay.

- **Approved by the owner, for the action library** (30 Dec PT, both at
  d421310983; the crawl first at fee8ffdb96): Pyranda's **crawl** and its **sit in
  the raincoat**. They are locked: change neither pose without a reason the owner
  has seen. `sits` and `crawls` of `proofs/film-coat.mts` show them; a change to
  shared code must leave their frames the same to the pixel.
- **The other soft clothes** (31 Dec): Voltkit's and Mossloth's raincoats and
  the towel of shot 27. **Approved by the owner** (30 Dec PT, through the LEAD:
  "Duyệt áo mưa và khăn", at 5d8fa76d4f), so in the action library and locked like
  the crawl and the sit: `soft-clothes-10s.mp4` has all
  of it; `coats-of-two-3x.jpg` (six poses each), `towel-before-now.jpg`.
  - One cut serves all three (`cast/coat-shapes.ts`, longer or shorter by
    `long`). What a coat is sewn of is data: `SOFT_COATS`, `cast/film-looks.ts`.
    Drawn by `props/soft-coat.ts`, `coat-neck.ts`, `coat-closures.ts`,
    `cloth-folds.ts` (the towel has its folds from there too).
  - From the side wings and moss lie over the coat: `props/back-piece.ts`.
  - Mossloth's moss ends in a round lobe behind its sleeve (`RIMS`,
    `props/back-piece.ts`). That edge is this film's alone: without a coat the
    body hides it, and episodes 1 and 2 keep the game's drawing.
  - From behind Voltkit's tail comes out of a slit: `props/tail-slit.ts` lays the
    cloth beyond the slit over the tail's root.
  - Sitting, a coat has less room for what closes it: `closed.at.seated`; past 1
    a button is behind the fold.
  - Mossloth's claws were lower than its soles: `cast/clawed.ts`. Use
    `stridesClear` when it walks, and tell no arms when it only stands or sits.
  - Ask for the game's own drawing of a champion in costume with `ownPart`
    (`engine/looks.ts`), never `rigAssets(id, null)`: that notes the bare sizes
    down, and Mossloth's dressed body then sat 15 pixels too high.
  - Stills: `proofs/draw-coat.mts <folder> <who> [bare]`; moving:
    `proofs/film-coat.mts <folder> <who> <move> [fps] [bare]`.
  - The towel (`props/towel.ts`) is told how it is pressed and sent aside. Not
    staged yet, for when 27 and 30 are filmed: Coilemur's mitts on it (its paws
    are at the bucket now, nobody touches the towel), the ears bending under
    it, and its fall in 30.
- Pyranda's raincoat as soft cloth: five poses today beside new
  (`coat-today-new.jpg`) and 3 s moving (`coat-3s.mp4`). Passed by the LEAD. Its
  shapes are `cast/coat-shapes.ts`, its drawing `props/soft-coat.ts`; every shot
  of this film has it by default.

- Pyranda sits and crawls on the floor: both poses bare and in the coat
  (`on-the-floor.jpg`, `on-the-floor-line.jpg` with the floor's line), moving
  (`sits-2s.mp4`, `crawls-3s.mp4`; the film never shows the change between them), other sitters' last frames (`sitters-elsewhere.jpg`).
  Why it floated: a sitter's body was never
  brought down (`cast/sits-down.ts` does it for all now), and the floor was taken
  from the lowest pixel of the whole figure. Whoever `lies` now has one told
  floor (`FLOOR_UNDER`, `cast/figure-sheet.ts`), and `clips/crawl.ts` puts each
  mitt and foot on it by its own edge. Shot 4's still (`shots/forty-floors.ts`)
  still has its own pose: give it `crawling` when it is filmed.
  The owner, 30 Dec: at the end of a pull the leg came off the body; limbs may
  stretch a little instead. So a crawler's hips stay in its body, its feet where
  they are planted, and `gives` (`engine/legs.ts`, `engine/arms.ts`) says by how
  much a limb may stretch.
  The same round (LEAD, 30 Dec): **the flame** burns up in the picture however
  far a sheet is turned (`sheetTurns`, `engine/tail-chain.ts`; it was turned with
  the crawler's body, 73 degrees), and leans back in a pull. **Breath** moves no
  foot and no seat (`firm`, `engine/stands-firm.ts`; `clips/lives.ts` turned the
  whole figure, feet too, with its weight). The crawler's foot lies on its
  `instep` without a notch, and its hem stays on the floor. Pictures at 4x:
  `flame-4x.jpg`, `feet-standing-4x.jpg`; the
  crawl: `crawl-12-a-second.jpg`, `beside-the-puppet.jpg`. The guards, over every
  shot or those named: `clips/check-flames.mts`, `clips/check-breath.mts`.
  Then (the owner, 30 Dec: "the tail grows between the legs"): from the side the
  order is near hind leg, tail, far hind leg (`farLeg`, `engine/stage.ts`;
  `clips/check-far-legs.mts` looks at every shot). A crawler's far leg would show
  in scraps only, so it is not drawn (`farLegHidden`): `hind-end-3x.jpg`.
  Sitting in the coat, both feet come out in front of the hem, which rides over
  the shins (`SITS`, `cast/coat-shapes.ts`; `coatOverLegs`): `sits-feet-4x.jpg`.
  **The rain's rings** (the owner, 30 Dec) are the floor's: `roof.draw` lays them
  before anything that stands there (`drawRings`, `roof/rain.ts`), and the
  falling streaks last. Give it `rained`, never draw rain over its picture. The
  guard: `clips/check-rings.mts`. A splash on a hat or a lid would need its own
  drawing.
  The light a tail's flame throws turns with a laid-over sheet (`SheetTurned`,
  `../ep2/cast/flames.ts`).
- `video-levels.ts` is here now, as episode 1 has it (without it a film is up to
  4 of 255 levels too dark). Before any full render take its check of seams too,
  `tell-seams.ts` (70316dd98 on `claude/series-do-not-open-ep1`).
- When shot 47 is filmed: the blanket's hem hangs over the floor at the right;
  bring it down.

Shadopus' small arm: the owner chose **B, the curled tip** (30 Dec). The curl
loosens toward the key and closes softly round it, never a flat palm.

A rule for the later shots (LEAD, 30 Dec): in a close shot a bit of the neighbor
at the edge is normal; distances stay the same from picture to picture and scene
to scene, and the neighbor plays along (`script-rules.md` f371fb960, "A neighbor
may reach into a close shot"). It replaces "nobody is cut by the picture's edge".

The Blender desk's sit and crawl at this film's camera: f5842dc7f on
`claude/series-ep1-arms-1798453`, `scripts/series/renders/floor` (`near.jpg`).

Open, in the LEAD's order:

1. **Keys** (`props/under-the-tank.ts`, shot 58): the small arm grows out of the
   corner of the eye and lies over it. Root it lower right in the dark body, a
   clear gap from the eye all through, and uncurl it from there.
2. **Crawl** (`clips/crawl.ts`; out of the film since 2 Jan, with shot 4): in the rests the near paw lies flat
   on the floor in front of the chin, and each pull starts from that paw planted,
   the body coming up to it; the bag leans toward the pull and scrapes after.
   (The sleeve's cut top is mended with the coat.)
3. **The tail shot, when it is filmed**: Coilemur's eyes go once to Voltkit at the
   hitch (2.05 s).
4. **Lying tails**: mark `lies` (`props/coil-tail.ts`) in every other shot where
   Coilemur's tail lies on the floor, and list them. So far only the hanging clip
   has it.
5. **The roof floor's reflection** starts a little under what touches it: mend it
   once for the whole floor.
6. **Coats**: Pyranda's hem, running, swings about twice as far at each step (it
   reads as standing open: `HEM_LATE` in `clips/lives.ts`, `RUNS` in
   `cast/coat-shapes.ts`); look at the coat from behind before a shot uses it.
7. Coilemur's hat asleep (47) and on the floor.
8. The story room's tail sample: Pyranda in 5 and 11, Voltkit in 25; then all
   tails by `ep3-tails.tsv`. Measure whether `p.rise` is counted twice in
   `engine/tails.ts`.
9. Feet: `clips/check-ground.mts --every 1 40`; a sheet of 12 feet at 4x.
10. The cab in 12 and 62: ears inside the glass; its width once in Blender.
11. Shadows to shot 38's timing; shot 3 with "We made it!"; 59b and 60, the keys
    pulled away, slower and clearer; the keys' own clink.
12. The plan and the cut to the second sheet (178.93 s, limit 179.0), then film.

Tell episode 1's session: `engine/figure.ts` `drawFigure` has a last, optional
parameter `wears`, and `props/sleeve.ts` exports `clothOver`. Neither changes a
picture that doesn't use them. `tsc -p scripts/series` has 10 lines of errors in
`episodes/ep2` on this branch; they were there before.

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

## State on January 1, 2027 (evening, PT)

- Scenes 1 (1–5) and 2 (6–12) are filmed at 30 a second and with the council
  (`proofs/pictures/scene-1.mp4`, `scene-2.mp4`, silent). Scene 3 (13–17) is
  drawn. Scenes 4–12 still follow the council's second sheet.
- Still to run on scene 2: the checks `rests`, `ground` and `rings`.
- The film is called `do-not-open-ep03-stuck-on-you.mp4` only once the owner has
  said yes to it; every file before that ends in `-draft`.

## Before and behind

The owner's rule (January 1): what is behind somebody seen from one side is
before them seen from the other. Coilemur's tail grows out of its back:

- From the front all of it is behind the ears, the head and the body, and what
  flew to it in shot 15 hangs on its far side, the last thing farthest away
  (`withLongTail` in `props/long-tail.ts`, `series-ep3-long-tail.test.ts`).
- From behind (15, 55) the tail is before the body, and the things before it.
- Only a tail that is meant to come round lies before somebody: 47 round
  Voltkit, 33–36 round the box.
- From 18 on the caught things are still drawn over the tail. Look at each of
  these shots when its scene is drawn again.

## Who turns where, and marks that stay

- `plan/ways.ts` has a row for whoever faces, looks, reaches or goes to a side;
  `film/check-ways.mts <scene>` holds the pictures to it. Scenes 1–3 have theirs.
- Nobody leaves a mark in scenes 1 and 2 (the puddles are part of the floor). The
  list of traces starts with the first scene that leaves one.

## Notes from the Blender desk, not yet drawn

- 62: the cab stays sunk out of sight; the code is right, `plan/shots.md` is not.
- 12: Mossloth may stand right of the cab's middle; keep a sliver of the cab's
  left post if a small move of the camera gives it.
- `roof/pictures/stairs-down.jpg` is old: paint it again with the next roof.
- Stairs and iron doors: the models of d37792234 or later. Chestnuts are one size
  everywhere, 10 cm wide and 9 high.
