# Chapter 6 in full: "Come Down"

vi: "Xuống Đây Đi" · Fire · Keeper: Lumiwick (id `emberwing`) · leads:
Pyranda (arc) and Cindrake; Lumoth flies up at night · eight stages, 24 stars · about 25 minutes on a first
pass (an estimate, not measured).

Checked against origin/main `3637f73` (21 Dec 2026, 9:34 PM PT).

Design only, in the shape of [07-chapter-template.md](07-chapter-template.md),
trimmed on 22 Dec as chapter 1 was ("The trim", section 1). Rewards are
[05-rewards.md](05-rewards.md)'s; numbers for fights (health, pars, timers)
are starting points, to be measured with the balance bots
(`scripts/balance/story-stages.ts`) before the chapter ships.

## Build list

One page for the session that builds this. R, G and C numbers are the rows
of [08-missing-rules.md](08-missing-rules.md).

**The rows**, in the shape of `packages/shared/src/story/chapters/c1.ts`.
`STAGE` pays 50 coins, 100 XP and 2 shards; `KEEPER` 150, 200 and 8, and the
title **Lumiwick's Bestie**. A note at a row's end names what it waits for:

<!-- prettier-ignore -->
```ts
{ id: "c6", order: 6, element: "Fire", keeper: "emberwing",
  leads: ["pyranda", "cindrake"], after: "c5", finale: "c6-t8", since: SINCE, stages: [
  { id: "c6-t1", trail: "main", follows: null, kind: "duel",
    place: { court: "sandstorm-canyon" },
    foes: [
      { champion: "pyranda", level: "normal" },
    ],
    rounds: 2,
    goals: [{ kind: "clear" }, { kind: "round-above", health: 0.5 },
      { kind: "skill-hits", skill: "chestnut-mortar", most: 0, inRound: true }],
    after: [], encore: "hard", firstClear: STAGE, since: SINCE }, // G2
  { id: "c6-t2", trail: "main", follows: null, kind: "teams",
    place: { court: "sandstorm-canyon" },
    foes: [
      { champion: "pyranda", level: "normal", echo: true },
      { champion: "lumoth", level: "normal", echo: true },
    ],
    allies: ["cindrake"], rounds: 2,
      rules: [{ kind: "arcade", event: "meteor-mayhem" }],
    goals: [{ kind: "clear" },
      { kind: "ally-no-down", allies: ["cindrake"] },
      { kind: "hazard-hits", most: 0 }],
    after: ["c6-t1"], encore: "hard", firstClear: STAGE, since: SINCE },
  { id: "c6-t4", trail: "main", follows: null, kind: "teams",
    place: { court: "crystal-hollow" },
    foes: [
      { champion: "cindrake", level: "normal", echo: true },
      { champion: "lumoth", level: "normal", echo: true },
    ],
    allies: ["pyranda"], rounds: 2, rules: [{ kind: "mutator", id: "rush" }],
    goals: [{ kind: "clear" }, { kind: "every-round" },
      { kind: "bank-gems", times: 3, kept: true }],
    after: ["c6-t2"], encore: "hard", firstClear: STAGE, since: SINCE }, // R3, G3
  { id: "c6-t5", trail: "main", follows: null, kind: "ffa",
    place: { court: "sky-terrace" },
    foes: [
      { champion: "lumoth", level: "normal", echo: true },
      { champion: "cindrake", level: "normal", echo: true },
    ],
    rounds: 2, rules: [{ kind: "arcade", event: "crown-chase" }],
    goals: [{ kind: "clear" }, { kind: "under", seconds: 100 },
      { kind: "rounds-on-circle" }],
    after: ["c6-t4"], encore: "hard", firstClear: STAGE, since: SINCE }, // R5
  { id: "c6-t7", trail: "main", follows: null, kind: "elite",
    place: { spireZone: 6 },
    foes: [
      { champion: "cindrake", level: "normal", echo: true, borrows: "dive" },
      { champion: "pyranda", level: "normal", echo: true },
    ],
    goals: [{ kind: "clear" }, { kind: "dodge-borrowed" },
      { kind: "answer-borrowed", times: 3 }],
    after: ["c6-t5"], encore: "hard", firstClear: STAGE, since: SINCE }, // G6
  { id: "c6-t8", trail: "main", follows: null, kind: "keeper",
    place: { raid: "emberwing" },
    foes: [],
    allies: ["pyranda", "cindrake"],
    goals: [{ kind: "clear" }, { kind: "pillars", times: 4 },
      { kind: "keeper-feat" }],
    after: ["c6-t7"], encore: "hard", firstClear: KEEPER, since: SINCE }, // G10
  { id: "c6-s1", trail: "side", follows: "c6-t2", kind: "waves",
    place: { spireZone: 6 },
    foes: [
      { role: "skirmisher", level: "normal", echo: true, wave: 0 },
      { role: "front", level: "normal", echo: true, wave: 0 },
      { role: "caster", level: "normal", echo: true, wave: 1 },
      { role: "skirmisher", level: "normal", echo: true, wave: 1 },
      { role: "front", level: "hard", echo: true, wave: 2 },
      { role: "caster", level: "hard", echo: true, wave: 2 },
      { role: "skirmisher", level: "hard", echo: true, wave: 2 },
    ],
    goals: [{ kind: "clear" }, { kind: "no-down" }, { kind: "no-ultimate" }],
    after: ["c6-t2"], encore: "hard", firstClear: STAGE, since: SINCE },
  { id: "c6-s2", trail: "side", follows: "c6-t4", kind: "ffa",
    place: { court: "sandstorm-canyon" },
    foes: [
      { champion: "pyranda", level: "normal", echo: true },
      { champion: "pyranda", level: "normal", echo: true },
      { champion: "pyranda", level: "normal", echo: true },
    ],
    rounds: 2,
    goals: [{ kind: "clear" }, { kind: "every-round" },
      { kind: "skill-hits", skill: "chestnut-mortar", most: 9, inRound: true }],
    after: ["c6-t4"], encore: "hard", firstClear: STAGE, since: SINCE }, // G2
], chests: [
  { stars: 6, reward: { coins: 60, items: [{ id: "stickers-c6", since: SINCE }] } },
  { stars: 12, reward: { coins: 100, items: [{ id: "candlewax-frame", since: SINCE }] } },
  { stars: 18, reward: { coins: 140, shards: 10 } },
  { stars: 24, reward: { coins: 200, items: [{ id: "lights-out-finish", since: SINCE }] } },
], friends: [
  { champion: "pyranda", deed: 1, stage: "c6-t8" },
  { champion: "pyranda", deed: 2, stage: "c6-t4" },
  { champion: "cindrake", deed: 1, stage: "c6-t8" },
  { champion: "cindrake", deed: 2, stage: "c6-t2" },
] }
```

**Ids:** `stickers-c6` is the id its session has named (22 Dec); the pack follows on `claude/story-stickers`.
The knockout finish, `lights-out-finish`, is on `claude/knockout-finishes-five`. The
frame is `STORY_FRAMES.c6` on `claude/story-frames-2-7`. None is on main yet. `KEEPER` also gives
the note LA, whose row is the note session's. The small Lumiwick in your den
needs no row: it is read from the chapter's `keeper` and `finale`.

**Friendship** (`StoryChapter.friends`, in #1552, not on main yet). Hearts 1
and 2; the third is any Keeper beaten **as** that champion and needs no row:

| Champion | Deed | Stage | Why this one                                         |
| -------- | ---- | ----- | ---------------------------------------------------- |
| Pyranda  | 1    | T8    | the Keeper, with it beside you                       |
| Pyranda  | 2    | T4    | beside you in "Embers Home" (S2 has only its Echoes) |
| Cindrake | 1    | T8    | the Keeper, with it beside you                       |
| Cindrake | 2    | T2    | beside you, shouting at the sky                      |

The trail: t1 → t2 → t4 → t5 → t7 → t8.

**What each stage needs**

| Stage | On main                                                | Missing                                                                              |
| ----- | ------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| T1    | duel, `round-above`                                    | `skill-hits`: Chestnut Mortar (G2)                                                   |
| T2    | everything (Meteor Mayhem on Sandstorm Canyon)         | nothing; the meteor drawn as an ember                                                |
| T4    | `rush` in teams, `every-round`                         | the bots' gem hint (R3); `bank-gems` (G3); the gem drawn as an ember                 |
| T5    | Crown Chase, `rounds-on-circle`, `under`               | Sky Terrace's hill path (R5)                                                         |
| T7    | the captain, its dive, its escort, `dodge-borrowed`    | `answer-borrowed` (G6)                                                               |
| T8    | the raid, the party rule, `pillars` (braziers you lit) | the phase, hints and lines below; `keeper-feat` (G10); `pillars`' words for Lumiwick |
| S1    | everything                                             | nothing                                                                              |
| S2    | everything but one goal                                | `skill-hits` (G2)                                                                    |

**The phase, "A Place to Land"** (section 8 has the why): starts at 5%
health; Lumiwick can't be hit. Three 65 px rings at the raid's braziers,
(800, 260), (600, 560) and (1000, 560); one body in each. The first ring you
step into is yours; Cindrake takes the nearer of the other two, Pyranda the
farther. A shared count of 12 s runs only while all three are held. Embers
fall in every ring (48 px, 1.2 s of warning); the gale every 5 s (1.1 s
wind-up, 220 px of push unless you walk into it). A ring empty for 3 s and
the braziers go out: the count is 0 and the phase starts again. After the
third miss: 1.8 s of warning, the gale every 7 s. Encore: the gale every
4 s, never easier. The player's health stops at 1. Only your ring can be
lost: the allies' are scripted to hold.

**The allies' hints** (`KEEPER_HINTS.emberwing`): take the braziers the
player isn't on or walking to; Pyranda's Chestnut Mortar at the last unlit
brazier when two are lit; Cindrake's Heat Cracks on its own brazier; in the
phase, walk to your ring and stay, stepping between the embers.

**The comic**: 18 main panels, two set-ups (7a, 8a), one reply (5a),
"Previously" (0) and "In the dark" (17a).

| Panels              | Cast                                                                     | Backdrop (new: four)                                                         | Poses past main's | Sounds to add                                   |
| ------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ----------------- | ----------------------------------------------- |
| 0                   | the last chapter's still (C7)                                            | chapter 4's `plaza-fountain`, night                                          |                   | none                                            |
| 1, 3                | Lumiwick, far (C1), Cindrake, you, Auntie Ladle (C2)                     | `peaks-wide`: the village, the slope, the black Terrace; its sky alone for 3 |                   | wind on rock, a far cackle                      |
| 2, 4, 8, 8a, 17, 18 | Cindrake, Pyranda, you, Lumoth, Lumiwick; Ladle, Puff, Maple, Petal, Zip | `hearthhollow`: the square, cold; the same with every hearth and lantern lit |                   | a kettle, a fire catching, the note LA, thunder |
| 5, 5a, 6            | Pyranda, you, Cindrake                                                   | `canyon`: Sandstorm Canyon's own art at dusk                                 | sit (5)           | embers hissing                                  |
| 7, 7a               | Lumoth, Cindrake; Granny Maple                                           | `wish-wall`: a cliff of paper lanterns, night and dawn                       |                   | wings, the hunted **mm~**                       |
| 9, 10               | Pyranda, Cindrake, you                                                   | `peaks-wide`'s upper slope, close                                            | sit (10)          | wind                                            |
| 11–16               | Lumiwick, Pyranda, Cindrake, you                                         | `sky-terrace`, the court's own art: braziers cold, then burning              | sit (14, 15)      | a rush of hot air, three fires, a soft landing  |
| 17a                 | nobody                                                                   | black                                                                        |                   | a breath                                        |

`canyon` and `sky-terrace` are pictures of courts the game already paints.

## 1. The chapter as a stage list

| After    | Comic                                                    | Then | Opens     |
| -------- | -------------------------------------------------------- | ---- | --------- |
| the card | "Previously" (panel 0), panels 1–4                       | T1   |           |
| T1       | panels 5–5a                                              | T2   |           |
| T2       | panels 6–7; S1's set-up (7a) on its own stop             | T4   | S1        |
| T4       | panel 8; S2's set-up (8a) on its own stop                | T5   | S2        |
| T5       | panel 9                                                  | T7   |           |
| T7       | panels 10–12 (the Keeper)                                | T8   |           |
| T8       | panels 13–17a, the cliffhanger 18, the next-chapter card |      | chapter 7 |

The side quests' errands, the collectibles and their pages wait for the
region.

**The trim** (22 Dec, as chapter 1's): eight stages, not ten, and 18 main
panels, not 23.

- **T3, "The Wax Steps", is cut:** plain waves on a staircase. The climb by
  night is now one picture (panel 7), and the hunted hum is in it.
- **T6, "Finally", is cut:** a second duel, with Cindrake, that no later
  chapter pays off. Its joke got better: Cindrake has wanted a proper tussle
  all chapter, and gets one at the stair, against its own Echo (T7, panel
  10).
- **Lumiwick goes back up.** The first draft ended with a lantern on a
  string; the review asked for an ending that isn't a hug. It lands for one
  breath, and leaves again on purpose, with the whole village on the string
  (panels 14 and 17).
- Pyranda is a named foe in 4 of the 8 stages, Lumoth and Cindrake in 3.
- The rest keep their ids; the game numbers stages by their place on the
  trail.

## 2. The region: Candlewax Peaks

vi: Núi Sáp Nến. A village on warm slopes under the Sky Terrace: black
basalt, ash-gray paths, candles grown out of the rock like stalagmites,
and far below, lava rivers glowing in the dusk. It is what the Sky
Terrace's own art puts past its parapet: "candle clusters and offering
urns, then a cliff of basalt columns down to the field: lava rivers with
crust plates, obsidian spires, basalt column clusters, wax-drip candle
formations, vents and drifting smoke" (`apps/client/src/world-art/sky-terrace.ts`).
Always dusk here; it is the Spire's zone 6 color too, "a lantern festival
on a volcanic tower at dusk" (`apps/client/src/spire-court-art.ts`).

Size: 2200 × 1700 world px, taller than wide: you climb. You enter at the
bottom (south), in Hearthhollow; the Terrace stair is at the top (north).
Three **wax plugs** block the Wax Steps: old candle-wax that ran down and
set hard when the fires went out. Each melts when a lit hearth below it
warms the slope, and that is the chapter's work: every hearth you light
warms a house, opens its door, and melts the wax above it.

```
 0                     550                   1100                  1650           2200
 +----------------------+----------------------+----------------------+--------------+
 |                         THE TERRACE STAIR  [T7]  [T8]                             |
 |                    basalt steps, braziers on the piers, a gate of black stone     |
 |                                    ||                                    (c7)     |
 |  THE CHESTNUT GROVE        ========W3========          THE WISH WALL              |
 |  47 trees (once),           the high steps             paper lanterns, unsent     |
 |  a hollow trunk [S2]           [T5]                     [S1]   (c6)               |
 |  (c3, a bounce pad)              ||                    lantern kiosk              |
 |         \\               ========W2========             //                        |
 |          ===== the grove path    the Wax Steps   wish path =====                  |
 |                        candles grown from the rock       (c5)                     |
 |    (c2)                           ||                                              |
 |                         ========W1========                                        |
 |  HEARTHHOLLOW   cold chimneys, the soup kitchen [T2], the forge (cold) (c4)       |
 |  [T1] the woodpile   the square, the first hearth [T4]   Granny Maple's porch     |
 |  (c1)                         the road in from the world map                      |
 +----------------------+----------------------+----------------------+--------------+
   ==  the main road (the Wax Steps)    W1 W2 W3  wax plugs (melted by main quests 2, 4, 5)
   [T1], [T2], [T4], [T5], [T7], [T8], [S1], [S2]  stage doors      (c1)–(c8)  wick charms
```

| Area                   | What is there                                                                                                                        | Opens                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| **Hearthhollow**       | The village: nine stone houses with cold chimneys, Auntie Ladle's soup kitchen, Old Bellows' forge, Granny Maple's porch, a woodpile | at once                    |
| **The Wax Steps**      | The main climb: basalt steps between candle formations, blocked by three wax plugs                                                   | main quest 2 (wax plug W1) |
| **The Chestnut Grove** | West: chestnut trees on a warm shelf, a hollow trunk, a bounce pad's worth of springy moss                                           | main quest 3               |
| **The Wish Wall**      | East: a basalt cliff hung with this year's paper lanterns, each with a wish inside, none sent                                        | main quest 3               |
| **The high steps**     | The last climb: a ring of old flagstones where the village used to light the festival fire                                           | main quest 4 (W2)          |
| **The Terrace stair**  | The way up to the Sky Terrace itself: braziers on the piers, a gate of black stone                                                   | main quest 5 (W3)          |
| Hidden: the hollow     | Inside the hollow chestnut trunk: Pyranda's hiding place since it was small (side quest 4)                                           | side quest 4               |

How the Peaks show the trouble: no fire stays lit. Every hearth is cold,
the soup is cold, the forge is cold, the lantern festival's poles stand
bare. Once a minute a cackle drifts down from the sky (lettered small on
the region's canvas, **hah-hah-hah**, fading), and every resident looks up
and then pretends it didn't. After the chapter every chimney smokes, the
festival's lanterns go up each dusk, and Lumiwick is up in the sky again,
on a long string the village holds, coming down when it likes.

## 3. Who lives here

The small residents are the pets' kin, in looks the Shop already sells
(`packages/shared/src/pets.ts`), none used by another chapter (claimed
with the chapters 2–4 session; see section 14).

| Who              | Drawn as                    | Where                      | Personality (the Shop's line for that look, where there is one)                                                                                          |
| ---------------- | --------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pyranda**      | the champion                | the woodpile, then you     | "I was brave! Did you see? Was I brave?" Shy; "hides in its fluffy tail when caught" (`characters.ts`). Apologizes often. vi: "mình"                     |
| **Cindrake**     | the champion                | the soup kitchen, then you | "Small but spicy. Mostly spicy." Big-sibling energy: reheats everyone's tea, wants to fight the sky. vi: "mình"                                          |
| **Lumoth**       | the champion                | flies up at night          | from chapter 5. Keeps Lumiwick company at night. Nobody asked it to                                                                                      |
| **Granny Maple** | Sproutling, Autumn Maple    | her porch                  | "Turns red when the days get short." The village's eldest; ran the lantern festival for sixty years. Calls Pyranda "nhóc", everyone "con"                |
| **Auntie Ladle** | Shellkin, the classic look  | the soup kitchen           | "Slow, steady and very hard to dent." Makes soup. Has made cold soup for weeks and calls it gazpacho, and nothing has dented it                          |
| **Old Bellows**  | Quillpup, Inferno Mane      | the forge                  | "A mane of living fire. Mind the quills." The blacksmith. Its mane is down to a pilot light and it is embarrassed                                        |
| **Zip**          | Quillpup, Rocket Pup        | everywhere, fast           | "Leaves a puff of embers on every sprint." The courier: the only one who can carry a spark, and it runs out before it gets anywhere                      |
| **Puff**         | Quillpup, Dragonling        | wherever Cindrake is       | "Probably a dragon. Definitely a good pup." Cindrake's biggest fan. Practices being spicy. Produces steam                                                |
| **Petal**        | Sproutling, Spring Festival | the Wish Wall              | "Blossoms fall wherever it skips." A festival kid with no festival. Skips anyway                                                                         |
| **Lumiwick**     | the raid boss               | the sky                    | "A smug sky-lantern spirit that just won't come down" (`raid-roster.ts`). Cackles, heckles, shouts because it is far away. Quiet when it lands. vi: "ta" |

## 4. Main quests

Eight in the region. The ones without a stage are walking and talk.

| #   | Quest                       | Steps                                                                                                                                                                                              | Stage | Opens                                   |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------------- |
| 1   | **Sorry, Sorry**            | Walk into Hearthhollow (`reach`). Cindrake is reheating the soup kitchen's teapots one by one (`talk`). A tail is sticking out of the woodpile (`find`). It apologizes. Tussle it (T1)             | T1    | the soup kitchen                        |
| 2   | **Ember Rain**              | Embers fall from the sky into the canyon below the village, hot ones, and two Echoes are standing in it. Go with Cindrake (T2). Cindrake's heat melts wax plug W1 on the way back up               | T2    | the Wax Steps                           |
| 3   | **The Wax Steps**           | Climb with a lantern that keeps going out (`carry`): light it again at each warm candle on the way (`find` ×3). At the Wish Wall, stop: every wish in the village is still hanging there (`reach`) | none  | the Chestnut Grove, the Wish Wall       |
| 4   | **Embers Home**             | Zip can't carry a spark far enough. Pyranda can: in its tail. Carry embers from the lava's edge to the village's cold hearths, while Echoes knock them loose (T4). Light the first hearth          | T4    | wax plug W2 (the first hearth's warmth) |
| 5   | **The Brazier's Ring**      | On the high steps, the old festival ring moves round the flagstones when the wind changes. Hold it alone, against two Echoes who want it (T5)                                                      | T5    | wax plug W3                             |
| 6   | **Finally**                 | Cindrake has wanted a proper tussle all chapter. It asks you (`talk`). Lumiwick drops an ember on the spot. It asks again, at the next step. Another ember (`reach` ×3)                            | none  | the Terrace stair                       |
| 7   | **Ember Dive at the Stair** | An Echo Captain of Cindrake holds the stair with Lumiwick's own dive (T7)                                                                                                                          | T7    | the Sky Terrace                         |
| 8   | **Come Down**               | Go up. Lumiwick (T8), then the closing comic                                                                                                                                                       | T8    | chapter 7 on the world map              |

## 5. Side quests

Four. Each tells one piece of the Peaks' past and pays 30 coins and 20 XP
once, plus its page and, where it has one, its side stage's first clear.

### 1. The Cold Forge (errand) · from Old Bellows

- **Starts:** after main quest 4. The forge has been cold since the Hum
  slipped. Old Bellows' mane can't light it; a coal from a lit hearth
  could, if it got there warm.
- **Steps:** (1) Take a coal from the first lit hearth (`carry`). (2) Run
  it to the forge along the village's lane, which the Peaks' kids have set
  with hurdles (the Plaza's dash track and hurdles,
  `packages/shared/src/plaza.ts`: a hurdle you don't jump trips you). The
  coal cools over 20 s; a trip costs 4. (3) Drop it in the forge. The
  bellows breathe, and the anvil rings.
- **Tells:** the forge's bellows used to keep time with the Hum: in, out,
  on its beat. Since it slipped, they breathe "like somebody who forgot the
  words to a song". When the forge is lit and the Hum is right, the anvil
  rings the Peaks' own note.
- **Pays:** 30 coins, 20 XP, the page **"The Bellows"**, and the forge's
  wick charm (c4).

### 2. Unsent Wishes (side stage S1) · from Granny Maple

- **Starts:** after main quest 2. A year of wishes hangs on the Wish Wall
  in paper lanterns, unsent: the festival sends them up with Lumiwick, and
  Lumiwick won't come down to take them.
- **Steps:** (1) Hear Granny Maple: the wishes will spoil if they hang
  another month. (2) Take them down, three lanterns at a time, to the
  festival kiosk (`carry` ×3). (3) The lanterns glow when moved, and every
  off-key Echo on the slope comes for the light. Clear them (S1).
- **Tells:** every year the village writes wishes, folds them into
  lanterns, and Lumiwick carries them higher than any lantern can fly. It
  has never read one. The oldest wish on the wall, in small, careful
  letters, is Pyranda's, from when it was little: "Wish I was brave."
- **Pays:** 30 coins, 20 XP, the page **"Wishes"**, and S1's first clear.

### 3. Petal's Lantern (errand) · from Petal

- **Starts:** after main quest 3. Petal made a festival lantern anyway,
  and the wind took it into the top of a chestnut tree.
- **Steps:** (1) Find the tree (it is the one with a lantern in it). (2)
  Ride the springy moss at its foot (a bounce pad) to the branch. (3) Bring
  the lantern down. Petal skips; blossoms fall.
- **Tells:** what the festival is for. Lumiwick wasn't always smug. It
  used to come down at the end of every festival, sit on the festival pole
  with the kids, and tell them how the world looks from up there. Granny
  Maple remembers a year it came down so slowly the kids fell asleep
  waiting. "It's never been in a hurry to land. This year it just… didn't."
- **Pays:** 30 coins, 20 XP, the page **"The Festival"**, and the
  grove's wick charm (c3).

### 4. Forty-Seven Chestnuts (side stage S2) · from Pyranda

- **Starts:** after main quest 4. Pyranda counts its chestnuts when it is
  nervous ("Chestnut count: 47. Battle snacks secured.", its Lobby line).
  Today it counts forty-six.
- **Steps:** (1) Count them with it, twice (forty-six, forty-six). (2)
  Puff the Dragonling has steam coming out of its ears and won't meet your
  eye. It didn't eat it. It tried to roast it and it rolled into the grove.
  (3) In the grove, three Echoes of Pyranda are playing with it, lobbing
  chestnuts at each other. Get it back (S2). Then find Pyranda's old
  hiding place, the hollow trunk, where the forty-seventh rolled.
- **Tells:** Pyranda came to Hearthhollow small and scared of everything.
  Granny Maple gave it one roasted chestnut every day it was brave, and it
  has kept count ever since. It has been brave forty-seven times that it
  is sure of.
- **Pays:** 30 coins, 20 XP, the page **"Forty-Seven"**, friendship with
  Pyranda, and S2's first clear.

## 6. Collectibles: eight wick charms

Little braided wicks, each tied in a knot: Lumiwick drops one every
festival, for luck, and the village hides them. Found by eye: as you come
near, a tiny flame on the charm fades in and sways, and fades out as you
go (no blink), with a soft crackle that rises as you get closer. All
eight give the page **"Wick Charms"** and 60 coins.

| #   | Where                                                                                      |
| --- | ------------------------------------------------------------------------------------------ |
| c1  | In the woodpile where Pyranda hid, under the top log                                       |
| c2  | On the roof of the last house in Hearthhollow, reached by a dash-jump from the rain barrel |
| c3  | In the chestnut tree with Petal's lantern (side quest 3)                                   |
| c4  | In the forge's ash, once it is lit (side quest 1)                                          |
| c5  | In a candle formation on the Wax Steps, the only candle still warm                         |
| c6  | Behind the oldest lantern on the Wish Wall                                                 |
| c7  | On the Terrace stair's last pier, in an empty brazier                                      |
| c8  | Inside the hollow trunk, with the forty-seventh chestnut (side quest 4)                    |

## 7. The stages

Eight, twenty-four stars. Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`); waves and the elite use the Spire's court
in its zone 6 look. One stage is one on one (T1). Rules are this chapter's
share of the budget in [02-chapters.md](02-chapters.md): **rockfall** (as
ember rain), **Orb Rush** and **Crown Chase**.

| Stage | Name                        | Kind   | Court                    | The fight                                                                                                                                      | Rule                                                                                     | ★ 2 (skill)                   | ★ 3 (story)                                                   |
| ----- | --------------------------- | ------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------- |
| T1    | Sorry, Sorry                | duel   | Sandstorm Canyon         | Pyranda (Normal), first to two rounds; it apologizes on every hit, in the callout row                                                          | none                                                                                     | Win a round above half health | Win a round without being hit by Chestnut Mortar              |
| T2    | Ember Rain                  | teams  | Sandstorm Canyon         | You and Cindrake against Echoes of Pyranda and Lumoth (Normal), first to two rounds, while embers fall                                         | **Rockfall** as ember rain (Meteor Mayhem: one every 3.2 s, shown 1.3 s before it lands) | Cindrake never goes down      | Never be hit by an ember                                      |
| T4    | Embers Home                 | teams  | Crystal Hollow           | You and Pyranda against Echoes of Cindrake and Lumoth (Normal), first to two rounds: carry embers to your hearth                               | **Orb Rush** ("Grab gems and carry them to your goal; bank 5 to win the round")          | Win both rounds               | In one round, bank three embers yourself without dropping one |
| T5    | The Brazier's Ring (lesson) | ffa    | Sky Terrace              | You and Echoes of Lumoth and Cindrake (Normal), each after the ring as it moves; first to two rounds                                           | **Crown Chase** (the ring moves every 15 s; hold it uncontested for 18 s)                | Win in under 1:40             | Win every round on the ring, none by knockouts                |
| T7    | Ember Dive at the Stair     | elite  | the Spire's zone 6 court | Echo Captain Cindrake, who borrows Lumiwick's ember dive, and its escort, an Echo of Pyranda (Normal): the Spire's floor 55, "The Diving Ring" | the captain's **ember dive**                                                             | Never be hit by an ember dive | Hit the captain within 2 s of its landing, three times        |
| T8    | Come Down                   | keeper | Sky Terrace              | Lumiwick, with Pyranda and Cindrake beside you, then "A Place to Land" (section 8)                                                             | the raid, `story` variant                                                                | Light four braziers yourself  | Ground Lumiwick fast, three times (the raid's own feat)       |
| S1    | Unsent Wishes               | waves  | the Spire's zone 6 court | Three waves drawn to the moving lanterns: two, two, then three (Normal, the last at Hard)                                                      | none                                                                                     | Never go down                 | Win without your ultimate                                     |
| S2    | Forty-Seven Chestnuts       | ffa    | Sandstorm Canyon         | Four-way: you and three Echoes of Pyranda (Normal), first to two rounds                                                                        | none                                                                                     | Win both rounds               | Win a round hit by nine chestnuts or fewer                    |

Notes:

- **The lesson stage is T5.** The ring moves and you hold it with no one to
  share it. The third star asks for the ring and not the knockout, because
  in the phase there is nobody to knock out: standing your ground is the
  whole job.
- **T2 and Cindrake.** Its star is about a friend who won't stop shouting at
  the sky long enough to look where it's standing.
- **T4's bots** need Orb Rush's hint (R3). The gems are drawn as embers in
  this stage only (a look, not a rule).
- **T5** plays Crown Chase with only its own rule: the arcade event's Quick
  match and Orb rain stay out, as in chapter 1's T7. It needs four points
  round the Terrace's ritual circle as court data (R5).
- **T7's dive:** "the captain locks a red lane through you and dives down
  it: step out of the lane before it goes" (`SPIRE_ELITE_MECHANICS.dive`).
  The third star is the counter: it is open where it lands. Lumiwick is too.
- **T8's stars** use counts the raid already keeps: braziers each raider lit
  (`contributions[id].pillars`) and its feat, three quick groundings
  (`quickGroundings`, `raid-emberwing.ts`).
- **S2** is a snowball fight with chestnuts: three mortars, no cover, and
  your count against the best counter in the Peaks. Nine is a guess, to be
  measured.
- **Mirror matches.** Walking in as Pyranda into T1 gets the twin line: "Oh!
  You're me. Sorry. Sorry for both of us."
- **Encore:** every bot at Hard; Lumiwick at the party rule's Encore setting
  (a party of two people's health and rhythm, no self-revive: 04-systems.md,
  section 3a). S1's last wave is already Hard; its Encore makes every wave
  Hard. No coins; the chapter's eight Encores ring its stamp.
- Picking a fighter: the pick room, as for any match. Pets come along and
  their powers work, as in every fight where no enemy is a person
  (docs/pets.md).

## 8. T8: Lumiwick, and "A Place to Land"

### The fight before it

Lumiwick's raid as players know it ("Light three braziers at once"; "Light
all three braziers together to pull it out of the sky",
`packages/shared/src/raid-roster.ts`), made a story stage.

- **Its three chapters keep their names and lessons**, with less health
  so the stage runs three to four minutes: **Takeoff** (vi Cất Cánh),
  "Sidestep dives. Jump the expanding flame ring."; **High Flight** (Bay
  Cao), "Light all three braziers together to ground Lumiwick."; **Blazing
  Sky** (Trời Rực Lửa), "Ground it twice to keep the heart open." (the
  raid's chapter lines, `apps/client/src/i18n/areas/raid/data-en.ts`,
  `data-vi.ts`). No rites; a chapter change is a line in the callout row.
- **The party rule** (04-systems.md, section 3a): Lumiwick's health,
  rhythm and pressure are a party of one person's, with its self-revive;
  it targets an ally about a third as often as you; an ally at 0 health
  sits dizzy for 6 s and stands up at half health; the allies' damage is
  scaled down. The braziers burn for the solo lifetime
  (`brazierLifetime(1, phase, peril)`: 12 s, or 11 s at peril 3 and up;
  the raid's line says "solo flames last 11 seconds",
  `packages/shared/src/raid-emberwing.ts`),
  because the rule reads people and the party is one person; with three
  bodies to light them, that is generous on purpose: the fight's braziers
  teach where they are, and the phase is where holding them together is
  hard.
- **The allies: Pyranda and Cindrake.** Both have a trick against
  Lumiwick (`RAID_BOSS_PERKS.emberwing`, `packages/shared/src/raid.ts`),
  cast on cue with one callout line each:
  - Pyranda, **Chestnut Mortar**: "Lights a brazier it lands on." Cue: a
    brazier left unlit while Lumiwick rains embers on it (the raid's
    "Lumiwick rains fire on the last one"). Line: "Special delivery!
    Sorry!" (vi: "Giao hàng tận nơi! Xin lỗi nha!"), from its own
    `quips.pyranda.chestnuts`, "Chestnut Mortar! Special delivery!".
  - Cindrake, **Heat Cracks**: "Your heat lights any brazier it touches."
    Cue: Cindrake standing on its brazier when the others are lit. Line:
    "Brazier? Lit. Obviously." (vi: "Lư lửa hả? Thắp rồi. Dĩ nhiên.").
  - Lumoth also has a trick against Lumiwick (Wing Dust, "full damage to
    an airborne Lumiwick"), but it is chapter 6's kin and cameo, not an
    ally: it is in the comic.
- **What the fight teaches, and keeps:** sidestep the dive's locked lane
  and keep out of its burning trail; jump the expanding flame ring; step
  between falling embers; dash toward Lumiwick to resist its gust; spread
  out from heat marks; **light all three braziers together** to ground it,
  and hit its heart while it is down. In this fight, with three of you,
  the braziers are lit by being in three places at once: the raid's own
  teamwork ("Being in several places at once", 01-world-bible.md).

**The Keeper's story AI** (04-systems.md, section 3a). On main the
stand-ins walk out of a heat mark aimed at someone else, step sideways out
of a dive's lane, jump a flame ring as it reaches them, and, while
Lumiwick is airborne, each claim a different unlit brazier and go to it
(`botHint`, `brazierTargets`, `apps/server/src/raid-emberwing.ts`). New
for the story:

| Behavior                                                                                          | Exists on main?                   |
| ------------------------------------------------------------------------------------------------- | --------------------------------- |
| Step out of dive lanes; jump flame rings; leave others' heat marks                                | yes (`botHint`)                   |
| Claim a brazier each while it flies                                                               | yes (`brazierTargets`)            |
| **Keep to the player's choice:** take the braziers the player isn't standing on or walking to     | new (a change to the claim order) |
| Pyranda's Chestnut Mortar and Cindrake's Heat Cracks on their cues, with their lines              | new (scripted casts)              |
| Phase: each walks to its own ring and holds it; Pyranda plays its shaking idle; Cindrake's cheers | new                               |

### The story phase: "A Place to Land" (split up)

The whole story has asked you to gather: under a meteor, onto an island,
into a lantern's light, after a dreamer's feet, along a beam. This one
asks you to stand apart.

1. **The gale.** At 5% health (damage stops there), Lumiwick tears free
   of the ground and climbs, higher than any dive, cackling. Its bar reads
   **Flickering** (vi: **Chập Chờn**): its flame is guttering, and it is
   laughing louder to cover it. A gale off its wings snuffs all three
   braziers at once (the raid's Hot Gust, its 470 px reach turned on the
   braziers). It can't be hit. The callout line: "It won't land unless
   there's somewhere to land." (vi: "Nó không đáp nếu chẳng có chỗ đáp.")
2. **Three rings.** The braziers' rings glow on the floor, at the raid's
   three points. They relight only while **all three are held at once**,
   Lumiwick's own rule turned round. There are three of you. Stand in one:
   the allies take the other two, as they have all fight (Cindrake the
   nearer, Pyranda the farther, alone, shaking). Hold all three together
   for a count of 12 s. The flames grow as the count runs: small, then
   tall, then a column of light the height of the Terrace's piers.
3. **What pushes back,** each of you alone in a ring:
   - **Ember rain** (the raid's own: 1.2 s warning, 48 px circles) falls
     inside each ring. Step between the embers without stepping out.
   - **The gale**, every 5 s, with the raid's 1.1 s wind-up: it pushes
     everyone outward 220 px unless you walk into it (toward Lumiwick, as
     the raid teaches, "dash toward the boss to resist Hot Gust"). Walk
     into it and stay in your ring.
   - Pyranda's ring gets the most rain, because it is farthest. It shakes
     and holds. Cindrake, who can't help it from its own ring, does the
     only thing left: it cheers. "Tail up! You've got it!" (vi: "Dựng đuôi
     lên! Bạn làm được mà!"). Cindrake has wanted to fight all chapter;
     here it learns that cheering is a job too.
4. **How it is lost.** Any ring empty for 3 s and all three braziers
   gutter. The phase starts again at once from step 2, never the fight's
   start, with Cindrake's line: "Again. I'm not even warm yet." (vi: "Lại
   nào. Mình còn chưa ấm người nữa."). The allies' rings can't empty:
   they are scripted to hold (Pyranda shakes, and stays). After a third
   miss it eases: the embers' warning grows to 1.8 s and the gale comes
   every 7 s.
5. **How it ends.** The count runs out; three columns of fire stand round
   the terrace's ritual circle, and the space between them is warm and
   still. Lumiwick stops laughing. It comes down of its own accord, very
   slowly, past the piers, past Cindrake, past you, and nobody strikes
   the open heart. It lands in Pyranda's tail, for one breath (the
   comic takes it back up). The stage ends on
   **"Lumiwick lands."** (vi: **"Lumiwick đáp xuống."**), not "defeated!".

**Why it works.** All fight the three braziers have been a trap: light
them together, it falls, you hit its heart. At the end the same three
fires, held the same way, are a place to land, and the heart is open and
nobody touches it. A lantern believes it comes down only when it has gone
out; this one comes down lit. And the move the whole story has drilled,
gather, is the one it must not do: each of you alone, in your own ring,
trusting the others to hold theirs. The lesson stage taught you to hold a
moving ring alone; here the others are holding theirs, and you can see
them, and can't help.

**What it needs.** The raid's braziers and rings as they are (points,
radius 65, the light rule), with a phase rule: relight only while all
three are occupied, a 12 s shared count, a 3 s empty-ring timer. The
"holding" state's variant for a Keeper that flies and can't be hit, with
two of its attacks kept (ember rain inside the rings; the gust on a fixed
5 s clock). Ally holds and Pyranda's shaking idle (the rig's idle with a
small tremble, no new pose). Cindrake's cheer line on Pyranda's ring's
heaviest rain. The landing: Lumiwick's descent, scripted, onto Pyranda's
spot.

**Effects.** Nothing new where the raid's own will do: the embers, the
gust, the braziers' flames. The flames grow with an alpha and scale ramp
over the 12 s, never a jump; the guttering is a fade down over 0.6 s.
Lumiwick's descent is slow (4 s). Nothing flashes. Reduce motion: no
shake; the flames' growth is three still steps with fades; the descent is
a fade from high to landed.

**Encore:** the fight at the health and rhythm of a party of two people,
without the self-revive; in the phase, the gale every 4 s and the embers'
warning at the raid's 1.2 s even after misses.

## 9. The hunt, the mystery and the cliffhanger

- **Lumiwick's fear, and what it knows:** a lantern only comes down when it
  has gone out. Its flame flickered when the Hum slipped, so it stayed up
  and laughed. And from up there it has seen where the wrong note hides, and
  won't say: it has heard what the party means to do with it.
- **The questions** ([02-chapters.md](02-chapters.md), "The mystery
  thread"):
  - **Answered:** chapter 5's short loop, _who sees everything from up
    there?_ Panel 3, Auntie Ladle: "That's Lumiwick. It sees the whole world
    from up there."
  - **Kept alive:** M5, what the wrong note is (panel 7, Lumoth: Lumiwick
    "just watches one spot"; panel 12, the clue); M4, what Mystowl knows
    (panel 15: "Neither will the owl.").
  - **Answered in part:** M2, where it comes from (panel 16: "…Under where
    you started."). It is the first and only time the season names the
    place, and only the player hears it.
  - **Opened:** **M6**, why Lumiwick won't let them snuff it, and the short
    loop to chapter 7, _the storm_ (both in panel 18).
- **The clue,** said once, by Lumiwick (panel 12): "I saw where it hides.
  I'm not telling you. You'll snuff it." (vi: "Ta thấy chỗ nó trốn rồi. Ta
  không nói đâu. Tụi bây sẽ dập tắt nó."). It fits the culprit reading: a
  Keeper is covering for something, which is what you do for a culprit. The
  World Notebook's "Clues" page keeps it, and "Under where you started".
- **What the party believes at the end:** the wrong note is real, and a
  Keeper is hiding it from them. **Who wants to fight it:** Cindrake,
  loudly, with Tidefin, Wombolder and Halcyra from before. Pyranda doesn't.
  And the player knows something nobody else in the party does.
- **The hunted** (panel 7, for the player only): inside one paper lantern on
  the Wish Wall, among a year of wishes, a tiny high _mm~_, and it stops
  when Cindrake stamps past. Nobody turns round.
- **In the dark** (panel 17a): the note comes down to it, and it doesn't try
  it. It only listens. The one who sang in chapter 2 has stopped singing.
- **The moment:** Lumiwick comes down of its own accord, slowly, and lands
  in Pyranda's tail (panel 13); and then the whole village sends it back up,
  and every cold lantern on the slope lights from it (panel 17).
- **The rise:** at the start, the hunt has a name for who saw it: the one up
  high. At the end a Keeper refuses to help snuff it, tells the player where
  it is, and asks one of you not to let the others. The hunt has split the
  party, and the split runs through you.
- **The Plaza after** ([02-chapters.md](02-chapters.md), "The hunt"): the
  fountain gets Lumiwick's orange jet back; Zip turns up as a Plaza courier
  and runs laps. On the world map the Spire flickers (a slow alpha dip every
  few seconds, never a blink), and the finale's region, still locked, shows
  a "?" in cream, in no Keeper's color.
- **The cliffhanger:** panel 18. Late, Lumiwick lets itself down the string
  until it is level with Pyranda, and says, so quietly its bubble is small:
  "Don't let them snuff it." Pyranda looks at Cindrake, who is boxing its
  own shadow. Behind all of them the north goes black. Then the next-chapter
  card.

## 10. The comic, panel by panel

A **motion comic** with the game's real rigs ([07-chapter-template.md](07-chapter-template.md),
section 10; [04-systems.md](04-systems.md), section 4). Poses and moods are
the rig's own (`AnimationState`, `apps/client/src/animation/controller.ts`;
`Mood`, `apps/client/src/creature-design.ts`). "You" is your own champion
in your own skin. Lines marked † are the champion's own Lobby lines, word
for word (`apps/client/src/i18n/areas/quips/en.ts`, `vi.ts`), with their
keys. Depth layers come from the Sky Terrace's art (`world-art/sky-terrace.ts`:
basalt, candle niches, offering urns, lava rivers, obsidian spires,
wax-drip candles, drifting smoke). Always dusk: the light is low and warm
from the lava below, the sky deep orange going to crimson.

**Lumiwick's voice from far away:** its bubbles while it is high up have a
long, thin tail that runs off the top of the panel, and its words are set a
size larger. When it lands (panel 14 on) its bubbles are the ordinary size,
and small in panel 18.

### Previously

#### Panel 0 · chapter 5's panel 17, still · 3 s

Draw: the last chapter's cliffhanger frame as it ended: the Plaza at night,
the last of a soap-bubble pop by the fountain, the jets low.
Motion: a slow fade in (0.6 s), nothing else. 0.8 s: the caption. Sound:
water, a little uneven.
EN: _Caption:_ Last time: Prismell showed its gray. Then you met yourself, and popped.
VI: _Chú thích:_ Lần trước: Prismell khoe màu xám. Rồi bạn gặp chính bạn, cái bụp.

### Opening (before T1)

#### Panel 1 · establishing · low angle, from the road in · 5 s

Draw: Candlewax Peaks at dusk, from the bottom of the slope. Far: the Sky
Terrace on the summit, black against an orange sky, its braziers dark;
higher still, one small lantern-light in the sky, alone: Lumiwick. Middle:
Hearthhollow's nine stone houses climbing the slope, chimneys cold, the
festival's bare poles, the Wax Steps zigzagging up between candle
formations. Near: a cold offering urn, left, with a spider web on it.
Motion: camera tilts slowly up from the village to the summit and on to
the small light (5 s, easing out); the near urn slides away fastest.
3.0 s: from the light, small and far, lettered **hah-hah-hah**, cream
with an orange shadow, drifting down and fading. Caption at 1.0 s. Shake:
none. Sound: wind on rock; a far cackle.
EN: _Caption:_ Candlewax Peaks. Every hearth is cold. Something up there is laughing.
VI: _Chú thích:_ Núi Sáp Nến. Bếp nhà nào cũng lạnh. Có gì đó trên kia đang cười.

#### Panel 2 · medium · eye level · 4 s

Draw: the soup kitchen. Cindrake at the counter, crest flaring, holding a
teapot in both paws and glowing it warm; a row of cold teapots waiting.
Auntie Ladle (a Shellkin in the classic look) behind the counter ladling cold soup, happy
anyway. Puff the Dragonling at Cindrake's feet, puffing out its cheeks,
producing only steam. You at the door, right. Far: a cold hearth; middle:
the counter; near: a steaming teapot, bottom left.
Motion: camera holds, then pans left to right along the teapots to you
(4 s). 0.4 s: Cindrake plays skill1 (Crest Flare: a warm glow, not an
attack). Bubbles at 0.8 s (Cindrake) and 2.4 s (Ladle). 3.2 s: Puff puffs;
lettered **pff**, tiny. Shake: none. Sound: a kettle starting to sing.
EN: **Cindrake:** Need your tea reheated? I got you. † (`quips.cindrake.tea`)
<br> **Auntie Ladle:** The soup's cold too, dear. I'm calling it gazpacho.
VI: **Cindrake:** Trà nguội hả? Đưa đây mình hâm cho. † <br> **Dì Ladle:** Súp
cũng nguội luôn nè con. Dì gọi nó là súp lạnh kiểu Tây.

#### Panel 3 · wide · very low angle · 6.5 s

Draw: the soup kitchen's doorstep, looking straight up between the chimneys.
Lumiwick, high and small, in its roster orange (`#ff8a4f`), leaning over the
edge of the sky to shout down, grinning. Auntie Ladle in the door with her
ladle, looking up, unbothered. Cindrake in the square, fists up (focus mood),
its cracks glowing. You beside it. Far: the sky and Lumiwick; middle: the
chimneys framing it, and Ladle; near: Cindrake's crest, bottom.
Motion: camera holds on the sky, then tilts down to Cindrake (2 s, from
2.0 s). Bubbles at 0.4 s (with the long tail off the top), 2.0 s (Ladle),
and 4.8 s (Cindrake). 4.4 s: Cindrake's cracks brighten (an alpha ramp).
Shake: none. Sound: the cackle, close enough now to hear the words.
EN: **Lumiwick:** HAH! Come up and get me! Oh wait. You can't! <br> **Auntie
Ladle:** That's Lumiwick. It sees the whole world from up there. <br>
**Auntie Ladle:** Went up the night the Hum slipped. Still up. <br>
**Cindrake:** I'm going to fight the sky.
VI: **Lumiwick:** HA! Lên đây mà bắt nè! À quên. Tụi bây đâu có lên được! <br>
**Dì Ladle:** Lumiwick đó con. Từ trên đó nó thấy hết cả thế gian. <br> **Dì
Ladle:** Cái đêm Tiếng Ngân lệch tông là nó bay lên. Tới giờ chưa xuống. <br>
**Cindrake:** Mình sẽ uýnh nhau với bầu trời.

#### Panel 4 · close · eye level · 4 s

Draw: the woodpile by the first house. A big red-panda tail is sticking
out of it, its fire-tip glowing like a night-light. Then Pyranda's face,
peeking out from inside its own tail, hurt mood (shy, not hurt). You, half in
frame at the left edge, leaning in mid-poke (a rig has no separate paw
to draw alone). Cindrake behind you, out of focus. Far: the village square, cold chimneys; middle: the woodpile and the tail; near: you, half in frame, left. Light: dusk from the lava below, orange on the tail's fire-tip.
Motion: camera holds on the tail (1.5 s); 1.2 s: you poke (basic, small);
1.5 s: the tail curls and Pyranda's face appears (blink, then hurt mood).
Bubbles at 1.8 s (Pyranda), 2.8 s (Cindrake), 3.4 s (Pyranda). Shake:
none. Sound: a squeak; logs settling.
EN: **Pyranda:** Hiding in my tail. You saw nothing. † (`quips.pyranda.hide`)
<br> **Cindrake:** That's Pyranda. Tussle it. It loves that. <br>
**Pyranda:** I d-do. Sorry. Sorry in advance.
VI: **Pyranda:** Mình núp vô đuôi xíu. Bạn hổng thấy gì hết. † <br>
**Cindrake:** Pyranda đó. Vờn với nó đi. Nó khoái lắm. <br> **Pyranda:**
Đ-đúng á. Xin lỗi. Xin lỗi trước nha.

### Along the way

#### Panel 5 · medium · eye level · 3.5 s (after T1)

Draw: Pyranda sitting in the canyon's sand, dizzy (stars, a grin), tail
fluffed up huge. It looks up at you, and the grin gets bigger. You
standing, a paw out to help it up (wave). Far: the canyon walls; middle:
the two of you; near: a rock, right.
Motion: camera pushes in slowly on Pyranda (3.5 s). 0.4 s: you play wave.
1.0 s: mood dizzy → happy. Bubble at 1.2 s. Shake: none. Sound: wind in
the canyon; a happy squeak.
EN: **Pyranda:** I was brave! Did you see? Was I brave? † (`quips.pyranda.brave`)
VI: **Pyranda:** Nãy mình gan dữ chưa? Bạn thấy hông? †

#### Panel 5a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, Pyranda looking up, hopeful.
Motion: camera holds. The two choices fade in one after the other as ink
blocks; the chosen one turns cream. Then Pyranda's bubble. Sound: none.
EN: ▸ Very brave. <br> ▸ You said sorry eleven times. <br> **Pyranda:**
Twelve. I counted. Sorry.
VI: ▸ Gan lắm luôn. <br> ▸ Bạn xin lỗi mười một lần á. <br> **Pyranda:**
Mười hai. Mình có đếm. Xin lỗi.

#### Panel 6 · wide · low angle · 4 s (after T2)

Draw: the canyon at dusk, embers still drifting down out of the sky and
going out on the sand. Cindrake at center on a rock, shaking a fist at the
sky; Lumiwick a small light above. Pyranda behind Cindrake, not looking up
at Lumiwick but at the ground where the embers land, thinking. You at
right. Far: the sky with Lumiwick; middle: Cindrake on its rock; near:
an ember going out on the sand, bottom left, fading.
Motion: camera holds wide, then pushes in a little on Pyranda (4 s).
Bubbles at 0.5 s (Cindrake), 1.4 s (Lumiwick), 2.2 s (Cindrake), 3.2 s
(Pyranda, small). Shake: none. Sound: embers hissing out.
EN: **Cindrake:** Come down and say that! <br> **Lumiwick:** NO THANK YOU!
<br> **Cindrake:** Okay. Rude. <br> **Pyranda:** It's not looking at us. It's
looking past us.
VI: **Cindrake:** Ngon thì xuống đây nói! <br> **Lumiwick:** KHỎI NHA TỤI BÂY! <br>
**Cindrake:** Ờ. Bất lịch sự. <br> **Pyranda:** Nó hổng nhìn tụi mình.
Nó nhìn xa hơn kìa.

#### Panel 7 · wide, then medium · slightly low · 9 s

Draw: first, night on the Wish Wall: a cliff hung with hundreds of paper
lanterns, unlit, a wish folded in each. High beyond them the small light in
the sky, and a smaller one, Lumoth, flying up toward it. Cindrake climbing
past along the bottom, lantern in paw, small. Then dawn, the same wall:
Lumoth back, slumped against its foot, sleepy (dizzy mood, the sleepy kind),
you and Pyranda beside it. Far: the sky; middle: the wall; near: one lantern
hanging close to the camera, right.
Motion: camera holds on the near lantern (1.5 s), then follows Lumoth up
(2.5 s). 0.5 s: from inside the near lantern, small, cream and very high,
**mm~**; 1.2 s: Cindrake stamps past below, and it cuts off. The lantern
sways a little. 2.4 s: the caption. 4.6 s: the light turns to dawn (a 0.8 s
cross-fade). Bubbles at 5.6 s and 7.2 s. Shake: none. Sound: paper rustling;
a tiny hum, stopping; wings; then a yawn.
EN: _Caption:_ Every night, one small light flew up to keep it company. <br>
**Lumoth:** It doesn't laugh at night. It just watches one spot. <br>
**Lumoth:** I asked what's there. It hummed at me till I left.
VI: _Chú thích:_ Đêm nào cũng có một đốm sáng nhỏ bay lên làm bạn với nó. <br>
**Lumoth:** Ban đêm nó hổng cười đâu. Nó cứ ngó hoài một chỗ. <br>
**Lumoth:** Mình hỏi ở đó có gì. Nó ngân nga cho tới lúc mình về luôn.

#### Panel 7a · medium · eye level · 4 s (S1's own stop, after T2)

Draw: Granny Maple (Sproutling, Autumn Maple) in a rocking chair at the foot
of the Wish Wall. One lantern lower than the rest, very old.
Motion: camera holds. Bubbles at 0.4 s and 2.0 s. Sound: a chair's creak.
EN: **Granny Maple:** A year of wishes, and nobody to carry them up. <br>
**Granny Maple:** Move them gently. The Echoes like anything that glows.
VI: **Bà Maple:** Điều ước của cả năm trời, mà chẳng có ai chở lên. <br> **Bà
Maple:** Dời nhẹ tay nha con. Cái gì phát sáng là tụi Echo nó mê.

#### Panel 8 · wide · eye level · 4.5 s (after T4)

Draw: the village square at dusk, the first hearth lit: warm light pours
out of an open door, smoke from its chimney, residents coming out of
their houses toward it. Pyranda at center, its tail held high, the last
ember still glowing in its fluff. Cindrake beside it, impressed. Auntie
Ladle in the door with a bowl that steams. You right. Far: the slope with
wax plug W2 melting and sliding (a slow sag); middle: the square; near:
Zip, blurred, sprinting past the bottom of the frame.
Motion: camera holds, then pulls out (4.5 s) to show doors opening.
0.3 s: the hearth's light fades up. Bubbles at 1.0 s (Cindrake), 2.2 s
(Pyranda). 3.0 s: lettered **fwoosh**, soft, as the hearth catches.
Shake: none. Sound: a fire catching; a door; a cheer.
EN: **Cindrake:** Tail-carry. That's iconic. <br> **Pyranda:** My tail is a
night-light. Very handy. † (`quips.pyranda.tailLight`)
VI: **Cindrake:** Chở bằng đuôi. Đỉnh thiệt. <br> **Pyranda:** Đuôi mình là
đèn ngủ. Tiện xỉu luôn. †

#### Panel 8a · close · eye level · 4 s (S2's own stop, after T4)

Draw: Pyranda in the grove, chestnuts in rows in front of it. Puff the
Dragonling behind it, looking anywhere else, steam at its ears.
Motion: camera holds. Bubbles at 0.4 s, 1.8 s and 3.0 s. Sound: a nut
rolling, far off.
EN: **Pyranda:** Forty-four. Forty-five. Forty-six. <br> **Pyranda:**
F-forty-six? <br> **Puff:** I only wanted to roast it.
VI: **Pyranda:** Bốn mươi bốn. Bốn mươi lăm. Bốn mươi sáu. <br> **Pyranda:**
B-bốn mươi sáu? <br> **Puff:** Em chỉ tính nướng nó thôi mà.

#### Panel 9 · medium · high angle · 6 s (after T5)

Draw: the high steps' old festival ring, empty now, the flagstones in a
circle. Pyranda standing in the middle of it by itself, tail wrapped tight,
eyes shut (hurt mood, holding). You and Cindrake outside the ring, watching.
Far: the Terrace stair above; middle: Pyranda in the ring; near: the ring's
carved rim, bottom.
Motion: camera holds high, then pushes down slowly (6 s). Bubbles at 0.4 s,
2.2 s and 4.6 s; 3.6 s: Pyranda bolts out of the ring and behind you (dash).
Shake: none. Sound: wind over the steps.
EN: **Pyranda:** You stood here all alone? Let me t-try. One. Two… <br>
**Pyranda:** …Nine. I d-did nine. I didn't like any of them. <br>
**Cindrake:** But you did nine.
VI: **Pyranda:** Nãy bạn đứng đây một mình đó hả? Để mình th-thử. Một. Hai…
<br> **Pyranda:** …Chín. Được ch-chín giây. Hổng thích giây nào hết. <br>
**Cindrake:** Nhưng được chín giây lận.

#### Panel 10 · medium · eye level · 7 s (after T7)

Draw: the Terrace stair. A soap-bubble ring fading where the Echo Captain
was. Cindrake sitting on the step beside it (sit), crest low and happy.
Pyranda next to it, looking up at the small light, serious for once (focus
mood). You between them. Far: the sky; middle: the three of you; near: the
bubble's last ring.
Motion: camera holds on Cindrake (2.5 s), then pans to Pyranda (1.5 s).
Bubbles at 0.4 s, 1.6 s, 3.4 s and 4.8 s. Shake: none. Sound: a soft pop;
wind.
EN: **Cindrake:** Finally. A proper tussle. <br> **Cindrake:** …It was me,
though. <br> **Pyranda:** It's not smug, you know. I know that laugh. <br>
**Pyranda:** It's the one you do so nobody asks.
VI: **Cindrake:** Cuối cùng cũng được vờn một trận ra trò. <br>
**Cindrake:** …Mà là với chính mình. <br> **Pyranda:** Nó hổng có kiêu đâu.
Mình biết kiểu cười đó. <br> **Pyranda:** Cười vậy là để khỏi ai hỏi han.

### The Keeper

#### Panel 11 · wide, full-width panel · low angle · 4.5 s

Draw: the Sky Terrace at the top of the stair, its basalt slabs and its
three cold braziers on their piers. Lumiwick swoops down for the first
time in the chapter, huge now that it is close: a smug sky-lantern spirit
in its orange, flame high, wings of paper and heat, cackling, upside down
for a moment over the party. You, Pyranda and Cindrake on the top step,
small. Far: the volcanic field and lava rivers far below the parapet;
middle: Lumiwick; near: the stair's last pier, left, with an empty
brazier.
Motion: camera pulls back as Lumiwick swoops past it (1.5 s, fast), then
holds. 0.3 s: Lumiwick plays dash, then idle in the air. 0.5 s: lettered
**WHOOSH** lands, cream with an orange shadow; light shake. Bubbles at
1.8 s and 3.0 s. Sound: a rush of hot air; the cackle, right overhead.
EN: **Lumiwick:** HAH! Look at you, all the way up here! <br> **Lumiwick:**
What for? Soup?
VI: **Lumiwick:** HA! Coi tụi bây kìa, leo tận lên đây! <br> **Lumiwick:**
Chi vậy? Xin súp hả?

#### Panel 12 · medium, then close · eye level · 6.5 s · the clue

Draw: Lumiwick hovering a little lower, at the party's eye level for the
first time, still grinning, but its flame is guttering at the top (a
small, unsteady flicker drawn as a fade, never a blink). Cindrake front
left, fists up; Pyranda behind Cindrake, then stepping out from behind
it. Then close on Lumiwick's face as Pyranda speaks. Far: the volcanic field below the parapet, lava rivers; middle: Lumiwick and the party; near: the stair's last pier, right. Light: Lumiwick's own guttering flame, warm, unsteady; faces: Lumiwick happy (a grin, thin), Cindrake focus, Pyranda hurt (shy), then focus as it steps out.
Motion: camera holds medium (2.5 s), then pushes in to Lumiwick's face
(1.5 s). Bubbles at 0.4 s and 1.2 s (Lumiwick), 2.0 s (Cindrake), 3.0 s
(Pyranda, small), 4.6 s (Lumiwick, late). Shake: none. Sound: the flame's
flutter; Lumiwick's laugh, a beat late, at the end.
EN: **Lumiwick:** I know what you're hunting. I saw where it hides. <br>
**Lumiwick:** I'm not telling you. You'll snuff it. <br> **Cindrake:** Then
we'll make you. <br> **Pyranda:** You're not smug. I hide in my tail. You
hide in the sky. <br> **Lumiwick:** …HAH!
VI: **Lumiwick:** Ta biết tụi bây đang săn gì. Ta thấy chỗ nó trốn rồi. <br>
**Lumiwick:** Ta không nói đâu. Tụi bây sẽ dập tắt nó. <br> **Cindrake:** Vậy
thì tụi mình bắt khai. <br> **Pyranda:** Bạn hổng có kiêu. Mình trốn
trong đuôi. Bạn trốn trên trời. <br> **Lumiwick:** …HA!

### After the Keeper

#### Panel 13 · wide · eye level · 6 s · the moment

Draw: the terrace after the phase. Three tall columns of fire stand round
the ritual circle. Lumiwick, small now and quiet, coming down between
them, very slowly, of its own accord, its flame steady. Cindrake in its
ring, arms down, not striking. You in yours. Pyranda in the third,
standing very still, tail out behind it. Lumiwick settles into the tail.
Far: the night sky, the first stars over the peaks; middle: the three
columns and the circle; near: the rim of your ring, bottom.
Motion: camera holds wide and still. 0.0–4.0 s: Lumiwick descends (a slow
drift down, easing in). 4.2 s: it lands in Pyranda's tail; the tail
curls round it. 4.4 s: lettered **fwmp**, tiny and soft, cream with an
orange shadow. Bubbles: none. Shake: none. Sound: the three fires
crackling; a soft landing.
EN: _(no words)_
VI: _(không lời)_

#### Panel 14 · close · eye level · 6.5 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: Lumiwick in Pyranda's tail, very small without the altitude, its flame
low and steady, looking at its own flame. Pyranda sitting (sit), looking down
at it, calm (happy mood, the soft kind), and not holding it: the tail is
open. Far: dark; middle: the two of them; near: the fluff of the tail,
framing the bottom.
Motion: camera holds, very slow push in (6.5 s). Bubbles at 1.0 s, 3.0 s and
4.6 s. No shake. Sound: only the fires.
EN: **Lumiwick:** …It didn't go out. <br> **Pyranda:** No. <br> **Pyranda:**
And look, you can go back up. We'll hold the string.
VI: **Lumiwick:** …Nó không tắt. <br> **Pyranda:** Ừa. <br> **Pyranda:** Mà nè,
bạn bay lên lại được đó. Có tụi mình giữ dây cho.

#### Panel 15 · medium · eye level · 8 s

Draw: the terrace's edge. Cindrake tying a long red festival string to the
base of Lumiwick's lantern (focus mood). Lumiwick hovering at its shoulder,
grinning, not cackling. Puff, who followed them all the way up, holds the
string's other end in its teeth. You at right. Far: the village's dark roofs
below; middle: the knot; near: the string's coil, bottom.
Motion: camera pans up the string from Puff to Lumiwick (2.5 s). Bubbles at
0.6 s, 2.0 s, 3.8 s and 5.6 s; at the last, Lumiwick looks away, out over the
world, and its grin goes thin. Shake: none. Sound: a knot pulled tight; wind.
EN: **Cindrake:** Cheering's a job too, huh. Who knew. <br> **Lumiwick:** You
were very loud. <br> **Cindrake:** Thanks. So where is it? The wrong note.
<br> **Lumiwick:** Not telling you. Neither will the owl.
VI: **Cindrake:** Cổ vũ cũng là một nghề ha. Ai mà ngờ. <br> **Lumiwick:**
Ngươi la to dữ thần. <br> **Cindrake:** Cảm ơn nha. Rồi nó ở đâu? Cái nốt sai
đó. <br> **Lumiwick:** Không nói với ngươi. Con cú cũng không nói đâu.

#### Panel 16 · close · over your shoulder · 4.5 s

Draw: Cindrake has gone for more string. Lumiwick leans in to you, alone, over
your shoulder: nobody else is near. Its grin gone; focus mood. Far: the dark
world beyond the parapet; middle: Lumiwick's face; near: your shoulder.
Motion: camera holds, very slow push in on Lumiwick's eyes (4.5 s). 1.0 s: its
bubble, ordinary size. 3.4 s: it looks back over its shoulder, to be sure.
Shake: none. Sound: the fires stop crackling for a moment.
EN: **Lumiwick:** …Under where you started.
VI: **Lumiwick:** …Ở dưới chỗ bạn bắt đầu.

### Closing

#### Panel 17 · establishing · eye level, then high · 9 s · the note

Draw: Hearthhollow's square at dusk. The whole village has the string: Granny
Maple, Auntie Ladle, Old Bellows, Petal, Zip, Puff, Pyranda at the front, you
and Cindrake behind it, all looking up. Lumiwick rises on it, and as it
passes them the cold paper lanterns catch, one after another, up the whole
slope, until the Wish Wall is bare and the sky is full. Far: the night sky;
middle: the slope; near: one lantern passing close to the camera.
Motion: camera rises with Lumiwick (6 s, slow), the near lantern sliding past
first. 0.8–5.0 s: the lanterns light in a wave from the square up (each an
alpha ramp of 0.5 s). 5.4 s: Lumiwick's flame swells once, gently, and out of
it rings, clean, lettered **LA~** (vi **LA~**), large, cream with an orange
shadow, which holds. 7.0 s: the caption. Sound: paper; a crowd's soft cheer;
one clean, bell-like note.
EN: _Caption:_ That year, the wishes went up with their own ride home.
VI: _Chú thích:_ Năm đó, điều ước bay lên trời mà có xe đưa rước hẳn hoi.

#### Panel 17a · in the dark · 4.5 s

Draw: black, the whole frame.
Motion: 0.3 s: the tail of **LA~** at the top edge, soft and far, fading.
Then nothing, for three seconds: no **mm~**. It heard. It isn't trying the
note. 3.6 s: one very small breath, in, and held. No caption, no shake.
Sound: the note, muffled; nothing; a breath.
(No words. Never green, never named: 02-chapters.md, "The hunt".)

### The cliffhanger

#### Panel 18 · medium, then wide · eye level · 9 s

Draw: late, the festival winding down, lanterns going small in the sky.
Pyranda alone at the festival pole, holding the string. Lumiwick has let
itself down it, by itself, until they are level. Out of focus behind them,
Cindrake boxing its own shadow, Puff copying it. Behind everything, over the
peaks to the north, the sky. Far: the northern horizon; middle: Lumiwick and
Pyranda; near: the string.
Motion: camera holds on the two. 0.8 s: Lumiwick's bubble, half the usual
size. 2.0 s: Pyranda's mood happy → hurt (scared). 2.8 s: it looks at
Cindrake (the focus shifts to it over 0.8 s). 4.2 s: camera pulls out and up
to the horizon (2 s), where a wall of storm darkens the sky from right to
left (a moving alpha). 6.6 s: a yellow fork and a blue fork, one after the
other, each a fade up and down over 0.4 s (two in 1 s: under three a second).
6.8 s: lettered **KRRAKA-BOOM**, cream with a yellow shadow, ramped; light
shake. 7.6 s: the caption. Sound: the string creaking; thunder, two claps that
don't quite agree.
EN: **Lumiwick:** Don't let them snuff it. <br> _Caption:_ To the north, the
sky started an argument.
VI: **Lumiwick:** Đừng để tụi nó dập tắt cái đó. <br> _Chú thích:_ Phía bắc,
bầu trời bắt đầu cãi nhau.

**The next-chapter card:** chapter 7's title, the Storm Twins' silhouette
(two round shapes and the ribbon between them) in their roster color
(`#ffd65b`), and its release date when one is set: "Chapter 7 · Two Hearts,
One Storm · out <day>" (vi: "Chương 7 · Hai Trái Tim, Một Cơn Bão · ra
<ngày>"), or "Coming soon" (vi: "Sắp ra mắt").

**Needs for the rigs:** the `sit` pose (panels 5, 10, 14). Pyranda's shaking
idle (the phase and panel 9) is the rig's idle with a small tremble;
Lumiwick's "upside down" in panel 11 is a rotation of the boss rig in the
air. Nothing else is new.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                    | Tiếng Việt                                                                                                                                            | Kind              | Note for translators                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------- |
| Candlewax Peaks                                                                                                                            | Núi Sáp Nến                                                                                                                                           | place             | settled (02-chapters.md)                                                                          |
| Hearthhollow                                                                                                                               | (working) Thung Bếp Ấm                                                                                                                                | place             | the village: a hollow of hearths                                                                  |
| the Wax Steps, the Chestnut Grove, the Wish Wall, the high steps, the Terrace stair                                                        | (working) Bậc Sáp, Rừng Hạt Dẻ, Tường Điều Ước, Bậc Cao, Cầu Thang Thiên Đài                                                                          | places            | "the Terrace" is the Sky Terrace (vi Thiên Đài, as the Spire names it)                            |
| wax plug                                                                                                                                   | nút sáp                                                                                                                                               | term              | old candle-wax set hard across a path                                                             |
| Sorry, Sorry · Ember Rain · Embers Home · The Brazier's Ring · Ember Dive at the Stair · Come Down · Unsent Wishes · Forty-Seven Chestnuts | (working) Xin Lỗi, Xin Lỗi · Mưa Than · Than Hồng Về Nhà · Vòng Lư Lửa · Bổ Nhào Ở Cầu Thang · Xuống Đây Đi · Điều Ước Chưa Gửi · Bốn Mươi Bảy Hạt Dẻ | stage names       | "Come Down" is said to Lumiwick, kindly                                                           |
| Granny Maple, Auntie Ladle, Old Bellows, Zip, Puff, Petal                                                                                  | Bà Maple, Dì Ladle, Lão Bễ, Zip, Puff, Petal                                                                                                          | residents         | each is a Shop look's name or pun on it (`pets.ts`); "Old Bellows" is the blacksmith (a bellows)  |
| wick charm                                                                                                                                 | bùa bấc                                                                                                                                               | item              | a braided wick tied in a knot, for luck                                                           |
| ember (T4's gems)                                                                                                                          | than hồng                                                                                                                                             | item              |                                                                                                   |
| lantern festival                                                                                                                           | hội thả đèn                                                                                                                                           | term              |                                                                                                   |
| Notebook pages: The Bellows, Wishes, The Festival, Forty-Seven, Wick Charms                                                                | (working) Ống Bễ, Điều Ước, Hội Đèn, Bốn Mươi Bảy, Bùa Bấc                                                                                            | Notebook pages    |                                                                                                   |
| Lumiwick's Bestie                                                                                                                          | Bestie của Lumiwick                                                                                                                                   | title             | settled pattern                                                                                   |
| Lights Out                                                                                                                                 | Tắt Đèn                                                                                                                                               | item              | the knockout finish, as its session named it; never a word for killing                            |
| Candlewax (frame)                                                                                                                          | (working) Sáp Nến                                                                                                                                     | frame             |                                                                                                   |
| Flickering (Lumiwick's bar)                                                                                                                | Chập Chờn                                                                                                                                             | status            | one word on the boss bar                                                                          |
| "Lumiwick lands."                                                                                                                          | "Lumiwick đáp xuống."                                                                                                                                 | stage end         | replaces "defeated!" for this stage                                                               |
| to snuff (it)                                                                                                                              | dập tắt (nó)                                                                                                                                          | term              | the hunt's verb (02-chapters.md: "silenced (vi: dập tắt)"); said of a flame and of the wrong note |
| the wrong note                                                                                                                             | nốt sai                                                                                                                                               | term              | settled; never green, new or young                                                                |
| Takeoff, High Flight, Blazing Sky; Dive Bomb, Hot Gust, Ember Rain, Flame Ring, Heat Mark                                                  | Cất Cánh, Bay Cao, Trời Rực Lửa; Bổ Nhào, Gió Nóng, Mưa Than, Vòng Lửa, Dấu Nhiệt                                                                     | raid words        | the raid's chapters as the game names them (`raid/data-vi.ts`)                                    |
| LA                                                                                                                                         | LA                                                                                                                                                    | lettered note     | es LA; zh-Hans, ja, ko not checked                                                                |
| Chapter 7 · out <day> · Coming soon                                                                                                        | Chương 7 · ra <ngày> · Sắp ra mắt                                                                                                                     | next-chapter card | plain                                                                                             |
| hah-hah-hah, pff, fwoosh, WHOOSH, fwmp, KRRAKA-BOOM                                                                                        | the same                                                                                                                                              | lettered sound    | never translated                                                                                  |

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice. Spanish, Simplified Chinese, Japanese and Korean are written at
  build time, before the chapter merges, from section 11.
- **Voice check** against `docs/localization.md`: US English, "you",
  contractions; no chat abbreviations, no memes, nothing rude; slang at
  most once a line ("iconic" once, panel 8). Lumiwick's heckling is
  cheeky, never an insult: "Okay. Rude." is Cindrake being funny about it.
  Buttons stay plain. Vietnamese: "bạn" to the player; champions "mình";
  Lumiwick "ta", and "tụi bây" / "ngươi" to the party, an old spirit's
  grand, teasing register (never "mày"); Granny Maple "con" and "nhóc";
  Auntie Ladle "dì" and "con"; particles _nè, nha, ha, hông, hổng, xíu,
  luôn_; no chat abbreviations. Pyranda's stammer is one letter and a
  hyphen ("Đ-đúng"), as its own Lobby line does it ("C-chào bạn").
- **Lengths** (characters, counted by script over all 55 bubbles, captions
  and replies in each language): the longest are, in English, panel 0 (71), panel 1 (70), panel 7 (56);
  in Vietnamese, panel 0 (65), panel 1 (64), panel 3 (63). None is over 80.
- **Puns to carry by meaning:** "Come Down" (an invitation, not an order),
  "gazpacho" (cold soup, said proudly: any cold dish that sounds fancy),
  "Tail-carry", "Cheering's a job too", "snuff" (said of a flame and of
  the wrong note: keep one verb for both if the language has it).
- **For the build:** every line through `t()` in the `story` area, six
  languages in the same change; the language specs at 667 × 375 in
  Spanish and Vietnamese, with the clearance and font-fallback checks
  (CLAUDE.md, rules 6, 8, 9).

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md):

| For                                                  | Coins     | Also                                                                                                                                                                                    |
| ---------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First clear of T1, T2, T4, T5, T7, S1 and S2 (seven) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                                                                                                                |
| First clear of T8                                    | 150       | 200 XP; 8 shards; the title **Lumiwick's Bestie** (vi: Bestie của Lumiwick); the chapter's stamp; the note **LA** (vi LA) to sound in the Plaza; the small Lumiwick moves into your den |
| Star chest, 6 stars                                  | 60        | the chapter's **comic stickers**                                                                                                                                                        |
| Star chest, 12 stars                                 | 100       | the **Candlewax frame** (Epic)                                                                                                                                                          |
| Star chest, 18 stars                                 | 140       | 10 shards                                                                                                                                                                               |
| Star chest, 24 stars                                 | 200       | **Lights Out**, Lumiwick's knockout finish; the stamp turns gold                                                                                                                        |
| **The stage list, everything done**                  | **1,000** | 900 XP, 32 shards, a title, a frame, stickers, a note, a small Keeper, a knockout finish                                                                                                |
| The four side quests (with the region)               | 30 each   | 20 XP each; a Notebook page each                                                                                                                                                        |
| All eight wick charms (with the region)              | 60        | the page "Wick Charms"                                                                                                                                                                  |
| Friendship: Pyranda and Cindrake                     |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                                                                                                           |

The frame, for whoever draws it: the **Candlewax frame** is
black basalt with warm wax run down it and set, and one small flame at the
top that leans the way you scroll.

The four new prizes (chosen by the owner on 21 Dec, as LEAD relayed on issue
#320) are designed and built by their own sessions: Lumiwick's knockout finish (looks only, the same for
whichever champion you play), the stickers, the note and the small Keeper.

**Stickers.** The panels that would make the best ones. Each has to work in
a chat, cut out, with no story round it, for someone who has never seen the
panel; the words are the panel's own, cut short where they must be:

| Panel | The picture                                             | Words (EN)       | Words (VI)            | For                   |
| ----- | ------------------------------------------------------- | ---------------- | --------------------- | --------------------- |
| 4     | a big striped tail with two eyes in it                  | You saw nothing. | Bạn hổng thấy gì hết. | hiding; a missed shot |
| 5     | Pyranda dizzy in the sand, tail huge, grinning          | Was I brave?     | Nãy mình gan dữ chưa? | after a close one     |
| 3     | Cindrake, both fists up, crest lit, looking straight up | Fight me, sky!   | Uýnh với trời luôn!   | before a fight        |
| 11    | Lumiwick upside down, cackling                          | HAH!             | HA!                   | teasing               |

Lumiwick landed (panels 13 and 14), the chapter's moment, is left out: a
friend who hasn't played it would see it in the chat.

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars; the Encores pay no coins and ring the stamp.

## 14. What was checked, and what was not

**Checked** on origin/main `3637f73` for the trim (22 Dec): the stage
rows' shape and goals (`chapters/c1.ts`, `star-goals.ts`), what a stage
room can and can't do (`apps/server/src/story/`), the raid's per-raider
counts and `feat()`, the comic's types. The rest was read at `29cdd54` for
the first draft, by the panel numbers it had then:

- Champions (`packages/shared/src/characters.ts`): Pyranda (Fire,
  Artillery; "Lobs burning chestnuts from the back line and hides in its
  fluffy tail when caught"; Ember Lob, Chestnut Mortar, Hot Coals, Ember
  Curtain, Chestnut Storm), Cindrake (Fire; Heat Cracks; "Small but
  spicy"), Lumoth.
- The Lobby lines marked † (`i18n/areas/quips/en.ts`, `vi.ts`):
  `quips.cindrake.tea`, `quips.cindrake.glowCracks`, `quips.pyranda.hide`,
  `quips.pyranda.brave`, `quips.pyranda.tailLight`; and
  `quips.pyranda.snacks` ("Chestnut count: 47"), `quips.pyranda.chestnuts`
  quoted in prose.
- Lumiwick: name, color `#ff8a4f`, signature and blurb (`raid-roster.ts`);
  `EMBERWING` (braziers, radius 65, light 2 s, dive, rain, gust 470 px and
  220 push, flame ring, heat mark), `brazierLifetime`, `emberwingPattern`
  (`packages/shared/src/raid-emberwing.ts`); the stand-ins' `botHint` and
  `brazierTargets` (`apps/server/src/raid-emberwing.ts`); its chapter
  names and lines (`raid/data-en.ts`, `data-vi.ts`); the tricks in
  `RAID_BOSS_PERKS.emberwing` (`raid.ts`).
- The Spire's zone 6: kin `cindrake, pyranda, lumoth`; floor 55 "The
  Diving Ring", Echo Captain Cindrake, escort an Echo of Pyranda, the dive
  mechanic and its hint (`spire.ts`); the zone 6 look (`spire-court-art.ts`);
  the zone's Vietnamese name, Thiên Đài (`i18n/areas/spire/vi.ts`).
- Courts (`ARENAS`): Sandstorm Canyon (its sand bands), Crystal Hollow, Sky
  Terrace; the Sky Terrace's art text (`world-art/sky-terrace.ts`).
- Rules: Meteor Mayhem's cadence and Crown Chase's moving hill
  (`packages/shared/src/arcade.ts`, `apps/server/src/arcade.ts`, which
  forces the Conductor Ring and adds Quick match and Orb rain); Orb Rush
  (`MUTATORS`).
- Pet looks and Shop lines (`pets.ts`): Autumn Maple, Shellkin (classic), Inferno Mane,
  Rocket Pup, Dragonling, Spring Festival. The Plaza's hurdles and bounce
  pads (`plaza.ts`).
- With the chapters 2–4 session (its messages, 18 Dec, 12:11 and 12:33 PM
  PT): no resident clashes after Auntie Ladle replaced the Plum look, which
  its chapter 3 uses; Mystowl foresaw the wrong note and says nothing (its
  chapters 3 and 4), which Lumiwick's "Neither will the owl." (panel 18)
  leans on. Read from its message, not from its branch.
- Rig poses and moods; bubble lengths, by script on this file.

**Not checked:**

- Nothing was run, so every par, wave size and stage length is a
  guess.
- How long each stage takes; whether the party rule's numbers balance at
  Lumiwick (no raid simulation run); whether the solo brazier lifetime
  with three bodies makes the fight's grounding too easy (to measure).
- Sky Terrace's hill path for Crown Chase: four points round the ritual
  circle are a proposal, not measured against the court's art.
- The other four languages' spelling of the note.
