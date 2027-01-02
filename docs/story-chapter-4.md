# Chapter 4: the Drowsy Heights, where things are

The script is `docs/story/chapter-4.md` on `claude/story-design`. This page
says what builds it, what its comic added for every comic, and which
pictures have to be painted again when a champion's drawing changes.

| Part                           | Where                                                                                                                         |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Stages, stars and rewards      | `packages/shared/src/story/chapters/c4.ts`                                                                                    |
| What T8 says                   | `packages/shared/src/story/lines/c4.ts`                                                                                       |
| T8's fight and "Its Dream"     | `apps/server/src/story/keepers/snoozaku.ts` and `snoozaku-*.ts`; its numbers `packages/shared/src/story/its-dream.ts`         |
| T8 on screen                   | `apps/client/src/story/keepers/snoozaku*.ts`                                                                                  |
| Words in six languages         | `apps/client/src/i18n/areas/story/c4-*.ts`                                                                                    |
| The comic                      | `chapters/chapter-4-*.ts`, a file per stop on the trail                                                                       |
| Backdrops                      | `backdrops/dozy-heights.ts`, modeled in `scripts/comic-blender/heights_*`                                                     |
| Things in the scene            | `scenery/paint/dozy-heights.ts` (each in `heights-*.ts`)                                                                      |
| The Plaza by its fountain      | `backdrops/plaza-fountain.ts`, modeled in `scripts/comic-blender/plaza_square/`; its water `scenery/paint/plaza*.ts` (shared) |
| The four clues over the mortar | `scenery/paint/clues.ts`: a dream bubble for each of chapters 1 to 4, by those chapters' own brushes                          |
| Who lives there                | `cast/heights-residents.ts` (pets the game has) and `cast/snoozaku*.ts` (the raid's own drawing)                              |
| Its sounds                     | `cues/heights.ts` and `cues/plaza.ts`                                                                                         |

(`chapters/`, `scenery/`, `backdrops/`, `cast/` and `cues/` are in
`apps/client/src/story/comic/`.)

## Champions and Keepers: live or painted

Every champion in every panel is drawn live from its rig, and so are "you",
the residents and Snoozaku (the raid's rig, from an atlas of its own twice
as sharp: `prewarmCloseAtlas`). **No picture of this chapter or of the
Plaza has a champion painted into it**, so a new drawing needs nothing
painted again. One has a Keeper: `clue-cats` (three of Inkpurr's copies,
from `gardens-copies.ts`); paint the place `clues` again if Inkpurr changes.

Three things are drawn to fit a champion or Snoozaku and want a look when
its drawing changes:

- Astrabun's mallet, painted on its near arm: how far the arm turns in a
  blow (`MALLET` in `comic-timing.ts`) and where it holds the mochi out
  (`reach` in `chapter-4-morning.ts`).
- Snoozaku's trunk landing on the mochi in Astrabun's paw, and the mochi's
  way to its mouth (`basic` in `cast/snoozaku-rig.ts`, `justNice` in
  `chapter-4-morning.ts`).
- Snoozaku's paw print in the mortar at dawn (`heights-mortar.ts`).

Chapter 5's Keeper on the last card is painted (`scenery/paint/prismell-shape.ts`,
from the raid's own drawing): paint it again if Prismell's drawing changes.

## Where its comics stop

Eleven stops, 70 pages: the opening; after T1 (roof), T2 (field), T4 (`ch4.captain`),
T5 (dome), T6 (bridge) and T7 (Nest); before and after S1 (edge); after T8
the morning and the evening. The evening's hunt, the pages round the mortar,
is in `chapter-4-table.ts`; the opening's dock is in `chapter-4-dock.ts`, and
the rope bridge two comics share in `chapter-4-crossing.ts`.

## The stages, measured

`npx tsx scripts/balance/story-stages.ts <level> <games> <stage>` with a bot in
the player's seat, its champion turning through the roster. Wins on the trail,
and in brackets the third star, of 216 games as Easy and as Normal (seed 50000,
23 Dec 2026):

| Stage | Easy      | Normal    |
| ----- | --------- | --------- |
| T1    | 51% (4%)  | 94% (9%)  |
| T2    | 93% (27%) | 93% (23%) |
| T4    | 68% (4%)  | 91% (10%) |
| T5    | 53% (19%) | 56% (24%) |
| T6    | 78% (0%)  | 97% (0%)  |
| T7    | 53% (15%) | 70% (21%) |
| S1    | 52% (27%) | 66% (38%) |

The human-like bot won all 36 of each on 22 Dec.

The Encores, where the foes are Hard. Each has its foes' health set
(`encoreHealth`) so that the human-like bot, a skilled player's hands, wins 55
to 70% (23 Dec 2026). At full health it won 79% of T4, 28% of T5, 43% of T6,
36% of T7 and 38% of S1 (216 games each):

| Stage | Health | Human-like | Hard       | Normal     | A win takes | Hardest hit |
| ----- | ------ | ---------- | ---------- | ---------- | ----------- | ----------- |
| T1    | x1     | 56% of 216 | 56% of 216 | not run    | 28 s        | 21%         |
| T4    | x1.15  | 68% of 648 | 63% of 216 | 25% of 216 | 44 s        | 23%         |
| T5    | x0.75  | 58% of 648 | 47% of 216 | 12% of 216 | 34 s        | 16%         |
| T6    | x0.85  | 65% of 648 | 81% of 216 | 1% of 216  | 54 s        | 20%         |
| T7    | x0.8   | 61% of 648 | 56% of 216 | 11% of 216 | 59 s        | 24%         |
| S1    | x0.7   | 64% of 648 | 58% of 216 | 1% of 216  | 63 s        | 39%         |

The hardest hit is the most any one hit took of a full bar, in all of those
games; T2 and T8 have their own tables below.

Measured again on 26 Dec 2026, joined with `main` at 2a12311f2e, after #1796 and
#1801 changed how some champions' skills warn. No health needed changing. The
human-like bot's Encores, 432 games each: T1 56%, T2 61%, T4 65%, T5 56%, T6 62%,
T7 61%, S1 63%, T8 70% (340 s). Hard's, 216 each: 53, 65, 69, 49, 82, 50 and 59%
(T8 not run). Normal on the trail, 216 each, moved by 3 points at most.

T6's third star is to win without an ultimate, which bots never try: their 0%
says nothing about it. T7's bots never guard the mortar.

T2's Encore has Auralynx's Echo at Hard with x0.75 health and Astrabun's at Normal
(`encore`, `encoreHealth`), since bot levels alone leave a gap: both at Hard the
human-like bot won none of 36, Auralynx's alone at Hard with full health 34%,
both at Normal a Hard bot 94%. Each row below is one health for Auralynx:

| Health | Human-like   | Hard       | Normal     | Easy       |
| ------ | ------------ | ---------- | ---------- | ---------- |
| x0.7   | 64% of 1,152 | 69% of 360 | 18% of 216 | 8% of 216  |
| x0.75  | 61% of 1,152 | 61% of 432 | 10% of 216 | 10% of 216 |
| x0.8   | 52% of 432   | 60% of 216 | 13% of 216 | 8% of 216  |

A win takes about 45 s, 98 s at most. The hardest single hit is 28% of a full
bar (43 of a Pangrove's 153), counted whole. A whole bar went within one second
in 7 of 936 fights at x0.75, when both ultimates land together. Some champions
find it harder: Pangrove won 1 of 20 in the human-like bot's hands.

T8, the Keeper: on the trail (x2.6 health) Easy, Normal and the human-like bot
won 36 of 36 each, in 167, 157 and 138 s, 86 to 92% of them with the third star:
bots read every dream right, so this says how long it takes, not how hard it is
for a person.

A person misreads and takes a while to read. With `STORY_DREAM_ERRORS`
(`scripts/balance/dream-errors.ts`) the player's bot reads each new dream for
2.5 s and has a chance of a wrong pad at every rune. On the trail, 72 games each
(23 Dec 2026), wins and in brackets the third star (every dream right the first
time):

| Wrong step at a rune | 0%        | 5%        | 10%       | 20%      | 30%      |
| -------------------- | --------- | --------- | --------- | -------- | -------- |
| Easy                 | 96% (69%) | 92% (36%) | 86% (15%) | 67% (8%) | 46% (1%) |
| Normal               | 99% (83%) | 90% (36%) | 81% (22%) | 60% (6%) | 36% (1%) |

So the third star is a real goal and stays, and a careless player can lose: the
danger is the nightmare a wrong step brings, about three a game at 20%. The bots
have no such chance of missing a jump or a warning beyond their level's own, and
the mistake rate is a guess until people play.

Its Encore has numbers of its own (`SNOOZAKU`, `keepers/snoozaku.ts`): x3.5
health, and hits 1.9 times as hard, as health alone beat nobody (at x1.7 Easy won
54 of 54). It was x2.5 until `main`'s #1607 lowered the health each extra raider
adds to Snoozaku (1,000 to 650) and gave a party 10 s for a dream instead of 9.
The Encore counts two people, so x2.5 and even x3.0 became too easy (79% for the
human-like bot). At x3.5, with #1607 in (23 Dec 2026):

| T8's Encore at x3.5 | Easy  | Normal | Human-like | Hard  |
| ------------------- | ----- | ------ | ---------- | ----- |
| Games               | 432   | 432    | 2,592      | 1,296 |
| Wins                | 58%   | 59%    | 70%        | 70%   |
| Third star          | 40%   | 41%    | 50%        | 51%   |
| Win time            | 422 s | 396 s  | 339 s      | 347 s |

That is the top of what an Encore aims at (55 to 70% for the human-like bot, six
minutes at most). At x3.7 it won 69% in 359 s, so more health makes it longer
before it makes it harder. A run of 432 games moves by up to 5 points either way,
with one `STORY_SEED` too: the same games don't come out twice. The hardest hit
was 96% of a full bar, never all of it. The trail counts one person and stays the
same: 215 of 216 won, 160 s for Normal and 137 s for the human-like bot. (No raid
trait on the trail, a random one in the Encore, as `story-keeper.ts` gives them.)

Its hardest hit is the tail: 73% of an Astrabun, 79% with the first step of
rage. It warns for 1.25 s, and about 80 px of walking leaves it. A failed
dream's nightmare hits as hard and can't be walked out of (64% seen); its 13 s
to answer are the warning. Rage starts at 300 s and adds 8% a step; at the
fourth, from 390 s, the tail would take 96% of an Astrabun, never all of it
(tests/unit/story-its-dream.test.ts): hits 2.2 times as hard would.

On the trail the most lost in one moment was 57% (two hits at once on a
Tidefin, 18 games).

## The clouds

The comics' sea of cloud is modeled (`scripts/comic-blender/cloud_floor.py`).
The trail's, and the cloud in a clue or a dream, come from
`scenery/paint/cloud-sea.ts`: `cloudSeaOf` (the sea under a sky), `cloudBank` (one run
of it), `cotton` (one heap: at a post's foot, in a dream, seen from above) and
`wisp` (the run a stone's foot sinks in). `loose: 1` makes crests uneven: large, an
even crest reads as a string of beads.

## Where feet go, and who looks at whom

`backdrops/dozy-heights-ground.ts` holds one line of feet per place, read off
the pictures' perspective, with what it stands clear of. Everyone in a row
takes the same line, "you" too; a new page reads its number from there. A
figure higher up is up on something and says what (`on: "the bed"`): the rope
coil, the crate, the perch post, the log, the ship, the bed, the telescope's
stand. `backdrops/dozy-heights-floors.ts` says where each floor ends and what
stands on it. The shared feet check (`tests/visual/comic-feet.ts`, run on every
page) holds both.

- **The Nest has no railing in front** (the owner, 22 Dec: the group stood on
  top of the balcony). It runs round the back and the sides and ends at a lamp
  post each side; the clear strip between the bed and the front edge is where
  the group sits. `clue-nest` is the Nest again, small, by the old painters.
- **The airship's near side is a picture of its own**, `heights-hull`, drawn
  over the feet of who is aboard (pages 48 to 50).
- **Listeners look at who speaks.** Round the table `round({ who, then })` in
  `chapter-4-table.ts` turns everybody; elsewhere it is `facing` and `turns`.
  Three look elsewhere on purpose: Astrabun over the edge at the dreams (22),
  Mystowl away from the table when Auralynx says what is at stake (58), and
  "you" at your own paw (63).

## The fountain

`plaza-fountain` is the square, its sky and its floor; the water is props, so
a panel says which jets play:

```ts
props: fountain({
  jets: ["amber", "teal", "violet", "lilac", "plain", "plain", "plain"],
  dipAt: 2000, // every jet dips at once; leave it out and the fountain runs
}),
```

`jets` go round the pool in a fixed order, the first four in full view; `top`
is the one out of the top bowl. A new colour is a line in `JETS`
(`scenery/paint/plaza.ts`), its picture beside the others and its name in
`JetColour`. The houses, lamps, trees and bench are the Plaza's own models
(`scripts/plaza-blender`), so it stays the square players walk in.

## What this chapter added for every comic

| In a panel's data                | What it does                                                            |
| -------------------------------- | ----------------------------------------------------------------------- |
| actor `reach`                    | holds out its near paw, or its `free` one, and takes it back at `until` |
| actor `pounds`                   | brings its mallet down on each beat, with a hop                         |
| actor `asleep`                   | a pet's eyes closed in soft curves                                      |
| actor `blinkOff`                 | gone in a blink, as Astrabun's Moon Hop leaves                          |
| prop `motion: "whirl"`           | a whirl lying flat turns                                                |
| prop `motion: "sink"`            | a lost dream sinks                                                      |
| prop `motion: "seep"`, `"fade"`  | a wisp leaks out and back; sparks go out                                |
| prop `motion: "eaten"`           | a bite is taken (`via`) and goes to a mouth (`to`)                      |
| prop `motion: "brighten"`        | a far light comes up slowly, and stays                                  |
| prop `motion: "dip"`, `"falter"` | a jet drops low and rises again; falling water thins out and runs again |
| prop `motion: "write"`           | a pencil writes by itself, and rests at the end of its line             |
| prop `runs`                      | a second picture fades in and out over the first: water running         |
| prop `struck`                    | what is round gives way on each beat, and swells back                   |
| panel `engulf`                   | a dream closes over the eye                                             |
| sound `tinted`                   | lettering in its element's colour                                       |
| sound `lingers`                  | dims at `until` instead of going out: a dark panel is never plain black |

## Handing over: the two new stops on the trail

For whoever merges chapter 4 (account 2). The branch
`claude/story-ch4-trail-scenes` holds chapter 4's trail with a scene for each
of its two newest comics:

- **`ch4.captain`, "Wide Awake":** a sheep asleep by a fence, the crook leant
  on it, and a pond in front of the road.
- **`ch4.back-again`, "Don't Look Down":** dreams in bubbles rising over the
  bridge.
- **The sky layer was painted again** with them (`trail-c4-far.webp`), as well
  as the ground (`trail-c4-ground.webp`).
- **The trails' fingerprint** (`trail/painted/inputs.json`) goes stale each
  time two trail branches meet. Renew it once, when every chapter's trail is on
  one branch: whoever merges last runs
  `npx playwright test --config scripts/trail-paint/playwright.config.ts`.

Two notes on the shared kit, found while building chapter 6 on it:

- `noteBack` takes `{ tuned, line }`, as chapters 1 to 4 call it. The older
  `(chapter, line)` form on `claude/story-shared-notes` is replaced, so
  chapters 5 and 7 should call the new one.
- `tests/unit/story-next-chapter.test.ts` fails once chapter 2 is in the build.

## To repaint for bosses 2.0

- Snoozaku from the side: its pink ear in a cream ring reads as a second open
  eye beside the closed one. It is the raid's own drawing, so the comic keeps it.

## A reading to know about

The comics' check of a shadow under your feet now and then reads it 3 to 5 px off
on the opening's `deck` page. The cause is in the shared comic engine (found 23
Dec 2026): Voltkit's random tail sparks count as its body when they touch it as
its still is painted, so it stands a little higher than its shadow. Don't widen
the check's limit: the fix is to measure a figure without its sparks.
