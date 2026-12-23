# Chapter 7 in full: "Two Hearts, One Storm"

vi: "Hai Trái Tim, Một Cơn Bão" · Electric · Keepers: the Storm Twins, Fizz and Crackle (id `storm-twins`) · leads:
Coilemur (arc) and Voltkit; Auralynx listens · eight stages, 24 stars · about 25 minutes on a first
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

The title is the Ascendant Twins' own line ("Two hearts, one storm.",
`packages/shared/src/raid-ascendant.ts`).

**The rows**, in the shape of `packages/shared/src/story/chapters/c1.ts`.
`STAGE` pays 50 coins, 100 XP and 2 shards; `KEEPER` 150, 200 and 8, and the
title **The Twins' Bestie**. A note at a row's end names what it waits for:

<!-- prettier-ignore -->
```ts
{ id: "c7", order: 7, element: "Electric", keeper: "storm-twins",
  leads: ["coilemur", "voltkit"], after: "c6", finale: "c7-t8", since: SINCE, stages: [
  { id: "c7-t1", trail: "main", follows: null, kind: "duel",
    place: { court: "neon-rooftop" },
    foes: [
      { champion: "voltkit", level: "normal" },
    ],
    rounds: 2,
    goals: [{ kind: "clear" }, { kind: "round-above", health: 0.5 },
      { kind: "under", seconds: 70 }],
    after: [], encore: "hard", firstClear: STAGE, since: SINCE },
  { id: "c7-t2", trail: "main", follows: null, kind: "ffa",
    place: { court: "conductor-ring" },
    foes: [
      { champion: "voltkit", level: "normal", echo: true },
      { champion: "coilemur", level: "normal", echo: true },
      { champion: "auralynx", level: "normal", echo: true },
    ],
    rounds: 2,
      rules: [{ kind: "arcade", event: "ultimate-overload" }, { kind: "mutator", id: "speed" }],
    goals: [{ kind: "clear" }, { kind: "every-round" },
      { kind: "ultimate", times: 4 }],
    after: ["c7-t1"], encore: "hard", firstClear: STAGE, since: SINCE },
  { id: "c7-t4", trail: "main", follows: null, kind: "teams",
    place: { court: "neon-rooftop" },
    foes: [
      { champion: "auralynx", level: "normal", echo: true },
      { champion: "tidefin", level: "normal", echo: true },
    ],
    allies: ["coilemur"], rounds: 2,
      rules: [{ kind: "mutator", id: "turbo" }],
    goals: [{ kind: "clear" },
      { kind: "ally-no-down", allies: ["coilemur"] },
      { kind: "hazard-on-enemy", times: 3 }],
    after: ["c7-t2"], encore: "hard", firstClear: STAGE, since: SINCE }, // G1
  { id: "c7-t5", trail: "main", follows: null, kind: "elite",
    place: { spireZone: 7 },
    foes: [
      { champion: "coilemur", level: "normal", echo: true, borrows: "polarity" },
      { champion: "voltkit", level: "normal", echo: true },
    ],
    allies: ["voltkit"],
    goals: [{ kind: "clear" }, { kind: "dodge-borrowed" },
      { kind: "answer-borrowed", times: 3 }],
    after: ["c7-t4"], encore: "hard", firstClear: STAGE, since: SINCE }, // R1, G6
  { id: "c7-t6", trail: "main", follows: null, kind: "teams",
    place: { court: "conductor-ring" },
    foes: [
      { champion: "auralynx", level: "normal", echo: true, captain: true },
      { champion: "voltkit", level: "normal", echo: true, captain: true },
    ],
    allies: ["coilemur"], rounds: 2,
    goals: [{ kind: "clear" },
      { kind: "ally-no-down", allies: ["coilemur"] },
      { kind: "kos-within", kos: 2, seconds: 5 }],
    after: ["c7-t5"], encore: "hard", firstClear: STAGE, since: SINCE }, // R7, G7
  { id: "c7-t7", trail: "main", follows: null, kind: "waves",
    place: { spireZone: 7 },
    foes: [
      { role: "front", level: "normal", echo: true, wave: 0 },
      { role: "skirmisher", level: "normal", echo: true, wave: 0 },
      { role: "caster", level: "normal", echo: true, wave: 1 },
      { role: "front", level: "normal", echo: true, wave: 1 },
      { role: "front", level: "hard", echo: true, wave: 2 },
      { role: "caster", level: "hard", echo: true, wave: 2 },
      { role: "skirmisher", level: "hard", echo: true, wave: 2 },
    ],
    goals: [{ kind: "clear" }, { kind: "no-down" },
      { kind: "kos-within", kos: 2, seconds: 2 }],
    after: ["c7-t6"], encore: "hard", firstClear: STAGE, since: SINCE }, // G7
  { id: "c7-t8", trail: "main", follows: null, kind: "keeper",
    place: { raid: "storm-twins" },
    foes: [],
    allies: ["coilemur", "voltkit"],
    goals: [{ kind: "clear" }, { kind: "pillars", times: 3 },
      { kind: "first-try" }],
    after: ["c7-t7"], encore: "hard", firstClear: KEEPER, since: SINCE }, // G11
  { id: "c7-s2", trail: "side", follows: "c7-t4", kind: "ffa",
    place: { court: "conductor-ring" },
    foes: [
      { champion: "coilemur", level: "normal", echo: true },
      { champion: "cindrake", level: "normal", echo: true },
      { champion: "wombolder", level: "normal", echo: true },
    ],
    rounds: 2, rules: [{ kind: "mutator", id: "giants" }],
    goals: [{ kind: "clear" }, { kind: "every-round" },
      { kind: "kos-within", kos: 2, seconds: 3 }],
    after: ["c7-t4"], encore: "hard", firstClear: STAGE, since: SINCE }, // G7
], chests: [
  { stars: 6, reward: { coins: 60, items: [{ id: "stickers-c7", since: SINCE }] } },
  { stars: 12, reward: { coins: 100, items: [{ id: "coilworks-frame", since: SINCE }] } },
  { stars: 18, reward: { coins: 140, shards: 10 } },
  { stars: 24, reward: { coins: 200, items: [{ id: "bad-hair-day-finish", since: SINCE }] } },
], friends: [
  { champion: "coilemur", deed: 1, stage: "c7-t8" },
  { champion: "coilemur", deed: 2, stage: "c7-t6" },
  { champion: "voltkit", deed: 1, stage: "c7-t8" },
  { champion: "voltkit", deed: 2, stage: "c7-t5" },
] }
```

**Ids:** `stickers-c7` is the id its session has named (22 Dec); the pack follows on `claude/story-stickers`.
The knockout finish, `bad-hair-day-finish`, is on `claude/knockout-finishes-five`. The
frame is `STORY_FRAMES.c7` on `claude/story-frames-2-7`. None is on main yet. `KEEPER` also gives
the note TI, whose row is the note session's. The small Storm Twins, tied by their ribbon in your den
need no row: it is read from the chapter's `keeper` and `finale`.

**Friendship** (`StoryChapter.friends`, in #1552, not on main yet). Hearts 1
and 2; the third is any Keeper beaten **as** that champion and needs no row:

| Champion | Deed | Stage | Why this one                                         |
| -------- | ---- | ----- | ---------------------------------------------------- |
| Coilemur | 1    | T8    | the Keeper, with it beside you                       |
| Coilemur | 2    | T6    | beside you for the lesson: two captains, one moment  |
| Voltkit  | 1    | T8    | the Keeper, with it beside you                       |
| Voltkit  | 2    | T5    | beside you, free of the tail "for two whole minutes" |

The trail: t1 → t2 → t4 → t5 → t6 → t7 → t8.

**What each stage needs**

| Stage | On main                                                            | Missing                                                                             |
| ----- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| T1    | everything                                                         | nothing                                                                             |
| T2    | everything (Overload's ×4 charge beside Double time)               | nothing                                                                             |
| T4    | `turbo` in teams, `ally-no-down`                                   | a rail's zap counted for `hazard-on-enemy` (G1)                                     |
| T5    | the captain, its polarity, `dodge-borrowed`                        | Voltkit beside you in a Spire room (R1); `answer-borrowed` (G6)                     |
| T6    | teams, `ally-no-down`                                              | two Echo Captains in a team fight (R7; `captain: true`); `kos-within` (G7)          |
| T7    | waves, `no-down`                                                   | `kos-within` (G7)                                                                   |
| T8    | the raid, the party rule, `pillars` (polarity marks you cancelled) | the phase, hints and lines below; `first-try` (G11); `pillars`' words for the Twins |
| S2    | `giants` in a free-for-all                                         | `kos-within` (G7)                                                                   |

**The phase, "One Beat"** (section 8 has the why): starts when both twins
are at 5% health; neither can be hurt but on the beat. The ribbon brightens
from dim to full over 2 s; at its fullest Coilemur strikes Crackle. A hit of
yours on Fizz within 0.5 s of it, before or after, lights a pip. Three pips
end the phase; they needn't be in a row. Between beats, 2 s: the ribbon
sweeps (jump it), one Twin Rush lane, the twins drift apart. A beat missed
widens and speeds the next sweep by a fifth; the third miss in one try snaps
the ribbon, the pips go dark and the phase starts again. After the third
snap: 1 s either side, and the sweep stays at its first speed. Encore: 0.5 s
always. The player's health stops at 1.

**The allies' hints** (`KEEPER_HINTS["storm-twins"]`): a marked ally of the
other sign walks to the player, not to the pad; Voltkit keeps a body's width
behind Coilemur, springs away while they share a sign, and comes back;
Electromagnet when the Link Beam is drawn longer than half the court;
Voltkit steps into a Chain Lightning aimed at the player; in the phase,
Coilemur stays on Crackle and strikes on the beat, Voltkit counts.

**The comic**: 18 main panels, one set-up (7a), two replies (3a, and inside
16), "Previously" (0) and "In the dark" (15a), which here is the cliffhanger.

| Panels       | Cast                                                           | Backdrop (new: four)                                                                     | Poses past main's | Sounds to add                                              |
| ------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------- |
| 0            | the last chapter's still (C7)                                  | chapter 6's `hearthhollow`, lit, the storm beyond                                        |                   | none                                                       |
| 1, 2, 5, 15  | the Twins, far (C1), Auntie Rinse (C2), you, Coilemur, Voltkit | `coilworks-wide`: the town split, west lit and east dark, then the other way, then whole |                   | a power-down whine, an argument of thunder, a sock         |
| 3, 3a, 4     | Voltkit, Coilemur, you                                         | `neon-roof`: Neon Rooftop's own art, night                                               |                   | a magnetic clang                                           |
| 6, 8         | Auralynx, Coilemur, Voltkit, you                               | `switchyard`: signal posts, a transformer, stuck carts; rain                             | sit (6)           | a transformer's hum                                        |
| 7, 7a        | Coilemur, Wombolder, Tidefin, you; DJ Spike, Amp               | `coilworks-wide`'s tram stop, close; the works floor's stage                             |                   | a tram bell, the hunted **mm~**                            |
| 9–14, 16, 17 | the Twins, everyone                                            | `conductor-ring`, the court's own art: the lower deck, the Ring, the south stair at dawn |                   | the ribbon fraying, one note from two throats, the note TI |
| 15a          | nobody                                                         | black                                                                                    |                   | the answer                                                 |
| 18           | nobody                                                         | the world map itself, at night                                                           |                   | a low hum                                                  |

`neon-roof` and `conductor-ring` are pictures of courts the game already
paints. Voltkit "stuck" on Coilemur's tail is two rigs placed together,
Voltkit's rotated. Panel 11 needs the comic player's split layout.

## 1. The chapter as a stage list

| After    | Comic                                                       | Then | Opens      |
| -------- | ----------------------------------------------------------- | ---- | ---------- |
| the card | "Previously" (panel 0), panels 1–3a                         | T1   |            |
| T1       | panel 4                                                     | T2   |            |
| T2       | panels 5–6                                                  | T4   |            |
| T4       | panel 7; S2's set-up (7a) on its own stop                   | T5   | S2         |
| T5       | panel 8                                                     | T6   |            |
| T6       | panel 9                                                     | T7   |            |
| T7       | panel 10 (the Keepers)                                      | T8   |            |
| T8       | panels 11–15, the cliffhanger 15a–18, the next-chapter card |      | the finale |

The side quests' errands, the collectibles and their pages wait for the
region.

**The trim** (22 Dec, as chapter 1's): eight stages, not ten, and 18 main
panels, not 22.

- **T3, "The Switchyard", is cut:** plain waves, with waves already on the
  way to the Ring (T7). Auralynx on its transformer stays (panel 6).
- **S1, "The Tram Race", is cut:** a free-for-all whose rule was Quick
  match, on a court the chapter uses twice already. Old Ampere's quest is an
  errand, and the tram brings two old friends (panel 7).
- **S2, "Sound Check", stays,** the weaker fight of the two side stages,
  because the finale needs it: the band has eight chairs and seven players.
- **S2 has Wombolder on the drum** now, not Voltkit: Voltkit was in five
  stages of eight.
- Voltkit is a named foe in 4 of the 8 stages, Coilemur and Auralynx in 3.
- The rest keep their ids; the game numbers stages by their place on the
  trail.

## 2. The region: Coilworks

vi: Xưởng Cuộn Dây. A works town round the foot of the Conductor Ring:
steel deck plate, copper, cable runs, tesla coils, and a sky that is
never quite done thundering. It is what the Ring's own art puts past its
barrier: "riveted steel deck plates with blue conductive seams inside a
copper-capped barrier; beyond it a works floor of steel panels with hazard
stripes, cable runs, glowing conduits and tesla coils crackling at the
corners" (`apps/client/src/world-art/conductor-ring.ts`). The Spire's zone 7
look is the same storm from above: "a storm-wrapped summit … a
thundercloud sky with forked lightning and rain curtains"
(`apps/client/src/spire-court-art.ts`).

Size: 2400 × 1500 world px. You come in at the south-west, at the tram
terminus; the Ring is on the north-east rise. The town is split down the
middle by the storm: **the west half is charged minus, the east half
plus**. Doors take a charge too, and a door only opens to its own sign.
**Switches** (big copper levers on posts) swap a district's charge, and
that is how the road opens, a district at a time.

```
 0                600               1200              1800             2400
 +-----------------+-----------------+-----------------+-----------------+
 |  THE MAGNET YARD (−)              :  THE SWITCHYARD (+)    THE RING   |
 |  everything metal stuck to       :  signal posts, levers    on its   |
 |  everything else  (c3)           :        (c5)              rise     |
 |  ball pitch, Superpup            :        S2 ====S3=====  [T7] [T8]  |
 |         \                        :       //                  (c8)    |
 |  SPARKSIDE (−)  ===S1=== the main street (the storm line) ===  (+)   |
 |  houses, lit    :   the laundry [Rinse]       :   houses, dark       |
 |  [T1] the roof  :   (c2)                     :   the works floor     |
 |  of the depot   :                            :   [S2] the band (c6)  |
 |                 :     THE TRAM LINE (stopped) [T4]  (c7)             |
 |  TRAM TERMINUS  =======================================       tram  |
 |  (c1)  the Volt Boba truck                    (c4, on the catenary) |
 +-----------------+-----------------+-----------------+-----------------+
   ==  the main road      : the storm line (− west, + east)
   S1 S2 S3  switches (thrown by main quests 2, 4, 6)
   [T1], [T2], [T4]–[T8], [S2]  stage doors      (c1)–(c8)  fuses
```

| Area                | What is there                                                                                                                       | Opens                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| **Tram Terminus**   | Where you come in: the last tram stop, a Volt Boba truck (the Plaza's own, run by Buzz), the timetable, blank                       | at once                  |
| **Sparkside**       | The town, both halves: minus houses lit and plus houses dark, then the other way round after a surge; the laundry; the depot's roof | after main quest 1       |
| **The Tram Line**   | The stopped tram, half-way down the line, its pole off the wire                                                                     | main quest 2 (switch S1) |
| **The Magnet Yard** | Where everything metal is stuck to everything else: carts on carts, a lamp post with Superpup on it                                 | main quest 3             |
| **The Switchyard**  | Signal posts and the district levers; off-key Echoes drawn to every spark                                                           | main quest 3             |
| **The works floor** | Steel panels with hazard stripes, the night-shift band's stage and its big screen                                                   | main quest 4 (switch S2) |
| **The Ring**        | The Conductor Ring on its rise: the copper-capped barrier, the tesla coils, the Twins above it                                      | main quest 6 (switch S3) |

How Coilworks shows the trouble: every minute or so a surge runs along
the storm line; lights on one side of town die and lights on the other
come up; any loose metal (a bucket, a key, a resident's hat badge) jumps
and sticks to the nearest thing of the other sign. The sky is yellow
lightning on one side and blue on the other, never crossing. After the
chapter the whole town is lit at once, the tram runs, the sky's two
colors cross and plait above the Ring, and every evening the band plays
with the Twins conducting, badly, together.

## 3. Who lives here

The small residents are the pets' kin, in looks the Shop already sells
(`packages/shared/src/pets.ts`), none used by another chapter (claimed
with the chapters 2–4 session; see section 14).

| Who              | Drawn as                    | Where                                   | Personality (the Shop's line for that look, where there is one)                                                                                      |
| ---------------- | --------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Coilemur**     | the champion                | the depot, then you                     | "Once I grab you, I don't let go. Clingy." Its tail "is a living electromagnet" (`characters.ts`). Charged by the storm, it can't let go. vi: "mình" |
| **Voltkit**      | the champion                | stuck to Coilemur's tail                | "Fastest in the arena. Probably. Don't check." Impatient, like Fizz. The game's first face. vi: "mình"                                               |
| **Auralynx**     | the champion                | on a transformer, meditating            | "My ear tufts can hear your plans." Listens. Says little, and it lands. vi: "mình"                                                                   |
| **Old Ampere**   | Shellkin, Abyssal Emperor   | the stopped tram's roof                 | "Rose from the deep, lit by a crown of anglerfish lures." The tram driver: its lures are the tram's headlamps. Stuck to the roof by its crown        |
| **Auntie Rinse** | Shellkin, Lagoon            | the laundry                             | "The color of a still lagoon." Runs the laundry, calmly; every sock in town is stuck to a sock of the other sign                                     |
| **DJ Spike**     | Quillpup, DJ Spike          | the works floor                         | "Drops the beat. Also drops snacks." Leads the night-shift band. Can't keep a beat when the power keeps changing sides                               |
| **Amp**          | Quillpup, Rockstar          | the works floor                         | "Every bark is a power chord." The band's guitar. Every power chord is now two power chords, a second apart                                          |
| **Superpup**     | Quillpup, Superpup          | stuck to a lamp post in the Magnet Yard | "Cape out. Stars everywhere." Its cape's clasp is metal. It is being very brave about it                                                             |
| **Buzz**         | Sproutling, Honeybee        | the Volt Boba truck, the Switchyard     | "Buzzes flower to flower, leaving pollen sparkles." Runs signals and boba. Buzzes either way                                                         |
| **Fizz**         | the raid boss (yellow twin) | over the Ring                           | "Yellow and impatient" (01-world-bible.md, from the raid's design). Speaks in exclamation marks. vi: "ta", and calls its twin by name                |
| **Crackle**      | the raid boss (blue twin)   | over the Ring                           | "Blue, sleepy and grumpy". Speaks in sighs. vi: "ta"                                                                                                 |

## 4. Main quests

Eight in the region. The ones without a stage are walking and talk.

| #   | Quest                     | Steps                                                                                                                                                                                          | Stage | Opens                       |
| --- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------- |
| 1   | **Attached**              | Step off at the terminus (`reach`). Auntie Rinse tells you the storm is two people (`talk`). Something very fast hits something very clingy on the depot roof. Tussle the fast one (T1)        | T1    | Sparkside                   |
| 2   | **The Surge**             | A surge runs down the storm line and every Echo in town goes with it, all at once, all ultimates (T2). Throw switch S1 in the quiet after                                                      | T2    | the Tram Line               |
| 3   | **The Switchyard**        | The district levers are in the Switchyard, and every one of them is stuck to a spoon (`find` ×3). Meet Auralynx on its transformer, and listen with it until the thunder claps twice (`reach`) | none  | the Magnet Yard             |
| 4   | **Power's Back**          | Get the tram's pole back on the wire with Coilemur, while two Echoes argue about it with you (T4). Throw switch S2                                                                             | T4    | the works floor             |
| 5   | **Polarity**              | An Echo Captain of Coilemur holds the yard with the Twins' own marks. The marks spring Voltkit off Coilemur's tail: go with Voltkit (T5)                                                       | T5    | the yard's far gate         |
| 6   | **Two Captains**          | Two Echo Captains guard switch S3, and they fall together or not at all (T6). Throw it                                                                                                         | T6    | the Ring's rise             |
| 7   | **The Ring**              | Echoes pour off the barrier every time the Twins surge. Climb through them (T7)                                                                                                                | T7    | the Ring                    |
| 8   | **Two Hearts, One Storm** | The Twins (T8), then the closing comic                                                                                                                                                         | T8    | the finale on the world map |

## 5. Side quests

Four. Each tells one piece of Coilworks' past and pays 30 coins and 20 XP
once, plus its page and, where it has one, its side stage's first clear.

### 1. Odd Socks (errand) · from Auntie Rinse

- **Starts:** after main quest 1. Forty odd socks, every one stuck to a
  sock from the other half of town, and the laundry's dryer has a timer.
- **Steps:** (1) Drink a Volt Boba at the terminus truck (the Plaza's
  boba: you run faster for 30 s, `packages/shared/src/plaza.ts`). (2) In
  the boba's 30 s, unstick the sock piles on three washing lines by
  walking each pile across the storm line (a plus sock lets go on the
  minus side). (3) Pair them: plus with minus, never two of a kind.
- **Tells:** everything in Coilworks comes in pairs, one of each sign.
  Doors, tram rails, socks, the Twins. A pair is how anything works here:
  "One of each, and the current goes round."
- **Pays:** 30 coins, 20 XP, the page **"Pairs"**.

### 2. The Tram Driver (errand) · from Old Ampere

- **Starts:** after main quest 2. Old Ampere is stuck to its own tram's roof
  by its crown of lures, and will not be pulled: it is on duty.
- **Steps:** (1) Find Old Ampere (on the tram, lures dark, stuck). (2) Read
  it the timetable, stop by stop, down the line (`reach` ×4), so it can call
  them from the roof. (3) Bring it its cap.
- **Tells:** the tram has run on the Twins' storm since before the Ring was
  built: Fizz's charge on the outbound rail, Crackle's on the return. It has
  never once been late. It has been stopped for weeks, which Old Ampere
  calls "early for the next one".
- **Pays:** 30 coins, 20 XP, and the page **"The Tram"**.

### 3. Superpup (errand) · from Superpup

- **Starts:** after main quest 3. Superpup is stuck to a lamp post in the
  Magnet Yard by its cape's clasp, and won't ask for help.
- **Steps:** (1) Talk to it ("I'm fine. I'm guarding this lamp."). (2) The
  yard's big lever is out of reach across a pile of stuck carts. Kick the
  copper ball from the yard's pitch into the lever (the Plaza's ball
  pitch, `plaza.ts`). (3) The yard's charge flips; Superpup falls off the
  post and lands, cape out.
- **Tells:** the Magnet Yard is where the Twins used to play catch with
  lightning, every evening, Fizz throwing and Crackle catching; the yard
  stayed charged from all that catching. They haven't played since the
  Hum slipped.
- **Pays:** 30 coins, 20 XP, the page **"Catch"**, and the yard's fuse
  (c3).

### 4. Sound Check (side stage S2) · from DJ Spike

- **Starts:** after main quest 4. The night-shift band can't play: every
  surge flips the power and its amps cut out on one side of the stage.
  DJ Spike wants a sound check, and a crowd.
- **Steps:** (1) Help Amp plug the amps into both halves of the floor, one
  plus and one minus (`find` ×2). (2) The big screen comes on, and shows
  everyone on it huge. (3) The band's Echoes, shaken loose by weeks of
  surges, crowd the stage for the show. Win the room (S2).
- **Tells:** the band has played the works' night shift for as long as
  anyone remembers, with the Twins keeping time from above. It has eight
  chairs and seven players. Nobody remembers why; they keep the chair.
- **Pays:** 30 coins, 20 XP, the page **"Night Shift"**, and S2's first
  clear.

## 6. Collectibles: eight fuses

Little glass fuses with a coiled filament, blown out of the works by the
surges. Found by eye: as you come near, the filament glows warm and fades
as you go (no blink), with a soft hum that rises as you get closer. All
eight give the page **"Fuses"** and 60 coins.

| #   | Where                                                                              |
| --- | ---------------------------------------------------------------------------------- |
| c1  | In the terminus's timetable box                                                    |
| c2  | In the laundry, in a sock (side quest 1)                                           |
| c3  | In the Magnet Yard, stuck to the lamp post Superpup was on (side quest 3)          |
| c4  | On the tram's overhead wire, reached by a dash-jump from the tram's roof           |
| c5  | On a signal post in the Switchyard, only when its district is plus                 |
| c6  | Under the band's eighth chair                                                      |
| c7  | Halfway down the Tram Line, between the rails                                      |
| c8  | On the Ring's copper-capped barrier, the post the Twins' ribbon always swings past |

## 7. The stages

Eight, twenty-four stars. Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`); waves and the elite use the Spire's court
in its zone 7 look. One stage is one on one (T1): the partner's stage is a
pair (T6). Rules are this chapter's share of the budget in
[02-chapters.md](02-chapters.md): **Ultimates 4×** and **Double time**
(together, T2), **Turbo** and **Giants**.

| Stage | Name                  | Kind   | Court                    | The fight                                                                                                                                                           | Rule                                                                                                      | ★ 2 (skill)                          | ★ 3 (story)                                            |
| ----- | --------------------- | ------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| T1    | Attached              | duel   | Neon Rooftop             | Voltkit (Normal), first to two rounds. Coilemur is "attached" in the comic only                                                                                     | none                                                                                                      | Win a round above half health        | Win in under 1:10 (it did say fast)                    |
| T2    | The Surge             | ffa    | Conductor Ring           | Four-way, each for itself: you and Echoes of Voltkit, Coilemur and Auralynx (Normal), first to two rounds                                                           | **Ultimates 4×** ("Ultimates charge four times faster") and **Double time** ("Everyone runs 60% faster.") | Win both rounds                      | Land four ultimates                                    |
| T4    | Power's Back          | teams  | Neon Rooftop             | You and Coilemur against Echoes of Auralynx and Tidefin (Normal), first to two rounds                                                                               | **Turbo** ("Skills recharge twice as fast; ultimates charge 50% faster.")                                 | Coilemur never goes down             | Let the rails zap the Echoes three times               |
| T5    | Polarity              | elite  | the Spire's zone 7 court | You and Voltkit against Echo Captain Coilemur, who borrows the Twins' polarity, and its escort, an Echo of Voltkit (Normal): the Spire's floor 65, "The Polar Ring" | the captain's **polarity**                                                                                | Never take Polarity damage           | Cancel three marks beside Voltkit, not on the pad      |
| T6    | Two Captains (lesson) | teams  | Conductor Ring           | You and Coilemur against Echo Captains of Auralynx and Voltkit (Normal), first to two rounds                                                                        | two captains, no borrowed move                                                                            | Coilemur never goes down             | Finish both captains within five seconds of each other |
| T7    | The Ring              | waves  | the Spire's zone 7 court | Three waves: two, two, then three (the last at Hard)                                                                                                                | none                                                                                                      | Never go down                        | Knock out two Echoes within two seconds                |
| T8    | Two Hearts, One Storm | keeper | Conductor Ring           | Fizz and Crackle, with Coilemur and Voltkit beside you, then "One Beat" (section 8)                                                                                 | the raid, `story` variant                                                                                 | Cancel three polarity marks yourself | Get "One Beat" at the first try                        |
| S2    | Sound Check           | ffa    | Conductor Ring           | Four-way: you and Echoes of Coilemur, Cindrake and Wombolder (Normal), first to two rounds, all of you on the big screen                                            | **Giants** ("Fighters look huge (looks only: hits are unchanged).")                                       | Win both rounds                      | Knock out two Echoes within three seconds (a chord)    |

Notes:

- **The lesson is taught three times before the phase asks it:** two in
  five seconds (T6), two in two seconds (T7), then you and Coilemur in half
  a second (T8). Each window is shorter, and each is a pair. The raid asks
  the same of the Twins: "When one twin falls, finish the other within 7
  seconds. Solo gets 3 more seconds." (`raid/data-en.ts`, Supercell).
- **T2 carries two rules,** which the budget allows. The stage takes
  Ultimate Overload's ×4 charge only, not the event's own Quick match and
  Orb rain; the story's room already does that (08-missing-rules.md,
  section 1).
- **T4's rails** take turns zapping every four seconds. Coilemur pulls; you
  choose where they land.
- **T5's hint:** "everyone is marked + or −: stand by an opposite sign
  (alone, step on the opposite pad) before it discharges"
  (`SPIRE_ELITE_MECHANICS.polarity`). The real Voltkit is your opposite
  sign, which is the third star.
- **T6's captains** have a captain's strength and size and no borrowed move:
  R7. They are at Normal, though the partner stages are at Hard from chapter
  5: two captains at Hard left a Hard bot 13% of its games, at Normal 81%
  (measured by the kit's session, `story/captain.ts` on
  `claude/story-kit-phase`). The Encore puts both at Hard, so its number has
  to be measured, and perhaps eased, before the chapter ships.
- **S2 pays off later.** Its set-up counts the band's chairs, once.
- **Mirror matches.** Walking in as Voltkit into T1 gets the twin line:
  "Nice antennae. Familiar. I'm faster."
- **Encore:** every bot at Hard; the Twins at the party rule's Encore
  setting (a party of two people's health and rhythm, and the finishing
  window without the solo rule's 3 extra seconds: 04-systems.md, section
  3a). No coins; the chapter's eight Encores ring its stamp, and with the
  other forty-eight they are **Perfect Pitch**.
- Picking a fighter: the pick room, as for any match. Pets come along and
  their powers work, as in every fight where no enemy is a person
  (docs/pets.md).

## 8. T8: the Storm Twins, and "One Beat"

### The fight before it

The Twins' raid as players know it ("Beat both twins together"; "Pair up
with opposite charges and bring both down before either can revive the
other", `packages/shared/src/raid-roster.ts`), made a story stage.

- **Its three chapters keep their names and lessons**, with less health so
  the stage runs three to four minutes: **Spark** (vi Tia Lửa), "Watch
  both health bars. Jump the link and spread from chains."; **Storm** (Bão
  Tố), "Pair opposite signs. Follow the beam around copper posts.";
  **Supercell** (Siêu Bão), "Bring both low, then defeat them within the
  countdown." (`apps/client/src/i18n/areas/raid/data-en.ts`, `data-vi.ts`).
  No rites; a chapter change is a line in the callout row.
- **The party rule** (04-systems.md, section 3a): the Twins' health,
  rhythm and pressure are a party of one person's; they target an ally
  about a third as often as you; an ally at 0 health sits dizzy for 6 s
  and stands up at half health; the allies' damage is scaled down. The
  finishing window is the solo one (`twinKillWindow`: the chapter's
  seconds plus 3 for a party of one, `packages/shared/src/raid-storm-twins.ts`),
  because it reads people and the party is one person. Polarity works as
  a party's (the allies carry signs), so the solo pad is not laid while an
  ally of the other sign stands.
- **The allies: Coilemur and Voltkit.** Both have a trick against the
  Twins (`RAID_BOSS_PERKS["storm-twins"]`, `packages/shared/src/raid.ts`),
  cast on cue with one callout line each:
  - Coilemur, **Electromagnet**: "Twins in its pull drift toward you,
    shortening the Link Beam." Cue: a Link Beam drawn longer than half the
    court. Line: "Electromagnet! Everybody, group hug!" † (its own Lobby
    line, `quips.coilemur.electromagnet`; vi "Nam Châm Điện! Mọi người, ôm
    tập thể!", word for word).
  - Voltkit, **Electric affinity**: "Absorb Chain Lightning: it stops on
    you and grants 15 ultimate charge." Cue: a Chain Lightning aimed at
    you. Voltkit steps into it first. Line: "Zzt! Mine!" (vi: "Xẹt! Của
    mình!").
  - Auralynx also has a trick (Facet Guard, "Reflect Link Beam into a twin
    for 20 extra stagger"), but it is the chapter's kin and listener, not
    an ally: it is in the comic.
- **Voltkit is stuck to Coilemur's tail,** and the fight keeps the joke:
  Voltkit keeps within a body's width behind Coilemur, except when
  Polarity marks them both with one sign. Then they spring apart (lettered
  **SPROING** over them, once) and Voltkit runs to stand by you if you
  carry the other sign; when the marks settle it snaps back (**THWACK**).
- **What the fight teaches, and keeps:** split your damage between two
  health bars ("Don't leave one healthy while the other is nearly down");
  jump the Link Beam; spread from Chain Lightning; leave Twin Rush lanes;
  pair + with −; and in Supercell, **finish the second twin inside the
  window**, or the fallen one stands back up at half health. The phase
  asks for that window, made into one beat.

**The Keepers' story AI** (04-systems.md, section 3a). On main the
stand-ins go to an opposite sign or the pad when marked, move away from
allies on Chain Lightning (except Voltkit), leave Twin Rush lanes, jump
the Link Beam and the Thunderclap, cross Static Fields jumping, revive a
downed raider, and aim at the healthier twin to keep the bars level
(`botHint`, `apps/server/src/raid-storm-twins.ts`). New for the story:

| Behavior                                                                                               | Exists on main?       |
| ------------------------------------------------------------------------------------------------------ | --------------------- |
| Opposite sign or pad; spread from chains; leave rush lanes; jump the beam; keep the bars level         | yes (`botHint`)       |
| **Opposite charge to the player:** a marked ally of the other sign walks to you, not to the pad        | new (an order change) |
| Voltkit keeps to Coilemur's tail; springs apart on a shared sign; snaps back after                     | new                   |
| Coilemur's Electromagnet and Voltkit's Electric affinity on their cues, with their lines               | new (scripted casts)  |
| Phase: Coilemur winds up on Crackle as the ribbon brightens and strikes at its fullest; Voltkit cheers | new                   |

### The story phase: "One Beat" (keep time)

vi, working: "Cùng Một Nhịp". Not "In Sync", which is already the Storm
Twins' raid trait (`RAID_TRAITS["in-sync"]`, `packages/shared/src/raid.ts`).

They can't finish together. Whenever one tires, the other surges, and the
ribbon between them swings.

1. **They won't fall together.** When both twins' health reaches 5%
   (damage stops there for each), they stop attacking you and turn on
   each other: Fizz pulls one way, Crackle the other, and the ribbon
   between them goes taut and starts to swing across the Ring like a
   skipping rope. Their bars read **Out of Sync** (vi: **Lệch Nhịp**).
   The callout line: "Strike them together. Same moment." (vi: "Đánh hai
   đứa cùng một lúc nha!")
2. **The beat.** The ribbon brightens from dim to full over 2 s, an alpha
   ramp anyone can read, with a rising hum. At its fullest, Coilemur
   strikes Crackle; it winds up as the ribbon brightens, so you can see
   the beat coming. **You strike Fizz in the same moment**: a hit that
   lands within half a second of Coilemur's counts. A strike in sync
   lights one of three pips over the ribbon.
3. **What pushes back.** Between beats the Twins keep bickering:
   - the **swing**: the ribbon sweeps the Ring as the Link Beam does
     (jump it, as the raid teaches);
   - a **Twin Rush** lane from the twin who is "winning" that moment;
   - and their own drift: they pull apart, so you and Coilemur have to
     follow your twin across the Ring to stay in reach.
     Voltkit can't strike on the beat (it's stuck to Coilemur's tail, which
     is busy) and does the only thing left: it counts. "Three, two, one,
     zap!" (vi: "Ba, hai, một, xẹt!"), on every beat, a little ahead.
4. **How it is lost.** A beat with no strike from you, or a strike outside
   the half second, is a miss, and a miss makes the next swing wider and
   faster. A third miss in one try and the ribbon snaps: the phase starts
   again at once from step 2, never the fight's start, the pips dark,
   with Voltkit's line: "Zzt! Again!" (vi: "Xẹt! Lại nào!"). After a third
   snap it eases: the window grows to a full second either side and the
   swing slows to the first one's speed.
5. **How it ends.** The third strike in sync. Both twins ring at once, the
   same note from two throats, once, and the ribbon goes slack between
   them for the first time in the chapter. The stage ends on **"The Twins
   ring together."** (vi: **"Hai Song Sinh ngân cùng lúc."**), not
   "defeated!".

**Why it works.** All fight the window has been about defeat: let one
twin fall and you must finish the other before it revives it. At the end
the same window means the opposite: nobody falls; you and a friend strike
two besties in the same moment, and they hear each other for the first
time. It is the raid's "beat both twins together", kept, and the move the
chapter's lesson drilled (two captains, five seconds) shrunk to half a
second and made a beat. You don't lead it: Coilemur sets the beat and you
match it, which is the one thing Coilemur, who never lets go, has to learn
to trust you with.

**What it needs.** The Twins' separate health and both bars' 5% stops
(exist as two twins in `RaidState`); a phase in which they can't be hurt
except by a strike that lands on the beat; the ribbon's brightness as a
2 s clock (data); the half-second window, measured on the server against
Coilemur's scripted strike; three pips; a miss counter that widens the
Link Beam's sweep (its seconds and width are data: `STORM_TWINS.link`).
Coilemur's scripted wind-up and strike on Crackle, Voltkit's count in the
callout row.

**Effects.** The raid's own: the Link Beam's sweep, the Twin Rush lanes,
the ribbon. The ribbon's brightening is a ramp over 2 s, then a fade back
after the beat, never a blink; one beat every 4 s at the slowest, about
3 s at the fastest: well under three flashes a second. The ring at the
end is a wash of both colors over 1 s that holds and fades. Reduce
motion: the ribbon's sweep is shown as its warning band without the
swing's motion, the beat is the brightness alone (no shake), and the
ring is a still frame with a fade.

**Encore:** the fight at the health and rhythm of a party of two people,
the finishing window without the solo rule's 3 seconds; the phase's
window stays half a second even after snaps.

## 9. The hunt, the mystery and the cliffhanger

- **The Keepers' fear:** each twin is sure the other is the off-key one.
  They pull opposite ways and neither dares let go of the ribbon in case it
  snaps. Theirs is the last of seven notes, the one that most wants the note
  after it; neither knows that's what the pulling is.
- **The questions** ([02-chapters.md](02-chapters.md), "The mystery
  thread"):
  - **Answered:** chapter 6's short loop, _the storm_. Panel 2, Auntie
    Rinse: "That's not weather, hon. That's Fizz and Crackle."
  - **M2, where it comes from:** the party learns the way from the player.
    Lumiwick told you alone (chapter 6, panel 16); here the Twins, who share
    a sky with Lumiwick, ask you, and you look back down the road (panel
    16). "…Then we go back." No one says the name of the place: the map does
    (panel 18).
  - **Kept alive:** M1 (panel 6, Auralynx: "Still a sentence missing its
    last word."; panels 15 and 15a, TI hangs); M5 (panel 14, "something keeps
    answering us"); **M6** (panel 17: Pyranda hurrying after Cindrake);
    **M4** (panel 17: Mystowl at the back, looking into its tea; no line).
  - **Opened:** the short loop to the finale, _what is down there?_
- **The clue,** said once, by Fizz (panel 14): "We're the last note, and
  something keeps answering us. Off." (vi: "Bọn ta là nốt cuối, mà có gì đó
  cứ đáp lại bọn ta. Lạc tông."). It fits the culprit reading: something is
  answering the scale wrong. The Notebook's "Clues" page keeps it.
- **The hunted** (panel 7, for the player only): from the tram's rails, a
  high short _mm~_, cut off in the middle when Wombolder says "We find it".
- **In the dark** (panel 15a) **is the cliffhanger.** In chapters 2 and 3 it
  tried the new note; in 4 it held its breath; in 5 it whispered; in 6 it
  only listened. Now the scale stops one note short, nobody finishes it, and
  the frightened thing in the dark, which knows how it goes, answers. It is
  the bravest thing anyone does in the chapter, and it gives itself away.
- **What the party believes at the end:** the wrong note is back where it
  all started, and it has been answering them. **Who wants to fight it:**
  Cindrake is already walking; Tidefin, Wombolder and Halcyra are with it.
  Pyranda goes because of what Lumiwick asked. Auralynx goes to listen.
  Mystowl goes and says nothing. And the one who showed them the way is you.
- **Left for hindsight, never pointed at:** the band's eighth chair (panel
  7a), and TI, which holds and doesn't finish.
- **The moment:** three strikes in the same moment, and the Twins ring
  together, once (panel 11, one split panel in which all three blows land at
  once).
- **The rise:** at the start, one storm is left to calm. At the end, seven
  notes are back and the scale still doesn't finish; its silence is
  answered, wrong, and the whole party is going to silence the answer.
- **The Plaza after** ([02-chapters.md](02-chapters.md), "The hunt"): the
  fountain gets the Twins' yellow jet back, and stops for a beat each minute
  (every jet, a full second, then back); when it does, the townsfolk look
  down at their feet. Buzz parks a Volt Boba cart by the fountain.
- **The cliffhanger:** panels 15a–18, above. Then the finale's card.

## 10. The comic, panel by panel

A **motion comic** with the game's real rigs ([07-chapter-template.md](07-chapter-template.md),
section 10; [04-systems.md](04-systems.md), section 4). Poses and moods are
the rig's own (`AnimationState`, `apps/client/src/animation/controller.ts`;
`Mood`, `apps/client/src/creature-design.ts`). "You" is your own champion
in your own skin. Lines marked † are the champion's own Lobby lines, word
for word (`apps/client/src/i18n/areas/quips/en.ts`, `vi.ts`), with their
keys. Depth layers come from the Conductor Ring's art
(`world-art/conductor-ring.ts`: deck plate, copper barrier, cable runs,
conduits, tesla coils) and the Neon Rooftop's for the depot roof. Night,
always, lit by the storm: yellow lightning on the town's east side and
blue on its west, never crossing until the quiet panel (14).

**The Twins' lettering:** Fizz's bubbles have a yellow name tag and end in
exclamation marks; Crackle's a blue one and begin with a sigh. When they
speak together (panels 12, 14) one bubble has both tags.

### Previously

#### Panel 0 · chapter 6's panel 18, still · 3 s

Draw: the last chapter's cliffhanger frame as it ended: a storm wall across
the north, over dark peaks, a few festival lanterns still in the sky.
Motion: a slow fade in (0.6 s), nothing else. 0.8 s: the caption. Sound:
thunder, twice, not together.
EN: _Caption:_ Last time: Lumiwick told you a secret. Then the sky picked a fight.
VI: _Chú thích:_ Lần trước: Lumiwick kể riêng bạn một bí mật. Rồi trời nổi bão.

### Opening (before T1)

#### Panel 1 · establishing · high angle, over the town · 5 s

Draw: Coilworks at night from above the tram terminus. Far: the Conductor
Ring on its rise, its tesla coils crackling, and above it two round
shapes in the storm, one yellow and one blue, a crackling ribbon taut
between them. Middle: Sparkside split down the middle: the west half's
windows lit, the east half's dark; the stopped tram on its line. Near: the
terminus's overhead wire, crossing the top of the frame, sparking.
Lightning: yellow forks on the east, blue on the west.
Motion: camera pushes slowly over the town toward the Ring (5 s). 2.0 s:
a surge runs along the storm line; the west windows go dark and the east
come up (a 0.6 s cross-fade, not a cut). 3.0 s: a yellow fork, then a
blue one, each a fade up and down over 0.4 s. Caption at 1.0 s. Shake:
none. Sound: a hum of current; thunder that argues with itself.
EN: _Caption:_ Coilworks. Half the town is plus. Half is minus. Nobody's talking.
VI: _Chú thích:_ Xưởng Cuộn Dây. Nửa thị trấn mang điện dương. Nửa âm. Chẳng ai nói với ai.

#### Panel 2 · medium · eye level · 4 s

Draw: the laundry by the storm line. Auntie Rinse (a Lagoon Shellkin)
hangs socks on a line; each sock it pegs jumps across to stick to a sock
of the other half's color. You at the gate, left, looking up at the
sky. Far: the Ring and the twins; middle: Auntie Rinse and the line; near: a
laundry basket, bottom right.
Motion: camera holds, pans slightly to follow a sock (4 s). 0.5 s: a
sock jumps (a small hop, lettered **tk!**, tiny). Bubbles at 1.0 s and
2.4 s. Shake: none. Sound: a sock's tiny click; distant thunder.
EN: **Auntie Rinse:** That's not weather, hon. That's Fizz and Crackle. <br>
**Auntie Rinse:** Arguing. Since the Hum slipped.
VI: **Dì Rinse:** Đâu phải thời tiết đâu cưng. Là Fizz với Crackle đó. <br>
**Dì Rinse:** Cãi nhau. Từ hồi Tiếng Ngân lệch tông.

#### Panel 3 · wide, then close · eye level, tracking · 8 s

Draw: the depot's roof, the Neon Rooftop's rails and signs. Voltkit streaks
across the frame left to right at full speed (dash), antennae back, a trail
of static. Coilemur at the right, sitting on the roof's edge, its ringed tail
held up behind it like a lightning rod. You at the left on the roof's hatch.
Then close: Coilemur's face, deadpan (focus mood); over its shoulder, stuck
to the tip of its tail, Voltkit, upside down, dizzy. Far: the Ring and the
storm; middle: the rails and signs; near: a neon sign's edge, top right.
Motion: camera tracks Voltkit fast (0.8 s), then holds as it reaches
Coilemur. 0.2 s: Voltkit's first bubble, flying past. 0.9 s: it hits the tail
and sticks: lettered **THWACK**, cream with a yellow shadow, ramped; strong
shake. 1.8 s: camera pushes in to Coilemur (0.8 s), Voltkit turning slowly on
the tail. Bubbles at 2.8 s, 4.4 s and 6.0 s. Sound: a whoosh; a magnetic
clang; then a buzz.
EN: **Voltkit:** Fastest in the arena. Probably. Don't check. † (`quips.voltkit.fastest`)
<br> **Coilemur:** Bestie? You mean the one I'm stuck to? † (`quips.coilemur.stuckTogether`)
<br> **Voltkit:** We're not besties. We're stuck. <br> **Voltkit:** …Tussle me
anyway. I'm still fast.
VI: **Voltkit:** Nhanh nhất đấu trường. Chắc vậy. Đừng check. † <br>
**Coilemur:** Bạn thân hả? Là người mình dính chặt đó hả? † <br> **Voltkit:**
Bạn thân gì đâu. Tụi mình bị dính. <br> **Voltkit:** …Mà cứ vờn với mình đi.
Dính vầy mình vẫn nhanh nha.

#### Panel 3a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, the two of them on the roof's edge,
Voltkit dangling, Coilemur not apologizing.
Motion: camera holds. The two choices fade in one after the other as ink
blocks; the chosen one turns cream. Then Coilemur's bubble. Sound: none.
EN: ▸ Can you let go? <br> ▸ You two are kind of cute. <br> **Coilemur:**
Once I grab you, I don't let go. Clingy. † (`quips.coilemur.dontLetGo`)
VI: ▸ Bạn buông ra được hông? <br> ▸ Hai bạn nhìn cũng dễ thương ghê. <br>
**Coilemur:** Đã nắm là hổng buông. Bám dính chính hiệu. †

### Along the way

#### Panel 4 · medium · eye level · 4 s (after T1)

Draw: the roof after the duel. Voltkit dizzy (stars, a grin) on its back
in the middle of the roof; a long, long stretch of Coilemur's tail runs
from Voltkit across the roof to Coilemur, still sitting on the edge, which
starts reeling it back in, paw over paw. You beside Voltkit. Far: the town's dark east half; middle: the long tail across the roof; near: a rail, bottom. Light: rain, the rails' glow; faces: Voltkit dizzy then happy, Coilemur focus.
Motion: camera holds, then pans along the tail from Voltkit to Coilemur
(4 s). 0.4 s: Voltkit mood dizzy → happy. 1.5 s: the tail starts to
reel. Bubbles at 1.0 s (Coilemur), 2.4 s and 3.2 s (Voltkit). Shake:
none. Sound: the tail sliding on the roof; rain starting.
EN: **Coilemur:** It's not me. The storm charged my tail. I can't let go.
<br> **Voltkit:** Fine. Then we go together. <br> **Voltkit:** Fast.
VI: **Coilemur:** Hổng phải tại mình. Bão sạc điện cái đuôi rồi. Hổng buông
được. <br> **Voltkit:** Thôi được. Vậy đi chung. <br> **Voltkit:** Lẹ lên.

#### Panel 5 · establishing · very low angle · 9 s (after T2)

Draw: from the main street, looking straight up at the Ring's sky. The twins
high above: Fizz, yellow and fizzing, pulling one way; Crackle, blue and
drooping, pulling the other; the ribbon between them taut as a tug-of-war
rope. Below, the whole town's lights go out at once. Then Coilemur, near,
looking up, quiet (focus mood), Voltkit on its tail looking at Coilemur. Far:
the twins; middle: the dark rooftops framing the sky; near: Coilemur and
Voltkit, bottom right, you beside them.
Motion: camera holds, then tilts up from the town to the twins (1.5 s). 0.5
s: every light in town fades out (0.5 s), lettered **BZZRT**, cream with a
blue shadow; light shake. Bubbles at 1.8 s and 3.2 s. 4.4 s: camera comes
down to Coilemur (1 s). Bubbles at 5.4 s and 7.4 s. Sound: a power-down
whine; two voices, far.
EN: **Fizz:** IT'S YOU! You're the one that's off! <br> **Crackle:** …Sigh.
It's you. <br> **Coilemur:** They're holding on so hard they can't see each
other. <br> **Voltkit:** …Yeah. Weird. Who does that.
VI: **Fizz:** CRACKLE CHỨ AI! Crackle lệch tông! <br> **Crackle:** …Haizz. Fizz
thì có. <br> **Coilemur:** Níu nhau chặt quá, tới mức hổng thấy mặt nhau luôn.
<br> **Voltkit:** …Ừ. Kỳ ghê. Ai đời lại làm vậy.

#### Panel 6 · close · eye level · 5 s

Draw: Auralynx sitting cross-legged on top of a humming transformer in
the Switchyard, eyes shut, ear tufts up and turning slowly, like
antennae. Rain around it, not on it. You, Coilemur and Voltkit below,
looking up. Far: the signal posts; middle: Auralynx; near: the
transformer's warning stripes, bottom.
Motion: camera pushes in slowly on Auralynx's ear tufts (5 s). 1.0 s: one
tuft turns toward the Ring, then the other. Bubbles at 0.8 s, 2.4 s and
3.6 s. Shake: none. Sound: a transformer's hum, and over it, faint, the
twins' thunder, the two claps not quite together.
EN: **Auralynx:** My ear tufts can hear your plans. † (`quips.auralynx.earTufts`)
<br> **Auralynx:** Theirs is the last note of seven. Listen. <br>
**Auralynx:** Still a sentence missing its last word.
VI: **Auralynx:** Lông tai mình nghe được hết kế của bạn. † <br>
**Auralynx:** Nốt của hai đứa nó là nốt cuối trong bảy. Nghe đi. <br>
**Auralynx:** Vẫn là một câu thiếu chữ cuối.

#### Panel 7 · medium · slightly low · 8 s (after T4)

Draw: the tram stop, close to the rails, rain easing. The tram lurches in
with its pole back on the wire, sparks, lamps coming up. Wombolder and
Tidefin step down from it: Wombolder flat-footed and pale (hurt mood),
Tidefin bored. Coilemur on the step, Voltkit on its tail; you on the
platform. Far: the twins pulling; middle: the tram's door; near: a rail,
across the bottom of the frame.
Motion: camera starts low on the empty rail. 0.3 s: out of it, small, cream
and high, **mm~**. 1.2 s: the tram arrives, lettered **ding-ding**, small;
light shake. Bubbles at 2.0 s, 3.6 s and 5.2 s. 5.4 s: from the rail again,
**m**, and at Wombolder's "We find it" it is cut off. Nobody looks down.
Sound: a tiny hum in the metal; a tram bell; the hum, stopping.
EN: **Wombolder:** That's the fastest I've ever gone. <br> **Tidefin:** We
hadn't left yet. <br> **Wombolder:** We find it, we stop it, and I'm walking
home.
VI: **Wombolder:** Đời tui chưa bao giờ đi lẹ vậy luôn. <br> **Tidefin:** Lúc
đó tàu còn chưa chạy. <br> **Wombolder:** Tìm ra nó, bắt nó im, rồi tui đi bộ
về.

#### Panel 7a · wide · eye level · 4.5 s (S2's own stop, after T4)

Draw: the works floor's little stage: DJ Spike at the decks, Amp with a
guitar, eight chairs in a row, one of them empty, dusted.
Motion: camera holds, then pans along the chairs (3 s) to the empty one.
Bubbles at 0.4 s, 1.8 s and 3.2 s. Sound: a guitar, then itself again, a
second late.
EN: **DJ Spike:** Sound check! Whole band, let's go! <br> **Amp:** Seven
players. Eight chairs. <br> **DJ Spike:** We've always had eight. Don't ask me.
VI: **DJ Spike:** Thử âm thanh nè! Cả ban lên hết coi! <br> **Amp:** Bảy đứa.
Tám cái ghế. <br> **DJ Spike:** Hồi nào giờ vẫn tám ghế. Đừng hỏi mình.

#### Panel 8 · wide · eye level · 4.5 s (after T5)

Draw: the Magnet Yard's far gate after the elite. Voltkit, free for the
whole stage, dashing back toward Coilemur across the yard, and snapping
onto its tail mid-air as the marks wear off. Coilemur at the right,
braced. You at the left, watching. Far: the stuck carts; middle: the
snap; near: a stuck bucket, bottom left.
Motion: camera holds wide. 0.6 s: Voltkit plays dash. 1.2 s: it snaps on:
lettered **THWACK**, cream with a yellow shadow, ramped; light shake.
Bubbles at 1.8 s (Voltkit), 2.8 s (Coilemur), 3.6 s (Voltkit). Sound: a
magnetic clang; then rain.
EN: **Voltkit:** Zzt! I was free for two whole minutes. <br> **Coilemur:**
…Did you like it? <br> **Voltkit:** …Shush.
VI: **Voltkit:** Xẹt! Mình được tự do nguyên hai phút. <br> **Coilemur:** …Bạn
có thích hông? <br> **Voltkit:** …Suỵt.

#### Panel 9 · medium · eye level · 4 s (after T6)

Draw: the Ring's lower deck. The two Echo Captains' soap-bubble rings
fading side by side on the deck plate. Coilemur and you back to back,
idle, breathing hard; Voltkit on the tail, giving a thumbs-up. Far: the
Ring's barrier and the twins above; middle: you two; near: the switch
S3's lever, thrown, left.
Motion: camera holds, then pulls back a little (4 s). 0.3 s: the two
rings fade (0.8 s, together). Bubbles at 1.0 s and 2.4 s (Coilemur).
Shake: none. Sound: two soft pops, close together; the lever's clunk.
EN: **Coilemur:** Together, or not at all. <br> **Coilemur:** That's what
they need. Not a winner. A beat.
VI: **Coilemur:** Cùng nhau, hoặc khỏi luôn. <br> **Coilemur:** Hai đứa nó cần
cái đó. Hổng phải người thắng. Mà là một nhịp.

### The Keepers

#### Panel 10 · wide, full-width panel, then close · low angle · 9 s (after T7)

Draw: the top of the Conductor Ring, its copper-capped barrier and tesla
coils. Fizz and Crackle above it, full size for the first time: two floating
thunder-jellies (the raid's `#ffd65b`, Fizz yellow, Crackle blue), the
crackling ribbon taut between them; Fizz fizzing, Crackle drooping, each
pulling away. You, Coilemur and Voltkit below, small. Then close on the
ribbon's middle: it is fraying, strands of light snapping and re-knitting,
Coilemur half in frame under it, and the twins' two faces at the frame's
edges, both turned to it, furious. Far: the storm; middle: the twins and the
ribbon; near: a tesla coil, left.
Motion: camera pulls back from the ribbon's middle to show both twins (1.5
s). 0.8 s: lettered **KRZZZT**, cream with a yellow shadow, ramped; light
shake. Bubbles at 1.8 s and 3.4 s. 4.8 s: camera pushes back in to the ribbon
(1 s). Bubbles at 5.8 s and 7.6 s (both twins, one bubble, two tags); light
shake at 7.6 s. Sound: the ribbon's crackle, fraying; thunder from both sides.
EN: **Fizz:** Visitors! Tell Crackle it's off-key! <br> **Crackle:** …Haaah.
Tell Fizz. <br> **Coilemur:** If either of you lets go, it snaps. <br> **Fizz
and Crackle:** WE KNOW.
VI: **Fizz:** Có khách! Nói giùm Crackle là nó lệch tông đi! <br>
**Crackle:** …Haizz. Nói với Fizz kìa. <br> **Coilemur:** Một trong hai buông
ra là nó đứt đó. <br> **Fizz và Crackle:** BIẾT RỒI.

### After the Keepers

#### Panel 11 · split in three · eye level · 4 s · the moment

Draw: one panel, split into three tall frames side by side, drawn as one
instant: left, your strike landing on Fizz (your champion's basic, at
the contact frame); middle, Coilemur's strike landing on Crackle, Voltkit
on its tail, eyes squeezed shut; right, the ribbon between the twins at
its fullest light. One lettered word runs across all three frames. Far, middle, near in each frame: the Ring's sky; the strike; your champion, Coilemur, the ribbon. Light: the ribbon at its fullest, white-gold; faces: you focus, Coilemur focus, Voltkit eyes shut.
Motion: camera holds. 0.0 s: the three frames fade in together. 0.3 s:
all three strikes land in the same frame; lettered **DING**, very large,
across all three, cream with a yellow shadow on its left half and a blue
one on its right, ramped. No shake. Sound: one note, from two throats,
together.
EN: _(no words)_
VI: _(không lời)_

#### Panel 12 · wide · eye level · 6 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: the Ring after the ring has faded. Fizz and Crackle side by side
over the deck, close, for the first time in the chapter, the ribbon slack
between them in a loose loop. The storm above them has stopped arguing:
its yellow and blue lightning, far off, cross. You, Coilemur and Voltkit
below. Far: the clearing sky; middle: the twins; near: the barrier's
copper cap.
Motion: camera holds wide and still, then very slowly pushes in on the
twins (6 s). Bubbles at 1.2 s (Fizz) and 3.0 s (Crackle). No shake.
Sound: rain stopping.
EN: **Fizz:** We weren't pulling apart. <br> **Crackle:** We were both pulling
toward the next note.
VI: **Fizz:** Thì ra đâu phải kéo nhau ra. <br> **Crackle:** Hai đứa ta
cùng ráng rướn tới nốt kế tiếp.

#### Panel 13 · medium · over Coilemur's shoulder · 9 s

Draw: near, Coilemur's tail, and on it Voltkit. Behind them, out of focus,
the twins, already nose to nose again, the ribbon slack and swinging between
them. The note they rang still hangs in the air over them, and doesn't
waver. Far: the clearing sky; middle: the twins; near: the tail.
Motion: camera holds on the twins (3.6 s). Bubbles at 0.4 s, 1.6 s and 2.6 s.
4.0 s: the focus comes forward to the tail; its rings stop glowing (1 s);
Voltkit is free. Bubbles at 5.6 s and 7.4 s. Voltkit doesn't move. Shake:
none. Sound: an argument, getting comfortable; a hum dying away.
EN: **Fizz:** I rang first, though! <br> **Crackle:** …You did not. <br>
**Fizz:** Did SO! <br> **Coilemur:** You can go now. <br> **Voltkit:** …I'm
good here.
VI: **Fizz:** Mà ta ngân trước nha! <br> **Crackle:** …Làm gì có. <br>
**Fizz:** CÓ MÀ! <br> **Coilemur:** Bạn đi được rồi đó. <br> **Voltkit:** …Thôi,
mình ở đây được rồi.

#### Panel 14 · close · eye level · 5 s · the clue

Draw: Fizz, close, no exclamation in its face for once: focus mood. Behind
it, out of focus, Crackle, eyes open properly. Far: dark sky; middle:
Fizz; near: the ribbon.
Motion: camera pushes in slowly on Fizz (5 s). Bubbles at 0.6 s and
2.6 s. Shake: none. Sound: none; even the
rain has stopped.
EN: **Fizz:** We're the last note, and something keeps answering us. <br>
**Fizz:** Off.
VI: **Fizz:** Bọn ta là nốt cuối, mà có gì đó cứ đáp lại bọn ta. <br>
**Fizz:** Lệch tông.

### Closing

#### Panel 15 · establishing · high angle, then low · 9 s · the note

Draw: Coilworks from above, as in panel 1, now whole: both halves of town lit
at once, the tram running its loop, the band playing on the works floor, the
eighth chair empty. Over the Ring, Fizz and Crackle conducting, badly,
together, the storm's yellow and blue lightning plaiting far off. Then the
twins ring, for the town, and everyone below looks up. Far: the sky; middle:
the Ring and the town; near: the terminus's wire.
Motion: camera pulls back over the town (4 s). 0.8 s: the last dark windows
fade up. 1.4 s: the caption. 5.0 s: the twins' glow swells together (an alpha
ramp, 0.6 s); 5.4 s: out of them rings, clean, lettered **TI~** (vi **SI~**),
large, cream with a yellow shadow, and it **holds**: it doesn't fade. Camera
tilts up after it (2 s). 7.6 s: a small cream **…** after the note, as if the
line goes on. Shake: none. Sound: the band, a little out of time, then in
time; one clean note, held, and held.
EN: _Caption:_ Both halves of town lit up at once. The socks may take longer.
VI: _Chú thích:_ Cả hai nửa phố sáng đèn một lượt. Đống vớ thì còn lâu.

### The cliffhanger

#### Panel 15a · in the dark · 8 s

Draw: black, the whole frame.
Motion: 0.3 s: **TI~** (vi **SI~**) at the top edge, soft and far. It doesn't
fade: it waits. Two and a half seconds of nothing. 2.8 s: in the middle, very
small, **m**. It stops itself. 4.2 s: it can't help it: **mm~**. 5.4 s: and
then the next note, the one nobody has sung, as loud as something that size
can: lettered **hmmmm…**, cream, cracked, a little flat, rising to the top of
the frame, right through the TI, and out of it. 7.2 s: dead silence. It knows
what it has done. No caption, no shake. Sound: a held note; a breath; one
small voice, off, and brave.
(No words. Never green, never named: 02-chapters.md, "The hunt".)

#### Panel 16 · wide, then close, with your reply · eye level · 8 s, then waits

Draw: the Ring, the same moment. Everyone has stopped, faces turned up: you,
Coilemur, Voltkit, the twins. Then every face turns, together, the other way:
Auralynx's ear tufts first. Then Crackle, close, eyes wide open for the first
time in the chapter, looking at you. Then over your shoulder. Far: the clear
sky; middle: everyone; near: a silent tesla coil, left.
Motion: camera holds wide and still. 0.6 s: the end of the **hmmmm…**,
arriving, thin. 1.4 s: Auralynx's tufts turn. 2.2 s: the caption. 4.4 s: the
camera cuts in to Crackle; its bubble at 4.8 s, the second at 6.4 s. Then the
two choices fade in as ink blocks; the chosen one turns cream. Crackle's last
bubble. Shake: none. Sound: a flat hum, once; nothing at all.
EN: _Caption:_ Everyone was waiting for the next note. This wasn't it. <br>
**Crackle:** We share a sky with Lumiwick. It talks. <br> **Crackle:** It told
you where. <br> ▸ It did. <br> ▸ …I'd rather not say. <br> **Crackle:** You
looked down the road. …Then we go back.
VI: _Chú thích:_ Ai cũng chờ nốt tiếp theo. Mà không phải nốt này. <br>
**Crackle:** Bọn ta ở chung bầu trời với Lumiwick. Nó hay kể. <br>
**Crackle:** Nó nói cho ngươi biết chỗ rồi. <br> ▸ Ừ, có nói. <br> ▸ …Mình
không muốn kể. <br> **Crackle:** Ngươi vừa liếc con đường cũ kìa. …Vậy thì quay
lại thôi.

#### Panel 17 · establishing · eye level · 6 s

Draw: the Ring's south stair at dawn, the whole hunt gathered: Tidefin and
Wombolder at the top of the stair, Halcyra on the barrier's cap, Lumoth, Coilemur with Voltkit (not stuck, standing beside it),
Auralynx. Cindrake is already halfway down the stair, walking south,
fists ready, not looking back. Pyranda hurries after it, tail tight, the
way Lumiwick looked at it (hurt mood: worried). At the very back, by the
band's empty chair, Mystowl, holding a teacup, looking into it, saying
nothing. You at the top of the stair, center. Far: the south, the long
road they all came by; middle:
the stair and everyone; near: the barrier's copper cap, framing the
bottom.
Motion: camera holds wide, then pans slowly from Mystowl (left, 0 s) to
Cindrake going (right, 4 s). 0.5 s: Cindrake plays walk, away. Bubbles at
1.6 s (Cindrake) and 3.2 s (Tidefin). Shake: none. Sound: footsteps on
steel; wind from the south.
EN: **Cindrake:** Then let's go snuff it. <br> **Tidefin:** Fast. …All of us.
VI: **Cindrake:** Vậy đi dập nó thôi. <br> **Tidefin:** Lẹ lên. …Mà đi đủ mặt nha.

#### Panel 18 · establishing · top-down, the world map · 5 s

Draw: the world map as the player knows it, at night. The Spire in the
middle flickers (a slow alpha dip, twice, never a blink). On the map's
western edge, Stonewool Vale's medallion, chapter 1's, done and stamped
long ago, lights up again from underneath: a pale cream light, in no
Keeper's color. A dotted line runs from Coilworks to it: the way the
hunt is going. Far: the map's western edge and the Vale; middle: the Spire; near: the map's own frame. Light: the map's night palette, the medallion's cream glow; no faces.
Motion: camera pulls back from the Spire to show the whole map (2 s),
then pushes toward the Vale's medallion (3 s). 1.0 s and 2.6 s: the
Spire's two dips. 3.0 s: the medallion's light fades up from beneath it.
Caption at 3.6 s. Shake: none. Sound: a low, flat hum, once, from the
map's west.
EN: _Caption:_ Back where it all started.
VI: _Chú thích:_ Trở về nơi mọi chuyện bắt đầu.

**The next-chapter card:** the finale's title, "The Eighth Note" (vi: "Nốt Thứ
Tám"), with a **"?"** in cream with an ink edge where a Keeper's silhouette
would be (in no Keeper's color, and never green: the wrong note has no color
yet), and its release date when one is set: "Finale · The Eighth Note · out
<day>" (vi: "Chương cuối · Nốt Thứ Tám · ra <ngày>"), or "Coming soon" (vi:
"Sắp ra mắt").

**Needs for the rigs:** the `sit` pose (panel 6); the twins' faces are the
boss rig's idle with its eyes; the split panel (11) is the comic player's
split layout (04-systems.md, section 4). Nothing else is new.

## 11. Vocabulary (từ vựng)

| English                                                                                                        | Tiếng Việt                                                                                                                               | Kind              | Note for translators                                                                                  |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------- |
| Coilworks                                                                                                      | Xưởng Cuộn Dây                                                                                                                           | place             | settled (02-chapters.md)                                                                              |
| Sparkside                                                                                                      | (working) Xóm Tia Lửa                                                                                                                    | place             | the town; spark + side (the two sides of town)                                                        |
| Conductor Ring                                                                                                 | Vòng Dẫn Điện                                                                                                                            | place             | as the Spire names it (`i18n/areas/spire/vi.ts`)                                                      |
| Tram Terminus, the Tram Line, the Magnet Yard, the Switchyard, the works floor, the Ring                       | (working) Bến Cuối, Đường Tàu Điện, Bãi Nam Châm, Bãi Chuyển Mạch, Sàn Xưởng, Vòng Dẫn Điện                                              | places            | plain descriptions                                                                                    |
| the storm line; plus, minus                                                                                    | đường ranh bão; dương, âm                                                                                                                | term              | the town's two halves; the game's raid says "dấu" for a sign (`raid/ui-vi.ts`)                        |
| switch                                                                                                         | cần gạt                                                                                                                                  | term              | a big copper lever                                                                                    |
| Attached · The Surge · Power's Back · Polarity · Two Captains · The Ring · Two Hearts, One Storm · Sound Check | (working) Dính Chặt · Đợt Sóng Điện · Có Điện Rồi · Phân Cực · Hai Đội Trưởng · Vòng Dẫn Điện · Hai Trái Tim, Một Cơn Bão · Thử Âm Thanh | stage names       | "Two Hearts, One Storm" is the Ascendant Twins' own line: keep it as the game has it in each language |
| Old Ampere, Auntie Rinse, DJ Spike, Amp, Superpup, Buzz                                                        | Lão Ampere, Dì Rinse, DJ Spike, Amp, Superpup, Buzz                                                                                      | residents         | each is a Shop look's name or pun on it (`pets.ts`)                                                   |
| fuse                                                                                                           | cầu chì                                                                                                                                  | item              |                                                                                                       |
| Notebook pages: Pairs, The Tram, Catch, Night Shift, Fuses                                                     | (working) Từng Cặp, Tàu Điện, Chụp Sét, Ca Đêm, Cầu Chì                                                                                  | Notebook pages    |                                                                                                       |
| The Twins' Bestie                                                                                              | (working) Bestie của Song Sinh                                                                                                           | title             | the settled pattern; the twins together                                                               |
| Bad Hair Day                                                                                                   | Tóc Tai Bù Xù                                                                                                                            | item              | the knockout finish, as its session named it; never a word for killing                                |
| Coilworks (frame)                                                                                              | (working) Cuộn Dây                                                                                                                       | frame             |                                                                                                       |
| One Beat (the phase)                                                                                           | Cùng Một Nhịp                                                                                                                            | phase name        | 02-chapters.md's name since `9f220ac`; not "In Sync", a raid trait                                    |
| Out of Sync (the Twins' bars)                                                                                  | Lệch Nhịp                                                                                                                                | status            | on both bars                                                                                          |
| "The Twins ring together."                                                                                     | "Hai Song Sinh ngân cùng lúc."                                                                                                           | stage end         | replaces "defeated!" for this stage                                                                   |
| the wrong note; to snuff                                                                                       | nốt sai; dập tắt                                                                                                                         | terms             | settled; never green, new or young                                                                    |
| Spark, Storm, Supercell; Link Beam, Chain Lightning, Twin Rush, Thunderclap, Polarity, Static Field            | Tia Lửa, Bão Tố, Siêu Bão; Dải Sét Nối, Sét Chuyền, Song Sinh Lao Tới, Sấm Vỗ, Phân Cực, Vùng Tĩnh Điện                                  | raid words        | the raid's chapters and attacks as the game names them (`raid/data-vi.ts`)                            |
| TI                                                                                                             | SI                                                                                                                                       | lettered note     | es SI; zh-Hans, ja, ko not checked. Held, not faded (panels 15 and 15a)                               |
| Finale · out <day> · Coming soon                                                                               | Chương cuối · ra <ngày> · Sắp ra mắt                                                                                                     | next-chapter card | plain                                                                                                 |
| tk!, THWACK, BZZRT, ding-ding, KRZZZT, DING, SPROING, hmmm…                                                    | the same                                                                                                                                 | lettered sound    | never translated                                                                                      |

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice. Spanish, Simplified Chinese, Japanese and Korean are written at
  build time, before the chapter merges, from section 11.
- **Voice check** against `docs/localization.md`: US English, "you",
  contractions; no chat abbreviations, no memes, nothing rude; slang at
  most once a line ("besties" is on the voice's list; "hon" is Auntie Rinse's
  warmth). Fizz's capitals are shouting at its twin, never at the player.
  Buttons stay plain. Vietnamese: "bạn" to the player; champions "mình";
  the twins "ta" and "bọn ta", and each other by name ("Crackle lệch
  tông!"); Auntie Rinse "dì" and "cưng" (a laundry auntie's warmth); particles _nè,
  nha, ha, hông, hổng, xíu, luôn_; no chat abbreviations. "Check" in
  Voltkit's line is the game's own Vietnamese (`quips.voltkit.fastest`:
  "Đừng check").
- **Lengths** (characters, counted by script over all 56 bubbles, captions
  and replies in each language): the longest are, in English, panel 0 (67), panel 1 (66), panel 15 (62);
  in Vietnamese, panel 1 (74), panel 4 (63), panel 0 (62). None is over 80.
- **Puns to carry by meaning:** "Attached" (stuck, and fond), "Who does
  that" (Voltkit, about the thing it is doing), "Power's Back", the twins'
  "WE KNOW" (finally in sync, to be annoyed together), "Two Hearts, One
  Storm" (the game's own line).
- **For the build:** every line through `t()` in the `story` area, six
  languages in the same change; the language specs at 667 × 375 in
  Spanish and Vietnamese, with the clearance and font-fallback checks
  (CLAUDE.md, rules 6, 8, 9).

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md):

| For                                         | Coins     | Also                                                                                                                                                                                                                        |
| ------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First clear of T1, T2, T4–T7 and S2 (seven) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                                                                                                                                                    |
| First clear of T8                           | 150       | 200 XP; 8 shards; the title **The Twins' Bestie** (vi: (working) Bestie của Song Sinh); the chapter's stamp; the note **TI** (vi SI) to sound in the Plaza; the small Storm Twins, tied by their ribbon, move into your den |
| Star chest, 6 stars                         | 60        | the chapter's **comic stickers**                                                                                                                                                                                            |
| Star chest, 12 stars                        | 100       | the **Coilworks frame** (Epic)                                                                                                                                                                                              |
| Star chest, 18 stars                        | 140       | 10 shards                                                                                                                                                                                                                   |
| Star chest, 24 stars                        | 200       | **Bad Hair Day**, the Twins' knockout finish; the stamp turns gold                                                                                                                                                          |
| **The stage list, everything done**         | **1,000** | 900 XP, 32 shards, a title, a frame, stickers, a note, a small Keeper, a knockout finish                                                                                                                                    |
| The four side quests (with the region)      | 30 each   | 20 XP each; a Notebook page each                                                                                                                                                                                            |
| All eight fuses (with the region)           | 60        | the page "Fuses"                                                                                                                                                                                                            |
| Friendship: Coilemur and Voltkit            |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                                                                                                                                               |

The frame, for whoever draws it: the **Coilworks
frame** is copper wire wound round riveted steel, one half with a yellow
charge and one with a blue, meeting at the top in a small plait.

The four new prizes (chosen by the owner on 21 Dec, as LEAD relayed on issue
#320) are designed and built by their own sessions: the Twins' knockout finish (looks only, the same for
whichever champion you play), the stickers, the note and the small Keeper.

**Stickers.** The panels that would make the best ones. Each has to work in
a chat, cut out, with no story round it, for someone who has never seen the
panel; the words are the panel's own, cut short where they must be:

| Panel | The picture                                                         | Words (EN)         | Words (VI)       | For                             |
| ----- | ------------------------------------------------------------------- | ------------------ | ---------------- | ------------------------------- |
| 3     | Coilemur deadpan, Voltkit stuck to the tip of its tail, upside down | We're not besties. | Bạn thân gì đâu. | to a friend you are always with |
| 10    | Fizz and Crackle, face to face over the ribbon                      | WE KNOW.           | BIẾT RỒI.        | good advice, too late           |
| 5     | Crackle, drooping                                                   | …Sigh.             | …Haizz.          | losing to the same trick twice  |
| 11    | two strikes and a ribbon at its brightest, in one round cut         | DING               | DING             | a perfect double                |

None of the four says who is off-key, or where the wrong note hides: a
friend who hasn't played the chapter will see them in the chat.

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars; the Encores pay no coins and ring the stamp.

## 14. What was checked, and what was not

**Checked** on origin/main `3637f73` for the trim (22 Dec): the stage
rows' shape and goals (`chapters/c1.ts`, `star-goals.ts`), what a stage
room can and can't do (`apps/server/src/story/`), the raid's per-raider
counts and `feat()`, the comic's types. The rest was read at `29cdd54` for
the first draft, by the panel numbers it had then:

- Champions (`packages/shared/src/characters.ts`): Coilemur (Electric,
  Grappler; "a living electromagnet. Yanks runners back in and won't let
  go. Clingy."; Electromagnet), Voltkit (Electric, Ranged speedster),
  Auralynx (Aura; Facet Guard).
- The Lobby lines marked † (`i18n/areas/quips/en.ts`, `vi.ts`):
  `quips.voltkit.fastest`, `quips.coilemur.stuckTogether`,
  `quips.coilemur.dontLetGo`, `quips.coilemur.electromagnet`,
  `quips.auralynx.earTufts`.
- The Storm Twins: name, epithet "Fizz & Crackle", color `#ffd65b`,
  signature and blurb (`raid-roster.ts`); `STORM_TWINS` (link, chain,
  field, rush, polarity, clap), `twinKillWindow`, `stormTwinsPattern`
  (`packages/shared/src/raid-storm-twins.ts`); the traits "Bickering" and
  "In Sync" (`RAID_TRAITS`, `raid.ts`); the Ascendant's "Two hearts, one
  storm." (`raid-ascendant.ts`); the stand-ins' `botHint`
  (`apps/server/src/raid-storm-twins.ts`); the chapter and attack names,
  English and Vietnamese (`raid/data-en.ts`, `data-vi.ts`); the tricks in
  `RAID_BOSS_PERKS["storm-twins"]` (`raid.ts`): Voltkit, Auralynx,
  Terradon, Duskveil, Coilemur, Halcyra, Wombolder, Pangrove.
- The Spire's zone 7: kin `voltkit, coilemur, auralynx`; floor 65 "The
  Polar Ring", Echo Captain Coilemur, escort an Echo of Voltkit; the
  polarity mechanic's hint (`spire.ts`); the zone 7 look
  (`spire-court-art.ts`); its Vietnamese name, Vòng Dẫn Điện
  (`spire/vi.ts`).
- Courts (`ARENAS`): Neon Rooftop (its rails), Conductor Ring; the Ring's
  art text (`world-art/conductor-ring.ts`).
- Rules: Ultimate Overload (`arcade.ts`, `chargeUlt` × 4 in
  `apps/server/src/arcade.ts`, and its event mutators Quick match and Orb
  rain), Double time, Turbo, Quick match, Giants (`MUTATORS`).
- Pet looks and Shop lines (`pets.ts`): Abyssal Emperor, Lagoon, DJ Spike,
  Rockstar, Superpup, Honeybee. The Plaza's boba and ball pitch
  (`plaza.ts`).
- With the chapters 2–4 session (its messages, 18 Dec, 12:11 and 12:33 PM
  PT): its residents (none of mine clash after the swaps: Old Ampere and
  Auntie Rinse replace Captain and Blueberry, which its chapters 2 and 3
  use); its chapter 4, panel 4, Auralynx: "The Hum sounds like a sentence
  missing its last word.", echoed in panel 7; Tidefin's arc ("now it waits
  for others"), paid in panel 21. Read from its message, not from its
  branch.
- Rig poses and moods; the comic's split layout (04-systems.md, section 4);
  bubble lengths, by script on this file.

**Not checked:**

- Nothing was run, so every par, wave size and stage length is a
  guess.
- That `ArcadeArena` plays Double time beside Ultimate Overload (T2):
  likely, since both live in the arena's `mutators` set; the build tests
  it.
- How long each stage takes; whether the party rule's numbers balance at
  the Twins (no raid simulation run); whether a half-second window is
  fair on a phone's touch controls (to measure; the eased window is a
  full second either side).
- The other four languages' spelling of the note.
