# Chapter 4 in full: "What the Dream-Eater Dreams"

vi: "Thú Ăn Mơ Mơ Thấy Gì" · Psychic · Keeper: Snoozaku (id `somnara`) ·
leads: Astrabun and Mystowl · 45–55 minutes on a first pass · **the
turn: the hunt begins**.

Checked against origin/main `758ede8` (18 Dec 2026, 11:44 AM PT). The
files this chapter leans on (`packages/shared`, the raids, the Spire, the
bots, the arcade, the Lobby lines) are unchanged since `29cdd54`, where
they were read.

Design only, in the shape of [07-chapter-template.md](07-chapter-template.md).
Rewards are [05-rewards.md](05-rewards.md)'s; fight numbers (health,
pars, the dream's clock) are starting points, to be measured with the
balance bots and `scripts/balance/raid-sim.ts` before the chapter ships.

## 1. The chapter as a stage list

| After    | Comic                                                                | Then | Opens     |
| -------- | -------------------------------------------------------------------- | ---- | --------- |
| the card | panels 1–5                                                           | T1   |           |
| T1       | panels 6–7                                                           | T2   |           |
| T2       | panel 8                                                              | T3   |           |
| T3       | panel 9                                                              | T4   | S2        |
| T4       | panel 10                                                             | T5   | S1        |
| T5       | panel 11                                                             | T6   |           |
| T6       | panel 12                                                             | T7   |           |
| T7       | panels 13–14                                                         | T8   |           |
| T8       | panels 15–19, then the cliffhanger, 20–22, and the next-chapter card |      | chapter 5 |

S1 and S2 open on the trail as side stops, each with a one-panel set-up:
S1, five small dreams drifting off over the edge of Pillow Port like lost
balloons; S2, Lavender the shepherd asleep in an empty Sheep Field, one
hoof-print of cloud leading away.

## 2. The region: Dozy Heights

vi: Đỉnh Lim Dim. A town on floating stones in the dusk clouds round
Snoozaku's Cloud Deck. It is what the Deck's own art puts past its
balustrade: "Snoozaku's nest of cushions and pillows under a gilded
crescent on a balcony to the north, floating stepping stones, a moored
airship, and beyond, the crescent moon, islets, sleeping sheep clouds and
banks of cumulus over a starry night" (`apps/client/src/world-art/cloud-deck.ts`).

Size: 2400 × 1600 world px. It is always dusk here, going on night. You
arrive on the airship at Pillow Port, west; the Nest is north-east, on the
Cloud Deck's balcony. The stones are joined by rope bridges and, where
there are none, by stepping stones you jump between (the dash track's
jump).

**Everyone here is asleep where they stand.** Walk up and press interact
to wake a resident: it says half a sentence and nods off; press again for
the other half. So dialogue here comes in halves, and every resident's
two bubbles are written as halves.

```
 0                 600                1200               1800              2400
 +------------------+------------------+------------------+-----------------+
 |  sky              . o  O  the Stepping Stones  O  o .        THE NEST    |
 |  PILLOW PORT        [T3] (c4)    o  O    (c5)           (cushions, the |
 |  airship (in) (c1)                                       gilded crescent|
 |  dock [T1] [T2]===rope bridge===+                        [T8]) (c8)     |
 |  the square  [S1]               |     THE OBSERVATORY        |          |
 |  sleeping folk (c2)             X1    dome [T5] [T6]   ======X3         |
 |                                 |     telescope (c6)         |          |
 |          THE SHEEP FIELD -------+---X2-----------------------+          |
 |          sheep clouds asleep            the Nest's foot: the mortar      |
 |          [T4] [S2] (c3)                  [T7] (c7)                       |
 |                                                                          |
 +------------------+------------------+------------------+-----------------+
   ==  rope bridges   o O  stepping stones (jumped)   X1–X3  a bridge whose
   rope was dreamed away   [T1]–[T8], [S1], [S2]  stage doors   (c1)–(c8)
   nightcap stars
```

| Area                      | What is there                                                                                                    | Opens                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------- |
| **Pillow Port**           | The airship dock, a little square, houses with round pillow roofs. Everyone asleep mid-errand. The board         | at once               |
| **The Stepping Stones**   | A field of floating stones over the clouds, jumped one to the next. Nightmare Echoes stand on some               | main quest 2          |
| **The Sheep Field**       | A wide stone where the sheep clouds sleep in a flock. Lotus floats on a pond here that isn't there               | main quest 3 (X1)     |
| **The Observatory**       | A domed tower with a great telescope, and Professor Nebula asleep at the eyepiece                                | main quest 4 (X2)     |
| **The Nest's foot**       | The steps up to the Cloud Deck's balcony. Where Astrabun sets up its mortar                                      | main quest 6 (X3)     |
| **The Nest**              | Snoozaku's nest of cushions and pillows under the gilded crescent, on the Cloud Deck                             | main quest 7          |
| Hidden: the balloon's top | The top of the airship's balloon, reached by a bounce pad on the dock                                            | always (off the path) |
| Hidden: the dream eddy    | A slow whirl in the clouds below the Stepping Stones where leaked dreams gather, reached only after side quest 2 | after side quest 2    |

How the Heights show the trouble: everyone asleep; dreams leaking out of
the Nest and drifting over the town like soap bubbles with pictures in
them; now and then a dark wisp (a nightmare) drifting the other way, back
towards the Nest, as if called home. After the chapter, the town is awake
in the evenings and asleep at night like anywhere else, the dreams stay
where they belong, and Snoozaku can be seen in its nest at dusk, sharing
a plate of mochi with whoever comes up.

## 3. Who lives here

Champions are the game's own (Lobby lines in
`apps/client/src/i18n/areas/quips/en.ts` and `vi.ts`); residents are the
pets' kin in Shop looks (`packages/shared/src/pets.ts`) not used in
chapters 1–3.

| Who                    | Drawn as                       | Where                        | Personality (the Shop's line for that look, where there is one)                                                                                                      |
| ---------------------- | ------------------------------ | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Astrabun**           | the champion                   | everywhere, briefly          | "Blink and you'll miss me. Literally." From the moon, far from home, and never says so. Hops away from every hard moment; in this chapter, for once, it stays        |
| **Mystowl**            | the champion                   | asleep, then awake           | "I foresee a win. Also snacks. Mostly snacks." Foresaw all of this except its own nap. Wakes in halves                                                               |
| **Auralynx**           | the champion                   | a floating stone, meditating | "Patience. Patience. Then pounce." The only one in the Heights wide awake. Says the Hum sounds "like a sentence missing its last word"                               |
| **Wombolder, Tidefin** | the champions                  | the closing comic            | Come up for the mochi. Wombolder says "tui" in Vietnamese, as in chapter 1                                                                                           |
| **Skye**               | Quillpup, Sky Pilot look       | the airship's wheel          | "Goggles on, ears back, ready for take-off." The pilot. Flew in its sleep all week and landed fine every time. Keeps a logbook, also asleep                          |
| **Professor Nebula**   | Shellkin, Nebula Shell look    | the Observatory              | "Carries a galaxy on its back, and a crown of stars." The astronomer. Fell asleep at the eyepiece mid-discovery and dreams in star charts                            |
| **Lavender**           | Sproutling, Lavender Puff look | the Sheep Field              | "Smells faintly of a summer field." The shepherd of the sheep clouds. Counts sheep for a living, which is a problem this week                                        |
| **Lotus**              | Sproutling, Lotus Dream look   | the Sheep Field              | "Floats on a pond that isn't there." A kid, the dreamiest in town, which is saying something. Dreams of being big                                                    |
| **Dew**                | Sproutling, Morning Dew look   | the square                   | "Wears the first drop of the day." The town's early riser, who wakes everyone. Hasn't. Very embarrassed about it in its sleep                                        |
| **Zest**               | Sproutling, Lemon Zest look    | the dock                     | "Sunny, sour and full of beans." Nebula's assistant. Small. Dreams of being the strongest thing in the sky                                                           |
| **Snoozaku**           | the raid boss                  | the Nest                     | "A chubby, sleepy baku in a starry nightcap whose favorite snack is dreams" (`raid-roster.ts`). Talks in its sleep, half a sentence at a time. Polite. Offers snacks |

**In Vietnamese:** "bạn" to the player; Astrabun, Mystowl and Auralynx say
"mình", Wombolder "tui"; Snoozaku says **"ta"**, softly and politely;
Professor Nebula, the elder, calls the player "nhóc"; the kids say "bạn".

## 4. Main quests

| #   | Quest                           | Steps                                                                                                                                                                  | Stage | Opens                       |
| --- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------- |
| 1   | **Higher Up**                   | Wake on Skye's airship at Pillow Port. Astrabun lands on you (`talk`). Auralynx explains the yawn (`talk`). Astrabun hops off rather than talk about it: catch it (T1) | T1    | Pillow Port                 |
| 2   | **Leaky Dreams**                | Mystowl wakes for half a sentence (`talk`, twice). Zest's dream floats past; step into it with Mystowl (T2)                                                            | T2    | the Stepping Stones         |
| 3   | **The Stepping Stones**         | Jump the stones towards the Sheep Field (`reach`); nightmare Echoes on them (T3)                                                                                       | T3    | the Sheep Field (X1)        |
| 4   | **A Dream of Being Big**        | Lotus is dreaming hard; its dream bubble swallows the path. Go in (T4)                                                                                                 | T4    | the Observatory (X2)        |
| 5   | **Falling Stars**               | In the Observatory's dome an Echo Captain wearing Mystowl's face reads the star charts and drops them on you (T5)                                                      | T5    | the Observatory roof        |
| 6   | **The Seer**                    | Mystowl, awake at last, wants to prove it knows what you'll do (T6). Afterwards it says what it doesn't know                                                           | T6    | the bridge to the Nest (X3) |
| 7   | **Pound Through the Night**     | Astrabun sets up its mortar at the Nest's foot and pounds mochi through the night. Keep the nightmare Echoes off the mortar (T7)                                       | T7    | the Nest                    |
| 8   | **What the Dream-Eater Dreams** | Go up. Snoozaku (T8), then the closing comic                                                                                                                           | T8    | chapter 5 on the world map  |

## 5. Side quests

Four, each 30 coins, 20 XP and a Notebook page once; two end in a side
stage. Toys from `packages/shared/src/plaza.ts`: the dash track's jump
(between stepping stones), a bounce pad, and herding, which is walking
(no toy needed).

### 1. The Ship's Log (errand, jumping) · from Skye

- **Starts:** after main quest 2. Skye's logbook blew apart in its sleep,
  and the pages are on the Stepping Stones.
- **Steps:** (1) Jump stone to stone for five pages; two are only reached
  with a running jump. (2) Read them to Skye, who answers each in its
  sleep. Every page was written asleep: "Day 40. Clouds are sheep again.
  Snoozaku yawned at 3. Everybody slept. I flew. Landed fine." (3) The
  last page: "Day 1. The Hum went funny. Snoozaku said it would eat the
  bad dreams. All of them. So we could rest."
- **Tells:** when it started, and why: Snoozaku chose to eat every bad
  dream in the Heights the night the Hum slipped, so nobody would sleep
  badly, and it has been eating ever since.
- **Pays:** 30 coins, 20 XP, the page **"Ship's Log"**.

### 2. Five Lost Dreams (side stage S1) · from Dew

- **Starts:** after main quest 4. Snoozaku is so full that good dreams are
  leaking out of the Nest, and five have drifted over the edge of Pillow
  Port.
- **Steps:** (1) Wake Dew (in halves): "The dreams are—" / "—getting
  away. I'm so sorry. I'm usually up." (2) Catch four dreams drifting
  round the town and carry each back to its sleeper (Skye's: flying;
  Lavender's: a field with no counting; Zest's: being big and strong;
  Nebula's: a new star). (3) The fifth has sunk into the dream eddy below
  the Stepping Stones, and nightmare Echoes are gathered round it, and
  inside a dream everything recharges. Clear them (S1) and bring it back:
  it is Dew's own, a morning.
- **Tells:** what Snoozaku does. It doesn't eat dreams; it eats the bad
  ones and leaves the good ones. Now it is too full to keep either.
- **Pays:** 30 coins, 20 XP, the page **"Lost Dreams"**, and S1's first
  clear.

### 3. The Telescope (errand, bounce pad) · from Professor Nebula

- **Starts:** after main quest 5. Nebula fell asleep mid-discovery, and
  the telescope is pointing at something.
- **Steps:** (1) Bounce up to the eyepiece (the pad in the dome). (2)
  Look: it is the moon, close, and on it, very small, a mochi mallet left
  leaning on a rock. (3) Astrabun, beside you, looks, says "Huh. Nice
  view," and is gone (it hops). (4) Find it sitting on the Observatory's
  roof, looking at the moon without a telescope, and sit with it.
- **Tells:** what Astrabun never says: it misses home. It says it here,
  once, sideways: "Earth snacks are better. …Mostly." Its Lobby line is
  "I'm from the moon. Earth snacks are better." (`quips.astrabun.fromMoon`).
- **Pays:** 30 coins, 20 XP, the page **"The Mallet on the Moon"**.

### 4. The Sheep That Wandered (side stage S2) · from Lavender

- **Starts:** after main quest 3. One sheep cloud has wandered off from
  the flock, and Echoes are chasing it towards the Observatory.
- **Steps:** (1) Wake Lavender (in halves): "One of them's—" / "—gone.
  Again. It's always that one." (2) Follow the hoof-prints of cloud. (3)
  Auralynx is already there, sitting between the sheep and two Echoes, eyes
  shut: "Patience. Patience. Then pounce." (`quips.auralynx.pounce`).
  Tussle beside it (S2). (4) Walk the sheep home; it walks into the flock
  and falls asleep at once.
- **Tells:** Auralynx hears the Hum better than anyone. "It sounds like a
  sentence missing its last word. You keep waiting." (Said here and in
  panel 4; never explained.)
- **Pays:** 30 coins, 20 XP, the page **"The Missing Word"**, and S2's
  first clear.

## 6. Collectibles: eight nightcap stars

Little gold stars that fell off Snoozaku's starry nightcap as it tossed
and turned. Each glints as you come near, the glint fading in and out, and
chimes. In the closing comic they are back on the cap. All eight give the
page **"Nightcap Stars"** and 60 coins.

| #   | Where                                                                      |
| --- | -------------------------------------------------------------------------- |
| c1  | On top of the airship's balloon (the bounce pad on the dock)               |
| c2  | In Dew's alarm bell in the square (it rings, softly, and Dew doesn't wake) |
| c3  | On the back of the sheep that wandered, once it is home (side quest 4)     |
| c4  | On the farthest stepping stone, a running jump from the last               |
| c5  | Caught in a dream bubble that drifts round the Stepping Stones; pop it     |
| c6  | In the telescope's lens cap, on the Observatory's floor                    |
| c7  | In the mortar, under the first batch of mochi (after main quest 7)         |
| c8  | Under the Nest's biggest cushion                                           |

## 7. The stages

Ten, thirty stars. Courts (`ARENAS`, `packages/shared/src/index.ts`): Toy
Box ("The toy box in the middle pops up for 7 seconds, then sinks for 5.
It shakes first, so cover comes and goes."), drawn in the comic as a
dream; Sweet Kitchen ("Four stove burners flare up in pairs every 8
seconds (they glow first)."), a dream too; the Cloud Deck; and the Spire's
zone 4 court. The rules are this chapter's share of the budget
([02-chapters.md](02-chapters.md)): Ultimates 4×, Giants, Protect, Turbo.
Two stages are one on one (T1 and T6).

| Stage | Name                        | Kind   | Court                    | The fight                                                                                                      | Rule                                                                                                                   | ★ 2 (skill)                       | ★ 3 (story)                                         |
| ----- | --------------------------- | ------ | ------------------------ | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------------------- |
| T1    | Blink                       | duel   | Toy Box                  | Astrabun (Normal), first to two rounds                                                                         | none                                                                                                                   | Never be hit by its Full Moon     | Knock it out within 2 s of a Moon Hop, once a round |
| T2    | A Dream of Power            | teams  | Toy Box                  | You and Mystowl against Echoes of Astrabun and Auralynx (Normal), first to two rounds, inside Zest's dream     | **Ultimates 4×** (Ultimate Overload's `chargeUlt` × 4, without that event's quick rounds and orbs)                     | Win 2–0                           | Land your ultimate five times in one round          |
| T3    | The Stepping Stones         | waves  | the Spire's zone 4 court | Three waves of nightmare Echoes (2, 3, 3) from zone 4's kin (Mystowl, Astrabun, Auralynx), Normal              | none                                                                                                                   | Never go down                     | Knock out every caster first, in every wave         |
| T4    | A Dream of Being Big        | ffa    | Sweet Kitchen            | Four-way, inside Lotus's dream: you and Echoes of Astrabun, Mystowl and Auralynx (Normal), first to two rounds | **Giants** (`giants`: "Fighters look huge (looks only: hits are unchanged).")                                          | Never get burned by a burner      | Win as a Psychic champion (Mystowl or Astrabun)     |
| T5    | Falling Stars (lesson)      | elite  | the Spire's zone 4 court | Echo Captain Mystowl with its escort, an Echo of Astrabun (Normal): the Spire's floor 35, "The Starfall Ring"  | the elite's **falling stars**                                                                                          | Never be hit by a falling star    | Never be hit by the captain's Third-Eye Ray         |
| T6    | The Seer                    | duel   | Toy Box                  | Mystowl (Normal, with Hard's reactions: it sees it coming), first to three rounds                              | none                                                                                                                   | Never get Dazed                   | Finish a round with your ultimate                   |
| T7    | Pound Through the Night     | waves  | the Spire's zone 4 court | Four waves of nightmare Echoes (2, 3, 3, 4), Normal, after Astrabun's mortar while Astrabun pounds             | **Protect** (`escort`, new: "one more body on your team that enemies target and you keep alive"): the mortar           | The mortar never drops below half | The mortar isn't hit in the last wave               |
| T8    | What the Dream-Eater Dreams | keeper | Cloud Deck               | Snoozaku, with Astrabun and Mystowl beside you, then "Its Dream" (section 8)                                   | the raid, `story` variant                                                                                              | Never fall asleep                 | Never step a wrong rune, in the fight or the dream  |
| S1    | Five Lost Dreams            | waves  | the Spire's zone 4 court | Five waves of nightmare Echoes round the last lost dream (Normal)                                              | **Turbo** (`turbo`: "Skills recharge twice as fast; ultimates charge 50% faster."): a dream where everything recharges | Never go down                     | Cast 30 skills                                      |
| S2    | The Sheep That Wandered     | teams  | Toy Box                  | You and Auralynx against Echoes of Mystowl and Astrabun (Normal), first to two rounds                          | none                                                                                                                   | Auralynx never goes down          | Knock out an Echo inside Auralynx's Crystal Cage    |

Notes:

- **Every star goal is a fact the server counts:** hits on you by a named
  skill (Astrabun's Full Moon, T1; Mystowl's Third-Eye Ray, T5); the time
  between a Moon Hop and a knockout (T1); ultimates cast (T2); the order of
  knockouts by role (T3: the Spire's `caster`, "Keeps its distance and
  shoots", `spire.ts`); hazard hits on you (T4's burners); the element of
  your pick (T4); the elite's stars hitting you (T5); Mystowl's **Dazed**
  on you (T6, its status: `packages/shared/src/index.ts`); the last hit of
  a round and what it was (T6); the mortar's health (T7); the raid's
  Drowsy and sleep (T8); wrong runes (T8: the raid's own feat, "solve a
  dream and finish with no wrong runes or timeouts", `raid.ts`); skills
  cast (S1); a knockout inside Crystal Cage's ring ("A ring of crystal
  rises around you for 2.5 seconds: nothing crosses it",
  `characters.ts`) (S2).
- **The lesson stage is T5.** A ring of star marks falls with one star on
  you: "a ring of star marks falls with one star on you: step out of its
  circle before it lands" (`SPIRE_ELITE_MECHANICS.stars`). Read it first,
  move first. In the raid that is the Dreamer's job (Dozing: "Only the
  Dreamer sees the sequence"), and in "Its Dream" you are the Dreamer, and
  your allies go where you have gone.
- **T2's rule is half of an arcade event.** Ultimate Overload
  (`ARCADE_EVENTS`, `packages/shared/src/arcade.ts`) also brings quick
  rounds and orb rain, two rules other chapters spend; T2 takes only its
  four-times ultimate charge. Off the Conductor Ring it needs `ArcadeArena`
  to take a court (04-systems.md, section 3); Toy Box has no meteor box
  or hill to add.
- **T7's Protect** is the `escort` rule, new in the story (04-systems.md,
  section 3), here a mortar: a body on your team with health, that the
  Echoes target and can't push, that never moves. Astrabun sits at it and
  pounds, and does not fight: an ally that doesn't fight is part of the
  scenery, so the stage stays a waves stage. The finale's Fawnfare is
  this rule's second use.
- **T4 and T2 are dreams**, drawn as the courts with a dream's tint at the
  edges (the comic's job, not the court's): nothing about the courts
  changes.
- **Twin lines:** T1 as Astrabun, "Blink. …Oh. It's me." (vi "Chớp. …Ủa.
  Mình mà."); T6 as Mystowl, "I foresaw this. I didn't like it." (vi
  "Mình thấy trước rồi. Mà hổng thích.").
- **Encore:** every bot at Hard (T6's Mystowl at Hard all through);
  Snoozaku at the party rule's Encore setting (a party of two people's
  health and rhythm, no self-revive), and the dream's harder setting
  (section 8). T7's mortar keeps its health at Encore; only the Echoes
  harden.
- **Picking a fighter** is the pick room; pets come along and their
  powers work, as in every fight with no person as an enemy (docs/pets.md).

## 8. T8: Snoozaku, and "Its Dream"

### The fight before it

Snoozaku's raid as players know it: "A chubby, sleepy baku in a starry
nightcap whose favorite snack is dreams. One raider sees its dream; the
team steps the runes in order to wake it." Signature: "Step the runes only
the Dreamer sees" (`raid-roster.ts`). Its court is the Cloud Deck: "Follow
the Dreamer and step the four rune pads in order" (`ARENAS`): Circle,
Star, Moon and Wave.

- **The three chapters keep their names and lessons**
  (`RAID_BOSS_CHAPTERS.somnara`): **Dozing** ("Read the dream. Step the
  runes in order." — completing a sequence exposes Snoozaku; "Three
  Drowsy stacks put you to sleep; allies can tap you awake"), **Deep
  Sleep** ("Remember the stars. Follow the Quiet Zone." — Falling Stars at
  the constellation points, Thunder Snore outside the moving teal Quiet
  Zone), **Waking Dream** ("Call clearly. Solve the dream through the
  attacks." — some dreams read backwards), with less health, so the stage
  runs three to four minutes.
- **The party rule** ([04-systems.md](04-systems.md), section 3a): health,
  rhythm, pressure and the self-revive read one person, so the sequences
  are the solo ones ("Solo sequences are shorter and give you 14
  seconds"); Snoozaku targets an ally about a third as often as you; an
  ally at 0 health sits dizzy for 6 s and stands up at half; the allies'
  damage is scaled to half. **You are always the Dreamer.** A rune counts
  when you step it; your allies follow you onto each pad, as the raid's
  team does.
- **The allies and their tricks** (`RAID_BOSS_PERKS.somnara`), each a
  scripted cast with one callout:
  - **Mystowl, Mind Maze:** "Reveals the current dream sequence to the
    whole team." Cue: a new sequence in Deep Sleep or Waking Dream (not
    Dozing, which you learn alone). Its allies then walk the pads ahead
    of you, where they can. Callout: "Saw it. Left is right. Right is…
    yes." (vi: "Thấy rồi. Trái là phải. Phải là… ừ.")
  - **Astrabun, Moon Hop:** "Landing on (or right beside) a rune pad
    counts as stepping on it." Cue: the pad you are heading for is far
    and the clock is short. Callout: "Here. There. Behind you." (vi:
    "Đây. Kia. Sau lưng bạn.")
- **The story AI for Snoozaku** (04-systems.md, section 3a). On
  origin/main one stand-in walks the rune pads (only from what a player
  could know, or a rune the Dreamer called: `botHint`,
  `apps/server/src/raid-somnara.ts`) and the others stand still in the
  dream. New, one behaviour each:
  1. **The player is always the Dreamer.**
  2. **Walk the rune the player just stepped:** each ally goes to the pad
     you stepped last, and off it (the raid's "Leave a pad before entering
     it again").
  3. **Wake the player:** when you are asleep (three Drowsy stacks), the
     nearer ally taps you awake.
  4. The two tricks above, on cue.
  5. **In the dream (the phase):** the same walking, under the nightmare
     Echoes; and no Mind Maze ("It's its dream. I can't see in.").
- **What the fight teaches, and sets up.** You read the dream; the team
  steps where you step; a finished sequence wakes Snoozaku for a moment
  and you strike. All fight, the last pad of a sequence is where the
  strike comes from. That is the set-up.

### The story phase: "Its Dream"

1. **It falls all the way asleep.** At 5% health, damage stops. Snoozaku
   sinks into its nest, nightcap over its eyes, and the deck fades into
   its dream: the marble turns to cloud, the gold seams to starlight, the
   four rune pads glow in the dark. Its bar reads **Dreaming**. Callout,
   Snoozaku, in its sleep: "mm… too many… bad ones…" (vi: "ưm… nhiều
   quá… toàn mơ dữ…").
2. **The dream is its own.** You see the sequence, as the Dreamer always
   does: four runes. Your allies don't see it (and Mystowl's Mind Maze
   doesn't reach into this one). The dream's clock is a moon over the
   court that wanes: about 30 s (the raid's solo 14 s, doubled for three
   bodies to step it).
3. **The move: lead.** Step each rune; a rune lights only when all three
   of you have stood on its pad, and your allies go where you have just
   been (behaviour 2). So you go first, and then you keep them safe while
   they cross.
4. **What pushes back.** Nightmare Echoes come out of the dark at the
   court's edge, three at first, more as the moon wanes: champions' kits
   in the dream's dark tint, after your allies more than you. A dizzy ally
   can't step. The raid's Lullaby Rings still roll ("Jump Lullaby
   Rings"), and Drowsy still stacks.
5. **How it is lost.** A wrong rune, or the moon gone dark, and the dream
   folds: the court flickers back to marble for a breath (a fade) and the
   phase starts again from step 2 with a new sequence, with Astrabun's
   line: "Again! I'll pound louder." (vi: "Lại! Mình giã to hơn nữa.").
   After a third miss the moon wanes at two thirds of its speed and the
   Echoes come one at a time.
6. **The last rune.** After three runes the fourth one you see is not
   Circle, Star, Moon or Wave. It is a small round shape, and no pad has
   it. In the middle of the court, on the polished medallion where
   Snoozaku's strike would come from, sits Astrabun's mortar from T7, and
   on it a round of mochi. Nothing tells you. Step on it.
7. **How it ends.** **squish.** No strike, no exposure: Snoozaku opens
   one eye, then the other, and yawns. The dream fades back into the deck.
   The stage ends on **"Snoozaku wakes up."** (vi: "Snoozaku tỉnh giấc.")

**Why it works.** All raid, finishing the dream meant one thing: the boss
is open, hit it. Every sequence you led ended in a strike. Snoozaku has
spent weeks eating everyone's bad dreams, and its own dream is full of
them; the last thing in it, the one you lead your friends to, is the only
nice thing anyone has brought it. You don't wake it by hitting it. You
wake it by stepping where the snack is.

**What it needs:**

- The raid's own pieces as data: the rune pads and their symbols, the
  Dreamer's private view, the sequence and its clock, the Lullaby Rings,
  Drowsy and sleep.
- New: a rune that counts only when all three bodies have stood on it; a
  fifth symbol (the mochi) and a fifth pad (the mortar, from T7's art) for
  the last step; the dream's look (the deck's dream tint, the waning moon
  as a clock); nightmare Echoes on a raid court (the Spire's Echoes, as in
  T3 and T7, seated in a raid room, as 04-systems.md, section 3 says waves
  already are); the shared "holding" state for Snoozaku asleep; the
  phase's loss, restart and easier setting.
- A unit test that the phase can be lost, restarts at step 2 with a new
  sequence, can't finish while an ally hasn't stepped a rune, and ends on
  the mortar step.

**Effects:** nothing new where the raid's will do: the pads' glow, the
rings, the sleep. The dream's tint and the moon are a fade over the
court. Nothing blinks; nothing flashes more than three times a second
(CLAUDE.md, "Effects fade in and out"). **Reduce motion:** the fold is a
cross-fade, the moon wanes in steps, no shake.

**Encore:** the fight at a party of two people's health and rhythm, no
self-revive; in the dream the moon wanes in about 24 s, and one sequence
in each try reads backwards (Waking Dream's rule: "the arrow means read
right to left").

## 9. The hunt, the mystery and the cliffhanger

This is **the turn** (02-chapters.md, "The hunt"): until now each Keeper's
trouble was its own. From the end of this chapter the party believes
something out there is making the Hum wrong, a **wrong note** (vi: **nốt
sai**), and sets out to find it and silence it.

1. **The questions** ([02-chapters.md](02-chapters.md), "The mystery
   thread"):
   - **Answered: why everyone fell asleep** (chapter 3's cliffhanger), in
     panel 4: Auralynx: "Snoozaku yawned. It's been eating everyone's bad
     dreams." / "Since the Hum slipped, there are lots. It's too full to
     wake." (vi: "Snoozaku ngáp đó. Nó ăn hết ác mộng của mọi người." /
     "Từ hồi Tiếng Ngân lệch, ác mộng nhiều lắm. Nó no quá, hổng dậy
     nổi."). Said plainly, once.
   - **Opened: M5, what the wrong note is** (panels 17 and 20). Snoozaku's
     dream "that's nobody's", and the party naming it: "…The wrong note."
     (vi: "…Nốt sai.").
   - **Kept alive: M2, what is under the Coliseum**, by "nobody's": a
     dream with no dreamer, from somewhere none of them have been; and
     Snoozaku looks down through the clouds when it says it.
   - **Kept alive: M4, what Mystowl knows** (panel 20): while the party
     names the wrong note and Wombolder and Tidefin say they will stop
     it, Mystowl looks into its tea and says nothing. Its tea shows
     nothing; it has no bubble.
   - **Kept alive: M1** by Auralynx's "like a sentence missing its last
     word" (panel 4 and side quest 4); **M7** by the Sproutlings of the
     Heights humming in their sleep (panel 1's corner, the small _mm~_ in
     panel 19), never remarked on.
   - **The short loop opened:** where to start looking (panels 21–22),
     answered by chapter 5 (Prismell saw it hide).
2. **The moment:** the last rune's pad holds no strike, only Astrabun's
   mochi, and you step on it ("Its Dream", steps 6–7).
3. **The rise.** At the start: a town asleep. At the end: it isn't any
   Keeper. Something out there is making the Hum wrong, it hides, and the
   wobble has reached home: the Plaza's fountain, every jet dipping at
   once, every half minute (02-chapters.md, "The hunt", after chapter 4;
   drawn on the client from the player's progress).
4. **The cliffhanger:** panels 20–22. The party names the wrong note;
   Mystowl says nothing. At Pillow Port's dock that night, the party wants
   to know where to start; Auralynx, eyes shut: "Start where nobody's
   slept in weeks." On the horizon, a white light that never sets. Then
   the Plaza: every jet of the fountain dips at once. Then the
   next-chapter card: "Chapter 5 · Main Character", Prismell's silhouette
   in its roster colour, and its release date when one is set ("Chapter 5
   · out <day>"; vi "Chương 5 · ra <ngày>"), or "Coming soon" (vi "Sắp ra
   mắt"). The hook agrees with the chapters 5–7 session's opening (the
   Glare that never sets; Prismell's clue answers "where").
5. **The clue.** **Snoozaku's fear:** that if it wakes, every nightmare it
   has eaten wakes with it. **The clue,** said once, by Snoozaku (panel
   17): "A dream that's nobody's. Loud. Wrong. It hid when I chewed." (vi:
   "Một giấc mơ hổng của ai hết. Ồn. Sai. Ta nhai là nó trốn."). It fits
   the culprit reading and points at a place, not a creature: a dream
   from nowhere anyone has been, and Snoozaku looks down. **What the
   party believes** by the end: something out there is making the Hum
   wrong, on purpose or not, and hides when it's found; it must be found
   and silenced (vi: dập tắt). **Who wants to fight it:** Wombolder ("We
   find it.") and Tidefin ("And we stop it."), loudly; Astrabun names it
   but doesn't say it wants to; Mystowl, who foresaw it, says nothing at
   all, the one clue that isn't spoken. Nothing in the chapter calls the
   wrong note green, new, young, small or a seed, and its lettering is
   cream on ink, never green. **The Plaza after:** the fountain's lilac
   jet comes back, and then every jet dips at once every half minute;
   Skye takes a bench by the fountain and naps on it. The World
   Notebook's "Clues" page keeps the clue and starts a heading of its
   own: "The wrong note".

## 10. The comic, panel by panel

A motion comic from the game's rigs (04-systems.md, section 4): poses from
`AnimationState` (`animation/controller.ts`), moods from `Mood`
(`creature-design.ts`), and the `sit` pose chapter 1 asks for. "You" is
your champion in your skin. † marks a Lobby line, word for word, with its
key. Depth layers come from the Cloud Deck's art (`world-art/cloud-deck.ts`:
the floating stepping stones, the moored airship, sleeping sheep clouds,
the nest under the gilded crescent, the crescent moon, banks of cumulus
over a starry night). Lettered sound is cream with an ink edge and
Psychic's colour as its hard shadow (`--el-psychic`), Snoozaku's in its
roster lilac (`#c9a3ff`). The light is dusk: low gold from the west on
the clouds' tops, violet below, going to night through the chapter.
Reduce motion: cuts, no slides, no shake, lettered sound without its ramp.

### Opening (before T1)

#### Panel 1 · establishing · eye level, from the airship's rail · 4.5 s

Draw: Dozy Heights at dusk, from the deck of an airship coming in. Far:
the crescent moon and, on a balcony of the Cloud Deck, a gilded crescent
over a great nest of cushions, small. Middle: floating stones in a sea of
cloud, joined by rope bridges and stepping stones; Pillow Port's round
pillow roofs; a flock of sheep clouds asleep in a field. On every street,
residents asleep standing up: one mid-sweep, one mid-wave. Near: the
airship's rail and a sandbag, bottom left; a Sproutling asleep on a crate
in the corner. Warm gold on the clouds' tops, violet beneath. The eye goes
to the nest, then the sleepers.
Motion: camera glides slowly forward with the airship (4 s, easing), the
far layer still, the clouds sliding under. 2.0 s: a sheep cloud turns
over in its sleep. 3.2 s: from the Sproutling in the corner, small and
cream, **mm~**. Shake: none. Sound: wind in a balloon; a far snore.
EN: _Caption:_ You fell asleep in the gardens. You woke up somewhere much
higher.
VI: _Chú thích:_ Bạn ngủ quên trong vườn. Tỉnh dậy ở một chỗ cao hơn
nhiều.

#### Panel 2 · wide · high angle · 3.5 s

Draw: the airship's deck. You lying asleep on a coil of rope; Skye
(Quillpup, Sky Pilot look, goggles) asleep at the wheel, steering
perfectly; Mystowl floating asleep above the mast, upside down, all three
eyes shut. Then Astrabun drops into frame from above, mallet first.
Far: the balloon; middle: the deck; near: the wheel's spokes.
Motion: camera holds. 0.8 s: lettered **Zzz** drifts up from Mystowl and
fades. 1.6 s: Astrabun falls in (jump → land) right on top of you;
lettered **BOING** lands; light shake. Bubble at 2.2 s. Sound: a snore, a
whistle of air, a soft thump.
EN: **Astrabun:** I land right on top. Every time. †
(`quips.astrabun.land`)
VI: **Astrabun:** Mình đáp ngay trên đầu. Lần nào cũng vậy. †

#### Panel 3 · close · eye level · 3 s

Draw: your face as you wake (blink, then happy mood), and Astrabun's
upside down above it, ears like antennas, grinning. Behind, out of focus,
the sleeping deck.
Motion: camera holds. 0.3 s: your eyes open. Bubbles at 0.8 s and 1.9 s.
2.4 s: Astrabun's ears twitch. Sound: none but the wind.
EN: **Astrabun:** Hi! You're awake! <br> **Astrabun:** Nobody else is.
Nobody's been awake in days.
VI: **Astrabun:** Chào! Bạn tỉnh rồi! <br> **Astrabun:** Không ai khác
tỉnh hết. Mấy ngày nay rồi.

#### Panel 4 · wide · eye level · 5 s

Draw: off the dock, on a floating stone of its own, Auralynx sits
cross-legged, eyes shut, perfectly still, the only one awake besides you
two. You and Astrabun at the dock's end, left. Far: the nest and the
moon; middle: Auralynx's stone, bobbing; near: a dock post.
Motion: camera pans slowly from you to Auralynx (2 s), then holds. Bubbles
at 1.0 s, 2.4 s and 3.8 s. 3.4 s: Auralynx's ear tufts twitch. Sound: a
soft breath; wind.
EN: **Auralynx:** Snoozaku yawned. It's been eating everyone's bad dreams.
<br> **Auralynx:** Since the Hum slipped, there are lots. It's too full to
wake. <br> **Auralynx:** The Hum sounds like a sentence missing its last
word.
VI: **Auralynx:** Snoozaku ngáp đó. Nó ăn hết ác mộng của mọi người. <br>
**Auralynx:** Từ hồi Tiếng Ngân lệch, ác mộng nhiều lắm. Nó no quá, hổng
dậy nổi. <br> **Auralynx:** Tiếng Ngân nghe như một câu thiếu chữ cuối.

#### Panel 5 · medium · eye level · 3.5 s

Draw: Astrabun, at the word "full", looks away at the moon, and something
crosses its face (focus mood, a little sad); then it grins too wide and
crouches to hop. You turn towards it. Far: the moon; middle: Astrabun;
near: the dock's edge.
Motion: camera holds. 0.4 s: Astrabun looks at the moon (1 s). 1.4 s:
mood focus → happy. Bubbles at 1.8 s and 2.6 s. 3.0 s: Astrabun plays
dash and is gone, lettered **fwip**. Sound: a hop, then nothing.
EN: **Astrabun:** Anyway! Blink and you'll miss me. Literally. †
(`quips.astrabun.blink`) <br> **Astrabun:** Catch me and I'll explain!
VI: **Astrabun:** Mà thôi! Chớp mắt là mất dấu mình. Theo nghĩa đen. †
<br> **Astrabun:** Bắt được mình thì mình kể!

### Along the way

#### Panel 6 · medium · eye level · 4 s (after T1)

Draw: Astrabun sitting on a pillow roof, dizzy and laughing; you beside
it, wave pose. Above you both, Mystowl, still floating asleep, opens one
eye. Far: the Stepping Stones; middle: the roof; near: a chimney with a
nightcap on it.
Motion: camera tilts up from Astrabun to Mystowl (2 s from 1.2 s).
Bubbles at 0.6 s, 2.2 s and 3.2 s; Mystowl's second bubble fades before
it ends (it falls asleep). Sound: a laugh; then a snore, mid-word.
EN: **Astrabun:** Okay, you caught me. I'll explain later. Promise. <br>
**Mystowl:** I foresaw all of this. Except— <br> **Mystowl:** —my nap.
Zzz.
VI: **Astrabun:** Rồi, bị bắt rồi. Lát mình kể. Hứa. <br> **Mystowl:**
Mình thấy trước hết rồi. Trừ— <br> **Mystowl:** —giấc ngủ trưa. Khò.

#### Panel 7 · wide · low angle · 3.5 s

Draw: a dream bubble the size of a house drifts low over the dock, and in
it, like a picture in a soap bubble, Zest (Sproutling, Lemon Zest)
flexing, enormous, holding a cloud over its head. Below, the real Zest
asleep on a crate, smiling. Mystowl, awake for the moment, points.
Motion: camera tilts up to the bubble (1.5 s); the bubble turns slowly.
Bubbles at 1.6 s and 2.6 s. Sound: a soft wobble.
EN: **Mystowl:** That's Zest's dream. It leaked. Dreams do that now. <br>
**Mystowl:** In it, everyone's ultimate is always ready. Shall we?
VI: **Mystowl:** Giấc mơ của Zest đó. Rỉ ra ngoài. Giờ mơ hay vậy lắm. <br>
**Mystowl:** Trong mơ, tuyệt chiêu của ai cũng luôn sẵn. Vô hông?

#### Panel 8 · establishing · high angle · 4 s (after T2)

Draw: the Stepping Stones from above: dozens of floating stones over the
clouds, getting smaller into the distance, and on some of them dark
figures: Echoes in a dream's dark tint, edges smoky. You, Astrabun and
Mystowl on the first stone, small. Far: the Sheep Field; middle: the
stones; near: a rope bridge's end.
Motion: camera pulls up and out (3 s). Bubbles at 1.4 s and 2.6 s. 2.0 s:
a dark wisp drifts across the frame towards the Nest and fades. Sound: a
low, wrong hum, far off, once.
EN: **Astrabun:** Those are the bad ones. Snoozaku's dropping crumbs. <br>
**Astrabun:** We hop. Don't look down. I always look down.
VI: **Astrabun:** Mấy đứa đó là ác mộng. Snoozaku làm rơi vụn. <br>
**Astrabun:** Mình nhảy qua. Đừng nhìn xuống. Mình thì nhìn hoài.

#### Panel 9 · medium · eye level · 4 s (after T3)

Draw: the Sheep Field: a flock of sheep clouds asleep; Lavender
(Sproutling, Lavender Puff) asleep on its crook, counting in its sleep;
Lotus (Sproutling, Lotus Dream) floating on a pond that isn't there, and
over it its dream bubble, swelling: in it, Lotus is huge, as tall as the
Observatory. The bubble's edge reaches the path, and the path goes into
it.
Motion: camera pushes towards the bubble (3 s). Bubbles at 0.6 s and
2.0 s (Lavender's in halves). 2.8 s: the dream bubble swells over the
camera's near layer (a fade). Sound: a sheep's sleepy bleat.
EN: **Lavender:** Three hundred and twelve, three hundred and— <br>
**Lavender:** —oh no, I've lost count again.
VI: **Lavender:** Ba trăm mười hai, ba trăm mười— <br> **Lavender:** —thôi
xong, lại đếm lộn rồi.

#### Panel 10 · medium · low angle · 4 s (after T4)

Draw: the Observatory's dome, open to the stars. Professor Nebula
(Shellkin, Nebula Shell look, a galaxy on its back) asleep at the great
telescope. Astrabun climbs up, looks through it, and goes still: the
moon, close. Mystowl, below, watches Astrabun, not the sky. Far: stars
and the moon; middle: the telescope; near: a star chart on the floor.
Motion: camera tilts up the telescope to Astrabun (1.5 s), then holds.
1.8 s: Astrabun's mood happy → focus. Bubble at 2.4 s. 3.2 s: Astrabun
dashes off (lettered **fwip**). Sound: the telescope creaking; a hop.
EN: **Astrabun:** …Huh. Nice view. <br> **Astrabun:** Anyway!
VI: **Astrabun:** …Hừm. Đẹp ghê. <br> **Astrabun:** Mà thôi!

#### Panel 11 · close · eye level · 3.5 s (after T5)

Draw: Mystowl, fully awake now, ruffled, looking at the place where the
Echo Captain wearing its face just popped; a few falling-star sparks
fading round it. You behind it, out of focus.
Motion: camera pushes in on Mystowl (3 s). Bubbles at 0.4 s, 1.6 s and
2.6 s. Sound: a star's chime, fading.
EN: **Mystowl:** That was me. Seeing everything. Even I find me annoying.
<br> **Mystowl:** I know exactly what you'll do next. <br> **Mystowl:**
Prove me wrong. I'd love that, honestly.
VI: **Mystowl:** Đó là mình. Thấy hết mọi thứ. Mình còn thấy phiền mình.
<br> **Mystowl:** Mình biết chính xác bạn sẽ làm gì tiếp. <br>
**Mystowl:** Chứng minh mình sai đi. Mình mê lắm đó.

#### Panel 12 · medium · eye level · 5 s (after T6)

Draw: the bridge to the Nest at night. Mystowl sits on a post (sit),
dizzy, then calm. You beside it. Down the bridge, far off, Astrabun alone
at the Nest's foot, looking up at the moon. Far: the moon; middle:
Astrabun, small; near: Mystowl.
Motion: camera holds on Mystowl, then pulls focus to Astrabun (2 s from
2.6 s). Bubbles at 0.6 s, 1.8 s and 3.2 s. Sound: wind; rope creaking.
EN: **Mystowl:** I didn't see that coming. Annoying. Wonderful. <br>
**Mystowl:** I see most things. I don't see why that one keeps hopping
away. <br> **Mystowl:** …Go and ask it. I'll be useless at this.
VI: **Mystowl:** Mình hổng thấy trước cú đó. Bực ghê. Mà hay ghê. <br>
**Mystowl:** Mình thấy gần hết. Mà hổng thấy sao đứa kia cứ nhảy đi. <br>
**Mystowl:** …Bạn qua hỏi đi. Vụ này mình dở lắm.

(Then, on the same page, a small panel with no motion: Astrabun, when
you reach it, sets down its mallet and a mortar. **Astrabun:** Snoozaku's
eaten everyone's bad dreams. Nobody's brought it anything nice. / I'll
make mochi. All night. Keep them off my mortar? · vi **Astrabun:**
Snoozaku ăn hết ác mộng của mọi người. Chưa ai đem gì ngon cho nó. /
Mình giã mochi. Nguyên đêm. Giữ cái cối giùm mình nha?)

### The Keeper

#### Panel 13 · full width · low angle · 5.5 s

Draw: the Cloud Deck, from below its balcony: lavender marble with gold
seams, the gilded balustrade, and above, under the gilded crescent, the
nest of cushions and pillows. In it, Snoozaku in full for the first time:
a chubby, sleepy baku in a starry nightcap, its trunk curled, its round
belly rising and falling, in its roster lilac; dark wisps of nightmare
seeping out of it and drifting back in. You, Astrabun (with a bowl of
mochi) and Mystowl small at the bottom of the steps. Far: the moon and the
crescent; middle: Snoozaku; near: the first step.
Motion: camera tilts up from the steps to Snoozaku (3 s, easing). The
wisps drift and fade continuously (slow). 2.0 s: lettered **ZZZZ…**, big
and soft, in lilac. Bubbles at 3.2 s and 4.2 s, small, in halves. Sound:
a huge, slow snore.
EN: **Snoozaku:** mm… one more… bad dream… <br> **Snoozaku:** …for the
road… so they can… rest…
VI: **Snoozaku:** ưm… thêm một… ác mộng… <br> **Snoozaku:** …nữa thôi…
cho mọi người… ngủ ngon…

#### Panel 14 · medium · over Mystowl's shoulder · 4 s

Draw: from behind Mystowl, which points one wing at you; Astrabun beside
you with the bowl, nodding hard. Snoozaku above, out of focus.
Motion: camera holds. Bubbles at 0.4 s, 1.6 s and 2.8 s; the two
choices fade in after them, as ink blocks, and the chosen one turns
cream. Sound: the snore, softer.
EN: **Mystowl:** It wakes when someone walks through its dream. <br>
**Mystowl:** I can't see in. You're the Dreamer. <br> **Astrabun:** I'll
bring the mochi! <br> ▸ I'll lead. <br> ▸ Why me?
VI: **Mystowl:** Có ai đi qua giấc mơ của nó thì nó sẽ dậy. <br>
**Mystowl:** Mình nhìn vô không được. Bạn là Người Mơ. <br> **Astrabun:**
Mình mang mochi theo! <br> ▸ Để mình dẫn. <br> ▸ Sao lại là mình?

(After "Why me?": **Mystowl:** You were the only one awake. Again. · vi
**Mystowl:** Tại bạn là người duy nhất còn thức. Lần nữa.)

### After T8

#### Panel 15 · wide · eye level · 4.5 s

Draw: the Nest at first light. Snoozaku sitting up in its cushions, eyes
open, mid-yawn, trunk up; the last dark wisps drifting out of it and
fading in the pale light. Astrabun's mortar on the medallion, a footprint
in the mochi. You, Astrabun and Mystowl round it. Far: dawn behind the
crescent; middle: Snoozaku; near: the mortar.
Motion: camera holds. 0.4 s: lettered **hwaaahm**, small and lilac,
fading. 1.0 s to 3.5 s: the wisps fade out one by one. Bubble at 2.4 s.
Sound: a yawn; a pleased smack of lips.
EN: **Snoozaku:** …mm. Good morning. Is anyone else hungry?
VI: **Snoozaku:** …ưm. Chào buổi sáng. Có ai đói hông?

#### Panel 16 · close · eye level · 6 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: Astrabun holds out a round of mochi on the end of its mallet, both
paws on the handle. Snoozaku takes it gently with its trunk. Astrabun
sits down (sit) beside the nest and stays, ears down, calm. Dawn light
from behind, gold on both of them.
Motion: camera holds, then pushes in very slowly (5 s). 0.6 s: Astrabun
holds out the mallet; 2.8 s: Snoozaku takes it; 3.8 s: Astrabun sits. The
bubbles at 1.0 s and 2.0 s, the caption at 4.6 s. No shake. Sound: a soft
chew; wind.
EN: **Astrabun:** Try this. It's mochi. <br> **Astrabun:** It doesn't
mean anything. It's just nice. <br> _Caption:_ It was the first thing in
weeks that it ate and wasn't a nightmare.
VI: **Astrabun:** Ăn thử đi. Mochi đó. <br> **Astrabun:** Hổng có ý gì
đâu. Chỉ là ngon thôi. <br> _Chú thích:_ Lần đầu sau nhiều tuần, nó ăn
một thứ không phải ác mộng.

#### Panel 17 · medium · high angle · 4.5 s

Draw: Snoozaku, mid-chew, stops; its trunk curls tight and its face
pinches (hurt mood, small). It looks down, past the nest, through a gap
in the clouds, at the far ground below. Astrabun and Mystowl look at it;
Mystowl's third eye opens. Far: the ground through the cloud gap, tiny
and dark; middle: Snoozaku; near: the nest's edge.
Motion: camera holds, then tilts down with Snoozaku's look through the
cloud gap (2 s from 2.4 s). Bubbles at 0.6 s, 1.6 s and 2.4 s. Sound: the
low, wrong hum, from very far below, once.
EN: **Snoozaku:** There's one I can't shake. A dream that's nobody's. <br>
**Snoozaku:** Loud. Wrong. <br> **Snoozaku:** It hid when I chewed.
VI: **Snoozaku:** Có một giấc ta nuốt hổng trôi. Giấc mơ hổng của ai hết.
<br> **Snoozaku:** Ồn. Sai. <br> **Snoozaku:** Ta nhai là nó trốn.

#### Panel 18 · wide · low angle · 4 s

Draw: the airship bumps the balcony. Wombolder leaps off it first, nose
up, sniffing; Tidefin steps off last, on purpose; Skye still asleep at the
wheel. Astrabun holds
up the mortar. Far: the dawn; middle: the airship; near: the balustrade.
Motion: 0.2 s: the airship's bump, light shake, lettered **bonk**; 0.8 s:
Wombolder jump → land. Bubbles at 1.4 s, 2.4 s and 3.2 s. Sound: a bump,
a thump, sniffing.
EN: **Wombolder:** Smelled mochi from the Vale. Dug up. Well, flew. <br>
**Tidefin:** I waited for the airship. Then I got hungry. <br>
**Astrabun:** There's lots!
VI: **Wombolder:** Ngửi mùi mochi từ dưới Thung Lũng. Tui đào lên. À,
bay lên. <br> **Tidefin:** Mình đợi khinh khí cầu. Rồi đói. <br>
**Astrabun:** Còn nhiều lắm!

#### Panel 19 · establishing · eye level · 5 s · the note

Draw: Dozy Heights at sunrise, everyone waking: Lavender stretching in the
field as the sheep clouds get up, Dew ringing its bell at last, Nebula
lifting its head from the eyepiece, Skye waking at the wheel and looking
very surprised to be parked. In the Nest, Snoozaku lifts its nightcap,
and its stars catch the light. Far: the sun over the cloud sea; middle:
the town; near: a pillow roof.
Motion: 0.4 s: Dew's bell (lettered **ding**, small); 1.0 s: out of the
Nest rings, clean and big, **FA~** (vi **FA~**), which holds; camera pulls
out over the town (3 s). 3.4 s: the caption. 4.2 s: in the corner, small
and cream, **mm~** (Lavender, stretching). Sound: a bell, then one clean,
bell-like note, a step above chapter 3's.
EN: _Caption:_ Four notes back in tune. Three to go.
VI: _Chú thích:_ Bốn nốt đã chuẩn tông. Còn ba nốt nữa.

### The cliffhanger

#### Panel 20 · medium · eye level · 6 s

Draw: round the mortar in the Nest, everyone with mochi: Wombolder,
Tidefin, Astrabun, Auralynx (arrived, eyes shut), you, and Mystowl at the
right edge with a cup of tea. Snoozaku behind them, eating, looking down
again. Wombolder stands up first. The light is full morning, but the
panel's colour is cooler than the one before.
Motion: camera holds, then pushes in a little on the group (4 s).
Bubbles in order at 0.6 s, 1.8 s, 2.8 s and 4.0 s. 4.6 s: Mystowl looks
into its tea; nothing is in the tea; it has no bubble. Lettered at 4.2 s,
small and cream on an ink block, never coloured: **the wrong note**.
Sound: a cup set down; then quiet.
EN: **Wombolder:** Then something's making the Hum wrong. We find it. <br>
**Tidefin:** And we stop it. <br> **Auralynx:** Something out there's a
wrong note. <br> **Astrabun:** …The wrong note.
VI: **Wombolder:** Vậy là có thứ làm Tiếng Ngân lệch. Tụi mình đi tìm nó. <br>
**Tidefin:** Rồi dập tắt nó. <br> **Auralynx:** Ngoài kia có một nốt sai.
<br> **Astrabun:** …Nốt sai.

#### Panel 21 · wide · eye level · 5 s

Draw: night again, Pillow Port's dock. The party along the dock's edge,
backs to us, looking out: Wombolder pointing one way, Tidefin another.
Auralynx sits on its stone, eyes shut, and lifts one paw to point south.
Far on the horizon, low, a white light that doesn't set: not the moon,
not a star, a glare. Far: the glare; middle: the clouds; near: the
dock's rope.
Motion: camera holds, then pushes slowly past the party towards the
horizon (3 s from 1.6 s). Bubbles at 0.4 s, 1.2 s and 2.0 s. 3.0 s: the
far glare brightens a little and settles (a slow fade, never a flash).
Sound: wind; nothing else.
EN: **Wombolder:** So. Where do we start? <br> **Tidefin:** Fast. Wherever
it is. <br> **Auralynx:** Start where nobody's slept in weeks.
VI: **Wombolder:** Rồi. Bắt đầu từ đâu? <br> **Tidefin:** Nhanh. Ở đâu
cũng được. <br> **Auralynx:** Bắt đầu từ chỗ cả tháng nay không ai ngủ
được.

#### Panel 22 · establishing · eye level · 5 s

Draw: the Elemental Plaza at dusk, home, the fountain in the middle with
its jets in the colours of the four notes back in tune (amber, teal,
violet, lilac) and the rest plain water; townsfolk passing; nothing has
ever gone wrong here. Then every jet dips at once, low, and comes back.
Nobody is looking at it, except one Sproutling at the fountain's rim.
Far: the Plaza's buildings; middle: the fountain; near: a bench (Skye's,
empty yet).
Motion: camera holds, wide. 2.0 s: every jet dips together (a smooth fall
over 0.6 s), holds low for 0.5 s, and rises again (0.8 s). 3.4 s: the
Sproutling at the rim looks up. 3.8 s: the caption. No lettered sound.
Sound: the fountain's water, then a gap in it, then water again.
EN: _Caption:_ At home, where nothing had ever gone wrong, the fountain
missed a beat.
VI: _Chú thích:_ Ở nhà, nơi chưa từng có gì trục trặc, đài phun nước
lỡ một nhịp.

**The next-chapter card:** "Chapter 5 · Main Character · out <day>" (vi:
"Chương 5 · Nhân Vật Chính · ra <ngày>"), or "Coming soon" (vi: "Sắp ra
mắt"), with Prismell's silhouette in its roster colour.

**New for the rigs:** the `sit` pose (panels 12, 16), as chapter 1 asks.
Mystowl floats upside down asleep (panel 2): the rig's idle turned over,
if the rig allows it; else it floats upright, asleep. Under Reduce motion
panel 22's jets still dip (they are the story) as a slow cross-fade, and
panel 13's wisps are still.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                                                                               | Tiếng Việt                                                                                                                                                                 | Kind              | Note for translators                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------- |
| Dozy Heights                                                                                                                                                                                          | Đỉnh Lim Dim                                                                                                                                                               | place             | settled                                                                                              |
| Pillow Port                                                                                                                                                                                           | (working) Cảng Gối                                                                                                                                                         | place             |                                                                                                      |
| the Stepping Stones, the Sheep Field, the Observatory, the Nest's foot, the Nest, the balloon's top, the dream eddy                                                                                   | (working) Bãi Đá Nhảy, Đồng Cừu Mây, Đài Thiên Văn, Chân Tổ, Tổ Ngủ, Đỉnh Khinh Khí Cầu, Xoáy Mơ                                                                           | places            | plain descriptions                                                                                   |
| Blink · A Dream of Power · The Stepping Stones · A Dream of Being Big · Falling Stars · The Seer · Pound Through the Night · What the Dream-Eater Dreams · Five Lost Dreams · The Sheep That Wandered | (working) Chớp · Giấc Mơ Sức Mạnh · Bãi Đá Nhảy · Giấc Mơ Thành Khổng Lồ · Sao Rơi · Nhà Tiên Tri · Giã Suốt Đêm · Thú Ăn Mơ Mơ Thấy Gì · Năm Giấc Mơ Lạc · Chú Cừu Đi Lạc | stage names       | "What the Dream-Eater Dreams" is the chapter's title                                                 |
| Skye, Professor Nebula, Lavender, Lotus, Dew, Zest                                                                                                                                                    | Skye, Giáo sư Nebula, Lavender, Lotus, Dew, Zest                                                                                                                           | residents         | each a Shop look or a pun on it (`pets.ts`)                                                          |
| nightcap star                                                                                                                                                                                         | ngôi sao mũ ngủ                                                                                                                                                            | item              |                                                                                                      |
| Notebook pages: Ship's Log, Lost Dreams, The Mallet on the Moon, The Missing Word, Nightcap Stars                                                                                                     | (working) Nhật Ký Tàu, Những Giấc Mơ Lạc, Cây Búa Trên Mặt Trăng, Chữ Còn Thiếu, Sao Mũ Ngủ                                                                                | Notebook pages    |                                                                                                      |
| Snoozaku's Bestie                                                                                                                                                                                     | Bestie của Snoozaku                                                                                                                                                        | title             | settled pattern                                                                                      |
| Dozy Heights (frame)                                                                                                                                                                                  | (working) Lim Dim                                                                                                                                                          | frame             |                                                                                                      |
| "Its Dream" (the phase)                                                                                                                                                                               | (working) Giấc Mơ Của Nó                                                                                                                                                   | phase name        |                                                                                                      |
| Dreaming (Snoozaku's bar)                                                                                                                                                                             | Đang Mơ                                                                                                                                                                    | status            | one word on the boss bar                                                                             |
| "Snoozaku wakes up."                                                                                                                                                                                  | "Snoozaku tỉnh giấc."                                                                                                                                                      | stage end         | replaces "defeated!"                                                                                 |
| the Dreamer                                                                                                                                                                                           | Người Mơ                                                                                                                                                                   | term              | the raid's own word: use its translation (`raid` area) where it has one (not checked)                |
| nightmare Echo                                                                                                                                                                                        | Echo ác mộng                                                                                                                                                               | term              | an off-key Echo in a dream's dark tint                                                               |
| **the wrong note**                                                                                                                                                                                    | **nốt sai**                                                                                                                                                                | term              | settled; from here on. Never "green", "new" or "young" in any language; its lettering is never green |
| to silence (it)                                                                                                                                                                                       | dập tắt                                                                                                                                                                    | term              | settled (02-chapters.md)                                                                             |
| mochi                                                                                                                                                                                                 | mochi                                                                                                                                                                      | food              | stays mochi in every language                                                                        |
| the Hum · off-key · tussle · Keeper · off-key Echo · ultimate                                                                                                                                         | Tiếng Ngân · lệch tông · vờn · Thú Giữ Nốt · Echo lệch tông · Tuyệt chiêu                                                                                                  | terms             | settled                                                                                              |
| FA                                                                                                                                                                                                    | FA                                                                                                                                                                         | lettered note     | es FA; zh-Hans, ja, ko not checked                                                                   |
| Chapter 5 · out <day> · Coming soon                                                                                                                                                                   | Chương 5 · ra <ngày> · Sắp ra mắt                                                                                                                                          | next-chapter card |                                                                                                      |
| mm~, Zzz, BOING, fwip, ZZZZ…, hwaaahm, bonk, ding, squish                                                                                                                                             | the same                                                                                                                                                                   | lettered sound    | never translated                                                                                     |

Lines to carry by meaning: the residents' halves (every resident's line
breaks mid-sentence: keep the break where it lands naturally in the
language), Mystowl's "Except— / —my nap", "It doesn't mean anything.
It's just nice." (plain on purpose: no joke in any language), "a sentence
missing its last word" (a sentence that stops before its end, so you keep
waiting).

## 12. Six languages: the check

- English and Vietnamese are written here; Spanish, Simplified Chinese,
  Japanese and Korean at build time from section 11.
- **Voice** (docs/localization.md): US English, "you", contractions; no
  chat abbreviations, no memes, nothing rude; slang at most once a line.
  Buttons stay plain ("Skip", "Next": vi "Bỏ qua", "Tiếp"). Vietnamese:
  "bạn" to the player; "mình" for Astrabun, Mystowl, Auralynx and
  Tidefin; "tui" for Wombolder; "ta" for Snoozaku; Nebula's "nhóc";
  particles _nè, nha, hông, hổng, luôn, ghê_; "Khò" for a snore; no chat
  abbreviations. "Dập tắt" is used for what the party means to do, as 02
  settles it.
- **Lengths** (characters, counted by script over the 52 bubbles and
  captions in each language, plus the asides and panel 12's small panel
  by hand): the longest in Vietnamese are panel 4's second bubble (67),
  panel 22's caption (64) and panel 18's first bubble (59); in English,
  panel 22's caption (71), panel 16's caption (67) and panel 1's caption
  (66). All under 80; captions take the wide panel.
- **For the build:** every line through `t()` in the `story` area, six
  languages in one change; the language specs at 667 × 375 in Spanish and
  Vietnamese, with the clearance and font-fallback checks (CLAUDE.md,
  rules 6, 8, 9). No legal wording.

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md), unchanged:

| For                                      | Coins     | Also                                                                                             |
| ---------------------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                         |
| First clear of T6                        | 70        | 100 XP; 2 shards                                                                                 |
| First clear of T8                        | 150       | 200 XP; 8 shards; the title **Snoozaku's Bestie** (vi: Bestie của Snoozaku); the chapter's stamp |
| First clear of S1 and S2                 | 50 each   | 100 XP each; 2 shards                                                                            |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                                 |
| All eight nightcap stars                 | 60        | the page "Nightcap Stars"                                                                        |
| Star chest, 10 stars                     | 80        |                                                                                                  |
| Star chest, 20 stars                     | 120       | the portrait frame **Dozy Heights** (Epic)                                                       |
| Star chest, 30 stars                     | 200       | the chapter's stamp turns gold                                                                   |
| **The chapter, everything done**         | **1,200** | 1,180 XP, 26 shards, a title, a frame, five Notebook pages                                       |
| Friendship: Astrabun and Mystowl         |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                    |

And, from 05's "Across the whole story": clearing this chapter's Keeper
(halfway) gives the den **Trailhead Camp**. Each is paid once per
account, ever. A replay pays 25 XP and can add stars; the Encores pay no
coins and ring the stamp. In the stage-list form the side quests' 120
coins and the stars' 60 wait for the region.

## 14. What was checked, and what was not

**Checked** on origin/main `758ede8` (read at `29cdd54`; none of these
files changed between them):

- Snoozaku's roster entry, signature, blurb and colour (`raid-roster.ts`);
  its raid chapters and their details (`RAID_BOSS_CHAPTERS.somnara`: the
  four runes, the 14 s solo sequence, Drowsy and sleep, the Quiet Zone,
  backwards dreams), its feat ("solve a dream and finish with no wrong
  runes or timeouts") and its allies' tricks (`RAID_BOSS_PERKS.somnara`)
  in `packages/shared/src/raid.ts`; the stand-ins' `botHint` (only what a
  player could know, or a called rune) in `apps/server/src/raid-somnara.ts`;
  the raid guide's lines (`i18n/areas/raid/ui-en.ts`).
- The Spire: zone 4's court and kin, floor 35 "The Starfall Ring" (Echo
  Captain Mystowl, an Echo of Astrabun, falling stars),
  `SPIRE_ELITE_MECHANICS.stars`, the roles (`spire.ts`).
- The courts and tips (`ARENAS`), the rules (`MUTATORS`), the status
  Dazed (`packages/shared/src/index.ts`); Ultimate Overload and the rules
  it carries (`ARCADE_EVENTS`, `arcade.ts`); Astrabun's Moon Hop and Full
  Moon, Mystowl's Third-Eye Ray and Hush, Auralynx's Crystal Cage
  (`characters.ts`).
- The Cloud Deck's art description (`world-art/cloud-deck.ts`); the pet
  looks and lines (`pets.ts`); the Lobby lines marked † (`quips/en.ts`,
  `vi.ts`); the reward table and Trailhead Camp (05-rewards.md).
- The 4→5 seam with the chapters 5–7 session: this chapter's last three
  panels as sent to it (the Glare on the horizon, "Start where nobody's
  slept in weeks", the fountain). It answered that its chapter 5 opens on the party's first move,
  "ask the brightest one what it saw", with Wombolder and Tidefin along.

**Not checked:** stage lengths (pars are starting points); Snoozaku's
numbers beyond the chapter texts (its tuning lives outside `raid.ts`'s
exported constants I read); the party rule's numbers for this raid (no
`raid-sim` run); the raid area's Vietnamese for "the Dreamer"; the other
four languages' FA; the panels at 667 × 375.

**For the lead:** nothing in the shared documents needs to change. One
note: T2 takes only Ultimate Overload's four-times charge, not the quick
rounds and orb rain that the arcade event carries, so the rule budget's
counts for Quick match and Orb rain don't move.
