# Chapter 1 in full: "A Mountain Doesn't Ask"

vi: "Núi Thì Không Nhờ Ai" · Earth · Keeper: Cragmuff (id `grumblecrag`) · leads: Wombolder
and Terradon · 35–45 minutes on a first pass.

Design only. Numbers for rewards are the ones in
[05-rewards.md](05-rewards.md); numbers for fights (health, pars) are
starting points to be measured before the chapter ships.

Second pass, 18 Dec 2026, after the review ([06-review.md](06-review.md)),
in the shape of [07-chapter-template.md](07-chapter-template.md): the
chapter as a stage list first (it ships that way, before any walking);
fewer duels and a rule budget (T2 is a free-for-all, T5 a 2v2, S1 plain
waves, S2 the Spire's elite with its escort); harder third stars and the
Encore; the Keeper stage on the party rule ([04-systems.md](04-systems.md),
section 3a); Acorn's and the last panel's hum no longer green; ĐÔ for the
note; the vocabulary and the six-language check. Game facts added in this
pass are checked on origin/main `d774f6f` (18 Dec, 8:18 AM PT).

## The chapter as a stage list

The form that reaches players first ([04-systems.md](04-systems.md),
"Order", step 6): the chapter's card on the world map opens a trail of
eight stops, with the comic between them (panel numbers from "Sample panels",
below). What a main quest does in the region (poke the boulder, follow
Wombolder into the Dig) is a panel here.

| After    | Comic                                                                | Then | Opens     |
| -------- | -------------------------------------------------------------------- | ---- | --------- |
| the card | panels 1–3b                                                          | T1   |           |
| T1       | panel 4                                                              | T2   |           |
| T2       | panel 7                                                              | T3   |           |
| T3       | panel 8                                                              | T4   |           |
| T4       | Coach Cocoa on Echoes (panel 8a, S2's set-up)                        | T5   | S2        |
| T5       | panel 9                                                              | T7   |           |
| T7       | panel 11: Cragmuff and Wombolder, face to face                       | T8   |           |
| T8       | panels 12–15, then the cliffhanger, 16–17, and the next-chapter card |      | chapter 2 |

**The trim** (the story review "The Eighth Note": "ship chapter 1 at
about 8 stages and about 14 panels"; LEAD's OK, 21 Dec): eight stages, not
ten. **T6 is cut** (a second duel with Wombolder, after T1) and **S1 is
cut** (a second plain waves stage, after T3). The stages keep their ids
(`c1-t7`, `c1-t8`, `c1-s2`): no player sees an id, and the game numbers
them by their order on the trail ("Stage 6" is T7). The comic is 14
panels plus the reply's 3a and 3b and S2's set-up (8a): panels 4 and 5 are
one, and the old 5's companions, Plan A's cave-in (6), the canyon panel
and Sir Prickle at the Gate (10), are cut; panels keep their numbers.

S2 opens on the trail as a side stop after T4, with its set-up panel
(8a: Coach Cocoa on Echoes, the camp's record held by an Echo of
Wombolder).
The four side quests' errands, the collectibles and their pages wait for
the region (step 11 of the order); their coins are paid then, once.

## The region: Stonewool Vale

vi: Thung Lũng Len Đá. A dry, warm valley under the Raid Coliseum: sand
and red rock, pale grass, pines on the high ground, amber crystals in the
cliffs. It is what the Coliseum's own art puts outside its walls: "a dusty
plain with a gladiators' camp, ruined columns, faceted rocks and amber
crystals" (`apps/client/src/world-art/coliseum.ts`).

Size: 2400 × 1500 world px (the Plaza is 2700 × 1700), about three phone
screens wide and two tall at the Plaza's phone zoom. You enter at the west
and the Coliseum is at the east end; the road between them is blocked in
three places, and the chapter is the work of opening it.

```
 0                 600                1200               1800              2400
 +------------------+------------------+------------------+-----------------+
 |  pines            THE OLD COLUMNS    . . ledge . .       cliffs           |
 |        (c1)       broken columns,    (c4) reached by     amber seams      |
 |                   Echoes [T3]        Wombolder's tunnel                   |
 |                       |                    :                       (c7)   |
 | TRAIL'S END      +----+----+         GLADIATORS' CAMP      +-----------+  |
 | signpost, the    | PILLAR- |  road   tents, dummies,       | COLISEUM  |  |
 | "boulder" [T1] ==+  FOOT   +==X1=====the ring [T4] [S2]==X3+   GATE    |  |
 | (Terradon)       | square, |            |                  | [T7] [T8] |  |
 |                  | pillar  |            | canyon path      +-----------+  |
 |        (c2)      | [S1](c3)|            | [T5] (c6)             (c8)      |
 |                  +----+----+            X2                                |
 |  dry well             |                 |                                 |
 |  (hidden)        THE AMBER DIG ---------+     red-rock canyon             |
 |                  tunnels, carts [T2] (c5)                                 |
 +------------------+------------------+------------------+-----------------+
   ==  the main road      X1 X2 X3  rockfalls (opened by main quests 2, 5 and 6)
   [T1]–[T8], [S1], [S2]  stage entrances      (c1)–(c8)  amber chips
```

A mock of one corner (Pillarfoot's square), drawn with the Plaza's art kit:
[mockups/02-region-corner-en.webp](mockups/02-region-corner-en.webp)
([Vietnamese](mockups/02-region-corner-vi.webp)).

| Area                  | What is there                                                                                                                                              | Opens                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| **Trail's End**       | The signpost from the world map, a pine wood, and a boulder asleep across the road                                                                         | at once                    |
| **Pillarfoot**        | The village: six stone houses round a square, the old Humming Pillar (cracked), Stone Soup, the mason's yard, the notice board (the quest log), a dry well | after main quest 1         |
| **The Amber Dig**     | Wombolder's tunnels: carts, lamps, amber in the walls. The way into the Crystal Hollow stage                                                               | after main quest 1         |
| **The Old Columns**   | A field of fallen columns on the north rise. Off-key Echoes drift between them. Pangrove is here                                                           | main quest 3 (rockfall X1) |
| **Gladiators' Camp**  | Striped tents, training dummies, a practice ring, the trophy tent                                                                                          | main quest 3               |
| **The canyon path**   | A red-rock cut down to the Coliseum's lower road. Rocks fall here                                                                                          | main quest 5 (rockfall X2) |
| **The Coliseum Gate** | The great gate, shut; one unbroken pillar before it; a mailbox nobody has emptied                                                                          | main quest 6 (rockfall X3) |
| Hidden: the ledge     | A shelf above the camp, reached through a tunnel Wombolder digs for you (side quest 1)                                                                     | side quest 1               |
| Hidden: the dry well  | Behind Pillarfoot. Something small hums at the bottom of it: a Sproutling, practising                                                                      | always (off the path)      |

How the Vale shows the trouble: every minute or so the ground shivers, dust
falls from the cliffs, and the Humming Pillar in the square gives one flat,
wobbling ring. After the chapter it rings clean, the rockfalls are gone,
the gate stands open, and Cragmuff can be seen through it at dawn, bonking
its pillars.

## Who lives here

The champions are the game's own. The small residents are the pets' kin, in
looks the Shop already sells (`packages/shared/src/pets.ts`), so a region's
cast needs no new art, and each look's own Shop line is already a
personality.

| Who                | Drawn as                              | Where                                       | Personality (the Shop's line for that look, where there is one)                                                                  |
| ------------------ | ------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Wombolder**      | the champion                          | everywhere                                  | "I'm not stubborn. I'm just right." Says "tui" in Vietnamese, alone among the champions. Every plan is "bulldoze"                |
| **Terradon**       | the champion                          | Trail's End, then wherever you last weren't | Two hundred, asleep, and when awake the only one asking the right question. Calls Wombolder "little one" (vi: "nhóc", "con")     |
| **Pangrove**       | the champion                          | the Old Columns                             | Cheerful, digging for ants. The sprout on its head keeps leaning east. "Probably nothing."                                       |
| **Mayor Plod**     | Shellkin, Gentleman look              | Pillarfoot                                  | "A top hat for a very slow stroll." Proud that nothing in Pillarfoot has ever been late, because nothing has ever been scheduled |
| **Pebble**         | Shellkin, Pebble look                 | the mason's yard                            | "Looks like a stone. Isn't." The mason. Keeps getting built into walls by accident                                               |
| **Granny Moss**    | Shellkin, Moss Stone look             | by the well                                 | "Has sat still so long it grew a garden." Knew Terradon when it was a hundred. Remembers the last time the Hum slipped           |
| **Cinnamon**       | Quillpup, Cinnamon look               | Stone Soup                                  | "Warm, spicy and a bit of a snack thief." Runs the soup kitchen and eats a worrying share of it                                  |
| **Coach Cocoa**    | Quillpup, Cocoa look                  | the camp                                    | "Dark, sweet and stubborn." Retired from the Coliseum. Trains nobody now and can't stop coaching anyway                          |
| **Dusty**          | Quillpup, Desert Bandit look          | all over                                    | "Rides the dunes with a dusty bandana." A kid playing outlaw. "Robs" you of things you were about to give it                     |
| **Sir Prickle**    | Quillpup, Little Knight look          | the Gate                                    | "Sworn to guard one champion. Yours." Guards the Gate. Has let nobody in, and is starting to worry that nobody has come out      |
| **Acorn**          | Sproutling, Acorn Scout look          | the dry well                                | "Never leaves the den without its cap." The village kids' leader. Hums one note, all day. It isn't one of the seven              |
| **Mint and Sandy** | Sproutling, Mint Bud; Shellkin, Sandy | hiding                                      | The other two kids. Mint is "a little shy"; Sandy would rather be at a beach                                                     |
| **Cragmuff**       | the raid boss                         | the Coliseum                                | "A grumpy, stubborn mountain ram". Few words. "Hmph."                                                                            |

Residents speak in short bubbles when you stand near and press the Plaza's
interact button. A resident with something for you has a gold mark over its
head (gold: what to press); one whose quest is done has the green tick
(`--tx-ok`).

## Main quests

Eight, one per trail stage. A main quest pays through its stage (first
clear, [05-rewards.md](05-rewards.md)); talking and walking steps pay
nothing themselves.

| #   | Quest                       | Steps                                                                                                                                                                                                                                                          | Stage | Opens                                                          |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------- |
| 1   | **The Boulder in the Road** | Walk east from the signpost. A boulder blocks the road. Poke it (interact) three times: it is Terradon. Wombolder bursts out of the ground to say hi. Tussle (T1)                                                                                              | T1    | Pillarfoot, the Amber Dig                                      |
| 2   | **Don't Wake the Mountain** | Mayor Plod explains: loud things bring the rocks down, and Cragmuff charges anyone on the east road. Wombolder's Plan A is to tunnel under. Follow it into the Dig; three off-key Echoes are in the tunnel. Fight quietly (T2). The tunnel caves in behind you | T2    | the road to X1 (Wombolder shoves the rockfall aside in a sulk) |
| 3   | **Echoes in the Columns**   | Plan B: go over. Climb to the Old Columns and clear the Echoes (T3). Meet Pangrove and its sprout                                                                                                                                                              | T3    | Gladiators' Camp                                               |
| 4   | **Old Hands**               | Coach Cocoa won't let anyone near the canyon who can't fight beside a friend. Terradon has arrived (it set off yesterday). Spar two on two (T4)                                                                                                                | T4    | the canyon path's head                                         |
| 5   | **Rockfall Run**            | Take the canyon path with Pangrove. Two Echoes are waiting halfway, and the cliffs are coming down (T5). Clear rockfall X2 with what fell                                                                                                                      | T5    | the lower road                                                 |
| 6   | **Plan C**                  | Three plans, three bounces. Terradon, awake at last: "Ask why it hasn't moved." (panel 9; its duel, T6, was cut in the trim)                                                                                                                                   | none  | the Coliseum Gate (X3: Wombolder and you, together, for once)  |
| 7   | **Knock**                   | Sir Prickle won't open the Gate without the old knock: someone has to hold the ring round the pillar until it rings. Two Echoes want it too (T7)                                                                                                               | T7    | the Gate                                                       |
| 8   | **A Mountain Doesn't Ask**  | Go in. Cragmuff (T8), then the closing comic                                                                                                                                                                                                                   | T8    | chapter 2 on the world map                                     |

## Side quests

Four. Each tells one piece of the Vale's past and pays 30 coins and 20 XP
once, plus what its page and stage give. Two are errands, two end in a side
stage.

### 1. Forty Winks (errand) · from Terradon

- **Starts:** after main quest 1. Terradon can't get back to sleep: its
  napping rock is gone.
- **Steps:** (1) Find three flat rocks: by the dry well, in the mason's
  yard, in the Dig. (2) Bring each to Terradon. Too lumpy. Too cold. The
  third, from the Dig, is warm: that one. (3) Wombolder, shamed into
  helping, digs a short tunnel so Terradon can nap out of the wind. The
  tunnel comes out on **the ledge**, a hidden corner with an amber chip and
  the best view in the Vale.
- **Tells:** the Hum has slipped before, a hundred years ago, and Terradon
  slept through it. "It sorted itself out. Somebody planted something…"
  and it is asleep again. (The finale's seed, said once and never
  explained.)
- **Pays:** 30 coins, 20 XP, the Notebook page **"The Last Time"**,
  friendship with Terradon.

### 2. The Pillar That Hums (errand; its stage, S1, was cut in the trim) · from Pebble

- **Starts:** after main quest 2. The Humming Pillar in the square is
  cracked, and Pebble can mend it with amber.
- **Steps:** (1) Fetch three amber plugs from the Dig (they glow; one is on
  a cart you have to push). (2) Hold them while Pebble fits them. (3) The
  mended pillar rings, flat and loud, and every off-key Echo in earshot
  comes to it, and pops on the ring (S1, the waves stage here, was cut
  in the trim: a second plain waves stage after T3).
- **Tells:** the Vale's pillars are tuning posts. Cragmuff doesn't charge
  them by mistake: bonking them, one each morning, is how it tunes the
  mountain. (This is the raid's "Bait its charge into a pillar", from the
  other side.)
- **Pays:** 30 coins, 20 XP, the page **"Why It Bonks"**.

### 3. Letters to a Ram (errand) · from Acorn

- **Starts:** after main quest 3. The village kids have written to
  Cragmuff. The letters need delivering, and two of the kids are hiding.
- **Steps:** (1) Find Mint (in a barrel behind Stone Soup; the barrel hums)
  and Sandy (on a camp tent's roof, sunbathing). (2) Collect three letters.
  One is a drawing of Cragmuff with a bandage on its horn. (3) Put them in
  the mailbox at the Gate (reachable after main quest 6; before that the
  quest waits, with the letters in your bag).
- **Tells:** nobody in Pillarfoot is afraid of Cragmuff. They miss it. It
  used to wake the village every morning with a bonk, and since it shut
  itself in everyone has overslept. In the closing comic, the mailbox is
  empty and the drawing is pinned up inside the Coliseum.
- **Pays:** 30 coins, 20 XP, the page **"Morning Bonks"**.

### 4. The Undefeated Rump (side stage S2) · from Coach Cocoa

- **Starts:** after main quest 4. The camp's sparring record is held by an
  Echo, and it is an Echo of Wombolder.
- **Steps:** (1) Hear Wombolder out: "That thing has my rump and none of my
  charm." (2) Warm up on the three training dummies (hit each once). (3)
  Beat Echo Captain Wombolder in the ring (S2).
- **Tells:** what Echoes are. Every tussle rings in the Spire, and the ring
  it leaves is an Echo; when the Hum wobbles, some shake loose. Coach
  Cocoa: "It's not a monster. It's a good match somebody had once, still
  going."
- **Pays:** 30 coins, 20 XP, the page **"Echoes"**, friendship with
  Wombolder, and S2's first clear.

## Collectibles: eight amber chips

Small faceted chips that glint as you come near (a glint that fades in and
out, so they are found by eye on a muted phone) and chime as well (the
chime rises as you get closer). Once the chapter is cleared, the region's
map shows each area's found and missing chips. All eight give the page
**"Amber"** and 60 coins.

| #   | Where                                                                         |
| --- | ----------------------------------------------------------------------------- |
| c1  | Among the pines north of Trail's End, behind the second trunk                 |
| c2  | Under the signpost's own shadow (walk behind it)                              |
| c3  | On the Humming Pillar's plinth, visible only once it is mended (side quest 2) |
| c4  | On the ledge (side quest 1)                                                   |
| c5  | In the Dig, in the cart you push                                              |
| c6  | Halfway down the canyon path, in a rockfall's rubble                          |
| c7  | In the amber seam at the cliffs' foot, north-east                             |
| c8  | Beside the Gate's mailbox                                                     |

## The stages

Eight, twenty-four stars (the trim, above). Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`). "Echo" means an off-key Echo: a
champion's kit on a bot, as on the Spire. Bot levels are the game's (Easy,
Normal, Hard). One stage is one on one (T1); the rules are this
chapter's share of the budget in [02-chapters.md](02-chapters.md): no
ultimate, rockfall, Crown Hill.

| Stage | Name                    | Kind   | Court                    | The fight                                                                                                                                            | Rule                                                                                  | ★ 2 (skill)                                      | ★ 3 (story)                                                 |
| ----- | ----------------------- | ------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| T1    | Hi.                     | duel   | Sandstorm Canyon         | Wombolder (Easy), first to two rounds                                                                                                                | none                                                                                  | Win a round above half health                    | Land your ultimate once                                     |
| T2    | Don't Wake the Mountain | ffa    | Crystal Hollow           | Four-way, every one for itself: you and Echoes of Pangrove, Terradon and Wombolder (Easy), first to two rounds                                       | **No ultimate.** The ultimate button shows a hush mark, and the stage's card says why | Win both rounds                                  | Knock out all three Echoes yourself in one round            |
| T3    | Echoes in the Columns   | waves  | the Spire's zone 1 court | Three waves of Echoes (1, 2, 3), in the Spire's roles: front-liner, caster, skirmisher (Easy)                                                        | none                                                                                  | Never go down                                    | Clear the last wave in under 25 s                           |
| T4    | Old Hands               | teams  | Sandstorm Canyon         | You and Terradon against two Echoes in the Spire's roles, a front-liner and a skirmisher (Easy), first to two rounds                                 | an ally                                                                               | Terradon never goes down                         | Win a round in which you and Terradon both land an ultimate |
| T5    | Rockfall Run (lesson)   | teams  | Sandstorm Canyon         | You and Pangrove against Echoes of Terradon and Wombolder (Normal), first to two rounds, while rocks fall                                            | **Rockfall:** Meteor Mayhem's rule (a rock every 3.2 s, shown 1.3 s before it lands)  | Be hit by at most one rock                       | Rocks land on the Echoes three times                        |
| T7    | Knock                   | ffa    | the Spire's zone 1 court | You and two Echoes (Normal), each after the ring round the pillar                                                                                    | **Crown Hill** (`crown`: hold the centre circle alone for 12 s to win the round)      | Win every round on the circle, none by knockouts | Finish in under 1:20                                        |
| T8    | A Mountain Doesn't Ask  | keeper | Raid Coliseum            | Cragmuff, with Wombolder and Terradon beside you, then "Hold the Mountain" (below)                                                                   | the raid, `story` variant                                                             | Nobody goes down, allies included                | Bait its charge into three pillars                          |
| S2    | The Undefeated Rump     | elite  | the Spire's zone 1 court | Echo Captain Wombolder, who borrows Cragmuff's eruptions, with an Echo of Pangrove as its escort (Normal): the Spire's floor 5, "The Captain's Ring" | the elite's eruptions                                                                 | Never be hit by an eruption                      | Win without your ultimate                                   |

Notes:

- Every star goal is something the game server already knows or can count
  in the fight: time, health, downs (an ally's dizzy spell counts),
  knockouts by whom, ultimates and skills cast, hazard hits on you and on
  the enemy, rounds won on the circle, pillars broken, the champion you
  picked. None depends on what the client says.
- **T3 and S1 were measured** (S1 was cut later, in the trim) (19 Dec, step 4's balance runs:
  `scripts/balance/story-stages.ts` on main's story rooms, 54 games each, a
  bot in the player's seat with its champion turning through the roster).
  T3's first waves of 2, 3, 3 were cleared 35% of the time by a Normal bot
  (20% by Easy); 1, 2, 3 is cleared 63% at Normal, 50% at Easy, 100% by
  the human-like bot. S1's one Echo a wave was won 98–100% at every level,
  with all three stars; 1, 1, 2, 2 is won 72% at Normal and still 100% by
  the human-like bot (its Encore 74%). The stage rows in
  `packages/shared/src/story/chapters/c1.ts` carry these numbers.
- **The lesson stage is T5.** Rocks fall on everyone; put them on the
  Echoes. The raid's Shared Meteor asks the same from the other side: put
  the weight where it belongs, and in "Hold the Mountain" the weight is
  Cragmuff's.
- T2 and T7 are free-for-alls, so they need the Echoes to want what you
  want: T7's bots take Crown Hill's objective hint (bots don't walk to the
  circle on main: [04-systems.md](04-systems.md), section 3). T5's rocks
  need Sandstorm Canyon's meteor box as court data.
- **Opponents after the trim:** Wombolder or an Echo of it is a named foe
  in 4 of the 8 stages (T1, T2, T5, S2), down from 6 of 10: T6 is cut, and
  T4's foes are role Echoes.
- **Encore** (after a stage's third star): every bot at Hard; Cragmuff at
  the Encore setting of the party rule (section 3a: a party of two
  people's health and rhythm, no self-revive). No coins; the chapter's eight
  Encores ring its stamp ([02-chapters.md](02-chapters.md), "Encore").
- Picking a fighter: the pick room, as for any match. Pets come along, and
  their powers work, as in every fight where no enemy is a person
  (docs/pets.md).

## T8: Cragmuff, and "Hold the Mountain"

**The fight before it** is Cragmuff's raid as players know it, made a
story stage:

- You, with Wombolder and Terradon beside you, seated at the start, on the
  `story` variant's **party rule** ([04-systems.md](04-systems.md),
  section 3a): Cragmuff's health, rhythm and pressure are a party of one
  person's, with its self-revive; it targets an ally about a third as often
  as you; an ally at 0 health sits dizzy for 6 s and stands up; the allies'
  damage is scaled down, so you win it.
- Their raid tricks are the game's (`RAID_PERKS`,
  `packages/shared/src/raid.ts`), cast on cue with one callout line each:
  Wombolder's Burrow Rush and Landslide, "Charge Cragmuff into a pillar for
  25 extra stagger." ("Pillar! Mine!"); Terradon's Stone shell, "Stops a
  charge head-on, taking half damage and staggering the boss." ("Mm. Got
  it."). No bot code reads these tricks today: they are scripted casts.
- **The story AI for Cragmuff** (04-systems.md, section 3a). On main the
  stand-ins step off the charge lane and gather on another raider's Shared
  Meteor; Cragmuff has no `botHint` of its own (plain `RaidArena`). New:
  bait the charge into a pillar (an ally stands before a pillar as the
  charge winds up, and steps aside); the two tricks on cue; in the phase,
  the two scripted walks into the circle.
- The three chapters keep their names (Wake the mountain, Break the armor,
  Heart of the mountain) and their lessons, with less health, so the whole
  stage runs three to four minutes. No rites: the story stage has none (in
  a raid they are picked at the start and grow a step each chapter:
  `apps/server/src/raid.ts`), so a chapter change is a line of dialogue
  instead.
- Everything the raid teaches stays: bait the charge into a pillar, jump
  the slam, leave the debris circles, and **gather under the Shared
  Meteor**, the gold circle whose damage "is split between everyone
  standing in it". The allies run to you for it every time. This is the
  set-up.
- **The first Shared Meteor lands on Terradon, while you watch** (the
  story review "The Eighth Note", point 3: the mechanic is a story beat
  before it is a rule). The stage's first gold circle (in raid chapter 2,
  the first with one) always marks Terradon, and Terradon says so: "Terradon: Mm. Heavy. Share?" (vi:
  "Terradon: Ừm. Nặng ghê. Chia nhau hông?"). Wombolder runs in; the
  player sees two pips, then their own if they join. After that the raid
  picks its targets as it does.
- **Each time the meteor comes back, a line that grows**, on the first
  Shared Meteor of each raid chapter that has one. Cragmuff's chapter 1
  has none (`raidPattern`, `packages/shared/src/raid.ts`, checked 21 Dec),
  so the first is chapter 2's, on Terradon ("Share?" above), and chapter
  3's is "Wombolder: Circle! Everybody squish!" (vi: "Wombolder: Vòng
  tròn! Chen vô hết!"). With the phase's "…Room for one more.", the
  player has heard the allies make room three times. Built in PR #1506.

**The story phase** starts when Cragmuff's health reaches 5% (damage stops
there, as it stops at each chapter's line in the raid).

1. **It stops.** No warning circle, no charge. Cragmuff turns its back,
   walks to the north wall and braces its horns against it. Its bar reads
   **Holding**. The callout line: "It isn't looking at you anymore." The
   camera stays where the raid has it. Dust falls. Nothing can be hit.
2. **The circle.** A Shared Meteor forms, twice the usual size, gold, with
   its pips over it: **on Cragmuff**. One pip is lit (Cragmuff's own). It
   takes eight seconds to fall, longer than any before.
3. **Two seconds in,** Wombolder walks into the circle and sits down
   against the wall. "Scoot over." (the chapter's one "Scoot over": panel
   13 has none). Two pips. **Four seconds in,** Terradon,
   slowly. Three pips.
4. **The fourth pip is yours.** Nothing says so. Walk in.
5. **It lands.** Split four ways, it is a small hit on each, and nobody
   falls. The Vale stops shaking. Cragmuff sits down (a raid ends on
   "{boss} defeated!" today; this stage ends on "Cragmuff sits down."). The
   stage is cleared.

If you don't walk in: it lands on the three of them. They stagger and
stand, and the circle forms again, and the allies nudge you in their own
voices, never a narrator (the review's point 3; the narrated "It lands on
them. They stand, and it forms again." is gone). The first time Terradon:
"…Room for one more." (vi: "…Còn chỗ cho một đứa nữa nè."); the second
time the allies look at you, and Wombolder: "You coming or what?" (vi:
"Bạn có vô hông dị?"). Only after both have been said, from the third
time, the game's own green "go here" arrow (the raid's way-out arrow,
`--tx-ok`) points at the circle, for a player who doesn't read the
bubbles: the phase can't be lost, so it must always show the way out. You can't be hurt while
you stand outside and the stage can't be lost here: the beat is waiting
for you, however long you take.

Why it works: for the whole fight the gold circle has meant "everyone,
help me carry this", and you have been the one carried. The last one is on
the boss. A player who has understood the mechanic understands the
chapter, with no words.

This is the one story phase in the game that can't be lost, on purpose:
it is the story's signature, and every later Keeper's phase asks for
something different, under pressure, and can be failed
([02-chapters.md](02-chapters.md), "The Keepers' story phases").

What it needs: the raid's Shared Meteor as it is (target, size and timer
as data), a "holding" state in which the boss can't be hit and doesn't
attack, two scripted walks for the allies, and the answer arrow. Reduce
motion: no shake when it lands, the dust a still frame.

**Encore:** the fight before it at a party of two people's health and
rhythm, without the self-revive; the phase itself is unchanged.

Effects: nothing new. The landing is the Shared Meteor's own. The dust is
the Coliseum's. Fades in and out; nothing blinks (CLAUDE.md, "Effects fade
in and out").

## The hunt, the mystery and the cliffhanger

- **Cragmuff's fear:** that the mountain will shake apart if it lets go. It
  doesn't think it is the wrong note; it thinks it is the only thing
  holding the ground still.
- **The clue,** said once, by Cragmuff (panel 14): "It's not me. It was
  never me." (vi: "Không phải ta. Chưa bao giờ là ta."). It says only that
  Cragmuff isn't the cause, not where the cause is: "under" waits for
  chapter 6, where Lumiwick says it once (the story review "The Eighth
  Note", point 2). Nobody follows it up yet: the hunt starts in
  chapter 4 ([02-chapters.md](02-chapters.md), "The hunt").
- **Left for hindsight, never pointed at:** Pangrove's sprout leaning east
  (panel 7), Acorn's one note at the dry well (panel 8), the small _mm~_ in
  the last panel's corner, and Terradon's "Somebody planted something…"
  (side quest 1). None is green on the page, and nothing calls anything
  new or young. The World Notebook's "Clues" page keeps the clue.
- **The Plaza after:** the fountain's amber jet; a Pillarfoot stonemason
  takes up a bench. Nothing worries yet.
- **Questions opened** ([02-chapters.md](02-chapters.md), "The mystery
  thread"): M1, why the Hum has gone wrong (panel 5: "The Hum's gone
  wonky"); M2, where it is coming from (panel 14, "It's not me", and
  panel 17, the ground humming back); M7, Acorn's one note (panel 8, never
  asked aloud). **Answered:** none; this is the first chapter.
- **The moment:** the last gold circle forms on Cragmuff, nothing tells
  you to, and you walk in ("Hold the Mountain", step 4).
- **The rise:** at the start, a rock in the road; at the end, the ground
  itself is humming wrong, and a mountain has been holding it alone.
- **The cliffhanger:** panels 16 and 17. Pillarfoot's dry well fills
  with seawater with a royal order in it: "BY ROYAL ORDER: TUSSLERS KEEP
  OUT." Who is "royal" is chapter 2's first answer (Tidelotl, who blames
  the tusslers). That night the ground hums back (where from is not said).
  Then the next-chapter card, with chapter 2's release date when one is
  set.

## Sample panels

The chapter's comic, in English and Vietnamese, for the owner to judge
the voice, written to the comic standard of
[07-chapter-template.md](07-chapter-template.md), section 10. It is a
**motion comic** with the game's real rigs (the owner's decision, 18 Dec):
each panel has drawing notes (shot, angle, depth, light, faces) and
motion notes (camera, rigs, bubbles, lettered sound, shake, sound,
duration). A mock of panels 2 and 3 as stills, before the motion notes
were written: [mockups/01-comic-panel-en.webp](mockups/01-comic-panel-en.webp)
([Vietnamese](mockups/01-comic-panel-vi.webp)).

**How long a bubble may be.** A phone at 667 × 375 is the limit: a bubble
there shows three lines at most, about 40 characters in a narrow panel and
80 in a wide one (in the mock, Terradon's 36 characters take three lines
in the narrow panel at 667 px). So no bubble or caption here is over 80
characters in either language, a longer thought is two bubbles, and the
page's layout gives a long line the wide panel. The build holds every line
to it with a unit test on the story's words.

How to read them: poses are the rig's own (`AnimationState`,
`apps/client/src/animation/controller.ts`), moods its own (`Mood`,
`apps/client/src/creature-design.ts`). "You" is your own champion in your
own skin. Lettered sound is the same in every language, except the note
(DO, vi ĐÔ) and lettering that is words (the royal order, panel 17). Lines
marked † are the champion's own Lobby lines, word for word
(`i18n/areas/quips/en.ts` and `vi.ts`), so a player hears a voice they
know. Depth layers come from the Coliseum's own art
(`apps/client/src/world-art/coliseum.ts`: the dusty plain, ruined columns,
faceted rocks, amber crystals). Under Reduce motion every camera move is a
cut, nothing slides or shakes, and lettered sound appears without its ramp
(04-systems.md, section 4).

### Opening (before T1)

#### Panel 1 · establishing · eye level, low to the ground · 4 s

Draw: Stonewool Vale from the west road, morning. Far: the Coliseum on
the horizon, small, its gates shut, amber seams in the cliffs either side.
Middle: the road running east between pale grass and two pines, and a
round boulder lying right across it. Near: a tuft of grass and a pebble,
bottom left, framing the shot. You, small, center left, idle, facing the
boulder. Warm low sun from behind you, long shadows pointing east.
Motion: a cold open (the story review "The Eighth Note", point 5): the
Vale is off-key before anyone says a word. 0.3 s: lettered **hmmMMmm~**
rises from under the road, wobbly, and fades; the camera pans slowly
right along the road from you to the boulder (4 s, easing out); the far
layer barely moves, the near one slides most. 1.5 s: you blink. 2.2 s:
the caption, which also says why you came. Shake: none. Sound: a low,
slightly flat hum first; a breeze.
EN: _Caption:_ Stonewool Vale. You came for the Coliseum. The road's shut. By a rock.
VI: _Chú thích:_ Thung Lũng Len Đá. Bạn tới vì Đấu Trường. Đường bị chặn. Bởi một cục đá.

#### Panel 2 · close · eye level · 3 s

Draw: the boulder fills the frame, a crack of light across it. One eye
opens: it is Terradon, idle, sleepy. Far: blurred sky. Near: you, half in
frame at the left edge, leaning in to poke Terradon (the whole rig, cut by
the frame: a rig has no separate paw to draw alone, and in profile its arm
sits behind its snout; the lead's call, 18 Dec).
Motion: camera holds, then pushes in a little on the eye (2 s). 0.4 s:
Terradon's eye opens (blink). 1.0 s: lettered **Zzz** drifts up and
fades. Bubble at 1.4 s. Shake: none. Sound: a long, comfortable snore.
EN: **Terradon:** Mmm… five more minutes… or fifty… †
VI: **Terradon:** Ừm… năm phút nữa… hay năm chục phút… †

#### Panel 3 · wide · low angle · 3.5 s

Draw: the road beside the boulder bursts open. Wombolder shoots out of the
ground in victory pose, clods of dirt flying, the sun behind it. You on
the right, hurt pose (surprised, not hurt: big eyes), knocked a step back.
Far: sky; middle: the road and the hole; near: dirt clods in the air,
crossing the frame.
Motion: 0 s: camera at rest; 0.3 s: strong shake, Wombolder plays
victory, the dirt layer flies past the camera; 0.4 s: lettered **KRUMP!**
lands with a scale ramp and holds; 0.6 s: you play hurt, then idle.
Bubbles one after another at 1.2 s and 2.2 s. Sound: a ground burst, then
dirt pattering down.
EN: **Wombolder:** Dug a tunnel just to say hi. Hi. † <br> **Wombolder:**
You're new. New ones get a tussle. It's manners.
VI: **Wombolder:** Tui đào nguyên cái hầm để chào bạn. Chào. † <br>
**Wombolder:** Mặt mới ha. Mặt mới là phải vờn một trận. Phép lịch sự đó.

#### Panel 3a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, Wombolder waiting, idle, chest out.
Motion: camera holds. 0.3 s: Wombolder's bubble, the premise said once,
plainly (the review's point 5). 1.2 s: the two choices fade in, one after
the other, as ink blocks; the chosen one turns cream. Sound: none.
EN: **Wombolder:** Can't hear your note till we bump. So. <br> ▸ Bring it. <br> ▸ …Is the rock okay?
VI: **Wombolder:** Phải đụng nhau mới nghe được nốt của nhau. Vậy đó. <br> ▸ Chơi luôn. <br> ▸ …Cục đá đó có sao hông?

#### Panel 3b · close · eye level · 2.5 s (only after "Is the rock okay?")

Draw: Wombolder's face, idle, not looking round; behind it, out of focus,
the boulder has gone back to sleep.
Motion: camera holds; 0.8 s: Wombolder blinks, slowly. Bubble at 0.5 s.
Sound: a faint snore from behind.
EN: **Wombolder:** That's Terradon. It's fine. It's been fine for two
hundred years.
VI: **Wombolder:** Cụ Terradon đó. Khỏe re. Khỏe suốt hai trăm năm rồi.

### After T1

#### Panel 4 · wide · eye level, then over Wombolder's shoulder · 7 s

Panels 4 and 5 made one (the trim to about 14 panels, LEAD's OK, 21 Dec);
Plan A's cave-in (the old panel 6) is cut with it, so Wombolder's plans
are a joke said once.
As built (22 Dec), on two pages, so its bubbles fit a phone.
Draw: Wombolder sitting on the road, dizzy mood (stars, a grin). You
stand beside it, happy. Far off, the Coliseum, small, its gates shut, dust
hanging over it. Terradon behind them, a boulder again, eyes closed. Far:
the Coliseum and cliffs; middle: the road; near: the hole's rim. The
second page is the same moment, closer: Wombolder and Terradon.
Motion: 1.0 s: Wombolder's mood goes dizzy → happy. 1.8 s: a light shake,
and lettered **hmmMMmm~** rises from under the ground and fades. 2.6 s:
Wombolder gets up (victory, then idle: it doesn't point); the camera
drifts towards the Coliseum. Bubbles at 0.6 s and 2.8 s, then on the
second page 0.4 s and 1.9 s (Terradon's). Sound: the flat hum, louder than
in panel 1; wind; a distant rumble.
EN: **Wombolder:** Good tussle. Okay. Now hold still. Feel that? <br>
**Wombolder:** The Hum's gone wonky. Old Cragmuff shut itself in the
Coliseum. <br> **Wombolder:** It charges anyone on the road. So. Plan A. I
bulldoze. <br> **Terradon:** …That's every plan you've ever had…
VI: **Wombolder:** Vờn đã ghê. Rồi, giờ đứng yên nè. Thấy gì hông? <br>
**Wombolder:** Tiếng Ngân lệch tông rồi. Lão Cragmuff tự nhốt mình trong
Đấu Trường. <br> **Wombolder:** Ai bén mảng tới là nó húc. Nên. Kế A. Tui
ủi. <br> **Terradon:** …Kế nào của con cũng vậy mà…

### Along the way

#### Panel 7 · medium · slightly low · 3.5 s

Draw: the Old Columns, broken columns standing against the sky. Pangrove,
happy mood, among them. The sprout on its head is bent hard to the east,
like a weathervane, and the camera's line follows it. You stand beside it.
Motion: camera tilts from Pangrove's face up to the sprout (1.5 s). 2.0 s:
the sprout twitches east once more. Bubbles at 0.5 s and 2.5 s. Sound: a
breeze through the columns.
EN: **Pangrove:** Don't mind the sprout. It's been doing that all week.
Pointing. <br> **Pangrove:** Probably nothing.
VI: **Pangrove:** Kệ cái mầm đi. Cả tuần nay nó vậy á. Cứ chỉ chỉ. <br>
**Pangrove:** Chắc hổng có gì đâu.

#### Panel 8 · close · high angle, down into the well · 3 s

Draw: looking down the dry well behind Pillarfoot. Acorn, a Sproutling in
its cap, sits at the bottom, humming, eyes closed, content. Near: the
well's stone rim, framing the circle. Soft light from above.
Motion: camera pushes down slowly (3 s). 1.2 s: one small lettered note,
cream, **mm~**, floats up past the camera and fades. Sound: one soft
hummed note, in tune.
EN: _Caption:_ Acorn hums one note, all day. Nobody in the village can say
which.
VI: _Chú thích:_ Acorn ngân nga đúng một nốt, suốt ngày. Cả làng không ai
biết đó là nốt gì.

#### Panel 8a · medium · eye level · 3 s (after T4) · Coach Cocoa, S2's set-up

Replaces "Coach Cocoa waves you through", which said nothing (the story
review "The Eighth Note", point 5). Cocoa's Echo line was only in side
quest 4; here it is on the main trail, where every player meets it.
Draw: the Gladiators' Camp's practice ring, a dummy wobbling. Coach Cocoa,
a whistle round its neck, happy mood; you beside it. Far: the canyon
mouth.
Motion: camera holds. 0.4 s: the dummy settles. Bubbles at 0.5 s and
1.8 s. Sound: a whistle's short toot.
EN: **Coach Cocoa:** Echoes? Not monsters. <br> **Coach Cocoa:** A good
match somebody had once, still going.
VI: **Coach Cocoa:** Echo hả? Hổng phải quái vật đâu. <br> **Coach
Cocoa:** Là một trận vờn hay của ai đó, vẫn còn vang hoài.

#### Panel 9 · medium · eye level · 4 s (after T5)

Draw: Wombolder sitting, dizzy. Terradon beside it, focus mood, eyes open
for the first time in the chapter: the panel's light is on its eyes.
Middle: the hollow's crystals; far: dim. Terradon's answer has a page of
its own, close on it.
Motion: camera pushes in slowly on Terradon (4 s). 0.5 s: Terradon's eyes
open (focus). Bubbles at 0.8 s and 2.2 s; on the second page, 0.4 s. Sound: crystals chiming
faintly; nothing else.
EN: **Terradon:** Little one. You keep asking how to get past it. Ask why
it hasn't moved. <br> **Wombolder:** …Because it's stubborn? <br>
**Terradon:** Because it's holding something up.
VI: **Terradon:** Nhóc à. Con cứ hỏi làm sao vượt qua nó. Sao hổng hỏi vì
sao nó đứng yên. <br> **Wombolder:** …Tại nó lì? <br> **Terradon:** Tại nó
đang đỡ một thứ.

### The Keeper

#### Panel 11 · full width · low angle · 4 s (before the fight)

Draw: inside the Coliseum, dust in the air. Cragmuff fills the frame, head
down, amber horns glowing, steam from its nostrils, in its roster color.
Wombolder tiny in the foreground, back to us, standing its ground.
Motion: camera pulls back from Cragmuff's horns to show all of it (2 s),
easing. 1.5 s: lettered **SNORT** and two puffs of steam; light shake.
Bubbles at 2.2 s, 3.0 s, 3.6 s. Sound: a heavy snort; stone settling.
EN: **Cragmuff:** Hmph. Go away. <br> **Wombolder:** No. <br>
**Cragmuff:** …Hmph.
VI: **Cragmuff:** Hừ. Đi chỗ khác. <br> **Wombolder:** Hông. <br>
**Cragmuff:** …Hừ.

#### Panel 12 · medium · eye level · 4 s (after the fight)

Draw: dust settling. Cragmuff sitting, dizzy, not meeting anyone's eye;
its horns dimmer. Far: the north wall it braced against.
Motion: camera holds; dust drifts down across the near layer. Two pages of
two bubbles: at 0.6 s and 1.8 s, then 0.4 s and 1.8 s. Sound: pebbles
trickling.
The third bubble is the line the world bible chose as the story's voice
(01-world-bible.md, "The tone is funny with heart"), which no panel used
until the story review "The Eighth Note" (point 5).
EN: **Cragmuff:** The ground hums wrong. It shakes. <br>
**Cragmuff:** A mountain can't be out of tune. So I held it still. <br>
**Wombolder:** So you've been holding up a whole mountain. Alone. With
your face. <br> **Cragmuff:** …Hmph.
VI: **Cragmuff:** Đất ngân sai. Nó rung hoài. <br>
**Cragmuff:** Núi thì không được lệch tông. Nên ta giữ cho nó yên. <br>
**Wombolder:** Vậy là ông đỡ nguyên một ngọn núi. Một mình. Bằng cái mặt.
<br> **Cragmuff:** …Hừ.

#### Panel 13 · wide · eye level · 6 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: the north wall, long and plain. Cragmuff sitting against it.
Wombolder sits and leans its rump on the wall beside it. Then Terradon.
Then you. Four backs to the wall, late light.
Motion: camera holds, wide and still. 0.5 s: Wombolder sits; 2.0 s:
Terradon sits; 3.5 s: you sit (the rig's idle, lowered). The caption at
4.5 s. No shake. Sound: nothing but a breeze.
No bubble: "Scoot over." is said once, in the fight, when Wombolder
walks into the last circle ("Hold the Mountain", step 3), where it is
the player's cue; here the sitting says it.
EN: _Caption:_ Nobody said anything for a while. It was a good while.
VI: _Chú thích:_ Một lúc lâu không ai nói gì. Một lúc lâu dễ chịu.

#### Panel 14 · close · eye level · 4 s

Draw: Cragmuff, close, by the same wall in the same late light, horns dim.
Wombolder's grin at the edge of the frame. No crack in the floor: the
panel says Cragmuff isn't the cause, not where the cause is (the story
review "The Eighth Note", point 2).
Motion: camera pushes in slowly on Cragmuff (3 s). Bubbles at 0.5 s,
2.0 s and 3.2 s (Wombolder's). Sound: the faintest flat hum.
EN: **Cragmuff:** It's not me. It was never me. <br> **Cragmuff:** …Hmph.
Tell no one I sat down. <br> **Wombolder:** Telling everyone.
VI: **Cragmuff:** Không phải ta. Chưa bao giờ là ta. <br>
**Cragmuff:** …Hừ. Cấm kể với ai là ta đã ngồi xuống. <br> **Wombolder:**
Kể hết luôn.

#### Panel 15 · establishing · eye level · 5 s · the note

Draw: morning in Pillarfoot, the square and its six stone houses, the
Coliseum's gate open behind. Cragmuff bonks the Humming Pillar; Mayor Plod
and Acorn come walking in from the houses on the right. Far: the open gate; middle: the square;
near: a doorframe.
Motion: 0.5 s: Cragmuff's bonk (basic), strong shake, lettered **BONK!**
lands; 1.0 s: out of it rings, clean and big, **DO~** (vi **ĐÔ~**), which
holds; camera pulls out over the square (3 s). 3.5 s: the
caption. 4.2 s: in the corner, small and cream, **mm~**. Sound: the bonk,
then one clean bell-like note.
EN: _Caption:_ The Vale rang true. For one night.
VI: _Chú thích:_ Thung Lũng ngân chuẩn tông. Được một đêm.
(Not "One note back in tune. Six to go.": a progress bar, not an ending;
the story review "The Eighth Note", point 5. "For one night" hands over
to the cliffhanger's night.)

### The cliffhanger

The two are in the day's order (the review asked for 16 and 17 to be
reordered once panel 14 no longer says "under"): the morning's royal
order first, the question chapter 2 answers; then that night's hum, the
question the whole story answers, last.

#### Panel 16 · medium · high angle, down at the well · 4.5 s

Draw: the same morning, later. Pillarfoot's dry well is full to the brim with seawater
(the Vale's wells run to the sea: chapter 2 says so, and sends Terradon's
bottle back the same way).
A bubble bobs on it, a royal seal on it and a scroll inside. Mayor Plod
and Wombolder lean over the rim. Near: a dripping bucket.
Motion: camera tilts down to the bubble (1.5 s); the bubble bobs. 1.6 s:
the scroll's words fade in, lettered (these are words, so they are
translated). Bubbles at 2.5 s and 3.5 s. Sound: water lapping; a bubble's
soft wobble.
EN: _Lettered on the scroll:_ **BY ROYAL ORDER: TUSSLERS KEEP OUT.** <br>
**Mayor Plod:** This well hasn't been wet in a hundred years. <br>
**Wombolder:** …Who's "royal"?
VI: _Chữ trên cuộn giấy:_ **THEO LỆNH HOÀNG GIA: CẤM DÂN VỜN BÉN MẢNG.**
<br> **Mayor Plod:** Cái giếng này khô cả trăm năm rồi mà. <br>
**Wombolder:** …Hoàng gia là ai dị?

#### Panel 17 · wide, then close · eye level · 5 s

Draw: night inside the Coliseum, empty and blue, Cragmuff asleep against
its wall. Then, in the same panel, its face, close.
Motion: camera pushes in on Cragmuff's sleeping face (4 s). 1.0 s:
lettered, small and flat, rising from the floor: **hmmm…**. 3.5 s: its head
stirs (its ears aren't parts of their own in its rig). No bubble from Cragmuff. Sound: the
flat hum from under the floor, once; then silence.
EN: _Caption:_ That night, the ground hummed back.
VI: _Chú thích:_ Đêm đó, mặt đất ngân đáp lại.
(Not "under the Coliseum": where it hums from is said once, in chapter
6; the story review "The Eighth Note", point 2.)

**The next-chapter card:** chapter 2's title, Tidelotl's silhouette in its
color, and its release date when one is set: "Chapter 2 · Tide's Out ·
out <day>" (vi: "Chương 2 · Lúc Triều Rút · ra <ngày>"), or "Coming soon"
(vi: "Sắp ra mắt").

Every chapter's closing letters its Keeper's note, before its cliffhanger: DO, RE, MI, FA, SOL,
LA, TI (vi: ĐÔ, RÊ, MI, FA, SON, LA, SI). After chapter 7 the scale hangs
on TI, and players have been reading it climb for seven chapters without
being told. The finale's last lettering is the note that finishes it:
**DO!** (vi: **ĐÔ!**). "Đô" is how the note is written in Vietnamese
music; "Đồ!" alone reads as the start of name-calling and "Đố" as a dare
(the review's point 13). So panel 15 letters **DO~** in English and
**ĐÔ~** in Vietnamese.

**New for the rigs:** a `sit` pose (panels 4, 9, 12, 13, 14), for every
champion and for Cragmuff. Built with the panels, on
`claude/story-ch1-panels` (not on main yet, 22 Dec).

Voice check against docs/localization.md: US English, "you", contractions;
no chat abbreviations, no memes, no insult, nothing rude; slang at most
once a line (none needed here). Vietnamese: "bạn", "tui" for Wombolder,
"ta" for Cragmuff (NEW: bosses have no voice yet), particles _nè, ha, hông,
hổng, xíu, luôn_; no chat abbreviations. Buttons stay plain ("Skip",
"Next": vi "Bỏ qua", "Tiếp").

## Vocabulary

Every name and term the chapter adds or leans on, the list the other four
languages are written from. Region and village: the region's name is
settled (02-chapters.md); everything else is a working name.

| English                                                                                                                                                                 | Tiếng Việt                                                                                                                                                       | Kind              | Note for translators                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| Stonewool Vale                                                                                                                                                          | Thung Lũng Len Đá                                                                                                                                                | place             | settled; wool + stone, like Cragmuff's coat                                                               |
| Pillarfoot                                                                                                                                                              | (working) Chân Cột                                                                                                                                               | place             | the village at the pillar's foot                                                                          |
| Trail's End, the Old Columns, the Amber Dig, the Gladiators' Camp, the Coliseum Gate                                                                                    | (working) Cuối Đường Mòn, Cột Cổ, Mỏ Hổ Phách, Trại Đấu Sĩ, Cổng Đấu Trường                                                                                      | places            | plain descriptions; translate the meaning                                                                 |
| the Humming Pillar                                                                                                                                                      | Cột Ngân                                                                                                                                                         | place             | it hums; ties to the Hum                                                                                  |
| Hi. · Don't Wake the Mountain · Echoes in the Columns · Old Hands · Rockfall Run · Plan C · Knock · A Mountain Doesn't Ask · The Pillar That Hums · The Undefeated Rump | (working) Chào. · Đừng Đánh Thức Núi · Echo Giữa Hàng Cột · Tay Lão Luyện · Chạy Đá Lở · Kế C · Gõ Cửa · Núi Thì Không Nhờ Ai · Cột Biết Ngân · Cái Mông Bất Bại | stage names       | "Plan C" is a joke on Wombolder's plans; "Rump" is a gentle joke, never rude                              |
| Mayor Plod, Pebble, Granny Moss, Cinnamon, Coach Cocoa, Dusty, Sir Prickle, Acorn, Mint, Sandy                                                                          | the same, or the pet look's own name in the language                                                                                                             | residents         | each is a Shop look's name or pun on it (`pets.ts`); keep the pun's idea                                  |
| amber chip                                                                                                                                                              | mảnh hổ phách                                                                                                                                                    | item              |                                                                                                           |
| Notebook pages: The Last Time, Why It Bonks, Morning Bonks, Echoes, Amber                                                                                               | (working) Lần Trước, Vì Sao Nó Húc, Những Cú Húc Buổi Sáng, Echo, Hổ Phách                                                                                       | Notebook pages    | "bonk" is a sound joke: any cute bump word                                                                |
| Cragmuff's Bestie                                                                                                                                                       | Bestie của Cragmuff                                                                                                                                              | title             | settled pattern for every chapter's title                                                                 |
| Stonewool (frame)                                                                                                                                                       | (working) Len Đá                                                                                                                                                 | frame             |                                                                                                           |
| the Hum                                                                                                                                                                 | Tiếng Ngân                                                                                                                                                       | term              | settled                                                                                                   |
| off-key                                                                                                                                                                 | lệch tông                                                                                                                                                        | term              | settled                                                                                                   |
| tussle                                                                                                                                                                  | vờn                                                                                                                                                              | term              | settled; playful fighting, never violent                                                                  |
| Keeper                                                                                                                                                                  | Thú Giữ Nốt                                                                                                                                                      | term              | settled                                                                                                   |
| off-key Echo                                                                                                                                                            | Echo lệch tông                                                                                                                                                   | term              | "Echo" stays a name                                                                                       |
| ultimate                                                                                                                                                                | Tuyệt chiêu                                                                                                                                                      | game word         | from the glossary: the T2 card says "Không tuyệt chiêu"                                                   |
| Holding (Cragmuff's bar)                                                                                                                                                | Đang Gồng                                                                                                                                                        | status            | one word on the boss bar                                                                                  |
| "Cragmuff sits down."                                                                                                                                                   | "Cragmuff ngồi xuống."                                                                                                                                           | stage end         | replaces "defeated!" for this stage                                                                       |
| DO                                                                                                                                                                      | ĐÔ                                                                                                                                                               | lettered note     | the scale in each language's own spelling: es DO, zh-Hans/ja/ko as their solfège is written (not checked) |
| BY ROYAL ORDER: TUSSLERS KEEP OUT.                                                                                                                                      | THEO LỆNH HOÀNG GIA: CẤM DÂN VỜN BÉN MẢNG.                                                                                                                       | lettered words    | Tidelotl's pompous decree: translated, keep it grand and a bit silly                                      |
| Chapter 2 · out <day> · Coming soon                                                                                                                                     | Chương 2 · ra <ngày> · Sắp ra mắt                                                                                                                                | next-chapter card | plain                                                                                                     |
| hmmMMmm~, Zzz, KRUMP!, FWUMP, SNORT, BONK!, mm~, hmmm…                                                                                                                  | the same                                                                                                                                                         | lettered sound    | never translated                                                                                          |

## Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice. Spanish, Simplified Chinese, Japanese and Korean are written at
  build time, before the chapter merges, from the vocabulary above.
- The three longest lines, in characters: in English, panel 9 (72), panel
  8 (66), panel 3b (65); in Vietnamese, panel 8 (75), panel 9 (72), panel 5
  (69). All under 80; panel 8 is a caption and takes the wide panel. The
  cliffhanger's lines are shorter. Lines added after the story review "The
  Eighth Note" (21 Dec), counted by script: panel 1's caption 70 (vi 72),
  panel 12's "whole mountain" 66 (vi 58), panel 3a's premise 38 (vi 50),
  panel 8a's 44 (vi 49), panel 15's caption 34 (vi 41); all under 80.
- Puns to carry by meaning: "Plan C" (every plan is the same plan), "the
  Undefeated Rump", "bonk". Wombolder's "tui" and Terradon's "nhóc"/"con"
  have no word-for-word match: give each speaker its own register (a
  country kid; a sleepy great-grandparent).
- For the build: every line through `t()` in the `story` area, six
  languages in the same change; the language specs at 667 × 375 in Spanish
  and Vietnamese, with the clearance and font-fallback checks (CLAUDE.md,
  rules 6, 8, 9). The story has no legal wording.

## What the chapter pays

From [05-rewards.md](05-rewards.md), which has the reasons:

| For                                      | Coins     | Also                                                                                                                                                                                    |
| ---------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                                                                                                                |
| First clear of T8                        | 150       | 200 XP; 8 shards; the title **Cragmuff's Bestie** (vi: Bestie của Cragmuff); the chapter's stamp; the note **DO** (vi ĐÔ) to sound in the Plaza; the small Cragmuff moves into your den |
| First clear of S2                        | 50        | 100 XP; 2 shards                                                                                                                                                                        |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                                                                                                                        |
| All eight amber chips                    | 60        | the page "Amber"                                                                                                                                                                        |
| Star chest, 6 stars                      | 60        | the chapter's **comic stickers**                                                                                                                                                        |
| Star chest, 12 stars                     | 100       | the **Stonewool frame** (Epic)                                                                                                                                                          |
| Star chest, 18 stars                     | 140       | 10 shards                                                                                                                                                                               |
| Star chest, 24 stars                     | 200       | the **Trail's End entrance** (Legendary) and **Cragmuff's knockout finish**; the chapter's stamp turns gold                                                                             |
| **The chapter, everything done**         | **1,180** | 980 XP, 32 shards, a title, a frame, an entrance, stickers, a note, a small Keeper, a knockout finish, five Notebook pages; 1,000 coins and 900 XP of it in the stage-list form         |
| Friendship: Wombolder and Terradon       |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                                                                                                           |

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars. Encores pay no coins and no extra XP: the
chapter's eight ring its stamp, and every Encore across the story gives the
title **Perfect Pitch** and the frame **Encore**
([05-rewards.md](05-rewards.md)). In the stage-list form, the side quests'
120 coins and the chips' 60 wait for the region.

**The trim's rewards.** Cutting T6 and S1 took 120 first-clear coins, 200
XP and 4 shards off the chapter. Main then moved the chests from 8/16/24
stars to 6/12/18/24 and put the shards and the entrance in them
(docs/story-rewards.md on main, which has the reasons and the measured
fight times); this table is main's (`chapters/c1.ts`, checked at `3637f73`,
22 Dec).

**The new prizes** (chosen by the owner on 21 Dec, as LEAD relayed on issue
#320): the stickers (`stickers-c1`), the note, the small Cragmuff and its knockout finish
are not in main's `c1.ts` yet; each comes with the session that builds it.
Coins, XP and shards don't change.

XP rose in the second pass (the review's point 15: a story stage paid less
XP a minute than a lost PvP match); coins are unchanged.

## Drawn live, or painted in: what the 2.0 bodies change

All 18 champions get new bodies in version 2.0. Checked in the comics' code
on `claude/story-ch1-panels` on 22 Dec:

- **Drawn live from the rig, so they follow by themselves:** every champion
  and guest in every panel: you (in your skin), Wombolder, Terradon,
  Pangrove, Acorn, Plod, Coach Cocoa and Cragmuff. Reduce motion's stills
  and "Previously" use the same rigs.
- **No picture file has a champion painted into it.**
- **Painted from a boss's drawing:** `tidelotl-shape.webp` (the last page's
  shape in deep water) is made from `drawTidelotlStill` by
  `scenery/paint/tidelotl-shape.ts`. Paint it again if Tidelotl's own
  drawing changes; the champions' new bodies don't touch it.
- **To look at again by eye once the bodies change:** the sitting pose
  (it moves each champion's own legs), who touches whom, and each bubble's
  tail, which ends at the speaker's head.
- **To look at again once the bosses are redrawn:** Cragmuff's pen line. A
  comic draws it from the raid's own file with a dark line round it and a
  soft painted shadow (LEAD's OK, 22 Dec).

## The story review "The Eighth Note" (21 Dec)

Account 1's review (issue #320, comment 7899637749), taken as LEAD planned
it (7899812281). Done in this file: the cold open and why you came (panel
1); the premise said once (panel 3a); "Scoot over." once, in the fight
(panel 13 has none); "It's not me" (panel 14) and no "under" in chapter
1 (panels 12, 14, 17); the cliffhanger in the day's order; the "whole
mountain" line back (panel 12); Coach Cocoa's Echo line on the main trail
(panel 8a, instead of a wave); panel 15's ending; the first Shared Meteor
on Terradon, a returning line per raid chapter and the allies' own nudges
in "Hold the Mountain"; T6's star worded as main counts it ("after
falling under 30% health": `round-from-below`, 0.7 lost; main was right,
this file's wording was not).

**Opponents, recounted** (21 Dec, from `chapters/c1.ts` on main
`dbd118b`): Wombolder or an Echo of it is a named foe in 6 of the 10
stages (T1, T2, T4, T5, T6, S2), as the review's reviewer counted. The
trim below brings it down.

**The trim** (LEAD's OK, 21 Dec) is in this file: T6 and S1 cut, T4's
foes role Echoes, 14 panels. The stage rows on main (`chapters/c1.ts`)
have it too, with the chests at 6/12/18/24.

## What was checked, and what was not

Checked on origin/main (`29cdd54` in the first pass, `d774f6f` in the
second): the courts (`ARENAS`), the match rules (`MUTATORS`) and arcade
events (`ARCADE_EVENTS`, `arcade.ts`), that bots don't play Crown Hill's
circle (`bot.ts`), the Spire's zone 1 floor 5 captain and its escort
(`packages/shared/src/spire.ts`), the raid tricks (`RAID_PERKS`), the
raid's party size, self-revive and rites (`apps/server/src/raid.ts`), the
Lobby lines marked † (`i18n/areas/quips/en.ts`, `vi.ts`), the pet looks'
Shop lines (`pets.ts`), the rig's poses (`animation/controller.ts`) and
moods (`creature-design.ts`), and the bubble lengths (by script).

Not checked: how long each stage takes (pars are starting points); whether
the allies' numbers in section 3a balance (no raid simulation run); the
other four languages' spelling of the note; the mocks at 667 × 375.
