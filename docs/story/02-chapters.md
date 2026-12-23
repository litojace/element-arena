# Story mode: the chapters

Seven chapters in the Spire's order, then a finale. Read
[01-world-bible.md](01-world-bible.md) first. Chapter 1 is written out in
full in [03-chapter-1.md](03-chapter-1.md); the others are outlines here,
and each is written out in full from
[07-chapter-template.md](07-chapter-template.md), which is the shape
03-chapter-1.md follows.

Second pass, 18 Dec 2026 (after the review, [06-review.md](06-review.md)).
The lead took the review's top five; what changed, and why:

- **No two chapters play alike.** Each chapter takes its own mix of the
  match rules the game already has, and no rule is used in more than two
  chapters (the budget below). "Hold the hill" is down from seven stages
  to two, "protect" from six to two. At most two stages a chapter are one
  on one: the hello and the partner.
- **Seven story phases, seven different moves.** Chapter 1 keeps "walk in
  and stand with it" as the story's signature, and it is the only one that
  can't be lost. Every later Keeper's story phase asks for something else
  (rescue, carry, lead, relay, split up, keep time), under pressure, and
  can be failed and retried at once. The finale's Octave is now under a
  minute.
- **The twist is hidden, and the story has a hunt.** From chapter 4 the
  party believes something out there is a **wrong note** (vi: nốt sai)
  that has to be found and silenced, and the player leads the hunt. The
  finale shows it is Fawnfare, a newborn who is frightened of them. The
  clues that gave it away (green, newborn, a green light under the Spire)
  are gone from the chapters' lines.
- **The Keeper stage has its own party rule.** The boss is tuned to the
  one person playing, and the two allies are companions it targets less
  ([04-systems.md](04-systems.md), section 3a).
- **Chapters ship as a stage list first.** A chapter reaches players as
  stages on the world map with its comic; the walkable region follows
  later, once players have tried the stages ([04-systems.md](04-systems.md),
  "Order").

Nothing the owner decided has changed: you play as yourself, the tone,
the names, the coins, the prize, the color, level 7.

## The shape every chapter shares

**Two forms, one chapter.** A chapter is written once and plays in two
forms, from the same data:

1. **The stage list** (ships first, chapter 1 before anything else): the
   world map opens the chapter's card, and its eight stages are a trail of
   stops on it, in order, with the comic's panels between them. The two
   side stages open after a named trail stage.
2. **The region** (later, when the walk kit is built: 04-systems.md,
   steps 9 to 11): the same stages, entered by walking a map no bigger
   than the Plaza (2700 × 1700 world px), with the main quests that lead to
   each stage, four side quests, eight collectibles and the residents.

So every chapter document says, for each stage, both where its door is in
the region and which stage it follows in the list. Side quests'
errands and the collectibles exist only in the region form; their rewards
wait for it (paid once, whenever the player gets there).

**Eight starred stages** (trimmed from ten: chapter 1 on 21 Dec, chapters
2–7 on 22 Dec, for the story review "The Eighth Note"): six or seven on the
main trail and one or two side stages. Every stage is a real fight on the
game server against bots, Echoes or the Keeper, with existing kits and
existing courts: no new court art. The slots are not a fixed template.
What every chapter keeps:

| Slot   | Always                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------- |
| T1     | **The hello:** a duel with one of the chapter's champions. Here a tussle is how you say hi                    |
| T8     | **The Keeper:** its raid, solo with two champion allies, then its story phase                                 |
| one of | **The lesson stage:** an earlier stage that teaches, in small, the move the Keeper's story phase will ask for |
| T2–T7  | Free, within the budget: waves, a 2v2 beside a champion, a free-for-all, an elite, a rule from the list       |
| S1, S2 | Free, within the budget; each is what its side quest is about                                                 |

A cut stage's id is never used again (`c2-t6` doesn't exist): no player
sees an id, and the game numbers stages by their place on the trail. At
most two stages a chapter are one on one; a second duel (chapters 4 and 5)
is there only because its star asks a different question from the first's.
**No champion is a named foe in more than half of a chapter's stages.** A
free-for-all (`ffa`, three or four fighters) or a 2v2 is not one on one.

**The kinds of stage, all on today's code:**

| Kind     | What it is                                                  | Built on (origin/main)                                                                                                           |
| -------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `duel`   | You against one bot                                         | `Arena` + `BotBrain` (`apps/server/src/bot.ts`)                                                                                  |
| `teams`  | 2v2, a champion beside you (a bot ally)                     | `Arena` in `teams`, bots in the seats                                                                                            |
| `ffa`    | Free-for-all, three or four fighters (`MODE_MIN.ffa` is 3)  | `Arena` in `ffa`, as the searched Free-for-all fills it                                                                          |
| `waves`  | Off-key Echoes in waves                                     | the Spire's waves (`SpireRules`, `apps/server/src/spire.ts`), in a Spire room with a story floor list (04-systems.md, section 3) |
| `elite`  | An Echo Captain with its escorts, borrowing one Keeper move | the Spire's elite floor (`SPIRE_ELITE_MECHANICS`: eruption, bubbles, hands, stars, lances, dive, polarity)                       |
| `keeper` | The raid, then the story phase                              | `RaidArena`, a new `story` variant beside `ascendant`                                                                            |

Any kind can carry one or two rules from the list below.

Off-key Echoes (vi: Echo lệch tông) are the story's ordinary opponents:
when the Hum wobbles, Echoes shake loose from the Spire and wander,
copying champions and causing small trouble. Tussling one rings it back in
tune and it pops like a soap bubble. Nobody is hurt, the Spire's "shadow
copies of the champions" stay what the game says they are, and the story
gets waves without inventing monsters.

**Stars.** Each stage has three, kept as you earn them (they need not come
from one run):

1. clear it;
2. a skill goal (under a par time, or finish above half health, or nobody
   down);
3. a story goal, particular to the stage ("without your ultimate", "never
   hit a copy", "with a champion of this element").

Twenty-four stars a chapter; chests at 6, 12, 18 and 24, as chapter 1's
on main (`chapters/c1.ts`): comic stickers, the frame, shards, and the
Keeper's knockout finish ([05-rewards.md](05-rewards.md)). The Keeper itself
gives the title, the stamp, its note to sound in the Plaza, and a small
Keeper that moves into your den.

**Encore** (new, from the review's point 6). Once a stage has its third
star, its **Encore** opens: the same stage with every bot at Hard and the
Keeper at its story Encore setting (04-systems.md, section 3a). No coins,
no XP beyond a replay's: only things others see. A chapter's eight Encores
put a ring round its stamp; all fifty-six put the title **Perfect Pitch**
(vi, working: Cảm Âm Tuyệt Đối) and the frame **Encore** (Legendary) on
the player card. The finale has no Encore: its last stage can't be made
hard, by design.

**Difficulty.** A first clear has to be within a new player's reach; the
second and third stars, and then the Encores, are where skilled players
(the owner's players, 30 Nov) find their fight. Bots: Easy in chapter 1's
first stages, Normal through most of the story, Hard for the partner
stages from chapter 5 and for third-star pars. These are starting points:
each chapter is measured with the balance bots before it ships (CLAUDE.md,
"Balancing champions and skills"). Each region's card shows a recommended
level (not a lock: the story opens at level 7 for everyone).

**Each chapter ends on its note.** The last panel letters the Keeper's
note as it rings true again: DO, RE, MI, FA, SOL, LA, TI (vi: ĐÔ, RÊ, MI,
FA, SON, LA, SI). Nobody in the story remarks on it. After chapter 7 the
scale hangs on TI, and the finale's last lettering is the note that
finishes it: **DO!** (vi: **ĐÔ!**). The review (point 13) is right that
"Đồ" alone reads as the start of name-calling and "Đố" as a dare; "Đô" is
how the note is written in Vietnamese music. The owner reads Vietnamese
and can overrule it.

**"Previously"** (the story review "The Eighth Note", 21 Dec). Every
chapter after the first opens on one panel before its first stage: the
last chapter's cliffhanger frame, still, with a caption in the narrator's
voice saying what happened and what is open, at most 80 characters (for
chapter 2: "Last time: a mountain sat down. Then the well filled with the
sea."; vi: "Lần trước: một ngọn núi ngồi xuống. Rồi giếng đầy nước biển.").
It is skippable like any panel, and the Notebook's "Clues" page keeps the
rest.

**The Plaza changes, and then it worries.** After each chapter the Plaza's
fountain gets that Keeper's jet back in its color, and a traveller from
the region turns up among the townsfolk. From chapter 4 the wobble reaches
home as well (below, "The hunt").

## The rule budget

The game's match rules (`MUTATORS`, `packages/shared/src/index.ts`, ten
on origin/main `d774f6f`), its three arcade events (`ARCADE_EVENTS`,
`packages/shared/src/arcade.ts`) and the two rules the story adds. **No
rule is used in more than two chapters' stages** (the finale counts as a
chapter). Checked again after the trim, 22 Dec: no cut stage left a rule
over its two, and Quick match is down to one. A chapter document that wants another rule swaps one out of
this table in the same change.

| Rule                        | Exists today? (origin/main)                                                                                                                         | Used in                                         |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| No ultimate (`no-ult`)      | **No.** A new rule                                                                                                                                  | ch1 T2 "Don't wake the mountain"; ch3 T5 "Hush" |
| Rockfall / ember rain       | Meteor Mayhem (`ArcadeArena.tick`: every 3.2 s, 1.3 s warning)                                                                                      | ch1 T5; ch6 T2                                  |
| Hold the hill               | Crown Hill (`crown`: centre circle, 12 s); Crown Chase (moving every 15 s, 18 s)                                                                    | ch1 T7 (Crown Hill); ch6 T5 (Crown Chase)       |
| Protect (`escort`)          | **No.** A new rule: one more body on your team that enemies target and you keep alive                                                               | ch4 T7 the mortar; finale 3 Fawnfare            |
| Orb Rush (`rush`)           | Yes: "Grab gems and carry them to your goal; bank 5 to win the round"                                                                               | ch2 T2 pearls; ch6 T4 embers                    |
| Fighter roulette (`random`) | Yes: a random fighter each round                                                                                                                    | ch3 T2 "Which one am I?"; ch5 S2 costume change |
| Double time (`speed`)       | Yes: everyone runs 60% faster                                                                                                                       | ch2 T3 the current; ch7 T2 the surge            |
| Ultimates 4× (Overload)     | Ultimate Overload (`chargeUlt` × 4); a stage takes the ×4 charge only, not the event's quick rounds and orb rain, so those rules' counts don't move | ch4 T2 a dream; ch7 T2 the surge                |
| Glass cannon (`glass`)      | Yes: every hit deals 50% more                                                                                                                       | ch5 T2 the Glare; finale 2 "Down"               |
| Giants (`giants`)           | Yes: looks only                                                                                                                                     | ch4 T4 a dream; ch7 S2 the big screen           |
| Turbo (`turbo`)             | Yes: skills twice as fast, ultimates 50% faster                                                                                                     | ch4 S1; ch7 T4                                  |
| Orb rain (`orbs`)           | Yes: orbs twice as often                                                                                                                            | ch2 S2; ch5 T4                                  |
| Quick match (`quick`)       | Yes: first to 2                                                                                                                                     | ch2 T1 (Tidefin insists)                        |
| Calm court (`calm`)         | Yes, but it forces the Bamboo Dojo                                                                                                                  | not used                                        |

**Rounds are the stage's own setting, outside the budget** (the lead's
decision, 18 Dec). "First to two rounds" or "first to three" is set per
stage (the stage row's `rounds`), as chapter 1's T1, T2, T4 and T5 do; it
is not Quick match and doesn't count against Quick match's two uses. Quick
match is counted only where a chapter names it as its rule (chapter 2's
T1).

Three facts about these rules on origin/main shape the build
([04-systems.md](04-systems.md), section 3):

- **Bots don't play the objectives.** `bot.ts` has no code for Orb Rush's
  gems or Crown Hill's circle; only `ArcadeArena.botInput` walks bots to
  Crown Chase's moving hill. A story stage with Orb Rush or Crown Hill
  needs a small objective hint for its bots (enemies and allies), or the
  bots fight and the player banks every gem alone.
- **The arcade rules live on the Conductor Ring.** `ArcadeArena.start`
  forces that court, Crown Chase's four points are its coordinates, and
  meteors land in its box. On another court each needs its hill path and
  meteor box as court data.
- **The match rules work on any court** (`Arena.rule()`), and Fighter
  roulette already plays with bots (the searched roulette, `FILL_MATCH`).
- **Waves stages run in Spire rooms, on the Spire's zone court** (as
  chapters 2 and 4 place them). A rule there is read the same way: Orb
  rain in a Spire room (chapter 2's S2) should halve the orb timer, since
  `Arena.orbInterval` and the first orb read `rule("orbs")` and the raid's
  `stepOrbs` calls the Arena's (read in the code on origin/main, not run).

## The Keepers' story phases: seven moves

Each phase starts when the Keeper's health reaches 5% (damage stops there,
as it stops at each raid chapter's line). Each is built from that raid's
own mechanic, turned round. Chapter 1's can't be lost. Every other one
can be failed, and then starts again at once from the phase's own start
(never the fight's), with a line from an ally; after a third miss the
game makes it easier (more time, a slower hazard), so a new player always
gets through.

| Ch. | Phase             | The move           | What pushes back                                     | How it is lost                                | Built from (the raid's own)                     |
| --- | ----------------- | ------------------ | ---------------------------------------------------- | --------------------------------------------- | ----------------------------------------------- |
| 1   | Hold the Mountain | **stand with it**  | nothing                                              | it can't be                                   | the Shared Meteor, on the boss                  |
| 2   | Nobody Leaves     | **rescue**         | bubble volleys; the boss's own bubble drifting out   | its bubble reaches the reef line              | bubbles and the rescue; the islands             |
| 3   | Lights On         | **carry**          | copies that knock the lantern out of your hands      | the lantern goes out on the ground            | lantern light; Orb Rush's carry and knock-loose |
| 4   | Its Dream         | **lead**           | nightmare Echoes; a timer                            | a wrong rune, or time out                     | the Dreamer's runes                             |
| 5   | Gray Is a Color   | **relay, in time** | the Glare pulsing: look away or drop the beam        | the beam breaks before it reaches the wall    | the sunbeam relay and the Glare                 |
| 6   | A Place to Land   | **split up**       | ember rain and a gale, each of you alone in a ring   | any ring empty for 3 s: the braziers gutter   | the three braziers at once                      |
| 7   | One Beat          | **keep time**      | the twins' surges, a swing that grows with each miss | the swing grows too wide and the ribbon snaps | the twins' shared health and polarity           |

## The hunt (the story's spine)

The review's point 4: the twist was told too early, and nothing was at
stake. The story now runs in two halves.

**Chapters 1–3: a Keeper at a time.** Each Keeper's trouble is its own,
and each has its own fear (not every one thinks "I'm the wrong note"):
Cragmuff holds the mountain still; Tidelotl blames the party ("You lot and
your tussling shook my sea"); Inkpurr can't tell which copy is itself.
Each chapter's clue says only that the trouble is **not this Keeper**,
and points nowhere: where it is waits for chapter 6, and is said there
once (the story review "The Eighth Note", point 2: chapter 1 used to say
"under", and chapters 6 and 7 said it again, so the player knew the
place six chapters early and heard it three times).

**One Keeper is half right** (the review's point 4): Tidelotl. "You lot
and your tussling shook my sea" is wrong about the sea and right about
the tussling: every tussle rings in the Spire and leaves an Echo, and the
more the Hum wobbles, the more of them shake loose. Chapter 2 shows it
once, after T5: the party's tussle on the flats pops one Echo and shakes
two more loose, and Tidelotl says "See?" (vi: "Thấy chưa?"). Nobody
answers. The finale's stage 3 pays it: the Echoes that come for Fawnfare
are the ones the whole season of tussling shook loose. So the player
can't just follow whoever spoke last: the loudest Keeper had a point.

**Chapter 4, the turn.** Snoozaku has eaten a dream that is nobody's:
loud, wrong, and it hid when it was chewed. The party decides, reasonably,
that something out there is making the Hum wrong: **the wrong note**
(vi: **nốt sai**). It must be found and silenced (vi: dập tắt). Tidefin
and Wombolder want to fight it; Cindrake will, when it is met. Mystowl,
who foresaw it, says nothing at all, which is the one clue that isn't
spoken.

**Chapters 4–7: the hunt, and it gets worse.** Each Keeper put right buys
time; it doesn't fix the Hum:

| After     | What the player sees (all drawn on the client from their own progress)                      |
| --------- | ------------------------------------------------------------------------------------------- |
| chapter 4 | The Plaza's fountain sputters: every jet dips at once, every half minute                    |
| chapter 5 | An off-key Echo wanders the Plaza's edge, and pops when you walk up to it                   |
| chapter 6 | The Spire on the world map flickers; the finale's region shows a "?" in no Keeper's color   |
| chapter 7 | The fountain stops for a beat each minute, and the Plaza's townsfolk look down when it does |

**The hunted** (the review's point 4: chapters 3–6 had no one pushing
back, so the hunt itself is the antagonist). From chapter 4, each chapter
has one beat the player sees and the party doesn't: a small cream
**mm~** in a panel's corner that goes quiet when the party walks in
(chapter 4, the Nest), then shorter and higher each chapter, a frightened
hum (chapter 5, under the Shade's bench; chapter 6, inside the Wish Wall;
chapter 7, from the tram's rails, cut off when Wombolder says "We find
it"). Each is one lettered sound on an existing panel, no new art, and
never green or called new. Dramatic irony is the point: the title and the
solfège already hint at an eighth note, and the player hears it hide
while the party sharpens its plan. The newborn's own short vignettes
(a panel each, chapters 2–7) are written in each chapter's comic as **"In
the dark"**: one black frame after the Keeper's note, with nothing in it
but a small cream **mm~** and no words, so it costs no art and no
translation. It tries the note it has just heard, and gets it a little
wrong. In chapters 2 and 3 it is only curious; from chapter 4, when the
party has said "we find it" (there the frame comes right after the
naming, not after the note), it breaks off, holds its breath, and by
chapter 6 it only listens. In chapter 7 it answers, and that is the
cliffhanger.

Each clue from chapter 4 on fits "the culprit" reading and points at a
place, not a creature:

| Ch. | The clue (one line, said once)                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Cragmuff: "It's not me. It was never me."                                                                                                          |
| 2   | Tidelotl: "It's not from the sea. The sea would've told me."                                                                                       |
| 3   | Inkpurr's copies, in chorus: "Whatever it is, it hides better than us. And we're very good."                                                       |
| 4   | Snoozaku: "A dream that's nobody's. Loud. Wrong. It hid when I chewed." The hunt starts                                                            |
| 5   | Prismell: "I turned my light on it, darling, and it went quiet. Something that hides from a spotlight is up to no good."                           |
| 6   | Lumiwick, who knows more than it says: "I saw where it hides. I'm not telling you. You'll snuff it." Then, at the end: "…Under where you started." |
| 7   | Fizz: "We're the last note, and something keeps answering us. Off." Crackle: "…Then we go back."                                                   |

What is left for hindsight, and nothing more: Pangrove's sprout leaning
east in chapter 1, Acorn humming one note at the dry well, Mossloth
saying "Things grow." once in chapter 2, and Sproutlings humming as they
always have. None of them is green on the page or called new. The World
Notebook keeps every clue on a "Clues" page, so a replay shows the story
was fair.

**The finale.** The party goes down to silence the wrong note, with the
player in front. At the bottom is Fawnfare, hooves over its mouth, who
thinks they have come to make it stop. They have.

## The mystery thread

The owner (18 Dec, 11:25 AM PT): the story should make players "keep
wanting to play to see where it goes". So every chapter ends on a
cliffhanger, and the cliffhanger's question is answered in the next
chapter, while a few longer questions run under the whole season.

**Short loops** (asked by one chapter's cliffhanger, answered early in the
next): who sent the royal order (ch1 → ch2: Tidelotl); why the lanterns
went out (ch2 → ch3: Inkpurr); why everyone falls asleep (ch3 → ch4:
Snoozaku); where to start looking (ch4 → ch5: Prismell saw it hide); who
sees everything from up there (ch5 → ch6: Lumiwick); the storm (ch6 → ch7:
the Twins); what is down there (ch7 → the finale).

**Long questions**, opened and closed:

| #   | The question, as the player feels it          | Opens                                          | Kept alive                                            | Answered                                                                   |
| --- | --------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------- |
| M1  | Why has the Hum gone wrong?                   | ch1, panel 5 ("The Hum's gone wonky")          | every chapter                                         | finale: nothing was broken; the scale was one note short                   |
| M2  | Where is it coming from?                      | ch1: "It's not me"; the cliffhanger's hum      | ch4's dream "nobody's"; ch6 "Under where you started" | ch7: "…Then we go back."; the finale's stage 3 shows it                    |
| M3  | Who is "the gardener" who fixed it last time? | ch2's cliffhanger (Terradon's bottle)          | ch2 Mossloth asleep: "Things grow."                   | finale: Mossloth planted a seed, and forgot                                |
| M4  | What does Mystowl know?                       | ch3's cliffhanger ("Not yet.")                 | ch4's turn: it looks at its tea and says nothing      | finale: "I didn't say. You wouldn't have listened. You're listening now."  |
| M5  | What is the wrong note?                       | ch4's turn and cliffhanger                     | ch5–7: it hides, a Keeper protects it                 | finale, stage 3: Fawnfare, terrified of the party                          |
| M6  | Why won't Lumiwick let them snuff it?         | ch6's cliffhanger ("Don't let them snuff it.") | ch7: Cindrake walking ahead                           | finale: a lantern that feared going out knew a small light when it saw one |
| M7  | Why does Acorn hum just one note?             | ch1, panel 8 (never asked aloud)               | Sproutlings humming, as they always have              | after the story: every Sproutling's hum is in tune (hindsight, never told) |

**The climb.** Chapters 1–3, a Keeper's trouble at a time, each bigger
than the last (a road, a sea, a whole garden that can't find itself);
chapter 4 the turn, the hunt begins and it reaches home; chapters 5–7 the
hunt closes in while it starts to look less right (the Plaza falters, a
Keeper refuses to help, the scale won't finish); the finale, the hunt
reaches the bottom, and the player has been leading it.

**Each chapter has its own moment** (its page, below), something seen,
not said, and different every time: walking into a circle, popping a king,
not hitting a copy, stepping on mochi, a gray rainbow, a landing in a
tail, three strikes at once, a baby's headbutt.

## Pacing: no energy

**The owner's decision** (18 Dec, about 11:30 AM PT, as the lead relayed:
"Ok ko thêm năng lượng, làm theo đề xuất"):

- **No energy system.** Nothing in the story waits on a timer, a refill
  or a ticket. A player with an evening can play a whole chapter.
- **The pace is the releases.** Chapters come out one at a time, a few
  weeks apart, as each passes Apple's review (04-systems.md, section 0.5).
  The next chapter's release date is announced in the game when it is set:
  on the next-chapter card after a cliffhanger and on the world map
  ("Chapter 3 · out next Friday"; vi "Chương 3 · ra thứ Sáu tuần sau").
- **What brings players back:** the cliffhanger at each chapter's end,
  the Encores (titles and frames only), and each chapter's one-time
  rewards.
- **In reserve, not built:** the next chapter opens one Pacific day after
  the one before it is cleared, switched on only if players run out of
  story too fast once several chapters are out (05-rewards.md, "Pacing").

Why: the story is a fixed amount of content that pays once, so there is
nothing to ration; an energy gate would stop a player exactly when a
cliffhanger has made them want more, which is the feeling the owner asked
for. The weeks between releases already set the pace.

## Story stages vs the daily missions

A story stage is filed with its own match kind, not as a bot match: it
counts for the missions' "play", "skill uses" and "ultimates" goals and
never for "win against bots" or "beat a Hard bot"
([04-systems.md](04-systems.md), section 3; the review's point 17).

---

## Chapter 1 · Earth · "A Mountain Doesn't Ask"

vi: "Núi Thì Không Nhờ Ai" · Keeper: Cragmuff · full detail in
[03-chapter-1.md](03-chapter-1.md)

- **Region: Stonewool Vale** (vi: Thung Lũng Len Đá). A dusty valley under
  the Raid Coliseum, drawn from what the Coliseum's art already puts
  outside its walls: "a dusty plain with a gladiators' camp, ruined
  columns, faceted rocks and amber crystals" (`world-art/coliseum.ts`).
  Areas: the Trail's end, **Pillarfoot** village, the Old Columns, the
  Amber Dig, the Gladiators' Camp, the Coliseum Gate.
- **Leads:** Wombolder (arc), Terradon; Pangrove passes through.
- **Trouble:** rockfalls block the road, the Coliseum's gates are shut, and
  Cragmuff charges anyone who comes close.
- **The Keeper's fear:** that the mountain will shake apart if it lets go.
- **Arc.** Wombolder means to dig straight to Cragmuff and headbutt sense
  into it. Each plan is "bulldoze", and each bounces off. Terradon naps
  through most of it and wakes with the one useful thing: Cragmuff isn't
  attacking, it is holding. After the tussle, the quiet beat: Wombolder
  sits down and leans on the same wall.
- **Stages.**

| #   | Stage                   | Kind   | Rule                | Court                    |
| --- | ----------------------- | ------ | ------------------- | ------------------------ |
| T1  | Hi.                     | duel   | none                | Sandstorm Canyon         |
| T2  | Don't Wake the Mountain | ffa    | **no ultimate**     | Crystal Hollow           |
| T3  | Echoes in the Columns   | waves  | none                | the Spire's zone 1 court |
| T4  | Old Hands               | teams  | beside Terradon     | Sandstorm Canyon         |
| T5  | Rockfall Run (lesson)   | teams  | **rockfall**        | Sandstorm Canyon         |
| T7  | Knock                   | ffa    | **Crown Hill**      | the Spire's zone 1 court |
| T8  | A Mountain Doesn't Ask  | keeper | the `story` variant | Raid Coliseum            |
| S2  | The Undefeated Rump     | elite  | eruptions           | the Spire's zone 1 court |

Eight stages, not ten: T6 and S1 were cut in the trim (the story review
"The Eighth Note"; LEAD's OK, 21 Dec), and the rest keep their ids
([03-chapter-1.md](03-chapter-1.md), "The chapter as a stage list").
Chapters 2–7 were trimmed the same way on 22 Dec; each chapter's document
says what was cut and why ("The trim").

- **Lesson:** T5. Rocks fall on everyone; lead the Echo under one. It is
  the Shared Meteor's lesson from the other side: put the weight where it
  belongs.
- **Story phase: "Hold the Mountain"** (stand with it; the signature). All
  fight you have gathered under Shared Meteors to split them, as the raid
  teaches. At the end Cragmuff stops attacking, turns its back and braces
  against the north wall. One last gold circle forms, far bigger than any
  before, on **Cragmuff**. Nothing tells you to. You, Wombolder and
  Terradon walk in and stand with it. The weight lands, split four ways,
  and nobody falls.
- **Moment:** the last gold circle forms on Cragmuff, nothing tells you
  to, and you walk in.
- **Rise:** from "a rock in the road" to "the ground itself is humming
  wrong, and the mountain has been holding it alone".
- **Cliffhanger** (two panels). Night. The ground hums back, once,
  wrong (where from is not said); Cragmuff's ear flicks, and it says
  nothing. Morning:
  Pillarfoot's well, dry for a hundred years, is full of seawater, and a
  bubble bobs in it with a royal seal: **"BY ROYAL ORDER: TUSSLERS KEEP
  OUT."** Who sent it is chapter 2's first answer.
- **Plaza:** the fountain's amber jet; a Pillarfoot stonemason takes up a
  bench.

## Chapter 2 · Water · "Tide's Out"

vi: "Lúc Triều Rút" · Keeper: Tidelotl

- **Region: Pearlwater Shallows** (vi: Đầm Ngọc Trai). A stilt village on
  tidal flats beside the Lagoon, from the Lagoon's art: a reef, "two sunken
  ruins", "a wreck and an anchor", and "Tidelotl's stone idol and its
  steps" (`world-art/lagoon.ts`). Areas: **Driftdock** village (boats
  parked on its roofs), the Flats (walkable only at low tide: the region's
  clock is the tide), the Wreck, the Idol Steps, the Lagoon's rim.
- **Leads:** Tidefin (arc), Glacelle; Mossloth is asleep in the marsh.
- **Trouble:** the tide comes whenever it likes, usually at tea time.
  Townsfolk drift past in bubbles. Tidelotl announces each flood as a royal
  decision.
- **The Keeper's fear, turned outward:** Tidelotl doesn't think it is the
  wrong note. It thinks you are. "You lot and your tussling shook my sea."
  Every flood is a royal decree to keep tusslers off its flats.
- **Arc.** Tidefin wants this done alone and fast, and would rather nobody
  mentioned the family resemblance. It keeps racing ahead and having to
  swim back for the party. Glacelle freezes one flood into a slide and
  becomes the town's favorite. The quiet beat: Tidelotl, stranded on an
  island, small and floppy ("It flops onto the island instead of the
  water", the raid guide's own line): "When the tide's out, everybody
  leaves." Tidefin, who always leaves first, stays: "Tide comes back. So
  do we."
- **Stages.**

| #   | Stage                       | Kind   | Rule                                                      | Court                    |
| --- | --------------------------- | ------ | --------------------------------------------------------- | ------------------------ |
| T1  | Hello, Fast                 | duel   | **Quick match** (it insists)                              | Lily Marsh               |
| T2  | Pearls Before the Tide      | teams  | **Orb Rush**, beside Glacelle                             | Lily Marsh               |
| T3  | The Current                 | waves  | **Double time** (the turning tide)                        | the Spire's zone 2 court |
| T4  | The Slide                   | ffa    | none: Glacelle and two Echoes, on ice                     | Frostbite Lake           |
| T5  | Pop! (lesson)               | elite  | bubble volleys, beside Tidefin                            | the Spire's zone 2 court |
| T8  | Tide's Out                  | keeper | the `story` variant                                       | Lagoon Court             |
| S1  | Running Late                | teams  | beside Mossloth, against Echoes of Terradon and Wombolder | Lily Marsh               |
| S2  | The Boat on the Bakery Roof | waves  | **Orb rain** (the flood washed them up)                   | the Spire's zone 2 court |

- **Lesson:** T5. The captain's bubble volleys are slow, and a hit roots
  whoever it hits ("weave between the slow bubbles or pop them: a hit roots
  you", `SPIRE_ELITE_MECHANICS.bubbles`). When Tidefin is rooted, pop the
  bubbles coming at it: getting a stuck friend free is the phase's move.
- **Story phase: "Nobody Leaves"** (rescue; not "Low Tide", which is already the name of Tidelotl's first raid chapter, `RAID_BOSS_CHAPTERS.tidewyrm` in `packages/shared/src/raid.ts`). The water drains right out.
  Tidelotl lands on the middle island, panics and bubbles everyone,
  itself included, and its own bubble starts drifting out toward the reef.
  Pop your allies out first (the rescue the raid teaches), while it keeps
  firing bubble volleys in a panic; then the three of you pop the Keeper
  out of its own bubble the same way, before it crosses the reef line.
  Lost if it crosses: the tide walks in, and the phase starts over with
  Tidefin's "Again. Faster." The island grows (the raid's Spring Tide makes
  islands bigger) until all four of you fit on it, and the tide comes back.
- **Moment:** you pop the king out of its own bubble, the way it taught
  you to pop a friend; then Tidefin, who always leaves first, sits down.
- **Rise:** the trouble is not one Keeper's any more: a second note has
  slipped, and the Keeper blames you.
- **Cliffhanger.** At the Idol Steps, the ebb leaves a brown glass
  bottle: a note Terradon wrote to itself the last time the Hum slipped, a
  hundred years ago, and dropped down Pillarfoot's well (the Vale's wells
  run to the sea, which is also how chapter 1's well filled with
  seawater). "Last time the Hum slipped, the gardener fixed it. Ask the—"
  The rest has washed off. Across the water to
  the east, the lanterns of Inkwell Gardens go out, one by one. Why is
  chapter 3's answer; who the gardener is waits for the finale.
- **Side quests** (sketch, written in full in `chapter-2.md`): the boat on
  the bakery roof; the bottles that roll into the Wreck's cellar; Mossloth's
  seedlings keep getting flooded, and it isn't worried.

## Chapter 3 · Shadow · "The One With the Shadow"

vi: "Đứa Có Bóng" · Keeper: Inkpurr

- **Region: Inkwell Gardens** (vi: Vườn Nghiên Mực). The night garden
  round the Lantern Yard, from its art: "cobbled paths, clipped hedges with
  cats' eyes, topiary, flower beds, trees, a lily pond under a stone
  bridge, a teahouse, stone lanterns and strings of paper lanterns"
  (`world-art/lantern-yard.ts`). Always night here. Areas: **Teahouse Row**,
  the Hedge Maze, the Lily Bridge, the Lantern Workshop, the Yard's gate.
  Lanterns you relight stay lit, so the map brightens as you play.
- **Leads:** Duskveil (arc), Shadopus; Mystowl knows how it ends and won't
  say.
- **Trouble:** every lantern in the gardens is out. Grinning copies of
  Inkpurr are everywhere, rearranging the hedge maze. Nobody can find their
  own front door.
- **The Keeper's fear:** it has made so many copies to hide in that it
  can't tell which one is itself.
- **Arc.** Duskveil has come to be terrifying and keeps getting "aww".
  Shadopus, who hides for fun, is first to see that Inkpurr is hiding for
  real: its copies have started to smudge. The quiet beat is the raid's
  own rule turned round: "Only the real one casts a shadow." Duskveil
  hangs its lantern beside the real one (its raid trick: "its light
  reveals it") and says: "Copies don't have one of these. You do. That's
  you."
- **Stages.**

| #   | Stage                      | Kind   | Rule                                                                             | Court                    |
| --- | -------------------------- | ------ | -------------------------------------------------------------------------------- | ------------------------ |
| T1  | Boo!                       | duel   | none                                                                             | Neon Rooftop             |
| T2  | Which One Am I?            | ffa    | **Fighter roulette**                                                             | Crystal Hollow           |
| T4  | Hide and Seek              | teams  | beside Shadopus, against Echoes of Mystowl and Lumoth                            | Neon Rooftop             |
| T5  | Hush. Teahouse Rules.      | teams  | **no ultimate**, beside Mystowl                                                  | Crystal Hollow           |
| T7  | Hands at the Gate (lesson) | elite  | grasping hands                                                                   | the Spire's zone 3 court |
| T8  | The One With the Shadow    | keeper | the `story` variant                                                              | Lantern Yard             |
| S1  | The Lamplighter            | waves  | none                                                                             | the Spire's zone 3 court |
| S2  | Left Behind                | teams  | beside Shadopus, against an Echo of **your own** champion and an Echo of Mystowl | Neon Rooftop             |

- **Lesson:** T7. The court darkens in a checkerboard and the hands close
  on the dark tiles ("step onto a lit tile before the hands close",
  `SPIRE_ELITE_MECHANICS.hands`): the light is where you are safe. In the
  phase, the only light is the one you carry.
- Fighter roulette in T2 is the chapter's theme made play: Inkpurr's copies
  swap you into a random champion each round, and the third star asks you
  to win a round as each of two elements.
- **Story phase: "Lights On"** (carry). Every lantern goes out, and the
  yard fills with copies. Duskveil's lantern is the only light, and you
  carry it (Orb Rush's carry: a big hit knocks it loose, as it knocks gems
  loose). Dropped, it dims; pick it up before it goes out. The copies try
  to knock it out of your hands; your allies keep them off you. Carry it
  through the yard: in its light, one copy casts a shadow. Lost if the
  lantern goes out on the ground (Duskveil: "I've got another. I always
  have another."). Hang it beside the real one and stand in its light
  until the count runs out (the same seconds in lantern light that cleanse
  a curse in the raid). The copies walk back into it one by one.
- **Moment:** in the dark yard full of copies, one has a shadow, and you
  don't hit it.
- **Rise:** the Keepers can't tell what's wrong even about themselves;
  something is hiding better than Inkpurr can.
- **Cliffhanger.** In the teahouse, Mystowl looks into its cup, sees
  something, and spills it. "Not yet." Then a yawn rolls in from the
  clouds to the north, and every resident falls asleep mid-sentence. The
  yawn is chapter 4's answer; what Mystowl saw waits for the finale.
- **Side quests** (sketch): the lamplighter who is afraid of the dark; the
  teahouse's guest book, signed by the same paw 40 times; a shadow that got
  left behind on a wall (it is yours: S2).

## Chapter 4 · Psychic · "What the Dream-Eater Dreams"

vi: "Thú Ăn Mơ Mơ Thấy Gì" · Keeper: Snoozaku · **the turn: the hunt
begins**

- **Region: Dozy Heights** (vi: Đỉnh Lim Dim). A town on floating stones
  in the dusk clouds round the Cloud Deck, from its art: "floating stepping
  stones, a moored airship", "sleeping sheep clouds", and "Snoozaku's nest
  of cushions and pillows under a gilded crescent" (`world-art/cloud-deck.ts`).
  Areas: **Pillow Port** (the airship dock), the Stepping Stones, the
  Observatory, the Sheep Field, the Nest. Residents are asleep where they
  stand; you wake them to talk and they doze off mid-sentence, so dialogue
  here comes in halves.
- **Leads:** Astrabun (arc), Mystowl; Auralynx meditates, the only one
  wide awake.
- **Trouble:** everyone is asleep, and dreams are leaking: two stages are
  played inside them.
- **The Keeper's fear:** that if it wakes, every nightmare it has eaten
  wakes with it.
- **Arc.** Snoozaku has been eating everyone's bad dreams so they could
  rest, and is so full of nightmares that it can't wake. Nobody asked what
  it dreams about. Astrabun hops away from every hard moment, as it has
  from the homesickness it never mentions; here it stays, and pounds mochi
  through the night. Mystowl foresaw all of it except its own nap. The
  quiet beat: "Try this. It's mochi. It doesn't mean anything. It's just
  nice."
- **The turn** (closing comic). Snoozaku, awake, can't shake one dream it
  ate: "A dream that's nobody's. Loud. Wrong. It hid when I chewed."
  Wombolder (who has come up for the mochi): "Then something's making the
  Hum wrong. We find it." Tidefin: "And we stop it." The party names it:
  the wrong note. Mystowl looks at its tea. The last panel is the Plaza's
  fountain, every jet dipping at once.
- **Stages.**

| #   | Stage                       | Kind   | Rule                                               | Court                    |
| --- | --------------------------- | ------ | -------------------------------------------------- | ------------------------ |
| T1  | Blink                       | duel   | none (Astrabun keeps blinking out of the panel)    | Toy Box                  |
| T2  | A Dream of Power            | teams  | **Ultimates 4×** (the charge only), beside Mystowl | Toy Box                  |
| T4  | A Dream of Being Big        | ffa    | **Giants**                                         | Sweet Kitchen            |
| T5  | Falling Stars (lesson)      | elite  | falling stars                                      | the Spire's zone 4 court |
| T6  | The Seer                    | duel   | none: Mystowl, who foresaw your ultimate           | Toy Box                  |
| T7  | Pound Through the Night     | waves  | **protect** the mortar while Astrabun pounds       | the Spire's zone 4 court |
| T8  | What the Dream-Eater Dreams | keeper | the `story` variant                                | Cloud Deck               |
| S1  | Five Lost Dreams            | waves  | **Turbo** (a dream where everything recharges)     | the Spire's zone 4 court |

- **Lesson:** T5. A ring of star marks falls with one star on you; read the
  ring and step out of your star's circle before it lands (the middle and
  the gaps are safe: `SPIRE_ELITE_MECHANICS.stars`). It is the Dreamer's
  job: see it first, and go first.
- **Story phase: "Its Dream"** (lead). You are the Dreamer, as one raider
  always is, but the dream is Snoozaku's own: four runes only you can see,
  and your allies step each one after you (they follow your feet, they
  don't see the runes), while nightmare Echoes crowd in. A wrong rune, or
  the dream's clock running out, and the dream folds and starts again
  (Astrabun: "Again! I'll pound louder."). The last rune's pad holds no
  strike: Astrabun's mochi is on it. Step on it. Snoozaku wakes, yawning,
  and asks if anyone else is hungry.
- **Moment:** the last rune's pad holds no strike, only Astrabun's mochi,
  and you step on it.
- **Rise:** the turn. It isn't any Keeper. Something out there is a
  wrong note, and the party sets out to silence it.
- **Cliffhanger** (the turn's comic, above): the party names the wrong
  note; the last panel is the Plaza's fountain, every jet dipping at once,
  at home, where nothing has gone wrong before. Where to start looking is
  chapter 5's answer.
- **Side quests** (sketch): return five dreams to their sleepers; the
  airship captain's logbook, each page written asleep; a sheep cloud that
  wandered off.

## Chapter 5 · Light · "Main Character"

vi: "Nhân Vật Chính" · Keeper: Prismell

- **Region: Prism Promenade** (vi: Đại Lộ Lăng Kính). A glasshouse
  boulevard leading to the Sun Atrium, from its art: "fluted Ionic columns
  under a glass roof, with potted palms, crystal statues, fountains", "a
  back wall of sunburst stained glass" (`world-art/sun-atrium.ts`). Areas:
  the Promenade (a runway, really), **Glasshouse Row**, the Mirror Garden,
  the Shade (the one dim corner, where the town naps in shifts), the
  Atrium doors. Everyone wears sunglasses. Mirrors along the way can be
  turned, and turning them is how paths are lit and secrets found.
- **Leads:** Lumoth (arc), Sunbara; Halcyra arrives fashionably late.
- **Trouble:** Prismell's Glare is on full, day and night. Nobody has
  slept. The plants have a tan.
- **The Keeper's fear** (reshaped after the review's point 11, so it is
  not Inkpurr's again): for one moment its rainbows came out gray, and it
  is terrified of being _seen_ gray. The Glare is on full so nobody can
  look closely.
- **Arc.** Lumoth, who cannot pass a lamp, can't stop flying at it. Halcyra
  provides a second main character, a vanity duel, and then respect
  between two creatures who polish crystal daily. Sunbara sits down in the
  full Glare, shuts its eyes and sunbathes: "You're very warm. It's nice."
  The party's ask, in the end, is the hard one: turn it down. The quiet
  beat is the gray rainbow, at last, thrown huge across the atrium's
  stained glass, and Lumoth: "Oh. That's the prettiest one."
- **The hunt:** the party asks Prismell about the wrong note. Its clue
  sends them on: "I turned my light on it, darling, and it went quiet.
  Something that hides from a spotlight is up to no good." After this
  chapter an off-key Echo wanders the Plaza's edge.
- **Stages.**

| #   | Stage                 | Kind   | Rule                                                             | Court                         |
| --- | --------------------- | ------ | ---------------------------------------------------------------- | ----------------------------- |
| T1  | Ooh, Shiny            | duel   | none: Lumoth, looking at something shiny                         | Bamboo Dojo                   |
| T2  | The Glare             | teams  | **Glass cannon**, beside Sunbara (who heals)                     | Lily Marsh ("at golden hour") |
| T3  | The Mirror Garden     | waves  | none: Echoes of Lumoth, one more in every wave                   | the Spire's zone 5 court      |
| T4  | Spotlight             | ffa    | **Orb rain**: Halcyra, Lumoth and an Echo all want the spotlight | Bamboo Dojo                   |
| T5  | Prism Lances (lesson) | elite  | prism lances, beside Sunbara                                     | the Spire's zone 5 court      |
| T6  | From Very Far Away    | duel   | none: Halcyra (Hard)                                             | Lily Marsh                    |
| T8  | Main Character        | keeper | the `story` variant                                              | Sun Atrium                    |
| S2  | Costume Change        | ffa    | **Fighter roulette**: a new outfit every round                   | Lily Marsh                    |

- **Lesson:** T5. Three lanes fan out from the captain, one on you:
  sidestep into a gap before they fire (`SPIRE_ELITE_MECHANICS.lances`).
  The phase asks for that timing with the beam in your hands.
- **Story phase: "Gray Is a Color"** (relay, in time). Prismell won't dim,
  so the party carries the light for it: the sunbeam goes raider to raider
  round the atrium, as in the raid, but its end is the stained-glass wall,
  not the heart. The Glare pulses (look away, as the raid teaches): face
  it while you hold the beam and you drop it. You are the last link and
  the one who has to keep time; Halcyra and Lumoth hold the first two.
  Lost if the beam breaks before it reaches the wall (Halcyra: "Missed.
  Aim, breathe, again."; "darling" is Prismell's word, 01-world-bible.md,
  "Voices"). When it lands, Prismell's light goes out of the
  beam and into the glass, and the rainbow across the wall is gray, and
  everybody loves it. The comic turns to full color for one page, and the
  color is gray.
- **Moment:** the gray rainbow thrown across the stained glass, and a
  page of the comic in color, the color gray.
- **Rise:** the wrong note hides from light, and an Echo has reached the
  Plaza.
- **Cliffhanger.** Prismell, dimmed, quietly: "Ask the one who sees
  everything from up there. It hasn't come down in weeks." Then the
  Plaza: an off-key Echo by the fountain, which pops when you walk up to
  it, and the fountain falters. Who sees everything is chapter 6's answer.
- **Side quests** (sketch): the shade-seller with nothing left to sell; a
  snail-sized fan club (Mossloth's snail sent a letter); Halcyra's lost
  monocle, which turns up in a magpie's collection of shiny things.

## Chapter 6 · Fire · "Come Down"

vi: "Xuống Đây Đi" · Keeper: Lumiwick

- **Region: Candlewax Peaks** (vi: Núi Sáp Nến). A village on the warm
  slopes under the Sky Terrace, from its art: "a volcanic field", "candle
  niches", "offering urns", "lava rivers", "obsidian spires", "wax-drip
  candle formations" (`world-art/sky-terrace.ts`). Areas: **Hearthhollow**
  village, the Wax Steps, the Chestnut Grove, the Wish Wall (where the
  lantern festival's wishes hang, unsent), the Terrace stair. Every cold
  hearth you light warms a house and opens its door.
- **Leads:** Pyranda (arc), Cindrake; Lumoth flies up at night to keep
  Lumiwick company.
- **Trouble:** Lumiwick won't come down, and without it no fire in the
  village stays lit. The soup is cold. The lantern festival is off. It
  cackles at all of this from a great height.
- **The Keeper's fear, and what it knows:** a lantern only comes down when
  it has gone out. And it has seen the wrong note from up there, and it
  won't say where, because it knows what the party means to do: snuff it.
- **Arc.** Cindrake wants to fight the sky, and then the wrong note,
  whatever it is. Pyranda, who "hides in its fluffy tail when caught",
  knows hiding when it sees it: "You're not smug. I hide in my tail. You
  hide in the sky." The quiet beat is not a hug (the review's point 4: the
  endings were all a hug or a sit): Lumiwick, landed, very small without
  the altitude: "…It didn't go out." Pyranda: "No. And look, you can go
  back up. We'll hold the string." It goes back up, on the festival's
  strings, which the whole village holds, and every cold lantern on the
  slope lights from it. The chapter ends with a Keeper leaving, on
  purpose. Before it rises, to the player, not to Cindrake: "…Under where
  you started."
- **Stages.**

| #   | Stage                       | Kind   | Rule                                                           | Court                    |
| --- | --------------------------- | ------ | -------------------------------------------------------------- | ------------------------ |
| T1  | Sorry, Sorry                | duel   | none: Pyranda apologises throughout                            | Sandstorm Canyon         |
| T2  | Ember Rain                  | teams  | **rockfall** as ember rain, beside Cindrake                    | Sandstorm Canyon         |
| T4  | Embers Home                 | teams  | **Orb Rush**: carry embers to the cold hearths, beside Pyranda | Crystal Hollow           |
| T5  | The Brazier's Ring (lesson) | ffa    | **Crown Chase**: the ring moves; you against two Echoes        | Sky Terrace              |
| T7  | Ember Dive at the Stair     | elite  | ember dive                                                     | the Spire's zone 6 court |
| T8  | Come Down                   | keeper | the `story` variant                                            | Sky Terrace              |
| S1  | Unsent Wishes               | waves  | none                                                           | the Spire's zone 6 court |
| S2  | Forty-Seven Chestnuts       | ffa    | none                                                           | Sandstorm Canyon         |

- **Lesson:** T5. Hold a ring alone while it moves: the phase gives each of
  you a ring of your own.
- **Story phase: "A Place to Land"** (split up). The whole story has asked
  you to gather; this asks you to stand apart. A gale snuffs all three
  braziers. They relight only while all three rings are held at once (the
  raid's "Light three braziers at once"), and there are three of you:
  Cindrake takes one, you take one, and Pyranda, alone and shaking, takes
  the third. Hold them through the ember rain, each of you on your own. Any
  ring empty for three seconds and the braziers gutter (Cindrake: "Again.
  I'm not even warm yet."). Lumiwick comes down slowly, of its own accord,
  and nobody strikes the open heart. It lands in Pyranda's tail, for a
  breath, and then asks to go back up.
- **Moment:** Lumiwick comes down of its own accord, and then the village
  sends it back up on its strings, every lantern lit from it.
- **Rise:** a Keeper knows where the wrong note is and won't help you
  snuff it: for the first time, the hunt looks less right.
- **Cliffhanger.** Lumiwick tells the player alone: "…Under where you
  started." Then, to Pyranda, so quietly the bubble is small: "Don't let
  them snuff it." To the north the sky goes black with the Twins' storm.
  The storm is chapter 7's answer; why Lumiwick asked waits for the
  finale.
- **Side quests** (sketch): deliver the festival's unsent wishes; 47
  chestnuts, counted (Pyranda's number in the Lobby); the blacksmith's
  forge, cold since the Hum slipped.

## Chapter 7 · Electric · "Two Hearts, One Storm"

vi: "Hai Trái Tim, Một Cơn Bão" (the Ascendant Twins' own line) ·
Keepers: the Storm Twins

- **Region: Coilworks** (vi: Xưởng Cuộn Dây). A works town round the
  Conductor Ring, from its art: "riveted steel deck plates with blue
  conductive seams", "a works floor", "tesla coils crackling at the
  corners" (`world-art/conductor-ring.ts`). Areas: **Sparkside**
  (the town), the Tram Line (stopped), the Switchyard, the Magnet Yard
  (everything metal is stuck to everything else), the Ring. Half the town
  is charged plus and half minus: switches you throw swap which doors open.
- **Leads:** Coilemur (arc), Voltkit; Auralynx listens.
- **Trouble:** the Twins are bickering. Blackouts, surges, a stopped tram.
  Voltkit is stuck to Coilemur's tail for most of the chapter.
- **The Keepers' fear:** each is sure the other is the one off-key.
- **Arc.** Theirs is the last note of seven, the one that most wants the
  note after it. Fizz wants to fix it now; Crackle wants to sleep on it.
  They pull opposite ways on the ribbon and neither will let go, in case
  it snaps. Coilemur, whose whole kit is not letting go, watches and goes
  quiet. The quiet beat: the ribbon slack at last. "We weren't pulling
  apart. We were both pulling toward the next note." Then they go straight
  back to bickering, about who rang first, and the note holds anyway: the
  one ending that doesn't make up, because it doesn't need to (the
  review's point 4). Coilemur lets Voltkit off its tail. Voltkit stays
  where it is.
- **Stages.**

| #   | Stage                 | Kind   | Rule                                                                                           | Court                    |
| --- | --------------------- | ------ | ---------------------------------------------------------------------------------------------- | ------------------------ |
| T1  | Attached              | duel   | none: Voltkit, with Coilemur stuck on (in the comic)                                           | Neon Rooftop             |
| T2  | The Surge             | ffa    | **Ultimates 4×** and **Double time**                                                           | Conductor Ring           |
| T4  | Power's Back          | teams  | **Turbo**, beside Coilemur                                                                     | Neon Rooftop             |
| T5  | Polarity              | elite  | polarity, beside Voltkit                                                                       | the Spire's zone 7 court |
| T6  | Two Captains (lesson) | teams  | beside Coilemur, against two Echo Captains: finish both within five seconds for the third star | Conductor Ring           |
| T7  | The Ring              | waves  | none                                                                                           | the Spire's zone 7 court |
| T8  | Two Hearts, One Storm | keeper | the `story` variant                                                                            | Conductor Ring           |
| S2  | Sound Check           | ffa    | **Giants**: the night-shift band's big screen                                                  | Conductor Ring           |

The chapter has one duel (T1): its partner stage is a pair (T6).

- **Lesson:** T6. Two captains, one window: the phase is the same window,
  three times.
- **Story phase: "One Beat"** (keep time; vi, working: "Cùng Một Nhịp"; not "In Sync", which is already a Storm Twins raid trait, `RAID_TRAITS["in-sync"]`). They can't finish together:
  whenever one tires, the other surges, and the ribbon between them swings.
  Each time the ribbon glows, both twins must be struck in the same moment,
  you on Fizz and Coilemur (with Voltkit stuck on) on Crackle. Your ally
  strikes on the beat; you are the one who has to match it. Three times in
  sync and they ring, once, together. A miss makes the next swing wilder;
  too wild and the ribbon snaps and the phase starts over (Voltkit:
  "Zzt! Again!").
- **Moment:** three strikes in the same moment, and the twins ring
  together, once.
- **Rise:** seven notes back, and the scale still doesn't finish.
- **Cliffhanger.** TI rings and hangs. Silence where the next note should
  be. Then, in the dark, the frightened thing that knows how the scale goes
  finishes it: an answer, off, and brave. The Twins, who share a sky with
  Lumiwick, ask the player what it told them, and the player looks back down
  the road. Crackle: "…Then we go back." Cindrake is already walking. The world map's Spire
  flickers, and the Vale's medallion lights in no Keeper's color. What is
  down there is the finale.
- **Side quests** (sketch): find the tram driver (stuck to the tram);
  re-pair forty odd socks, plus with minus; the works' night-shift band,
  missing its eighth player.

## Finale · Nature and Aura · "The Eighth Note"

In full, and as built: [finale.md](finale.md). The comic has 71 pages now.

vi: "Nốt Thứ Tám" · no Keeper to tussle; one to meet

- **Region: the Roots** (vi: Miền Rễ). Back to Stonewool Vale, at night,
  with all seven Keepers' colors in the sky; then down through Pangrove's
  tunnel into a root cavern under the Coliseum. The Vale is chapter 1's
  map with new light and new residents (every traveller met along the way
  has come), so the finale adds one small new map, not two. In the stage
  list form, the finale is five stops under the Spire.
- **Leads:** Mossloth and Auralynx, with Terradon, Pangrove and Halcyra.
  All eighteen champions by the last page.
- **Beats** are the six of "The finale's twist" in the world bible: the
  hunt reaches the bottom; it is a someone, and it is afraid of you.
- **Stages** (five, fifteen stars).
  1. **The Hunt** (waves). Across the Vale at night, Echoes of the seven
     chapter leads, the wobble at its worst. The party is sure, and loud
     about it. Pangrove's sprout points the way.
  2. **Down** (teams, **Glass cannon**, beside Cindrake). Pangrove digs; in
     the tunnel every hit rings twice as loud. Cindrake wants to be first
     to the wrong note. The two Echoes at the bottom are the oldest there
     are, Mossloth's and Terradon's, from the tussle they had the day they
     met; the comic after stage 3 tells it.
  3. **Shh** (waves, **protect**). The comic before it is the reveal:
     Fawnfare, hooves over its mouth, humming, terrified of the party that
     came to silence it. **The hunters say they were wrong** (the review's
     point 4), out loud, the player included: Wombolder, who said "We find
     it" in chapter 4: "…We were wrong. Loudly, too." Tidefin: "All of
     us." Then your reply, one choice only: "▸ I was wrong." Then the
     Echoes the whole season of tussling shook loose come for the humming
     (Tidelotl was half right), the last of them **your own**. Keep it safe,
     with Cindrake beside you, who came to snuff it, and Auralynx. Before
     the first wave it backs away from you when you walk at it, and comes
     to you when you stand still. Then it follows you.
  4. **The Octave** (a medley, under a minute). The seven Keepers arrive
     together and each plays its note once, fast, in order: a Shared Meteor
     you stand under, a bubble you pop, a lantern you catch, a rune you
     step, a beam you pass, a ring you hold, a beat you hit. About seven
     seconds each, Fawnfare humming the beat; a miss replays that note
     only. Seven moves the player has learned, each now in the same song.
  5. **First Tussle.** The comic before it turns the story back on the
     player (the review's point 1): Fawnfare trots up to you, and
     Wombolder opens its mouth to say what it said to you on the road in
     chapter 1, and stops, and looks at you. Your reply has one choice:
     "▸ You're new. New ones get a tussle. It's manners." (word for word
     `story.ch1.opening.newOnes`, the first line the player ever heard).
     Fawnfare against you, one on one. It has one move, a headbutt that
     does 1 damage. You cannot lose, and it cannot fall: at 1 health it
     sits down dizzy and laughs. When it lands one,
     everything holds, and the last note is **the player's to sound**: you
     bump back, and it rings. Terradon: "Same note as mine. Higher. That's what a seed
     does to a mountain." **DO!** (vi: **ĐÔ!**)
- **First Tussle's stars** (review point 14), none can be failed: ★ clear
  it; ★★ let it land within ten seconds; ★★★ bump back: land a basic
  attack on it within half a second of its headbutt, a hello both ways.
  The third star is about how you touch it, not whether (the review "The
  Eighth Note": "don't hit it" fought the premise that you only hear a note
  by bumping into it). The server counts it: a basic hit on Fawnfare and
  its headbutt landing, by time. The finale has fifteen stars, and the
  story 183 (seven chapters of 24, and these).
- **Moment:** a baby's 1-damage headbutt lands, everything waits for you,
  you bump back, and that is its note.
- **For a player who skips comics**, every stage opens with a few seconds of
  its own that carry the reveal, "I was wrong." and the line.
- **Every question answered** (the table above, "The mystery thread");
  no cliffhanger, one door left open: one day the newborn grows up.
- **Last pages.** Auralynx on Aura. Mossloth: "Told you it would sort
  itself out." Terradon: "You said that a hundred years ago." Mossloth:
  "And was I wrong?" The Plaza fountain with eight jets.
- **After the story:** the regions stay open for stars, Encores, side
  quests and collectibles; Fawnfare trots round the Plaza for players who
  finished.

---

## Region names

Accepted by the owner on 17 Dec, in English and Vietnamese (as the lead
relayed). Places are translated in the game (the courts are), so each
still needs its Spanish, Chinese, Japanese and Korean at build time. The
village names were not part of that answer and stay working names.

| Ch.    | Region              | Vietnamese        | Village        |
| ------ | ------------------- | ----------------- | -------------- |
| 1      | Stonewool Vale      | Thung Lũng Len Đá | Pillarfoot     |
| 2      | Pearlwater Shallows | Đầm Ngọc Trai     | Driftdock      |
| 3      | Inkwell Gardens     | Vườn Nghiên Mực   | Teahouse Row   |
| 4      | Dozy Heights        | Đỉnh Lim Dim      | Pillow Port    |
| 5      | Prism Promenade     | Đại Lộ Lăng Kính  | Glasshouse Row |
| 6      | Candlewax Peaks     | Núi Sáp Nến       | Hearthhollow   |
| 7      | Coilworks           | Xưởng Cuộn Dây    | Sparkside      |
| Finale | the Roots           | Miền Rễ           | (the Vale)     |

## What each chapter needs that the game doesn't have

Art for the region form comes later, with the walk kit; the stage list
form needs only the comic's panels, which are made from existing rigs.

| Chapter | New art (region form)                                                                 | New code for its stages                                                                           |
| ------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| All     | Region map (ground, props, residents) in the Plaza's kit                              | story stage rooms, stars, the party rule, the Keeper's story AI                                   |
| 1       | Stonewool Vale; resident sprites                                                      | `no-ult`; Crown Hill's bot hint; meteor box for Sandstorm Canyon; "Hold the Mountain"             |
| 2       | Pearlwater Shallows; a tide that changes the walkable ground                          | Orb Rush's bot hint; "Nobody Leaves"                                                              |
| 3       | Inkwell Gardens at night; lantern lighting (the Plaza's night lights do this already) | "Lights On" (Orb Rush's carry on a lantern)                                                       |
| 4       | Dozy Heights; sleeping residents                                                      | `escort`; "Its Dream"                                                                             |
| 5       | Prism Promenade; turnable mirrors                                                     | "Gray Is a Color"                                                                                 |
| 6       | Candlewax Peaks; hearths                                                              | meteor box for Sandstorm Canyon (from ch1); Crown Chase's path for Sky Terrace; "A Place to Land" |
| 7       | Coilworks; switches                                                                   | "One Beat"                                                                                        |
| Finale  | the root cavern; **Fawnfare** (a small rig)                                           | the Octave's medley; First Tussle                                                                 |

After chapter 2, a chapter is mostly content: words, stage rows, its
Keeper's story phase and AI, and later a map. That is the point of
building the rules first.
