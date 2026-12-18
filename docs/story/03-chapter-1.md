# Chapter 1 in full: "A Mountain Doesn't Ask"

vi: "Núi Thì Không Nhờ Ai" · Earth · Keeper: Cragmuff · leads: Wombolder
and Terradon · 35–45 minutes on a first pass.

Design only. Numbers for rewards are the ones in
[05-rewards.md](05-rewards.md); numbers for fights (health, pars) are
starting points to be measured before the chapter ships.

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

| #   | Quest                       | Steps                                                                                                                                                                                                                                                    | Stage | Opens                                                          |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------- |
| 1   | **The Boulder in the Road** | Walk east from the signpost. A boulder blocks the road. Poke it (interact) three times: it is Terradon. Wombolder bursts out of the ground to say hi. Tussle (T1)                                                                                        | T1    | Pillarfoot, the Amber Dig                                      |
| 2   | **Don't Wake the Mountain** | Mayor Plod explains: loud things bring the rocks down, and Cragmuff charges anyone on the east road. Wombolder's Plan A is to tunnel under. Follow it into the Dig; off-key Echoes are in the tunnel. Fight quietly (T2). The tunnel caves in behind you | T2    | the road to X1 (Wombolder shoves the rockfall aside in a sulk) |
| 3   | **Echoes in the Columns**   | Plan B: go over. Climb to the Old Columns and clear the Echoes (T3). Meet Pangrove and its sprout                                                                                                                                                        | T3    | Gladiators' Camp                                               |
| 4   | **Old Hands**               | Coach Cocoa won't let anyone near the canyon who can't fight beside a friend. Terradon has arrived (it set off yesterday). Spar two on two (T4)                                                                                                          | T4    | the canyon path's head                                         |
| 5   | **Rockfall Run**            | Take the canyon path. An Echo is waiting halfway, and the cliffs are coming down (T5). Clear rockfall X2 with what fell                                                                                                                                  | T5    | the lower road                                                 |
| 6   | **Plan C**                  | Three plans, three bounces. Wombolder decides the problem is you. Tussle it properly (T6). Afterwards Terradon, awake at last: "Ask why it hasn't moved."                                                                                                | T6    | the Coliseum Gate (X3: Wombolder and you, together, for once)  |
| 7   | **Knock**                   | Sir Prickle won't open the Gate without the old knock: someone has to hold the pillar's ring until it rings. Echoes object (T7)                                                                                                                          | T7    | the Gate                                                       |
| 8   | **A Mountain Doesn't Ask**  | Go in. Cragmuff (T8), then the closing comic                                                                                                                                                                                                             | T8    | chapter 2 on the world map                                     |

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

### 2. The Pillar That Hums (side stage S1) · from Pebble

- **Starts:** after main quest 2. The Humming Pillar in the square is
  cracked, and Pebble can mend it with amber.
- **Steps:** (1) Fetch three amber plugs from the Dig (they glow; one is on
  a cart you have to push). (2) Hold them while Pebble fits them. (3) The
  mended pillar rings, flat and loud, and every off-key Echo in earshot
  comes to it. Hold the square (S1).
- **Tells:** the Vale's pillars are tuning posts. Cragmuff doesn't charge
  them by mistake: bonking them, one each morning, is how it tunes the
  mountain. (This is the raid's "Bait its charge into a pillar", from the
  other side.)
- **Pays:** 30 coins, 20 XP, the page **"Why It Bonks"**, and S1's first
  clear.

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

Small faceted chips that chime when you walk near (so they can be found by
ear as well as by eye; the chime rises as you get closer). All eight give
the page **"Amber"** and 60 coins.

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

Ten, thirty stars. Courts are the game's own. "Echo" means an off-key
Echo: a champion's kit on a bot, as on the Spire. Bot levels are the
game's (Easy, Normal, Hard).

| Stage | Name                    | Court                    | The fight                                                                                                                    | Rule                                                                                        | ★ 2 (skill)                          | ★ 3 (story)                                 |
| ----- | ----------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------- |
| T1    | Hi.                     | Sandstorm Canyon         | A duel with Wombolder (Easy), first to two rounds                                                                            | none                                                                                        | Win a round above half health        | Land your ultimate once                     |
| T2    | Don't Wake the Mountain | Crystal Hollow           | Two Echoes, one after the other (Easy): Pangrove, then Terradon                                                              | **No ultimate.** The ultimate button shows a hush mark, and the stage's card says why       | Finish in under 1:30                 | Use each of your three skills at least once |
| T3    | Echoes in the Columns   | the Spire's zone 1 court | Three waves of Echoes (2, 3, 3), in the Spire's roles: front-liner, caster, skirmisher (Easy)                                | waves                                                                                       | Never go down                        | Finish in under 2:00                        |
| T4    | Old Hands               | Sandstorm Canyon         | Two on two: you and Terradon against Echoes of Wombolder and Pangrove (Easy), first to two rounds                            | an ally                                                                                     | Terradon never goes down             | Finish in under 1:30                        |
| T5    | Rockfall Run            | Sandstorm Canyon         | A duel with an Echo of Terradon (Normal) while rocks fall                                                                    | **Rockfall:** Meteor Mayhem's rule (a rock every 3.2 s, shown 1.3 s before it lands)        | Be hit by at most one rock           | Lead the Echo under a rock                  |
| T6    | Plan C                  | Crystal Hollow           | A duel with Wombolder (Normal), first to three rounds                                                                        | none                                                                                        | Win a round losing under 30% health  | Win as Terradon, Wombolder or Pangrove      |
| T7    | Knock                   | the Spire's zone 1 court | Hold the pillar's ring against two Echoes (Normal) until it rings                                                            | **Hold the hill:** Crown Chase's rule (18 s in the ring; here the ring stays at the pillar) | Hold it for 8 s without stepping out | Finish in under 1:20                        |
| T8    | A Mountain Doesn't Ask  | Raid Coliseum            | Cragmuff, with Wombolder and Terradon beside you, then "Hold the Mountain" (below)                                           | the raid, `story` variant                                                                   | Nobody goes down, allies included    | Bait its charge into three pillars          |
| S1    | The Pillar That Hums    | the Spire's zone 1 court | Four waves round the mended pillar (Easy, then Normal)                                                                       | waves, and hold the hill                                                                    | The ring is never empty for 5 s      | Finish in under 2:00                        |
| S2    | The Undefeated Rump     | Sandstorm Canyon         | A duel with Echo Captain Wombolder (Normal), who borrows Cragmuff's eruptions (the Spire's floor 5 captain and its mechanic) | the elite's eruptions                                                                       | Never be hit by an eruption          | Win without your ultimate                   |

Notes:

- Every star goal is something the game server already knows or can count
  in the fight: time, health, downs, ultimates and skills used, hazard hits
  on you and on the enemy, time in a ring, pillars broken, the champion you
  picked. None depends on what the client says.
- T6's third star invites the mirror match. Walking in as Wombolder and
  tussling Wombolder gets the twin line: "Nice rump. Familiar."
- T5's third star teaches what the raid then asks: put the danger where
  you want it.
- Picking a fighter: the pick room, as for any match. Pets come along, and
  their powers work, as in every fight where no enemy is a person
  (docs/pets.md).

## T8: Cragmuff, and "Hold the Mountain"

**The fight before it** is Cragmuff's raid as players know it, made a
story stage:

- Solo, with two allies played by the raid's own stand-in AI (the one that
  takes over a disconnected raider's champion): Wombolder and Terradon.
  Their raid tricks are the game's (`RAID_BOSS_PERKS`): Wombolder's Burrow
  Rush and Landslide: "Charge Cragmuff into a pillar for 25 extra stagger."
  Terradon's Stone shell: "Stops a charge head-on, taking half damage and
  staggering the boss." They talk in the callout line
  as they do it.
- The three chapters keep their names (Wake the mountain, Break the armor,
  Heart of the mountain) and their lessons, with less health, so the whole
  stage runs three to four minutes. No rite drafts between chapters: a line
  of dialogue instead. One self-revive, as a solo raid on a one-star boss
  has.
- Everything the raid teaches stays: bait the charge into a pillar, jump
  the slam, leave the debris circles, and **gather under the Shared
  Meteor**, the gold circle whose damage "is split between everyone
  standing in it". The allies run to you for it every time. This is the
  set-up.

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
   against the wall. "Scoot over." Two pips. **Four seconds in,** Terradon,
   slowly. Three pips.
4. **The fourth pip is yours.** Nothing says so. Walk in.
5. **It lands.** Split four ways, it is a small hit on each, and nobody
   falls. The Vale stops shaking. Cragmuff sits down (a raid ends on
   "{boss} defeated!" today; this stage ends on "Cragmuff sits down."). The
   stage is cleared.

If you don't walk in: it lands on the three of them. They stagger and
stand, and the circle forms again. The second time the allies look at you.
The third time the game's own green "go here" arrow (the raid's
way-out arrow, `--tx-ok`) points at the circle. You can't be hurt while
you stand outside and the stage can't be lost here: the beat is waiting
for you, however long you take.

Why it works: for the whole fight the gold circle has meant "everyone,
help me carry this", and you have been the one carried. The last one is on
the boss. A player who has understood the mechanic understands the
chapter, with no words.

What it needs: the raid's Shared Meteor as it is (target, size and timer
as data), a "holding" state in which the boss can't be hit and doesn't
attack, two scripted walks for the allies, and the answer arrow. Reduce
motion: no shake when it lands, the dust a still frame.

Effects: nothing new. The landing is the Shared Meteor's own. The dust is
the Coliseum's. Fades in and out; nothing blinks (CLAUDE.md, "Effects fade
in and out").

## Sample panels

Fifteen panels from the chapter, in English and Vietnamese, for the owner
to judge the voice. A mock of panels 2 and 3 as they would look in the game:
[mockups/01-comic-panel-en.webp](mockups/01-comic-panel-en.webp)
([Vietnamese](mockups/01-comic-panel-vi.webp)).

**How long a bubble may be.** A phone at 667 × 375 is the limit: a bubble
there shows three lines at most, about 40 characters in a narrow panel and
80 in a wide one (in the mock, Terradon's 36 characters take three lines
in the narrow panel at 667 px). So no bubble or caption here is over 80
characters in either language, a longer thought is two bubbles, and the
page's layout gives a long line the wide panel. The build holds every line
to it with a unit test on the story's words.

How to read them: **Picture** names who is drawn and in which of the rig's
real poses (`AnimationState`: idle, wave, hurt, victory, dash, basic,
skill; moods: happy, hurt, dizzy, focus). "You" is your own champion in
your own skin. Lettered sound is the same in every language. Lines marked
† are the champion's own Lobby lines, word for word
(`i18n/areas/quips/en.ts` and `vi.ts`), so a player hears a voice they
know.

### Opening (before T1)

| #   | Picture                                                                                                            | English                                                                                                                | Tiếng Việt                                                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Wide. The road, a boulder across it, you in front, small. Lettered under the ground, wobbly: **hmmMMmm~**          | _Caption:_ Stonewool Vale. The road east is shut. By a rock.                                                           | _Chú thích:_ Thung Lũng Len Đá. Đường về phía đông bị chặn. Bởi một cục đá.                                                               |
| 2   | Close. The boulder opens one eye: Terradon, idle. Lettered: **Zzz**                                                | **Terradon:** Mmm… five more minutes… or fifty… †                                                                      | **Terradon:** Ừm… năm phút nữa… hay năm chục phút… †                                                                                      |
| 3   | The ground bursts. Wombolder, victory pose, dirt flying. You, hurt pose, knocked back a step. Lettered: **KRUMP!** | **Wombolder:** Dug a tunnel just to say hi. Hi. † <br> **Wombolder:** You're new. New ones get a tussle. It's manners. | **Wombolder:** Tui đào nguyên cái hầm để chào bạn. Chào. † <br> **Wombolder:** Mặt mới ha. Mặt mới là phải vờn một trận. Phép lịch sự đó. |
| 3a  | Your reply (pick one)                                                                                              | ▸ Bring it. <br> ▸ …Is the rock okay?                                                                                  | ▸ Chơi luôn. <br> ▸ …Cục đá đó có sao hông?                                                                                               |
| 3b  | Only after "Is the rock okay?": Wombolder, idle, not looking round                                                 | **Wombolder:** That's Terradon. It's fine. It's been fine for two hundred years.                                       | **Wombolder:** Cụ Terradon đó. Khỏe re. Khỏe suốt hai trăm năm rồi.                                                                       |

### After T1

| #   | Picture                                                                                                | English                                                                                                                                                                                                          | Tiếng Việt                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 4   | Wombolder sitting, dizzy mood. You, wave pose, a paw out to help it up. Under the ground: **hmmMMmm~** | **Wombolder:** Good tussle. Okay. Now hold still. Feel that?                                                                                                                                                     | **Wombolder:** Vờn đã ghê. Rồi, giờ đứng yên nè. Thấy gì hông?                                                                                                                                         |
| 5   | Wombolder pointing east. Far off, the Coliseum, small, its gates shut. Terradon behind, eyes closed    | **Wombolder:** The Hum's gone wonky. Old Cragmuff shut itself in the Coliseum. <br> **Wombolder:** It charges anyone on the road. So. Plan A. I bulldoze. <br> **Terradon:** …That's every plan you've ever had… | **Wombolder:** Tiếng Ngân lệch tông rồi. Lão Cragmuff tự nhốt mình trong Đấu Trường. <br> **Wombolder:** Ai bén mảng tới là nó húc. Nên. Kế A. Tui ủi. <br> **Terradon:** …Kế nào của con cũng vậy mà… |

### Along the way

| #   | Picture                                                                                                    | English                                                                                                                                                                                  | Tiếng Việt                                                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6   | After T2. The tunnel mouth, caved in. Wombolder, hurt mood, dirt on its nose. Lettered: **FWUMP**          | **Wombolder:** Plan A was a warm-up. <br> ▸ What's Plan B? <br> **Wombolder:** Bulldoze harder.                                                                                          | **Wombolder:** Kế A là khởi động thôi. <br> ▸ Vậy Kế B là gì? <br> **Wombolder:** Ủi mạnh hơn.                                                                    |
| 7   | The Old Columns. Pangrove, happy mood. The sprout on its head is bent hard to the east, like a weathervane | **Pangrove:** Don't mind the sprout. It's been doing that all week. Pointing. <br> **Pangrove:** Probably nothing.                                                                       | **Pangrove:** Kệ cái mầm đi. Cả tuần nay nó vậy á. Cứ chỉ chỉ. <br> **Pangrove:** Chắc hổng có gì đâu.                                                            |
| 8   | The dry well. Acorn, a Sproutling in a cap, humming. One lettered note floats up, green: **mm~**           | _Caption:_ Acorn hums one note, all day. Nobody in the village can say which.                                                                                                            | _Chú thích:_ Acorn ngân nga đúng một nốt, suốt ngày. Cả làng không ai biết đó là nốt gì.                                                                          |
| 9   | After T6. Wombolder sitting, dizzy. Terradon, focus mood, eyes open for the first time in the chapter      | **Terradon:** Little one. You keep asking how to get past it. Ask why it hasn't moved. <br> **Wombolder:** …Because it's stubborn? <br> **Terradon:** Because it's holding something up. | **Terradon:** Nhóc à. Con cứ hỏi làm sao vượt qua nó. Sao hổng hỏi vì sao nó đứng yên. <br> **Wombolder:** …Tại nó lì? <br> **Terradon:** Tại nó đang đỡ một thứ. |
| 10  | The Gate. Sir Prickle, a Quillpup in a tiny helm, one paw up                                               | **Sir Prickle:** Halt! Nobody goes in! <br> **Sir Prickle:** Also nobody has come out. I'm starting to worry.                                                                            | **Sir Prickle:** Đứng lại! Không ai được vô! <br> **Sir Prickle:** Mà cũng chưa ai đi ra hết. Mình bắt đầu lo rồi đó.                                             |

### The Keeper

| #   | Picture                                                                                                                                         | English                                                                                                                               | Tiếng Việt                                                                                                                                       |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 11  | Full width. Cragmuff, head down, steam from its nostrils. Lettered: **SNORT**. Wombolder, tiny, in front of it                                  | **Cragmuff:** Hmph. Go away. <br> **Wombolder:** No. <br> **Cragmuff:** …Hmph.                                                        | **Cragmuff:** Hừ. Đi chỗ khác. <br> **Wombolder:** Hông. <br> **Cragmuff:** …Hừ.                                                                 |
| 12  | After the fight. Dust settling. Cragmuff sitting, dizzy, not meeting anyone's eye                                                               | **Cragmuff:** The ground hums wrong. Under my Coliseum. <br> **Cragmuff:** A mountain can't be out of tune. So I held it still.       | **Cragmuff:** Đất ngân sai. Ngay dưới Đấu Trường của ta. <br> **Cragmuff:** Núi thì không được lệch tông. Nên ta giữ cho nó yên.                 |
| 13  | **The quiet panel. No joke here.** Wombolder sits and leans its rump on the wall beside Cragmuff. Then Terradon. Then you                       | **Wombolder:** Scoot over. <br> _Caption:_ Nobody said anything for a while. It was a good while.                                     | **Wombolder:** Xích qua xíu. <br> _Chú thích:_ Một lúc lâu không ai nói gì. Một lúc lâu dễ chịu.                                                 |
| 14  | Cragmuff, looking at the ground between its hooves                                                                                              | **Cragmuff:** It's under me. It was never me. <br> **Cragmuff:** …Hmph. Tell no one I sat down. <br> **Wombolder:** Telling everyone. | **Cragmuff:** Nó ở dưới chân ta. Chưa bao giờ là ta. <br> **Cragmuff:** …Hừ. Cấm kể với ai là ta đã ngồi xuống. <br> **Wombolder:** Kể hết luôn. |
| 15  | Morning in Pillarfoot. Cragmuff bonks the Humming Pillar. The village wakes up. Lettered, big: **BONK!** and, ringing out of it, clean: **DO~** | _Caption:_ One note back in tune. Six to go. <br> _Small, in the corner, green:_ **mm~**                                              | _Chú thích:_ Một nốt đã chuẩn tông. Còn sáu nốt nữa. <br> _Nhỏ xíu ở góc, màu xanh lá:_ **mm~**                                                  |

Every chapter's last panel letters its Keeper's note: DO, RE, MI, FA, SOL,
LA, TI (vi: ĐỒ, RÊ, MI, FA, SON, LA, SI). After chapter 7 the scale hangs
on TI, and players have been reading it climb for seven chapters without
being told. The finale's last lettering is the note that finishes it (vi:
ĐỐ).

Voice check against docs/localization.md: US English, "you", contractions;
no chat abbreviations, no memes, no insult, nothing rude; slang at most
once a line (none needed here). Vietnamese: "bạn", "tui" for Wombolder,
"ta" for Cragmuff (NEW: bosses have no voice yet), particles _nè, ha, hông,
hổng, xíu, luôn_; no chat abbreviations. Buttons stay plain ("Skip",
"Next": vi "Bỏ qua", "Tiếp").

## What the chapter pays

From [05-rewards.md](05-rewards.md), which has the reasons:

| For                                      | Coins     | Also                                                                                             |
| ---------------------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 60 XP each; 2 Void Shards for the champion you won with                                          |
| First clear of T6                        | 70        | 80 XP; 2 shards                                                                                  |
| First clear of T8                        | 150       | 150 XP; 8 shards; the title **Cragmuff's Bestie** (vi: Bestie của Cragmuff); the chapter's stamp |
| First clear of S1 and S2                 | 50 each   | 60 XP each; 2 shards                                                                             |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                                 |
| All eight amber chips                    | 60        | the page "Amber"                                                                                 |
| Star chest, 10 stars                     | 80        |                                                                                                  |
| Star chest, 20 stars                     | 120       | the portrait frame **Stonewool** (Epic)                                                          |
| Star chest, 30 stars                     | 200       | the chapter's stamp turns gold                                                                   |
| **The chapter, everything done**         | **1,200** | 790 XP, 26 shards, a title, a frame, five Notebook pages                                         |
| Friendship: Wombolder and Terradon       |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                    |

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars.
