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
  `check-arms.mts`, `check-seats.mts`, `check-paws.mts`, `check-tunes.mts`, and no jump between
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
- Length about 2:40, never over 2:50. Let faces and silences breathe; a walk
  is shortened before a joke is.
- To look at hardest: the ear on the lid and the knock that throws Voltkit
  out; the sandwich and the one chestnut; the door's loose latch slipping up
  (never a turning handle); eyes in the dark, the tail alight, Voltkit upside
  down on the beam; the ear on the lid by the fire, fur full of static; one
  slow step, then the glide past; "Volt! Root!"; the box flying back; the two
  running back from in front; which part of the box moves on the road, and
  which doesn't; the second step, dusk to night on the same bend with the same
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

2:41.7 in all. `npx tsx` on `episodes/ep1/episode.ts` parts gives the exact times.

| Starts | Ends   | Scene                                      | Files in `episodes/ep1/` |
| ------ | ------ | ------------------------------------------ | ------------------------ |
| 0:00.0 | 0:04.8 | Cold open                                  | `cold-open*`             |
| 0:04.8 | 0:05.9 | Name card                                  | `name-card`              |
| 0:05.9 | 0:24.5 | A slow night (the door cuts in at 0:21.0)  | `slow-day*`              |
| 0:21.0 | 0:50.2 | At the door (its knock, then from its 1.3) | `at-the-door*`           |
| 0:50.2 | 1:13.6 | The first knock                            | `first-knock*`           |
| 1:13.6 | 1:32.0 | By the ember                               | `peeking*`               |
| 1:32.0 | 1:43.7 | On the road                                | `on-the-road*`           |
| 1:43.7 | 1:59.0 | Slow time                                  | `sloth-time*`            |
| 1:59.0 | 2:06.8 | The second step, dusk to night             | `second-step*`           |
| 2:06.8 | 2:21.5 | Morning, the 9                             | `nine*`, `morning.ts`    |
| 2:21.5 | 2:41.7 | The eye                                    | `the-eye*`, `morning.ts` |

`x.ts` is what happens and when; `x-stage.ts` is who stands and moves how.
The road's places (stump, camp, where Mossloth has got to) are all in
`the-road.ts`: the road, slow time, the second step and the morning share them.
Every shot has a still in [shots.md](episodes/ep1/shots.md).

## Who is where, cut by cut

Left to right as seen. L and R: which way they face; F: to us.

| Shot            | Left                | Middle                | Right                 | Box                 | Time  |
| --------------- | ------------------- | --------------------- | --------------------- | ------------------- | ----- |
| Cold open       |                     | Voltkit F, ear on it  |                       | on the table, 10    | night |
| A slow night    | Mossloth R          | Voltkit F, on table   | Pyranda F, with a bag | none yet            | night |
| Door, all three | Mossloth R          | Voltkit F, behind it  | Pyranda L, with bag   | on the sill, 10     | night |
| First knock     | Mossloth R          | Voltkit F, behind it  | Pyranda L, with bag   | on the table, 10    | night |
| … its end       | Mossloth R          | Voltkit, on the beam  | Pyranda, a ball       | on the table, 10    | night |
| By the ember    |                     | Voltkit F, ear on it  | Pyranda, a ball       | on the table, 10    | night |
| Road, a step    |                     | Mossloth R            |                       | with Voltkit        | day   |
| Road, gliding   |                     | Voltkit R             |                       | on its head, 10     | day   |
| Road, backwards | Pyranda R, with bag | Voltkit L             |                       | on its head, 10     | day   |
| Road, the trip  | Pyranda L           | the root              | Voltkit L, sitting    | gone, left          | day   |
| Slow time       | the box lands       | Mossloth R            | the two run in        | behind Mossloth, 10 | day   |
| … round it      | Pyranda R, bag down | Voltkit F, behind it  | Mossloth R            | before Voltkit, 10  | day   |
| Second step     | Mossloth R          | Voltkit R, carries it | Pyranda R, with bag   | in Voltkit's arms   | dusk  |
| … night         | Mossloth R          | Voltkit R             | Pyranda, a ball       | before them, 10     | night |
| Morning, close  |                     | Voltkit F, lying down | Pyranda F, over it    | before them, 9      | day   |
| Morning, wide   | Mossloth R          | Voltkit F             | Pyranda F             | same place, 9       | day   |
| The eye         | Mossloth R          | Voltkit F             | Pyranda F             | same place, 9       | day   |

The bag goes along all the way: down beside the table in the ember scene,
carried on the road, put down whenever Pyranda needs both paws. One chestnut
stays on the table. The chestnut in Pyranda's paw is part of its own look in
the game.

## Film a piece again

```bash
npx tsx scripts/series/render-sound.mts <work>
npx tsx scripts/series/check-tunes.mts <work>
npx tsx scripts/series/check-faces.mts
npx tsx scripts/series/check-arms.mts
npx tsx scripts/series/check-seats.mts
npx tsx scripts/series/check-paws.mts
npx tsx scripts/series/stills.mts <folder> 105.4 first-knock@11.2
npx tsx scripts/series/record.mts <work> <out.mp4> 90-121
```

About five seconds of work for each second of film. Frames stay in
`<work>/frames` by number (second × 30): delete those a change touches. Don't
edit sources while it records, or the page reloads. The stems are
`<work>/stem-{voice,music,sounds,rain}.wav`; none are in the repo, they are
made again by the first command.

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
- [ ] Sitting, redrawn from the body's build: `renders/ep1-sitting-anatomy-trial.jpg`
      waits for the coordinator and the owner. Nothing else goes on before that.
      (`renders/ep1-arms-legs-before-after.jpg` is from before it: don't use it)
- [ ] Gate 2 again: a new moving cut. The first one
      (`renders/ep1-gate2-moving-cut.mp4`) has the long arms: don't use it
- [ ] Gate 3: the one render, after the coordinator's yes
