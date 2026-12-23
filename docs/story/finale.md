# The finale in full: "The Eighth Note"

vi: "Nốt Thứ Tám" · Nature and Aura · no Keeper to tussle, one to meet:
Fawnfare · leads: Mossloth and Auralynx, with Terradon, Pangrove and
Halcyra · five stages, 15 stars · about 15 minutes on a first pass (an
estimate, not measured).

Checked against origin/main `3637f73` (21 Dec 2026, 9:34 PM PT).

Design only, in the shape of [07-chapter-template.md](07-chapter-template.md).
**Revised 22 Dec** (the first version is dcd1542): the last note is the
player's to sound, every stage stands without its comic, every Keeper and
champion has a moment, and the new prizes are in.

**As built, 23 Dec.** All five stages and the comic are on
`claude/story-finale` (44b15eab6), the prizes on `claude/story-finale-prizes`
(8035da7db); neither is on main. The rows, numbers and prizes below follow
that code. The comic grew from 23 panels to **71 pages** in the read-through
both accounts agreed on issue #320: section 10 starts with the list of pages,
and the script under it is the first version. **Where this page and the code
disagree, the code is right.** What the build measured is in its
`docs/story-finale.md`.

Rewards are [05-rewards.md](05-rewards.md)'s; numbers for fights (health,
speeds, timers) are starting points, to be measured with the balance bots
(`scripts/balance/story-stages.ts`) and on a phone before the finale ships.

**What it is for.** For three chapters the player has led a hunt. The
finale lets them reach the bottom of it, be wrong, say so, and then do the
kind thing the whole game has been teaching: stand still and let someone
small land a hit. The story's first line to the player becomes the player's
line, and the scale's last note is the player's to sound.

## Build list

One page for the session that builds this. R, G and C numbers are the rows
of [08-missing-rules.md](08-missing-rules.md).

**The rows**, in the shape of `packages/shared/src/story/chapters/c1.ts`.
`STAGE` pays 60 coins, 100 XP and 2 shards; `OCTAVE` 150, 200 and 8;
`TUSSLE` 100, 100 and 2, the title **Eighth Note**, three items and the note
high DO (section 13). Two kinds and `encore: null` are new, and are suggestions:

<!-- prettier-ignore -->
```ts
{ id: "finale", order: 8, element: "Nature", keeper: null,
  leads: ["mossloth", "auralynx"], after: "c7", finale: "finale-t5", since: SINCE, stages: [
  { id: "finale-t1", trail: "main", follows: null, kind: "waves",
    place: { spireZone: 1 },
    foes: [
      { champion: "wombolder", level: "normal", echo: true, wave: 0 },
      { champion: "tidefin", level: "normal", echo: true, wave: 0 },
      { champion: "duskveil", level: "normal", echo: true, wave: 1 },
      { champion: "astrabun", level: "hard", echo: true, wave: 1 },
      { champion: "lumoth", level: "normal", echo: true, wave: 2 },
      { champion: "pyranda", level: "hard", echo: true, wave: 2 },
      { champion: "coilemur", level: "hard", echo: true, wave: 2 },
    ],
    allies: ["pangrove"],
    goals: [{ kind: "clear" }, { kind: "no-down" },
      { kind: "ultimate", times: 2 }],
    after: [], encore: null, firstClear: STAGE, since: SINCE }, // R1
  { id: "finale-t2", trail: "main", follows: null, kind: "teams",
    place: { court: "crystal-hollow" },
    foes: [
      { champion: "mossloth", level: "normal", echo: true },
      { champion: "terradon", level: "normal", echo: true },
    ],
    allies: ["cindrake"], rounds: 2, rules: [{ kind: "mutator", id: "glass" }],
    goals: [{ kind: "clear" }, { kind: "round-above", health: 0.5 },
      { kind: "ally-no-down", allies: ["cindrake"] }],
    after: ["finale-t1"], encore: null, firstClear: STAGE, since: SINCE },
  { id: "finale-t3", trail: "main", follows: null, kind: "waves",
    place: { spireZone: 1 },
    foes: [
      { champion: "glacelle", level: "normal", echo: true, wave: 0 },
      { champion: "shadopus", level: "normal", echo: true, wave: 0 },
      { champion: "mystowl", level: "hard", echo: true, wave: 1 },
      { champion: "sunbara", level: "normal", echo: true, wave: 1 },
      { champion: "voltkit", level: "hard", echo: true, wave: 2 },
      { champion: "you", level: "hard", echo: true, wave: 2 },
    ],
    allies: ["cindrake", "auralynx"], rules: [{ kind: "escort", body: "fawnfare" }],
    goals: [{ kind: "clear" }, { kind: "escort-above", health: 0.5 },
      { kind: "no-ultimate" }],
    after: ["finale-t2"], encore: null, firstClear: STAGE, since: SINCE }, // R1, R4, R6, G9
  { id: "finale-t4", trail: "main", follows: null, kind: "medley",
    place: { spireZone: 1 },
    foes: [],
    goals: [{ kind: "clear" }, { kind: "under", seconds: 70 },
      { kind: "no-note-missed" }],
    after: ["finale-t3"], encore: null, firstClear: OCTAVE, since: SINCE }, // R8, G12
  { id: "finale-t5", trail: "main", follows: null, kind: "first-tussle",
    place: { spireZone: 1 },
    foes: [],
    goals: [{ kind: "clear" }, { kind: "lands-under", seconds: 10 },
      { kind: "bump-back", seconds: 0.5 }],
    after: ["finale-t4"], encore: null, firstClear: TUSSLE, since: SINCE }, // R9, G13
], chests: [
  { stars: 5, reward: { coins: 80, items: [{ id: "stickers-finale", since: SINCE }] } },
  { stars: 10, reward: { coins: 120 } },
  { stars: 15, reward: { coins: 200 } },
], friends: [
  { champion: "pangrove", deed: 2, stage: "finale-t1" },
  { champion: "mossloth", deed: 2, stage: "finale-t2" },
  { champion: "auralynx", deed: 2, stage: "finale-t3" },
] }
```

`stickers-finale` is made (High Note stickers / Sticker Nốt Cao, on `claude/story-stickers`, e19c9fb22), and the built 5-star chest pays it with its
80 coins. The `friends` rows aren't in the built chapter yet either.

**Friendship** (`StoryChapter.friends`, in #1552, not on main yet). These
three close the list: with them all eighteen champions have both deeds.

| Champion | Deed | Stage | Why this one                                                           |
| -------- | ---- | ----- | ---------------------------------------------------------------------- |
| Pangrove | 2    | T1    | beside you, in front, digging (deed 1: chapter 1's T5)                 |
| Mossloth | 2    | T2    | you fight the Echo of the day it met Terradon (deed 1: chapter 2's S1) |
| Auralynx | 2    | T3    | beside you, where it is quietest (deed 1: chapter 4's T2)              |

**What each stage needs**

| Stage | On main                                                                                           | Missing                                                                                                                  |
| ----- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| T1    | waves with named Echoes, `no-down`, `ultimate`                                                    | Pangrove beside you in a Spire room (R1)                                                                                 |
| T2    | everything                                                                                        | nothing                                                                                                                  |
| T3    | waves, `no-ultimate`                                                                              | Cindrake and Auralynx beside you (R1); Fawnfare as the `escort` (R4); an Echo of you (R6); `escort-above` (G9)           |
| T4    | `under`; the raids' own Shared Meteor, prison, lantern, runes, relay, braziers                    | the medley room (R8); `no-note-missed` (G12)                                                                             |
| T5    | Fawnfare's rig and its headbutt pose                                                              | First Tussle's room (R9); `bump-back` and `lands-under` (G13)                                                            |
| All   | `keeper: null` (a chapter may have none); a comic says whether it was skipped (`comic-screen.ts`) | a stage with no Encore: `StoryStage.encore` is required today (R10); an opening for a player who skipped the comic (R11) |

**The Octave** (section 8 has the why): seven spots on a ring of 230 px
round the middle of the floor (800, 450), clockwise from the top. One note
is 7 s: 2 s to see it, 4 s to do it, 1 s to hear it. Then the chord hangs for
2.5 s. Clean, 51.5 s. Its numbers: `OCTAVE`
(`packages/shared/src/story/octave-game.ts`).

| #   | Note         | Keeper      | Spot        | What you do                         | Numbers                                                                    |
| --- | ------------ | ----------- | ----------- | ----------------------------------- | -------------------------------------------------------------------------- |
| 1   | DO (vi ĐÔ)   | Cragmuff    | (800, 220)  | Stand under the meteor              | the raid's circle, 125 px; lands 3.2 s after its mark                      |
| 2   | RE (vi RÊ)   | Tidelotl    | (980, 307)  | Pop the bubble                      | 3 hits by you in 4 s; it drifts 40 px/s                                    |
| 3   | MI           | Inkpurr     | (1024, 501) | Catch the lantern that has a shadow | three fall for 2.5 s, one with a shadow; be within 60 px as it lands       |
| 4   | FA           | Snoozaku    | (900, 657)  | Step on the rune you saw            | one rune shown for 1.5 s, then four blank pads, 56 px, 90 px off the spot  |
| 5   | SOL (vi SON) | Prismell    | (700, 657)  | Take the beam, pass it on           | stand within 65 px, aim within 20° of Lumoth for 1 s without a break       |
| 6   | LA           | Lumiwick    | (576, 501)  | Hold the ring                       | 65 px for 2 s; one gale, 220 px of push unless you walk into it            |
| 7   | TI (vi SI)   | Storm Twins | (620, 307)  | Hit Fizz on the beat                | the ribbon brightens for 2 s; within 0.5 s of its fullest, before or after |

A miss: a sour hum, 1 s, and that note again. The second miss at one note
widens it (a radius by a third, a time by half). Nothing in the room hurts
you and the stage can't be lost.

**First Tussle** (section 8): Fawnfare starts 280 px from you, at the first
spot (800, 220). Hello, 1 s. Then trots to you at 170 px/s (the slowest
champion runs 222), stops 70 px away at your side, wobbles for 0.6 s, headbutts (0.7 s,
contact at 0.45 s, 44 px between you as it touches, 1 damage). A chase of 5 s
without reaching you counts as a miss. A miss: it sits for 0.8 s,
shakes its head, comes again, 15 px/s faster each time. From the fourth try
it can't miss. Your damage to it stops at 1 health of 100: it sits down
dizzy, laughs, and is up in 1.5 s with 50. No status sticks to it. Its numbers:
`FIRST_TUSSLE` (`packages/shared/src/story/first-tussle.ts`). The stage
clock stops at the hit. Then the room **waits for you**: the eighth button is
the only one lit, and your bump back sounds the note and wins the stage. The room rings on for
3 s, and the last page opens inside them.

**The comic**, as first scripted (71 pages now: section 10): 22 main panels,
two replies (inside 8 and 16), "Previously" (0). No cliffhanger, no "In the dark".

| Panels     | Cast                                                                       | Backdrop (new: three)                                                                        | Poses past main's                     | Sounds to add                                   |
| ---------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------- |
| 0          | chapter 7's panel 18 (C7)                                                  | the world map at night                                                                       |                                       | none                                            |
| 1, 2       | you, Cindrake, Voltkit, Wombolder, Terradon, Pangrove, the hunt far behind | `vale-wide`, `vale-medium` (on main) with a **night** light and seven colors of sky          |                                       | many feet, shushing                             |
| 3, 4       | Pangrove, Cindrake, Auralynx, you, two mossy Echoes                        | `root-tunnel`: earth, amber, roots as thick as doors                                         |                                       | digging (`burst`, `patter`), an echo of a shout |
| 5–9        | Fawnfare (C3), the hunt                                                    | `root-cavern`: the hall under the Coliseum, one light                                        | Fawnfare: hum, sit, stand             | the tiny **mm…**; the world holding its breath  |
| 10–13      | Mossloth on Terradon, Wombolder, Auralynx, Voltkit; the Keepers (C1)       | `root-cavern`, warmer each panel                                                             | sit                                   | seven landings, each its own                    |
| 14–18      | Fawnfare, Halcyra, Prismell, Crackle, Cragmuff, you                        | `root-cavern`; 17 on `burst`                                                                 | Fawnfare: walk, headbutt, both stages | TI held; **bonk**; the note **DO!**             |
| 19         | Acorn, DJ Spike, the band (C2)                                             | three stills: the dry well, `coilworks-wide`, `shallows-wide` (C7)                           |                                       | the chord arriving in three places              |
| 20, 21, 22 | everyone; a newcomer (C2)                                                  | `root-cavern`; `plaza-fountain` (chapter 4's) at evening; `plaza-gate`: the Plaza's own gate | sit                                   | eight jets of water, one chord                  |

`plaza-gate` is a picture of what the Plaza already paints. Panel 21 has
eighteen champions: those behind the first row are painted into the
backdrop's middle layer, not live rigs (at most eight live in any panel).

## 1. The finale as a stage list

| After    | Comic                                            | Then                        | Opens                                                    |
| -------- | ------------------------------------------------ | --------------------------- | -------------------------------------------------------- |
| the card | "Previously" (panel 0), panels 1–2               | T1, The Hunt                |                                                          |
| T1       | panel 3                                          | T2, Down                    |                                                          |
| T2       | panels 4–9, with your reply (8)                  | T3, Shh                     |                                                          |
| T3       | panels 10–13                                     | T4, The Octave              |                                                          |
| T4       | panels 14–16, with your line (16)                | T5, First Tussle            |                                                          |
| T5       | panels 17–22, then "The Eighth Note" and the end | the results, then the Plaza | the title, the aura, the entrance; Fawnfare in the Plaza |

In the stage list, the finale is five stops going **down** under the
Spire's medallion, where every other chapter's trail goes across. The
seeds, the cavern on foot and the walkers in the Vale wait for the region.

**Why 22 panels, not 14.** It closes seven long questions and says goodbye
to eighteen champions and seven Keepers. Two of the panels have no words at
all. The long stop after T2 (six panels) is on purpose: that is
where the story turns.

**No Encore.** A baby's first tussle happens once, and the Octave played at
Hard would only be the same dance, faster. The stars can be played for
again; "all fifty-six Encores" in [05-rewards.md](05-rewards.md) is seven
chapters of eight.

## 2. The region: the Roots

vi: Miền Rễ. Two places. First **Stonewool Vale at night**: chapter 1's own
map with new light, and in its sky the seven Keepers' colors, one band each,
not quite meeting. Then, down Pangrove's tunnel, **the Roots**: a cavern
under the Raid Coliseum where the Spire's foundations go into the ground and
something has grown round them.

Size of the cavern: 1600 × 1100 world px. You come in at the west, high up,
and the floor is at the bottom.

```
 0                 400               800               1200             1600
 +-----------------+-----------------+-----------------+-----------------+
 |  the Coliseum's floor, from underneath (dust falls when it hums)      |
 |        \ | /           THE SPIRE'S FOOT          \ | /                |
 | PANGROVE'S    roots    a great stone peg, ringing     roots  (s6)     |
 | TUNNEL  \                     | | |                                   |
 | [T2]     \  (s1)         .----'-'-'----.          THE OLD GARDEN      |
 |           '--------.    /   THE HALL    \      a rusty watering can,  |
 |  THE LONG ROOT      '--|   [T3] [T4]     |--   a flat stone Mossloth  |
 |  a root wide enough    |   [T5]          |     sat down on (s5)(s8)   |
 |  to walk on (s2)(s3)    \  one light    /                             |
 |                          '-----. .-----'      THE NEST                |
 |        (s4)                    | |            leaves, a hollow the    |
 |                             (s7) the drip     size of a champion      |
 +-----------------+-----------------+-----------------+-----------------+
   [T2]–[T5] stage doors ([T1] is in the Vale)      (s1)–(s8) seeds
```

| Area                  | What is there                                                                                        | Opens        |
| --------------------- | ---------------------------------------------------------------------------------------------------- | ------------ |
| **The Vale, night**   | Chapter 1's whole map. Every traveller the season met has come and lit a lamp by the road            | at once      |
| **Pangrove's tunnel** | Down from the spot Terradon sleeps on, past amber and old roots                                      | main quest 1 |
| **The Long Root**     | A root wide enough to walk on, going down in a spiral; if you stand still it hums through your feet  | main quest 2 |
| **The Hall**          | A round floor of packed earth under the Spire's foot. One small light in the middle                  | main quest 2 |
| **The Nest**          | A hollow of leaves, the size of a champion, with hoofprints going round and round it                 | main quest 3 |
| **The Old Garden**    | A watering can, rusted through; a flat stone, worn to the shape of someone who sat down for a minute | main quest 3 |

How the Roots show the trouble: each time the small voice joins in, dust
falls from the Coliseum's floor above, the Spire's foot rings sour, and the
light in the middle goes out for a breath, ashamed. After the finale it all
rings clean, green comes up along the Long Root in the order the notes were
played, and the light stays on.

## 3. Who lives here

Nobody, until now. The Vale is full, though: every traveller who left with
you has come (Captain Barnacle, Wick, Skye, Gilt, Zip, Buzz), and Pillarfoot
gives them soup.

| Who          | Drawn as               | Where                    | Personality                                                                                                                                       |
| ------------ | ---------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fawnfare** | its own rig, `newborn` | the Hall                 | Tries so hard to be good. Curious the second it stops being scared. Never talks: _mm…_, _hm?_, _HMMM!_, and once, _DO!_                           |
| **Mossloth** | the champion           | on Terradon's back       | "Patience grows the best gardens. And wins." Did the most important thing anyone has done, and forgot. Not sorry, exactly. vi: "mình"             |
| **Terradon** | the champion           | on the road, then below  | "I'm two hundred. Naps keep me young." Has slept on the warm spot all season without asking why it was warm. vi: "mình", calls Mossloth "bạn già" |
| **Auralynx** | the champion           | wherever it is quietest  | "My ear tufts can hear your plans." Explains twice, in short sentences, and never says "obviously". vi: "mình"                                    |
| **Pangrove** | the champion           | the front, digging       | "Want to see me dig? I'm very good at it." Told everyone about the sprout in chapter 1. vi: "mình"                                                |
| **Halcyra**  | the champion           | far away, then very near | "Sniper rule one: be very, very far away." Breaks rule one. vi: "mình"                                                                            |
| **Cindrake** | the champion           | in front                 | "Small but spicy. Mostly spicy." Said "Then let's go snuff it", and is the first to stand in the way. vi: "mình"                                  |
| The Keepers  | the raid bosses        | the Hall, from T4        | Each arrives the way its raid begins. On their best behavior, which is not very good                                                              |

## 4. Main quests

| #   | Quest            | Steps                                                                                                                                                                          | Stage | Opens                    |
| --- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ------------------------ |
| 1   | **The Hunt**     | Walk in at Trail's End, at night, with everybody (`reach`). Wake Terradon (`talk`). Follow the sprout to where it points straight down. Seven Echoes don't like the noise (T1) | T1    | the tunnel               |
| 2   | **Down**         | Follow Pangrove down (`reach`). Two old, mossy Echoes sit at the bottom as if they were waiting (T2). Walk the Long Root to the light                                          | T2    | the Hall                 |
| 3   | **Shh**          | See what it is. Say you were wrong. Keep it safe (T3). Then find the watering can and take it to Mossloth (`find`)                                                             | T3    | the Nest, the Old Garden |
| 4   | **The Octave**   | The Keepers come down. Play all seven notes for it (T4)                                                                                                                        | T4    |                          |
| 5   | **First Tussle** | You know what to say (T5)                                                                                                                                                      | T5    | the Plaza's eighth jet   |

## 5. Side quests

None. The season's twenty-eight are done by now, or wait behind: nobody
runs an errand past a crying baby. (`05-rewards.md` counts 28 = 7 × 4.)

## 6. Collectibles: eight seeds

Round brown seeds with a green split, each humming the finale's note very
softly, and each a little sharper the closer you stand. They fell off
Mossloth, who has been shedding them for a hundred years. All eight give the
page **"Things Grow"** and 60 coins, and are planted, by you, along the road
at Trail's End, where they come up one a day.

| #   | Where                                                                   |
| --- | ----------------------------------------------------------------------- |
| s1  | At the bottom of the tunnel, in the moss where the two old Echoes sat   |
| s2  | On the Long Root, in a hoofprint                                        |
| s3  | Under the Long Root, only seen when you stand still and it hums         |
| s4  | In the wall by the entrance, beside a tunnel of Wombolder's that missed |
| s5  | In the watering can                                                     |
| s6  | High on the Spire's foot, reached by a dash-jump from a root            |
| s7  | By the drip, in the only puddle                                         |
| s8  | Under the flat stone Mossloth sat down on "for a minute"                |

## 7. The stages

Five, fifteen stars. Every champion but two is met once as an Echo or stands
beside you; none is a foe twice. The rules are the finale's share of the
budget in [02-chapters.md](02-chapters.md): **Glass cannon** and **Protect**.

| Stage | Name         | Kind         | Court                                 | The fight                                                                                                                     | Rule                                                  | ★ 2 (skill)                    | ★ 3 (story)                                      |
| ----- | ------------ | ------------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------ | ------------------------------------------------ |
| T1    | The Hunt     | waves        | the Spire's zone 1 court, night light | You and Pangrove against the Echoes of the seven chapters' leads: two, two, three (Normal)                                    | none                                                  | Never go down                  | Land two ultimates (you did want to be heard)    |
| T2    | Down         | teams        | Crystal Hollow                        | You and Cindrake against two very old Echoes, Mossloth and Terradon (Normal), first to two rounds                             | **Glass cannon** ("Every hit deals 50% more damage.") | Win a round above half health  | Cindrake never goes down (it is always in front) |
| T3    | Shh          | waves        | the Spire's zone 1 court, root light  | You, Cindrake and Auralynx keep Fawnfare safe from six Echoes: two, two, then Voltkit's and **your own** (Normal, yours Hard) | **Protect** (Fawnfare, which follows you)             | Fawnfare stays above half      | Win without an ultimate (it scares it)           |
| T4    | The Octave   | medley       | the same floor, open                  | Seven notes in under a minute, one from each Keeper                                                                           | none                                                  | Finish in under 1:10           | Not one note dropped                             |
| T5    | First Tussle | first tussle | the same floor, open                  | You and Fawnfare. It lands one, you bump back, and the note is yours to sound                                                 | none                                                  | Let it land within ten seconds | Bump back: a basic within half a second of its   |

Notes:

- **T1 and T3 are one stage seen twice.** The same court, the same number of
  waves, friends beside you. In the first you come loudly for something; in
  the second you stand in front of it. Their third stars say so: land two
  ultimates, then win without one.
- **T2's two Echoes are the oldest in the world**: they were left by the
  tussle Terradon and Mossloth had the day they met. Nobody knows it yet.
  Panel 11 tells it, one stage later, and the player remembers who sat at
  the bottom of the tunnel. They fight like old friends: slow, mossy, and
  each always near the other. Under Glass cannon a slow hit is a big one.
- **T2 is on Crystal Hollow** because chapter 1's Amber Dig, Wombolder's
  tunnels, is the way into it: the hunt goes down past where the player once
  stood (chapter 1's T2).
- **T3's last Echo is you**: your champion, in its default look, as in
  chapter 3's S2. Chapter 5 showed it by the fountain ("It had your face."
  "Every tussle leaves one."). The season's noise was yours too. Cindrake,
  as it comes in: "That one's yours." (vi: "Con đó của bạn đó.")
- **No stage has a role-only foe**, so no Echo is ever Pangrove's while
  Pangrove stands beside you.
- Normal bots, small waves: chapter 1's T3 taught that two, three and three
  is too many alone (35% of clears for a Normal bot; one, two, three, 67%).
  T1 has seven Echoes and one ally; T3 six, two allies and someone to guard.
  Both must be measured.

### Every stage stands without its comic

Some players skip comics, and stars are played for again without them. The
game knows when a comic was skipped. Then, and on a replay, the stage opens
with a few seconds of its own, in the room, before its clock starts. The
words are the skipped panels' own keys, so six languages get one new line,
not a second script. A tap moves each line on, so somebody back for a star
loses a second or two, not the mood. Whoever read the comic goes straight in.

| Stage | Its own opening                                                                                                                                          | Lines (from panel)                                                                                                |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| T1    | The road at night, lamps behind you                                                                                                                      | Cindrake: "EVERYBODY QUIET! WE'RE SNEAKING!" (1)                                                                  |
| T2    | The two Echoes sit with their backs to you; they turn their heads                                                                                        | Cindrake: "Who are THEY? They've got moss on!" · Auralynx: "Old ones. Somebody tussled here, long before us." (3) |
| T3    | Black. One small light comes up on Fawnfare, hooves over its mouth: **mm…**, **hic**. For 2.5 s nobody says anything                                     | Pyranda: "…It's a baby." · Cindrake: "…I brought everybody." (6) · then your one choice: ▸ I was wrong. (8)       |
| T4    | The seven names light on the floor, one by one, and stop short                                                                                           | Voltkit: "AND?!" · Auralynx: "The Hum isn't broken. It's one note short." (12)                                    |
| T5    | Fawnfare trots up and stops. Wombolder looks at you: "First thing I ever said to you. Your turn." (vi: "Câu đầu tiên tui nói với bạn đó. Tới lượt bạn.") | your one choice, which rings the bell: ▸ You're new. New ones get a tussle. It's manners. (16)                    |

- The new line, Wombolder's in T5, is only for players who skipped panel 16.
  There the silence says it better.
- Who planted it, and the rest of the mystery's answers, are in the
  Notebook's "Clues" page either way
  ([02-chapters.md](02-chapters.md), "The mystery thread").
- **One thing this needs from chapter 1:** a player who skipped the season's
  first comic never heard the line this pays off. Chapter 1's T1 should open
  the same way: Wombolder, before the bell, "You're new. New ones get a
  tussle. It's manners.", the same key. It is the first row of
  `STAGE_OPENINGS` (R11), not on main yet.

### The first seconds of "Shh": it backs away from you

For everybody, comic or not. The room opens with no Echoes in it, only
Fawnfare in the middle, and you.

- **Walk towards it, and it backs away**, hooves over its mouth, at your
  own speed, and its light dims with each of your steps. Nobody comments.
- **Cast or dash before it trusts you, and it flinches**: one hop back of
  80 px, its light down a quarter. Nothing hurts it.
- **Stand still for one second**, and the light comes up again. It takes one
  hoof down (0.7 s), walks to **you**, and stops at your heel. From then on it
  follows.
- **After 8 s it stops waiting for that**, and comes whatever you do; by 13 s
  it has come.
- **Cindrake and Auralynx stand and watch.** The camera is close on the two of
  you.
- **Then you look at each other for 1 s**, the camera eases out over 1.35 s,
  and only then the first Echoes. It has its small health bar from here.

Its numbers: `SHY_START` (`packages/shared/src/story/shy-start.ts`). It waits
at (862, 440). "Shh", the Octave and First Tussle are all played on one
floor, the hall under the roots (`roots-court`).

So the player learns with their own thumb what the party looked like from
down there, and what to do about it, before a word of help. It is also the
whole of T5's lesson: be still.

### Fawnfare in "Shh" (the escort)

- **Health 80**, drawn small under it (`STORY_ESCORTS.fawnfare`). This page
  first said 300, and at 300 nobody lost it. The build measured 96 games a
  level: Normal bots win 85% and keep it above half in 40%; Hard ones 97%
  and 51%; the human-like bot 99% and 60%.
- **It has no name yet.** Its bar shows no name, the room calls it "?" and the goals say "it", until the Twins name it after First Tussle.
  Two foes in three go for it and one for you or your allies, so a player who
  only looks after themselves loses it.
- **It follows you**, 90 px behind, on the side away from the nearest foe.
  It runs at 250 px/s and catches up faster past 200 px (320). It never
  leads, never gets stuck on a corner for more than half a second (it is put
  back beside you with a leafy pop), and it can't be pushed.
- **When you stand still, it calms down.** Within 120 px of you, with nobody
  hit for 2 s, it stops covering its mouth and hums, and mends 6 health a
  second. The hum is a shade less wobbly each wave. This is how the player
  learns what T5 will ask: be still.
- **A foe that hits it** makes it squeak (_HMMM!_) and every Echo wobble for
  0.4 s: the noise hurts them as much as it hurts it.
- **It is never knocked out.** At 0 it dives under the roots, and Cindrake
  says "It hid. It's okay. Again. Softer." (vi: "Nó trốn rồi. Hổng sao. Lại
  nha. Nhẹ thôi."). The stage is lost, and starts again from its first wave. The
  line stands on the results sheet.
- **The two allies share the work:** Cindrake goes out to meet what comes;
  Auralynx stays within 120 px of Fawnfare, and turns to face the side the
  next wave will come from a second before it does (its ear tufts hear it).
- **Expressions:** scared, then curious when it calms, humming when it hums.
  Newborn stage throughout. Poses walk, stand, hum.

## 8. The Octave, and First Tussle

### T4: The Octave

**What it is.** Seven raids in under a minute. Each Keeper plays its note
once, and playing it with them takes the one move their raid taught. The
player has done all seven; now they are one dance. It is the season's
"previously on", played, not watched.

**How it runs.**

1. The floor is open. The seven Keepers stand round it, outside the ring of
   spots, big and dim. You and Fawnfare are in the middle; the party is
   round the wall. No health bars, no cooldown on anything but your dash.
2. Your basic, dash and jump work. Skills and the ultimate rest: the skill
   buttons show the seven notes instead, one lit after another (the
   ultimate's button is the eighth, a cream "?").
3. A Keeper lights up. Its spot lights on the floor, 200 px from the last
   one: under a second's run for the slowest champion (222 px/s). One line
   on the HUD says what to do.
4. You do it: its note rings, lettered, and **holds**, softly, under
   everything after. Its spot stays lit in its color. The next lights on
   the last beat.
5. A miss: a sour hum, the held notes dip, and that note plays again. The
   others stay lit.
6. After TI: seven spots lit, one gap at the top where the ring began. The
   chord hangs. Nothing comes. The stage ends **on the itch**, and the comic
   takes it from there.

**The beat is Fawnfare's.** It trots at your heel and hums one short note at
the start of each: 7 s is two bars of four at about 69 beats a minute, a
walking pace. It is flat on the first and nearly true by the seventh.

**The seven lines on the HUD**, and what each Keeper says as it plays (a
bark over its head, one each, never needed):

| #   | HUD (EN)                              | HUD (VI)                         | The Keeper (EN)                  | The Keeper (VI)                       |
| --- | ------------------------------------- | -------------------------------- | -------------------------------- | ------------------------------------- |
| 1   | Stand under it.                       | Đứng ngay dưới nó.               | Cragmuff: Heavy. Good.           | Cragmuff: Nặng. Tốt.                  |
| 2   | Pop it. Three hits.                   | Chọc bể nó. Ba cái.              | Tidelotl: I got in on PURPOSE!   | Tidelotl: Trẫm CỐ TÌNH chui vô đó!    |
| 3   | Catch the one with a shadow.          | Bắt cái đèn có bóng.             | Inkpurr: That one. …Well done.   | Inkpurr: Cái đó. …Giỏi.               |
| 4   | Step on the rune you saw.             | Bước lên ấn vừa thấy.            | Snoozaku: mm… and a snack after… | Snoozaku: ưm… xong rồi ăn vặt nha…    |
| 5   | Take the light. Aim it at Lumoth.     | Nhận ánh sáng. Nhắm qua Lumoth.  | Prismell: Don't hog it, darling. | Prismell: Đừng giữ một mình nha cưng. |
| 6   | Hold the ring. Walk into the wind.    | Giữ vòng. Đi ngược gió.          | Lumiwick: HAH! Hold on!          | Lumiwick: HA! Bám chắc vô!            |
| 7   | Hit Fizz when the ribbon's brightest. | Đánh Fizz lúc dải sét sáng nhất. | Fizz: NOW! Crackle: …Now.        | Fizz: BÂY GIỜ! Crackle: …Bây giờ.     |

Its raid words (rune, ribbon, ring) take the names the raid's own files
give them in each language; "ấn", "vòng" and "dải sét" are working words
here.

**Fair on a phone.** Nothing asks for two things at once. Aim, in 5, is
helped: within 20°, and Lumoth is on the open side. Every cue is a shape and
a sound as well as a color. Reduce motion keeps each cue and stills the
camera; there is no flash quicker than 0.3 s in and out.

**What it costs a frame.** One Keeper moves at a time; the other six are
their painted pictures. All seven bosses' art is loaded behind the loading
screen, never in the stage (`match-nothing-loads`, CLAUDE.md), which is the
one real cost of this stage: seven raids' sheets at once. The build measures
that memory on an old phone first, and if it is too much, six of the seven
come as one painted backdrop each.

### T5: First Tussle

**What it is.** A fight you win by letting a baby land a hit, and then
answering it. First the button you don't press; then the one only you can.

**Fawnfare's behavior**, step by step:

| Step       | It does                                                                                                                                    | Numbers                                                                     | Pose, expression        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- | ----------------------- |
| Hello      | Stands at the gap in the ring, looks at Halcyra (who nods), looks at you                                                                   | 1 s                                                                         | stand, curious          |
| Trot       | Comes to your side, not your front, so both faces and the hit are seen whole; legs not agreeing                                            | 170 px/s, +15 each miss, never over 215; 5 s without reaching you is a miss | walk, determined        |
| Wobble     | Stops short. Digs its hooves in: nothing pushes it now. Aims. Shuts its eyes (Halcyra, from the side: "Open.")                             | at 70 px, 0.6 s                                                             | stand, determined       |
| Headbutt   | The one move                                                                                                                               | 0.7 s, contact at 0.45 s, 44 px, 1 damage                                   | headbutt, determined    |
| Miss       | Goes past you and sits down, surprised                                                                                                     | 0.8 s                                                                       | sit, curious            |
| You hit it | Giggles; a big hit makes it slide a little                                                                                                 | pushed at most 40 px                                                        | walk, happy             |
| Dizzy      | At 1 health sits down, stars round its fork, laughing, then up again                                                                       | 1.5 s; back to 50 health                                                    | sit, happy              |
| **bonk.**  | The hit lands, and everything stops: Fawnfare's fork against your middle, looking up. The seven notes hang, and the gap in the ring lights | no limit: it waits for you                                                  | headbutt, held; curious |
| **DO!**    | You bump back. The note rings out, and its coat turns from newborn to `tuned`                                                              | at your press; the coat takes 1 s                                           | headbutt, then happy    |

- **The last note is yours.** Since "The Octave" the skill buttons have been
  the seven notes, with a cream "?" on the ultimate's. When the hit lands,
  that eighth button is the only one lit, and it reads **DO** (vi **ĐÔ**).
  You can't walk off:
  you are held, eye to eye, and the camera comes closer. Press it, or your
  basic (either counts for the third star): your champion leans down and bumps back, once,
  gently, and _that_ is the sound. A basic already on its way when the hit
  lands counts as the press.
- **Nobody plays it for you.** No timer. After 4 s the button breathes. After
  8 s Auralynx: "It takes two." (vi: "Phải có hai người mới kêu.").
  After that the room only waits. Why it takes two is panel 20's answer:
  Aura is what you hear when two notes meet, and the player has just made it.
- **The cut.** The light that opens where the two touch is panel 17's page,
  and the note carries across without a break. If the comic is skipped, the
  room plays the coat, the green and the last chord itself.
- **It can't be beaten and you can't lose.** There is no timer on the
  screen. Your health bar is there so the player sees the one point go.
- **If you run,** it follows, and a chase of 5 s counts as a miss. From the fourth try it always reaches you:
  the room walks it in. If you stand still from the start, it lands in about
  3.8 s.
- **What the others say**, only if it is needed: after the first miss,
  Halcyra: "Aim, breathe, wait… wait… now." †; after the second, Wombolder:
  "You could hold still, you know. It's manners." (vi: "Bạn đứng yên cũng
  được mà. Phép lịch sự đó."). Nobody scolds you for hitting it: that is
  manners too.
- **The stars.** ★★: the hit lands within ten seconds of the bell, which
  leaves room for one dodge. ★★★: **bump back**. A basic of yours, or
  your answer on the eighth button, comes within half a second of its headbutt landing on you; a basic may also come that much before.
  The server judges by the time you swung, so a bolt still in the air
  counts; the slowest basic comes every 0.6 s, so the full second always has
  room for one. You always bump back in the end; the star is for doing it as
  a hello, at once.
- **The words for the goals:** "Let it land within {n} seconds" (vi: "Để nó
  húc trúng trong {n} giây"), "Bump back within half a second" (vi: "Húc
  chào lại trong nửa giây").
- **How it ends.** No "Victory", no "defeated". The stage's end reads
  **"Tussle: a draw."** (vi: "Vờn xong: hòa."). It comes after the last
  page, with the results; if the comic was skipped, straight after the note.

## 9. The mystery, closed

Every question of "The mystery thread" ([02-chapters.md](02-chapters.md)),
and where the finale answers it. None is answered in a caption: each is said
by the one who kept it, or seen.

| #   | The question                          | Answered                                                                                                              | Panel    |
| --- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------- |
| M1  | Why has the Hum gone wrong?           | Auralynx: "Nothing's broken. It's one note short."                                                                    | 12       |
| M2  | Where is it coming from?              | Seen: under the road, under the Coliseum, under the feet of the first Keeper you met, who was "holding its roof"      | 2, 5, 13 |
| M3  | Who is "the gardener"?                | Terradon to Mossloth: "You planted it the day we met." And why the note in the bottle stopped: "I forgot to say who." | 10, 11   |
| M4  | What does Mystowl know?               | "I didn't say. You wouldn't have listened. You're listening now."                                                     | 7        |
| M5  | What is the wrong note?               | Fawnfare                                                                                                              | 5        |
| M6  | Why won't Lumiwick let them snuff it? | "A small light, scared of going out. I know one when I see one."                                                      | 13       |
| M7  | Why does Acorn hum just one note?     | Never said. In panel 19 Acorn hums the same note it always has, and everything else has come round to it              | 19       |

And the small ones the season left lying about:

- **Pangrove's sprout** (chapter 1, "Don't mind the sprout"): it points
  straight down (panel 2).
- **Tidelotl's "See?"** (chapter 2, unanswered): panel 9. It was half right:
  tussling shook the Echoes loose, and nobody was wrong to tussle.
- **The eighth chair** (chapter 7, panel 7a): panel 19.
- **"A sentence missing its last word"** (chapter 4): panel 12.
- **Why Terradon was asleep on the road** in the first panel of the season:
  the spot is warm, and it hums (panel 2).
- **Who tussled first?** Not asked by anyone until T2; panel 11.

**The hunt is over because of what it was**, not in spite of it: the noise
that scared Fawnfare is the noise it needed. That is said once, by nobody:
T4 is loud.

**No cliffhanger.** One door is open, in one line (panel 21): it is going to
grow.

## 10. The comic, panel by panel

### The 71 pages, as built

In the order they are read, by the ids in
`apps/client/src/story/comic/chapters/finale-*.ts` (counted by a script over
those files). "From" is the panel of the script below, or the page of the
read-through ([the list](https://github.com/litojace/element-arena/blob/claude/story-read-through/docs/story/read-through/finale.md),
F1 to F20) it comes from. The words are in
`apps/client/src/i18n/areas/story/finale-<language>.ts`, and only there.

| Comic                   | From               | Pages                                                                         |
| ----------------------- | ------------------ | ----------------------------------------------------------------------------- |
| `c8.opening`, before T1 | Previously (0), F1 | `hum-so-far`, `where-you-started`                                             |
|                         | 1                  | `road`                                                                        |
|                         | F2                 | `hello`                                                                       |
|                         | 2                  | `boulder`, `sprout-down`                                                      |
|                         | F2                 | `echoes`                                                                      |
| `c8.tunnel`, before T2  | F20                | `whispering`                                                                  |
|                         | 3                  | `dig`, `old-ones`                                                             |
|                         | F3                 | `guarding` (two panels)                                                       |
| `c8.reveal`, after T2   | F20                | `first-tussle`                                                                |
|                         | 4                  | `come-out`                                                                    |
|                         | 5                  | `baby`                                                                        |
|                         | 6                  | `everybody`                                                                   |
|                         | F4a                | `scared-of-me`                                                                |
|                         | F15                | `wrong-note`                                                                  |
|                         | F16                | `dont-snuff`                                                                  |
|                         | 7                  | `mystowl`                                                                     |
|                         | 8                  | `i-was-wrong`, `one-hoof`                                                     |
|                         | 9, F4              | `this-side`                                                                   |
| `c8.seed`, after T3     | F4b                | `sat-down`                                                                    |
|                         | 10                 | `up-already`, `you-planted-it`                                                |
|                         | 11, F5             | `day-we-met`, `wobble-stopped`, `ask-the-gardener`, `very-polite`             |
|                         | 12                 | `seven-names`                                                                 |
|                         | F6                 | `sang-along`, `seven-wobbled`, `tried-to-hush`, `seven-leaned-in`, `just-new` |
|                         | 13, F13            | `seven-land`, `holding-its-roof`, `was-kicking`, `small-light`                |
|                         | F7                 | `one-each`, `walk-it-through`                                                 |
| `c8.shy`, after T4      | 14                 | `deep-breath`, `nobody-look`, `had-it-too`                                    |
|                         | F17                | `scared-to-sing`                                                              |
|                         | 15                 | `sniper-rule`, `ting`                                                         |
|                         | 16                 | `your-line`                                                                   |
| `c8.bump`, after T5     | 17                 | `note`                                                                        |
|                         | 18                 | `dirt-in-my-eye`                                                              |
|                         | F9                 | `what-do-we-call-it`, `fan-fawn-fawnfare`                                     |
|                         | 19, F10            | `stopped-wincing`, `a-draw` (two panels each)                                 |
|                         | 20, F11            | `nobody-move`, `two-notes-meet`, `since-hello`                                |
| `c8.evening`, then      | 21, F14            | `eight-jets`, `the-bench`, `was-i-wrong`, `how-big`, `wake-me`                |
|                         | F18                | `everybody-visits`, `dont-knock`, `i-exit`, `just-off`                        |
|                         | F19                | `roads-open`, `good-at-waiting`                                               |
|                         | 22                 | `its-manners`                                                                 |
|                         | F12                | `hm`, `the-title`                                                             |

What the new pages answer, that the script left open: why the gardener's fix
took a hundred years (F5); why the world shook only this season (F6); why
seven Keepers play one note each (F7); why a tussle (F17); what it is called,
and who named it (F9); the goodbyes (F18); and the Coliseum you came for
(F19).

**Panel 17, as built:** at the touch, **bonk.** and its knock; 0.65 s held;
then the note, **DO!**, the first ring, the coat and the shake on one frame.
Coming straight from the fight, which has lettered **bonk.** already, the page
opens on the note, and **DO!** stays.

**You stay in the picture** when you are spoken to. Four wide pages gained you
on 23 Dec: `mystowl`, `what-do-we-call-it`, `fan-fawn-fawnfare` and
`sniper-rule` (the last two still go to LEAD).

**Each comic after the first has its own title**, seen on the map before it is
read, so it never says who the eighth note is: The Old Ones, The Wrong Note,
Then I Sat Down, Nobody Look, Hello, It Sorted Itself Out.

### The script, first version

Twenty-two main panels and two replies. † marks a Lobby line the champion
already says, quoted word for word. **▸** is your reply. The page's color is
none until panel 17: the panels' frames and name tags are cream on ink, as
the wrong note was on every page since chapter 4. At **DO!** the finale gets
its color, Nature's green, for the first time, and keeps it to the end.

### Previously

#### Panel 0 · chapter 7's panel 18, still · 3 s

Draw: the last chapter's cliffhanger frame as it ended: the world map at
night, Stonewool Vale's medallion lit from underneath, the dotted line
running to it.
Motion: a slow fade in (0.6 s), nothing else. 0.8 s: the caption. Sound: a
low, flat hum, once.
EN: _Caption:_ Last time: the wrong note is hiding right where you started.
VI: _Chú thích:_ Lần trước: nốt sai trốn ngay chỗ bạn bắt đầu.

### Opening (before T1)

#### Panel 1 · establishing · eye level, low to the ground · 6 s

Draw: the season's first shot again (chapter 1's panel 1, the same camera,
the same tuft of grass and pebble bottom left), at night. The sky holds seven
bands of the Keepers' colors that don't quite meet. You where you stood then,
center left, idle. Behind you, filling the left third, **everyone**: a crowd
of eighteen silhouettes and small residents with lamps, the front row lit:
Cindrake with a paw to its mouth, Voltkit vibrating. Far: the Coliseum, its
gates open now, small. Middle: the road, and a round boulder lying right
across it.
Motion: camera pans slowly right along the road, as it did (5 s). 0.3 s:
lettered **hmmMMmm~** from under the road, closer and wobblier than in
chapter 1. 1.4 s: the caption. 2.8 s: Cindrake plays idle, turning back to
the crowd; its bubble in the largest letters of the page. 4.0 s: Voltkit's.
Shake: none. Sound: many feet; a dropped lamp; the flat hum.
EN: _Caption:_ Stonewool Vale. Same road. A lot more feet. <br>
**Cindrake:** EVERYBODY QUIET! WE'RE SNEAKING! <br> **Voltkit:** I'm the
quietest one here! Ask anyone!
VI: _Chú thích:_ Thung Lũng Len Đá. Vẫn con đường đó. Mà đông chân hơn hẳn.
<br> **Cindrake:** IM LẶNG HẾT COI! ĐANG ĐI RÓN RÉN MÀ! <br> **Voltkit:** Ở
đây mình im nhất rồi đó! Hỏi ai cũng vậy!

#### Panel 2 · close, then medium · high angle · 9 s

Draw: the boulder, one eye open: Terradon, across the road, exactly where it
lay in chapter 1. Wombolder in front of it, paws on hips. Pangrove squeezed
in beside, going cross-eyed to see its own sprout, which is bent over double
and pointing **straight down**. You at the left edge, leaning in. Far: the
lamps of the crowd, soft.
Motion: camera holds on Terradon (3.5 s), then slides to the sprout and tips
down after it to the ground (2 s). Bubbles at 0.5 s, 2.0 s, 4.6 s and 6.4 s.
7.8 s: the ground under Terradon gives a small **mm~**, cream, and every
lamp in the crowd dips. Shake: light, at 7.8 s. Sound: a comfortable snore,
stopping; the tiny hum.
EN: **Wombolder:** Terradon. You're on the road. Again. <br> **Terradon:** I
like this spot. It's warm. It hums me to sleep. <br> **Pangrove:** My
sprout's pointing down now. <br> **Pangrove:** I know I said don't mind it.
…Maybe mind it.
VI: **Wombolder:** Cụ Terradon. Cụ lại nằm chắn đường nữa kìa. <br>
**Terradon:** Mình khoái chỗ này. Ấm. Lại có tiếng ngân ru ngủ nữa. <br>
**Pangrove:** Cái mầm của mình giờ chỉ thẳng xuống đất nè. <br>
**Pangrove:** Mình từng nói kệ nó đi. …Thôi, chắc đừng kệ.

### After T1

#### Panel 3 · wide, then wide again below · high angle · 9 s

Draw: two halves, one above the other. **Top:** Pangrove and Wombolder diving
into the road side by side, dirt everywhere (Pangrove's `skill` dig, Wombolder
as in chapter 1's panel 3), Cindrake jumping in after them before the dust has
settled. **Bottom:** the tunnel's end by Cindrake's light: roots as thick as
doors, amber, and two Echoes sitting side by side with their backs to us, a
Mossloth and a Terradon, moss all over them, looking at nothing, as if
waiting for a bus.
Motion: top plays first (4 s); 0.4 s: strong shake, dirt flies. Then the
camera drops down through the frame into the bottom half (1 s). 6.8 s: the
Echoes turn their heads, very slowly. Bubbles at 0.8 s, 2.2 s, 5.6 s and
7.2 s. Sound: a ground burst, patter; then a drip.
EN: **Pangrove:** Want to see me dig? I'm very good at it. † <br>
**Cindrake:** Me first! Small, spicy, first! <br> **Cindrake:** Who are
THEY? They've got moss on! <br> **Auralynx:** Old ones. Somebody tussled
here, long before us.
VI: **Pangrove:** Muốn xem mình đào hông? Giỏi lắm á. † <br> **Cindrake:**
Mình xuống trước! Nhỏ, cay, và xuống trước! <br> **Cindrake:** Hai đứa này
là ai vậy? Mọc rêu luôn rồi! <br> **Auralynx:** Echo xưa lắm rồi. Có ai từng
vờn nhau ở đây, trước tụi mình lâu lắm.

### After T2 (the reveal)

#### Panel 4 · wide · low angle · 4 s

Draw: the Hall, black. The hunt bursts in at the top of the Long Root,
backlit by Cindrake's flame and the lamps: a jagged line of crests, claws and
raised fists, huge. You in the middle of the front row. Below them, in the
dark, one small light.
Motion: 0.2 s: strong shake; 0.4 s: Cindrake's bubble, filling the top third.
1.8 s: the echo of it comes back in smaller letters, **…SCARED! …ared! …red!**
(vi **…SỢ ĐÂU! …ợ đâu! …đâu!**), fading. 3.0 s: the small light goes out.
Sound: a shout; its echo; silence.
EN: **Cindrake:** WRONG NOTE! COME OUT! WE'RE NOT SCARED!
VI: **Cindrake:** NỐT SAI! RA ĐÂY COI! TỤI NÀY HỔNG SỢ ĐÂU!

#### Panel 5 · close · eye level with it · 7 s · the reveal, the quiet panel

Draw: a full page, nobody speaks. A hollow of leaves. In it, Fawnfare,
newborn, sitting back, both front hooves pressed over its mouth, ears flat,
eyes huge and wet and looking straight at us (`hum`, face `scared`). Pale
bark, new leaves for a coat, two antler buds that fork like a tuning fork and
are shaking. Far: roots. Near: one leaf, falling.
Motion: the light comes up from nothing over 2 s, no camera at all. 2.6 s: it
blinks. 3.4 s: a hum gets out between its hooves, tiny, cream: **mm…** 3.7 s:
everything in the frame wobbles once, gently. It squeezes its eyes shut and
presses harder. 6.0 s: **hic**. Shake: none. Sound: near silence; the hunted
**mm~**, very small, very close; the ground's low answer; one hiccup.
EN: (no words: **mm…**, **hic**)
VI: (không lời: **mm…**, **hic**)

#### Panel 6 · wide · from behind Fawnfare, very low · 6 s

Draw: what it sees. Its two antler buds and the backs of its ears at the
bottom of the frame; above, very tall, the hunt, all teeth and fire and
shadow, with **you** in the middle, tallest. Then, as the light warms, they
are only eighteen friends holding lamps, with their mouths open. Pyranda
beside you, tail let go of for once. Cindrake's fists still up. Duskveil, who has tried all season to scare
somebody, once, has pulled its hood right off.
Motion: camera holds. 0 to 2 s: hard shadow, and nobody speaks. 2.0 s: Cindrake's flame drops to
a candle, and with it the shadows shrink to their owners. 2.4 s: Pyranda's
bubble; 4.0 s: Cindrake lowers its fists; 4.4 s: its bubble, small. Shake:
none. Sound: a flame turned low; a lamp set down.
EN: **Pyranda:** …It's a baby. <br> **Cindrake:** …I brought everybody.
VI: **Pyranda:** …Nó là em bé mà. <br> **Cindrake:** …Mình còn kéo cả đám
tới nữa.

#### Panel 7 · medium · eye level · 10 s

Draw: Fawnfare left, trying to make itself smaller. Center, coming down the
Long Root without a sound, Mystowl, teacup in its wing. It sits down on the
ground a little way off (`sit`), sets the cup between them, and at last looks
at us with all three eyes.
Motion: camera pushes in from Mystowl to the cup (3 s). 0.6 s: the caption.
3.4 s: a hum gets out, **mm…**; the tea shivers in rings. 4.6 s, 6.2 s and
7.8 s: Mystowl's three bubbles, one at a time, none hurried. Sound: china on
earth; tea.
EN: _Caption:_ It thinks the world shakes because of it. So it holds its
breath. <br> **Mystowl:** I didn't say. <br> **Mystowl:** You wouldn't have
listened. <br> **Mystowl:** You're listening now.
VI: _Chú thích:_ Nó tưởng tại nó mà cả thế giới rung. Nên nó nín thở nãy
giờ. <br> **Mystowl:** Mình đâu có nói. <br> **Mystowl:** Lúc đó nói, mấy
bạn cũng hổng nghe. <br> **Mystowl:** Giờ thì mấy bạn nghe rồi.

#### Panel 8 · your reply · medium, over your shoulder · waits

Draw: from behind you, Fawnfare looking up. Wombolder has come up on your left
and is not looking at anybody. Tidefin on the right, last for once, sash in
its hands. One gap in the row, in front of Fawnfare: yours.
Motion: camera holds. 0.6 s and 2.4 s: the two bubbles. 3.8 s: one choice
fades in, alone, as an ink block; it turns cream when pressed. Then you play
`land` (a crouch), down to its height; it takes **one** hoof off its mouth.
Lettered **hm?** Sound: none, then **hm?**
EN: **Wombolder:** …We were wrong. Loudly, too. <br> **Tidefin:** All of us.
<br> ▸ I was wrong.
VI: **Wombolder:** …Tụi tui sai rồi. Sai mà còn la làng. <br> **Tidefin:** Cả
đám luôn. <br> ▸ Mình sai rồi.

#### Panel 9 · wide · high angle · 8 s

Draw: the Hall from above. Round the small lit circle with you and Fawnfare in
it, the dark is filling with pale faces: Echoes, dozens, everyone the season
ever tussled, coming down the roots towards the humming. The party turns
round, one after another, until they are a ring with their **backs** to
Fawnfare. Cindrake first. Glacelle last, because it has stopped to draw a
low rail of ice round the little circle, at hoof height.
Motion: camera pulls up (3 s). 1.0 s: the first Echoes' eyes. 5.2 s to 6.4 s:
the ring turns, a champion at a time. Bubbles at 0.8 s, 2.8 s and 6.0 s.
Shake: light, at 4.6 s. Sound: a hundred soft pops; seven flat hums.
EN: **Wombolder:** Every Echo we ever shook loose. They hear it too. <br>
**Tidefin:** "See?" Tidelotl said. …Yeah. I see. <br> **Cindrake:** Nobody
snuffs anybody. I've got this side.
VI: **Wombolder:** Mấy trận tụi mình vờn rớt ra Echo nào là nó tới hết. <br>
**Tidefin:** Tidelotl từng nói "Thấy chưa?" …Ừ. Thấy rồi. <br>
**Cindrake:** Hổng ai được dập ai hết. Bên này để mình.

### After T3

#### Panel 10 · medium · eye level · 9 s

Draw: the Hall, quiet, warmer. Fawnfare asleep on its feet against your leg.
Sunbara has been lying next to it for some time; its yuzu is on Fawnfare's
head.
Down the Long Root, only now, at its own pace, comes Terradon, and on its
shell, flat out, Mossloth, a snail on its head. Terradon stops. Mossloth
opens one eye.
Motion: camera holds while Terradon walks in from the right the whole way
(4 s, nobody helps). 4.4 s, 5.8 s and 7.4 s: bubbles. 7.6 s: Wombolder plays
hurt (big eyes). Sound: slow footsteps; a yawn.
EN: **Mossloth:** Oh. That. Is it up already? <br> **Mossloth:** What year
is it? <br> **Wombolder:** YOU planted it?!
VI: **Mossloth:** Ủa. Nó đó hả. Mọc rồi hả? <br> **Mossloth:** Năm nay năm
mấy rồi ta? <br> **Wombolder:** BẠN trồng nó hả?!

#### Panel 11 · wide · eye level, then close · 11 s · a hundred years ago

Draw: the same Hall, long ago, in sepia and moss green: a small Terradon and a
small Mossloth sitting side by side on the floor after a tussle, dizzy and
delighted, exactly as the two Echoes sat; between them a watering can, new,
and a scrape of fresh earth. Then now: the same two, the same way round,
bigger, by a rusted watering can.
Motion: camera holds on then (4 s); a slow cross-fade to now (1.5 s), each
figure where it was. Bubbles at 0.8 s (over then), 3.0 s, 6.4 s and 8.6 s.
Sound: two small thumps, long ago; a drip.
EN: **Terradon:** You planted it the day we met. <br> **Mossloth:** I was
going to water it. …Then I sat down. <br> **Terradon:** I left myself a note:
ask the gardener. <br> **Terradon:** I forgot to write who.
VI: **Terradon:** Bạn già trồng nó đúng bữa tụi mình gặp nhau đó. <br>
**Mossloth:** Mình định tưới cho nó. …Rồi mình ngồi xuống. <br>
**Terradon:** Mình có ghi giấy để dành: hỏi người làm vườn. <br>
**Terradon:** Mà quên ghi là ai.

#### Panel 12 · wide · eye level · 11 s

Draw: everyone sitting on the ground in a ring (`sit`), lamps in the middle.
Auralynx standing, eyes shut, a paw up like a conductor. On its seventh word
the whole ring leans forward together, faces scrunched, waiting. Voltkit is
off the ground; Coilemur, not looking, has it by one ankle with its tail.
Motion: camera goes round the ring as the seven names are lettered one after
another in their Keepers' colors (0.6 s to 4.0 s): **DO RE MI FA SOL LA TI…**
(vi **ĐÔ RÊ MI FA SON LA SI…**). 4.0 s: hold, one full second too long.
Bubbles at 5.2 s, 6.6 s, 8.0 s and 9.6 s. Fawnfare's ears come up at the last
one. Sound: seven soft notes, up the scale; nothing; a chair creaks.
EN: **Voltkit:** AND?! <br> **Auralynx:** That itch. It isn't broken. It's
one note short. <br> **Auralynx:** And that one has never heard its own note.
<br> **Auralynx:** It's never bumped into anybody.
VI: **Voltkit:** RỒI SAO NỮA?! <br> **Auralynx:** Ngứa vậy đó. Có hư gì đâu.
Chỉ thiếu một nốt thôi. <br> **Auralynx:** Mà đứa giữ nốt đó chưa từng nghe
nốt của mình. <br> **Auralynx:** Nó đã đụng ai bao giờ đâu.

#### Panel 13 · establishing · low angle · 12 s

Draw: the Hall's roof opens in a ring of light, and the seven Keepers come
down through it as their raids begin: Cragmuff through the wall, Tidelotl on
a puddle, Inkpurr out of its own shadow, Snoozaku on a cloud, asleep, Prismell
in a spotlight it brought, Lumiwick on a string, with Lumoth
holding the other end, the Twins last and together. Fawnfare behind your leg, one eye out. Then close: Cragmuff's
nose, down on the ground, an inch from it. Then Lumiwick, landing as softly
as it can, its light no bigger than Fawnfare's.
Motion: seven landings, half a second apart (0.4 s to 3.6 s), each a light
shake and none the same; the camera then comes down to Cragmuff (5 s) and
Lumiwick (7.4 s). Bubbles at 5.2 s, 7.6 s, 9.2 s and 10.6 s. Sound: a hoof, a
splash, a brush, a snore, a click, a flame, a crackle; then quiet.
EN: **Cragmuff:** Under me. All this time. I was holding its roof. <br>
**Lumiwick:** A small light, scared of going out. I know one when I see one.
<br> **Pyranda:** We didn't snuff it. <br> **Lumiwick:** …HAH. Good.
VI: **Cragmuff:** Ngay dưới chân ta. Hóa ra ta đỡ nóc nhà cho nó. <br>
**Lumiwick:** Một đốm lửa nhỏ, sợ bị tắt. Ta nhìn là nhận ra liền. <br>
**Pyranda:** Tụi mình hổng có dập nó. <br> **Lumiwick:** …HA. Tốt.

### After T4

#### Panel 14 · wide, then close · eye level · 13 s

Draw: the Hall blazing with seven colors. On each lit spot stand the two who
walked its chapter with you, holding the note down like a tent peg; at the
top of the ring, a gap with nobody on it. Everyone, Keepers too, leaning in
towards Fawnfare in the middle. It takes a huge breath. It opens its mouth.
It looks at all the faces. It shuts its mouth and goes behind you. At once
Tidelotl flings up a paw and seven enormous Keepers turn their backs, very
badly pretending to look at the walls; Shadopus has a hand over every pair of
eyes it can reach, eight in all, its own included; and Inkpurr, without a word, lays the
edge of its own shadow over Fawnfare like a blanket. Then Prismell's eyestalk
comes down into the frame, spotlight off, plain gray and kind.
Motion: **TI~** (vi **SI~**) still hanging over the page, holding. 1.6 s: the
breath; 3.0 s: nothing; 3.8 s: it hides. 6.6 s to 7.8 s: the Keepers turn,
one after another. Bubbles at 4.6 s, 6.2 s, 8.8 s and 11.0 s. Sound: the
chord, held; seven very large creatures shuffling round; it thins to one
thread.
EN: **Crackle:** …It's shy. <br> **Tidelotl:** NOBODY LOOK! By royal order!
<br> **Prismell:** Stage fright, darling. We've all had it. <br>
**Prismell:** …I've had it.
VI: **Crackle:** …Nó mắc cỡ. <br> **Tidelotl:** KHÔNG AI ĐƯỢC NHÌN! Lệnh hoàng
gia! <br> **Prismell:** Run sân khấu thôi mà cưng. Ai cũng từng bị. <br>
**Prismell:** …Ta cũng từng.

#### Panel 15 · close, two-shot · eye level · 10 s

Draw: Halcyra, who has stood at the back of every panel it was ever in,
walking the whole way across the Hall, and kneeling (`sit`). It puts the tip
of its crystal beak against Fawnfare's fork. Beak to antlers, both with their
eyes shut.
Motion: camera walks beside it (3 s), then holds. 0.5 s and 3.0 s: the first
two bubbles. 5.0 s: they touch: lettered **ting**, tiny, cream. The fork
stops shaking. 6.0 s: the last bubble. Sound: heels on earth; one clear
**ting**.
EN: **Halcyra:** Sniper rule one: be very, very far away. † <br>
**Halcyra:** Rule two: not today. <br> **Halcyra:** Aim, breathe, wait…
wait… now. †
VI: **Halcyra:** Luật bắn tỉa số một: đứng thật, thật xa. † <br>
**Halcyra:** Luật số hai: bữa nay thì hông. <br> **Halcyra:** Ngắm, thở,
chờ… chờ… bây giờ! †

#### Panel 16 · your line · medium, over your shoulder · waits

Draw: chapter 1's panel 3a again, the same camera, the same place in the
frame, and in Wombolder's spot stands **Fawnfare**, newborn, idle, chest out,
legs not quite straight. Wombolder is beside you now, on your side of the
frame.
Motion: 0.8 s: Fawnfare trots up and stops. 1.8 s: Wombolder breathes in and
opens its mouth: a bubble with **…** in it. 2.8 s: it stops. It turns and
looks at **you**. The bubble fades. 3.8 s: one choice fades in, alone. No hint
points at it and nothing hurries it. Shake: none. Sound: none at all, not even
the hum.
EN: **Wombolder:** … <br> ▸ You're new. New ones get a tussle. It's manners.
VI: **Wombolder:** … <br> ▸ Mặt mới ha. Mặt mới là phải vờn một trận. Phép
lịch sự đó.

The line is `story.ch1.opening.newOnes` itself, the same key, so it is word
for word the first thing anyone ever said to the player, in every language.
In English and Vietnamese it reads as well in the player's mouth as in
Wombolder's; the four other languages are checked for that at build time (a
speaker's own word for "I" must not be in it).

### After T5

#### Panel 17 · full bleed · low angle · 6 s · the note

Draw: the whole page. The headbutt, landed: Fawnfare's fork against your
middle, both of you leaning into it, eyes shut, the most careful collision in
the season. From the touch, rings going out through seven colors and coming
back as one. Its coat is turning as we watch: `newborn` to `tuned`, leaves
opening from the fork to the tail.
Motion: the page opens on the instant the player pressed, in the light of it,
with the note already sounding. **bonk.** is on it from the start, small,
lower case, with a full stop, and leaves by about 2 s, so **DO!** is the
page's last word. In this panel only, the fork is gold and a little longer. 0 s: **DO!** (vi **ĐÔ!**), the largest lettering of the story, green
for the first time, on a scale ramp of 0.4 s with a long fade; the page's
frame fills with the same green. Light shake with it. Sound: the seven held
notes; and the eighth, on top, the player's own, carried over from the room
without a break. The itch, gone.
EN: (lettered only: **bonk.** **DO!**)
VI: (chỉ có chữ vẽ: **bonk.** **ĐÔ!**)

#### Panel 18 · medium · eye level · 10 s

Draw: Fawnfare sitting where it bounced to, dizzy, laughing, tuned, delighted
with its own head. You on the ground opposite it, the way you and Wombolder
sat in chapter 1's panel 4. Behind: Terradon, awake, both eyes, standing up
straight; Cragmuff; Wombolder with its back turned.
Motion: camera holds. Bubbles at 0.8 s, 2.8 s, 5.4 s and 7.6 s. 5.2 s:
Wombolder's shoulders go up and down once. Sound: a small laugh that is also
a hum, in tune.
EN: **Terradon:** Same note as mine. Higher. <br> **Terradon:** That's what a
seed does to a mountain. <br> **Wombolder:** I've got dirt in my eye. <br>
**Cragmuff:** …Hmph. So have I.
VI: **Terradon:** Cùng nốt với mình. Mà cao hơn. <br> **Terradon:** Gieo hạt
vô núi thì nó ra vậy đó. <br> **Wombolder:** Bụi bay vô mắt tui. <br>
**Cragmuff:** …Hừ. Mắt ta cũng vậy.

#### Panel 19 · three strips · eye level · 9 s

Draw: the same moment, in three places, one strip each. **The dry well:**
Acorn at the bottom, humming the one note it always hums; for the first time
its eyes open. **Coilworks:** the band stopped mid-song, everyone turned to
the eighth chair; Buzz has put a small cushion on it. **Driftdock:** the whole
pier of townsfolk with their shoulders coming down from round their ears.
Motion: strips light one after another (0 s, 2.4 s, 4.8 s), and the same
**DO~** (vi **ĐÔ~**) crosses all three as one line. 1.0 s: the caption. 3.4 s:
DJ Spike's bubble. Nothing points at Acorn. Sound: the chord arriving three
times, nearer each time, always in tune.
EN: _Caption:_ Everywhere, all at once, everybody stopped wincing. <br> **DJ Spike:** Ohhh. So THAT'S who the eighth chair is for.
VI: _Chú thích:_ Khắp nơi, cùng một lúc, ai nấy đều thôi nhăn mặt. <br> **DJ
Spike:** Àaa. Ra là ghế của NÓ.

#### Panel 20 · medium · eye level · 11 s

Draw: the Hall, everybody lying about on the floor, happy, too tired to go
up. Fawnfare asleep in the middle across three champions, one of them
Astrabun, who has never stayed anywhere this long and is not moving a whisker. Snoozaku, for a cushion, behind them all. Voltkit counting on
its claws. Auralynx, sitting, for once looking straight at **us**.
Motion: camera pushes in very slowly on Auralynx (8 s). 1.4 s: Fawnfare
twitches; one small gray dream comes up off it; Snoozaku, eyes shut, eats it,
and the twitching stops. Bubbles at 0.6 s,
3.2 s, 5.0 s and 7.6 s. As the third lands, every pair who are touching in the
picture gets one thin ring of light between them, fading in over 1 s. Sound:
the chord, low; under it, for the first time, a soft shimmer.
EN: **Voltkit:** Eight notes. Nine elements. So who keeps Aura? <br>
**Auralynx:** No one. Aura was never a note. <br> **Auralynx:** It's what you
hear when two notes meet. <br> **Auralynx:** You lot have been making it since
the Plaza gate.
VI: **Voltkit:** Tám nốt. Chín hệ. Vậy ai giữ nốt Hào Quang? <br>
**Auralynx:** Không ai hết. Hào Quang đâu phải một nốt. <br> **Auralynx:** Nó
là tiếng ngân khi hai nốt chạm nhau. <br> **Auralynx:** Mấy bạn làm ra nó từ
hồi còn ở cổng Plaza tới giờ.

### One moment each

Nobody is only in the crowd, and there is no roll call: each of these is
something they do, mostly without a word, in a panel that is about something
else.

| Who                | Panel      | What they do                                                   |
| ------------------ | ---------- | -------------------------------------------------------------- |
| Cragmuff           | 13         | Puts its nose on the floor: "I was holding its roof."          |
| Tidelotl           | 14         | "NOBODY LOOK! By royal order!": the one decree everybody obeys |
| Inkpurr            | 14         | Lends its shadow to hide in                                    |
| Snoozaku           | 20         | Eats the last bad dream in its sleep                           |
| Prismell           | 14         | Turns its spotlight off, and says it has been scared too       |
| Lumiwick           | 13         | Lands, and is no brighter than Fawnfare                        |
| Fizz and Crackle   | 14, 21     | Crackle notices it is shy; Fizz wants to know how big it gets  |
| Wombolder          | 8, 16, 18  | Says they were wrong; gives you its line; has dirt in its eye  |
| Terradon, Mossloth | 10, 11, 21 | Remember; forgot; and are still arguing about it               |
| Pangrove           | 2, 3       | Its sprout was right                                           |
| Tidefin            | 8, 9       | Stands last; answers "See?"                                    |
| Glacelle           | 9          | A rail of ice at hoof height                                   |
| Duskveil           | 6          | Scares somebody at last, and takes its hood off                |
| Shadopus           | 14         | Eight arms, sixteen eyes nobody is looking with                |
| Mystowl            | 7          | "I didn't say."                                                |
| Astrabun           | 20         | Stays put                                                      |
| Lumoth             | 13         | Holds Lumiwick's string                                        |
| Sunbara            | 10         | Lies down next to it; lends it the yuzu                        |
| Halcyra            | 15         | Comes close                                                    |
| Pyranda            | 6, 13      | First to see it is a baby; tells Lumiwick                      |
| Cindrake           | 4, 6, 9    | Shouts; is sorry; stands in front                              |
| Coilemur, Voltkit  | 12         | One holds the other down                                       |
| Auralynx           | 12, 20     | One note short; what Aura is                                   |

At most eight live rigs in a panel, as everywhere: in 6, 9, 14 and 20 the
rest are painted into the middle layer, with these moments given to the live
ones.

### The last pages

#### Panel 21 · establishing · eye level · 13 s

Draw: the Plaza at evening, the fountain with **eight** jets: amber, teal,
violet, lilac, yellow, orange, the Twins' yellow, and, highest, green. All
eighteen champions round it. The Keepers beyond the roofs, trying to look
small: Tidelotl in the pond, Snoozaku over the clock. In front, on the bench,
Mossloth and Terradon, side by side, the same way round as ever. Mystowl's
teacup is empty. Fizz and Crackle's ribbon holds up the lights. You at the
fountain's edge (`sit`), Fawnfare's chin on your knee.
Motion: camera drifts across the whole crowd (8 s), then rests on the bench.
0.6 s: the caption. Bubbles at 5.0 s, 6.6 s, 8.0 s, 9.6 s and 11.4 s. Sound:
eight jets, one chord; a hundred people talking.
EN: _Caption:_ That evening. Eight jets, and not one of them missed a beat.
<br> **Mossloth:** Told you it would sort itself out. <br> **Terradon:** You
said that a hundred years ago. <br> **Mossloth:** And was I wrong? <br>
**Fizz:** HOW BIG DOES IT GET?! <br> **Mossloth:** …Wake me up for that one.
VI: _Chú thích:_ Tối hôm đó. Tám vòi nước, không vòi nào lỡ một nhịp. <br>
**Mossloth:** Mình nói rồi mà. Tự ổn thôi. <br> **Terradon:** Bạn già nói câu
đó cả trăm năm trước. <br> **Mossloth:** Vậy mình nói sai hả? <br> **Fizz:**
RỒI NÓ LỚN CỠ NÀO LẬN?! <br> **Mossloth:** …Chừng đó nhớ kêu mình dậy.

#### Panel 22 · wide · eye level · 7 s · the last panel

Draw: the Plaza gate, a little later, lamps lit. Someone small has just come
in with a suitcase, looking up at everything: a Shellkin in no look at all,
the plain one. Across the cobbles, very
determined, comes Fawnfare. Far behind it, at the fountain, out of focus, a
row of eighteen friends has noticed, and nobody moves to stop it. You stand in
front of them, on the ground the two meet on, looking at them; no name tag.
Motion: camera holds. 0.6 s: the newcomer blinks. 1.4 s to 3.0 s: Fawnfare
trots the whole way (walk, tuned: its legs agree now), stops, wobbles,
aims. 3.6 s: headbutt. Lettered **bonk.** 4.2 s: a small **DO!** (vi **ĐÔ!**)
and the newcomer's own note under it, any note, its first. 5.0 s: the caption.
Then the page fades to cream, and on it: **The Eighth Note** (vi: **Nốt Thứ
Tám**). Sound: the evening; **bonk**; two notes, and the shimmer between them.
EN: _Caption:_ It's manners.
VI: _Chú thích:_ Phép lịch sự đó.

**No next-chapter card.** After the title the results come up, then the
claim for the three items, then the Plaza, where Fawnfare is waiting at your
heel.

**Needs for the rigs:** `sit` for champions (panels 7, 10, 12, 15, 20, 21);
Fawnfare in a panel, both stages, and one cross-fade between them (17);
Keepers in a panel (13, 14, 18, 21); chapter 1's cameras of panels 1 and 3a,
to the pixel (1 and 16), which is why its page data is shared, not copied; a
comic whose color changes at a page (C9: `Comic.element` is one color for the
whole comic today).

### After the story

- **The Plaza after:** the fountain keeps its eighth jet, green. For players
  who finished, Fawnfare trots round it and follows whoever plays with it;
  stand still beside it and it will, sooner or later, give you a headbutt.
  Nobody who hasn't finished sees it.
- **The Vale after:** the seeds you planted at Trail's End come up one a day.
  Terradon sleeps on the warm spot. It is still warm.
- **Every Sproutling's hum** is what it always was. The rest of the world is
  in tune with it now. The game never says so.
- **Lobby lines**, one new one each for the five who lead, by friendship
  ([05-rewards.md](05-rewards.md)).

## 11. Vocabulary (từ vựng)

| English                                                              | Tiếng Việt                                                            | Kind           | Note for translators                                                                   |
| -------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------- |
| The Eighth Note                                                      | Nốt Thứ Tám                                                           | title          | settled                                                                                |
| Fawnfare                                                             | Fawnfare                                                              | name           | never translated (01-world-bible.md)                                                   |
| the Roots                                                            | Miền Rễ                                                               | place          | settled                                                                                |
| the Hall, the Long Root, the Nest, the Old Garden, Pangrove's tunnel | (working) Đại Sảnh Rễ, Rễ Dài, Cái Ổ, Vườn Cũ, đường hầm của Pangrove | places         | plain descriptions                                                                     |
| The Hunt · Down · Shh · The Octave · First Tussle                    | (working) Cuộc Săn · Đi Xuống · Suỵt · Quãng Tám · Trận Vờn Đầu Tiên  | stage names    | "Octave" is the musical term: Quãng Tám                                                |
| "You're new. New ones get a tussle. It's manners."                   | "Mặt mới ha. Mặt mới là phải vờn một trận. Phép lịch sự đó."          | the line       | the same key as chapter 1's. Must work in the player's own mouth                       |
| It's manners.                                                        | Phép lịch sự đó.                                                      | the last line  | the same words as the end of the line above, in every language                         |
| wrong note; to snuff                                                 | nốt sai; dập (tắt)                                                    | terms          | settled; here they are taken back                                                      |
| gardener                                                             | người làm vườn                                                        | term           | the word on chapter 2's bottle                                                         |
| itch; wincing                                                        | ngứa; nhăn mặt                                                        | words          | what an unfinished scale does to a face                                                |
| seed; "Things Grow" (page)                                           | hạt giống; (working) "Cây Thì Lớn Mà"                                 | item, page     | Mossloth's words in chapter 2                                                          |
| bump back                                                            | húc chào lại                                                          | goal           | a hello, not a hit                                                                     |
| "It takes two."                                                      | "Phải có hai người mới kêu."                                          | a bark         | the note needs two; panel 20 says why. Vietnamese "kêu" is to make a sound             |
| "By royal order!"                                                    | "Lệnh hoàng gia!"                                                     | Tidelotl       | its chapter 2 words                                                                    |
| "Tussle: a draw."                                                    | "Vờn xong: hòa."                                                      | stage end      | replaces "Victory"                                                                     |
| Eighth Note (title, aura); Octave (entrance); First Note (look)      | (working) Nốt Thứ Tám; Quãng Tám; Nốt Đầu Tiên                        | rewards        | all three are shown to others                                                          |
| DO RE MI FA SOL LA TI                                                | ĐÔ RÊ MI FA SON LA SI                                                 | lettered notes | as each chapter letters its own; es DO RE MI FA SOL LA SI; zh-Hans, ja, ko not checked |
| mm…, hm?, HMMM!, hic, bonk., ting                                    | the same                                                              | lettered sound | never translated                                                                       |

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the voice.
  Spanish, Simplified Chinese, Japanese and Korean are written at build time,
  from section 11.
- **The one that matters** is chapter 1's line in the player's mouth. In a
  language where the speaker's choice of "I", politeness or gender shows, the
  line must fit both Wombolder and any player; if chapter 1's doesn't, chapter
  1's is changed, so the two stay the same key.
- **Voice check** against `docs/localization.md`: US English, contractions;
  capitals only for shouting; nothing rude. "You lot" is Tidelotl's
  word for the party in chapter 2; Auralynx takes it back, kindly. Vietnamese: "bạn" and "mấy
  bạn" to the party, champions "mình", Wombolder "tui", Keepers "ta", Tidelotl
  "trẫm", Prismell "cưng"; Terradon and Mossloth are old friends: "bạn già".
  "La làng" (to raise the whole village) for "loudly" is Wombolder's.
- **Lengths** (characters, counted by script over all 68 bubbles, captions
  and replies in each language): the longest are, in English, panel 7 (65), panel 13 (62), panel 21 (60);
  in Vietnamese, panel 3 (68), panels 7 and 16 (60). None is over 80.
- **Puns to carry by meaning:** "bonk" with its full stop; "Rule two: not
  today."; "I see." answering "See?" (vi "Thấy rồi." answering "Thấy chưa?");
  "dirt in my eye" (vi "bụi bay vô mắt").
- **For the build:** every line through `t()` in the `story` area, six
  languages in the same change; the language specs at 667 × 375 in Spanish and
  Vietnamese, with the clearance and font-fallback checks (CLAUDE.md, rules 6,
  8, 9). **ĐÔ!** at the size of panel 17 is the worst case for clearance in
  the whole story: the hat of the Ô and the bar of the Đ.

## 13. What the finale pays

From [05-rewards.md](05-rewards.md):

| For                                  | Coins   | Also                                                                                                                                                                                                                                   |
| ------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First clear of T1, T2 and T3         | 60 each | 100 XP each; 2 Void Shards for the champion you won with                                                                                                                                                                               |
| First clear of T4, The Octave        | 150     | 200 XP; 8 shards                                                                                                                                                                                                                       |
| First clear of T5, First Tussle      | 100     | 100 XP; 2 shards; the title **Eighth Note** (Legendary); the **Eighth Note** aura and **Octave** entrance (Mythical tier, for every fighter); the Sproutling look **First Note** (Epic); the **high DO** (vi ĐÔ) to sound in the Plaza |
| Star chest, 5 stars                  | 80      | the finale's **comic stickers**                                                                                                                                                                                                        |
| Star chest, 10 stars                 | 120     |                                                                                                                                                                                                                                        |
| Star chest, 15 stars                 | 200     | the stamp turns gold                                                                                                                                                                                                                   |
| **The stage list, everything done**  | **830** | 600 XP, 16 shards, a title, three items, a note, stickers                                                                                                                                                                              |
| All eight seeds (with the region)    | 60      | the page "Things Grow"                                                                                                                                                                                                                 |
| **With the region, everything done** | **890** |                                                                                                                                                                                                                                        |

The title, the three items and the note come at the **first clear**, not at
a star count: everyone
who finishes the story wears its ending. The stars pay coins, and count
towards **In Tune** (all 183).

In CLAUDE.md's terms ("Rewards"): a first pass pays 510 coins, the five first
clears (430) and the 5-star chest that five clears always open (80), for about
15 minutes (estimated, not measured): about 34 a minute, once, beside a
chapter's 33. Nothing can be farmed: each is paid once per account, and a
replay pays the 25 XP of a bot match. What people will want is what only this
gives: an aura and an entrance no Shop sells, and Fawnfare at your heels,
which others who finished see too.

**No knockout finish.** Nobody is knocked out here, and the finale's last
blow is the one the story asks you not to throw.

**The high DO, and what it does with the other seven.** In First Tussle, the
comic and the Plaza it is one recording: the cue `keeperNote` at
`semitones: 12` (`claude/story-shared-notes`). Each Keeper's note
comes with its chapter; this one closes the scale. LEAD took all three on
22 Dec as a **second step**, after the first version of the notes and the
dens; none may hold up a chapter. The first two are the notes session's, the
third the dens' session's:

- **The whole octave.** Sound all eight in order, DO to DO, by the Plaza's
  fountain, and the jets leap one after another in their colors. Only a
  player who finished has all eight, everybody nearby sees it, and eight
  friends with one note each can do it together. At most once a minute.
- **Two notes meeting.** When two players sound notes within half a second
  and near each other, one thin ring of light opens between them and fades:
  panel 20's Aura, and the reason to carry a note at all.
- **A hollow of leaves in your den**, beside the small Keepers, with
  Fawnfare asleep in it some evenings. Visitors who haven't finished see only
  the leaves. The dens' session reads a chapter's `keeper`, and the finale
  has none, so this needs a row of its own.

None pays anything or makes a fighter stronger.

**Stickers.** The four panels that would make the best ones:

| Panel | The picture                                 | Words (EN)       | Words (VI)              | For                              |
| ----- | ------------------------------------------- | ---------------- | ----------------------- | -------------------------------- |
| 1     | Cindrake, a paw to its mouth, shouting      | EVERYBODY QUIET! | IM LẶNG HẾT COI!        | a noisy party                    |
| 12    | Voltkit off the ground, held by one ankle   | AND?!            | RỒI SAO NỮA?!           | waiting for someone to finish    |
| 10    | Mossloth, one eye open, a snail on its head | What year is it? | Năm nay năm mấy rồi ta? | back after a while; a long queue |
| 18    | Wombolder from behind, shoulders up         | Dirt in my eye.  | Bụi bay vô mắt tui.     | losing; winning; both            |

**No Fawnfare on a sticker**, however good panel 5 would look: a sticker is
seen by players in chapter 2, and it is the story's one real secret. The same
goes for the shelf the stickers are shown on before they are won.

The items, for whoever draws them: as drawn on `claude/story-finale-prizes`, and named there:

- **Eighth Note aura** (`eighth-note-aura`): a still wreath of two young,
  mossy roots, twined, with buds. The song goes round it, and when the great
  note at the front rings, the root lights green and four big leaves open.
- **Octave entrance** (`octave-entrance`): eight stumps rise like stairs
  behind the fighter, the first one ember; a seed hops up them and sprouts
  into a note. Its eight wooden notes wait for the owner's ears and aren't in
  the game yet.
- **First Note** (`pet-sproutling-first-note`): a Sproutling with a fork of
  twigs and a coat of new leaves.

## 14. What was checked, and what was not

**Checked** on origin/main `3637f73` (22 Dec):

- The rows' shape, the kinds and goals that exist, `keeper: null`, and that
  `encore` is required (`packages/shared/src/story/types.ts`,
  `star-goals.ts`); that waves take named Echoes and what a stage may not do
  (`room-plan.ts`); stage ids (`STORY_ID`).
- Fawnfare's rig (`apps/client/src/story/fawnfare/`): five moves, two stages,
  seven expressions; the headbutt lasts 0.7 s with its contact at 64% of it
  (`poses.ts`).
- The raid's Shared Meteor (125 px, 3.2 s; `raid.ts`), Snoozaku's pads (56 px;
  `raid-somnara.ts`). The other notes' numbers are the chapters' own phases'
  or new.
- Champions' speeds (the slowest 222 px/s) and basics (the slowest every
  0.6 s) (`characters.ts`); the Glass cannon's words (`MUTATORS`).
- The first line's words in both languages (`i18n/areas/story/en.ts`, `vi.ts`,
  `story.ch1.opening.newOnes`) and the lines marked † (`i18n/areas/quips/`).
- By a script, for the first version of the script: every bubble's length, and that each panel has as many lines in
  Vietnamese as in English; the ring's coordinates and the timings in the
  build list, by arithmetic.
- That a comic reports it was skipped (`comic-screen.ts`), and that every
  champion has two friendship deeds in stages where it fights (by a script,
  over the eight documents' rows and #1552's chapter 1).
- Against the seven chapters' documents: each question's opening and clue, the
  fountain's jets, the eighth chair, the bottle, Tidelotl's "See?".

**Not checked:**

- The build measured T1 and T3 with bots (its `docs/story-finale.md`,
  "Balance"). T2, T4, T5 and every length here, "about 15 minutes" too, are
  still guesses, and nobody has timed the 71 pages.
- Whether seven bosses' art fits in an older phone's memory at once (T4).
- Whether players understand the first seconds of "Shh" and the lit eighth
  button without help: watch somebody play both before it ships.
- Whether T3 is hard enough for people: Easy bots win 85%, over the
  build's own target of 70 to 80%.
- Whether the six languages' chapter 1 line works in the player's mouth: read
  in English and Vietnamese only.
- Whether "bump back" within half a second feels fair on a real connection;
  the server judging by the swing's time is a suggestion.
