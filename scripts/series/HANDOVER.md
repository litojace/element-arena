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
- **Arms keep their length** (owner, 27 Dec: "Careful with the characters'
  arms: they must be natural and make sense, not stretched out long like a
  ghost's"). For every episode:
  - never longer than the same champion's arm in the game, at most 1.1x, in
    every frame of a movement. If a paw can't reach, the body moves: a step
    closer, a lean, a turn, or the thing comes nearer. Never scale an arm;
  - from the shoulder, bent at a believable elbow, one thickness, both arms
    alike. None across another's face, none from where no shoulder is;
  - so place the bodies first: these arms reach about a head's half past the
    belly. `check-arms.mts` measures every frame and must list none.
  - it grows OUT of its body, as the game's own does (docs/champion-style-2-0.md,
    "arms"): from the front and from behind its root is under the torso; in
    profile the near one lies on the body, open at the shoulder, no ink across
    it, and the far one is behind everything. Never a closed sausage laid on
    the chest: `check-arms.mts` lists each one as CLOSED and fails;
- **Whose hand is that?** (owner and coordinator, 28 Dec.) No paw without an
  arm: a paw is drawn only as the end of an arm whose elbow and shoulder are
  given. Look at each picture for ten seconds and ask only that, and where the
  rest of the arm is.
  - `check-roots.mts` follows every arm to its shoulder: on its own torso, or
    behind something solid that really lies between. It lists the hidden ones.
    Then ask of each: could that body be there? A head under the table's edge
    has no shoulder over it.
  - `check-layers.mts`: a limb never goes from behind a thing to before it, or
    back, while anybody sees it (owner, 30 Dec: a paw came over the table in one
    picture). Let it change behind something solid, then slide out
    (`comesFrom` of an `ArmPose`).
  - The table of bodies ([episodes/ep1/bodies.md](episodes/ep1/bodies.md)):
    for every shot one full-size still, and for every figure in it where the
    head, neck, shoulders, torso, hip, arms, legs and tail are: seen, or hidden
    by what. What is seen joins the piece before it; a part neither seen nor
    hidden is a fault. Fill it again for every cut.
  - `check-order.mts`, `check-build.mts` and `check-steps.mts` do not measure
    one who lies over the lid (`overLid`): look at that pose by eye, at 3x.
  - Whoever is half behind something gets the whole body drawn once, to prove
    the pose: `stills.mts <folder> --construction <when>`.
  - In profile an arm is shorter than the snout is long: what it holds out is
    under its own chin. To offer something, face us and reach to the side.
  - Nobody's ear, nose or flame alone at the picture's edge: move the camera.
- **Measured in Blender first** (owner, 29 Dec: "từ giờ những gì cần tới vẽ theo
  đúng vật lý và perspective với các góc nhìn và góc quay khác nhau, m cân nhắc tham
  khảo blender nha"). Whatever has to be right in physics or perspective, or is seen
  from more than one side (a box, a bucket, an umbrella, stairs, a ladder, a cab;
  what falls or hangs; shadows; mirrors in water), is blocked out in 3D with the
  shot's own camera before it is drawn. The drawing stays our 2D; Blender is only
  the measure. How, in ten minutes: [block-out/README.md](block-out/README.md); for
  limbs, [puppet/README.md](puppet/README.md); for the box and which view it has in
  each shot, [box-3d/README.md](box-3d/README.md).
- **Legs, the same rule** (owner, 27 Dec). From the hip at the body's bottom,
  hip width apart, the same place on the body in every pose, as long and thick
  as the game's, open or covered at the root, a big round foot (below).
  Running (`runningLegs`): one pushes off behind, the other comes up in
  front, the body leans. In the air (`hangingLegs`, `tuckedLegs`): both bent
  the same way. Look at a run frame by frame, not only at a still.
- **Sitting** (owner, 27 Dec: the legs grew out of the belly; they belong down
  at the bottom). Drawn from the game's own seat and measured on its bodies
  ([sitting.jpg](sitting.jpg): each as it is, and how it is built):
  - the weight is on the bottom: bottom, underside of the thigh and heel are on
    ONE line, the ground the feet stood on. The body goes down; the legs do not
    come up;
  - the hip is in the torso's lowest quarter, by the buttock, under the belly.
    These legs are half as long as the torso is high and may not grow, so the
    near hip is about the middle of the bottom, not further back: from there
    the foot just clears the belly;
  - from the side: the thigh runs forward along the floor over the body's lower
    side, in the body's own fur, no ink or color edge across the belly, whose
    pale patch ends behind it; a short calf, heel down, toes up; the far leg
    the same, a little ahead and mostly hidden. The arm hangs from the shoulder
    and rests on the thigh or beside the hip;
  - from the front: from the bottom's left and right corners toward us and a
    little outward, so of each leg we see its sole; the belly rests between.
  - `check-seats.mts` fails if a hip is too high, or bottom, thigh or heel off
    that line. `stills.mts <folder> --construction <when>` draws the torso, the
    joints and the ground over any shot.
- **A foot is not a paw** (owner, 27 Dec: the game's feet are quite big and
  short; hands and feet of one size are wrong). A foot is the game's: a short
  stump and a big low loaf, about twice as long as a paw is wide, its sole flat
  where it stands or presses (`props/foot.ts`).
- **Fingers and toes are two short creases**, on every paw and foot of Voltkit
  and Pyranda and every foot of Mossloth, on the side we see; none on a grip
  seen from behind. No thumb.
- **Mossloth keeps the long pale claws**, three a hand, in every shot: the
  game's shape, length and color. Over an edge they hook toward us, never into
  the thing. `check-paws.mts` measures feet, paws, creases and claws against
  the game's own drawings and fails if one is off or missing.
- **No cut end shows** (28 Dec): no top of a leg, root of a tail, shoulder's end
  of an arm or top of a torso out from under what covers it. `check-cut-ends.mts`
  looks at every frame; your eye at 4x looks at hips, tail root and neck.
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
  `check-arms.mts`, `check-roots.mts`, `check-layers.mts`, `check-seats.mts`, `check-paws.mts`, `check-cut-ends.mts`,
  `check-voices.mts`, `check-tunes.mts`, and no jump between
  frames but the cuts.

Then a fresh look: the final file from its first frame, as somebody who has
never seen it. List everything odd before sending it on, with the shots looked
at and what could not be checked.

## State

**27 Dec 2026, 2:44 PM PT: the script and the voices are approved. The film is
being made.** The coordinator's word of that hour, in short:

- Script: `docs/series/episode-1-final-script.md` on
  `claude/film-voices-elevenlabs-1798404` (`4db196d0`). It replaces every
  earlier one. Read it whole before touching a scene.
- Voices, final: `docs/art/story-voices/film-elevenlabs/episode-1/` there, 26
  lines and two screams, in the film's order in `order.json`. No new speech is
  made and no credits are spent. Cut nothing at the ends. Level each line:
  screams and shouts about -20, spoken -23, whispers -25 to -26.
- Length 2:53, never over 2:55 (the owner, 28 Dec: under 3 minutes is fine). Let faces and silences breathe; a walk
  is shortened before a joke is.
- To look at hardest: the ear on the lid and the knock that throws Voltkit
  out; the sandwich and the one chestnut; the door's loose latch slipping up
  (never a turning handle); eyes in the dark, the tail alight, Voltkit upside
  down on the beam; the ear on the lid by the fire, fur full of static; one
  slow step, then the glide past; "Volt! Root!"; the box flying back; the two
  running back from in front; which part of the box moves on the road, and
  which doesn't; the second step, dusk on the way to night by the
  stump; six clean paws; the forest stopping dead; three looks of the eye,
  about a second each.
- End words, one at a time, each long enough to read twice: "Did you see it?",
  "Not the eye.", "PART 2 →". Nothing else may point at anything.
- The stamp stays smeared beyond reading, even paused. Paws have two
  creases and no thumb; Mossloth has claws. Goggles stay on the forehead. One
  sweat drop on Pyranda's temple.
- The gate above holds: (1) one still a shot, checked at 3x and at 300 px,
  then one contact sheet to the coordinator; (2) a low-resolution moving cut
  with voices, music and sounds to them; (3) one full-size render after their
  yes. The owner sees that one only, from them.
- Own branch, `[skip ci]`, no game code, nothing to main, posted nowhere.

**Where the work is:** see "Progress" at the end of this page.

## Scenes in the film as it is now

2:52.5 in all, never over 2:55 (`LONGEST` in `check.mts`). `npx tsx` on
`episodes/ep1/episode.ts` parts gives the exact times.

| Starts | Ends   | Scene                                               | Files in `episodes/ep1/` |
| ------ | ------ | --------------------------------------------------- | ------------------------ |
| 0:00.0 | 0:03.8 | Cold open                                           | `cold-open*`             |
| 0:03.8 | 0:04.9 | Name card                                           | `name-card`              |
| 0:04.9 | 0:24.5 | A slow night (the door cuts in at 0:21.0)           | `slow-day*`              |
| 0:21.0 | 0:50.8 | At the door (its knock, then from its 1.3)          | `at-the-door*`           |
| 0:50.8 | 1:15.5 | The rain window (from its -1.3), the first knock    | `first-knock*`           |
| 1:15.5 | 1:33.9 | By the ember                                        | `peeking*`               |
| 1:33.9 | 1:36.5 | The last drop                                       | `last-drop*`             |
| 1:36.5 | 1:39.3 | Setting out (from its -0.6, inside the ring)        | `setting-out*`           |
| 1:39.3 | 1:52.9 | On the road                                         | `on-the-road*`           |
| 1:52.9 | 2:08.7 | Slow time                                           | `sloth-time*`            |
| 2:08.7 | 2:16.3 | The second step, a bridge at dusk; night by a stump | `second-step*`           |
| 2:16.3 | 2:33.9 | Morning, the 9                                      | `nine*`, `morning.ts`    |
| 2:33.9 | 2:52.5 | The eye                                             | `the-eye*`, `morning.ts` |

`x.ts` is what happens and when; `x-stage.ts` is who stands and moves how.
The road's places (stump, camp, where Mossloth has got to) are all in
`the-road.ts`: the road, slow time, the second step and the morning share them.
Every shot has a still in [shots.md](episodes/ep1/shots.md).

## Who is where, cut by cut

Left to right as seen. L and R: which way they face; F: to us.

| Shot               | Left                | Middle                 | Right                 | Box                   | Time  |
| ------------------ | ------------------- | ---------------------- | --------------------- | --------------------- | ----- |
| Cold open          |                     | Voltkit F, ear on it   |                       | on the table, 10      | night |
| A slow night       | Mossloth R          | Voltkit F, on table    | Pyranda F, with a bag | none yet              | night |
| Door, the customer |                     | Voltkit F, behind it   |                       | on the sill, 10       | night |
| … the label        |                     | Voltkit F, behind it   | Pyranda L, with bag   | on the sill, 10       | night |
| … the end          | Mossloth R          | Voltkit R, at one side | Pyranda L, with bag   | on the sill, 10       | night |
| First knock        | Mossloth R          | Voltkit F, behind it   | Pyranda L, with bag   | on the table, 10      | night |
| … its end          | Mossloth R          | Voltkit, on the beam   | Pyranda, a ball       | on the table, 10      | night |
| By the ember       |                     | Voltkit F, ear on it   | Pyranda, a ball       | on the table, 10      | night |
| Setting out        | Pyranda R, with bag | Voltkit R              | Mossloth R, ahead     | on Voltkit’s head, 10 | day   |
| Road, a step       |                     | Mossloth R             |                       | with Voltkit          | day   |
| Road, gliding      |                     | Voltkit R              |                       | on its head, 10       | day   |
| Road, backwards    | Pyranda R, with bag | Voltkit L              |                       | on its head, 10       | day   |
| Road, the trip     | Pyranda L           | the root               | Voltkit L, sitting    | gone, left            | day   |
| Slow time          | the box lands       | Mossloth R             | the two run in        | behind Mossloth, 10   | day   |
| … round it         | Pyranda R, bag down | Voltkit F, behind it   | Mossloth R            | before Voltkit, 10    | day   |
| Second step        | Mossloth R          | Voltkit R, carries it  | Pyranda R, with bag   | on Voltkit’s head, 10 | dusk  |
| … night            | Mossloth R          | Voltkit R              | Pyranda, a ball       | before them, 10       | night |
| Morning, close     |                     | Voltkit F, lying down  | Pyranda F, over it    | before them, 9        | day   |
| Morning, wide      | Mossloth R          | Voltkit F              | Pyranda F             | same place, 9         | day   |
| The eye            | Mossloth R          | Voltkit F              | Pyranda F             | same place, 9         | day   |

The bag goes along all the way: down beside the table in the ember scene,
carried on the road, put down whenever Pyranda needs both paws. One chestnut
stays on the table. Every chestnut is the size of those in the bag, in the
paw, in the air and on the table: `props/nut-size.ts` is the only place that
sizes one (`tests/unit/series-nut-size.test.ts`).

## Film a piece again

```bash
npx tsx scripts/series/render-sound.mts <work>
npx tsx scripts/series/check-tunes.mts <work>
npx tsx scripts/series/check-mix.mts <work>
npx tsx scripts/series/check-nature.mts <work>
npx tsx scripts/series/check-faces.mts
npx tsx scripts/series/check-arms.mts
npx tsx scripts/series/check-subjects.mts
npx tsx scripts/series/check-film-tails.mts
npx tsx scripts/series/check-lights.mts
npx tsx scripts/series/check-shades.mts
npx tsx scripts/series/check-over.mts
npx tsx scripts/series/check-glides.mts
npx tsx scripts/series/check-seats.mts
npx tsx scripts/series/check-paws.mts
npx tsx scripts/series/check-order.mts
npx tsx scripts/series/check-layers.mts
npx tsx scripts/series/check-build.mts
npx tsx scripts/series/check-steps.mts
npx tsx scripts/series/check-stretches.mts
npx tsx scripts/series/check-mouths.mts
npx tsx scripts/series/check-bands.mts
npx tsx scripts/series/check-lid.mts
npx tsx scripts/series/check-silence.mts <work folder>
npx tsx scripts/series/check-blinks.mts
npx tsx scripts/series/check-step-sounds.mts
npx tsx scripts/series/check-trembles.mts
npx tsx scripts/series/check-leg-lines.mts
npx tsx scripts/series/check-rests.mts
npx tsx scripts/series/stills.mts <folder> 105.4 first-knock@11.2
npx tsx scripts/series/record.mts <work> <out.mp4> 90-121
```

**Two checks at a time, no more**: each opens about three pages of 1.5 GB, and
with 16 GB a third one makes the browser die without a word. Run them, and film,
from a second worktree of the commit, so that edits here don't reload their pages
(`SERIES_PORT`). A merge that moves exports needs the old Vite server stopped.

About fifteen seconds of work for each second of film. Frames stay in
`<work>/frames` by number (second × 30): delete those a change touches. Don't
edit sources while it records, or the page reloads. The stems are
`<work>/stem-{voice,music,sounds,beds}.wav`; none are in the repo, they are
made again by the first command.

## Anatomy first: every new pose, in this and later episodes

The owner's standing rule (27 Dec; CLAUDE.md, "Anatomy first"), after the
sitting pose, hands and feet were approved. The approved poses stay. A new one
starts from its joints: put down shoulder, elbow and paw, hip, knee and sole
first (`engine/arms.ts`, `engine/legs.ts`), at the game's own lengths, and draw
round them. Look at the construction lines at 3x (`stills.mts
--construction`), then at the motion frame by frame: walks, runs, sitting down,
turning over. Then run `check-arms.mts`, `check-paws.mts` and
`check-seats.mts`.

## Rules the code holds

- A head can't be pushed sideways: its face would stay behind
  (`engine/figures.ts`). Voltkit's head on the
  box is laid there whole, by `props/over-the-lid.ts`.
- `engine/closed-paws.ts` leaves out the game's open raised hand (it has a
  thumb) and adds Pyranda's finger creases to the rig's copy.
  An arm a scene bends is an `ArmPose` in its cast
  (`engine/arms.ts` has each one's length and elbow, `props/arms.ts` draws
  it); it can't be sent further than it reaches, and the rig's own is then
  left away (`engine/figure.ts`).
- When a figure turns round, its arms start from rest on the new side
  (`engine/figures.ts`).
- Music ends in its own time, or is marked `stops` because something happens.
  `sound/music.ts` refuses a cue that would cut its closing note.
- The box has one size and one label; only its number changes. The stamp
  can't be read, even paused.

## Open

- Nobody here can hear: the sound is measured and read by a recognizer only.
- What the voice service's terms ask of a published film (its plan, a credit)
  is not looked up. The coordinator was asked on 27 Dec.

## Progress

- [x] The final voices are in `episodes/ep1/takes/`, measured into `takes.json`
- [x] All eleven scenes follow the final script
- [x] Gate 1: the stills, on `episodes/ep1/shots/sheet.jpg`; the coordinator has it
- [x] The owner's rule on arms, and the coordinator's six points on gate 1:
      every scene redone, the new stills beside the old ones sent
- [x] **Final:** the sitting pose, the hands and the feet. Approved by the owner
      on 27 Dec, about 6:45 PM PT, on `renders/ep1-sitting-anatomy-trial.jpg`
      (passed on by the coordinator). Don't redesign them.
- [x] Gate 2, the third cut: `renders/ep1-gate2-moving-cut-2.mp4` (28 Dec, 540 by
      960, with sound). In it: steps that belong to the ground and sound at their own
      pace (1:32.3 to 1:34.5, 1:39.7 to 1:44.1), Voltkit asleep sitting, and the
      chestnut that wakes him (2:09.3 to 2:16). It goes to the owner to see and hear;
      the one full render only after their yes. The first one
      (`renders/ep1-gate2-moving-cut.mp4`) has the long arms: don't use it. Nobody has
      heard the sound; it is only measured
- [x] After that cut, not in it yet: the nut that wakes Voltkit is bigger and on
      the open paw, with its smell, his nose's twitches and the swinging drop
      (`renders/ep1-chestnut-before-after.jpg`); steps at 1:32 and 1:50 sound when
      feet come down (`check-step-sounds.mts`)
- [x] The owner's notes on the sound (28 Dec): the weather, birds and night louder
      (`sound/beds.ts`), cartoon sounds in the jokes (`sound/foley-comic.ts`),
      both held to a voice on a phone's speaker by `check-mix.mts`. Heard with
      cut 2's picture in `renders/ep1-gate2-moving-cut-3-sound.mp4`
- [ ] The owner takes that back (28 Dec, after cut 6): the weather, birds and night
      as quiet as they were before `c56544da4`, thunder down by the same step
      (`BEDS` in `sound/beds.ts`). They and the music step back under a line by
      one rule with slow ramps (`sound/give-way.ts`); `check-mix.mts` holds them
      under a ceiling, alone, under words and at 1-4 kHz, and `RAISED_DB` in
      `sound/loudness.ts` keeps the voices as loud from cut to cut. Sample, cut 6
      then the new mix, 0:05-0:35: `renders/ep1-sound-cut-6-then-new.mp3`
- [x] The arms: rebuilt on `claude/series-ep1-arms-1798453`, every shot
      (`docs/series/notes/ep1-arms-28-dec/shot-list.md`). `check-faces.mts` lets
      Voltkit asleep (2:12.2 to 2:16.4) be 1.25 off: an approved pose, leave it
- [x] Gate 2, the fourth cut: `renders/ep1-gate2-moving-cut-4.mp4` (28 Dec, 2:52.6,
      540 by 960, with sound): the arms, the two breaths of scenery, the seven
      lines, thunder and rain from recordings (near2 and far1, the
      owner's choice since 29 Dec; rain2). Mended while it was watched: Voltkit behind the box in every shot at
      the door; whoever speaks opens the mouth (`check-mouths.mts`); no jerk where
      two pages' stretches meet (`check-stretches.mts`); the steps' sound at 1:37.
      It goes to the coordinator first. Nobody has listened to it
- [x] Gate 2, the fifth cut: `renders/ep1-gate2-moving-cut-5.mp4` (28 Dec, the same
      length, size and sound): what the coordinator marked in the fourth. The
      band of slipped goggles stays round the head: only the glasses turn
      (`props/goggles.ts`, `check-bands.mts`); a wing shows behind the box; a
      whole mouth at 0:59; captions clear of ears and fur (0:15, 0:38, 1:24,
      2:01); small puddles on the road after the rain
      (`props/rain-puddle.ts`). Before and after: `renders/ep1-cut-5-mended.jpg`.
      Nobody has listened to it. Its frames 1:00.33 to 1:00.87 are old ones
      from the fourth cut: a stretch filmed again stopped short of its shot
- [x] Gate 2, the sixth cut: `renders/ep1-gate2-moving-cut-6.mp4` (28 Dec):
      the fifth, every frame filmed afresh; only those 17 differ. A frame older than the code can't
      stay in a film any more (`frame-stamps.ts`)
- [x] Gate 2, the seventh cut: `renders/ep1-gate2-moving-cut-7.mp4` (28 Dec):
      what was read out of the sixth from its first frame. The box jumps in one
      piece, shut, with a squash and dust (`props/box-jump.ts`); its lid is up in
      one place only (`check-lid.mts`). Smell is soft and curls, with no line
      round it (`props/scent.ts`); a small drop at the lip. Whoever speaks of
      the number, or reads the tag, looks at it. Each word of a sound is
      by what makes it. A faint air until the picture freezes, then nothing
      (`check-silence.mts`). Two arms at the end hang free.
      Before and after: `renders/ep1-cut-7-mended.jpg`. Nobody has listened to it
- [x] Gate 2, the eighth cut: `renders/ep1-gate2-moving-cut-8.mp4` (29 Dec,
      2:52.5): what changed is the table at the top of `episodes/ep1/shots.md`. The
      first and last frame of every shot: `renders/ep1-cut-8-first-last-1.jpg` to
      `-6.jpg`. Nobody has listened to it
- [x] Gate 2, cut 8d: `renders/ep1-gate2-moving-cut-8d.mp4` (29 Dec, 2:53.9):
      the eighth, mended. From 2:23.9 on the three sit further apart (`SITS` in
      `episodes/ep1/morning.ts`), so that no ear is behind another one's; at
      1:22 and 1:31.5 the fire beside the picture lights the table from the
      right (`besideAt` in `places/treehouse.ts`). The meadow goes on under the
      widest views (`FOOT` in `places/far-bank.ts`), and `check-edges.mts` finds
      a picture that stops before its frame. A forearm folded into the lap lies
      whole over feet raised to us (`engine/lay-leg.ts`), and `check-order.mts`
      finds one that is cut (`engine/measure-laps.ts`). It ends on the whole
      tune. `renders/cut-8d-first-last/`, `renders/ep1-cut-8d-*.jpg`. Of its
      sound the owner has heard and approved the end.
- [x] Gate 2, cut 8e: `renders/ep1-gate2-moving-cut-8e.mp4` (29 Dec, 2:50.8):
      8d, mended. "Earlier that night" on black. A paw that rests on the box has
      one place on it for all shots (`episodes/ep1/paws-on-lid.ts`; the arm gets
      there by `engine/reach.ts`). Stars in eyes fade (`engine/plain-eyes.ts`).
      Eight pauses have new lengths; a long line's caption may come a little
      before its voice (`early` in `engine/speech.ts`). A mouth held open from
      the side takes its jaw along (`engine/held-mouths.ts`). A frozen worktree
      that moves to another commit needs its Vite server started anew: the old
      one went on serving the old files. No line trembles (`check-trembles.mts`);
      Voltkit's shoulders at the box as the owner approved them; a leg's back and
      the rump are one outline (`props/one-line.ts`), and a foot drawn up under
      the belly keeps its sole only (`props/heel.ts`; soft legs: `props/leg-line.ts`). The first and last frame
      of every shot: `renders/ep1-cut-8e-first-last-1.jpg` to `-7.jpg`; the
      frames on both sides of every cut: `renders/ep1-cut-8e-cuts-1.jpg` to
      `-8.jpg`. Nobody has listened to it
- [x] Gate 2, cut 8f: `renders/ep1-gate2-moving-cut-8f.mp4` (29 Dec, 2:50.8):
      8e, mended. When the camera goes nearer, whoever stood beside the subject
      is still there: 0:11.2 to 0:21.8 is one picture of two. Pyranda's flame is
      alive (`engine/living-flame.ts`). A face says what its owner wants, and the
      one who doesn't speak listens (the `faces` of each scene). The trip has its
      own trees (`places/pine-bend.ts`); the box in the air has its own shade. A
      figure clipped behind the table has to be hidden by the table, or
      `places/treehouse.ts` throws: past its edge Pyranda was once cut flat. A
      caption in two sentences breaks between them (`engine/captions.ts`, from
      episode 3). The first and last frame of every shot:
      `renders/ep1-cut-8f-first-last-1.jpg` and on; twelve pictures a second of
      what the story room asked for: `renders/ep1-cut-8f-strip-*.jpg`. Nobody has
      listened to it
- [x] Gate 2, cut 8g: `renders/ep1-8g-small.mp4` (30 Dec, 2:54.2, 720x1280):
      8f with a box that falls faster and faster until the bubble brakes it
      (`episodes/ep1/the-fall.ts`), an evener dusk, a slower night with the
      camera on the 10. Mossloth's eyes go up under a lid lifted for it
      (`engine/lifted-lids.ts`); the bridge's near posts stand before whoever
      walks behind them. A chestnut stays on Pyranda's belly only while both
      paws are there, or `engine/every-arm.ts` throws. A paw that goes from
      behind a foot to the lap jumps over it in one frame: let it happen while
      the picture is elsewhere (`heldUp`, `episodes/ep1/nine-stage.ts`). Its two
      bright tunes are the library's everyday theme (`sound/library-pieces.ts`);
      run `check-voices.mts` after any change of music. Pyranda throws the last
      nut into its bag (`engine/tossed-nut.ts`), so nothing held just goes; the
      one he holds out at the knock falls on the table (`episodes/ep1/dropped-nut.ts`),
      and he comes to the door with the bag and that one in it;
      its eyes go straight up at the end. Nobody has listened to it
      Let stand by name after the checks over the whole film (30 Dec): the 10 at
      0:49.3 (`subjects.ts`), an arm behind the bag and one in a wound tail
      (`order-accepted.ts`), and Voltkit's right leg on the beam at 1.107 times
      its length (`longest-limbs.ts`): an older film had 1.089 there and the
      cause was not traced, so don't copy that pose as the normal one
      Every check has run over the whole of cut 8g (30 Dec). What each let stand
      is data in `episodes/ep1/`: `drifts-meant.ts`, `flames-near.ts`,
      `quick-moves.ts`, `seams-accepted.ts`, `tails.ts` (lights). After a change
      run again what it touches, and look before adding to a list
- [x] Gate 3: the one render (30 Dec), 175.0 s, now
      `renders/do-not-open-ep01-the-box-before-goggles.mp4`. Its last
      scene was filmed again after a seam in it was mended
- [x] Voltkit's new goggles (1 Jan PT): the whole film again, approved by the
      owner and **locked**: `renders/do-not-open-ep01-the-box.mp4`; hashes in
      `renders/ep1-final.md`. The film before it and this one beside each
      other, with the shot's number: `renders/ep1-goggles-approved-new.mp4`. The drawing is the
      game's (`props/goggles.ts`); `props/round-goggles.ts` is the same pair as
      the head turns in space, and `props/bent-band.ts` bends the slipped strap
      so that both ends stay on the head's edge. The sound is the approved
      stream, copied. Every frame was held against the approved code's: compare
      two films only when both were drawn in the same order, since a page that
      comes to a frame from elsewhere draws a blurred ground or one edge a
      hair differently (1:32.2, 2:15 to 2:16)

### Two scenes, one shot (30 Dec)

Where a scene begins in the very picture the one before it ended in, its part
in `episode.ts` says `goesOn`: that is no cut, and the rigs run on through it.
The new scene must leave everybody as they were: pose, breath, tail, goggles
and the camera's drift (`STILL` in `nine-stage.ts`, `goingOnFrom` in
`engine/camera.ts`), and let go of it by and by. `check-seams.mts` compares
them over every change of shot under one lens, and every box and painted thing
too (`engine/laid-things.ts`: whatever `put` or `drawBox` puts down); one that
is meant to be another picture is in `episodes/ep1/seams-meant.ts`. Another
episode calls `tellSeams(EPISODE, itsMeantAt)` from `tell-seams.ts`. Not seen by
it: what a scene draws stroke by stroke itself, such as ink, rain or shadows.

A part that was made longer after its film was agreed on says by how much
(`putIn`): whoever comes later breathes as before, and their pictures stay.

### One order (28 Dec)

Every body is put down in one order, in `drawBody` (`engine/figure.ts`), in
every place:

- **From the side:** far arm, far leg, torso, near leg, the bag it hugs, the
  near arm; the head and the scarf over its shoulder; then the near arm once
  more past the shoulder, over the scarf's tail, the strap and the bag. It
  never changes as the arm goes up or down.
- **From the front:** an arm lies on the belly, over the bag and the strap.
  **Voltkit's scarf hangs before its folded arms, whole** (the owner, 28 Dec:
  "ở góc front thì cho khăn choàng của volkit nằm trước cũng đc"). A raised arm
  goes past it.
- **An arm or a leg is solid.** At its root it takes the color of its own
  body's fur (`props/furs.ts`); it is never faded into it.
- **A bag is hugged:** `holds.hugged`, its arms round it by themselves
  (`engine/every-arm.ts`); it moves with the body, close to the chest: from
  every side between the torso and the arms, under the chin, below the
  shoulders. It never covers a shoulder (the owner found that at 1:52, 28 Dec).
  To put it down, it goes down ahead of the one who holds it, who only then
  turns away and sits.
- **A limb has its whole line over anything that is not its own fur** (a bag,
  a scarf: `engine/within.ts`), and is open only into its own body. There its
  root is that body's own picture; a pale belly ends at the thigh's line.

`check-order.mts` draws each figure alone, several times a second, and fails
when something of its own lies over a near arm or shows through a limb, when
an arm has no line over a bag or a scarf, when it comes out of the bag, or
when two who overlap change places front to back with no cut between, or when
somebody is between the box and the bubble round it. Each of
these was seen to fail on the picture it was written for;
`check-paws.mts` fails when the fur a limb starts in is not its body's.
Neither sees Voltkit under the box's lid or on the beam: those have their own
drawing (`props/cling.ts`), looked at by eye.

`check-build.mts` holds each body to `docs/series/arm-guide.md` and
`leg-guide.md`: `engine/measure-build.ts` measures, `engine/build-rules.ts`
says what is right. `--poses` runs it on the poses of the sheets. Five of its
rules fail on the cut of 28 Dec (3478e982): the root on the shoulder's joint,
the elbow outside, the upper arm under the torso, no arm over a face, and the
lean of one who runs. "Bag over the scarf" was seen to fail on that cut's code
with a Voltkit that hugs a bag, which no shot has. That cut keeps the other
four (far arm, hips, soles, shadow); each was seen to fail with its drawing
made wrong on purpose.

What stands on the ground shades it, in one place (`engine/ground-shade.ts`):
a bag on its way down has its shade from the start, faint and wide, then dark
and small.

### Steps (28 Dec, every episode)

The owner: "động tác chạy hoặc đi trong phim nhớ là phải hợp lý với con
đường/mặt đất nha." Whoever walks or runs belongs to the ground:

- **Steps come from the way covered, never from the clock.** A way is a row of
  footprints (`engine/gait.ts`: `stepsOver` from standing to standing,
  `runOver` for a run). A foot that is down stays on its print; body, arms and
  bob come from the same place along the way. Too slow or too frantic: change
  the ground's speed or the stride, not only the step rate.
- **A run** pushes off, has both feet off the ground, and lands. **A walk**
  always has a foot on the ground.
- They go the way the road goes where they stand, on its surface, the body
  turned that way. A side view keeps to a stretch that runs sideways.
- The shadow stays on the ground and shrinks in the air. Dust and sparks start
  at the print that was left, and stay there (`props/step-dust.ts`).
- A stop: a slide with dust, leaning back, then still (`skids`).
- The sound of steps goes at the picture's rate (`every` in a scene's
  `sounds`).

`check-steps.mts` measures the feet as drawn, in every frame, and fails when
one that is down drifts more than 5% of its owner's height, when a walk leaves
the ground, or when a run never does.

### The scarf (the owner, 28 Dec, every episode)

- **Under the chin, always.** The rig draws it over the head; the film lays the
  head over it again (`engine/chin.ts`).
- **From the side, over a near arm that is raised** before its chest
  (`raisedUnderBand`, `drawUnderScarf`): no shoulder shows, and no edge cuts that
  arm thin. Keep the upper arm near 44 for a push, so that the arm shows below
  the band. One that hangs still lies over the scarf's end.
- `check-build.mts` has a rule for each; both were seen to fail without them.

### Under the scarf (the owner, 29 Dec, every episode)

**Pose first, clothes after:**

1. Every new pose is first drawn and checked on the plain figure, without scarf,
   collar, hood, coat, hat or bag: shoulders, elbows, paws, hips, neck. Against
   the puppet where the angle is unusual.
2. Then the clothes go on and follow the body. They never hide a joint that is
   wrong.
3. Then it is checked once more dressed: cloth over the arm, cuffs closed,
   nothing smeared.

Today a switch takes off what hangs round a neck:

```bash
npx tsx scripts/series/stills.mts <folder> --bare-necks <seconds…>
```

`NECKWEAR` in `engine/figures.ts` names the parts that go. Look at each arm's
root at 3x: it grows out of the body's outer corner, never out of the neck.

- From the front, reaching forward onto something (`props/open-shoulder.ts`,
  `tests/unit/series-open-shoulder.test.ts`): the body's line comes from under
  the chin, goes round the shoulder and on as the arm's upper edge, with no line
  of the body beside it. The lower line begins at the armpit; above it the chest
  runs on into the arm. Both sides alike, the shoulders in one place however the
  arms are held.
- Arms that hang or fold in: the line between arm and torso fades out at the
  armpit, for everyone (`props/torso-edge.ts`). Voltkit's ran on to the chin
  under the scarf, and made a tube of each arm.
- Behind a box, paws lie on the lid's **back half**, each under its own shoulder
  and in one spot all scene (`episodes/ep1/paws-on-lid.ts`): further forward an
  arm does not reach. An arm that comes toward us looks shorter (`TOWARD_US` in
  `engine/arms.ts`), never longer.

### Turning round (the owner, 31 Dec, every episode)

A body that runs or walks and turns never jumps from a side to the front to the
other side: it goes round in space.

- Say when, as a `TurnRound` (`engine/turn-round.ts`; `TURNS` in
  `episodes/ep1/on-the-road.ts`), about half a second: the head leads, then the
  chest, the hips, and the tail last. `turnedAt` tells which way each part looks,
  -1 (left) to 1 (right).
- Give the figure `round` (engine/stage.ts) for as long as `isTurning`, posed
  as from the front, with its legs from `gaitRound` and its tail's own `round`.
  `props/round-figure.ts` draws it, from the back to the front; the box on a
  head goes by `worn`.
- It opens up over the foot on the side it goes to: the middle of the turn is
  as that foot comes down, and the other one goes round past us.
- Every line in `props/round-voltkit.ts` is the game's own at both ends
  (`tests/unit/series-turn-round.test.ts`); between them it goes round a ball
  turned as far as a real head is in the game's side view (58 degrees, measured
  in Blender, `box-3d/worn_head.py`). Only Voltkit has these, laughing: another
  champion or face adds its own to `props/round-art.ts`, which says so if one is
  missing.

### Tails (28 Dec, every episode)

A tail is flexible (owner, 28 Dec): it moves a little, and each action bends it
so that it makes sense with the ground and what is round it. Give a figure's
`Placed` a `tail` (engine/tails.ts, once the film has called `createTails`):
the game's own drawing then bends along the headings you say, root, length and
thickness as they were. Without one, the rig's own tail is drawn as before.

- **Shared poses** are in engine/tail-poses.ts: `rests`, `low` (sad), `pleased`,
  `stiff` (fright, anger), `counters` (a push, a lean, a throw), `streams` (a
  run), `hangs` (over an edge: say where with `edge`).
- **At ease** each has its own: ask `tailOf(id, "rests")`. Voltkit's stands up
  in the game's curl, Pyranda's is a little more upright than Cindrake's.
- **On things:** it lies along the ground by itself, with its contact shadow.
  Past `edge` it hangs. Round a box, a cake or a friend, bend it yourself and
  give `tailFaults` the thing.
- **Late:** `following(told, t)` lets it come after the body, the tip last, three
  frames behind. `swaying` is its slow sway at rest.
- **As thick as the game draws it**, at the root too, from every side (owner,
  28 Dec; it takes back that day's "as thick at the body as farther out").
  `tailFaults` compares each with its drawing. When the body sits down the
  root comes up with the ground, so no corner of it shows under the body.
- **Fire stands upright and clear,** whichever way the tail goes, never behind a
  head or a wing, never touching a cake, a box or a friend. Voltkit's bead turns
  with its tail.
- **In the dark it ducks, it never goes out** (owner, 29 Dec: a flame that burned
  was gone a frame later, when the lamp died, and came back out of nothing). In 2
  or 3 frames it shrinks to a small dull bead, fainter than the eyes, that lights
  nothing; the bead goes where the tail goes (into the ball, up under the
  ceiling), and grows from there when it is lit again
  (`props/tail-lights.ts`, a place's `tailLightAt`). `check-lights.mts` looks at
  every light in every frame.
- **By day a bead can shine by itself** (owner, 31 Dec: "Cho đuôi sáng tới hết"):
  `shines: true` in a pose. A shade over the whole picture (`props/cloud-shade.ts`)
  then leaves the bead and its soft glow as they were in daylight; its cap, its
  tail and all about it darken, and it lights nothing (`engine/bead-light.ts`).
- **Small.** It never takes the look from a face or a line.
- `check-tails.mts` holds every shared pose to this, for all three from every
  side; `check-film-tails.mts` every tail in every frame of the film.
- **An episode's own tails** are told in one place (`episodes/ep1/tails.ts`): for
  each scene who changes to which pose, and when. `movedTail`
  (`engine/tail-moves.ts`) turns one into the next, with a step's or a mood's
  sway, the tip late.
- A tail that bears fire ends in a round tip, whole with no flame at all, and
  the flame sits on the middle of it (`engine/tail-end.ts`, the owner, 31 Dec):
  on top of an end that points up, round one that lies, out at the very tip
  when it is small. Look at every size and way at once with
  `npx tsx tail-ends-sheet.mts <picture.png>`.
- That flame lights itself (`flamesOf`, `engine/tip-lights.ts`): no shade of a
  room, a night or a cloud makes it gray. A place hands `flamesOf(studio)` to
  `lighting.lay`; a pose's `lit` says how far it shines, 0 where it ducks.

### Asleep (28 Dec, every episode)

The owner found the lying Voltkit wrong for the camera ("tư thế ngủ của
voltkit bị hơi sai perspective"), and chose the simplest: "dễ nhất là cho nó
ngủ ngồi". So **they sleep sitting**, on the ground line of the sitting pose,
the head sunk forward (`asleep` in `engine/acting.ts`); Voltkit's is in
`episodes/ep1/voltkit-asleep.ts`, for the night and, his head half up already, for
the morning. Never turn a
standing figure on its side to lay it down: a lying pose has to be drawn for
its camera, all its weight on one ground line. What hangs, hangs straight
down. Whoever wakes one holds something out: an arm is shorter than a head is
wide, so a paw on the sleeper puts one face over the other.

### Squash and stretch (28 Dec, every episode)

The owner: it is a cartoon, so body parts may change shape to fit the moment.
An ear pressed on the box is redrawn to suit, not a round ear cut by the box;
and when a character stretches up, the body may stretch a little.

- **What touches something hard squashes** and keeps its volume: lower and
  wider. Its whole outline is drawn, never cropped (`props/bent-ear.ts`).
- **A reach, a jump, a stretch:** torso, neck and arms lengthen together, in
  one curve, up to about 1.25x at the peak, and thinner; they spring back
  within a few frames. It is for the moment, not for a pose that is held: one
  that is held is near its true size, its arms at most 1.1x.
- `engine/give.ts` does it for a whole body: `drawnOut` along a flight,
  `pressed` and `bounce` where it lands; ears, wings and tail come late.
- Arms alone never stretch. Head, face and the words on the box keep their
  shape.
- A pose says when it squashes or stretches: which part, how much, from when to
  when. The checks allow just that.

### No cut end shows (28 Dec, every episode)

The top of a leg, the root of a tail, the shoulder's end of an arm and the top
of a torso stay inside what covers them, in every frame: a thigh begins at
least a third of its width deep under the body. `check-cut-ends.mts` marks each
end a little past where it is, and fails when a mark shows
(`engine/hidden-ends.ts`; `stills.mts <folder> --ends <when>` shows the marks).
Then look at hips, tail root and neck at 4x in each shot's still.

### Sound (28 Dec, every episode)

- **Weather, the standard:** the owner chose rain and wind number 1. That is
  `rain` in `RECORDED` (`sound/nature.ts`) and `wind` in `sound/beds.ts`.
  `check-mix.mts` holds every weather bed to it: at least 14 dB under the
  voices alone, 14.5 under words.
- **Voices** are 2 dB up against all the rest, in every line alike
  (`LEVEL.voice` in `sound/mix.ts`). Only their own highest peaks are held
  (`sound/hold-peaks.ts`). `check-voices.mts <work> [<before>]` tells of each
  line how loud it is against its speaker's others, and how far over the rest
  it is where speech is understood (1 to 4 kHz).
- The owner likes the music and the sounds made here: they stay. **When a shot
  needs a new sound of nature or of a real thing** (weather, animals, wood,
  cloth, water, a crowd), don't make it in code. Send the coordinator one line
  for each: what, how long, where. They have it recorded. In episode 1 the
  birds are recordings too: many by day, one far off now and then in the morning.
  How loud birds are is how loud their calls are, not the quiet between them. The
  night has crickets and the fire, no wind. Cartoon sounds, and whatever
  goes with Pip's rhythm, stay ours.

### The sound script (the owner, 28 Dec, every episode)

**A script isn't finished without its sound script**, as real films have one: a
table by time of the picture, the line, the sounds (what, from when until when,
how loud), what is heard all along, the music (which piece, how it enters and
leaves) and the silence that is meant. It is made from the scene files, so it
can't drift:

- `npx tsx scripts/series/sound-script.mts` writes
  `docs/series/episode-1-sound-script.md`. Never write in that page by hand.
- The words for the picture are in `episodes/<episode>/shots.ts`, one for every
  cut; those for each sound and piece in `sound/names.ts`.
- `tests/unit/series-sound-script.test.ts` fails on a cut without words, and on a
  page that no longer is what the film does.

**The three end cards sound the same in every episode**
(`engine/end-cards.ts`, `sound/foley-cards.ts`): each on its own exact frame.
**Every episode ends on the whole tune** (the owner approved it on 29 Dec, final
for the series: the same notes, loudness and timing after the last card): four
notes in the knock's rhythm, 0.7 s after the last hit, 2.8 s with the last one
rung out, and the last word stays until then (`TUNE`). Held by
`tests/unit/series-end-cards.test.ts`.

**A hush is never nothing.** Before a knock a trace of air is left (about
-60 dB): sound that stops altogether is taken for a broken phone. Only the
freeze at the end is true silence (`check-silence.mts`).

### Words of the film (28 Dec, every episode)

- **Nothing to be read, and no face, below y 1248 of 1920**: apps write there
  (`SAFE` in `engine/captions.ts`; `check-subjects.mts` holds numbers, labels
  and faces to it).
- **A caption comes sentence by sentence, as it is said** (`piecesOf` in
  `engine/speech.ts`).
- **Two who say the same words:** the first caption goes before the second
  speaks, and each stands toward its speaker (`captionX`). With the sound off,
  one caption that stays is one person.

### Mossloth from the side (28 Dec, every episode)

Brown all over: the pale belly of the game's drawing is left out
(`engine/plain-side.ts`), or it shows as a pale patch by the leg. A bent leg's
line grows out of the coat from nothing (`drawGrownLeg` in `props/leg.ts`): it
never stops short.

### Each shot's subject (the owner, 28 Dec, every episode)

The owner found a second of a close-up with neither the box nor anybody in it,
and a first frame with a body cut at the belly. So:

- **Every shot shows what it is about, whole, from its first frame.**
  `episodes/<episode>/subjects.ts` says for each cut what that is (the box, its
  label, a face, a pair of feet). `check-subjects.mts` fails where less than 90%
  of it is seen for more than three frames, or in the first one; and where a cut
  has no word on it. A new cut, or a camera that moves: run it.
- **A shot whose subject is a thing it doesn't mark** (a latch, a leaf, one
  foot) says so with `instead`: look at that one yourself.
- **The first frame of an episode shows whole bodies, both feet on something.**
  Every app shows it before the film plays: it is the cover. Nobody climbs,
  falls or turns away in it.
- **Look at the first frame of every shot,** not at one frame a second: cuts are
  where such faults hide.
- **A blank look has no stars in its eyes:** `plain` on a face mark
  (`engine/plain-eyes.ts`), for eyes the game gives a sparkle.

### Going into it (the owner, 28 Dec, every episode)

Whoever is about to trip, bump or be hit doesn't slow down for it: they don't see
it coming.

- Full speed up to the frame of contact, never under 80% of what it was; eyes open
  on contact, not before. A warning is over by then: warning, one breath, bang.
- At contact one thing stops (the toe) and the rest goes on at that speed at once;
  within 3 frames it leans past what stopped. Head, ears, wings and tail follow.
- A turn is done while moving, well before.
- `episodes/ep1/the-trip.ts` is one, in numbers only;
  `tests/unit/series-the-trip.test.ts` holds it to this frame by frame.

### Water (the owner, 28 Dec, every episode)

- **What stands in water goes into it.** No foot, no neat oval drawn over it:
  the wood ends at a ragged waterline with a thin wet band
  (`trimAtWater`, `paintWetBand`, props/in-water.ts). The far half of a ring is
  behind it, the near half before it (`drawRings`).
- **Still water mirrors what stands over it**: upside down from its own
  waterline, darker and softer than the thing, broken sideways by the ripples
  and moving with them, fading downward (props/still-water.ts). The sky's color
  and the sun's streak are in it too; under a bridge it is darkest. Puddles
  too: `byPuddle` gives them whoever is near (props/rain-puddle.ts).
- **Whoever is on a bridge is a faint suggestion** (places/brook-folk.ts), in
  the same order as up there. No second face, label or number to be read.
- Look at every waterline at 4x: the ring, the waterline, the mirror.
- **What rain leaves on a floor lies on the floor** (the owner, 30 Dec): rings,
  splashes and puddles are drawn before anybody stands there, under the box,
  everybody and their shadows; only drops still falling pass in front. Draw it
  through `drawOnWetFloor` (engine/wet-floor.ts): it stops with an error where
  something stands in the picture already. One function that draws a drop's fall
  and its landing together can't be right.

### Something on a head (the owner, 28 and 29 Dec, every episode)

- **The ears make room.** While the box is on it both ears move out along the
  skull and a little down, and lean out, so that the box stands between them with
  a hair of air: no ear over the box and none under it, from the front and from
  behind, left and right alike. They are the game's own ears, as large as ever,
  and grow from behind the skull, whose line runs on unbroken before their feet:
  no disk on the side of the head (`props/ear-places.ts`).
- **It is turned as the head is.** A head "from the side" is really turned 58
  degrees: use `HEAD_TURNS` (`props/on-crown.ts`), never a number of your own,
  and never twist the box so that its number can be read. If the number matters,
  turn the head to us, or show it in the next shot.
- **It stands on the crown.** Its whole lower edge is seen, with a thin shade
  under it on the fur, and its middle is over the skull's. From the back to the
  front: the far ear, the head, the box, the near ear (from the side), the
  goggles.
- They are as high as they can be there: say how the box rocks
  (`crowned: { by: 1, tip }`), and only the ear on the side it comes down on
  goes down a little before it.
- `crowned: true` on whoever carries it, and `drawBoxOnHead`
  (props/box-on-head.ts) after them; without a `tip` both ears are low enough for
  any rocking up to 7 degrees. Where the box comes on or goes in sight,
  `crowned: { by }` from 0 to 1 eases the ears; where the head turns with it,
  give both the box's view and `crowned` the same `turn`, and let the head's
  drawing change over about halfway (`looksAhead` in
  `episodes/ep1/on-the-road-stage.ts`).
- Say `"the near ear"` and `"the number"` in `subjects.ts` for such a shot:
  `check-subjects.mts` fails where either isn't seen.
  `tests/unit/series-ears-by-box.test.ts` fails where an ear and the box would
  overlap from the front or from behind.
- `check-rests.mts` measures in every frame that it touches the fur
  (`props/rests-on.ts`). `onCrown` counts from the feet: where a head sinks or is
  squashed under its load, place it from the head's own joint instead.
- Only Voltkit's ears are known there: whoever else is to wear the box needs
  its own numbers first, and it throws until then.
- The same goes for whatever leans on a head or is worn on it: ask which ear is
  nearer to us.

### The mouths say the words (the owner, 28 Dec, every episode)

Each frame of a line has the mouth of the sound that is heard in it: closed on
M, B and P, teeth on the lip for F and V, a row of flat teeth for S, T, N and
EE, half open, wide, round, a small pucker, the tongue up for L and TH.

To switch it on in an episode:

1. Cries in its takes that aren't words go in `takes/cries.json` ({ line id:
   "aaaah" }). A name or a word the dictionary lacks goes in `OWN`
   (`voices/pronounce.py`), a cry in `CRIES`.
2. `npx tsx scripts/series/voices/lines-of.mts ep2 > lines.json`, then
   `python scripts/series/voices/align_takes.py lines.json
scripts/series/episodes/ep2/takes`. It needs `voices/requirements.txt`, and
   a model it fetches once (378 MB, runs on the CPU). It writes
   `takes/sounds.json` and names each line it doubts: look at those.
3. In `episode.ts`, `withSounds(takes, sounds)` where the takes are read. A
   line without sounds keeps the old mouths, which only follow the loudness.
4. `check-mouths.mts`, then look at a close shot frame by frame.
   (`check-mouths.mts ep2` checks an episode's recordings before it has a film.)

Episodes 2, 3 and 4 have their `sounds.json` (29 Dec), each line under its
file's name, so steps 1 and 2 are done unless a line is recorded again. Breaths
have no words and leave the mouth as the stage has it: the first "ah" of
`choo`, and the panting before `ep3-n1-pyranda-follow`. `ep4-voltkit-got-it`
is cut in its three readings (`-1` to `-3`, in
`docs/art/story-voices/film-elevenlabs/episode-4/`): use those.

An episode with its own `playedBy`, as episode 2 has, puts `inMood(mouth, mood)`
(`engine/mood-mouths.ts`) on the mouth its lines give, and leaves how loud a line
is said to `speech.ts`.

A line recorded again, or with other words, needs step 2 again.

- `engine/lip-shapes.ts` says which mouth each sound has, `engine/lip-sync.ts`
  when: two frames at least for each, one or two before its sound, lips shut
  until the sound bursts out, a pucker for every W with time for one. In a
  pause over 0.11 s the lips meet; over 0.3 s the face of the beat comes back.
  A long vowel opens and closes a little with the voice (`level` in
  `sounds.json`).
- `engine/mood-mouths.ts` keeps the beat's mood on it, `AS_SAID`
  (`engine/speech.ts`) opens it less in a whisper and more in a shout.
- `engine/mouth-drawing.ts` draws it, in each champion's size, place and ink;
  `engine/speaking-heads.ts` puts it on the head and moves the jaw.

### Two faces, one look (28 Dec, every episode)

In a beat that lives on a look only that look moves: nobody else blinks, and
never two together. Name the beat in the episode's `looks.ts`;
`check-faces.mts` tells where eyes shut together in it.

### Stuck in, worn or held (the owner, 28 Dec, every episode)

Whatever is stuck in, worn or held shows where it is held: no loose ends.

- `props/sprig.ts` grows out of the moss it is tucked in, in all four views: its
  foot goes with the moss as the rig moves it, is hidden behind the moss (from
  behind, under blades of it), and both leaves are clear of the head. It throws if
  the foot is less than 3 rig units inside the moss's own outline;
  `check-cut-ends.mts` looks for that foot in every frame.
- A place is seen once: where a night is spent has something of its own (the
  stump), and that isn't in the picture before they are there (the owner: "chừa
  cho khúc ngủ thôi"). `where` in a `WoodsStage` picks the stretch of road
  (`PLACES` in `places/woods-land.ts`).

### Another place looks like one (the owner, 28 Dec, every episode)

Whoever has walked on stands before other scenery, seen at once at 300 px wide:
the same backdrop says that they haven't got anywhere. Each place is one file in
`places/` that gives a `Land`; `PLACES` in `places/woods-land.ts` names them, and
`where` in a stage picks one. Episode 1 has three out of doors:

- `pine-bend.ts`: pines and low hills, where the trip begins.
- `brookside.ts`: open hills at dusk, the plank bridge, no tree.
- `far-bank.ts`: the camp, past the bridge. The brook and the bridge lie behind
  them (`props/small-bridge.ts`), the mountains stand near, birches and ferns
  (`props/birch.ts`, `props/fern.ts`). The pine at its right edge is the tree of
  the bough near the lens at the end: keep one there.

All three have one eye line and one road, so figures can go from one to another.
Grass, flowers and the fine stone are shared (`places/meadow.ts`).

### No slice at the picture's edges (28 Dec, every episode)

At the left and the right edge somebody is in the picture or out of it: no half
of a nose, no slice of an ear, no half of a tail's bead or flame. A camera that is
on its way may pass over one; a shot that holds may not. `check-lights.mts` finds the
bead or the flame that the picture's edge stays in; no check knows the rest:
look at the edges of a still for each second of the film, side by side.

### No line trembles (the owner, 29 Dec, every episode)

"phần vẽ nét vai hơi run run". The pictures were never too coarse; the numbers
that move them were. Seven causes, each mended where it starts:

- **A sign that flips.** Phaser's `matrix.rotation` turns over near level once a
  body leans and is squashed: a head laid over a lid jumped 10 px. Ask
  `turnOf` (`engine/turned.ts`).
- **A pace put into a sine.** `sin(t * pace(t))` races when `pace` changes: a
  slowing breath shook a head eight times a second. Use `beats(t, pace)`
  (`engine/time.ts`); `alive` takes a pace that changes.
- **Fear shaken into a body.** Fast little sines on a trunk, a head or an arm read
  as a bad drawing. Fear is in the mouth, the ears and the eyes; an arm that hesitates
  takes `unsure(t)`, slow and small.
- **A start that rings.** `jolt` goes up and down six times a second: that is for
  wood. A body starts once and gives a little: `startle` (`engine/time.ts`).
- **A hop too short for its height.** Quick short steps threw a body 12 px up in
  one frame. `gaitAt` lets it go as high as its time in the air allows.
- **A voice counted in steps.** The nod with a word was a count of open mouths: it
  went up in sevenths. `effort` (`engine/acting.ts`) is a soft hump now.
- **A line that ends where another piece's edge is.** A shoulder's line faded out
  just under the scarf, so the scarf uncovered its tip in some frames. A line
  begins where it crosses the torso's own (`props/built-arm.ts`), the torso's runs on
  under the chin (`props/torso-edge.ts`), a wing's root under the torso
  (`engine/film-wings.ts`), and an arm cut by a lid's edge is drawn in one piece.

`check-leg-lines.mts` follows the line of every soft leg, where no arm lies over it:
a cut end, a corner, or a line that is there all at once fails.

`check-trembles.mts` follows every head's and body's outline and every bent arm's
joints through the film: more than half a pixel to and fro about its own smooth
way, four times within ten frames, fails, and so does a jump. It can't see a line's
end come out from under something: look at the shoulders at 4x, every frame for
half a second, wherever a scarf, an ear or a chin moves over one. What is quick on
purpose stands in `episodes/ep1/quick-moves.ts`, in the film's seconds: they move
with a scene's length, like those in `shots.ts` and `subjects.ts`.

### The box has depth (28 Dec, every episode)

- `props/box-view.ts` says how it is turned, tipped and seen; `box-in-view.ts`
  draws it from that. An episode's `box-views.ts` has one view for each place, from
  that place's own eye: no scene writes angles of its own.
- On a head it is worn between the ears (`props/box-on-head.ts`), its near edge
  over the crown. Worn or held it is never seen from more than `HELD_ABOVE`.
- Paws hold on to an edge of it: `farEdge` and `onLid` give the spot.
- `check-lid.mts`, `check-build.mts` and `check-order.mts` watch over it.

### Costumes (28 Dec, from episode 3 on)

- Only where the place or the story asks for one: one an episode for each, put
  on for a reason we can see. Episodes 1 and 2 keep the default looks.
- The real 2.0 skin from the game, not a new drawing.
- Face, tail and signature stay plain to see. The moss on Mossloth's back and
  what lies in it are never covered.
- No price, no shop, no "buy" in the film.
- First to try: Rainy Day in episode 3, for all four. Open: Voltkit's rain hat
  takes the goggles' place, and the script needs the goggles. The coordinator
  settles that with the owner before episode 3's stills.

### The puppet: try a pose in 3D first (from episode 2 on)

On `claude/series-ep1-arms-1798453`, not on this branch yet.

- **What it is:** `scripts/series/puppet/` poses plain 3D figures before the
  film's own camera, to check reach, depth and what covers what before a pose
  is drawn. It is a check, never the look.
- **When to use it:** for a pose that touches or holds something (a paw or ear
  on a thing, a thing in the arms, somebody behind or on a thing). Not for
  standing, walking, talking or faces. It has no scarf, cape, cheeks or
  fingers, and won't notice a part someone forgot to draw.
- **How to add a pose:** copy the nearest file in `poses/`; set `place`,
  `camera` (x, y, zoom at that second), `things`, then the figure's `neck`,
  `body`, `head`, and `paws`, `feet`, `ears` as `film` + `depth` or `on` a side
  (`lid.top`) `at` a spot; list in `touches` what must touch. End the name in
  `-puppet` (must stand) or `-drawn` (must be refused): the test holds both. A
  new room goes in `places.json`, a new thing in `things.py`, a new champion in
  `builds.json`, each measured first.
- **How to run it:** Blender's module (`pip install bpy pillow`, Python 3.13,
  about 1 GB) in a venv in the scratchpad, never in the repo; then
  `<venv>/bin/python scripts/series/puppet/puppet.py <pose.json> --out
<folder>`, about a second a pose; `--no-pictures` while trying numbers. The
  README there has the rest.
- **How to read it:** "REFUSED" says which limb is short and by how much, what
  passes through what, and what should touch and doesn't, in rig units (an arm
  is about 14.5). Take the joints and the covering order from `<name>.json`,
  then draw, and cheat on purpose. Stretch is named in `squash`: body, head,
  ears up to 1.25, arms up to 1.1, peaks only. It is only as right as the
  depths typed in, and its joints have not been tried in the 2D code yet.
- **A leg's flat top out from under the torso** (when the body lifts or tilts):
  the puppet refuses it only if the pose says where the drawing has its joints:
  `"joints": {"hipL": {"film": [x, y]}, …}` in `figure` (hipL, hipR, shoulderL,
  shoulderR). A joint over 1 rig unit less deep in the torso than the body's
  own is refused. Without `joints` it is not checked, so look by eye: the
  puppet's own hips always move with its body. It checks the joint, not the
  drawn shape of the limb's top.

### Next, in the coordinator's order (27 Dec, 6:43 PM PT)

Push each finished part at once. Shot numbers are those of
[shots.md](episodes/ep1/shots.md).

1. [done] Two small fixes: the line under a sitter is even all along (it was thicker
   from the middle forward); a hint of the thigh's top line shows on Voltkit
   and Pyranda where the arm leaves room.
2. [done, sheet: renders/ep1-limbs-before-after.jpg] Arms and legs in every
   listed shot, by the approved rules. Arms: 13, 14, 16,
   17, 25-28, 35, 36, 39, 40, 42-44, 49, 50, 52-54. Legs: 02, 04, 35-38, 42, 44,
   47, 49, 50, 56-63. Say what each arm jump is that `check-arms.mts` lists.
   Runs, sitting down and the somersault are looked at in motion, frame by
   frame. One before/after sheet at 3x, with a shot of the scarf.
3. [done, 33a in shots.md] The road still: the shot the owner asked for on 27 Dec, first picture of
   "On the road" (`setting-out*`, about 2 s, no words). It needs its line in
   shots.md.
4. - [done] 47: Pyranda sleeps curled with the face seen, eyes closed, cheek on the
     tail, the small flame in front, still the only light.
   - [done] 36: the whole body leans and looks at the root, one paw clearly off the
     bag and up; the root nearer to Voltkit's next step.
   - [done] 38: both ends of the root sink into the road, the pine's root line leads
     to it.
   - [done] 37, the trip: a root grows out of the road, the foot is caught, then the
     flip.
   - [done] Framing: cut in during 0:06-0:17 (Pyranda with the paw up, then Voltkit's
     slow turn close up); 1:51-2:03 and 2:18-2:24 closer, faces twice as large;
     the last picture closer, the box clear of the bag, its number readable at
     300 px wide.
   - [done, to be looked at in motion] A clear gap between noses, cheeks and the box in every shot (5-9, 44, 47-63;
     somebody close stands at a shoulder, not nose to nose). At 0:18-0:21 Voltkit is whole in the picture, or out.
   - [done] The moss looks the same in every shot from the fall on.
   - [done] On the beam the far paws stay fixed to the wood while the body trembles;
     the caption never touches an ear.
5. [done] The final voices: commit `0b4a983fe` on
   `claude/film-voices-elevenlabs-1798404`,
   `docs/art/story-voices/film-elevenlabs/episode-1/` (same names; `order.json`
   has each line's `file` and `seconds`; Voltkit's and Pyranda's are new). Time
   shots, mouths, captions, cuts and music to them; under 2:46 then; now never
   over 2:55. Then the sound, all checks, and the second low-size moving cut under a
   new name, looked at frame by frame first, with the longest arm of each
   champion and its time.
6. The one full render, only after the coordinator's yes.

### 28 Dec: who does what now

- **The arms, legs, faces and poses** were redrawn on
  `claude/series-ep1-arms-1798453` (docs/series/arm-guide.md, leg-guide.md) and
  are joined here. `props/built-arm.ts` is the one way to draw an arm.
- **Camera, order, times, sound and scenery** stay on this branch. Seven more
  lines are in (`episodes/ep1/takes/takes.json`), and the film may be 2:55.
- **Scenery added:** the round window at night (`props/night-window.ts`, with
  `night-forest`, `spruce` and `glass-drops`; it took the place of
  `engine/rain.ts`), the last drop (`places/morning-drop.ts`, `morning-view.ts`,
  `puddle.ts`, `props/water-drop.ts`, `wet-leaf.ts`), the ring that opens the road
  shot (`props/ring-wipe.ts`, `ripple.ts`), and soft clouds
  (`props/soft-cloud.ts`, `places/vale-clouds.ts`), never heaps of balls.
- **Thunder, rain and birds are recordings** (`sound/recordings/`), cut, leveled and
  looped by `sound/nature.ts`; its `RECORDED` names the ones in use, rain3 since
  28 Dec (rain on leaves, the owner's choice). The owner picks the numbers:
  change `RECORDED`, render the sound, run `check-nature.mts`
  (the clap 0.5–1 s after its flash, on no word, at most 6 dB over the voices)
  and `check-mix.mts`. Then take the unused recordings out.
- **Shadows, looked at over the whole film** (30 December): each contact shadow
  stays on its surface while its owner is in the air. One small thing was let
  stand by the coordinator, and no check asks about it: the box at the door
  (0:51.1–0:52.4), whose shadow goes up a little with its lifted back edge.
- **Shades, looked at again** (31 December): each lies under the soles. One on
  the Treehouse's table ends at its rim (`props/table-top.ts`), and none comes or
  goes in one picture: `check-shades.mts` asks that of the whole film, and
  `shades-accepted.ts` names the four it may let stand.
- **Opened again** (31 December, 2:12 AM PT) for the owner's mends; the approved
  film stays in `renders/ep1-final.md` until a new one is approved. Drafts are
  short clips in `renders/`, to the coordinator and the story room:
  1. Pyranda's tail behind the feet as he sits: `ep1-tail-draft.mp4`, good.
  2. The box's flight, one throw (`the-flight.ts`): `ep1-flight-draft.mp4`, sent.
  3. Lightning takes the lamp (`first-knock.ts`): `ep1-thunder-draft.mp4`, sent.
  4. Voltkit turns round for real before the root, 101.8 and 105.1 s:
     `ep1-turn-draft.mp4`, sent.
  5. The tail's round tip (`tail-end.ts`): `ep1-tail-tip.png`, sent. The flame
     warm in every shade: `ep1-warm-flame-draft.mp4`, sent.
  6. In the dark at 65 s Voltkit's eyes, bead and body are one figure that leaps
     to the pole (`leap-to-the-pole.ts`): `ep1-eyes-draft.mp4`, sent.
  7. The bush behind Voltkit's head at 107 s is out, no grass on a trunk;
     Pyranda turns round for real at 106.87 s, his eyes after the box before it:
     `ep1-pyranda-turn-draft.mp4`, good.
  8. Small ones: a plain stump that shows whole (`ep1-stump-after.png`), the
     stop at 42.8 s, the paws at 2.8 and 63.4 s, the closing eye at 78.5 s.
  9. Pyranda's ears fold each about its own root (episode 2's mend);
     `check-ears.mts` finds none off a head in the whole film.
  10. The whole film once with all of that: `ep1-full-draft.mp4`. The story room
      asked for two mends of the tail flame's light, and got them: the flame is
      warm to its last spot, its light falls only on what is behind it, and
      fades with it (`flame-light.ts`, `still-seen.ts`). Filmed again with those
      and with the shades above. Then two checks the coordinator asked for:
      `check-over.mts` (a shade lies on the ground, not on a thing; nobody
      changes places in a shot) and `check-glides.mts` (what stands still goes
      smoothly under a moving camera). Their finds are mended
      (`docs/series/ep1-mends-old-new.png`, old beside new). As the ball of a tail
      comes open (86.3 s), its flame lands where the tail has it. As Pyranda
      turns, a drop of sweat shows only on his head and his far eye goes behind
      his nose (`docs/series/ep1-turns.png`); laughing eyes, drawn shut, take no
      blink (`DRAWN_SHUT` in `engine/faces.ts`,
      `docs/series/ep1-laughing-eyes.png`). Next: what the
      coordinator and the story room say of it; a new `ep1-final.md` once
      the owner approves.
- **The owner watched episode 1** (31 Dec: "tập 1 ok") with one wish: Voltkit's
  bead stays lit to the film's end. Done: pictures 4680 to 5249 filmed again, the
  rest as they were; `renders/ep1-end-bead-20s.mp4` is the end with its sound.
  Then a second wish: the last three words stand in the middle of the gap between
  the ink and the heads (`CARDS_GAP` in `episodes/ep1/the-eye.ts`, this episode's
  own number): pictures 5031 to 5249 again, `renders/ep1-end-words-12s.mp4`.
  Next: the coordinator's word, then a new `ep1-final.md`.
- **One smooth line at every knee** (the owner, 1 Jan: the knee of who walks
  and runs just after the rain). A shot that says `softLegs: true` (its part,
  `engine/episode.ts`) has its near legs from `props/soft-leg.ts`: the line is a
  ribbon along the leg's own edge (`props/outline.ts`), thin at both ends
  (`props/leg-line.ts`), and behind the thigh there is coat, not belly
  (`engine/bare-torsos.ts`). Without it a shot is to the bit what it was
  (`props/grown-leg.ts`). All of episode 1 has it. `check-leg-lines.mts` looks
  for cut ends, corners, and lines that are there all at once. The owner
  approved the lines at 97 to 102 s ("Đầu gối mượt rồi"); the whole film with them
  is `renders/ep1-full-draft.mp4`, its sound as it was; in it, too, the door from
  the road has its knob on the side away from its hinges. One place is
  left as it is: 106.13 s, where a leg's line goes in one picture as Voltkit trips.
  **The owner approved the whole film on 1 January 2027: episode 1 is locked**
  (`renders/ep1-final.md`). What these last mends taught, for the next episodes:
  - A line that is there only for part of a movement grows and goes; it never
    starts at full width. Run `check-leg-lines.mts` on the first moving cut.
  - A thing seen from both sides (a door, a cart, a house) is turned round for
    the other side: hinges, straps, plate and knob. Put the two views side by
    side at 4x before either is filmed.
  - A start, a throw or a turn that is meant to be quick, and a limb that is
    meant to be covered, goes on its list (`episodes/ep1/quick-moves.ts`,
    `order-accepted.ts`) in the commit that makes it.
  - A mend after the owner's yes: film only its seconds, from the same start as
    before (another start moves a sway by a hair), compare every picture with
    the approved ones, and give each second that differs its reason.
  - Checks of the whole film go in pieces of 30 s, one or two at a time: longer
    ones ran out of memory or time and had to start again.
- **Single sound files** (voices, effects, music) are not in this repository
  any more: they are in the private litojace/tussletails-film-sounds, and git
  ignores them here. `sound/bring-sounds.sh` puts them back in their places from
  a clone of it. New ones are committed only there; finished clips with their
  mix stay here.
