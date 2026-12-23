# What the chapters need that main doesn't have

For the session that builds the missing rules. One list for chapters 2–7
and the finale, so each thing is built once, as shared data, and no
chapter's session writes its own copy.

Read in the code of main at `3637f73` (21 Dec 2026, 9:34 PM PT). "Missing"
means I found no code for it there; nothing was run. The chapters' own
build lists say which stage uses what. Names of new goals and fields are
suggestions: the session that builds them decides.

**Built since, on `claude/story-kit-phase` (54be4b2, 22 Dec), not on main
yet:** R1 to R7 and R10, the star goals G1 to G11, and a phase that can be lost and
starts again (`phaseInGoes`). How a row asks for each is in that branch's
`docs/story-server.md`; where its names and numbers differ from this page, it
is right.

**And on `claude/story-finale` (18aef358b, 23 Dec), not on main yet:** R8 and
R9, the finale's two rooms; R11 (`STAGE_OPENINGS`, from the kit, and the
finale's five in `finale-openings.ts`); G12, named `no-note-missed`; G13, with
a second goal, `lands-under { seconds }` (the stage's clock at the hit); and
Fawnfare drawn on the court. Nothing of the finale's is missing in sections 1
and 2.

Trimmed to eight stages a chapter, the seven chapters ask for **eleven new
star goals**, and the finale two more (the ones written before the trim asked for more than thirty):
where a goal on main asks the player for the same thing, the stage uses it.

## 1. Rooms and rules

| #   | Missing                                                                              | Used by                                                                                                              | What main does today                                                                                                                                                                                                                                                      |
| --- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | **A champion ally in a Spire room**                                                  | ch2 T5 (Tidefin), ch5 T5 (Sunbara), ch7 T5 (Voltkit), the finale's stages 1 (Pangrove) and 3 (Cindrake and Auralynx) | `storyRoomBuilt` is false for a Spire room with allies; `seatStory` returns before it seats them (`apps/server/src/story/story-room.ts`)                                                                                                                                  |
| R2  | **A stage's mutators in a Spire room**                                               | ch2 T3 (`speed`), ch2 S2 (`orbs`), ch4 S1 (`turbo`)                                                                  | `createStoryRoom` sets `mutators` on match and arcade rooms, never on a Spire room. Check that the Spire's own orb timer reads `orbs`                                                                                                                                     |
| R3  | **Orb Rush's hint for bots**: take a loose gem, carry it home                        | ch2 T2, ch6 T4                                                                                                       | `StoryRoom.botInput` walks bots to Crown Hill's circle; nothing reads `gems` in `bot.ts` or the story rooms                                                                                                                                                               |
| R4  | **`escort`**: a body on your side that foes target and you keep alive                | ch4 T7 (a mortar, never moves), the finale's stage 3 (Fawnfare, follows you)                                         | The rule's kind and the plan's flag exist (`types.ts`, `room-plan.ts`: "not built yet"); no room reads it. Both uses are waves in a Spire room. The mortar: 600 health (measured; 300 was too little), one foe in two targets it, can't be pushed, the stage is lost at 0 |
| R5  | **Sky Terrace's hill path** for Crown Chase                                          | ch6 T5                                                                                                               | `ARCADE_COURTS` has a `hillPath` on the Conductor Ring only (`packages/shared/src/arcade.ts`)                                                                                                                                                                             |
| R6  | **A foe who is the player's own champion**, in its default look                      | ch3 S2; the finale's stage 3 (in a Spire room)                                                                       | `StoryFoe.champion` is a fixed champion. Suggested: `champion: "you"`, turned into the pick when the room is seated                                                                                                                                                       |
| R7  | **Echo Captains in a team fight**: captain strength and size, no borrowed move       | ch7 T6 (two)                                                                                                         | Only an elite stage has a captain, exactly one, who must borrow a move (`room-plan.ts`)                                                                                                                                                                                   |
| R8  | **The medley room**, "The Octave" (`kind: "medley"`)                                 | the finale's stage 4                                                                                                 | No stage kind for it. Seven notes on seven spots, each a raid's own move, a miss replays its note, nothing hurts. Numbers in [finale.md](finale.md), "Build list" and section 8                                                                                           |
| R9  | **First Tussle's room** (`kind: "first-tussle"`), with Fawnfare's one move           | the finale's stage 5                                                                                                 | No stage kind, and Fawnfare has a rig but no behavior. It can't fall, you can't lose, the clock stops when its headbutt lands. Then the room waits, with no limit, until the player's bump back sounds the note: that is the win. Numbers in [finale.md](finale.md)       |
| R10 | **A stage with no Encore** (`encore: null`)                                          | the finale's five                                                                                                    | `StoryStage.encore` is a bot level, always. The server's start check, the results and the Journey must take null as "none"                                                                                                                                                |
| R11 | **A stage's own opening, for a player who skipped its comic** (or replays the stage) | the finale's five; chapter 1's T1 (Wombolder's first line)                                                           | The comic reports `skipped` (`comic-screen.ts`), and nothing reads it for the stage after. A few of the comic's own lines over the room, before its clock starts; two of the finale's hold one choice, which rings the bell. [finale.md](finale.md), section 7            |

Already on main, so not on the list: Ultimate Overload on any court with
only its ×4 charge, and beside a second rule (ch4 T2, ch7 T2: the plan's
mutators are the stage's own); Meteor Mayhem on Sandstorm Canyon (ch6 T2);
Crown Hill's hint; `rounds-on-circle` with Crown Chase (it reads
`crownZone.holdSeconds`, 18 s there); fighter roulette with bots.

One trap: a foe named only by its Spire role on a **court** takes zone 1's
champions (`storyRoomPlan`: the zone is 1 unless the place is a Spire
zone). Chapters 2–7 therefore name every foe on a court.

## 2. Star goals

| #   | Suggested goal                                                                   | Meaning                                                                                                                                             | Used by                                                                                                                                                  |
| --- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | `hazard-hits`, `hazard-on-enemy` (on main), counting the **court's** hazards too | Today only a meteor counts (`StoryArcadeArena.meteorStrike`). A pond surge, a burner and a rail hit in `Arena.stepArena`, with no one credited      | ch2 T1 (ponds), ch3 T4 and ch7 T4 (rails), ch4 T4 (burners)                                                                                              |
| G2  | `skill-hits { skill, most, inRound? }`                                           | Hit by that ability at most this many times, in the stage or in a round you win                                                                     | ch3 T1 (`ghostfire`), ch4 T1 (`full-moon`), ch4 T5 (`third-eye-ray`), ch5 T1 (`eyespot-flash`), ch5 T6 (`focus-shot`), ch6 T1 and S2 (`chestnut-mortar`) |
| G3  | `bank-gems { times, kept? }`                                                     | Bank this many gems yourself in one round; `kept`: without one knocked loose                                                                        | ch2 T2, ch6 T4                                                                                                                                           |
| G4  | `orbs-taken { times, inRound? }`                                                 | Pick up this many orbs                                                                                                                              | ch2 S2, ch5 T4                                                                                                                                           |
| G5  | `no-dash { inRound? }`                                                           | Win the stage, or a round, without a dash                                                                                                           | ch3 T5, ch5 T5                                                                                                                                           |
| G6  | `answer-borrowed { times }`                                                      | Give the captain's borrowed move its own answer: a bubble popped, a mark cancelled beside an ally, the captain hit within 2 s of its dive's landing | ch2 T5, ch6 T7, ch7 T5                                                                                                                                   |
| G7  | `kos-within { kos, seconds }`                                                    | This many foes go down within this many seconds of each other, by anyone on your side                                                               | ch7 T6, T7, S2                                                                                                                                           |
| G8  | `round-elements { times }`                                                       | Win rounds as fighters of this many elements                                                                                                        | ch3 T2 (roulette)                                                                                                                                        |
| G9  | `escort-above { health }`                                                        | The escort never drops below this share of its health                                                                                               | ch4 T7, the finale's stage 3                                                                                                                             |
| G10 | `keeper-feat`                                                                    | The raid's own feat (`RaidArena.feat()`, on main for every Keeper)                                                                                  | T8 of chapters 3, 4 and 6 (no copy hit; a dream solved with no wrong rune; three quick groundings)                                                       |
| G11 | `first-try`                                                                      | The story phase won at its first go (`raid.story.tries`, already counted on main)                                                                   | T8 of chapters 2, 5 and 7                                                                                                                                |

The finale adds two of its own ([finale.md](finale.md), section 8):

| #   | Suggested goal          | Meaning                                                                                                                | Used by              |
| --- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- |
| G12 | `notes-missed { most }` | At most this many notes missed in the Octave                                                                           | the finale's stage 4 |
| G13 | `bump-back { seconds }` | A basic of yours lands on Fawnfare within this long of its headbutt landing, before or after, judged by when you swung | the finale's stage 5 |

`pillars` (on main) needs no new code to count in every chapter: each raid
already counts its own signature there for each raider (Tidelotl stranded by
your ripple, a lantern relit, a rune stepped, a beam relayed, a brazier
lit, a polarity mark cancelled). It needs **its words**: the goal reads
"Bait the charge into {n} pillars" (`story.goal.pillars`), which is
Cragmuff's alone. One line per Keeper, by the chapter's `keeper`.

Every new goal needs its words in six languages
(`apps/client/src/story/story-goal-words.ts`, `i18n/areas/story/`).

## 3. The Keepers

`keeperBuilt` is true for Cragmuff alone. Each Keeper needs its row in
`KEEPER_PHASES`, `KEEPER_HINTS` and `KEEPER_CUES`
(`apps/server/src/story/story-keeper.ts`) and its lines in `STORY_LINES`.

| Ch. | Raid id       | Phase           | Built from the raid's own                         | New in it                                                                          |
| --- | ------------- | --------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 2   | `tidewyrm`    | Nobody Leaves   | Bubble Prison, bubble volleys, High Tide, islands | A prison whose nine pips are split three to a raider, and that drifts to a line    |
| 3   | `gloomshade`  | Lights On       | lanterns, copies, the true shadow                 | A lantern you carry, copies that knock it away, standing still beside the real one |
| 4   | `somnara`     | Its Dream       | the dream, runes, Quiet Zone                      | A path of runes walked with your allies behind you                                 |
| 5   | `prismatail`  | Gray Is a Color | the relay, mirrors, Glare                         | A relay handed from friend to friend onto the glass                                |
| 6   | `emberwing`   | A Place to Land | braziers, dives, Heat Marks                       | Three rings held at once, one person each                                          |
| 7   | `storm-twins` | One Beat        | the ribbon (Link Beam), both twins' health        | A strike on each twin in the same moment, on a beat, three times                   |

Shared by all six, and best built once, before chapter 2:

- **A phase that can be lost and starts again from its own beginning**,
  with an ally's line, and an easier setting after the third miss. Chapter
  1's phase ("Hold the Mountain") can't be lost.
- **The player can't go down in a phase**: health stops at 1. I found no
  floor for a raider on main; only the Keeper's own health is held
  (`RaidArena.damageLimit`).
- **A progress bar for a phase** in the raid HUD (pips, or a count), beside
  the title's state word (`{title} · HOLDING`).

## 4. The comic

Read in `apps/client/src/story/comic/` (`comic-types.ts`,
`comic-backdrops.ts`, `comic-sounds.ts`) and `animation/controller.ts`.

| #   | Missing                                                                                      | Used by                                                                                                                      |
| --- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| C1  | **A Keeper in a panel** (`ComicCast` is a champion or "you")                                 | Every chapter's T8, ending and cliffhanger. Chapter 1's closing pages need Cragmuff too                                      |
| C2  | **The small residents** (pets in Shop looks) in a panel, and as speakers                     | Every chapter                                                                                                                |
| C3  | **Fawnfare in a panel**                                                                      | The finale. Its rig is on main (`story/fawnfare/`), the comic doesn't draw it                                                |
| C4  | **`sit`**, a champion sitting on the ground                                                  | Every chapter's quiet beat (`AnimationState` has none)                                                                       |
| C5  | **Backdrops**: only the Vale and two plain ones exist                                        | Each chapter's build list names its own, three or four each                                                                  |
| C6  | **Translated lettering**: `ComicSound.text` is the same in every language                    | The Keepers' notes (**DO**/**ĐÔ**, **RE**/**RÊ**, **SOL**/**SON**, **TI**/**SI**) in every chapter; Tidelotl's decrees (ch2) |
| C7  | **A still from another chapter's comic** as a panel, with a caption                          | The "Previously" panel that opens chapters 2–7 and the finale                                                                |
| C8  | **Sound cues** past the eight on main (hum, sour, breeze, snore, burst, patter, pop, turn)   | Each chapter's build list names its own. All need the hunted **mm~**, from chapter 4 on                                      |
| C9  | **A comic whose color changes at a page** (`Comic.element` is one color for the whole comic) | The finale: no color until **DO!**, then Nature's green                                                                      |

## Order

By the first chapter that needs each: R1, R2, R3, G1, G3, G4, G6, G11, the
shared phase rules and C1, C2, C4, C6, C7 (chapter 2); R6, G2, G5, G8, G10
(chapter 3); R4, G9 (chapter 4); R5 (chapter 6); R7, G7 (chapter 7); R8, R9, R10, R11, G12, G13, C3, C9 (the finale).
