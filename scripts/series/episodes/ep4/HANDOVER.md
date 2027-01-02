# Episode 4, "Thin Ice": where it stands

Paused on 29 Dec 2026, about 11 PM PT, on the lead's word: films are now made
as a moving draft first, then in scenes of 15 to 20 s that are approved and
locked one by one. Episode 2 tries it first. The rules for every episode are in
[the series' handover](../../HANDOVER.md); this page is episode 4's alone.

## What there is

- **Code:** a clip for every shot but the name card (2), in `clips/`; a test
  holds them against the cut (`tests/unit/series-ep4-clips.test.ts`).
- **Pictures:** `shots/*.jpg`, a still for every shot, drawn 8:45 to 9:05 PM PT.
  Later changes aren't in them: 24, 27, 28, 48, 52, 53, 57. `film/pictures/`:
  first and last frames of 1 to 27 (`first-and-last-1` to `-3`), and newer ones
  of 25, 27, 28, 29, 52, 53, 58 (`first-and-last-again`).
- **Tables:** `plan/shots.md` (who, where, paws, eyes), `plan/cut.ts` (times).
- **Approved by the lead:** first and last frames of 1 to 23 and 26; the deep
  bow of 48.

## Clips: looked at or not

Looked at as strips, 5 frames a second, never at full speed with sound.

| Shots                                    | State                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------ |
| 1, 3 to 13, 16, 18, 19, 22, 23, 26       | Filmed in part or whole; their first and last frames approved                        |
| 14, 15, 17, 20, 21                       | Only their first and last frames were seen, approved                                 |
| 29 to 33, 36 to 44, 46, 48, 54 to 56, 59 | Whole clip seen, good                                                                |
| 45, 47, 60                               | Seen as small strips, good; 47 has a brown speck in the lower left corner to look at |
| 24, 25, 27, 28, 52, 53, 57, 58           | Changed after they were filmed (below)                                               |
| 34, 49                                   | Only their first few frames were drawn, not looked at                                |
| 35, 50, 51                               | Never filmed                                                                         |

## The lead's three points on 24 to 27

1. **The chestnut bag** stands where Pyranda left it in 24 (`BAG_LEFT` in
   `shots/what-if-cold.ts`), and is drawn in 27, the only later shot of the race
   known to show that place (25 and 28 end right of it). The council's table has
   it stay there until 44, where Pyranda has fetched it, unseen, late at night.
   Not told to the council yet.
2. **25:** Pyranda comes over the lid facing the way it flies, lands at 0.2 s
   and turns to the box by way of us until 0.36 s. First and last frame seen,
   the turn itself not.
3. **27:** the box goes out to the left before the bag and Voltkit, who hops,
   turns after it and keeps looking there. Glacelle and Pyranda look left too;
   Mossloth sleeps. First and last frame seen, the way out not.

## Changed, not drawn since

- **28:** Voltkit's start is moved left, so that only its tail leaves the
  picture and the edge no longer cuts its face.
- **53:** the chalk was measured in the wrong unit and wrote beside the number.
  It touches it now (seen in the last frame, and tested), but covered the
  finished 6: so it goes away behind the leaves from 3.25 to 3.8 s, with the
  very dark shape of the script behind it (`chalkShade`). See that this can't be
  made out at normal brightness, and that the 6 reads.
- **57:** the hat floated onto the head with no paw near it. Now a flick from
  below throws it, and it lands there.

## Open

- **The hat keeps one size (48):** as drawn now (`DRAWN_IN` 0.6 in
  `props/bobble-hat.ts`) it still grows by a tenth from the head to the lid, and
  in 57 from the lid to the head by two thirds, because its worn front is that
  much larger than its worn side. 48 was last looked at with the older 0.74.
- **27 and 28, the tail light:** the check called Pyranda's 4.8 behind its
  body in 5 to 6 frames. The tail's bends were changed after that; 28 now has 0
  wrong, 27 hasn't been checked again.
- **58** turns Pyranda from the box to Glacelle by way of us; only its first and
  last frames were seen. **52** lets Glacelle drift off to the right.
- **Print in the ice:** it is there from 56 on, but 57 to 59 don't show it. A
  question for the council.
- **Jumps:** `film/check-jumps.mts` against the council's table last ran before
  these changes. What it still names from 28 on is by design in the race; not
  judged: Pyranda 0.4 further off in 53 than in 51 and 55, out of the picture.
- **A test that isn't ours:** `tests/unit/series-sound-script.test.ts` had one
  failure when this branch was made from episode 3's. The other `series-` tests
  were not run again after the last merge.
- **Memory:** a filming run takes about 5 GB; with more than two at once, or
  with a type check beside them, the page is killed ("its page crashed").

## New while it rests (30 Dec), not in the code yet

- **Shot 60, the end cards:** the owner finds them too quick; in every episode
  the first two now stand at least 1.7 s each. Shot 60 becomes 7.90 s, its words
  at 0.50, 2.45 and 4.40 s, the tune whole from 5.10 s, and the film 173.7 s
  (the council's sheet, 8dc74091f on `claude/series-story-room`). `plan/cut.ts`
  still has the old times. Episode 3 puts a check for it into
  `engine/end-cards.ts`: take that over first.
- **Two more fixed looks at every scene:** doors, lids and windows have
  thickness; hats have a whole brim. Here: the lone door, the box's lid, the
  window in the ice, the birthday hat and the bobble hat.

- **Nobody floats (the owner sees it here and in episode 3):** a small gap
  between feet or things and the ground. Episode 3 has mended it
  (below). Take that, then look at every foot, seat
  and box on snow and ice at 4x, the approved shots too.
- **The tails are the season's signature** (the owner: TussleTails). Every tail
  and Pyranda's flame move with episode 2's own code, not a copy or a likeness,
  and what the council's "Tail:" column says holds for each shot. Its bodies'
  movement comes over too: the owner praised it, and finds episode 3 stiff.
- **Tails keep the ground:** one that rests on snow, ice or a floor touches it,
  with a contact shadow, and leaves a mark in snow. It never floats and never
  sinks through.
- **Background sounds (the owner, through the story room, 31 Dec PT):** no
  birds going on in the background; the bird of 2:27 is out of the script, light
  wind stands there instead. In an eerie moment a bird or a crow may call a few
  times and then be quiet, never on and on; this script has none. Crickets or
  other night insects, very soft, belong only to late night where there are
  trees and plants: so none here, on the snow and the frozen lake.
- **More care with sound and music from here on** (the owner, 31 Dec PT; episode
  2's music is fine). To check at every draft, from the last section of
  `docs/series/story-room/episode-2-what-they-hear.md` on
  `claude/series-story-room`:
  - dark, suspended music from the turn on, and quiet before the fright;
  - no constant drone;
  - words on the screen have a sound;
  - the tune stays above what lies under it, on a phone too;
  - birds and night insects as above.
- **Use the ElevenLabs music and sounds there are** (the owner, 31 Dec PT). New
  ones only where really needed, and whatever costs money is asked of the owner
  first, through the lead. Single files go only into the private repository.
- **In every clip:** no mouth speaks without a line; a shadow moves with whoever
  it belongs to.

- **Soft clothes, before anything is filmed:** the owner finds the films'
  clothes stiff, with pieces of one garment cutting into each other. Episode 3
  and the Blender desk are making soft garments: held at the collar, shoulders
  and cuffs, the hem moved by hips and knees, one fixed order of pieces. Redo
  Pyranda's Fireside Knit that way first; it is in most shots, the approved ones
  too, so their pictures are drawn again.

## Before any work: the sound files

The films' single sound files live in the private repository
`litojace/tussletails-film-sounds` since 31 Dec (the owner's word; this
repository is public). Attach it to the session (`add_repo`), clone it to
`/home/user/tussletails-film-sounds`, pull this branch and run
`bash scripts/series/sound/bring-sounds.sh`: it puts them back in their places,
where git ignores them. New voices, effects and music are committed only there,
never here, and no history or merge may bring the old files back.

## Take first: episode 3's mends

On `claude/series-do-not-open-ep3`; read on 30 Dec, not merged or tried here.

- **Ground contact:** 89bd4905e and 253fd8055. Feet, tail and box each have a
  contact line of their own (`ep3/roof/on-ground.ts`), with a check
  (`ep3/clips/check-ground.mts`). They are written for the roof: see that the
  lake's stage uses them too.
- **Tails:** 68594b72b, episode 2's tail rule for every clip (`withLife` in
  `ep3/clips/lives.ts`). Episode 3's clip page calls it; ours
  (`ep4/clips/clip-page.ts`) is another one and must call it as well. The Blender
  desk's soft tail chain (8c095593a on `claude/series-ep1-arms-1798453`) may
  replace that rule: the owner is choosing, so ask the lead first.
- **End cards:** 23471af68, the check on how long the first two stand.
- **Merge:** a trial merge into this branch (nothing kept) had conflicts in five
  files of episode 3: `cast/roof-actors.ts`, `clips/film-clip.mts`,
  `plan/cut.ts`, `roof-stage.ts`, `roof/roof.ts`.

## Before the first scene goes to the council: the marks

Two rules in the story room's `script-rules.md` (1 Jan, "What touches what",
11 and 12, on `claude/series-story-room`):

- **Follow every mark.** A print, scrape, stain, hole or spill stays from shot to
  shot until something on the screen takes it away; with no such moment it is
  there to the end. Each gets a row: the second it begins, every later shot that
  shows its place, what takes it away. To list here: the tracks in the snow above
  all, the grooves on the ice, the plank, the fire's ash, the chalk, the print in
  the ice (57 to 59).
- **One place from two sides is the same place.** The last door above all: what is
  left from inside is right from outside, and its knob is on the edge away from
  the hinges. Put both pictures side by side before a scene is locked.

Episode 2 has the tool: `film/traces.ts` (the list), `film/traces-of-shot.ts` and
`film/check-traces.mts`, 1cbe37c43 on `claude/series-do-not-open-ep2`. Its list
and its code are for episode 2's kitchen: share the check, and give the lake a list
of its own. Run it before the first scene goes to the council.

## Before filming: no action may be rushed

The owner turned down episode 3's scenes 1 and 2 for it (1 Jan PT): "nói chung
hành động của nhân vật bị làm khá là rush". Hold our plan, shot by shot, against
the fixed questions 16 to 21 of `script-rules.md`. **Not done yet:**

- **16, eyes:** they keep their light in every pose and from every side; each view
  enlarged beside the approved look.
- **17, time:** every action has its start, its doing and its settling, the seconds
  written beside it, one action after the other. After a look, what is looked at is
  seen for at least 0.5 s; a door that shuts takes more than 1 s. Every turn has its
  between, or is hidden; never one step from front to profile.
- **18, ways:** somebody who hasn't read the script can say where each one comes
  from and goes to, with the sound off.
- **19, hinges:** the door fits its frame and the lid its box, open and shut.
- **20, places:** every change of place shows how we got there.
- **21, the hook:** no dead second from the first blow to the first word.

What doesn't fit goes out of the film, not faster. The cut adds up to 171.5 s, and
173.7 s with the longer end cards: about 5 s are left to 179.0. If the plan needs
more, send the story room the numbers; they choose what goes.

Look first at 4 (a slip, a whole turn with the box and a stand between 0.55 and
1.8 s, turned in four steps of 90 degrees with nothing between them) and at the
shots of 2 s or less.

## Directions in the spoken lines

The owner's rule (1 Jan PT): a direction in a line is true for the one who speaks
and doesn't look wrong to the viewer (`script-rules.md`, question 15; shot by shot
in `episode-4-notes.md`, "Directions in the spoken lines"). No line or voice
changes. Held against our code and stills on 1 Jan PT:

- **4, to mend:** on "Last door on the lake!" (from 1.9 s) Voltkit faces us and no
  door is seen. Its eyes go to picture right, or the door's small shape stands
  there in the fog.
- **19, half right:** the box goes up at the start and comes down only at 3.62 s,
  which is meant for "STOP"; check it against the voice. To mend: on "number"
  Voltkit's eyes go to the 7; now they stay on Glacelle.
- **43, right in the still:** the fin points picture left, to the snowbank of 29.
  Look at the clip again for it.
- **7, 8 and 46:** Pyranda's eyes down; **51:** Glacelle low, near the ice. Not
  looked at for this yet.

In every stage direction write whose side: "picture left" or "Voltkit's right".

## Take first: this episode's things as solid models

From the Blender desk (30 Dec), on `claude/series-ep1-arms-1798453`; how to use
them is in its `scripts/series/props-3d/README.md`. Not merged here, and none has
been in a shot or in motion yet. If one looks wrong there, send the desk the shot.

| Thing                      | Model                                                  | Replaces or mends here                                                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Door, frame, bell and cord | `loneDoor({ open, swings, cord })` at the map's `DOOR` | Its thickness. Two halves, `"behind"` and `"before"`, round who is in the doorway. The bell swings about its hook; ours turns the bracket too. While Voltkit pulls, `cord: "held"`: draw the cord from the grip `clapper` to the mitt |
| Bobble hat                 | `knitHat(stretched)`, `knitHatWorn({ z, x })`          | The hat's size in 48 and 57: alone it is 0.6 of its size on the head and stretches from 0 to 1; worn, it slips and is pushed straight                                                                                                 |
| Block of ice, sandwich     | `iceBlock(melted)` 0 to 1, `sandwich(bites)` 1 or 2    | The sandwich has grips for both fins                                                                                                                                                                                                  |
| Birthday hat               | `"birthday-hat"`, `-standing`, `-lying`, `-crumpled`   | Its whole brim                                                                                                                                                                                                                        |
| Bag of chestnuts           | `"nut-bag"`                                            | The bag of 24 and 27, and the one by the flame from 44 on                                                                                                                                                                             |

- Mat, shadows, frost, puddle and the reflection in the water stay our drawings.
  The models have plain day's colors: our night goes over them.
- Paint a picture once and keep it: most take 0.2 to 0.7 s, the ice block 1.4 to 4.

## Next step

Wait for the lead. Bring the sound files. First episode 3's mends and the solid models, then the Fireside Knit and the other points under "New while
it rests". Then, in the new way: a moving draft of the whole cut from
these clips, and its scenes one by one. Before that, hold the plan against the questions on rushed actions and draw the shots under
"Changed, not drawn since" and the five that weren't looked at, one run at a
time, then the jumps again.
