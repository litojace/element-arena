# Chapter 3 in full: "The One With the Shadow"

vi: "Đứa Có Bóng" · Shadow · Keeper: Inkpurr (id `gloomshade`) · leads:
Duskveil and Shadopus · 40–50 minutes on a first pass.

Checked against origin/main `758ede8` (18 Dec 2026, 11:44 AM PT). The
files this chapter leans on (`packages/shared`, the raids, the Spire, the
bots, the Lobby lines) are unchanged since `29cdd54`, where they were read.

Design only, in the shape of [07-chapter-template.md](07-chapter-template.md).
Rewards are [05-rewards.md](05-rewards.md)'s; fight numbers (health,
pars, timers) are starting points, to be measured with the balance bots
and `scripts/balance/raid-sim.ts` before the chapter ships.

## 1. The chapter as a stage list

| After    | Comic                                                                | Then | Opens     |
| -------- | -------------------------------------------------------------------- | ---- | --------- |
| the card | panels 1–4b                                                          | T1   |           |
| T1       | panels 5–6                                                           | T2   |           |
| T2       | panel 7                                                              | T3   |           |
| T3       | panel 8                                                              | T4   | S1        |
| T4       | panel 9                                                              | T5   | S2        |
| T5       | panel 10                                                             | T6   |           |
| T6       | panel 11                                                             | T7   |           |
| T7       | panels 12–13                                                         | T8   |           |
| T8       | panels 14–18, then the cliffhanger, 19–20, and the next-chapter card |      | chapter 4 |

S1 and S2 open on the trail as side stops, each with a one-panel set-up:
S1, Wick the lamplighter in a doorway, its back-lantern dark, not moving;
S2, a shadow on the Lantern Workshop's wall in **your own** champion's
shape, with nobody standing in front of it.

## 2. The region: Inkwell Gardens

vi: Vườn Nghiên Mực. The night garden round Inkpurr's Lantern Yard. It is
what the Yard's own art puts beyond its wall: "a night garden of cobbled
paths, clipped hedges with cats' eyes, topiary, flower beds, trees, a lily
pond under a stone bridge, a teahouse, stone lanterns and strings of paper
lanterns throwing amber pools" (`apps/client/src/world-art/lantern-yard.ts`).

Size: 2400 × 1500 world px. **It is always night here.** You come in at a
jetty on the west shore (the boat from Pearlwater); the Lantern Yard's
gate is at the east. Every lantern in the gardens is out when you arrive,
and each one you relight (hit it twice, as in the raid) stays lit, so the
map brightens as you play: the region's progress is light.

```
 0                 600                1200               1800              2400
 +------------------+------------------+------------------+-----------------+
 | JETTY (in)   cobbled path     THE HEDGE MAZE (moves)       LANTERN       |
 | boat [T1]~~+=====+==========+  hedges with cats' eyes      WORKSHOP      |
 |            |  TEAHOUSE ROW  |  topiary [T2] (c4)  (c5)     [T6] (c7)     |
 |  (c1)      |  the teahouse  |       |   low hedges         wall: [S2]    |
 |            |  [T5] (c2)     |       X1 (moved hedge)          |          |
 |            |  Wick's door   |       |                      THE YARD'S   |
 |            |  [S1]   (c3)   +==X2===+==== THE LILY BRIDGE ===+ GATE      |
 |  flower beds                         stone bridge, pond        [T7]      |
 |  rooftops [T4]                       [T3] (c6)              +--------+   |
 |                                                            | LANTERN|   |
 |                                                            | YARD   |   |
 |                                                            | [T8]   |(c8)
 +------------------+------------------+------------------+-----------------+
   ==  paths   X1 X2  a hedge the copies moved; a bridge plank they hid
   [T1]–[T8], [S1], [S2]  stage doors   (c1)–(c8)  folded lanterns
```

| Area                     | What is there                                                                                                                                                  | Opens                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| **The jetty**            | Where Tidefin's boat lands; a stone lantern, out. The door to the rooftop stages (Neon Rooftop, drawn here as the teahouse's long roof with its lantern rails) | at once               |
| **Teahouse Row**         | The village: a row of low houses, Matcha's teahouse, Wick the lamplighter's door, the notice board. Nobody can find their own front door                       | main quest 1          |
| **The Hedge Maze**       | Clipped hedges with cats' eyes and topiary. The copies rearrange it while you aren't looking. Low hedges inside it are jumped, as the Plaza's hurdles are      | main quest 1          |
| **The Lily Bridge**      | A stone bridge over a lily pond. One plank is missing: a copy is sitting on it, pretending to be a plank                                                       | main quest 3 (X2)     |
| **The Lantern Workshop** | Where every lantern in the gardens was made; benches, paper, wicks, frames. A long white wall at its back                                                      | main quest 5          |
| **The Yard's gate**      | The Lantern Yard's low wall, ivy, lantern niches; the gate, held                                                                                               | main quest 6          |
| Hidden: the roof walk    | Along the teahouse's roof ridge (a bounce pad in the teahouse garden)                                                                                          | always (off the path) |
| Hidden: the moon pool    | In the maze's very middle, a still pond that shows the moon. The copies never go in: their reflections don't match                                             | after side quest 1    |

How the gardens show the trouble: every lantern dark; grinning copies of
Inkpurr on walls and roofs and in the hedges, finishing each other's
sentences; residents knocking on hedges and lamp posts, sure they are
their doors. After the chapter every lantern is lit, the maze stays where
it is planted, and Inkpurr can be seen on the Yard's wall, its crescent
tail curled round the moon, with a shadow under it.

## 3. Who lives here

Champions are the game's own (Lobby lines in
`apps/client/src/i18n/areas/quips/en.ts` and `vi.ts`); residents are the
pets' kin in Shop looks (`packages/shared/src/pets.ts`) not used in
chapters 1 and 2.

| Who          | Drawn as                       | Where                     | Personality (the Shop's line for that look, where there is one)                                                                               |
| ------------ | ------------------------------ | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Duskveil** | the champion                   | everywhere, lantern first | "Boo! …Did that work? Be honest." Came to the gardens to be terrifying, and keeps getting "aww". "Spooky on the outside. Soft on the inside." |
| **Shadopus** | the champion                   | somewhere you didn't look | "Was I that rock? Maybe. Maybe not." Hides for fun, so it is the first to see that Inkpurr is hiding for real                                 |
| **Mystowl**  | the champion                   | the teahouse, always      | "No spoilers, but this match ends well." Knows how the chapter ends and won't say, to everyone's fury. Returns in chapter 4                   |
| **Matcha**   | Sproutling, Tea Garden look    | the teahouse              | "Matcha green, with a hat for long harvest days." Runs the teahouse. Serves every guest, even forty of the same one. Hums over the kettle     |
| **Wick**     | Shellkin, Lantern Keeper look  | Teahouse Row, a doorway   | "Carries a little light on its back for anyone lost." The lamplighter. Afraid of the dark. Has not moved since its own lantern went out       |
| **Ash**      | Quillpup, Ash look             | knocking on a hedge       | "Quiet, gray and always watching." The night watch. Has watched its own door all week and is fairly sure it is that hedge                     |
| **Old Plum** | Shellkin, Plum look            | the teahouse's best table | "Ripe, round and in no hurry." The oldest regular. Has been waiting for its tea for nine days and finds this fine                             |
| **Bramble**  | Quillpup, Blueberry look       | lost in the maze          | "Rolled in a berry patch once. Stayed." The gardener who clips the topiary. Went in to tidy it and the maze moved                             |
| **Glim**     | Sproutling, Firefly Night look | following you             | "Glows softly after sundown." A kid. The only thing in the gardens that still glows, a little. Thinks you are brave                           |
| **Pip**      | Sproutling, Toadstool look     | under a bench             | "A red cap with white spots. Not a snack." A kid. Hiding from the copies, which keep asking if it is a snack                                  |
| **Twirl**    | Sproutling, Fairy Ring look    | the maze's middle         | "Dances in a circle of falling leaves." A kid. Dances in circles; the circles are the only paths through the maze that don't move             |
| **Inkpurr**  | the raid boss, and its copies  | everywhere, and the Yard  | "A round, cat-eared sprite of living ink with a crescent-moon tail" (`raid-roster.ts`). A smug cat in chorus; the real one is the quiet one   |

**In Vietnamese:** "bạn" to the player; Duskveil, Shadopus and Mystowl
say "mình", as in their Lobby lines; Inkpurr's copies say **"bọn ta"** in
chorus and the real one, alone, **"ta"**, quietly; Old Plum, the elder,
calls the player "nhóc"; the kids say "bạn".

## 4. Main quests

| #   | Quest                       | Steps                                                                                                                                                                                        | Stage | Opens                                        |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | -------------------------------------------- |
| 1   | **Lights Out**              | Step off Tidefin's boat (`reach`). A copy snuffs the jetty's lantern. Something says "Boo." Tussle Duskveil on the teahouse roof (T1)                                                        | T1    | Teahouse Row, the maze's mouth               |
| 2   | **Which One Am I?**         | Ash knocks on a hedge (`talk`). Shadopus turns out to have been a rock (`talk`). In the maze's first clearing the copies make it a game: everyone gets someone else's face, every round (T2) | T2    | the maze                                     |
| 3   | **In the Dark**             | Through the maze to the Lily Bridge with only Duskveil's lantern; Echoes come out of the dark (T3)                                                                                           | T3    | the Lily Bridge (X2: the "plank" was a copy) |
| 4   | **Hide and Seek**           | Shadopus's plan for copies: stop looking, hide, let them come. On the rooftops (T4)                                                                                                          | T4    | the teahouse's back door                     |
| 5   | **Hush. Teahouse Rules.**   | Mystowl is at the teahouse, of course. Two Echoes have come for tea and won't keep their voices down. Teahouse rules: no ultimates (T5)                                                      | T5    | the Lantern Workshop                         |
| 6   | **Duskveil, Properly**      | At the Workshop, Duskveil wants one proper tussle, in the dark, to be scary once (T6). Afterwards, on the roof, the thing it says                                                            | T6    | the Yard's gate path                         |
| 7   | **Hands at the Gate**       | An Echo Captain wearing Duskveil's face holds the gate, and the floor under it darkens and grabs (T7)                                                                                        | T7    | the Lantern Yard                             |
| 8   | **The One With the Shadow** | Inkpurr (T8), then the closing comic                                                                                                                                                         | T8    | chapter 4 on the world map                   |

## 5. Side quests

Four, each 30 coins, 20 XP and a Notebook page once; two end in a side
stage. Toys from `packages/shared/src/plaza.ts`: the boba (it makes you
faster for 30 s: `boba: { speed: 1.3, seconds: 30 }`), the hurdles' jump,
a bounce pad.

### 1. Forty Signatures (errand, boba) · from Matcha

- **Starts:** after main quest 2. The teahouse's guest book has the same
  name in it forty times: "Inkpurr". Matcha has served every one of them.
  None has paid, and none has finished its tea.
- **Steps:** (1) Read the book: the first signatures are sharp, the last
  ones blurred, as if the ink were running. (2) Three "guests" are still
  at tables somewhere in the gardens. Matcha gives you a boba (faster for
  30 s) to catch each before it slips away: one on a bench by the jetty,
  one in the maze, one on the Lily Bridge. Each, when caught, pops into a
  little splash of ink and leaves its teacup. (3) Bring the three cups
  back.
- **Tells:** the copies have started to smudge. Matcha: "They used to be
  so neat. Now they come in blurry, and they don't know which seat is
  theirs." Twirl shows you the moon pool, where the copies never go.
- **Pays:** 30 coins, 20 XP, the page **"Forty Signatures"**.

### 2. The Lamplighter (side stage S1) · from Wick

- **Starts:** after main quest 3. Wick, whose job is lighting the
  gardens, is standing in its doorway with its own back-lantern dark, and
  hasn't moved since.
- **Steps:** (1) Talk to it: it is afraid of the dark. It always has
  been; that is why it became the lamplighter. (2) Walk it to the
  teahouse with Duskveil's lantern held near (Glim lights the way too).
  (3) At the teahouse, the lit window draws every Echo in Teahouse Row.
  Hold them off while Wick relights its back-lantern from the kettle
  fire (S1).
- **Tells:** what a lantern is for. Wick: "I don't light them so I can
  see. I light them so the lost ones can." Duskveil, quietly, takes this
  in (it is the line its arc needs).
- **Pays:** 30 coins, 20 XP, the page **"For the Lost Ones"**, and S1's
  first clear.

### 3. Bramble in the Maze (errand, hurdles) · from Ash

- **Starts:** after main quest 1. Bramble, who clips the topiary, went in
  to tidy the maze three days ago.
- **Steps:** (1) Follow Twirl's dance circles: they are the only paths
  that don't move. (2) Jump the low hedges on the way, as the Plaza's
  hurdles are jumped; trip on one and the copies move the hedges behind
  you, and you start that stretch again. (3) Find Bramble, asleep under a
  topiary cat it trimmed itself, and walk it out.
- **Tells:** the topiary cats at every corner were Bramble's gift to
  Inkpurr, years ago; Inkpurr used to sit on each in turn. "It hasn't
  sat on one since the lanterns went out. I think it can't tell which is
  its favourite any more."
- **Pays:** 30 coins, 20 XP, the page **"Topiary"**.

### 4. Left Behind (side stage S2) · from Shadopus

- **Starts:** after main quest 4. On the Lantern Workshop's white wall
  there is a shadow in your own champion's shape, and nobody is standing
  in front of it.
- **Steps:** (1) Shadopus, delighted: "That's yours. You left it." (2)
  Stand in front of it: it doesn't move with you. (3) It steps off the
  wall as an Echo of you, with an Echo of Duskveil beside it, and they
  want a tussle (S2). When it pops, your shadow is under your feet again.
- **Tells:** what an Echo of _you_ is. Every tussle you have had rang in
  the Spire, and when the Hum wobbles some of the rings shake loose and
  walk about. Shadopus: "It's not bad. It's just you, from a while ago,
  without the good bits."
- **Pays:** 30 coins, 20 XP, the page **"Your Shadow"**, and S2's first
  clear.

## 6. Collectibles: eight folded lanterns

Little paper lanterns folded flat, each with a pinprick of light inside,
that glint as you come near (the glint fades in and out) and chime. A
found one unfolds and hangs where you found it. All eight give the page
**"Lanterns"** and 60 coins.

| #   | Where                                                                                         |
| --- | --------------------------------------------------------------------------------------------- |
| c1  | Inside the jetty's stone lantern, once you relight it                                         |
| c2  | On the teahouse's roof ridge (the bounce pad in the teahouse garden)                          |
| c3  | Under the bench Pip hides beneath (it gives it to you, after it stops thinking you're a copy) |
| c4  | In the topiary cat's mouth at the maze's first corner                                         |
| c5  | Over a low hedge in the maze, reached only by a running jump                                  |
| c6  | Floating on the lily pond under the bridge, on a lily pad                                     |
| c7  | In the Lantern Workshop, on the top shelf among the frames                                    |
| c8  | In a niche of the Yard's outer wall, behind the gate, where Inkpurr kept its own              |

## 7. The stages

Ten, thirty stars. Courts (`ARENAS`, `packages/shared/src/index.ts`): Neon
Rooftop ("Two electric rails take turns zapping every 4 seconds. They glow
first: jump over or step off, or get paralysed for a sec."), drawn in the
comic as the teahouse's long roof; Crystal Hollow ("No hazards, just
crystal pillars in an X. Every corner is a hiding spot, for them too."),
drawn as the maze's clearing; the Lantern Yard; and the Spire's zone 3
court. The rules are this chapter's share of the budget
([02-chapters.md](02-chapters.md)): Fighter roulette and No ultimate. Two
stages are one on one (T1 and T6).

| Stage | Name                       | Kind   | Court                    | The fight                                                                                                                                         | Rule                                                                                                       | ★ 2 (skill)                  | ★ 3 (story)                                              |
| ----- | -------------------------- | ------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------- |
| T1    | Boo!                       | duel   | Neon Rooftop             | Duskveil (Normal), first to two rounds                                                                                                            | none                                                                                                       | Win in under 2:00            | Win a round in which Duskveil never makes you Lit        |
| T2    | Which One Am I?            | ffa    | Crystal Hollow           | Four-way: you and Echoes of Duskveil, Shadopus and Mystowl (Normal), first to three rounds                                                        | **Fighter roulette** (`random`: "Everyone gets a random fighter each round (no rites)."): the copies' game | Win 3–0 or 3–1               | Win rounds as two different elements                     |
| T3    | In the Dark                | waves  | the Spire's zone 3 court | Three waves of Echoes (2, 3, 3) from zone 3's kin (Duskveil, Shadopus, Mystowl), Normal                                                           | none                                                                                                       | Never go down                | Never be hit by a skirmisher                             |
| T4    | Hide and Seek              | teams  | Neon Rooftop             | You and Shadopus against Echoes of Duskveil and Mystowl (Normal), first to two rounds                                                             | none                                                                                                       | Shadopus never goes down     | Knock out two Echoes that Shadopus has Inked             |
| T5    | Hush. Teahouse Rules.      | teams  | Crystal Hollow           | You and Mystowl against Echoes of Shadopus and Duskveil (Normal), first to two rounds                                                             | **No ultimate** (`no-ult`, new in chapter 1): the button shows a hush mark; the card says "Teahouse rules" | Win 2–0                      | Win a round without dashing (no running in the teahouse) |
| T6    | Duskveil, Properly         | duel   | Neon Rooftop             | Duskveil (Normal), first to three rounds                                                                                                          | none                                                                                                       | Never get zapped by a rail   | Take one Wraith Hunt and still win                       |
| T7    | Hands at the Gate (lesson) | elite  | the Spire's zone 3 court | Echo Captain Duskveil with its escort, an Echo of Shadopus (Normal): the Spire's floor 25, "The Lightless Ring"                                   | the elite's **grasping hands**                                                                             | Never be caught by the hands | Clear it in under 1:30                                   |
| T8    | The One With the Shadow    | keeper | Lantern Yard             | Inkpurr, with Duskveil and Shadopus beside you, then "Lights On" (section 8)                                                                      | the raid, `story` variant                                                                                  | Never become Haunted         | Never hit a copy, in the fight or the phase              |
| S1    | The Lamplighter            | waves  | the Spire's zone 3 court | Four waves of Echoes drawn to the teahouse's lit window (Normal)                                                                                  | none                                                                                                       | Never go down                | Win as a lantern-bearer: Duskveil or Lumoth              |
| S2    | Left Behind                | teams  | Neon Rooftop             | You and Shadopus against an Echo of **your own** champion (in your pick, without your skin) and an Echo of Duskveil (Normal), first to two rounds | none                                                                                                       | Shadopus never goes down     | Knock out your own Echo first, in every round you win    |

Notes:

- **Every star goal is a fact the server counts:** time; statuses on you
  (Duskveil's **Lit**, T1; the raid's **Haunted**, T8; the elite's hands
  catching you, T7) or on a target at its knockout (Shadopus's **Inked**,
  T4; the status names are in `packages/shared/src/index.ts`); rounds and
  the element of the fighter you had that round (T2); hits by role (T3:
  the Spire's `skirmisher`, "Darts in, strikes and leaves",
  `packages/shared/src/spire.ts`); dashes used (T5); rail hits (T6); a
  Wraith Hunt landing on you (T6: "A wraith hunts the nearest enemy for 3
  seconds, through walls", `characters.ts`); hits on a copy (T8: the raid
  already curses you for one); the champion picked (S1); the order of
  knockouts (S2).
- **The lesson stage is T7.** The court darkens in a checkerboard and the
  hands close on the dark tiles: "the floor darkens in a checkerboard:
  step onto a lit tile before the hands close"
  (`SPIRE_ELITE_MECHANICS.hands`). Light is where you are safe. The raid
  says it again (Dusk: "Keep the lanterns lit. Stand on lit tiles."), and
  in "Lights On" the only light is the one you carry.
- **T2's roulette** plays with bots today (the searched roulette fills
  with them). Its third star depends on the draw, so the stage is first
  to three rounds, and the card says plainly: "Win a round as two
  different elements. The copies pick your fighter." A player who keeps
  drawing one element replays; the star is kept once earned.
- **T5 uses `no-ult`**, the rule chapter 1 adds for "Don't Wake the
  Mountain". Mystowl's own Lobby line is the stage's card:
  "Hush! Shh. Skills off. Library rules." (`quips.mystowl.hoot`). Only
  ultimates are off; the line is Mystowl exaggerating, and the card says
  what is really off.
- **S2's Echo of you** is your picked champion with its default look, so
  your skin stays yours (a copy in your skin would be a free try-on). The
  Encore makes it Hard.
- **Twin lines:** T1 and T6 as Duskveil, "Boo. …Oh. It's me." (vi "Hù.
  …Ủa. Mình mà."); T4 and S2 as Shadopus beside Shadopus, "Eight arms,
  sixteen arms. Zero witnesses." (vi "Tám tay, mười sáu tay. Không nhân
  chứng.").
- **Encore:** every bot at Hard; Inkpurr at the party rule's Encore
  setting (a party of two people's health and rhythm, no self-revive),
  and the phase's harder setting (section 8). T2's Encore keeps the
  roulette; its third star doesn't change.
- **Picking a fighter** is the pick room; pets come along and their
  powers work, as in every fight with no person as an enemy (docs/pets.md).

## 8. T8: Inkpurr, and "Lights On"

### The fight before it

Inkpurr's raid as players know it: "A round, cat-eared sprite of living
ink with a crescent-moon tail. Keep the lanterns lit, spot the real one in
the crowd of copies, and spread out when the curse creeps in." Signature:
"Find the one that casts a shadow" (`raid-roster.ts`). Its court is the
Lantern Yard, "A moonlit courtyard lit by four lanterns" (`ARENAS`), each
throwing light 150 px (`GLOOMSHADE.lightRadius`).

- **The three chapters keep their names and lessons**
  (`RAID_BOSS_CHAPTERS.gloomshade`): **Dusk** ("Keep the lanterns lit.
  Stand on lit tiles."), **Midnight** ("Find the real one. Spread out from
  curses." — "only the real Inkpurr casts a shadow in lantern light";
  "Hitting a copy curses you"), **Witching Hour** ("Relight fast. Jump the
  real pulse."), with less health, so the stage runs three to four
  minutes.
- **The party rule** ([04-systems.md](04-systems.md), section 3a): health,
  rhythm, pressure and the self-revive read one person; Inkpurr targets an
  ally about a third as often as you; an ally at 0 health sits dizzy for
  6 s and stands up at half; the allies' damage is scaled to half. The
  Creeping Curse spreads between bodies, allies included, so "spread out"
  stays a lesson.
- **The allies and their tricks** (`RAID_BOSS_PERKS.gloomshade`), each a
  scripted cast with one callout:
  - **Duskveil, Haunted Lantern:** "Hung near the real Inkpurr, its light
    reveals it to the team for 6 seconds." Cue: Midnight, the copies out,
    the real one within reach of a lit spot. Callout: "Lantern's up. Look
    for the shadow." (vi: "Đèn treo rồi. Tìm cái bóng đi.")
  - **Shadopus, Ink Cloud:** "While you're hidden, Inkpurr's attacks never
    pick you as their target." Cue: Inkpurr winding up on Shadopus.
    Callout: "Gone." (vi: "Biến.")
- **The story AI for Inkpurr** (04-systems.md, section 3a). On
  origin/main the stand-ins (`botHint`, `apps/server/src/raid-gloomshade.ts`)
  step onto a lit tile for the Grasping Hands, find lantern light when
  cursed and keep away from cursed friends, relight a dark lantern, and
  in Midnight pick a random body for 3 s unless the real one is revealed
  or lit. New, one behaviour each:
  1. **Never guess.** An ally hits only the body you are hitting, or the
     one that is revealed or casts a shadow in light. It never hits a
     copy on its own, so it never curses itself on a guess.
  2. **Stand in lantern light** during Midnight, by the lantern nearest
     you.
  3. **Spread for the curse**: already in the stand-ins; kept.
  4. The two tricks above, on cue.
  5. **In the phase:** keep copies off the lantern-bearer (stand between
     you and the nearest copy winding up, and hit it); if the lantern is
     dropped, bring it back: the nearer ally picks it up and runs it to
     you, and sets it down at your feet (it can't hang it: that is
     yours).
- **What the fight teaches, and sets up.** Lanterns are where you are
  safe; in Midnight the real one is the one with a shadow, and you hit it
  six times in a row to expose it ("six hits on the real one in a row
  exposes it"). For three chapters the shadow has meant "that's the one,
  hit it". That is the set-up.

### The story phase: "Lights On"

1. **Every light goes out.** At 5% health, damage stops. All four lanterns
   go out at once (each fading over a second, as the raid's snuffed
   lanterns do). The yard is dark but for the moon. Inkpurr splits, as in
   Midnight, but into many more copies than ever (start: twelve), which
   drift round the yard, grinning, none with a shadow, because there is
   no light to cast one. Its bar reads **Hiding**. Callout, in chorus:
   "Which one—" "—which one is—" "—me?" (vi: "Đứa nào—" "—đứa nào mới—"
   "—là ta?").
2. **The only light.** Duskveil lights its lantern and hands it to you.
   Callout: "You carry it. I'll do the scary part." (vi: "Bạn cầm đi. Phần
   hù để mình.") You carry it as a gem is carried in Orb Rush ("Big hits
   knock gems loose", `MUTATORS.rush`): a ring of light 150 px round you,
   the raid's lantern light, moving with you.
3. **What pushes back.** Copies come at you to knock it out of your
   hands: each swipe has its wind-up warning, as every raid hit has
   (`tests/unit/raid-fairness.test.ts`), and a swipe that lands knocks the
   lantern loose. On the ground it dims over 5 s; pick it up before it
   goes out. Your allies keep the copies off you (behaviour 5).
4. **The move: carry.** Walk the light through the yard. In its light the
   copies show no shadow. One does: not in the middle, not grinning, but
   small, at the edge by the north wall, curled up. Nothing marks it but
   the shadow.
5. **Don't hit it.** Hang the lantern on the empty post beside it (stand
   still beside the post for 1 s) and stand in its light for **6 s**, the
   Haunted Lantern's own number, while the copies come at the light and
   your allies hold them. Hitting the real one now resets the count, and
   Shadopus says, softly, "Shh. That's the real one." (vi: "Suỵt. Đứa thật
   đó."). Hitting copies is allowed, but each one you hit curses you, as
   in the raid.
6. **How it is lost.** If the lantern goes out on the ground, the yard
   goes black and the phase starts again from step 2, with Duskveil:
   "I've got another. I always have another." (vi: "Mình còn cái khác.
   Lúc nào cũng còn cái khác."). After a third miss, a dropped lantern
   lasts 8 s and the copies' wind-ups are slower.
7. **How it ends.** As the count runs, the copies stop, turn, and walk
   back into the light one by one, each fading into the real one's
   shadow. At six, there is one Inkpurr, small, in the lantern light,
   with its shadow on the flagstones. The stage ends on **"Inkpurr
   steps into the light."** (vi: "Inkpurr bước vào vùng sáng.")

**Why it works.** For the whole raid a shadow meant "the real one: hit
it", and the yard's lanterns were yours to keep lit. At the end there is
one light, in your hands, and the one with a shadow is the one you must
not hit. The mechanic hasn't changed: lantern light still shows who is
real. What you do about it has.

**What it needs:**

- The raid's own pieces as data: the lanterns' light (radius), copies
  (count, drift), the shadow drawn in light, the curse for hitting a copy,
  the snuff (the lanterns fading).
- New: the lantern as a carried item (Orb Rush's carry and knock-loose,
  on a raid court), its dimming on the ground and its light moving with
  its carrier; a lantern post to hang it on; a 6 s count that resets on a
  hit to the real one; the copies' swipe at the bearer (a wind-up and a
  knock, no damage beyond the swipe's own); the shared "holding" state
  for Inkpurr (it can be hit only to reset the count); the copies'
  scripted walk back into the light; the phase's loss and restart, and
  the easier setting.
- A unit test that the phase can be lost, restarts at step 2, resets on
  a hit to the real one, and ends after 6 s of light with no such hit.

**Effects:** nothing new where the raid's will do: the lanterns' light and
its fade, the copies, the shadows. The carried light is a lantern's ring
that moves. Everything fades; nothing blinks; nothing flashes more than
three times a second (CLAUDE.md, "Effects fade in and out"). **Reduce
motion:** the copies' walk back is a fade in place; the snuff a
cross-fade.

**Encore:** the fight at a party of two people's health and rhythm, no
self-revive; in the phase, sixteen copies, a dropped lantern lasts 4 s,
and the copies' wind-ups are a little quicker (never shorter than the
raid's own warning).

## 9. The hunt, the mystery and the cliffhanger

1. **The questions** ([02-chapters.md](02-chapters.md), "The mystery
   thread"):
   - **Answered: why the lanterns went out** (chapter 2's cliffhanger), in
     panel 3: a copy of Inkpurr snuffs a lantern, and three copies finish
     the sentence: "Lights out—" "—so nobody—" "—sees." (vi: "Tắt đèn—"
     "—để không ai—" "—thấy."). Said plainly, once.
   - **Opened: M4, what Mystowl knows** (panel 19): it looks into its
     cup, sees something we don't, spills it, and says "…Not yet." (vi:
     "…Chưa phải lúc."). Panels 8 and 10 have it refuse to spoil the
     ending, as a joke; panel 19 is not a joke.
   - **Kept alive: M1** (the Hum) by the clue; **M7** by Matcha humming
     over the kettle (side quest 1) and the small _mm~_ in panel 18's
     corner, never remarked on.
   - **The short loop opened:** why everyone falls asleep (panel 20),
     answered by chapter 4 (Snoozaku).
2. **The moment:** in the dark yard full of copies, in the light you
   carried, one has a shadow, and you don't hit it ("Lights On", step 5).
3. **The rise.** At the start, a garden with its lights out. At the end, a
   Keeper couldn't tell which of its copies was itself, and the copies
   say something is out there that hides better than they do; then the
   one who knows how this ends sees it in a cup, and won't say.
4. **The cliffhanger:** panels 19 and 20. Mystowl spills its tea: "…Not
   yet." Then a yawn rolls in from the clouds to the north, and every
   resident falls asleep mid-sentence, Duskveil mid-"Bo—". Then the
   next-chapter card: "Chapter 4 · What the Dream-Eater Dreams", Snoozaku's
   silhouette in its roster lilac (`#c9a3ff`), and its release date when
   one is set ("Chapter 4 · out <day>"; vi "Chương 4 · ra <ngày>"), or
   "Coming soon" (vi "Sắp ra mắt").
5. **The clue.** **Inkpurr's fear:** it made so many copies to hide in
   that it can't tell which one is itself. Lights out, so nobody sees the
   copies smudging. **The clue,** said once, by the copies in chorus (panel
   16): "Whatever it is, it hides better than us. And we're very good."
   (vi: "Dù nó là gì, nó trốn giỏi hơn bọn ta. Mà bọn ta giỏi lắm đó.").
   The real one, quiet, looks down at the flagstones; nowhere else. It
   says only that the trouble isn't Inkpurr's. The World Notebook's
   "Clues" page keeps it. Nothing in the chapter is called green, new or
   young.
   **The Plaza after:** the fountain's violet jet comes back; Wick the
   lamplighter takes a bench by the Plaza's lamp posts and, at dusk,
   relights the ones that are already lit, to be sure. Nothing worries
   yet.

## 10. The comic, panel by panel

A motion comic from the game's rigs (04-systems.md, section 4): poses from
`AnimationState` (`animation/controller.ts`), moods from `Mood`
(`creature-design.ts`), the `sit` pose chapter 1 asks for. "You" is your
champion in your skin. † marks a Lobby line, word for word, with its key.
Depth layers come from the Lantern Yard's art and its night garden
(`world-art/lantern-yard.ts`: cobbled paths, clipped hedges with cats'
eyes, topiary, a lily pond under a stone bridge, a teahouse, stone
lanterns, paper lanterns). Lettered sound is cream with an ink edge and
Shadow's colour as its hard shadow (`--el-shadow`), Inkpurr's in its
roster violet (`#9c7bff`). The light in every panel is night: moonlight
from above, cool, and warm only where a lantern is lit, so the chapter's
pages get warmer as you relight it. Reduce motion: cuts, no slides, no
shake, lettered sound without its ramp.

### Opening (before T1)

#### Panel 1 · establishing · high angle · 4.5 s

Draw: Inkwell Gardens from above the jetty at night. Far: the Lantern
Yard's low wall and, over it, a crescent moon. Middle: the whole garden in
moonlight and violet shade: cobbled paths, the hedge maze, topiary cats,
the teahouse's long roof, the lily pond and its stone bridge, stone
lanterns and strings of paper lanterns, every one of them dark. On the
roofs, walls and hedges, small round shapes with cat ears and crescent
tails, grinning: copies of Inkpurr, a dozen at least, a few of them
moving. Near: Tidefin's rowboat's prow, bottom left, and you in it,
small. The only warm thing in the frame is a faint glow by the teahouse
(Glim). The eye goes to the dark lanterns, then the grins.
Motion: camera tilts down from the moon over the garden to the boat (4 s,
easing). The copies' grins fade in one by one across the frame as the
camera passes (0.8 s to 3 s). 3.4 s: lettered small **hee hee** from
somewhere, in violet. Shake: none. Sound: oars; a far giggle.
EN: _Caption:_ Inkwell Gardens. Every lantern out. Not one copy of
Inkpurr asleep.
VI: _Chú thích:_ Vườn Nghiên Mực. Đèn tắt hết. Không một bản sao Inkpurr
nào ngủ.

#### Panel 2 · medium · eye level · 3.5 s

Draw: the jetty. Tidefin in the boat, holding it to the post with one
hand, idle; you stepping onto the planks. Tidefin isn't getting out.
Far: the dark garden; middle: the jetty's stone lantern, dark; near: the
boat's rope.
Motion: camera holds. 0.3 s: you walk onto the jetty. Bubbles at 0.8 s
and 2.2 s. 2.0 s: Tidefin folds its arms (idle, focus mood). Sound: a
boat knocking a post.
EN: **Tidefin:** I'll wait with the boat. <br> **Tidefin:** …Waiting.
Look at me. Waiting.
VI: **Tidefin:** Mình ở lại giữ thuyền. <br> **Tidefin:** …Đang đợi nè.
Nhìn coi. Đợi.

#### Panel 3 · close · eye level · 4 s

Draw: the jetty's stone lantern, its little flame the last one in sight.
On top of it a copy of Inkpurr, round, cat-eared, grinning, cheeks puffed.
Two more copies peek in from the right edge. Far: black; middle: the
lantern; near: your ear's tip, bottom left.
Motion: camera pushes in on the flame (2 s). 1.0 s: the copy blows; the
flame bends and fades out (0.6 s), lettered **phff** in violet. Bubbles,
one copy each, at 1.8 s, 2.5 s and 3.2 s. Sound: a puff; a giggle in
three voices.
EN: **Copy:** Lights out— <br> **Copy:** —so nobody— <br> **Copy:**
—sees.
VI: **Bản sao:** Tắt đèn— <br> **Bản sao:** —để không ai— <br> **Bản
sao:** —thấy.

#### Panel 4 · wide · low angle · 4 s

Draw: dark. Then a lantern rises from behind a hedge, lighting a hooded
face from below: Duskveil, its Haunted Lantern under its chin, arms up,
basic pose, doing its scariest. You on the right, blink. The copies on
the hedge behind it, delighted. Far: the moon; middle: the hedge;
near: the lantern's glow, warm, the only warm colour.
Motion: 0 s: black; 0.5 s: the lantern glow fades up from below (1 s);
1.4 s: Duskveil plays skill0, lettered **BOO!** lands with its ramp, light
shake. 2.0 s: you blink. Bubbles at 2.4 s and 3.2 s. Sound: a whoosh, then
a small, hopeful "boo".
EN: **Duskveil:** Boo! …Did that work? Be honest. †
(`quips.duskveil.boo`)
VI: **Duskveil:** Hù! …Có sợ hông? Nói thiệt đi. †

#### Panel 4a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, Duskveil waiting, the lantern held up,
hopeful.
Motion: camera holds; the choices fade in as ink blocks; the chosen one
turns cream.
EN: ▸ Terrifying. <br> ▸ Aww.
VI: ▸ Sợ xỉu. <br> ▸ Dễ thương ghê.

#### Panel 4b · close · eye level · 3 s

Draw: Duskveil's face, hood back a little, the lantern swinging. If you
said "Aww": hurt mood, a pout. If "Terrifying": happy mood, then
suspicious (focus).
Motion: camera holds. Bubble at 0.4 s, then at 1.8 s. Sound: the lantern
creaks.
EN (after "Aww"): **Duskveil:** Not "aww"! I'm the thing in the dark!
<br> **Duskveil:** Tussle me. I'll show you scary.
EN (after "Terrifying"): **Duskveil:** Really? …You're being nice. <br>
**Duskveil:** Tussle me. I'll show you scary.
VI (sau "Dễ thương ghê"): **Duskveil:** Không phải "dễ thương"! Mình là
thứ trong bóng tối! <br> **Duskveil:** Vờn đi. Cho biết sợ là gì.
VI (sau "Sợ xỉu"): **Duskveil:** Thiệt hông? …Bạn nói cho vui thôi. <br>
**Duskveil:** Vờn đi. Cho biết sợ là gì.

### Along the way

#### Panel 5 · medium · eye level · 4 s (after T1)

Draw: Teahouse Row in the dark. Duskveil sitting on the cobbles, dizzy,
its lantern still lit beside it, making the only warm circle. In the
background Ash (Quillpup, Ash look) knocks politely on a hedge. You
standing.
Far: the row's dark houses; middle: Ash and the hedge; near: the lantern.
Motion: camera holds, then drifts right to Ash (2 s from 1.5 s). 0.3 s:
Duskveil dizzy → happy. Bubbles at 0.6 s, 1.8 s and 3.0 s. 2.4 s: Ash
knocks, lettered small **tok tok**. Sound: knocking on leaves.
EN: **Duskveil:** The copies moved everything. Doors, hedges, the maze.
<br> **Duskveil:** Nobody can find their own front door. <br> **Ash:**
It's this one. I'm almost sure.
VI: **Duskveil:** Bọn bản sao dời hết rồi. Cửa, hàng rào, cả mê cung. <br>
**Duskveil:** Không ai tìm được cửa nhà mình. <br> **Ash:** Cái này nè.
Chắc gần chắc luôn.

#### Panel 6 · medium · low angle · 3.5 s

Draw: a rock beside the path. Its outline wobbles; it is Shadopus, who
unfolds into its octopus shape (land, then wave with every arm). You on
the left, hurt pose for surprise.
Far: the moon; middle: Shadopus; near: the path's edge.
Motion: 0.2 s: the rock's colour fades to Shadopus's (0.8 s); 1.0 s:
lettered **sproing**; 1.2 s: Shadopus waves (wave). Bubbles at 1.4 s and
2.4 s. Sound: a wet pop.
EN: **Shadopus:** Was I that rock? Maybe. Maybe not. †
(`quips.shadopus.rock`) <br> **Shadopus:** The copies want a game. Guess
which one you are.
VI: **Shadopus:** Cục đá nãy giờ là mình đó? Có thể lắm. † <br>
**Shadopus:** Bọn bản sao muốn chơi. Đoán coi bạn là đứa nào.

#### Panel 7 · close · eye level · 4 s (after T2)

Draw: the maze's clearing after the roulette. A copy close to the camera,
grinning, but the edge of it is blurred, running like wet ink. Shadopus
beside it, looking, not grinning now (focus mood). Far: hedges; middle:
the copy; near: Shadopus's arm.
Motion: camera pushes in on the blurred edge (3 s). Bubbles at 1.0 s and
2.4 s. 2.0 s: the copy notices, its grin wobbles, and it slips away
(fades out). Sound: a drip.
EN: **Shadopus:** Look. That one's smudging. <br> **Shadopus:** I hide for
fun. It isn't having fun.
VI: **Shadopus:** Nhìn kìa. Đứa đó đang nhòe. <br> **Shadopus:** Mình
trốn cho vui. Nó thì hổng vui chút nào.

#### Panel 8 · wide · high angle · 3.5 s (after T3)

Draw: the Lily Bridge from above, the pond black and still, lilies like
coins. One plank in the bridge is missing; in its place, a copy lying
flat, pretending to be a plank, eyes open. Shadopus at the near end,
delighted. You and Duskveil behind.
Motion: camera holds, then pushes down a little. 1.4 s: the "plank"
blinks. Bubbles at 0.6 s and 2.0 s. Sound: frogs, once.
EN: **Shadopus:** Want to find copies? Stop looking. <br> **Shadopus:**
Hide. They come to you. Up on the roofs.
VI: **Shadopus:** Muốn tìm bản sao hả? Đừng tìm nữa. <br> **Shadopus:**
Trốn đi. Tụi nó tự tới. Lên mái nhà.

#### Panel 9 · medium · eye level · 4 s (after T4)

Draw: inside the teahouse: low tables, paper screens, one warm lamp. At
the best table, Mystowl, floating a little above its cushion, a cup in
its wing, all three eyes half shut. Old Plum (Shellkin, Plum look) at the
next table with an empty cup, content. Matcha (Sproutling, Tea Garden) at
the kettle. Two Echoes in the doorway, loud.
Far: the screens; middle: Mystowl; near: a teapot's spout.
Motion: camera pushes in on Mystowl (3 s). Bubbles at 0.6 s, 1.8 s and
3.0 s. Sound: a kettle; cups.
EN: **Mystowl:** No spoilers, but this match ends well. †
(`quips.mystowl.spoilers`) <br> **Duskveil:** Which match? <br>
**Mystowl:** Yes. Also, hush. Teahouse rules.
VI: **Mystowl:** Không spoil đâu, nhưng trận này kết đẹp. † <br>
**Duskveil:** Trận nào? <br> **Mystowl:** Đúng rồi. Với lại, suỵt. Luật
quán trà.

#### Panel 10 · close · eye level · 3.5 s (after T5)

Draw: Mystowl pouring tea for you, its third eye open now, looking at you
over the cup; Duskveil leaning in from the left, impatient.
Motion: camera holds. Bubbles at 0.4 s, 1.4 s and 2.6 s. 2.0 s: Mystowl
blinks, all three eyes, one after another (blink). Sound: tea pouring.
EN: **Mystowl:** I know how this ends, you know. <br> **Duskveil:** Then
tell us! <br> **Mystowl:** And spoil it? Drink your tea.
VI: **Mystowl:** Mình biết hết chuyện này kết ra sao đó. <br> **Duskveil:**
Vậy nói đi! <br> **Mystowl:** Rồi spoil hả? Uống trà đi.

#### Panel 11 · medium · eye level · 5 s (after T6)

Draw: the Lantern Workshop's roof, late. Duskveil sits (sit) with its
lantern in its lap, hood down; you sit beside it. Below, the garden, a
few lanterns relit now, warm dots in the violet. Calm, no gag.
Far: the moon; middle: the garden's few lights; near: a roof tile.
Motion: camera pushes in very slowly (5 s). Bubbles at 0.6 s and 2.0 s;
the reply at 3.2 s. Sound: a breeze; a lantern creaking.
EN: **Duskveil:** Nobody's ever been scared of me. Not once. <br>
**Duskveil:** I wanted to be the thing in the dark. Not the lost one. <br>
▸ Your lantern found me first. <br> ▸ You were a bit scary.
VI: **Duskveil:** Chưa ai sợ mình hết. Chưa lần nào. <br> **Duskveil:**
Mình muốn làm thứ trong bóng tối. Chứ hổng phải đứa bị lạc. <br> ▸ Đèn
của bạn tìm thấy tui trước mà. <br> ▸ Bạn cũng hơi đáng sợ.

(After "Your lantern found me first.": **Duskveil:** …Oh. · vi
**Duskveil:** …Ờ ha. After "You were a bit scary.": **Duskveil:** A
bit?! · vi **Duskveil:** Hơi thôi hả?!)

### The Keeper

#### Panel 12 · full width · low angle · 5 s

Draw: the Lantern Yard from inside its gate: moonlit violet flagstones in
their grid, the four lanterns on their posts, lit; and on the low wall all
round, dozens of Inkpurrs, round, cat-eared, crescent tails, in its roster
violet, all grinning the same grin. In the middle of the yard, one more,
bigger, on the flagstones. You, Duskveil and Shadopus small at the
bottom, backs to us. Far: the wall of grins and the moon; middle: the
yard; near: the gate's post.
Motion: camera pulls back from the grins to the whole yard (2.5 s). 1.0 s:
lettered **purrr** in violet, low, wide. Bubbles, each from a different
copy, at 2.6 s, 3.2 s, 3.8 s and 4.4 s. Sound: purring, in many voices.
EN: **Inkpurr:** Welcome— <br> **Inkpurr:** —to the— <br> **Inkpurr:**
—Lantern Yard. <br> **Inkpurr:** Which one of us did you want?
VI: **Inkpurr:** Chào mừng— <br> **Inkpurr:** —tới— <br> **Inkpurr:**
—Sân Lồng Đèn. <br> **Inkpurr:** Muốn gặp đứa nào trong bọn ta?

#### Panel 13 · medium · eye level · 3.5 s

Draw: Duskveil steps forward and lifts its lantern high, basic pose,
doing its scariest face again. The nearest copies look at it.
Motion: camera holds. 0.4 s: Duskveil lifts the lantern; lettered **BOO.**
lands, smaller than in panel 4. Bubbles at 1.0 s and 2.0 s. 2.6 s:
Shadopus, at the edge, starts to fade (Ink Cloud) and is gone. Sound:
the lantern creaks; a chorus of "aww".
EN: **Duskveil:** Boo. <br> **Inkpurr:** …Aww.
VI: **Duskveil:** Hù. <br> **Inkpurr:** …Dễ thương ghê.

### After T8

#### Panel 14 · wide · high angle · 4.5 s

Draw: the yard after the phase. Duskveil's lantern hangs on the post by
the north wall; its circle of light is the only light. In it, one Inkpurr,
small, round, curled on the flagstones, and under it, for the first time,
its shadow. No copies anywhere. You, Duskveil and Shadopus at the light's
edge. Far: the dark wall; middle: the lit circle; near: the dark yard.
Motion: camera pushes down slowly (4 s). Bubble at 1.6 s, small, its words
in lower case. Sound: nothing, then a small breath.
EN: **Inkpurr:** …which one was i?
VI: **Inkpurr:** …ta là đứa nào vậy?

#### Panel 15 · close · eye level · 6 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: Duskveil kneels (sit, leaning forward) beside Inkpurr at the
lantern's foot and points, gently, not at Inkpurr but at the shadow on
the stones. Inkpurr looks down at it. Warm light from the lantern, above
left; everything else violet and still.
Motion: camera holds, then pushes in slowly from Duskveil to the shadow
(3 s from 2.0 s). Bubbles at 0.8 s and 2.2 s; the caption at 4.4 s. No
shake. Sound: the lantern's flame, very faint.
EN: **Duskveil:** Copies don't have one of these. <br> **Duskveil:** You
do. That's you. <br> _Caption:_ It had a shadow all along. It needed
someone to bring a light.
VI: **Duskveil:** Bản sao hổng có cái này đâu. <br> **Duskveil:** Bạn
có. Đó là bạn. <br> _Chú thích:_ Nó có cái bóng từ đầu. Chỉ cần ai đó
mang đèn tới.

#### Panel 16 · medium · eye level · 4 s

Draw: three small copies pop back up behind Inkpurr, out of its shadow,
smug again, grins back on, sitting in a row. The real one in front,
quiet, looks down at the flagstones. Duskveil and Shadopus listening.
Motion: 0.2 s: the three copies fade up out of the shadow, one after
another. Bubbles, one copy each, at 0.8 s, 1.6 s and 2.4 s. 3.0 s: the
real one's eyes go down to the stones (blink, slow). Sound: three small
pops; a low hum from under the yard, once, flat.
EN: **Copy:** Whatever it is— <br> **Copy:** —it hides better than us.
<br> **Copy:** And we're very good.
VI: **Bản sao:** Dù nó là gì— <br> **Bản sao:** —nó trốn giỏi hơn bọn
ta. <br> **Bản sao:** Mà bọn ta giỏi lắm đó.

#### Panel 17 · wide · low angle · 4 s

Draw: Shadopus on the yard's wall with a lantern in each of its eight
arms, relighting the four posts and the wall's niches all at once; the
yard going warm. Inkpurr's three copies chasing each other round the
light. Glim and Pip peeking in at the gate.
Motion: camera tilts up to Shadopus (1.5 s). 0.8 s to 2.8 s: lanterns
fade on one by one. Bubbles at 2.0 s and 3.0 s. Sound: little whumps of
lanterns catching.
EN: **Shadopus:** Eight arms. Eight lanterns. <br> **Shadopus:** Lots of
witnesses now. Hi, witnesses.
VI: **Shadopus:** Tám tay. Tám cái đèn. <br> **Shadopus:** Giờ đầy nhân
chứng luôn. Chào các nhân chứng.

#### Panel 18 · establishing · eye level · 5 s · the note

Draw: Inkwell Gardens from the Lily Bridge, every lantern lit: the paper
strings, the stone lanterns, the teahouse's windows, warm amber pools all
the way to the jetty. On the Yard's wall, Inkpurr sits with its crescent
tail curled round the moon, its shadow long on the wall below it. Far:
the moon and Inkpurr; middle: the lit garden; near: the bridge's rail.
Motion: 0.6 s: Inkpurr's tail curls (idle); 1.0 s: out of the yard rings,
clean and big, **MI~** (vi **MI~**), which holds; camera pulls out over
the gardens (3 s). 3.4 s: the caption. 4.2 s: in the corner, small and
cream, **mm~**. Sound: one clean, bell-like note, a step above chapter
2's.
EN: _Caption:_ Three notes back in tune. Four to go.
VI: _Chú thích:_ Ba nốt đã chuẩn tông. Còn bốn nốt nữa.

### The cliffhanger

#### Panel 19 · close, then extreme close · eye level · 5 s

Draw: the teahouse, late, empty but for Mystowl at its table. Close on
Mystowl; then, in the same panel, its cup from above: a ring of tea with
the lamp's light on it, and in the tea something we never see, only its
glow on Mystowl's three eyes as they open wide. (Nothing is drawn in the
tea: its light is amber, the lamp's, never green.) Then the cup tips and
spills.
Motion: camera holds on Mystowl (1.5 s), then pushes into the cup from
above (1.5 s). 2.8 s: Mystowl's eyes open, all three (focus). 3.4 s: the
cup tips (the rig's hurt, small), the tea spreads across the table, a
fade. Bubble at 4.0 s. No lettered sound. Sound: a cup on wood; tea
dripping.
EN: **Mystowl:** …Not yet.
VI: **Mystowl:** …Chưa phải lúc.

#### Panel 20 · wide · eye level · 5.5 s

Draw: Teahouse Row from the street, lit and warm now, everyone out: Matcha
pouring, Ash knocking (on its actual door), Old Plum with a full cup at
last, Wick lighting a lamp, Duskveil mid-"Bo—" at Glim, you in the
middle. To the north, over the roofs, a bank of dusk clouds. From it, a
yawn rolls over the sky: a soft wave of lilac air, bending the lantern
flames. One by one, mid-word, everyone nods off where they stand; Ash's
paw stops mid-knock. You are last; your eyes droop.
Motion: 0.6 s: lettered **HWAAAAAHM** rolls in across the sky from the
north, soft, wide, in Snoozaku's lilac, and fades slowly; the lantern
flames lean (a slow drift). 1.4 s to 3.6 s: the residents nod off one
after another (each rig to idle, eyes shut, a slow fade of their bubbles
mid-word). 4.0 s: the caption. 4.8 s: your eyes close (blink, held).
Shake: none. Sound: a long, enormous, contented yawn; then snores.
EN: **Duskveil:** Bo— <br> **Matcha:** Your tea's ready, de— <br>
_Caption:_ A yawn rolled in from the clouds to the north. Nobody
finished a sentence.
VI: **Duskveil:** Hù— <br> **Matcha:** Trà xong rồi n— <br> _Chú thích:_
Từ đám mây phía bắc, một cái ngáp tràn xuống. Không ai nói hết câu.

**The next-chapter card:** "Chapter 4 · What the Dream-Eater Dreams · out
<day>" (vi: "Chương 4 · Thú Ăn Mơ Mơ Thấy Gì · ra <ngày>"), or "Coming
soon" (vi: "Sắp ra mắt"), with Snoozaku's silhouette in its lilac.

**New for the rigs:** the `sit` pose (panels 11, 15), as chapter 1 asks.
Panel 15's kneel is `sit` leaning forward; if the rig can't lean, it is
plain `sit` and the camera does the leaning. Under Reduce motion panel
20's yawn is a still lettering that fades, and the nods are cross-fades.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                                                         | Tiếng Việt                                                                                                                                                             | Kind              | Note for translators                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| Inkwell Gardens                                                                                                                                                                 | Vườn Nghiên Mực                                                                                                                                                        | place             | settled                                                                                |
| Teahouse Row                                                                                                                                                                    | (working) Phố Quán Trà                                                                                                                                                 | place             |                                                                                        |
| the jetty, the Hedge Maze, the Lily Bridge, the Lantern Workshop, the Yard's gate, the roof walk, the moon pool, the Lantern Yard                                               | (working) Bến Nhỏ, Mê Cung Rào, Cầu Hoa Súng, Xưởng Lồng Đèn, Cổng Sân, Lối Mái, Hồ Trăng, Sân Lồng Đèn                                                                | places            | the Lantern Yard is a court's name: use the game's own translation where it has one    |
| Boo! · Which One Am I? · In the Dark · Hide and Seek · Hush. Teahouse Rules. · Duskveil, Properly · Hands at the Gate · The One With the Shadow · The Lamplighter · Left Behind | (working) Hù! · Mình Là Đứa Nào? · Trong Bóng Tối · Trốn Tìm · Suỵt. Luật Quán Trà. · Duskveil, Nghiêm Túc · Bàn Tay Ở Cổng · Đứa Có Bóng · Người Thắp Đèn · Bị Bỏ Lại | stage names       | "The One With the Shadow" is the chapter's title; keep "the one" a person              |
| Matcha, Wick, Ash, Old Plum, Bramble, Glim, Pip, Twirl                                                                                                                          | Matcha, Wick, Ash, Ông Plum, Bramble, Glim, Pip, Twirl                                                                                                                 | residents         | each a Shop look or a pun on it (`pets.ts`)                                            |
| folded lantern                                                                                                                                                                  | lồng đèn gấp                                                                                                                                                           | item              |                                                                                        |
| Notebook pages: Forty Signatures, For the Lost Ones, Topiary, Your Shadow, Lanterns                                                                                             | (working) Bốn Mươi Chữ Ký, Cho Người Lạc, Cây Tạo Hình, Cái Bóng Của Bạn, Lồng Đèn                                                                                     | Notebook pages    |                                                                                        |
| Inkpurr's Bestie                                                                                                                                                                | Bestie của Inkpurr                                                                                                                                                     | title             | settled pattern                                                                        |
| Inkwell (frame)                                                                                                                                                                 | (working) Nghiên Mực                                                                                                                                                   | frame             |                                                                                        |
| "Lights On" (the phase)                                                                                                                                                         | (working) Bật Đèn                                                                                                                                                      | phase name        |                                                                                        |
| Hiding (Inkpurr's bar)                                                                                                                                                          | Đang Trốn                                                                                                                                                              | status            | one word on the boss bar                                                               |
| "Inkpurr steps into the light."                                                                                                                                                 | "Inkpurr bước vào vùng sáng."                                                                                                                                          | stage end         | replaces "defeated!"                                                                   |
| copy (of Inkpurr) · the real one                                                                                                                                                | bản sao · đứa thật                                                                                                                                                     | terms             | the raid's own words: use its translation (`raid` area) where it has one (not checked) |
| Teahouse rules (T5's card)                                                                                                                                                      | Luật quán trà                                                                                                                                                          | stage card        | with "Không tuyệt chiêu" under it                                                      |
| bọn ta / ta (Inkpurr)                                                                                                                                                           | bọn ta / ta                                                                                                                                                            | register          | the copies a smug "we", the real one a small "I"                                       |
| the Hum · off-key · tussle · Keeper · off-key Echo · ultimate                                                                                                                   | Tiếng Ngân · lệch tông · vờn · Thú Giữ Nốt · Echo lệch tông · Tuyệt chiêu                                                                                              | terms             | settled                                                                                |
| MI                                                                                                                                                                              | MI                                                                                                                                                                     | lettered note     | es MI; zh-Hans, ja, ko not checked                                                     |
| Chapter 4 · out <day> · Coming soon                                                                                                                                             | Chương 4 · ra <ngày> · Sắp ra mắt                                                                                                                                      | next-chapter card |                                                                                        |
| hee hee, phff, BOO!, tok tok, sproing, purrr, BOO., HWAAAAAHM, mm~                                                                                                              | the same (BOO! may follow the language's own "boo", as Duskveil's Lobby line does: vi Hù)                                                                              | lettered sound    | sound is not translated, except a word a character says                                |

Lines to carry by meaning: the copies' sentence split three ways (keep it
split, in each language's word order), "Which match?" "Yes." (an answer
that dodges), "Lots of witnesses now" (Shadopus's "zero witnesses",
turned), "Aww" (the copies are charmed, not scared).

## 12. Six languages: the check

- English and Vietnamese are written here; Spanish, Simplified Chinese,
  Japanese and Korean at build time from section 11.
- **Voice** (docs/localization.md): US English, "you", contractions; no
  chat abbreviations, no memes, nothing rude; slang at most once a line
  ("spoil", "spoilers" are Mystowl's own Lobby words). Buttons stay plain
  ("Skip", "Next": vi "Bỏ qua", "Tiếp"). Vietnamese: "bạn" to the player;
  "mình" for the champions; "bọn ta"/"ta" for Inkpurr; Old Plum's "nhóc";
  the player's own replies say "tui" (panel 11's "tìm thấy tui"), as a
  friend talking; particles _nè, nha, hông, hổng, luôn, xỉu, ghê_; no chat
  abbreviations. "Sợ xỉu" is playful, not literal.
- **Lengths** (characters, counted by script over the 48 bubbles and
  captions in each language, plus panel 4b's two branches by hand): the
  longest in Vietnamese are panel 20's caption (67), panel 1's caption
  (64) and panel 11's second bubble (59); in English, panel 20's caption
  (74), panel 1's caption (67) and panel 15's caption (62). All under 80;
  captions take the wide panel.
- **For the build:** every line through `t()` in the `story` area, six
  languages in one change; the language specs at 667 × 375 in Spanish and
  Vietnamese, with the clearance and font-fallback checks (CLAUDE.md,
  rules 6, 8, 9). No legal wording.

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md), unchanged:

| For                                      | Coins     | Also                                                                                           |
| ---------------------------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                       |
| First clear of T6                        | 70        | 100 XP; 2 shards                                                                               |
| First clear of T8                        | 150       | 200 XP; 8 shards; the title **Inkpurr's Bestie** (vi: Bestie của Inkpurr); the chapter's stamp |
| First clear of S1 and S2                 | 50 each   | 100 XP each; 2 shards                                                                          |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                               |
| All eight folded lanterns                | 60        | the page "Lanterns"                                                                            |
| Star chest, 10 stars                     | 80        |                                                                                                |
| Star chest, 20 stars                     | 120       | the portrait frame **Inkwell** (Epic)                                                          |
| Star chest, 30 stars                     | 200       | the chapter's stamp turns gold                                                                 |
| **The chapter, everything done**         | **1,200** | 1,180 XP, 26 shards, a title, a frame, five Notebook pages                                     |
| Friendship: Duskveil and Shadopus        |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                  |

Each is paid once per account, ever. A replay pays 25 XP and can add
stars; the Encores pay no coins and ring the stamp. In the stage-list
form the side quests' 120 coins and the lanterns' 60 wait for the region.

## 14. What was checked, and what was not

**Checked** on origin/main `758ede8` (read at `29cdd54`; none of these
files changed between them):

- Inkpurr's roster entry, signature, blurb and colour (`raid-roster.ts`);
  its raid chapters (`RAID_BOSS_CHAPTERS.gloomshade`), numbers
  (`GLOOMSHADE`: four lanterns, light 150 px, relight in two hits, the
  hands' 8 × 5 board, the curse's spread and cleanse) and its allies'
  tricks (`RAID_BOSS_PERKS.gloomshade`) in `packages/shared/src/raid.ts`;
  the stand-ins' `botHint` in `apps/server/src/raid-gloomshade.ts`; the
  raid guide's lines (`i18n/areas/raid/ui-en.ts`).
- The Spire: zone 3's court and kin, floor 25 "The Lightless Ring" (Echo
  Captain Duskveil, an Echo of Shadopus, grasping hands),
  `SPIRE_ELITE_MECHANICS.hands`, the roles (`spire.ts`).
- The courts and tips (`ARENAS`), the rules (`MUTATORS`), the status
  names Lit and Inked (`packages/shared/src/index.ts`); Duskveil's Wraith
  Hunt and Shadopus's Ink Cloud (`characters.ts`).
- The Lantern Yard's art description (`world-art/lantern-yard.ts`); the
  pet looks and lines (`pets.ts`); the boba's numbers (`plaza.ts`); the
  Lobby lines marked † (`i18n/areas/quips/en.ts`, `vi.ts`).
- Bubble and caption lengths, by script over the comic: all under 80 in
  both languages (section 12).

**Not checked:** stage lengths (pars are starting points); whether
Duskveil's Lit is applied by a hit the server records per round (T1's
third star assumes it); the party rule's numbers for this raid (no
`raid-sim` run); the raid area's own Vietnamese words for "copy" and "the
real one"; the other four languages' MI; the panels at 667 × 375.

**For the lead:** nothing in the shared documents needs to change for
this chapter. Two small notes: S1 shares its name, "The Lamplighter",
with nothing in the game, but Inkpurr's raid has a rite called
Lamplighter ("1 with the Lamplighter rite", `GLOOMSHADE.relightHits`), a
happy echo; and T5's card quotes Mystowl's "Skills off" line, while only
ultimates are off.
