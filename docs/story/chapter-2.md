# Chapter 2 in full: "Tide's Out"

vi: "Lúc Triều Rút" · Water · Keeper: Tidelotl (id `tidewyrm`) · leads:
Tidefin and Glacelle · 40–50 minutes on a first pass.

Checked against origin/main `758ede8` (18 Dec 2026, 11:44 AM PT). The
files this chapter leans on (`packages/shared`, the raids, the Spire, the
bots, the Lobby lines) are unchanged since `29cdd54`, where they were read.

Design only, in the shape of [07-chapter-template.md](07-chapter-template.md).
Numbers for rewards are [05-rewards.md](05-rewards.md)'s; numbers for
fights (health, pars, drift speeds) are starting points, to be measured
with the balance bots and `scripts/balance/raid-sim.ts` before the chapter
ships.

## 1. The chapter as a stage list

| After    | Comic                                                                | Then | Opens     |
| -------- | -------------------------------------------------------------------- | ---- | --------- |
| the card | panels 1–4b                                                          | T1   |           |
| T1       | panels 5–6                                                           | T2   |           |
| T2       | panel 7                                                              | T3   | S2        |
| T3       | panels 8–9                                                           | T4   |           |
| T4       | panel 10                                                             | T5   | S1        |
| T5       | panel 11                                                             | T6   |           |
| T6       | panel 12                                                             | T7   |           |
| T7       | panels 13–14                                                         | T8   |           |
| T8       | panels 15–19, then the cliffhanger, 20–21, and the next-chapter card |      | chapter 3 |

S1 and S2 open on the trail as side stops, each with a one-panel set-up:
S1, Mossloth asleep in the reeds with a note pinned to its moss ("Owes
Terradon a tussle"); S2, Captain Barnacle's boat on the bakery roof. The
four side quests' errands, the collectibles and their pages wait for the
region.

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
it. Nothing waits on it: Captain Barnacle's tea bell, on the harbour
office, calls low tide at once whenever it is rung (it is how the tide
has always known when to go out, side quest 4). So the tide is scenery and
a puzzle, never a timer.

```
 0                 600                1200               1800              2500
 +------------------+------------------+------------------+-----------------+
 | ladder (in)       . . . the Flats (sand at low tide, sea at high) . . .  |
 |  |  DRIFTDOCK    (c3) tide pools        THE WRECK            reef        |
 |  +==boardwalk==+   ~ ~ current ~ ~ [T3]  hull, anchor  (c4)    ~ ~       |
 |  | harbour     |                        the slide [T4] (c5)              |
 |  | office (c2) |==causeway==X1=================+                       |
 |  | bakery [S2] |                                |        LAGOON'S RIM   |
 |  | well-mouth  |  [T1] [T2] the lily pans       |        +-----------+  |
 |  +-----+-------+                                X2       |  IDOL     |  |
 |  (c1)  |                                        |  (c7)  |  STEPS    |  |
 |  THE REED MARSH  Mossloth asleep [S1] (c6)      +==X3====+ [T7] [T8] |  |
 |  seedling pots, a snail          [T5] [T6] Frostbite pool+-----------+  |
 |                                                                 (c8)   |
 +------------------+------------------+------------------+-----------------+
   ==  boardwalks and the causeway   X1 X2 X3  gaps the tide washed out
   [T1]–[T8], [S1], [S2]  stage doors   (c1)–(c8)  tide pearls
```

| Area                      | What is there                                                                                                                                                   | Opens                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| **Driftdock**             | The village on stilts: a boardwalk ring, rowboats parked on the roofs, Coral's Pearl Bakery, the harbour office and its tea bell, the old well-mouth, the board | at once                               |
| **The lily pans**         | Shallow pans of lilies under the boardwalk, where Tidefin waits. The doors to the Lily Marsh stages                                                             | at once                               |
| **The Flats**             | Wet sand with ripple marks, tide pools, a fast current at the turn of the tide                                                                                  | main quest 1                          |
| **The Wreck**             | A ship half buried in sand, its anchor, its hull (walkable at low tide). Glacelle's slide is frozen here after main quest 4                                     | main quest 3                          |
| **The Reed Marsh**        | Reeds, seedling pots, a snail, and Mossloth asleep on its back. The frozen pool beside it is the Frostbite Lake door                                            | main quest 4                          |
| **The Idol Causeway**     | Stone posts across the shallows to the Lagoon. Washed out in three places                                                                                       | main quest 6 (gaps X1–X3)             |
| **The Idol Steps**        | Tidelotl's stone idol and its steps, at the Lagoon's rim. The Lagoon Court lies below them                                                                      | main quest 7                          |
| Hidden: the crow's nest   | The top of Captain Barnacle's mast, on the harbour office roof. A bounce pad by the bakery reaches it                                                           | always (off the path)                 |
| Hidden: the hull's cellar | Under the Wreck, walkable only at the lowest tide. Bottles roll in here from somewhere far inland                                                               | after side quest 1 (Dot shows you it) |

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

| Who                  | Drawn as                     | Where                  | Personality (the Shop's line for that look, where there is one)                                                                                                   |
| -------------------- | ---------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tidefin**          | the champion                 | everywhere, first      | "Duel me. Fair and square. And fast." Does everything alone and first, and has to swim back for the party. Would rather nobody mentioned the family resemblance   |
| **Glacelle**         | the champion                 | everywhere, floating   | "Summer is just a rumor. Stay icy." Deadpan, cool about everything, until someone needs warming up. Freezes a flood into a slide and becomes the town's favourite |
| **Mossloth**         | the champion                 | the Reed Marsh, asleep | "Time's a suggestion. I suggest slower." Says "Things grow." three times in the chapter. Nobody notices                                                           |
| **Captain Barnacle** | Shellkin, Captain look       | in a bubble, mostly    | "Commands a fleet of one." The harbourmaster. Rings the tea bell every afternoon, as it has for a hundred years. Its fleet is on the bakery roof                  |
| **Bosun**            | Shellkin, Sailor look        | the harbour office     | "Ahoy. Has never seen the sea." Barnacle's crew. Whenever it looks, the tide is out                                                                               |
| **Dot**              | Shellkin, Deep Diver look    | the boardwalk's end    | "Mask on, bubbles up." The diver. Finds everything that sinks, and most of it is bottles                                                                          |
| **Coral**            | Shellkin, Coral look         | the Pearl Bakery       | "Pink, warm and a big reef fan." Bakes pearl buns. A Tidelotl poster in the window, still, through all of it                                                      |
| **Old Bubbles**      | Shellkin, Bubble Wizard look | on a roof              | "Knows one spell. It's bubbles." Is sure every bubble in town is its fault. None is                                                                               |
| **Belle**            | Shellkin, Pearl Belle look   | the bakery's door      | "Wears the pearl it found itself." Coral's helper. Very proud, very kind                                                                                          |
| **Puddle**           | Shellkin, Reef Royal look    | a puddle               | "Rules a coral kingdom the size of a puddle." A kid. Issues decrees to its puddle in Tidelotl's voice                                                             |
| **Flurry**           | Sproutling, Frost Sprout     | the slide              | "Grew up under the snow." A kid. Glacelle's first fan. Hums while it waits its turn                                                                               |
| **Snowball**         | Quillpup, Snowball look      | wherever buns are      | "Disappears in winter. Reappears for snacks." A kid. Appears for buns                                                                                             |
| **Tidelotl**         | the raid boss                | the Lagoon             | "A mischievous axolotl with a pearl on its brow, who's decided it rules the tides" (`raid-roster.ts`). A kid who made itself king. Announces everything           |

**In Vietnamese:** "bạn" to the player; the champions say "mình" (as in
their Lobby lines); Tidelotl says **"trẫm"** for laughs and slips to
**"em"** when it is scared (panel 15; 01-world-bible.md, "Voices");
Captain Barnacle, the elder, calls the player "nhóc"; the kids say "tụi
con" to Coral and "bạn" to you.

## 4. Main quests

| #   | Quest                      | Steps                                                                                                                                                                                                                                   | Stage | Opens                                      |
| --- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------ |
| 1   | **By Royal Order**         | Climb down the ladder with the scroll from Pillarfoot's well (`reach`). Captain Barnacle drifts past (`talk`). The tide comes in with a decree. Tidefin bursts out of the lily pans and takes the scroll: same seal. Duel it, fast (T1) | T1    | the Flats                                  |
| 2   | **Pearls Before the Tide** | Coral's pearls are still out on the Flats and the tide is due back at tea time (`talk`). Glacelle comes along. Bring the pearls in before the Echoes do (T2)                                                                            | T2    | the Wreck's side of the Flats              |
| 3   | **The Current**            | Tidefin has raced ahead to the Wreck (`reach` its footprints). The turning tide runs fast across the Flats and Echoes ride it (T3)                                                                                                      | T3    | the Wreck                                  |
| 4   | **The Slide**              | The tea-time flood rolls at the kids by the Wreck. Glacelle freezes it into a slide (a panel). Two Echoes want the slide, and Glacelle won't give up its first go: everyone for themselves (T4)                                         | T4    | the Reed Marsh                             |
| 5   | **Pop!**                   | An Echo Captain wearing Glacelle's face holds the marsh path, and its bubble volleys pin Tidefin. Pop them off it (T5)                                                                                                                  | T5    | the causeway's head                        |
| 6   | **Cold and Serious**       | Glacelle stops you at the causeway: Tidelotl is in a mood, and Glacelle wants to know you're serious first. Duel it (T6). Afterwards, on the ice, the one quiet thing it says                                                           | T6    | the causeway (Glacelle freezes X1–X3 over) |
| 7   | **The Idol Steps**         | Climb the steps to the Lagoon through the Echoes on them (T7)                                                                                                                                                                           | T7    | the Lagoon's rim                           |
| 8   | **Tide's Out**             | Go down into the Lagoon. Tidelotl (T8), then the closing comic                                                                                                                                                                          | T8    | chapter 3 on the world map                 |

## 5. Side quests

Four, each 30 coins, 20 XP and a Notebook page once; two end in a side
stage. Each uses one Plaza toy (`packages/shared/src/plaza.ts`: fishing,
the bounce pads, the dash track's jump).

### 1. Notes to Self (errand, fishing) · from Dot

- **Starts:** after main quest 2. Dot keeps seeing bottles on the bottom
  by the boardwalk's end and can't reach them with its flippers full.
- **Steps:** (1) Borrow the rod from the harbour office's rack. (2) Fish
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
  ringing in the Spire all this time, and its Echoes have turned up for
  it. (3) Stand in for Terradon, beside Mossloth (S1).
- **Tells:** Mossloth and Terradon are the two oldest friends in the game
  and the two slowest; they have been "about to" have this tussle for
  longer than anyone remembers. After S1, Mossloth, already lying down
  again: "Tell Terradon I came. Eventually. Things grow." (The third
  "Things grow.")
- **Pays:** 30 coins, 20 XP, the page **"Overdue"**, and S1's first
  clear.

### 3. Seedlings on the Roofs (errand, bounce pads) · from Coral

- **Starts:** after main quest 3. The marsh is lined with Mossloth's
  seedling pots, and every flood drowns them. Coral wants them up high.
- **Steps:** (1) Carry five pots up onto Driftdock's roofs: two by the
  bounce pad beside the bakery, two by the pad on the harbour office, and
  one onto the Wreck's deck with a dash-jump. (2) Tell Mossloth. Without
  opening its eyes: "They'd have been fine. Things grow." (The second
  "Things grow.")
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
| c2  | In the crow's nest on the harbour office roof (the bounce pad by the bakery)                           |
| c3  | In the biggest tide pool on the Flats, under a starfish that moves off when you come near              |
| c4  | In the Wreck's hull, walkable only at low tide                                                         |
| c5  | At the top of Glacelle's slide (a dash-jump from the Wreck's deck)                                     |
| c6  | Under Mossloth's snail, in the Reed Marsh. The snail moves off when you wake Mossloth                  |
| c7  | On the third post of the Idol Causeway (reached once Glacelle has frozen the gaps over)                |
| c8  | At the Lagoon's rim, behind the idol, where Tidelotl keeps its own: it gives you one after the chapter |

## 7. The stages

Ten, thirty stars. Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`): Lily Marsh (two lily ponds that "surge
every 7 seconds (they take turns) and splash everyone out"), Frostbite
Lake ("The frozen lake in the middle is slippery: you slide on it"), the
Lagoon Court, and the Spire's zone 2 court (the Spire's own court in
zone 2's colours: `SpireRules.clearBossCourt`, `apps/server/src/spire.ts`).
The rules are this chapter's share of the budget in
[02-chapters.md](02-chapters.md): Quick match, Orb Rush, Double time, Orb
rain. Two stages are one on one (T1 and T6).

| Stage | Name                        | Kind   | Court                    | The fight                                                                                                                                             | Rule                                                                                                                | ★ 2 (skill)              | ★ 3 (story)                                  |
| ----- | --------------------------- | ------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------- |
| T1    | Hello, Fast                 | duel   | Lily Marsh               | Tidefin (Normal), first to two rounds                                                                                                                 | **Quick match** (`quick`: "First to 2 round wins instead of 3"). Tidefin insists                                    | Win in under 1:40        | Pond surges hit Tidefin twice                |
| T2    | Pearls Before the Tide      | teams  | Lily Marsh               | You and Glacelle against Echoes of Tidefin and Mossloth (Normal), first to two rounds                                                                 | **Orb Rush** (`rush`: "Grab gems and carry them to your goal; bank 5 to win the round. Big hits knock gems loose.") | Win 2–0                  | Never have a pearl knocked loose             |
| T3    | The Current                 | waves  | the Spire's zone 2 court | Three waves of Echoes (2, 3, 3) in the Spire's roles, from zone 2's kin (Tidefin, Glacelle, Mossloth): Easy, then Normal                              | **Double time** (`speed`: "Everyone runs 60% faster"): the turning tide                                             | Never go down            | Clear every wave in under 20 s               |
| T4    | The Slide                   | ffa    | Frostbite Lake           | Four-way: you, Glacelle (Normal), and Echoes of Tidefin and Mossloth (Easy), first to two rounds                                                      | none                                                                                                                | Win both rounds          | Win a round without setting foot on the ice  |
| T5    | Pop! (lesson)               | elite  | the Spire's zone 2 court | Echo Captain Glacelle with its escort, an Echo of Tidefin (Normal): the Spire's floor 15, "The Drowned Ring". The real Tidefin fights beside you      | the elite's **bubble volleys**                                                                                      | Tidefin never goes down  | Pop six bubbles that were headed for Tidefin |
| T6    | Cold and Serious            | duel   | Frostbite Lake           | Glacelle (Normal), first to three rounds                                                                                                              | none                                                                                                                | Never get frozen solid   | Win as a Fire champion                       |
| T7    | The Idol Steps              | waves  | the Spire's zone 2 court | Four waves of Echoes (2, 3, 3, 4), Normal                                                                                                             | none                                                                                                                | Never go down            | Take no damage in the last wave              |
| T8    | Tide's Out                  | keeper | Lagoon Court             | Tidelotl, with Tidefin and Glacelle beside you, then "Nobody Leaves" (section 8)                                                                      | the raid, `story` variant                                                                                           | Strand it four times     | Pop the king out on the first try            |
| S1    | Running Late                | teams  | Lily Marsh               | You and Mossloth (who fights half asleep: slow, but its Sloth Time comes on cue) against Echoes of Terradon and Tidefin (Normal), first to two rounds | none                                                                                                                | Mossloth never goes down | Two knockouts inside Mossloth's Sloth Time   |
| S2    | The Boat on the Bakery Roof | waves  | the Spire's zone 2 court | Four waves of Echoes after the flotsam the flood washed up (Easy, then Normal)                                                                        | **Orb rain** (`orbs`: "Orbs appear twice as often"): the flotsam                                                    | Never go down            | Pick up ten orbs                             |

Notes:

- **Every star goal is a fact the server counts:** time; hazard hits on
  the enemy (T1's pond surges hitting Tidefin); gems knocked loose from
  you (T2); downs, allies' dizzy spells included; standing on the frozen lake
  (T4: the lake is a court hazard the simulation applies, `frozenLake` in
  `ARENAS`, so the server knows who is on it; counting it per round is
  new, not checked); bubbles popped and the
  fighter each was aimed at (T5); the Freeze status on you (T6); the
  element of your pick (T6: Cindrake or Pyranda); damage taken in a wave
  (T7); strands (T8: the raid's own feat, `feat()` in
  `apps/server/src/raid-tidewyrm.ts`, "strands ≥ 4"); the phase lost or
  not (T8); knockouts inside the Sloth Time bubble's area (S1); orbs
  picked up (S2).
- **The lesson stage is T5.** The captain's bubble volleys are slow, and
  a hit roots whoever it hits ("weave between the slow bubbles or pop
  them: a hit roots you", `SPIRE_ELITE_MECHANICS.bubbles`,
  `packages/shared/src/spire.ts`). Tidefin keeps getting rooted; pop the
  bubbles coming at it. The raid then teaches the Bubble Prison ("pop it
  with three hits", Turning Tide), and "Nobody Leaves" asks for both:
  pop your friends out, then the king.
- **T2's Orb Rush** needs its bots to play the objective: enemies and
  Glacelle take the objective hint of [04-systems.md](04-systems.md),
  section 3 (go for a loose gem, carry it home). Without it the player
  banks every pearl alone. The gems are drawn as pearls in this stage
  only (a look, not a rule).
- **T3 and S2 on the Spire's court.** 02-chapters.md put S2 on Lily
  Marsh; waves are a Spire room, so it is on the Spire's zone 2 court
  here, as the template asks. Orb rain in a Spire room: the room is an
  `Arena` and the Spire already lays orbs (`orbSpots`, `spire.ts`), so
  `rule("orbs")` should double them as on any court (not checked that
  the Spire's orb timer reads the rule).
- **T5's mirror.** The captain is an Echo of Glacelle and its escort an
  Echo of Tidefin, as on the Spire's floor 15, while the real two stand
  with you. Glacelle: "That's me. I'm prettier." Tidefin: "That's me. I'm
  faster." Neither line is a Lobby line.
- **Twin lines,** when you walk in as the champion you face: T1 as
  Tidefin, "We're definitely related." (vi "Vụ này thì chắc chắn có họ
  hàng rồi."); T6 as Glacelle, "Nice frost. Familiar." (vi "Băng đẹp đó.
  Quen quen.").
- **Encore:** every bot at Hard; Tidelotl at the party rule's Encore
  setting (a party of two people's health and rhythm, no self-revive) and
  the phase's harder setting (section 8). S1's Mossloth stays half
  asleep at Hard: its Sloth Time comes on cue as before, so the Encore is
  harder Echoes, not a lazier friend.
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
  island. New, one behaviour each:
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
- **What the fight teaches, and sets up.** Every lesson stays: lead the
  ripple onto an island, jump the waves, share an island at High Tide,
  and **pop a friend out of a Bubble Prison with three hits**. Turning
  Tide seals you at least once and your ally pops you out ("Hold
  still!"), and seals an ally at least once for you to pop. That is the
  set-up: in the phase, the one in the bubble is the king.

### The story phase: "Nobody Leaves"

(02-chapters.md calls it "Low Tide"; that is already the name of the
raid's first chapter, shown on the same screen minutes earlier. This
document calls it "Nobody Leaves"; see section 14.)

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
     Panel 3 letters the same decree style over the idol ("BY ROYAL ORDER:
     HIGH TIDE. NOW."), and panel 4 says it plainly: "Same seal.
     Tidelotl's. It posts them down every well there is." (vi: "Cùng con
     dấu. Của Tidelotl. Nó gửi xuống mọi cái giếng luôn."). Side quest 1
     adds how: Pillarfoot's wells run to the sea.
   - **Opened: M3, who is "the gardener"** (panel 20). Terradon's note to
     itself: "Last time the Hum slipped, the gardener fixed it. Ask the—"
     (vi: "Lần trước Tiếng Ngân lệch, người làm vườn đã sửa. Hỏi—").
     Nobody asks who the gardener is; the ink has run, and the panel
     moves on.
   - **Kept alive: M3,** by Mossloth's "Things grow." three times (panel
     10, side quest 3, side quest 2), never next to the word "gardener"
     and never pointed at. **M1** (the Hum) and **M2** (under the
     Coliseum) by Tidelotl's clue and the bottle's journey from the Vale.
     **M7** by Flurry humming at the slide (panel 9) and the small _mm~_
     in panel 19's corner, never remarked on.
   - **The short loop opened:** why the lanterns went out (panel 21),
     answered by chapter 3 (Inkpurr).
2. **The moment:** you pop the king out of its own bubble, the way it
   taught you to pop a friend (the phase, step 6); then Tidefin, who
   always leaves first, turns to go, stops, and sits down (panel 16).
3. **The rise.** At the start: a seal on a scroll, and a tide that won't
   keep its hours. At the end: a second Keeper's note had slipped, this
   one blamed the tusslers for it, and it wasn't them either; and across
   the water a whole garden goes dark.
4. **The cliffhanger:** panels 20 and 21. The ebb leaves a bottle on the
   Idol Steps with Terradon's note about "the gardener", cut off by the
   sea. Then, across the water to the east, the lanterns of Inkwell
   Gardens go out, one by one, and Tidefin, who always goes first, waits
   for the others. Then the next-chapter card: "Chapter 3 · The One With
   the Shadow", Inkpurr's silhouette in its roster violet (`#9c7bff`),
   and its release date when one is set ("Chapter 3 · out <day>"; vi
   "Chương 3 · ra <ngày>"), or "Coming soon" (vi "Sắp ra mắt").
5. **The clue.** **Tidelotl's fear, turned outward:** it doesn't think it
   is the wrong note; it thinks you are. "You lot and your tussling shook
   my sea" (panel 13), and every flood is a decree to keep tusslers off
   its flats. Under it, the older fear: when the tide's out, everybody
   leaves (panel 15). **The clue,** said once, by Tidelotl (panel 17): "It's
   not from the sea. The sea would've told me." (vi: "Nó không tới từ
   biển. Biển mà biết là đã mách trẫm rồi."). It says only that the
   trouble is not this Keeper's, and Tidelotl looks down through the
   water at the sand, nowhere else. The World Notebook's "Clues" page
   keeps it. Nothing in the chapter is called green, new or young, and
   the bottle is brown glass.
   **The Plaza after:** the fountain's teal jet comes back; Captain
   Barnacle takes up a bench by the pond with its teacup, and at 4 PM
   Pacific (tea time) the pond's water lifts a finger's width and settles.
   Nothing worries yet.

## 10. The comic, panel by panel

A motion comic made from the game's rigs (04-systems.md, section 4).
Poses are `AnimationState`'s (`apps/client/src/animation/controller.ts`),
moods `Mood`'s (`apps/client/src/creature-design.ts`), plus the `sit`
pose chapter 1 asks for (not in any rig yet). "You" is your champion in
your skin. Lines marked † are the champion's own Lobby line, word for word
(key given). Depth layers come from the Lagoon's art and the courts'
(`world-art/lagoon.ts`: the reef, the sunken ruins, the idol and its
steps, the wreck and the anchor). Lettered sound is cream with an ink edge
and Water's colour as its hard shadow (`--el-water`), Tidelotl's in its
roster teal (`#4fd6c8`). Under Reduce motion every camera move is a cut,
nothing slides or shakes, and lettered sound appears without its ramp;
anything more a panel needs is said in it.

### Opening (before T1)

#### Panel 1 · establishing · eye level, from the ladder's top · 4.5 s

Draw: Pearlwater Shallows at low tide, mid-afternoon. Far: the Lagoon's
reef, turquoise going to blue, and on a rock out in it Tidelotl's stone
idol and its steps, small, a glint of pearl at the idol's brow. Middle:
the Flats, wet sand with ripple marks and tide pools; the Wreck half
buried on the left with its anchor; Driftdock's stilt houses on the
right, three rowboats parked on their roofs. Near: the ladder's posts and
a coil of rope, bottom left. You, small, centre left on the boardwalk,
idle, the damp scroll from Pillarfoot's well under one arm. Warm light
from the left; every pool catches it. The eye goes to the boats on the
roofs, then to the idol.
Motion: camera pans right from the Wreck across the Flats to Driftdock
(3.5 s, easing out) and tilts up a little to the roofs; far layer barely
moves, near slides most. 1.8 s: you blink. 3.2 s: a drop falls from a
roof boat, lettered small **plip**. Shake: none. Sound: one gull, then a
drip.
EN: _Caption:_ Pearlwater Shallows. The tide keeps its own hours. Lately,
nobody else's.
VI: _Chú thích:_ Đầm Ngọc Trai. Thủy triều có giờ của nó. Dạo này, chẳng
theo giờ ai.

#### Panel 2 · medium · eye level · 3.5 s

Draw: Captain Barnacle (Shellkin, Captain look, its red scarf) floats
past at head height inside a clear bubble, sitting, a teacup in one
flipper, perfectly calm, happy mood. You on the left, turned to watch it
go, the scroll held out so we see its seal: a crown over a pearl. Far:
the Flats; middle: the boardwalk rail; near: a hanging net framing the
right edge.
Motion: camera tracks the bubble left to right (3 s); the bubble bobs.
0.4 s: you play idle → blink. Bubbles at 0.8 s and 2.0 s. Sound: a soft
bubble wobble; a sip.
EN: **Captain Barnacle:** Afternoon. You'll want to hold on to something.
<br> **Captain Barnacle:** It's nearly tea time. The tide loves tea time.
VI: **Thuyền trưởng Barnacle:** Chào buổi chiều. Nhóc nên bám vào gì đi.
<br> **Thuyền trưởng Barnacle:** Sắp tới giờ trà rồi. Thủy triều mê giờ
trà lắm.

#### Panel 3 · wide · low angle · 4 s

Draw: from the boardwalk's edge, looking up and out. Far: the idol; over
it a column of water rises and swells into a great bubble; at the idol's
top, Tidelotl only as a silhouette with the pearl glinting (its full look
waits for panel 13). Middle: a long wave rolling across the Flats towards
the camera, foam on its lip. Near: the boardwalk's planks and your paws
braced, hurt pose for surprise (big eyes, not hurt).
Motion: 0.3 s: the wave layer surges towards the camera, light shake;
0.5 s: lettered **FWOOOSH** lands with its ramp; camera tilts up from the
wave to the idol (2 s). 2.4 s: the big bubble pops (lettered **POP**,
small, in Tidelotl's teal) and its words fade in over the idol, lettered
(they are words, so they are translated). Sound: a rushing wave; a far,
grand pop like a cork.
EN: _Lettered over the idol:_ **BY ROYAL ORDER: HIGH TIDE. NOW.**
VI: _Chữ trên tượng:_ **THEO LỆNH HOÀNG GIA: NƯỚC LÊN. NGAY.**

#### Panel 4 · medium close · eye level · 4 s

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

#### Panel 4a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, Tidefin waiting, idle, bouncing on its
toes.
Motion: camera holds. The two choices fade in, one after the other, as
ink blocks; the chosen one turns cream. Sound: none.
EN: ▸ Are you two related? <br> ▸ Fast is my favorite speed.
VI: ▸ Hai bên có họ hàng hông? <br> ▸ Nhanh là tốc độ ruột luôn.

#### Panel 4b · close · eye level · 3 s (only after "Are you two related?")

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

#### Panel 5 · wide · high angle · 4.5 s (after T1)

Draw: from above the boardwalk, the tide sliding back out. Tidefin sits
on the wet planks, dizzy (stars, and a grin it is trying to hide). You
beside it, wave pose, a paw out. A decree bubble drifts in from the right.
Far: the idol; middle: the Flats reappearing, pools shining; near: the
boardwalk's edge.
Motion: camera pushes down slowly (4 s). 0.3 s: you wave. 1.2 s: Tidefin
dizzy → happy. 1.0 s: first bubble. 2.0 s: the decree bubble pops
(lettered **plip**) and its words fade in, lettered. 3.2 s: last bubble.
Shake: none. Sound: water draining through planks; a small pop.
EN: **Tidefin:** Okay. You're fast. For a land creature. <br> _Lettered:_
**BY ROYAL ORDER: TUSSLERS, OUT OF MY SEA.** <br> **Tidefin:** It thinks
our tussling shook the tide loose.
VI: **Tidefin:** Rồi. Bạn nhanh đó. Với dân trên cạn. <br> _Chữ:_ **THEO
LỆNH HOÀNG GIA: DÂN VỜN, RA KHỎI BIỂN CỦA TRẪM.** <br> **Tidefin:** Nó
tưởng tụi mình vờn làm lỏng thủy triều.

#### Panel 6 · medium · eye level · 4 s

Draw: Glacelle floats down from a roof boat, idle, focus mood, utterly
calm, a baker's basket over one arm. Behind, at the Pearl Bakery's door,
Coral (Shellkin, Coral look) flaps both flippers, hurt mood (worried).
Tidefin on the left edge. Far: the bakery's Tidelotl poster in the
window; middle: the door; near: a stack of buns on a sill, a Quillpup's
nose (Snowball) creeping in at the bottom edge.
Motion: camera holds, then drifts left with Glacelle as it lands (2 s).
Bubbles at 0.6 s, 1.8 s and 3.0 s. 2.5 s: Snowball's nose takes a bun.
Sound: a faint chime as Glacelle settles; a small crunch.
EN: **Glacelle:** Summer is just a rumor. Stay icy. †
(`quips.glacelle.summerRumor`) <br> **Glacelle:** Coral's pearls are
still out on the flats. Tide's back at tea time. <br> **Glacelle:** So.
Pearls, fast. Then tea.
VI: **Glacelle:** Mùa hè chỉ là tin đồn. Cứ lạnh tiếp. † <br> **Glacelle:**
Ngọc của cô Coral còn nằm ngoài bãi. Giờ trà là nước lên. <br>
**Glacelle:** Vậy đó. Nhặt ngọc, lẹ. Rồi uống trà.

#### Panel 7 · establishing · high angle · 4 s (after T2)

Draw: the whole of the Flats from high up, the tide out again. You and
Glacelle bottom left with a basket of pearls. Far out, tiny, Tidefin
already halfway to the Wreck, running, one arm up. Lines of current
starting to run across the sand. Far: the Wreck and the reef; middle:
Tidefin, small; near: the basket's rim, pearls.
Motion: camera pulls out from the basket to the whole Flats (3 s). 1.2 s:
Tidefin's small bubble; 2.6 s: Glacelle's. Sound: wind over sand; a far
"hey!".
EN: **Tidefin:** Keep up! Or don't! I'm fine! <br> **Glacelle:** It's
always like that. First in, first gone.
VI: **Tidefin:** Theo kịp đi! Hông thì thôi! Mình ổn! <br> **Glacelle:**
Lúc nào cũng vậy. Đi đầu, đi mất.

#### Panel 8 · medium · eye level · 3.5 s (after T3)

Draw: at the Wreck's anchor. Tidefin, back, dripping, out of breath
(hurt mood, tired), not quite looking at you; you and Glacelle arriving.
Far: the Wreck's hull; middle: the anchor; near: the current's ripples.
Motion: camera holds. Bubbles at 0.4 s, 1.5 s and 2.6 s. 2.0 s: Glacelle
blinks, slowly. Sound: panting; water trickling.
EN: **Tidefin:** Current's strong. I came back for, um. The scroll. <br>
**Glacelle:** You have the scroll. <br> **Tidefin:** …Then I came back for
nothing. Obviously.
VI: **Tidefin:** Nước xiết quá. Mình quay lại lấy, ờ. Cuộn giấy. <br>
**Glacelle:** Cuộn giấy bạn đang cầm mà. <br> **Tidefin:** …Vậy là quay
lại hổng vì gì hết. Rõ ràng.

#### Panel 9 · wide · low angle · 4.5 s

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

#### Panel 10 · medium · high angle · 4 s (after T4)

Draw: the Reed Marsh. Mossloth asleep on its back in the reeds, idle with
its eyes shut, a snail on its moss, seedling pots round it half under
water. Tidefin crouched beside it, poking. You behind. Far: reeds and the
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

#### Panel 11 · close · eye level · 3.5 s (after T5)

Draw: Tidefin, just out of a root, wet, looking at its feet, focus mood;
you in profile on the right. Far: the zone 2 court's colours, blurred;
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

#### Panel 12 · medium · eye level · 5 s (after T6)

Draw: Frostbite pool at dusk. Glacelle sits on an ice boulder (sit),
looking across the water at the idol far away; you sit beside it. Calm,
no joke in the frame. Far: the idol against an orange sky; middle: the
ice; near: a reed, out of focus.
Motion: camera pushes in very slowly (5 s). Bubbles at 0.8 s, 2.3 s and
3.8 s. Sound: a breeze; ice settling.
EN: **Glacelle:** It isn't mean, you know. Tidelotl. <br> **Glacelle:** It
floods its beach so nobody can stand on it. <br> **Glacelle:** Then nobody
does. And it's alone. Not so cool.
VI: **Glacelle:** Tidelotl hổng có ác đâu. <br> **Glacelle:** Nó cho nước
ngập bãi để không ai đứng lên được. <br> **Glacelle:** Rồi không ai tới
thật. Nó ở một mình. Hổng ngầu chút nào.

### The Keeper

#### Panel 13 · full width · low angle · 5 s

Draw: the Lagoon Court from the foot of its steps. The water rises and
Tidelotl surges up out of it to the top of its idol, in full for the first
time: a round, mischievous axolotl, the pearl blazing on its brow, its
gill-frills spread like a crown, in its roster teal. Bubbles stream up
round it. You, Tidefin and Glacelle tiny at the bottom of the frame, backs
to us. Far: the reef and the sunken colonnade; middle: the idol and
Tidelotl; near: the steps' first stone, wet.
Motion: camera pulls back from the pearl to show all of it (2.5 s,
easing). 1.0 s: lettered **SPLASH** in teal, strong shake; 2.6 s:
Tidelotl plays victory (arms up). Bubbles at 2.8 s and 4.0 s. Sound: a
great splash, then a grand, wobbly fanfare of bubbles.
EN: **Tidelotl:** HALT! By royal order! <br> **Tidelotl:** You lot and
your tussling shook my sea. So: OUT.
VI: **Tidelotl:** ĐỨNG LẠI! Theo lệnh hoàng gia! <br> **Tidelotl:** Các
ngươi vờn tới vờn lui làm biển của trẫm rung. Vậy: RA.

#### Panel 14 · medium · over Tidelotl's shoulder · 4.5 s

Draw: from behind Tidelotl's frills, looking down at Tidefin, who stands
on the first step with its arms folded, focus mood. Glacelle behind it,
idle; you beside. Tidelotl leans down, squinting.
Motion: camera holds; Tidelotl leans (a slow push towards Tidefin, 2 s).
Bubbles at 0.5 s, 1.6 s, 2.6 s and 3.6 s. Sound: a long, suspicious
bubble.
EN: **Tidelotl:** …You look familiar. <br> **Tidefin:** We're not
related. <br> **Tidelotl:** …We might be related. <br> **Glacelle:** Can
we tussle now?
VI: **Tidelotl:** …Nhìn ngươi quen quen. <br> **Tidefin:** Hổng có họ hàng
gì hết. <br> **Tidelotl:** …Chắc có họ hàng. <br> **Glacelle:** Giờ vờn
được chưa?

### After T8

#### Panel 15 · wide · high angle · 4.5 s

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

#### Panel 16 · wide · eye level · 7 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: the island at the court's centre, low and level with the camera.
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

#### Panel 17 · close · eye level · 4.5 s

Draw: Tidelotl's face, its pearl glowing again, looking out past the
camera to the sea; then down, through the clear water, at the sand under
the island. Tidefin's shoulder at the left edge.
Motion: camera holds, then tilts down with Tidelotl's look, through the
water to the sand (2 s from 2.0 s). Bubbles at 0.5 s and 1.6 s; Tidefin's
at 3.6 s. Sound: a low hum, slightly flat, from under the sand, once.
EN: **Tidelotl:** It's not from the sea. The sea would've told me. <br>
**Tidelotl:** I asked every wave. Every one said no. <br> **Tidefin:**
Then where?
VI: **Tidelotl:** Nó không tới từ biển. Biển mà biết là đã mách trẫm rồi.
<br> **Tidelotl:** Trẫm hỏi từng con sóng. Con nào cũng nói không. <br>
**Tidefin:** Vậy là ở đâu?

(Tidelotl doesn't answer. It looks down. The panel ends.)

#### Panel 18 · medium · eye level · 4 s

Draw: Glacelle freezes a short slide from the island's edge down into the
returning water (skill1). Tidelotl on the top of it, then sliding, then
in, splash; the kids on the rim cheering. Tidefin watching, almost
smiling more than usual.
Motion: 0.3 s: Glacelle casts, lettered **krik**; 1.0 s: Tidelotl slides
(the rig's dash), 1.8 s: lettered **SPLOOSH**, light shake. Bubbles at
2.2 s and 3.2 s. Sound: ice, a slide, a splash, cheering.
EN: **Tidelotl:** By royal order… <br> **Tidelotl:** …one more go.
VI: **Tidelotl:** Theo lệnh hoàng gia… <br> **Tidelotl:** …thêm lượt nữa.

#### Panel 19 · establishing · eye level · 5 s · the note

Draw: evening at Driftdock, the tide coming in exactly at tea time,
gently. Rowboats back on the water. Captain Barnacle steps out of its last
bubble into its own boat and raises its teacup. Out at the idol, Tidelotl
lifts its head and its pearl. Far: the idol and a pink sky; middle:
Driftdock, lamps coming on; near: the tea bell on the harbour office,
swinging.
Motion: 0.5 s: the tea bell swings (lettered **DING**, small); 1.0 s:
Tidelotl's pearl brightens and out of it rings, clean and big, **RE~**
(vi **RÊ~**), which holds; camera pulls out over the village (3 s). 3.4 s:
the caption. 4.2 s: in the corner, small and cream, **mm~**. Sound: a
little bell, then one clean, bell-like note, a step above chapter 1's.
EN: _Caption:_ Two notes back in tune. Five to go.
VI: _Chú thích:_ Hai nốt đã chuẩn tông. Còn năm nốt nữa.

### The cliffhanger

#### Panel 20 · medium, then extreme close · high angle · 5.5 s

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

#### Panel 21 · wide · eye level · 5 s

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
"Sắp ra mắt"), with Inkpurr's silhouette in its violet.

**New for the rigs:** the `sit` pose (panels 12, 16), as chapter 1 asks.
Tidelotl's strand pose (panel 15) is the raid's own. Under Reduce motion,
panel 21's lanterns still go out one by one (they are the story), as
slower fades.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                                             | Tiếng Việt                                                                                                                                                                   | Kind              | Note for translators                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| Pearlwater Shallows                                                                                                                                                 | Đầm Ngọc Trai                                                                                                                                                                | place             | settled                                                                                        |
| Driftdock                                                                                                                                                           | (working) Bến Trôi                                                                                                                                                           | place             | a village whose boats drift onto its roofs                                                     |
| the Flats, the Wreck, the Reed Marsh, the Idol Causeway, the Idol Steps, the Pearl Bakery, the harbour office, the crow's nest, the hull's cellar                   | (working) Bãi Bồi, Xác Tàu, Đầm Sậy, Đường Đá Tới Tượng, Bậc Thềm Tượng, Tiệm Bánh Ngọc Trai, Trạm Cảng, Chòi Canh, Hầm Tàu                                                  | places            | plain descriptions; translate the meaning                                                      |
| Hello, Fast · Pearls Before the Tide · The Current · The Slide · Pop! · Cold and Serious · The Idol Steps · Tide's Out · Running Late · The Boat on the Bakery Roof | (working) Chào, Nhanh · Ngọc Trước Con Nước · Dòng Xiết · Cầu Trượt · Bụp! · Lạnh Và Nghiêm Túc · Bậc Thềm Tượng · Lúc Triều Rút · Trễ Hẹn · Chiếc Thuyền Trên Mái Tiệm Bánh | stage names       | "Pop!" is the sound of a bubble; "Running Late" is Mossloth's whole life                       |
| Captain Barnacle, Bosun, Dot, Coral, Old Bubbles, Belle, Puddle, Flurry, Snowball                                                                                   | Thuyền trưởng Barnacle, Bosun, Dot, Coral, Ông Bong Bóng, Belle, Puddle, Flurry, Snowball                                                                                    | residents         | each a Shop look's name or a pun on it (`pets.ts`); keep the idea                              |
| tide pearl                                                                                                                                                          | ngọc thủy triều                                                                                                                                                              | item              |                                                                                                |
| the tea bell                                                                                                                                                        | chuông giờ trà                                                                                                                                                               | item              | the bell that told the tide when to come                                                       |
| Notebook pages: Notes to Self, Overdue, Things Grow, Tea Time, Pearls                                                                                               | (working) Tự Nhắc Mình, Trễ Hẹn, Cây Thì Lớn, Giờ Trà, Ngọc Trai                                                                                                             | Notebook pages    |                                                                                                |
| Tidelotl's Bestie                                                                                                                                                   | Bestie của Tidelotl                                                                                                                                                          | title             | settled pattern                                                                                |
| Pearlwater (frame)                                                                                                                                                  | (working) Ngọc Trai                                                                                                                                                          | frame             |                                                                                                |
| "Nobody Leaves" (the phase)                                                                                                                                         | (working) Không Ai Bỏ Đi                                                                                                                                                     | phase name        | 02 calls it "Low Tide", the raid's first chapter's name (section 14)                           |
| the king's bubble · the reef line                                                                                                                                   | bong bóng của vua · vạch rạn san hô                                                                                                                                          | terms             |                                                                                                |
| Panicking (Tidelotl's bar)                                                                                                                                          | Hoảng Loạn                                                                                                                                                                   | status            | one word on the boss bar                                                                       |
| "Tidelotl lets the tide come back."                                                                                                                                 | "Tidelotl cho thủy triều quay về."                                                                                                                                           | stage end         | replaces "defeated!"                                                                           |
| BY ROYAL ORDER: HIGH TIDE. NOW. · BY ROYAL ORDER: TUSSLERS, OUT OF MY SEA.                                                                                          | THEO LỆNH HOÀNG GIA: NƯỚC LÊN. NGAY. · THEO LỆNH HOÀNG GIA: DÂN VỜN, RA KHỎI BIỂN CỦA TRẪM.                                                                                  | lettered words    | a kid-king's grand decrees: keep them pompous and silly, never rude                            |
| Note to self. Last time the Hum slipped, the gardener fixed it. Ask the—                                                                                            | Tự nhắc mình. Lần trước Tiếng Ngân lệch, người làm vườn đã sửa. Hỏi—                                                                                                         | lettered words    | the cut must fall before a name; "gardener" must not say who                                   |
| trẫm / em (Tidelotl)                                                                                                                                                | trẫm / em                                                                                                                                                                    | register          | a royal "we" for laughs, a small child's "me" when scared; other languages find their own pair |
| the Hum · off-key · tussle · Keeper · off-key Echo · ultimate                                                                                                       | Tiếng Ngân · lệch tông · vờn · Thú Giữ Nốt · Echo lệch tông · Tuyệt chiêu                                                                                                    | terms             | settled                                                                                        |
| RE                                                                                                                                                                  | RÊ                                                                                                                                                                           | lettered note     | the scale in each language's own spelling (es RE; zh-Hans, ja, ko not checked)                 |
| Chapter 3 · out <day> · Coming soon                                                                                                                                 | Chương 3 · ra <ngày> · Sắp ra mắt                                                                                                                                            | next-chapter card |                                                                                                |
| plip, FWOOOSH, POP, SPLOOSH, KRRRIK, pip, SPLASH, krik, DING, mm~                                                                                                   | the same                                                                                                                                                                     | lettered sound    | never translated                                                                               |

Puns and lines to carry by meaning: "We're not related. …We might be
related." (a denial that gives up halfway), "Pop!", "Running Late", "a
fleet of one", "It writes like it naps" (slow, sleepy handwriting).

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice; Spanish, Simplified Chinese, Japanese and Korean are written at
  build time from section 11.
- **Voice** (docs/localization.md): US English, "you", contractions; no
  chat abbreviations, no memes, nothing rude; slang at most once a line
  ("bestie" isn't needed; none is used). Buttons stay plain ("Skip",
  "Next": vi "Bỏ qua", "Tiếp"). Vietnamese: "bạn" to the player, "mình"
  for the champions, Tidelotl's "trẫm" slipping to "em" (panel 15, the
  scared line), Barnacle's "nhóc"; particles _nè, nha, hông, hổng, luôn,
  lẹ, re_; no chat abbreviations. The decree "RA KHỎI BIỂN CỦA TRẪM" is
  grand, not rude (no "cút").
- **Lengths** (characters, counted by script over all 55 bubbles and
  captions in each language): the three longest in Vietnamese are panel
  20's note (68), panel 1's caption (68) and panel 21's caption (62); in
  English, panel 1's caption (73), panel 20's note (72) and panel 6's
  second bubble (67). All are under 80; captions and the note take the
  wide panel.
- **For the build:** every line through `t()` in the `story` area
  (`apps/client/src/i18n/areas/story/`), six languages in one change; the
  language specs at 667 × 375 in Spanish and Vietnamese with the
  clearance and font-fallback checks (CLAUDE.md, rules 6, 8, 9). No legal
  wording.

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md), unchanged:

| For                                      | Coins     | Also                                                                                             |
| ---------------------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                         |
| First clear of T6                        | 70        | 100 XP; 2 shards                                                                                 |
| First clear of T8                        | 150       | 200 XP; 8 shards; the title **Tidelotl's Bestie** (vi: Bestie của Tidelotl); the chapter's stamp |
| First clear of S1 and S2                 | 50 each   | 100 XP each; 2 shards                                                                            |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                                 |
| All eight tide pearls                    | 60        | the page "Pearls"                                                                                |
| Star chest, 10 stars                     | 80        |                                                                                                  |
| Star chest, 20 stars                     | 120       | the portrait frame **Pearlwater** (Epic)                                                         |
| Star chest, 30 stars                     | 200       | the chapter's stamp turns gold                                                                   |
| **The chapter, everything done**         | **1,200** | 1,180 XP, 26 shards, a title, a frame, five Notebook pages                                       |
| Friendship: Tidefin and Glacelle         |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                    |

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars; the Encores pay no coins and ring the stamp.
In the stage-list form the side quests' 120 coins and the pearls' 60 wait
for the region.

## 14. What was checked, and what was not

**Checked** on origin/main `758ede8` (read at `29cdd54`; none of these
files changed between them, by GitHub's compare of the two):

- Tidelotl's roster entry, signature, blurb and colour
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

**Not checked:** how long each stage takes (the pars are starting
points); whether the Spire's orb timer reads `rule("orbs")` (S2); the
party rule's numbers for this raid (no `raid-sim` run); the other four
languages' spelling of RE; the bubbles on a real 667 × 375 screen (their
lengths were counted by script, not seen).

**For the lead** (changes elsewhere, not made here):

1. The phase's name: 02-chapters.md's "Low Tide" is the raid's first
   chapter's name (`RAID_BOSS_CHAPTERS.tidewyrm[0]`), shown in the same
   stage. This chapter uses **"Nobody Leaves"**; 02's phase table could
   follow.
2. The bottle: 02-chapters.md says "two hundred years late", but chapter
   1 has the Hum's last slip "a hundred years ago" (side quest 1) and the
   finale has Terradon say "You said that a hundred years ago". Here it
   is a note Terradon wrote itself last time, a hundred years ago, that
   came down Pillarfoot's well; no age is given on the page.
3. S1 is renamed "Running Late" (02: "200 Years Late"), for the same
   reason: no date that could clash with the finale's.
4. S2's court: waves need the Spire's court, so S2 is on the Spire's
   zone 2 court, not Lily Marsh (02's table).
