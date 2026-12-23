# Chapter 2 in full: "Tide's Out"

vi: "Lúc Triều Rút" · Water · Keeper: Tidelotl (id `tidewyrm`) · leads:
Tidefin and Glacelle · eight stages, 24 stars · about 25 minutes on a first
pass (an estimate, not measured).

Checked against origin/main `3637f73` (21 Dec 2026, 9:34 PM PT).

Design only, in the shape of [07-chapter-template.md](07-chapter-template.md),
trimmed on 22 Dec as chapter 1 was ("The trim", section 1). Rewards are
[05-rewards.md](05-rewards.md)'s; numbers for fights (health, pars, drift
speeds) are starting points, to be measured with the balance bots
(`scripts/balance/story-stages.ts`) before the chapter ships.

## Build list

### As built

The chapter is on `claude/story-chapter-2` (e821cb983, 23 Dec), not on main yet. Its
foes and stars were balanced with the bots, so **where the rows and stage
tables below differ from this, the code is right**
(`packages/shared/src/story/chapters/c2.ts`). A slash parts the waves.

| Stage | Foes, as built                                                                                             | New star goals                                                           |
| ----- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| T1    | Tidefin easy; Encore health ×0.8                                                                           | `under { seconds: 70 }` and `hazard-on-enemy { times: 1 }`               |
| T2    | Tidefin normal, Mossloth easy; Encore health ×0.6                                                          | as below                                                                 |
| T3    | Front easy / Front easy, Caster easy / Front normal, Caster normal, Skirmisher normal; Encore health ×1.15 | `each-wave-under { seconds: 32 }`                                        |
| T4    | Glacelle easy, Pangrove easy; Encore health ×1.1                                                           | `round-from-below { health: 0.8 }`                                       |
| T5    | Glacelle hard, Tidefin normal; Encore health ×1.7                                                          | `no-down` and `answer-borrowed { times: 9 }`                             |
| T8    | as below                                                                                                   | `pillars { times: 5 }` and `skill-hits { skill: riptide-wave, most: 3 }` |
| S1    | Terradon normal, Wombolder normal; Encore health ×0.75                                                     | as below                                                                 |
| S2    | Front easy / Caster easy / Front easy, Skirmisher easy / Front easy, Caster easy; Encore health ×1.4       | `each-wave-under { seconds: 40 }` and `orbs-taken { times: 7 }`          |

The prize items
in the chests and the friendship deeds below aren't in the built rows yet.

One page for the session that builds this. R, G and C numbers are the rows
of [08-missing-rules.md](08-missing-rules.md).

**The rows**, in the shape of `packages/shared/src/story/chapters/c1.ts`.
`STAGE` pays 50 coins, 100 XP and 2 shards; `KEEPER` 150, 200 and 8, and the
title **Tidelotl's Bestie**. A note at a row's end names what it waits for:

<!-- prettier-ignore -->
```ts
{ id: "c2", order: 2, element: "Water", keeper: "tidewyrm",
  leads: ["tidefin", "glacelle"], after: "c1", finale: "c2-t8", since: SINCE, stages: [
  { id: "c2-t1", trail: "main", follows: null, kind: "duel",
    place: { court: "tide-pools" },
    foes: [
      { champion: "tidefin", level: "normal" },
    ],
    rounds: 2, rules: [{ kind: "mutator", id: "quick" }],
    goals: [{ kind: "clear" }, { kind: "under", seconds: 100 },
      { kind: "hazard-on-enemy", times: 2 }],
    after: [], encore: "hard", firstClear: STAGE, since: SINCE }, // G1
  { id: "c2-t2", trail: "main", follows: null, kind: "teams",
    place: { court: "tide-pools" },
    foes: [
      { champion: "tidefin", level: "normal", echo: true },
      { champion: "mossloth", level: "normal", echo: true },
    ],
    allies: ["glacelle"], rounds: 2,
      rules: [{ kind: "mutator", id: "rush" }],
    goals: [{ kind: "clear" }, { kind: "every-round" },
      { kind: "bank-gems", times: 3 }],
    after: ["c2-t1"], encore: "hard", firstClear: STAGE, since: SINCE }, // R3, G3
  { id: "c2-t3", trail: "main", follows: null, kind: "waves",
    place: { spireZone: 2 },
    foes: [
      { role: "front", level: "easy", echo: true, wave: 0 },
      { role: "front", level: "easy", echo: true, wave: 1 },
      { role: "caster", level: "easy", echo: true, wave: 1 },
      { role: "front", level: "normal", echo: true, wave: 2 },
      { role: "caster", level: "normal", echo: true, wave: 2 },
      { role: "skirmisher", level: "normal", echo: true, wave: 2 },
    ],
    rules: [{ kind: "mutator", id: "speed" }],
    goals: [{ kind: "clear" }, { kind: "no-down" },
      { kind: "each-wave-under", seconds: 20 }],
    after: ["c2-t2"], encore: "hard", firstClear: STAGE, since: SINCE }, // R2
  { id: "c2-t4", trail: "main", follows: null, kind: "ffa",
    place: { court: "frostbite-lake" },
    foes: [
      { champion: "glacelle", level: "normal" },
      { champion: "tidefin", level: "easy", echo: true },
      { champion: "mossloth", level: "easy", echo: true },
    ],
    rounds: 2,
    goals: [{ kind: "clear" }, { kind: "every-round" },
      { kind: "round-from-below", health: 0.7 }],
    after: ["c2-t3"], encore: "hard", firstClear: STAGE, since: SINCE },
  { id: "c2-t5", trail: "main", follows: null, kind: "elite",
    place: { spireZone: 2 },
    foes: [
      { champion: "glacelle", level: "normal", echo: true, borrows: "bubbles" },
      { champion: "tidefin", level: "normal", echo: true },
    ],
    allies: ["tidefin"],
    goals: [{ kind: "clear" }, { kind: "ally-no-down", allies: ["tidefin"] },
      { kind: "answer-borrowed", times: 6 }],
    after: ["c2-t4"], encore: "hard", firstClear: STAGE, since: SINCE }, // R1, G6
  { id: "c2-t8", trail: "main", follows: null, kind: "keeper",
    place: { raid: "tidewyrm" },
    foes: [],
    allies: ["tidefin", "glacelle"],
    goals: [{ kind: "clear" }, { kind: "pillars", times: 3 },
      { kind: "first-try" }],
    after: ["c2-t5"], encore: "hard", firstClear: KEEPER, since: SINCE }, // G11
  { id: "c2-s1", trail: "side", follows: "c2-t4", kind: "teams",
    place: { court: "tide-pools" },
    foes: [
      { champion: "terradon", level: "normal", echo: true },
      { champion: "wombolder", level: "normal", echo: true },
    ],
    allies: ["mossloth"], rounds: 2,
    goals: [{ kind: "clear" },
      { kind: "ally-no-down", allies: ["mossloth"] },
      { kind: "team-ultimates-in-round" }],
    after: ["c2-t4"], encore: "hard", firstClear: STAGE, since: SINCE },
  { id: "c2-s2", trail: "side", follows: "c2-t2", kind: "waves",
    place: { spireZone: 2 },
    foes: [
      { role: "front", level: "easy", echo: true, wave: 0 },
      { role: "caster", level: "easy", echo: true, wave: 1 },
      { role: "front", level: "easy", echo: true, wave: 2 },
      { role: "skirmisher", level: "easy", echo: true, wave: 2 },
      { role: "front", level: "easy", echo: true, wave: 3 },
      { role: "caster", level: "easy", echo: true, wave: 3 },
      { role: "skirmisher", level: "easy", echo: true, wave: 3 },
    ],
    rules: [{ kind: "mutator", id: "orbs" }],
    goals: [{ kind: "clear" }, { kind: "no-down" },
      { kind: "orbs-taken", times: 10 }],
    after: ["c2-t2"], encore: "hard", firstClear: STAGE, since: SINCE }, // R2, G4
], chests: [
  { stars: 6, reward: { coins: 60, items: [{ id: "stickers-c2", since: SINCE }] } },
  { stars: 12, reward: { coins: 100, items: [{ id: "pearlwater-frame", since: SINCE }] } },
  { stars: 18, reward: { coins: 140, shards: 10 } },
  { stars: 24, reward: { coins: 200, items: [{ id: "royal-bubble-finish", since: SINCE }] } },
], friends: [
  { champion: "tidefin", deed: 1, stage: "c2-t8" },
  { champion: "tidefin", deed: 2, stage: "c2-t5" },
  { champion: "glacelle", deed: 1, stage: "c2-t8" },
  { champion: "glacelle", deed: 2, stage: "c2-t2" },
  { champion: "mossloth", deed: 1, stage: "c2-s1" },
] }
```

**Ids:** `stickers-c2` is the pack on `claude/story-stickers` (22 Dec).
The knockout finish, `royal-bubble-finish`, is on `claude/knockout-finishes`. The
frame is `STORY_FRAMES.c2` on `claude/story-frames-2-7`. None is on main yet. `KEEPER` also gives
the note RE, whose row is the note session's. The small Tidelotl in your den
needs no row: it is read from the chapter's `keeper` and `finale`.

**Friendship** (`StoryChapter.friends`, in #1552, not on main yet). Hearts 1
and 2; the third is any Keeper beaten **as** that champion and needs no row:

| Champion | Deed | Stage | Why this one                                                        |
| -------- | ---- | ----- | ------------------------------------------------------------------- |
| Tidefin  | 1    | T8    | the Keeper, with it beside you                                      |
| Tidefin  | 2    | T5    | it fights beside you in the lesson, "Pop!"                          |
| Glacelle | 1    | T8    | the Keeper, with it beside you                                      |
| Glacelle | 2    | T2    | your first fight on one side                                        |
| Mossloth | 1    | S1    | it fights beside you in "Running Late"; its second is in the finale |

The trail: t1 → t2 → t3 → t4 → t5 → t8.

**What each stage needs**

| Stage | On main                                               | Missing                                                                              |
| ----- | ----------------------------------------------------- | ------------------------------------------------------------------------------------ |
| T1    | duel, `quick`, `under`                                | the lily ponds' surges counted in `hazard-on-enemy` (G1)                             |
| T2    | teams, `rush`, `every-round`                          | bots that go for gems (R3); `bank-gems` (G3); the gems drawn as pearls here (a look) |
| T3    | waves on zone 2, both goals                           | `speed` in a Spire room (R2)                                                         |
| T4    | everything                                            | nothing                                                                              |
| T5    | elite with `bubbles`, `ally-no-down`                  | Tidefin beside you in a Spire room (R1); `answer-borrowed`: bubbles you pop (G6)     |
| T8    | the raid, the party rule, `pillars` (your strandings) | the phase, hints and lines below; `first-try` (G11); `pillars`' words for Tidelotl   |
| S1    | everything                                            | nothing                                                                              |
| S2    | waves on zone 2, `no-down`                            | `orbs` in a Spire room (R2); `orbs-taken` (G4)                                       |

**The phase, "Nobody Leaves"** (section 8 has the why): starts at 5%
health. Sealed: both allies (a Bubble Prison, 3 hits each) and the king
(9 pips, 3 from each of you). Drift: north, the king 25 s from the reef
line, the allies' the same speed. Volleys: every 3 s, the raid's own
bubble (170 px/s, 10 damage, roots 0.8 s). Lost: the king's bubble crosses
the line; back to the start of the phase. After the third miss: 70% drift,
volleys every 4.5 s. Encore: 20% faster drift, volleys every 2.5 s. The
player's health stops at 1. Won: the ninth pip, then 4 s of walking onto
the fifth island by script.

**The allies' hints** (`KEEPER_HINTS.tidewyrm`): lead a ripple that follows
you onto the nearest dry island, then step off before the 0.7 s lock; at
High Tide one ally shares the player's island, the other takes the nearest
free one; the nearer free ally pops the player's prison; Tidefin's Tide
Double when the ripple locks on it; Glacelle's Frost Bloom on a stranded
Tidelotl; in the phase, a freed ally stands at the king's bubble and
lights **its own** three pips, never yours, and hits volleys headed for
you.

**The comic**: 16 main panels, two set-ups (4a, 7a), your replies, and the
two frames every chapter from here shares ("Previously", "In the dark").

| Panels           | Cast                                               | Backdrop (new: five)                                        | Poses past main's | Sounds to add                |
| ---------------- | -------------------------------------------------- | ----------------------------------------------------------- | ----------------- | ---------------------------- |
| 0                | the last chapter's still (C7)                      | chapter 1's well                                            |                   | water lapping                |
| 1, 2             | you, Captain Barnacle (C2), Tidelotl's shadow (C1) | `shallows-wide`: the Flats, the Wreck, Driftdock, the idol  |                   | gull, drip, wave, cork pop   |
| 3, 3a, 3b, 4, 4a | Tidefin, Glacelle, Barnacle                        | `shallows-dock`: the boardwalk and the bakery               |                   | splash, chime                |
| 5, 6             | Tidefin, Glacelle, Flurry, Snowball, Puddle        | `shallows-wreck`: the anchor, the hull, open sand           |                   | ice crack, a cheer           |
| 7, 7a, 8, 9      | Glacelle, Mossloth, Tidefin, Echoes                | `shallows-marsh`: reeds, seedling pots, low sun             | sit (7)           | reeds, two bubble pops       |
| 10, 11, 12, 13   | Tidelotl, Tidefin, Glacelle                        | `shallows-court`: the Lagoon Court, dry and wet             | sit (12)          | great splash, bubble fanfare |
| 14               | Tidelotl small, Barnacle                           | `shallows-wide`, evening                                    |                   | tea bell, the note RE        |
| 14a              | nobody                                             | black                                                       |                   | the small hum, trying RE     |
| 15, 16           | Tidefin, Glacelle, you                             | `shallows-night`: the Idol Steps, the far garden's lanterns |                   | cork, dripping glass         |

Lettered words that are translated (C6): panels 2 and 15.

## 1. The chapter as a stage list

| After    | Comic                                                                 | Then | Opens     |
| -------- | --------------------------------------------------------------------- | ---- | --------- |
| the card | "Previously" (panel 0), panels 1–3b                                   | T1   |           |
| T1       | panel 4                                                               | T2   |           |
| T2       | panel 5; S2's set-up (4a) on its own stop                             | T3   | S2        |
| T3       | panel 6                                                               | T4   |           |
| T4       | panel 7; S1's set-up (7a) on its own stop                             | T5   | S1        |
| T5       | panels 8–10                                                           | T8   |           |
| T8       | panels 11–14a, then the cliffhanger, 15–16, and the next-chapter card |      | chapter 3 |

The four side quests' errands, the collectibles and their pages wait for
the region.

**The trim** (22 Dec, as chapter 1's): eight stages, not ten, and 16 main
panels, not 21.

- **T6, "Cold and Serious", is cut:** a second duel, with no rule, against
  the champion T4 and T5 already put in front of you. Its quiet talk with
  Glacelle, the chapter's best line about Tidelotl, stays (panel 7).
- **T7, "The Idol Steps", is cut:** plain waves between two waves stages,
  so the trail went waves, elite, duel, waves, Keeper. It taught nothing
  the phase asks for.
- The rest keep their ids (`c2-t8`, not `c2-t6`): no player sees one, and
  the game numbers stages by their place on the trail.
- S1's second foe is an Echo of Wombolder, not Tidefin: Tidefin is a named
  foe in 4 of the 8 stages now (T1, T2, T4, T5), as an Echo in three.

## 2. The region: Pearlwater Shallows

vi: Đầm Ngọc Trai. A stilt village on tidal flats beside Tidelotl's Lagoon.
It is what the Lagoon's own art puts past its rim: "a reef of faceted
rocks, corals, kelp and sea grass on rippled sand, two sunken ruins (a
fallen colonnade; Tidelotl's stone idol and its steps), a wreck and an
anchor, fish, turtles and a ray, all fading into blue with depth"
(`apps/client/src/world-art/lagoon.ts`).

Size: 2500 × 1500 world px (the Plaza is 2700 × 1700). You come in at the
north-west, down a ladder onto Driftdock's boardwalk; the Lagoon is at the
south-east. Between them are the Flats, which are ground at low tide and
sea at high tide.

**The region's clock is the tide.** Every few minutes the tide comes in
over the Flats and goes out again, and the walkable ground changes with
it. Nothing waits on it: Captain Barnacle's tea bell, on the harbor
office, calls low tide at once whenever it is rung (it is how the tide
has always known when to go out, side quest 4). So the tide is scenery and
a puzzle, never a timer.

```
 0                 600                1200               1800              2500
 +------------------+------------------+------------------+-----------------+
 | ladder (in)       . . . the Flats (sand at low tide, sea at high) . . .  |
 |  |  DRIFTDOCK    (c3) tide pools        THE WRECK            reef        |
 |  +==boardwalk==+   ~ ~ current ~ ~ [T3]  hull, anchor  (c4)    ~ ~       |
 |  | harbor     |                        the slide [T4] (c5)              |
 |  | office (c2) |==causeway==X1=================+                       |
 |  | bakery [S2] |                                |        LAGOON'S RIM   |
 |  | well-mouth  |  [T1] [T2] the lily pans       |        +-----------+  |
 |  +-----+-------+                                X2       |  IDOL     |  |
 |  (c1)  |                                        |  (c7)  |  STEPS    |  |
 |  THE REED MARSH  Mossloth asleep [S1] (c6)      +==X3====+      [T8] |  |
 |  seedling pots, a snail          [T5]      Frostbite pool+-----------+  |
 |                                                                 (c8)   |
 +------------------+------------------+------------------+-----------------+
   ==  boardwalks and the causeway   X1 X2 X3  gaps the tide washed out
   [T1]–[T5], [T8], [S1], [S2]  stage doors   (c1)–(c8)  tide pearls
```

| Area                      | What is there                                                                                                                                                  | Opens                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| **Driftdock**             | The village on stilts: a boardwalk ring, rowboats parked on the roofs, Coral's Pearl Bakery, the harbor office and its tea bell, the old well-mouth, the board | at once                               |
| **The lily pans**         | Shallow pans of lilies under the boardwalk, where Tidefin waits. The doors to the Lily Marsh stages                                                            | at once                               |
| **The Flats**             | Wet sand with ripple marks, tide pools, a fast current at the turn of the tide                                                                                 | main quest 1                          |
| **The Wreck**             | A ship half buried in sand, its anchor, its hull (walkable at low tide). Glacelle's slide is frozen here after main quest 4                                    | main quest 3                          |
| **The Reed Marsh**        | Reeds, seedling pots, a snail, and Mossloth asleep on its back. The frozen pool beside it is the Frostbite Lake door                                           | main quest 4                          |
| **The Idol Causeway**     | Stone posts across the shallows to the Lagoon. Washed out in three places                                                                                      | main quest 6 (gaps X1–X3)             |
| **The Idol Steps**        | Tidelotl's stone idol and its steps, at the Lagoon's rim. The Lagoon Court lies below them                                                                     | main quest 7                          |
| Hidden: the crow's nest   | The top of Captain Barnacle's mast, on the harbor office roof. A bounce pad by the bakery reaches it                                                           | always (off the path)                 |
| Hidden: the hull's cellar | Under the Wreck, walkable only at the lowest tide. Bottles roll in here from somewhere far inland                                                              | after side quest 1 (Dot shows you it) |

How the Shallows show the trouble: the tide comes in whenever it likes,
mostly at tea time; townsfolk drift past in bubbles, holding cups; a
decree bubble floats over now and then and pops into words ("BY ROYAL
ORDER: …"). After the chapter the tide keeps its hours, the boats come
down off the roofs, the decrees are birthday wishes, and Tidelotl can be
seen at dusk sliding down Glacelle's slide into the Lagoon.

## 3. Who lives here

The champions are the game's own (Lobby lines in
`apps/client/src/i18n/areas/quips/en.ts` and `vi.ts`). The small residents
are the pets' kin, in Shop looks (`packages/shared/src/pets.ts`), none of
them used in chapter 1.

| Who                  | Drawn as                     | Where                  | Personality (the Shop's line for that look, where there is one)                                                                                                  |
| -------------------- | ---------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tidefin**          | the champion                 | everywhere, first      | "Duel me. Fair and square. And fast." Does everything alone and first, and has to swim back for the party. Would rather nobody mentioned the family resemblance  |
| **Glacelle**         | the champion                 | everywhere, floating   | "Summer is just a rumor. Stay icy." Deadpan, cool about everything, until someone needs warming up. Freezes a flood into a slide and becomes the town's favorite |
| **Mossloth**         | the champion                 | the Reed Marsh, asleep | "Time's a suggestion. I suggest slower." Says "Things grow." once in the chapter (panel 7a). Nobody notices                                                      |
| **Captain Barnacle** | Shellkin, Captain look       | in a bubble, mostly    | "Commands a fleet of one." The harbormaster. Rings the tea bell every afternoon, as it has for a hundred years. Its fleet is on the bakery roof                  |
| **Bosun**            | Shellkin, Sailor look        | the harbor office      | "Ahoy. Has never seen the sea." Barnacle's crew. Whenever it looks, the tide is out                                                                              |
| **Dot**              | Shellkin, Deep Diver look    | the boardwalk's end    | "Mask on, bubbles up." The diver. Finds everything that sinks, and most of it is bottles                                                                         |
| **Coral**            | Shellkin, Coral look         | the Pearl Bakery       | "Pink, warm and a big reef fan." Bakes pearl buns. A Tidelotl poster in the window, still, through all of it                                                     |
| **Old Bubbles**      | Shellkin, Bubble Wizard look | on a roof              | "Knows one spell. It's bubbles." Is sure every bubble in town is its fault. None is                                                                              |
| **Belle**            | Shellkin, Pearl Belle look   | the bakery's door      | "Wears the pearl it found itself." Coral's helper. Very proud, very kind                                                                                         |
| **Puddle**           | Shellkin, Reef Royal look    | a puddle               | "Rules a coral kingdom the size of a puddle." A kid. Issues decrees to its puddle in Tidelotl's voice                                                            |
| **Flurry**           | Sproutling, Frost Sprout     | the slide              | "Grew up under the snow." A kid. Glacelle's first fan. Hums while it waits its turn                                                                              |
| **Snowball**         | Quillpup, Snowball look      | wherever buns are      | "Disappears in winter. Reappears for snacks." A kid. Appears for buns                                                                                            |
| **Tidelotl**         | the raid boss                | the Lagoon             | "A mischievous axolotl with a pearl on its brow, who's decided it rules the tides" (`raid-roster.ts`). A kid who made itself king. Announces everything          |

**In Vietnamese:** "bạn" to the player; the champions say "mình" (as in
their Lobby lines); Tidelotl says **"trẫm"** for laughs and slips to
**"em"** when it is scared (panel 11; 01-world-bible.md, "Voices");
Captain Barnacle, the elder, calls the player "nhóc"; the kids say "tụi
con" to Coral and "bạn" to you.

## 4. Main quests

Six stages on the trail, eight quests in the region: quests 6 and 7 are
walking and talk.

| #   | Quest                      | Steps                                                                                                                                                                                                                                   | Stage | Opens                         |
| --- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ----------------------------- |
| 1   | **By Royal Order**         | Climb down the ladder with the scroll from Pillarfoot's well (`reach`). Captain Barnacle drifts past (`talk`). The tide comes in with a decree. Tidefin bursts out of the lily pans and takes the scroll: same seal. Duel it, fast (T1) | T1    | the Flats                     |
| 2   | **Pearls Before the Tide** | Coral's pearls are still out on the Flats and the tide is due back at tea time (`talk`). Glacelle comes along. Bring the pearls in before the Echoes do (T2)                                                                            | T2    | the Wreck's side of the Flats |
| 3   | **The Current**            | Tidefin has raced ahead to the Wreck (`reach` its footprints). The turning tide runs fast across the Flats and Echoes ride it (T3)                                                                                                      | T3    | the Wreck                     |
| 4   | **The Slide**              | The tea-time flood rolls at the kids by the Wreck. Glacelle freezes it into a slide (a panel). Two Echoes want the slide, and Glacelle won't give up its first go: everyone for themselves (T4)                                         | T4    | the Reed Marsh                |
| 5   | **Pop!**                   | An Echo Captain wearing Glacelle's face holds the marsh path, and its bubble volleys pin Tidefin. Pop them off it (T5)                                                                                                                  | T5    | the causeway's head           |
| 6   | **Cold and Serious**       | At the washed-out causeway Glacelle sits down first and says the one quiet thing it says about Tidelotl (panel 7, `talk`). Then it freezes the three gaps over, one at a time, and you slide across (`reach`)                           | none  | the causeway (X1–X3)          |
| 7   | **The Idol Steps**         | Climb to the Lagoon's rim. The kids have followed; send them home with Coral (`talk`), and look down at the court: Tidelotl, very small, practicing being tall (`find`)                                                                 | none  | the Lagoon's rim              |
| 8   | **Tide's Out**             | Go down into the Lagoon. Tidelotl (T8), then the closing comic                                                                                                                                                                          | T8    | chapter 3 on the world map    |

## 5. Side quests

Four, each 30 coins, 20 XP and a Notebook page once; two end in a side
stage. Each uses one Plaza toy (`packages/shared/src/plaza.ts`: fishing,
the bounce pads, the dash track's jump).

### 1. Notes to Self (errand, fishing) · from Dot

- **Starts:** after main quest 2. Dot keeps seeing bottles on the bottom
  by the boardwalk's end and can't reach them with its flippers full.
- **Steps:** (1) Borrow the rod from the harbor office's rack. (2) Fish
  at the boardwalk's end, as at the Plaza's dock: cast, wait for the bob,
  reel. Five catches: a boot, a bun (Snowball takes it), and three corked
  bottles. (3) Open the bottles with Tidefin, who reads them aloud, bored:
  "Note to self: nap." "Note to self: you are two hundred. Nap." "Note to
  self: Mossloth still owes you a tussle."
- **Tells:** Pillarfoot's wells run down to the sea. Terradon has been
  writing itself notes for years and dropping them in the well so it will
  remember, and the sea brings them here. That is how the royal decree
  went the other way, up into Pillarfoot. Dot then shows you the hull's
  cellar, where the bottles roll in at the lowest tide.
- **Pays:** 30 coins, 20 XP, the page **"Notes to Self"**. (The third
  note is the start of S1.)

### 2. Running Late (side stage S1) · from Mossloth

- **Starts:** after main quest 4. Mossloth is asleep in the reeds with a
  note pinned to its moss in Terradon's hand: "Owes Terradon a tussle."
- **Steps:** (1) Wake it: interact three times, and each time it says one
  more word ("Is…" "…it…" "…today?"). (2) It is very late for this
  tussle. Terradon isn't here, but the tussle they promised has been
  ringing in the Spire all this time, and an Echo of Terradon has turned
  up for it, with an Echo of Wombolder to hold the towel. (3) Stand in for Terradon, beside Mossloth (S1).
- **Tells:** Mossloth and Terradon are the two oldest friends in the game
  and the two slowest; they have been "about to" have this tussle for
  longer than anyone remembers. After S1, Mossloth, already lying down
  again: "Tell Terradon I came. Eventually."
- **Pays:** 30 coins, 20 XP, the page **"Overdue"**, and S1's first
  clear.

### 3. Seedlings on the Roofs (errand, bounce pads) · from Coral

- **Starts:** after main quest 3. The marsh is lined with Mossloth's
  seedling pots, and every flood drowns them. Coral wants them up high.
- **Steps:** (1) Carry five pots up onto Driftdock's roofs: two by the
  bounce pad beside the bakery, two by the pad on the harbor office, and
  one onto the Wreck's deck with a dash-jump. (2) Tell Mossloth. Without
  opening its eyes: "They'd have been fine. They usually are."
- **Tells:** half of what is green in the Shallows grew from a pot
  Mossloth set down and forgot. Coral: "It plants things, then naps. The
  marsh is mostly naps."
- **Pays:** 30 coins, 20 XP, the page **"Things Grow"**.

### 4. The Boat on the Bakery Roof (side stage S2) · from Captain Barnacle

- **Starts:** after main quest 2. The flood left Barnacle's fleet (one
  rowboat) on the Pearl Bakery's roof, and the flotsam it carried in is
  drawing Echoes.
- **Steps:** (1) Bounce up to the roof (the pad by the bakery). (2) Push
  the boat: it won't move. (3) Ring the tea bell: the tide comes in,
  lifting the boat, and the Echoes come in with it, after the washed-up
  flotsam. Clear them (S2). The boat floats down onto the water.
- **Tells:** the tide comes at tea time because Barnacle has rung the
  same bell at the same hour for a hundred years, and Tidelotl took it
  for the sea's own clock. "It's a creature of habit. Like me. Sugar?"
- **Pays:** 30 coins, 20 XP, the page **"Tea Time"**, and S2's first
  clear.

## 6. Collectibles: eight tide pearls

Pale pearls with a faint teal sheen. Each glints, the glint fading in and
out as you come near, and chimes, the chime rising as you get closer. All
eight give the page **"Pearls"** and 60 coins.

| #   | Where                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------ |
| c1  | Under Driftdock's ladder, in the sand, only at low tide (Coral dropped one coming home)                |
| c2  | In the crow's nest on the harbor office roof (the bounce pad by the bakery)                            |
| c3  | In the biggest tide pool on the Flats, under a starfish that moves off when you come near              |
| c4  | In the Wreck's hull, walkable only at low tide                                                         |
| c5  | At the top of Glacelle's slide (a dash-jump from the Wreck's deck)                                     |
| c6  | Under Mossloth's snail, in the Reed Marsh. The snail moves off when you wake Mossloth                  |
| c7  | On the third post of the Idol Causeway (reached once Glacelle has frozen the gaps over)                |
| c8  | At the Lagoon's rim, behind the idol, where Tidelotl keeps its own: it gives you one after the chapter |

## 7. The stages

Eight, twenty-four stars. Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`): Lily Marsh (two lily ponds that "surge
every 7 seconds (they take turns) and splash everyone out"), Frostbite
Lake ("The frozen lake in the middle is slippery: you slide on it"), the
Lagoon Court, and the Spire's zone 2 court. The rules are this chapter's
share of the budget in [02-chapters.md](02-chapters.md): Quick match, Orb
Rush, Double time, Orb rain. One stage is one on one (T1).

| Stage | Name                        | Kind   | Court                    | The fight                                                                                                                                       | Rule                                                                         | ★ 2 (skill)                              | ★ 3 (story)                                                 |
| ----- | --------------------------- | ------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------- |
| T1    | Hello, Fast                 | duel   | Lily Marsh               | Tidefin (Normal), first to two rounds                                                                                                           | **Quick match.** Tidefin insists                                             | Win in under 1:40                        | Pond surges hit Tidefin twice                               |
| T2    | Pearls Before the Tide      | teams  | Lily Marsh               | You and Glacelle against Echoes of Tidefin and Mossloth (Normal), first to two rounds                                                           | **Orb Rush**: bank five pearls to win the round; big hits knock pearls loose | Win both rounds                          | Bank three pearls yourself in one round                     |
| T3    | The Current                 | waves  | the Spire's zone 2 court | Three waves of Echoes (1, 2, 3) in the Spire's roles, Easy, the last Normal                                                                     | **Double time**: everyone runs 60% faster, the turning tide                  | Never go down                            | Clear every wave in under 20 s                              |
| T4    | The Slide                   | ffa    | Frostbite Lake           | Four-way: you, Glacelle itself (Normal), and Echoes of Tidefin and Mossloth (Easy), first to two rounds                                         | none; the ice is enough                                                      | Win both rounds                          | Win a round after falling under 30% health                  |
| T5    | Pop! (lesson)               | elite  | the Spire's zone 2 court | Echo Captain Glacelle and its escort, an Echo of Tidefin (Normal): the Spire's floor 15, "The Drowned Ring". The real Tidefin fights beside you | the captain's **bubble volleys**                                             | Tidefin never goes down                  | Pop six of the captain's bubbles                            |
| T8    | Tide's Out                  | keeper | Lagoon Court             | Tidelotl, with Tidefin and Glacelle beside you, then "Nobody Leaves" (section 8)                                                                | the raid, `story` variant                                                    | Lead its dive onto an island three times | Pop the king out on the first try                           |
| S1    | Running Late                | teams  | Lily Marsh               | You and Mossloth against Echoes of Terradon and Wombolder (Normal), first to two rounds                                                         | none                                                                         | Mossloth never goes down                 | Win a round in which you and Mossloth both land an ultimate |
| S2    | The Boat on the Bakery Roof | waves  | the Spire's zone 2 court | Four waves of Echoes (1, 1, 2, 3) after the flotsam the flood washed up, Easy                                                                   | **Orb rain**: orbs twice as often, the flotsam                               | Never go down                            | Pick up ten orbs                                            |

Notes:

- **The lesson stage is T5.** The captain's bubbles are slow, and a hit
  roots whoever it hits ("weave between the slow bubbles or pop them: a
  hit roots you", `SPIRE_ELITE_MECHANICS.bubbles`). Tidefin keeps getting
  rooted, and its star is yours to keep: pop the ones coming at it. The
  raid then teaches the Bubble Prison ("Pop trapped friends out"), and
  "Nobody Leaves" asks for both: your friends, then the king.
- **T2's bots play the objective** (the hint in
  [08-missing-rules.md](08-missing-rules.md), R3): without it the Echoes
  brawl, Glacelle watches, and you bank every pearl alone.
- **T3's waves are 1, 2, 3** because chapter 1's T3 was measured: 2, 3, 3
  was won 35% of the time by a Normal bot, 1, 2, 3 67% (the comment in
  `chapters/c1.ts`). At Double time it needs its own run.
- **T5's mirror.** The captain is an Echo of Glacelle and its escort an
  Echo of Tidefin, as on the Spire's floor 15, with the real Tidefin at
  your side. Its line as the fight opens: "That's me. I'm faster." (vi:
  "Mình đó. Mình nhanh hơn.")
- **S1's Mossloth plays at full strength;** half asleep is the comic's
  joke, not a rule. An ally that plays badly on purpose would lose you a
  star you didn't drop.
- **Twin lines,** when you walk in as the champion you face: T1 as
  Tidefin, "We're definitely related." (vi "Vụ này thì chắc chắn có họ
  hàng rồi."); T4 as Glacelle, "Nice frost. Familiar." (vi "Băng đẹp đó.
  Quen quen.").
- **Pars and waves are starting points,** measured before the chapter
  ships.
- **Encore:** every bot at Hard; Tidelotl at the party rule's Encore
  setting (a party of two people's health and rhythm, no self-revive) and
  the phase's harder setting (section 8). The chapter's eight Encores ring
  its stamp.
- **Picking a fighter** is the pick room, as for any match; pets come
  along and their powers work, as in every fight with no person as an
  enemy (docs/pets.md).

## 8. T8: Tidelotl, and "Nobody Leaves"

### The fight before it

Tidelotl's raid as players know it: "A mischievous axolotl with a pearl on
its brow, who's decided it rules the tides. Lure its dive onto dry land,
share the islands when the tide rises, and pop your friends out of
bubbles." Signature: "Strand it on an island" (`raid-roster.ts`). Its
court is the Lagoon Court with four raised islands (`TIDEWYRM.islands`,
`packages/shared/src/raid.ts`).

- **The three chapters keep their names and lessons**
  (`RAID_BOSS_CHAPTERS.tidewyrm`): **Low Tide** ("Lead the dive onto an
  island. Jump the low wave."), **Turning Tide** ("Share the islands. Pop
  trapped friends out."), **Storm Surge** ("Keep stranding it. Survive the
  combinations."), with less health, so the stage runs three to four
  minutes. Storm Surge's island that "sinks for good" stays out: with
  three bodies on the story's court, losing an island would cut the phase
  short of ground.
- **The party rule** ([04-systems.md](04-systems.md), section 3a): health,
  rhythm, pressure and the self-revive read one person; Tidelotl targets
  an ally about a third as often as you; an ally at 0 health sits dizzy
  for 6 s and stands up at half health; the allies' damage is scaled to
  half. At High Tide, though, the island limit counts **bodies**: "No more
  than two raiders on one island" (`raid.how.tidewyrm.3.cue.team`), so you
  share an island with one ally, and the raid's lesson of sharing safe
  ground stays.
- **The allies and their tricks** (`RAID_BOSS_PERKS.tidewyrm`,
  `packages/shared/src/raid.ts`), each a scripted cast with one callout:
  - **Tidefin, Tide Double:** "While your double is out, the dive ripple
    follows it instead of you." Cue: the ripple locks on Tidefin. Its
    double runs onto an island and takes the dive there. Callout: "Guess
    which one is me." (vi: "Đoán coi đứa nào là mình.")
  - **Glacelle, Frost Bloom:** "Blooming on a stranded Tidelotl freezes it
    there 2 seconds longer." Cue: Tidelotl stranded, Glacelle within
    reach. Callout: "Pretty. Then very still." (vi: "Đẹp ghê. Rồi đứng im
    re.")
- **The story AI for Tidelotl** (04-systems.md, section 3a). On
  origin/main the stand-ins (`botHint`, `apps/server/src/raid-tidewyrm.ts`)
  mash out of a Bubble Prison when sealed and go to the nearest dry
  island. New, one behavior each:
  1. **Lure the dive onto dry land.** When the ripple follows an ally, it
     walks onto the nearest dry island and steps off before the lock
     (the raid's lock is 0.7 s, `TIDEWYRM.dive.lock`).
  2. **Share the player's island at High Tide:** one ally goes to the
     island you stand on, the other to the nearest free one.
  3. **Pop the player out.** When you are sealed in a Bubble Prison, the
     nearer free ally hits it three times (`TIDEWYRM.prison.hits`).
     Callout: "Hold still!" (vi: "Đứng yên!")
  4. The two tricks above, on cue.
  5. **In the phase:** a sealed ally mashes and waits for you; a freed
     ally hits the king's bubble when it is in reach, and hits the volleys
     headed for you.
- **Its stars.** ★ 2 counts your own strandings, which the raid already
  keeps for each raider (`contributions[id].pillars` in
  `raid-tidewyrm.ts`: a stranding whose ripple followed you). ★ 3 reads
  the phase's goes (`raid.story.tries`), as every later Keeper's can.
- **What the fight teaches, and sets up.** Every lesson stays: lead the
  ripple onto an island, jump the waves, share an island at High Tide,
  and **pop a friend out of a Bubble Prison with three hits**. Turning
  Tide seals you at least once and your ally pops you out ("Hold
  still!"), and seals an ally at least once for you to pop. That is the
  set-up: in the phase, the one in the bubble is the king.

### The story phase: "Nobody Leaves"

(Not "Low Tide": that is already the name of the raid's first chapter,
shown on the same screen minutes earlier; 02-chapters.md agrees.)

1. **The sea goes out.** At 5% health, damage stops (as at each raid
   chapter's line). There is no warning circle; the water drains off the
   whole court, the raid's High Tide layer running backwards, and the
   four islands stand up as dunes of dry sand. Tidelotl, mid-dive, lands
   on the sea-star mosaic in the middle with nothing under it, stranded,
   small and floppy (its strand pose, "It flops onto the island instead
   of the water", `raid.how.tidewyrm.1.cue`). Its bar reads
   **Panicking**. Callout: "The tide went out. All of it." (vi: "Nước rút
   rồi. Rút sạch luôn.")
2. **It bubbles everyone.** Its panic volley seals Tidefin and Glacelle in
   Bubble Prisons and, last, itself, in one twice the size: **the king's
   bubble**, with nine pips over it, three for each of the three of you.
   The volley's last bubble misses you. All three bubbles start to drift
   north towards **the reef line**, a dashed line of foam at the court's
   north edge, drawn as the raid's warning. The king's drifts so that it
   would reach the line in about 25 s.
3. **It keeps firing.** From inside its bubble, Tidelotl fires bubble
   volleys in a panic every 3 s: the raid's own bubbles, slow, 10 damage,
   a hit roots for 0.8 s (`TIDEWYRM.bubbles`). Pop them or weave.
4. **The move: rescue.** Pop your allies out first, three hits each, as
   the raid taught. Each one freed calls out and turns to the king's
   bubble ("Out! Thanks." · "Cold in there. Thanks."). Then the three of
   you pop the king out the same way: each of you lights three of its
   nine pips, so it can't be done alone, and the allies don't finish it
   without you. The allies hit the volleys that are headed for you.
5. **What pushes back, and how it is lost.** The volleys root you; the
   king's bubble keeps drifting. If it crosses the reef line it bursts
   there, the tide walks back in over the court (no damage), and the
   phase starts again from step 2, never from the fight, with Tidefin's
   line: "Again. Faster." (vi: "Lại. Nhanh hơn.") After a third miss the
   king's bubble drifts at 70% of its speed and the volleys come every
   4.5 s.
6. **How it ends.** The last pip: the king's bubble pops. Tidelotl drops
   onto the sand. The sea-star mosaic rises as a fifth island under it,
   growing (the raid's Spring Tide makes islands bigger:
   `springIslandRadius`) until all four of you fit on it, and you all
   do, the allies walking on by script. The water comes back slowly round
   its edge. The stage ends on **"Tidelotl lets the tide come back."**
   (vi: "Tidelotl cho thủy triều quay về.")

You can't go down in the phase: your health stops at 1, and the volleys
cost you time, not the stage.

**Why it works.** All fight the bubble has meant "a friend is stuck, go
and get them", and the raid has trained you to drop what you are doing
and pop. The last bubble is the king's, drifting away from everyone, as
the king always expected everyone to. You pop it the way it taught you to
pop a friend, so the king learns it is one.

**What it needs:**

- The raid's own pieces as data: the Bubble Prison (target, size, hits,
  drift direction and speed), bubble volleys (cadence), the High Tide
  layer (played backwards for the drain), the islands (a fifth one, grown
  by script), the warning dash (the reef line).
- New: a prison's pips split by raider (three each, nine in all); a
  prison that drifts instead of carrying its prisoner to the boss's mouth;
  the shared "holding" state (04-systems.md, section 3: can't be hit) for
  Tidelotl while it is in the bubble; the player's health floor at 1 for
  the phase; the allies' scripted walk onto the fifth island; the phase's
  loss and restart, and the easier setting after a third miss.
- A unit test that the phase can be lost, restarts at step 2, can't be
  finished by the allies alone, and ends when the player lights the last
  pip.

**Effects:** nothing new. The drain is High Tide's water fading out, the
bubbles are the raid's, the burst at the reef line is a prison's pop, the
returning water High Tide's layer fading in. Everything fades in and out;
nothing blinks; nothing flashes more than three times a second
(CLAUDE.md, "Effects fade in and out"). **Reduce motion:** the drain is a
cross-fade, the bubbles still drift (they are the gameplay) but don't
wobble, no shake at the pop.

**Encore:** the fight at a party of two people's health and rhythm, no
self-revive; in the phase the king's bubble drifts 20% faster (about
20 s to the line) and the volleys come every 2.5 s.

## 9. The hunt, the mystery and the cliffhanger

1. **The questions** ([02-chapters.md](02-chapters.md), "The mystery
   thread"):
   - **Answered: who sent the royal order** (chapter 1's cliffhanger).
     Panel 2 letters the same decree over the idol, and panel 3 says it
     plainly: "Same seal. Tidelotl's. It posts them down every well there
     is." (vi: "Cùng con dấu. Của Tidelotl. Nó gửi xuống mọi cái giếng
     luôn.") Side quest 1 adds how: Pillarfoot's wells run to the sea.
   - **Opened: M3, who is "the gardener"** (panel 15), by Terradon's note
     to itself: "Last time the Hum slipped, the gardener fixed it. Ask
     the—" (vi: "Lần trước Tiếng Ngân lệch, người làm vườn đã sửa.
     Hỏi—"). Nobody asks who. The ink has run, and the panel moves on.
   - **Kept alive: M3,** by Mossloth's "Things grow." once (panel 7a, a
     side stop's set-up), three panels and a whole Keeper away from the
     word "gardener". **M7** by Flurry humming at the slide (panel 6).
   - **The short loop opened:** why the lanterns went out (panel 16),
     answered by chapter 3 (Inkpurr).
2. **One Keeper is half right** (02, "The hunt"). Panel 9: the party's
   tussle pops one Echo and shakes two more loose, and Tidelotl's bubble
   says "See?" Nobody answers it, there or anywhere, until the finale.
3. **The moment:** you pop the king out of its own bubble, the way it
   taught you to pop a friend (the phase, step 6). Then Tidefin, who
   always leaves first, turns to go, stops, and sits down (panel 12).
4. **The rise.** At the start: a seal on a scroll, and a tide that won't
   keep its hours. At the end: a second Keeper's note had slipped, it
   wasn't that Keeper's doing either, and across the water a whole garden
   goes dark.
5. **The cliffhanger:** panels 15 and 16. The ebb leaves a bottle with
   Terradon's note, cut off by the sea. Then the lanterns of Inkwell
   Gardens go out, one by one, and Tidefin, who always goes first, waits
   for the others. Then the next-chapter card.
6. **The clue.** Tidelotl's fear is turned outward: it doesn't think it is
   the wrong note, it thinks you are. Under that, the older fear: when the
   tide's out, everybody leaves (panel 11). **The clue,** said once, by
   Tidelotl (panel 13): "It's not from the sea. The sea would've told me."
   (vi: "Nó không tới từ biển. Biển mà biết là đã mách trẫm rồi.") It says
   what the trouble isn't. Nobody looks down, nobody asks "then where?",
   and nothing in the chapter names or points at a place. Nothing is
   called green, new or young; the bottle is brown glass.
7. **In the dark** (panel 14a). One black frame the player sees and the
   party doesn't, two seconds after the Keeper's note: something small has
   heard it, and tries it. It gets it a little wrong. It listens. It tries
   again, a little less wrong. No caption, no eyes in the dark, no place.
   In chapter 2 it is only curious; each chapter's is shorter and more
   careful than the last, because from chapter 4 it can hear them coming.
8. **The Plaza after:** the fountain's teal jet comes back; Captain
   Barnacle takes up a bench by the pond with its teacup, and at 4 PM
   Pacific (tea time) the pond's water lifts a finger's width and settles.
   Nothing worries yet.

## 10. The comic, panel by panel

A motion comic made from the game's rigs (04-systems.md, section 4).
Poses are `AnimationState`'s (`apps/client/src/animation/controller.ts`),
moods `Mood`'s (`apps/client/src/creature-design.ts`), plus the `sit`
pose (C4, not in any rig yet). "You" is your champion in
your skin. Lines marked † are the champion's own Lobby line, word for word
(key given). Depth layers come from the Lagoon's art and the courts'
(`world-art/lagoon.ts`: the reef, the sunken ruins, the idol and its
steps, the wreck and the anchor). Lettered sound is cream with an ink edge
and Water's color as its hard shadow (`--el-water`), Tidelotl's in its
roster teal (`#4fd6c8`). Under Reduce motion every camera move is a cut,
nothing slides or shakes, and lettered sound appears without its ramp;
anything more a panel needs is said in it.

### Previously

#### Panel 0 · chapter 1's panel 16, still · 3 s

Draw: the last chapter's cliffhanger frame as it ended: Pillarfoot's well,
full, the royal bubble on it. Cooler and a little darker than it was, its
bubbles and lettering gone.
Motion: none but a slow fade in (0.6 s). 0.8 s: the caption. Sound: water
lapping, once.
EN: _Caption:_ Last time: a mountain sat down. Then the well filled with the
sea.
VI: _Chú thích:_ Lần trước: một ngọn núi ngồi xuống. Rồi giếng đầy nước
biển.

### Opening (before T1)

#### Panel 1 · establishing · eye level, from the ladder's top · 6 s

Draw: Pearlwater Shallows at low tide, mid-afternoon. Far: the Lagoon's
reef, turquoise going to blue, and on a rock out in it Tidelotl's stone
idol and its steps, small, a glint of pearl at the idol's brow. Middle:
the Flats, wet sand with ripple marks and tide pools; the Wreck half
buried on the left with its anchor; Driftdock's stilt houses on the
right, three rowboats parked on their roofs. Near: the ladder's posts and
a coil of rope, bottom left. You, small, center left on the boardwalk,
idle, the damp scroll from Pillarfoot's well under one arm. The eye goes
to the boats on the roofs, then to what floats in past them: Captain
Barnacle (Shellkin, Captain look, its red scarf) in a clear bubble at head
height, sitting, a teacup in one flipper, perfectly calm.
Motion: camera pans right from the Wreck across the Flats to Driftdock
(3 s, easing out); the far layer barely moves, the near slides most. 1.4 s:
the caption. 2.8 s: Barnacle's bubble drifts in from the right and
crosses in front of you, bobbing; you turn to watch it go (blink). Its
bubbles at 3.4 s and 4.6 s. Shake: none. Sound: one gull, a drip off a
roof boat, a soft wobble, a sip.
EN: _Caption:_ Pearlwater Shallows. The tide keeps its own hours. Lately,
nobody else's. <br> **Captain Barnacle:** Afternoon. You'll want to hold on
to something. <br> **Captain Barnacle:** It's nearly tea time. The tide
loves tea time.
VI: _Chú thích:_ Đầm Ngọc Trai. Thủy triều có giờ của nó. Dạo này, chẳng
theo giờ ai. <br> **Thuyền trưởng Barnacle:** Chào buổi chiều. Nhóc nên bám
vào gì đi. <br> **Thuyền trưởng Barnacle:** Sắp tới giờ trà rồi. Thủy triều
mê giờ trà lắm.

#### Panel 2 · wide · low angle · 4 s

Draw: from the boardwalk's edge, looking up and out. Far: the idol; over
it a column of water rises and swells into a great bubble; at the idol's
top, Tidelotl only as a silhouette with the pearl glinting (its full look
waits for panel 10). Middle: a long wave rolling across the Flats towards
the camera, foam on its lip. Near: the boardwalk's planks and you, half in
frame at the bottom edge, braced, hurt pose for surprise (big eyes, not
hurt; a rig has no separate paw to draw alone).
Motion: 0.3 s: the wave layer surges towards the camera, light shake;
0.5 s: lettered **FWOOOSH** lands with its ramp; camera tilts up from the
wave to the idol (2 s). 2.4 s: the big bubble pops (lettered **POP**,
small, in Tidelotl's teal) and its words fade in over the idol, lettered
(they are words, so they are translated). Sound: a rushing wave; a far,
grand pop like a cork.
EN: _Lettered over the idol:_ **BY ROYAL ORDER: HIGH TIDE. NOW.**
VI: _Chữ trên tượng:_ **THEO LỆNH HOÀNG GIA: NƯỚC LÊN. NGAY.**

#### Panel 3 · medium close · eye level · 4 s

Draw: Tidefin bursts out of the water onto the boardwalk beside you (jump,
then land), its sash streaming, the axolotl smile on, happy mood with a
bit of focus. It has your scroll in one hand and holds the seal up to the
light. Far: the flooded Flats; middle: the idol, tiny; near: spray.
Motion: 0 s: Tidefin jump; 0.4 s: land, light shake, lettered
**SPLOOSH**; camera pushes in a little on the seal (1.5 s). Bubbles at
1.0 s, 2.2 s and 3.2 s. Sound: a splash, wet footsteps.
EN: **Tidefin:** Same seal. Tidelotl's. It posts them down every well
there is. <br> **Tidefin:** I'm handling it. Alone. <br> **Tidefin:** Duel
me. Fair and square. And fast. † (`quips.tidefin.duel`)
VI: **Tidefin:** Cùng con dấu. Của Tidelotl. Nó gửi xuống mọi cái giếng
luôn. <br> **Tidefin:** Vụ này mình lo. Một mình. <br> **Tidefin:** Solo
đi. Sòng phẳng. Mà nhanh nha. †

#### Panel 3a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, Tidefin waiting, idle, bouncing on its
toes.
Motion: camera holds. The two choices fade in, one after the other, as
ink blocks; the chosen one turns cream. Sound: none.
EN: ▸ Are you two related? <br> ▸ Fast is my favorite speed.
VI: ▸ Hai bên có họ hàng hông? <br> ▸ Nhanh là tốc độ ruột luôn.

#### Panel 3b · close · eye level · 3 s (only after "Are you two related?")

Draw: Tidefin's face, the smile stuck in place; behind it, out of focus,
the idol.
Motion: camera holds. Bubble at 0.4 s. 1.4 s: Tidefin's eyes slide
sideways to the idol and back (the rig's blink, slowed). Bubble at 2.0 s.
Sound: a wave, far off.
EN: **Tidefin:** We're not related. <br> **Tidefin:** …We might be
related.
VI: **Tidefin:** Hổng có họ hàng gì hết. <br> **Tidefin:** …Chắc có họ
hàng.

### Along the way

#### Panel 4 · wide · high angle, coming down to eye level · 6 s (after T1)

Draw: the boardwalk, the tide sliding back out. Tidefin sits on the wet
planks, dizzy (stars, and a grin it is trying to hide), you beside it with
a paw out. Glacelle floats down from a roof boat on the right, utterly
calm, a baker's basket over one arm. Behind it, at the Pearl Bakery's
door, Coral (Shellkin, Coral look) flaps both flippers. Far: the Flats
reappearing, pools shining; middle: the three of you; near: a stack of
buns on a sill, a Quillpup's nose (Snowball) creeping in at the bottom
edge.
Motion: camera comes down from high to eye level (3 s) as Glacelle lands.
0.3 s: you wave. 0.8 s: first bubble. 1.4 s: Tidefin dizzy → happy.
2.4 s: Glacelle's first; 3.6 s: its second. 4.4 s: Snowball's nose takes a
bun. 4.6 s: Tidefin is up and running, out of the frame to the left (run);
its last bubble trails it at 5.0 s. Shake: none. Sound: water draining
through planks; a faint chime; a small crunch; wet footsteps, going.
EN: **Tidefin:** Okay. You're fast. For a land creature. <br>
**Glacelle:** Summer is just a rumor. Stay icy. †
(`quips.glacelle.summerRumor`) <br> **Glacelle:** Coral's pearls are still
out on the flats. Tide's back at tea time. <br> **Tidefin:** Keep up! Or
don't! I'm fine!
VI: **Tidefin:** Rồi. Bạn nhanh đó. Với dân trên cạn. <br> **Glacelle:** Mùa
hè chỉ là tin đồn. Cứ lạnh tiếp. † <br> **Glacelle:** Ngọc của cô Coral còn
nằm ngoài bãi. Giờ trà là nước lên. <br> **Tidefin:** Theo kịp thì theo!
Hông thì thôi! Mình ổn!

#### Panel 4a · medium · low angle · 3.5 s (S2's own stop, after T2)

Draw: Driftdock's roofs from the boardwalk, looking up. Captain Barnacle's
one rowboat, bone dry, sits square on the Pearl Bakery's roof. Barnacle,
out of its bubble at last, beside you, saluting it with the teacup. Bosun
(Shellkin, Sailor look) shades its eyes at the wrong horizon. On the roof
tiles round the boat, two Echoes going through the flotsam.
Motion: camera tilts up from Barnacle to the boat (2 s). Bubbles at 1.0 s
and 2.4 s. Sound: a plank creaking.
EN: **Captain Barnacle:** My fleet. All one of it. <br> **Bosun:** Ship
ahoy! …Which way's the sea?
VI: **Thuyền trưởng Barnacle:** Hạm đội của ta đó. Đủ một chiếc. <br>
**Bosun:** Có tàu kìa! …Ủa, biển ở hướng nào?

#### Panel 5 · medium · eye level · 3.5 s (after T2)

Draw: at the Wreck's anchor. Tidefin, back, dripping, out of breath
(hurt mood, tired), not quite looking at you; you and Glacelle arriving, a basket of
pearls between you.
Far: the Wreck's hull; middle: the anchor; near: the current's ripples.
Motion: camera holds. Bubbles at 0.4 s, 1.5 s and 2.6 s. 2.0 s: Glacelle
blinks, slowly. Sound: panting; water trickling.
EN: **Tidefin:** Current's strong. I came back for, um. The scroll. <br>
**Glacelle:** You have the scroll. <br> **Tidefin:** …Then I came back for
nothing. Obviously.
VI: **Tidefin:** Nước xiết quá. Mình quay lại lấy, ờ. Cuộn giấy. <br>
**Glacelle:** Cuộn giấy bạn đang cầm mà. <br> **Tidefin:** …Vậy là quay
lại hổng vì gì hết. Rõ ràng.

#### Panel 6 · wide · low angle · 4.5 s (after T3)

Draw: the tea-time flood rolling at the Wreck, where three kids play on
the sand: Flurry (Sproutling, Frost Sprout), Snowball (Quillpup) and
Puddle (Shellkin, Reef Royal, a tiny crown). Glacelle floats between
them and the wave, skill1 (Frost Bloom), focus mood. The wave freezes
mid-curl into a long glassy slide. Far: the reef; middle: the frozen
wave; near: Flurry's back, looking up.
Motion: 0.3 s: the wave layer surges; 0.6 s: Glacelle casts; 0.9 s:
lettered **KRRRIK** lands and the wave goes still, frost spreading
across it (a fade, 0.8 s); camera tilts up along the slide (2 s). 2.8 s:
Flurry plays jump (victory). Bubbles at 2.2 s and 3.4 s. 3.8 s: a tiny
cream **mm~** from Flurry, fading. Shake: light at 0.9 s. Sound: a crack
of ice, then a kid's cheer.
EN: **Glacelle:** Oops. Made a slide. <br> **Flurry:** AGAIN!
VI: **Glacelle:** Ui. Lỡ làm cầu trượt. <br> **Flurry:** NỮA!

#### Panel 7 · medium · eye level · 5 s (after T4)

Draw: the Reed Marsh's frozen pool at dusk. Glacelle sits on an ice
boulder (sit), looking across the water at the idol far away; you sit
beside it. Calm, no joke in the frame. Far: the idol against an orange sky;
middle: the ice; near: a reed, out of focus.
Motion: camera pushes in very slowly (5 s). Bubbles at 0.8 s, 2.3 s and
3.8 s. Sound: a breeze; ice settling.
EN: **Glacelle:** It isn't mean, you know. Tidelotl. <br> **Glacelle:** It
floods its beach so nobody can stand on it. <br> **Glacelle:** Then nobody
does. And it's alone. Not so cool.
VI: **Glacelle:** Tidelotl hổng có ác đâu. <br> **Glacelle:** Nó cho nước
ngập bãi để không ai đứng lên được. <br> **Glacelle:** Rồi không ai tới
thật. Nó ở một mình. Hổng ngầu chút nào.

#### Panel 7a · medium · high angle · 4 s (S1's own stop, after T4)

Draw: the Reed Marsh. Mossloth asleep on its back in the reeds, idle with
its eyes shut, a snail on its moss, a note pinned beside
the snail in slow handwriting, seedling pots round it half under water. Tidefin crouched beside it, poking. You behind. Far: reeds and the
low sun; middle: Mossloth; near: a pot with water lapping its rim.
Motion: camera tilts slowly from the snail down to Mossloth's face (2 s).
Bubbles at 0.8 s, 2.0 s and 3.0 s. Sound: reeds; a slow, comfortable
breath.
EN: **Mossloth:** Wake me for the match… or the one after. †
(`quips.mossloth.wakeMe`) <br> **Tidefin:** The tide's eating your
seedlings. <br> **Mossloth:** It'll sort itself out. Things grow.
VI: **Mossloth:** Tới trận kêu mình dậy… hoặc trận sau nữa. † <br>
**Tidefin:** Nước đang nuốt mấy chậu mầm kìa. <br> **Mossloth:** Rồi nó
tự ổn thôi. Cây thì lớn mà.

#### Panel 8 · close · eye level · 3.5 s (after T5)

Draw: Tidefin, just out of a root, wet, looking at its feet, focus mood;
you in profile on the right. Far: the zone 2 court's colors, blurred;
middle: nothing; near: a last bubble drifting past and popping.
Motion: camera pushes in on Tidefin (3 s). 0.2 s: the near bubble pops
(lettered **pip**). Bubbles at 0.6 s and 1.8 s; the reply fades in at
2.6 s.
EN: **Tidefin:** You popped those. The ones coming at me. <br>
**Tidefin:** …Thanks. I don't usually wait for anyone. <br> ▸ Anytime.
<br> ▸ Say that slower.
VI: **Tidefin:** Bạn chọc vỡ mấy cái bong bóng nhắm vô mình. <br>
**Tidefin:** …Cảm ơn. Bình thường mình hổng đợi ai. <br> ▸ Chuyện nhỏ.
<br> ▸ Nói chậm lại coi.

(After "Say that slower.": **Tidefin:** No. · vi **Tidefin:** Hông.)

#### Panel 9 · wide · eye level · 5 s · Tidelotl is half right

Draw: the marsh path, minutes later. One last Echo of Tidefin, wavering
and see-through, squares up; you are mid-swing (basic). Tidefin and
Glacelle a step behind. Far: the idol, small and clear; middle: the Echo
and you; near: wet sand, empty.
Motion: camera holds, wide. 0.4 s: you hit it; it pops like a soap bubble
(lettered **POP**), and a ring of light runs out over the sand from the
spot. 1.4 s: where the ring passes the wet sand, two new Echoes shimmer up
out of it (a slow fade, 0.8 s), look round, and wander off. 2.6 s: a
bubble with a royal seal bobs in at the top of the frame and stops there.
3.2 s: its one word. The three of you look at it, then at the sand. Nobody
speaks; the panel holds a full second longer than it needs to. Sound: a
pop, a long ringing after it, then two small ones, like answers.
EN: **Tidelotl:** See?
VI: **Tidelotl:** Thấy chưa?

(In the voice from the bubble; Tidelotl itself is not seen until panel 10.
No reply button: nobody has one. The finale's stage 3 answers it.)

### The Keeper

#### Panel 10 · full width · low angle · 7 s

Draw: the Lagoon Court from the foot of its steps. The water rises and
Tidelotl surges up out of it to the top of its idol, in full for the first
time: a round, mischievous axolotl, the pearl blazing on its brow, its
gill-frills spread like a crown, in its roster teal. You, Tidefin and
Glacelle tiny at the bottom of the frame, backs to us, Tidefin first with
its arms folded. Far: the reef and the sunken colonnade; middle: the idol
and Tidelotl; near: the steps' first stone, wet.
Motion: camera pulls back from the pearl to show all of it (2.5 s,
easing). 1.0 s: lettered **SPLASH** in teal, strong shake; 2.2 s: Tidelotl
plays victory (arms up). Bubbles at 2.4 s and 3.4 s. 4.4 s: it stops, arms
still up, and leans down to squint at Tidefin. Bubbles at 4.8 s and 5.6 s.
Sound: a great splash; a grand, wobbly fanfare of bubbles; one long,
suspicious bubble.
EN: **Tidelotl:** HALT! By royal order! <br> **Tidelotl:** You lot and
your tussling shook my sea. So: OUT. <br> **Tidelotl:** …You look familiar.
<br> **Tidefin:** We're not related.
VI: **Tidelotl:** ĐỨNG LẠI! Theo lệnh hoàng gia! <br> **Tidelotl:** Các
ngươi vờn tới vờn lui làm biển của trẫm rung. Vậy: RA. <br>
**Tidelotl:** …Nhìn ngươi quen quen. <br> **Tidefin:** Hổng có họ hàng gì
hết.

### After T8

#### Panel 11 · wide · high angle · 4.5 s

Draw: the Lagoon Court dry from wall to wall, the four islands standing as
dunes. Tidelotl on the sea-star mosaic in the middle, small, flopped flat,
frills down, its pearl dim; dizzy mood, no stars, just tired. You,
Tidefin and Glacelle round it, apart from each other. Far: the drained
reef; middle: Tidelotl; near: a stranded starfish.
Motion: camera pushes down slowly from high (4 s). Bubbles at 1.2 s and
2.8 s, both small, its words in lower case. Sound: a trickle; nothing
else.
EN: **Tidelotl:** when the tide's out… <br> **Tidelotl:** …everybody
leaves.
VI: **Tidelotl:** nước rút rồi… <br> **Tidelotl:** …là ai cũng bỏ em đi
hết.

#### Panel 12 · wide · eye level · 7 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: the island at the court's center, low and level with the camera.
Tidelotl small on it. Tidefin, on the left, turns away as if to go (walk,
two steps), stops, comes back and sits down beside it (sit). Then
Glacelle. Then you. Water creeping back in at the island's edges.
Motion: camera holds, wide and still. 0.5 s: Tidefin walks two steps
away; 1.6 s: it stops; 2.4 s: it walks back and sits; 3.6 s: Glacelle
sits; 4.6 s: you sit. The water layer rises a little (a slow fade, 6 s).
Bubble at 3.0 s, caption at 5.4 s. No shake. Sound: small waves, coming
back.
EN: **Tidefin:** Tide comes back. So do we. <br> _Caption:_ Nobody left.
The water came back slowly, as if it was asking.
VI: **Tidefin:** Nước rồi lên lại. Tụi mình cũng vậy. <br> _Chú thích:_
Không ai bỏ đi. Nước lên lại thật chậm, như đang xin phép.

#### Panel 13 · medium, then wide · eye level · 7 s

Draw: Tidelotl's face, its pearl glowing again, looking out past the
camera to the sea, Tidefin's shoulder at the left edge. It means what it
says: focus mood, for once. Then the frame opens: Glacelle has frozen a
short slide from the island's edge down into the returning water, and the
kids are cheering on the rim.
Motion: camera holds close (bubbles at 0.5 s and 1.8 s), then pulls out at
3.2 s to the whole island (1.2 s). 3.6 s: Glacelle casts (skill1), lettered
**krik**. 4.6 s: Tidelotl slides (the rig's dash); 5.2 s: lettered
**SPLOOSH**, light shake. Its last bubble at 5.8 s, from the water. Sound:
small waves; ice, a slide, a splash, cheering.
EN: **Tidelotl:** It's not from the sea. The sea would've told me. <br>
**Tidelotl:** I asked every wave. Every one said no. <br>
**Tidelotl:** By royal order: one more go.
VI: **Tidelotl:** Nó không tới từ biển. Biển mà biết là đã mách trẫm rồi.
<br> **Tidelotl:** Trẫm hỏi từng con sóng. Con nào cũng nói không. <br>
**Tidelotl:** Theo lệnh hoàng gia: thêm lượt nữa.

#### Panel 14 · establishing · eye level · 5 s · the note

Draw: evening at Driftdock, the tide coming in exactly at tea time,
gently. Rowboats back on the water. Captain Barnacle steps out of its last
bubble into its own boat and raises its teacup. Out at the idol, Tidelotl
lifts its head and its pearl. Far: the idol and a pink sky; middle:
Driftdock, lamps coming on; near: the tea bell on the harbor office,
swinging.
Motion: 0.5 s: the tea bell swings (lettered **DING**, small); 1.0 s:
Tidelotl's pearl brightens and out of it rings, clean and big, **RE~**
(vi **RÊ~**), which holds; camera pulls out over the village (3 s). 3.4 s:
the caption. Sound: a little bell, then one clean, bell-like note, a step
above chapter 1's.
EN: _Caption:_ That day the tide was right on time. So was everybody else.
VI: _Chú thích:_ Hôm đó nước lên đúng giờ. Và ai cũng có mặt.

#### Panel 14a · in the dark · 5 s

Draw: black, the whole frame. Nothing in it.
Motion: 0.3 s: from the top edge, soft and far, the tail of **RE~** (vi
**RÊ~**), fading. 1.6 s: in the middle, small and cream, **mm~**, tilted,
a little flat; it stops. A second of nothing. 3.4 s: **mm~** again,
straighter. It fades. No caption, no bubble, no shake. Sound: the note,
muffled, as through a wall; a very small hum trying it, a quarter tone
under; then again, nearly there.
(No words. Never green, never named; see section 9, "In the dark".)

### The cliffhanger

#### Panel 15 · medium, then extreme close · high angle · 5.5 s

Draw: night, the Idol Steps at the lowest ebb, moonlight on wet stone. On
the bottom step, a brown glass bottle, barnacled and corked. Tidefin
crouches and holds it up; Glacelle and you behind. Then, in the same
panel, the paper inside, close: big, slow handwriting, the last line run
by the sea.
Motion: camera tilts down to the bottle (1.5 s), then pushes all the way
in on the paper (2 s). 2.0 s: the note's words fade in, lettered (they are
words, so they are translated), the last word fading out as it runs.
Bubbles at 4.0 s and 4.8 s. Sound: a cork; water dripping off glass.
EN: _Lettered on the paper:_ **Note to self. Last time the Hum slipped,
the gardener fixed it. Ask the—** <br> **Tidefin:** That's Terradon's
writing. It writes like it naps. <br> **Glacelle:** The wells run both
ways.
VI: _Chữ trên giấy:_ **Tự nhắc mình. Lần trước Tiếng Ngân lệch, người làm
vườn đã sửa. Hỏi—** <br> **Tidefin:** Chữ của Cụ Terradon. Viết mà như
đang ngủ. <br> **Glacelle:** Giếng thông hai chiều mà.

#### Panel 16 · wide · eye level · 5 s

Draw: from the idol's top, looking east across black water. On the far
shore, a garden of trees and hedges strung with paper lanterns, warm amber
dots. Tidefin stands at the edge, front and first as always; Glacelle and
you behind, smaller. Far: the garden's lanterns; middle: the dark water;
near: the idol's stone.
Motion: camera holds. From 0.8 s the far lanterns go out one by one, left
to right, each fading over half a second, never blinking, about one every
0.4 s, until the shore is dark at 3.6 s. 3.8 s: the caption. 4.4 s:
Tidefin starts forward (walk), stops, and turns to wait. Its bubble at
4.6 s. Sound: nothing, then the faintest flat hum across the water.
EN: _Caption:_ Across the water, Inkwell Gardens went dark. One lantern
at a time. <br> **Tidefin:** …Coming?
VI: _Chú thích:_ Bên kia mặt nước, Vườn Nghiên Mực tối dần. Từng chiếc
đèn một. <br> **Tidefin:** …Đi chung hông?

**The next-chapter card:** "Chapter 3 · The One With the Shadow · out
<day>" (vi: "Chương 3 · Đứa Có Bóng · ra <ngày>"), or "Coming soon" (vi:
"Sắp ra mắt"), with Inkpurr's silhouette in its roster violet (`#9c7bff`).

**New for the rigs:** the `sit` pose (panels 7, 12). Tidelotl's strand
pose (panel 11) is the raid's own. Under Reduce motion, panel 16's
lanterns still go out one by one (they are the story), as slower fades,
and panel 14a is as it is: fades on black.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                          | Tiếng Việt                                                                                                                             | Kind              | Note for translators                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| Pearlwater Shallows                                                                                                                              | Đầm Ngọc Trai                                                                                                                          | place             | settled                                                                                        |
| Driftdock                                                                                                                                        | (working) Bến Trôi                                                                                                                     | place             | a village whose boats drift onto its roofs                                                     |
| the Flats, the Wreck, the Reed Marsh, the Idol Causeway, the Idol Steps, the Pearl Bakery, the harbor office, the crow's nest, the hull's cellar | (working) Bãi Bồi, Xác Tàu, Đầm Sậy, Đường Đá Tới Tượng, Bậc Thềm Tượng, Tiệm Bánh Ngọc Trai, Trạm Cảng, Chòi Canh, Hầm Tàu            | places            | plain descriptions; translate the meaning                                                      |
| Hello, Fast · Pearls Before the Tide · The Current · The Slide · Pop! · Tide's Out · Running Late · The Boat on the Bakery Roof                  | (working) Chào, Nhanh · Ngọc Trước Con Nước · Dòng Xiết · Cầu Trượt · Bụp! · Lúc Triều Rút · Trễ Hẹn · Chiếc Thuyền Trên Mái Tiệm Bánh | stage names       | "Pop!" is the sound of a bubble; "Running Late" is Mossloth's whole life                       |
| Captain Barnacle, Bosun, Dot, Coral, Old Bubbles, Belle, Puddle, Flurry, Snowball                                                                | Thuyền trưởng Barnacle, Bosun, Dot, Coral, Ông Bong Bóng, Belle, Puddle, Flurry, Snowball                                              | residents         | each a Shop look's name or a pun on it (`pets.ts`); keep the idea                              |
| tide pearl                                                                                                                                       | ngọc thủy triều                                                                                                                        | item              |                                                                                                |
| the tea bell                                                                                                                                     | chuông giờ trà                                                                                                                         | item              | the bell that told the tide when to come                                                       |
| Notebook pages: Notes to Self, Overdue, Things Grow, Tea Time, Pearls                                                                            | (working) Tự Nhắc Mình, Trễ Hẹn, Cây Thì Lớn, Giờ Trà, Ngọc Trai                                                                       | Notebook pages    |                                                                                                |
| Tidelotl's Bestie                                                                                                                                | Bestie của Tidelotl                                                                                                                    | title             | settled pattern                                                                                |
| Royal Bubble                                                                                                                                     | Bong Bóng Hoàng Gia                                                                                                                    | item              | the knockout finish, as its session named it; never a word for killing                         |
| Pearlwater (frame)                                                                                                                               | (working) Ngọc Trai                                                                                                                    | frame             |                                                                                                |
| "Nobody Leaves" (the phase)                                                                                                                      | (working) Không Ai Bỏ Đi                                                                                                               | phase name        | not "Low Tide", the raid's first chapter's name                                                |
| the king's bubble · the reef line                                                                                                                | bong bóng của vua · vạch rạn san hô                                                                                                    | terms             |                                                                                                |
| Panicking (Tidelotl's bar)                                                                                                                       | Hoảng Loạn                                                                                                                             | status            | one word on the boss bar                                                                       |
| "Tidelotl lets the tide come back."                                                                                                              | "Tidelotl cho thủy triều quay về."                                                                                                     | stage end         | replaces "defeated!"                                                                           |
| BY ROYAL ORDER: HIGH TIDE. NOW.                                                                                                                  | THEO LỆNH HOÀNG GIA: NƯỚC LÊN. NGAY.                                                                                                   | lettered words    | a kid-king's grand decrees: keep them pompous and silly, never rude                            |
| Note to self. Last time the Hum slipped, the gardener fixed it. Ask the—                                                                         | Tự nhắc mình. Lần trước Tiếng Ngân lệch, người làm vườn đã sửa. Hỏi—                                                                   | lettered words    | the cut must fall before a name; "gardener" must not say who                                   |
| trẫm / em (Tidelotl)                                                                                                                             | trẫm / em                                                                                                                              | register          | a royal "we" for laughs, a small child's "me" when scared; other languages find their own pair |
| the Hum · off-key · tussle · Keeper · off-key Echo · ultimate                                                                                    | Tiếng Ngân · lệch tông · vờn · Thú Giữ Nốt · Echo lệch tông · Tuyệt chiêu                                                              | terms             | settled                                                                                        |
| RE                                                                                                                                               | RÊ                                                                                                                                     | lettered note     | the scale in each language's own spelling (es RE; zh-Hans, ja, ko not checked)                 |
| Chapter 3 · out <day> · Coming soon                                                                                                              | Chương 3 · ra <ngày> · Sắp ra mắt                                                                                                      | next-chapter card |                                                                                                |
| plip, FWOOOSH, POP, SPLOOSH, KRRRIK, pip, SPLASH, krik, DING, mm~                                                                                | the same                                                                                                                               | lettered sound    | never translated                                                                               |

Puns and lines to carry by meaning: "We're not related. …We might be
related." (a denial that gives up halfway), "Pop!", "Running Late", "My
fleet. All one of it.", "It writes like it naps" (slow, sleepy handwriting).

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice; Spanish, Simplified Chinese, Japanese and Korean are written at
  build time from section 11.
- **Voice** (docs/localization.md): US English, "you", contractions; no
  chat abbreviations, no memes, nothing rude; slang at most once a line
  ("bestie" isn't needed; none is used). Buttons stay plain ("Skip",
  "Next": vi "Bỏ qua", "Tiếp"). Vietnamese: "bạn" to the player, "mình"
  for the champions, Tidelotl's "trẫm" slipping to "em" (panel 11, the
  scared line), Barnacle's "nhóc"; particles _nha, hông, hổng, luôn, re_;
  no chat abbreviations. Tidelotl's "Vậy: RA." is grand, not rude (no
  "cút").
- **Lengths** (characters, counted by script over all 51 bubbles, captions
  and replies in each language): the longest are, in English, panel 1 (73), panel 15 (72), panel 4 (67);
  in Vietnamese, panel 15 (68), panel 1 (68), panel 16 (62). None is over 80.
- **For the build:** every line through `t()` in the `story` area
  (`apps/client/src/i18n/areas/story/`), six languages in one change; the
  language specs at 667 × 375 in Spanish and Vietnamese with the
  clearance and font-fallback checks (CLAUDE.md, rules 6, 8, 9). No legal
  wording.

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md):

| For                                     | Coins     | Also                                                                                                                                                                                    |
| --------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First clear of T1–T5, S1 and S2 (seven) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                                                                                                                |
| First clear of T8                       | 150       | 200 XP; 8 shards; the title **Tidelotl's Bestie** (vi: Bestie của Tidelotl); the chapter's stamp; the note **RE** (vi RÊ) to sound in the Plaza; the small Tidelotl moves into your den |
| Star chest, 6 stars                     | 60        | the chapter's **comic stickers**                                                                                                                                                        |
| Star chest, 12 stars                    | 100       | the **Pearlwater frame** (Epic)                                                                                                                                                         |
| Star chest, 18 stars                    | 140       | 10 shards                                                                                                                                                                               |
| Star chest, 24 stars                    | 200       | **Royal Bubble**, Tidelotl's knockout finish; the stamp turns gold                                                                                                                      |
| **The stage list, everything done**     | **1,000** | 900 XP, 32 shards, a title, a frame, stickers, a note, a small Keeper, a knockout finish                                                                                                |
| The four side quests (with the region)  | 30 each   | 20 XP each; a Notebook page each                                                                                                                                                        |
| All eight tide pearls (with the region) | 60        | the page "Pearls"                                                                                                                                                                       |
| Friendship: Tidefin and Glacelle        |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                                                                                                           |

The frame, for whoever draws it: the **Pearlwater frame** is wet reef
stone with three pearls and one small brass tea bell at the top.

The four new prizes (chosen by the owner on 21 Dec, as LEAD relayed on issue
#320) are designed and built by their own sessions: Tidelotl's knockout finish (looks only, the same for
whichever champion you play), the stickers, the note and the small Keeper.

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars; the Encores pay no coins and ring the stamp.

## 14. What was checked, and what was not

**Checked** on origin/main `3637f73` for the trim (22 Dec): the stage
rows' shape and goals (`chapters/c1.ts`, `star-goals.ts`), what a stage
room can and can't do (`apps/server/src/story/`), the per-raider strand
count, the comic's types. The rest was read at `29cdd54` for the first
draft:

- Tidelotl's roster entry, signature, blurb and color
  (`packages/shared/src/raid-roster.ts`); its raid chapters' names and
  goals (`RAID_BOSS_CHAPTERS.tidewyrm`), numbers (`TIDEWYRM`: four
  islands, island limit 2, Bubble Prison 3 hits, bubbles root 0.8 s and
  deal 10, the dive's 0.7 s lock, `springIslandRadius`) and its allies'
  tricks (`RAID_BOSS_PERKS.tidewyrm`) in `packages/shared/src/raid.ts`;
  its stand-ins' `botHint`, `feat()` (strands ≥ 4) and finish line in
  `apps/server/src/raid-tidewyrm.ts`; the raid guide's lines
  (`apps/client/src/i18n/areas/raid/ui-en.ts`).
- The Spire: zone 2's court, kin and floor 15 "The Drowned Ring" (Echo
  Captain Glacelle, an Echo of Tidefin as escort, bubble volleys), and
  `SPIRE_ELITE_MECHANICS.bubbles` (`packages/shared/src/spire.ts`); that
  wave floors use the Spire's own court (`clearBossCourt`,
  `apps/server/src/spire.ts`).
- The courts and their tips (`ARENAS`), the rules' names and lines
  (`MUTATORS`, `packages/shared/src/index.ts`); Glacelle's bio ("freezes
  you solid", `characters.ts`).
- The Lagoon's art description (`apps/client/src/world-art/lagoon.ts`);
  the pet looks and their Shop lines (`pets.ts`); the Plaza's toys
  (`plaza.ts`); the Lobby lines marked † (`i18n/areas/quips/en.ts`,
  `vi.ts`).

**Not checked:** how long each stage takes, and every par and wave size
(nothing was run); whether the Spire's orb timer reads `rule("orbs")` (S2);
the
party rule's numbers for this raid (no `raid-sim` run); the other four
languages' spelling of RE; the bubbles on a real 667 × 375 screen (their
lengths were counted by script, not seen).
