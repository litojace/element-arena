# Chapter 6 in full: "Come Down"

vi: "Xuống Đây Đi" · Fire · Keeper: Lumiwick (id `emberwing`) · leads:
Pyranda (arc) and Cindrake; Lumoth flies up at night · 40–50 minutes on a
first pass.

Checked against origin/main `758ede8` (18 Dec, 11:44 AM PT). The facts
were read at `29cdd54`, then every source file named in section 14 was
diffed against `758ede8`: none had changed.

Design only. Reward numbers are [05-rewards.md](05-rewards.md)'s; fight
numbers (health, pars) are starting points, to be measured with the
balance bots before the chapter ships.

## 1. The chapter as a stage list

The form that ships first ([04-systems.md](04-systems.md), "Order"): ten
stops on the world map, the comic between them (panel numbers from
section 10). What a main quest does in the region (carry an ember up the
Wax Steps, light a hearth) is a panel here.

| After    | Comic                                                      | Then | Opens     |
| -------- | ---------------------------------------------------------- | ---- | --------- |
| the card | panels 1–5                                                 | T1   |           |
| T1       | panels 6–6a                                                | T2   |           |
| T2       | panel 7                                                    | T3   | S1        |
| T3       | panels 8–9                                                 | T4   |           |
| T4       | panel 10                                                   | T5   | S2        |
| T5       | panel 11                                                   | T6   |           |
| T6       | panel 12                                                   | T7   |           |
| T7       | panels 13–14 (the Keeper)                                  | T8   |           |
| T8       | panels 15–20, the cliffhanger 21–23, the next-chapter card |      | chapter 7 |

S1 and S2 open as side stops, each with a one-panel set-up: Granny Maple
at the Wish Wall, a year of wishes hanging unsent (S1); Pyranda counting
chestnuts on its paws and getting forty-six (S2). The side quests'
errands, the collectibles and their pages wait for the region.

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
 |                        candles grown from the rock [T3]  (c5)                     |
 |    (c2)                           ||                                              |
 |                         ========W1========                                        |
 |  HEARTHHOLLOW   cold chimneys, the soup kitchen [T2], the forge (cold) (c4)       |
 |  [T1] the woodpile   the square, the first hearth [T4]   Granny Maple's porch     |
 |  (c1)                         the road in from the world map                      |
 +----------------------+----------------------+----------------------+--------------+
   ==  the main road (the Wax Steps)    W1 W2 W3  wax plugs (melted by main quests 2, 4, 5)
   [T1]–[T8], [S1], [S2]  stage doors      (c1)–(c8)  wick charms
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
festival's lanterns go up each dusk, and Lumiwick floats over the village
on a long string tied to the festival pole, coming down when it likes.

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

| #   | Quest                       | Steps                                                                                                                                                                                     | Stage | Opens                                   |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------------- |
| 1   | **Sorry, Sorry**            | Walk into Hearthhollow (`reach`). Cindrake is reheating the soup kitchen's teapots one by one (`talk`). A tail is sticking out of the woodpile (`find`). It apologizes. Tussle it (T1)    | T1    | the soup kitchen                        |
| 2   | **Ember Rain**              | Embers fall from the sky into the canyon below the village, hot ones, and two Echoes are standing in it. Go with Cindrake (T2). Cindrake's heat melts wax plug W1 on the way back up      | T2    | the Wax Steps                           |
| 3   | **The Wax Steps**           | Climb. Off-key Echoes drift between the candles, drawn to the one warm thing on the steps: you (T3)                                                                                       | T3    | the Chestnut Grove, the Wish Wall       |
| 4   | **Embers Home**             | Zip can't carry a spark far enough. Pyranda can: in its tail. Carry embers from the lava's edge to the village's cold hearths, while Echoes knock them loose (T4). Light the first hearth | T4    | wax plug W2 (the first hearth's warmth) |
| 5   | **The Brazier's Ring**      | On the high steps, the old festival ring moves round the flagstones when the wind changes. Hold it alone, against two Echoes who want it (T5)                                             | T5    | wax plug W3                             |
| 6   | **Finally**                 | Cindrake has wanted a proper tussle all chapter. It's getting one (T6)                                                                                                                    | T6    | the Terrace stair                       |
| 7   | **Ember Dive at the Stair** | An Echo Captain of Cindrake holds the stair with Lumiwick's own dive (T7)                                                                                                                 | T7    | the Sky Terrace                         |
| 8   | **Come Down**               | Go up. Lumiwick (T8), then the closing comic                                                                                                                                              | T8    | chapter 7 on the world map              |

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

Ten, thirty stars. Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`); waves and the elite use the Spire's
court in its zone 6 look. Two stages are one on one (T1 and T6). This
chapter's rules from the budget ([02-chapters.md](02-chapters.md)):
**rockfall** (as ember rain), **Orb Rush** and **Crown Chase**.

| Stage | Name                        | Kind   | Court                    | The fight                                                                                                                                                          | Rule                                                                                                                      | ★ 2 (skill)                               | ★ 3 (story)                                                               |
| ----- | --------------------------- | ------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------- |
| T1    | Sorry, Sorry                | duel   | Sandstorm Canyon         | Pyranda (Normal), first to two rounds; it apologizes on every hit, in the callout row                                                                              | none                                                                                                                      | Win a round above half health             | Win a round without being hit by Chestnut Mortar                          |
| T2    | Ember Rain                  | teams  | Sandstorm Canyon         | You and Cindrake against Echoes of Pyranda and Lumoth (Normal), first to two rounds, while embers fall                                                             | **Rockfall** as ember rain: Meteor Mayhem's rule (one every 3.2 s, shown 1.3 s before it lands)                           | Be hit by at most one ember               | Knock out an Echo while it stands in a blowing sand band                  |
| T3    | The Wax Steps               | waves  | the Spire's zone 6 court | Three waves of Echoes (2, 3, 3) in the Spire's roles (Normal)                                                                                                      | none                                                                                                                      | Never go down                             | Knock out two Echoes with one skill                                       |
| T4    | Embers Home                 | teams  | Crystal Hollow           | You and Pyranda against Echoes of Cindrake and Lumoth (Normal), first to two rounds: carry embers (the rule's gems) to your hearth                                 | **Orb Rush** (`rush`: "Grab gems and carry them to your goal; bank 5 to win the round"); its bots take the objective hint | Win both rounds                           | In one round, bank three embers yourself without being knocked loose      |
| T5    | The Brazier's Ring (lesson) | ffa    | Sky Terrace              | You and two Echoes (Normal), each after the ring as it moves round the terrace; first to two rounds, a round won by holding the hill or by knocking the others out | **Crown Chase** (the hill moves every 15 s; hold it uncontested for 18 s), on Sky Terrace's hill path                     | Win a round on the hill, not by knockouts | Win a round holding the hill through one of its moves, never stepping off |
| T6    | Finally                     | duel   | Crystal Hollow           | Cindrake (Hard), first to two rounds                                                                                                                               | none                                                                                                                      | Win a round above half health             | Win a round without ever being burned                                     |
| T7    | Ember Dive at the Stair     | elite  | the Spire's zone 6 court | Echo Captain Cindrake, who borrows Lumiwick's ember dive; an Echo of Pyranda joins it at half health (Normal): the Spire's floor 55, "The Diving Ring"             | the elite's ember dive                                                                                                    | Never be hit by an ember dive             | Hit the captain within 2 s of every dive's landing                        |
| T8    | Come Down                   | keeper | Sky Terrace              | Lumiwick, with Pyranda and Cindrake beside you, then "A Place to Land" (section 8)                                                                                 | the raid, `story` variant                                                                                                 | Nobody goes down, allies included         | Light a different brazier yourself each time it is grounded               |
| S1    | Unsent Wishes               | waves  | the Spire's zone 6 court | Four waves drawn to the moving lanterns (Normal, the last at Hard)                                                                                                 | none                                                                                                                      | Never go down                             | Clear one wave without taking damage                                      |
| S2    | Forty-Seven Chestnuts       | ffa    | Sandstorm Canyon         | Four-way: you and three Echoes of Pyranda (Normal), first to two rounds                                                                                            | none                                                                                                                      | Win both rounds                           | Win a round hit by fewer than ten chestnuts                               |

Notes:

- **Star goals** are facts the game server knows or counts: rounds won,
  health, downs (an ally's dizzy spell counts), hits by skill (Chestnut
  Mortar's lobs, whose landing spot is shown before they land), hazard
  hits, where an Echo stood when it was knocked out (the sand bands are
  court hazards with a box), knockouts per skill cast, gems banked and
  knocked loose, seconds on the hill and whether you left it as it moved, statuses
  applied (burn), dive hits and the time from each dive's landing to your
  next hit on the captain (floor 55 has no burning trails: the Spire turns
  Lumiwick's terrace off on its wave and elite floors,
  `apps/server/src/spire.ts`), who lit which brazier, damage taken per wave, chestnut hits. None depends on the client.
- **The lesson stage is T5.** The ring moves and you hold it alone, with
  no one to share it: Crown Chase's hill "moves every 15 s" and must be
  held "uncontested for 18 seconds" (`packages/shared/src/arcade.ts`,
  `apps/server/src/arcade.ts`). The third star asks you to walk with the
  ring through one of its moves rather than step off and back. The phase gives each of
  you a ring of your own.
- **The arcade rules off the Conductor Ring** (04-systems.md, section 3):
  T2's ember rain needs Sandstorm Canyon's meteor box (chapter 1 asks for
  the same box, for its T5); T5's Crown Chase needs Sky Terrace's hill
  path, four points round the terrace's ritual circle, as court data
  (`ArcadeArena.crownZone` reads the Ring's points today). A story arcade
  room takes only the stage's own rules: the arcade events also switch on
  Quick match and Orb rain (`ARCADE_EVENTS[].mutators`), which this
  chapter doesn't use. T5 keeps `crown`, because Crown Hill's own code
  scores Crown Chase's moving hill (04-systems.md, section 3).
- **T4's bots** take Orb Rush's objective hint (bots don't play gems on
  main: 04-systems.md, section 3). The gems are drawn as embers in this
  stage only (a look, not a rule).
- **T7's captain** is the Spire's own: "Echo Captain Cindrake ·
  reinforcements and an ember dive", escort an Echo of Pyranda
  (`packages/shared/src/spire.ts`, floor 55). The dive's hint: "the
  captain locks a red lane through you and dives down it: step out of the
  lane before it goes" (`SPIRE_ELITE_MECHANICS.dive`).
- **Mirror matches.** Walking in as Pyranda into T1, or as Cindrake into
  T6, gets the twin line: Pyranda: "Oh! You're me. Sorry. Sorry for both
  of us."; Cindrake: "Nice crest. Familiar. Mine's hotter."
- **Encore:** every bot at Hard; Lumiwick at the party rule's Encore
  setting (a party of two people's health and rhythm, no self-revive).
  S1's last wave is already Hard; its Encore makes every wave Hard.
- Picking a fighter: the pick room. Pets come along and their powers
  work (docs/pets.md).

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
   the open heart. It lands in Pyranda's tail. The stage ends on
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
  and laughed. And from up there it has seen where the wrong note hides,
  and won't say: it has heard what the party means to do with it.
- **The questions** ([02-chapters.md](02-chapters.md), "The mystery
  thread"):
  - **Answered:** chapter 5's short loop, _who sees everything from up
    there?_ Panel 3, Granny Maple: "That's Lumiwick. It sees the whole
    world from up there." / "It went up the night the Hum slipped. Hasn't
    come down since." (vi: "Đó là Lumiwick. Từ trên đó nó thấy cả thế
    gian." / "Nó bay lên cái đêm Tiếng Ngân trật nhịp. Từ đó chưa xuống.")
  - **Kept alive:** M2, what is under the Coliseum (panel 21, "…Under where
    you started."), and M5, what the wrong note is (panel 9, Lumoth:
    Lumiwick "just watches one spot. Way down."; panel 14, the clue); and M4, what Mystowl
    knows (panel 18: "Neither will the owl.").
  - **Opened:** **M6**, why Lumiwick won't let them snuff it (panel 22,
    to Pyranda: "Don't let them snuff it."); and the short loop to
    chapter 7, _the storm_ (panel 23: the sky to the north goes black).
- **The clue,** said once, by Lumiwick (panel 14): "I saw where it hides.
  I'm not telling you. You'll snuff it." (vi: "Ta thấy chỗ nó trốn rồi.
  Ta không nói đâu. Tụi bây sẽ dập tắt nó."). Then, at the very end,
  to the player alone: "…Under where you started." (vi: "…Ở dưới chỗ
  bạn bắt đầu."). The Notebook's "Clues" page keeps both. It fits the
  culprit reading: a Keeper is covering for something, which is what you
  do for a culprit. It points at a place.
- **What the party believes at the end:** the wrong note is real, it hides
  under "where you started", and a Keeper doesn't want it snuffed, which
  can mean it's dangerous or can mean something else, and the party
  doesn't agree which. **Who wants to fight it:** Cindrake now, loudly
  ("Then we'll make you."), with Tidefin, Wombolder and Halcyra from
  before. Pyranda doesn't. For the first time the hunt looks less right,
  and the player has been asked, alone, to remember.
- **Left for hindsight, never pointed at:** Lumoth's "It just watches one
  spot. Way down. Far." (panel 9); the forge's bellows "like somebody who
  forgot the words to a song" (side quest 1). Neither is colored or
  called new.
- **The moment:** Lumiwick comes down of its own accord, slowly, and lands
  in Pyranda's tail ("A Place to Land", step 5; panel 15).
- **The rise:** at the start, the hunt has a name for who saw it: the one
  up high. At the end, a Keeper knows where it is and refuses to help
  snuff it, and asks one of you not to let the others. The hunt has split
  the party, quietly.
- **The Plaza after** ([02-chapters.md](02-chapters.md), "The hunt"): the
  fountain gets Lumiwick's orange jet back; Zip turns up as a Plaza
  courier and runs laps. On the world map the Spire flickers (a slow
  alpha dip every few seconds, never a blink), and the finale's region,
  still locked, shows a "?" in cream, in no Keeper's color.
- **The cliffhanger:** panels 21–23. Lumiwick, to you alone: "…Under where
  you started." Then to Pyranda, so quietly its bubble is small: "Don't
  let them snuff it." Pyranda looks at Cindrake, who is shadow-boxing the
  sky. Then the north goes black: a wall of storm, yellow and blue
  lightning in it. The storm is chapter 7's first answer (the Twins); why
  Lumiwick asked waits for the finale. Then the next-chapter card.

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
long, thin tail that runs off the top of the panel, and its words are set
a size larger. When it lands (panel 15 on) its bubbles are the ordinary
size, and small in panel 22.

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

#### Panel 3 · close · slightly low · 4 s

Draw: Granny Maple (an Autumn Maple Sproutling, leaves red) on her porch
in a rocking chair, looking up at the sky, eyes half shut. Far: the small
light high above; middle: Granny Maple; near: the porch rail, bottom.
Motion: camera holds, slow push in (4 s). 0.5 s: she points up (wave,
held). Bubbles at 0.8 s and 2.4 s. Shake: none. Sound: a rocking chair's
creak; the far cackle again, fainter.
EN: **Granny Maple:** That's Lumiwick. It sees the whole world from up there.
<br> **Granny Maple:** It went up the night the Hum slipped. Hasn't come down since.
VI: **Bà Maple:** Đó là Lumiwick. Từ trên đó nó thấy cả thế gian. <br>
**Bà Maple:** Nó bay lên cái đêm Tiếng Ngân trật nhịp. Từ đó chưa xuống.

#### Panel 4 · wide · very low angle · 4.5 s

Draw: from the village square looking straight up. Lumiwick, high and
small, in its roster orange (`#ff8a4f`), leaning over the edge of the sky
to shout down, grinning. Cindrake in the square, fists up, its cracks
glowing (focus mood, annoyed). You beside it. Far: the sky and Lumiwick;
middle: the chimneys framing the sky; near: Cindrake's crest, bottom.
Motion: camera holds, then tilts down from Lumiwick to Cindrake (2 s).
Lumiwick's bubble at 0.5 s (with the long tail off the top). 2.2 s:
Cindrake's cracks brighten (an alpha ramp). Bubbles at 2.6 s and 3.6 s.
Shake: none. Sound: the cackle, close enough now to hear the words.
EN: **Lumiwick:** HAH! Come up and get me! Oh wait. You can't! <br>
**Cindrake:** My cracks glow when I'm annoyed. Glowing. † (`quips.cindrake.glowCracks`)
<br> **Cindrake:** I'm going to fight the sky.
VI: **Lumiwick:** HA! Lên đây mà bắt nè! À quên. Tụi bây đâu có lên được! <br>
**Cindrake:** Bực là vết nứt mình phát sáng. Đang sáng nè. † <br>
**Cindrake:** Mình sẽ đánh nhau với bầu trời.

#### Panel 5 · close · eye level · 4 s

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

#### Panel 6 · medium · eye level · 3.5 s (after T1)

Draw: Pyranda sitting in the canyon's sand, dizzy (stars, a grin), tail
fluffed up huge. It looks up at you, and the grin gets bigger. You
standing, a paw out to help it up (wave). Far: the canyon walls; middle:
the two of you; near: a rock, right.
Motion: camera pushes in slowly on Pyranda (3.5 s). 0.4 s: you play wave.
1.0 s: mood dizzy → happy. Bubble at 1.2 s. Shake: none. Sound: wind in
the canyon; a happy squeak.
EN: **Pyranda:** I was brave! Did you see? Was I brave? † (`quips.pyranda.brave`)
VI: **Pyranda:** Nãy mình gan dữ chưa? Bạn thấy hông? †

#### Panel 6a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, Pyranda looking up, hopeful.
Motion: camera holds. The two choices fade in one after the other as ink
blocks; the chosen one turns cream. Then Pyranda's bubble. Sound: none.
EN: ▸ Very brave. <br> ▸ You said sorry eleven times. <br> **Pyranda:**
Twelve. I counted. Sorry.
VI: ▸ Gan lắm luôn. <br> ▸ Bạn xin lỗi mười một lần á. <br> **Pyranda:**
Mười hai. Mình có đếm. Xin lỗi.

#### Panel 7 · wide · low angle · 4 s (after T2)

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
VI: **Cindrake:** Xuống đây mà nói! <br> **Lumiwick:** KHỎI NHA TỤI BÂY! <br>
**Cindrake:** Ờ. Bất lịch sự. <br> **Pyranda:** Nó hổng nhìn tụi mình.
Nó nhìn xa hơn kìa.

#### Panel 8 · establishing · high angle · 5 s (after T3)

Draw: night over the Wax Steps, seen from above and behind: the candles,
the dark village below, the black slope. One small light, Lumoth, flying
up from the steps toward the bigger light high above, and the camera
following it up. No dialogue.
Motion: camera tracks Lumoth up from the steps into the sky (5 s,
easing), the candles and the village falling away below (the far layer
moves least). 3.5 s: the caption. Shake: none. Sound: wings; then only
wind.
EN: _Caption:_ Every night, one small light flew up to keep it company.
VI: _Chú thích:_ Đêm nào cũng có một đốm sáng nhỏ bay lên làm bạn với nó.

#### Panel 9 · medium · eye level · 4 s

Draw: morning at the soup kitchen. Lumoth, back from the sky, slumped on
the counter over a bowl of cold soup, sleepy (dizzy mood, the sleepy
kind). You and Pyranda across the counter. Far: the kitchen's cold
hearth; middle: Lumoth; near: Pyranda's ear, left.
Motion: camera holds, pushes in a little on Lumoth (4 s). 0.5 s: Lumoth
blinks, slowly. Bubbles at 0.9 s and 2.4 s. Shake: none. Sound: a yawn.
EN: **Lumoth:** It doesn't laugh at night. It just watches one spot. <br>
**Lumoth:** Way down. Far. It won't say where.
VI: **Lumoth:** Ban đêm nó hổng cười. Nó cứ ngó đúng một chỗ. <br>
**Lumoth:** Tít dưới xa. Nó hổng chịu nói là chỗ nào.

#### Panel 10 · wide · eye level · 4.5 s (after T4)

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

#### Panel 11 · medium · high angle · 4 s (after T5)

Draw: the high steps' old festival ring, the flagstones in a circle. Pyranda
standing in it alone, as it was in the stage's last round, still braced,
tail wrapped round itself, hurt mood (scared, holding). Cindrake and you at
the ring's edge, outside it. Far: the Terrace stair above; middle:
Pyranda in the ring; near: the ring's carved rim, bottom.
Motion: camera holds high, then pushes down slowly (4 s). 0.6 s: Pyranda
unwinds its tail (idle). Bubbles at 0.9 s (Pyranda), 2.6 s (Cindrake).
Shake: none. Sound: wind over the steps.
EN: **Pyranda:** I held it. Alone. I d-didn't like it. <br> **Cindrake:** But
you held it.
VI: **Pyranda:** Mình giữ được rồi. Một mình. Mình hổng thích chút nào. <br>
**Cindrake:** Nhưng bạn giữ được mà.

#### Panel 12 · close · eye level · 4 s (after T6)

Draw: Cindrake sitting on the hollow's floor, dizzy (stars, a grin), crest
low and happy. Then Pyranda beside it, not dizzy, looking up at the sky,
its face serious for once (focus mood). You between them. Far: the sky
with the small light; middle: the two; near: a crystal of the hollow,
left.
Motion: camera holds on Cindrake (1.5 s), then pans to Pyranda (1.5 s).
Bubbles at 0.5 s (Cindrake), 2.0 s and 3.0 s (Pyranda). Shake: none.
Sound: crystals ringing faintly.
EN: **Cindrake:** Finally. Good tussle. Now the sky. <br> **Pyranda:** It's
not smug, you know. <br> **Pyranda:** I know that laugh. It's the one you do
so nobody asks.
VI: **Cindrake:** Cuối cùng cũng được. Vờn đã ghê. Giờ tới bầu trời. <br>
**Pyranda:** Nó hổng có kiêu đâu. <br> **Pyranda:** Mình biết kiểu cười đó.
Là kiểu cười để khỏi ai hỏi han.

### The Keeper

#### Panel 13 · wide, full-width panel · low angle · 4.5 s (after T7)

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

#### Panel 14 · medium, then close · eye level · 5.5 s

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
tụi mình bắt bạn khai ra. <br> **Pyranda:** Bạn hổng có kiêu. Mình trốn
trong đuôi. Bạn trốn trên trời. <br> **Lumiwick:** …HA!

### After the Keeper

#### Panel 15 · wide · eye level · 6 s · the moment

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

#### Panel 16 · close · eye level · 6 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: Lumiwick in Pyranda's tail, very small without the altitude, its
flame low and steady, looking at its own flame. Pyranda looking down at
it, happy and calm (happy mood, the soft kind). Far: dark; middle: the two
of them; near: the fluff of the tail, framing the bottom of the panel.
Motion: camera holds, very slow push in (6 s). 1.0 s: Lumiwick's bubble,
small. 3.0 s and 4.4 s: Pyranda's. No shake. Sound: only the fires.
EN: **Lumiwick:** …It didn't go out. <br> **Pyranda:** No. <br> **Pyranda:**
And look, you can go back up. We'll hold the string.
VI: **Lumiwick:** …Nó không tắt. <br> **Pyranda:** Ừ. <br> **Pyranda:** Mà nè,
bạn bay lên lại được mà. Tụi mình giữ dây cho.

#### Panel 17 · medium · eye level · 4.5 s

Draw: the festival pole at the terrace's edge. Cindrake tying a long red
festival string to the base of Lumiwick's lantern, focused, tongue out.
Lumiwick floating up a little on it, grinning now, not cackling. Puff the
Dragonling (who followed them all the way up) holding the string's end
in its teeth. You at right. Far: the village's lights below; middle: the
pole and the string; near: the string's coil, bottom.
Motion: camera tilts up the string from Puff to Lumiwick (2.5 s). Bubbles
at 0.8 s (Cindrake), 2.0 s (Lumiwick), 3.2 s (Cindrake). Shake: none.
Sound: a knot pulled tight; a happy hum of flame.
EN: **Cindrake:** Cheering's a job too, huh. Who knew. <br> **Lumiwick:** You
were very loud. <br> **Cindrake:** Thank you.
VI: **Cindrake:** Cổ vũ cũng là một nghề ha. Ai mà ngờ. <br> **Lumiwick:**
Ngươi la to dữ thần. <br> **Cindrake:** Cảm ơn nha.

#### Panel 18 · close · slightly low · 4 s

Draw: Cindrake, still holding the string, turns to Lumiwick, eager again
(focus mood). Lumiwick, over its head, looks away, out across the world,
and its grin goes thin. Far: the dark world beyond the parapet; middle: Cindrake and Lumiwick; near: the red string, crossing the bottom. Light: the three columns of fire behind them; faces: Cindrake focus, Lumiwick focus, its grin gone thin.
Motion: camera holds on the two (4 s). Bubbles at 0.5 s (Cindrake), 2.2 s
and 3.2 s (Lumiwick). Shake: none. Sound: wind.
EN: **Cindrake:** So. Where is it? The wrong note. <br> **Lumiwick:** Not
telling you. <br> **Lumiwick:** Neither will the owl.
VI: **Cindrake:** Rồi. Nó ở đâu? Cái nốt sai đó. <br> **Lumiwick:** Không
nói với ngươi. <br> **Lumiwick:** Con cú cũng không nói đâu.

### Closing

#### Panel 19 · establishing · high angle · 5 s

Draw: the lantern festival at last, from above the village: a hundred
paper lanterns rising from Hearthhollow's square with the year's wishes
in them, every chimney smoking, the Wish Wall bare. Lumiwick on its long
string over the square, carrying the highest lanterns up with it; Pyranda
holds the string's end; Lumoth beside it; Granny Maple in her chair;
Petal skipping, blossoms falling. Far: the night sky; middle: the rising
lanterns; near: one lantern passing close to the camera.
Motion: camera rises with the lanterns (5 s, slow), the near lantern
sliding past first. Caption at 2.5 s. Shake: none. Sound: a crowd's soft
cheer; paper rustling; fires.
EN: _Caption:_ Hearthhollow sent its wishes up. This year, Lumiwick came back down for more.
VI: _Chú thích:_ Thung Bếp Ấm gửi điều ước lên trời. Năm nay Lumiwick quay xuống lấy thêm.

#### Panel 20 · wide · eye level · 5 s · the note

Draw: the square. Lumiwick floats down on its string to the festival pole
and sits on top of it, the kids round its foot as in Granny Maple's
story. Its flame brightens, once, gently. Far: the dark peaks and the first stars; middle: the festival pole, Lumiwick on top; near: the kids' heads round its foot. Light: Lumiwick's flame and every hearth's, warm; faces: Lumiwick happy, the kids happy, Pyranda happy at the pole's foot.
Motion: 0.6 s: its flame swells (an alpha and scale ramp, 0.6 s). 0.9 s:
out of it rings, clean, lettered **LA~** (vi **LA~**), large, cream with
an orange shadow, which holds. Camera pulls out over the square (3.5 s).
3.6 s: the caption. Sound: one clean, bell-like note. Shake: none.
EN: _Caption:_ Six notes back in tune. One to go.
VI: _Chú thích:_ Sáu nốt đã chuẩn tông. Còn một nốt nữa.

### The cliffhanger

#### Panel 21 · close · over your shoulder · 4.5 s

Draw: late, the festival winding down. Lumiwick leans down from its pole
to you, alone, close, over your shoulder: nobody else is near. Its grin
gone; focus mood. Far: the dark slope; middle: Lumiwick's face; near:
your shoulder.
Motion: camera holds, very slow push in on Lumiwick's eyes (4.5 s).
1.0 s: its bubble, ordinary size, low. Shake: none. Sound: one far
cackle from somewhere else, then nothing: it isn't laughing.
EN: **Lumiwick:** …Under where you started.
VI: **Lumiwick:** …Ở dưới chỗ bạn bắt đầu.

#### Panel 22 · medium · eye level · 4.5 s

Draw: Lumiwick turns from you to Pyranda, who is coiling the string, and
says something so quietly its bubble is small, half the usual size.
Pyranda's eyes go wide (hurt mood: scared). Behind them, out of focus,
Cindrake shadow-boxing the sky, eager, Puff copying it. Far: Cindrake;
middle: Lumiwick and Pyranda; near: the string.
Motion: camera holds, then pulls focus from Lumiwick to Cindrake (a blur
swap over 1 s, at 2.6 s). Bubble at 0.8 s (small). 1.6 s: Pyranda's mood
happy → hurt. 3.0 s: Pyranda looks at Cindrake. Shake: none. Sound: the
string creaking; Cindrake's grunts, far.
EN: **Lumiwick:** Don't let them snuff it.
VI: **Lumiwick:** Đừng để tụi nó dập tắt cái đó.

#### Panel 23 · establishing · eye level · 5 s

Draw: from the Sky Terrace's parapet, looking north over the peaks. The
festival's lanterns still rising at the left edge. Along the whole
northern horizon the sky goes black: a wall of storm cloud building,
lightning in it, yellow forks and blue forks, crossing. Pyranda, Lumiwick
and you small at the parapet, right, silhouettes. Far: the storm; middle:
the dark peaks; near: the parapet's candle niches.
Motion: camera holds, then pushes slowly toward the storm (5 s). 1.5 s:
the storm wall darkens across the sky from right to left (a moving
alpha). 2.8 s: a yellow fork and a blue fork, one after the other, each
a fade up and down over 0.4 s (two flashes in 1 s: under three a second).
3.0 s: lettered **KRRAKA-BOOM**, cream with a yellow shadow, ramped.
Light shake at 3.0 s. Caption at 3.8 s. Sound: thunder, two claps that
don't quite agree.
EN: _Caption:_ To the north, the sky went black.
VI: _Chú thích:_ Phía bắc, bầu trời tối sầm.

**The next-chapter card:** chapter 7's title, the Storm Twins' silhouette
(two round shapes and the ribbon between them) in their roster color
(`#ffd65b`), and its release date when one is set: "Chapter 7 · Two
Hearts, One Storm · out <day>" (vi: "Chương 7 · Hai Trái Tim, Một Cơn
Bão · ra <ngày>"), or "Coming soon" (vi: "Sắp ra mắt").

**Needs for the rigs:** Pyranda's shaking idle (the phase and panel 11)
is the rig's idle with a small tremble; Lumiwick's "upside down" in panel
13 is a rotation of the boss rig in the air. Nothing else is new.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                                              | Tiếng Việt                                                                                                                                                                  | Kind              | Note for translators                                                                              |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------- |
| Candlewax Peaks                                                                                                                                                      | Núi Sáp Nến                                                                                                                                                                 | place             | settled (02-chapters.md)                                                                          |
| Hearthhollow                                                                                                                                                         | (working) Thung Bếp Ấm                                                                                                                                                      | place             | the village: a hollow of hearths                                                                  |
| the Wax Steps, the Chestnut Grove, the Wish Wall, the high steps, the Terrace stair                                                                                  | (working) Bậc Sáp, Rừng Hạt Dẻ, Tường Điều Ước, Bậc Cao, Cầu Thang Thiên Đài                                                                                                | places            | "the Terrace" is the Sky Terrace (vi Thiên Đài, as the Spire names it)                            |
| wax plug                                                                                                                                                             | nút sáp                                                                                                                                                                     | term              | old candle-wax set hard across a path                                                             |
| Sorry, Sorry · Ember Rain · The Wax Steps · Embers Home · The Brazier's Ring · Finally · Ember Dive at the Stair · Come Down · Unsent Wishes · Forty-Seven Chestnuts | (working) Xin Lỗi, Xin Lỗi · Mưa Than · Bậc Sáp · Than Hồng Về Nhà · Vòng Lư Lửa · Cuối Cùng · Bổ Nhào Ở Cầu Thang · Xuống Đây Đi · Điều Ước Chưa Gửi · Bốn Mươi Bảy Hạt Dẻ | stage names       | "Come Down" is said to Lumiwick, kindly                                                           |
| Granny Maple, Auntie Ladle, Old Bellows, Zip, Puff, Petal                                                                                                            | Bà Maple, Dì Ladle, Lão Bễ, Zip, Puff, Petal                                                                                                                                | residents         | each is a Shop look's name or pun on it (`pets.ts`); "Old Bellows" is the blacksmith (a bellows)  |
| wick charm                                                                                                                                                           | bùa bấc                                                                                                                                                                     | item              | a braided wick tied in a knot, for luck                                                           |
| ember (T4's gems)                                                                                                                                                    | than hồng                                                                                                                                                                   | item              |                                                                                                   |
| lantern festival                                                                                                                                                     | hội thả đèn                                                                                                                                                                 | term              |                                                                                                   |
| Notebook pages: The Bellows, Wishes, The Festival, Forty-Seven, Wick Charms                                                                                          | (working) Ống Bễ, Điều Ước, Hội Đèn, Bốn Mươi Bảy, Bùa Bấc                                                                                                                  | Notebook pages    |                                                                                                   |
| Lumiwick's Bestie                                                                                                                                                    | Bestie của Lumiwick                                                                                                                                                         | title             | settled pattern                                                                                   |
| Candlewax (frame)                                                                                                                                                    | (working) Sáp Nến                                                                                                                                                           | frame             |                                                                                                   |
| Flickering (Lumiwick's bar)                                                                                                                                          | Chập Chờn                                                                                                                                                                   | status            | one word on the boss bar                                                                          |
| "Lumiwick lands."                                                                                                                                                    | "Lumiwick đáp xuống."                                                                                                                                                       | stage end         | replaces "defeated!" for this stage                                                               |
| to snuff (it)                                                                                                                                                        | dập tắt (nó)                                                                                                                                                                | term              | the hunt's verb (02-chapters.md: "silenced (vi: dập tắt)"); said of a flame and of the wrong note |
| the wrong note                                                                                                                                                       | nốt sai                                                                                                                                                                     | term              | settled; never green, new or young                                                                |
| Takeoff, High Flight, Blazing Sky; Dive Bomb, Hot Gust, Ember Rain, Flame Ring, Heat Mark                                                                            | Cất Cánh, Bay Cao, Trời Rực Lửa; Bổ Nhào, Gió Nóng, Mưa Than, Vòng Lửa, Dấu Nhiệt                                                                                           | raid words        | the raid's chapters as the game names them (`raid/data-vi.ts`)                                    |
| LA                                                                                                                                                                   | LA                                                                                                                                                                          | lettered note     | es LA; zh-Hans, ja, ko not checked                                                                |
| Chapter 7 · out <day> · Coming soon                                                                                                                                  | Chương 7 · ra <ngày> · Sắp ra mắt                                                                                                                                           | next-chapter card | plain                                                                                             |
| hah-hah-hah, pff, fwoosh, WHOOSH, fwmp, KRRAKA-BOOM                                                                                                                  | the same                                                                                                                                                                    | lettered sound    | never translated                                                                                  |

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice. Spanish, Simplified Chinese, Japanese and Korean are written at
  build time, before the chapter merges, from section 11.
- **Voice check** against `docs/localization.md`: US English, "you",
  contractions; no chat abbreviations, no memes, nothing rude; slang at
  most once a line ("iconic" once, panel 10). Lumiwick's heckling is
  cheeky, never an insult: "Okay. Rude." is Cindrake being funny about it.
  Buttons stay plain. Vietnamese: "bạn" to the player; champions "mình";
  Lumiwick "ta", and "tụi bây" / "ngươi" to the party, an old spirit's
  grand, teasing register (never "mày"); Granny Maple "con" and "nhóc";
  Auntie Ladle "dì" and "con"; particles _nè, nha, ha, hông, hổng, xíu,
  luôn_; no chat abbreviations. Pyranda's stammer is one letter and a
  hyphen ("Đ-đúng"), as its own Lobby line does it ("C-chào bạn").
- **Lengths:** see the measured numbers below; no bubble or caption is
  over 80 characters in either language.
- **Puns to carry by meaning:** "Come Down" (an invitation, not an order),
  "gazpacho" (cold soup, said proudly: any cold dish that sounds fancy),
  "Tail-carry", "Cheering's a job too", "snuff" (said of a flame and of
  the wrong note: keep one verb for both if the language has it).
- **For the build:** every line through `t()` in the `story` area, six
  languages in the same change; the language specs at 667 × 375 in
  Spanish and Vietnamese, with the clearance and font-fallback checks
  (CLAUDE.md, rules 6, 8, 9).

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md), unchanged:

| For                                      | Coins     | Also                                                                                             |
| ---------------------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                         |
| First clear of T6                        | 70        | 100 XP; 2 shards                                                                                 |
| First clear of T8                        | 150       | 200 XP; 8 shards; the title **Lumiwick's Bestie** (vi: Bestie của Lumiwick); the chapter's stamp |
| First clear of S1 and S2                 | 50 each   | 100 XP each; 2 shards                                                                            |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                                 |
| All eight wick charms                    | 60        | the page "Wick Charms"                                                                           |
| Star chest, 10 stars                     | 80        |                                                                                                  |
| Star chest, 20 stars                     | 120       | the portrait frame **Candlewax** (Epic)                                                          |
| Star chest, 30 stars                     | 200       | the chapter's stamp turns gold                                                                   |
| **The chapter, everything done**         | **1,200** | 1,180 XP, 26 shards, a title, a frame, a stamp, five Notebook pages                              |
| Friendship: Pyranda and Cindrake         |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                    |

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars. Encores pay no coins and no extra XP. In the
stage-list form, the side quests' 120 coins and the charms' 60 wait for
the region.

## 14. What was checked, and what was not

Checked, in the code at `29cdd54` and unchanged at origin/main `758ede8`
(every file below diffed, 18 Dec, about 12:40 PM PT):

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

Not checked:

- How long each stage takes; whether the party rule's numbers balance at
  Lumiwick (no raid simulation run); whether the solo brazier lifetime
  with three bodies makes the fight's grounding too easy (to measure).
- Sky Terrace's hill path for Crown Chase: four points round the ritual
  circle are a proposal, not measured against the court's art.
- The other four languages' spelling of the note.
