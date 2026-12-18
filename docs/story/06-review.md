# Story mode: review of the design

A review of "The Eighth Note" (docs/story, README to 05-rewards and the
mocks, branch `claude/story-design` at `efcc605`), written 18 Dec 2026 by an
account 1 session for the LEAD and the owner. It changes none of the other
documents: their session owns them. Game facts are checked on `origin/main`
at `b356405` (17 Dec, 9:31 PM PT); the design cites `29cdd54`, and nothing
the review relies on differs between the two. "Not checked" marks what I
could not check.

The owner's decisions are taken as given and not argued again: you play as
your own champion; the tone is funny with heart; the name Fawnfare, the
Vietnamese names and the seven region names; 9,440 coins; the Mythical-tier
aura and entrance as the prize; the green mode colour; level 7.

## Tóm tắt cho chủ game

Thiết kế tốt và chịu khó: thế giới, giọng văn và cú twist "nốt thứ tám"
đều dựa trên những gì game đã có (tên tầng Spire là "Choir", pet Sproutling
"ngân nga"), phần thưởng tính đúng, và hầu hết các con số kiểm lại trên main
đều đúng. Nhưng có năm chỗ nên sửa trước khi xây:

1. **Màn boss với hai tướng đồng hành chưa chơi được như mô tả.** AI đồng
   hành hiện có (AI "đứng thay" khi người chơi rớt mạng) không biết dụ
   Cragmuff húc vào cột, đoán bừa con Inkpurr thật, và đứng im khi không
   phải Người Mơ ở trận Snoozaku. Thêm hai bot vào phòng raid thì game tính
   là đội 3 người: boss gấp ~2,6 lần máu (Cragmuff ~3.175 → ~8.372), mất
   lượt tự hồi sinh, đòn đơn đánh trúng hai người. Cần một quy tắc riêng:
   chỉ tính người thật, đồng minh là "bạn đồng hành" boss ít nhắm tới, và
   viết thêm AI cho từng boss.
2. **Lặp lại.** 7 chương cùng một khuôn 10 màn; "giữ đồi" xuất hiện 7 lần,
   "bảo vệ" 6 lần; mỗi chương 4–5 trận 1-1 với bot. Game đã có sẵn 10 luật
   (Orb Rush mang ngọc về khung thành, Fighter roulette đổi tướng ngẫu
   nhiên, Double time, Glass cannon, Giants…) mà thiết kế chưa dùng. Dùng
   chúng thì mỗi chương khác hẳn mà gần như không tốn code.
3. **Bảy pha cao trào đều là "bước vào đứng chung".** Lần đầu (Cragmuff)
   rất cảm động; đến lần thứ tư người chơi đoán trước được. Màn "Quãng Tám"
   ở cuối lại bắt đứng 7 lần nữa. Nên giữ chương 1 như dấu ấn, các chương
   sau mỗi pha một kiểu (có áp lực, có thể thua và thử lại), và rút gọn
   Quãng Tám.
4. **Twist lộ sớm, cảm xúc chưa leo thang.** Manh mối quá rõ ("xanh lá",
   "mới sinh", "đốm xanh dưới chân Spire") nên tới chương 5–6 ai cũng đoán
   ra. Không có gì bị đe doạ thật. Đề xuất: từ giữa truyện, cả đội tin rằng
   có một "nốt sai" phải tìm và **dập tắt**; tới cuối mới thấy đó là một em
   bé đang sợ. Người chơi chính là người đi săn nó: twist đau và nhớ lâu hơn.
5. **Khối lượng việc bị đánh giá thấp, và thiếu một rủi ro lớn.** Ứng dụng
   iOS chứa sẵn bản game trong máy, nên **mỗi chương mới phải qua App
   Store duyệt**, và server phải chịu được máy chưa cập nhật. Việc tách
   "walk kit" khỏi file Plaza 7.155 dòng (132 chỗ dùng hằng `PLAZA_*`) là
   XL; các wave của Spire nằm trong phòng raid nên không "chuyển nguyên"
   được. Đề xuất: làm chương 1 dạng danh sách màn + truyện tranh trước,
   cho người chơi thật thử độ vui, rồi mới xây vùng đi bộ.

Phần thưởng: 9.440 xu là hợp lý và không thấy lỗ farm xu. Nhưng XP mỗi
phút của truyện thấp hơn cả một trận PvP thua, và sao thứ ba của người
chơi giỏi quá dễ ("dùng mỗi kỹ năng một lần"). Đề xuất một mức "Encore"
khó (bot Hard) chỉ cho danh hiệu và khung, không thêm xu.

Không có gì cần chủ game quyết ngay; mục 1, 3, 5 cần session thiết kế
(tài khoản 2) đồng ý trước khi bước 4 và bước 8 của kế hoạch bắt đầu.

## Top five

| Rank | Point                                                                                                             | Importance |
| ---- | ----------------------------------------------------------------------------------------------------------------- | ---------- |
| 1    | [1. The two allies in the Keeper stage](#1-the-two-allies-in-the-keeper-stage)                                    | high       |
| 2    | [2. Ten stages, one template, few rules](#2-ten-stages-one-template-few-rules)                                    | high       |
| 3    | [3. Seven story phases are one move](#3-seven-story-phases-are-one-move)                                          | high       |
| 4    | [4. The twist is told too early, and nothing is at stake](#4-the-twist-is-told-too-early-and-nothing-is-at-stake) | high       |
| 5    | [5. Shipping chapters, and the order to build them](#5-shipping-chapters-and-the-order-to-build-them)             | high       |

The rest follow in the order of the brief: gameplay, story, rewards,
feasibility, then small corrections.

---

## Gameplay

### 1. The two allies in the Keeper stage

**Problem.** T8 ("solo with two allies played by the raid's own stand-in
AI", 03-chapter-1.md:234) assumes an AI that plays the raid's teamwork. The
stand-in on main mostly dodges, and seating it changes the raid's numbers.

**Why** (all on `origin/main`):

- The stand-in is the PvP `BotBrain` at Hard (`FILL_BOT_LEVEL`,
  apps/server/src/bot.ts:52; `standIn`, apps/server/src/raid.ts:2087-2094),
  then `RaidArena.botInput` overrides its movement: a boss's own `botHint`,
  stepping out of warnings, the Shared Meteor, charge lanes, the ring,
  downed allies (raid.ts:2106-2200). It is seated only when a raider
  disconnects (apps/server/src/server.ts:2261-2274), never at the start.
- **Cragmuff** has no `botHint` (plain `RaidArena`,
  apps/server/src/raid-bosses.ts:50; base hint returns `undefined`,
  raid.ts:2356-2362). The allies step off the charge lane; nothing makes
  them bait it into a pillar. They do gather on another raider's Shared
  Meteor (raid.ts:2148-2150), which is what "Hold the Mountain" needs. The
  design's "Wombolder's Burrow Rush… They talk in the callout line as they
  do it" (03-chapter-1.md:236-240) has no AI behind it: no bot code reads
  the champions' raid tricks (`RAID_PERKS`, packages/shared/src/raid.ts:1069-1091).
- **Inkpurr**: stand-ins pick a random body for 3 s unless the real one is
  revealed or lit (apps/server/src/raid-gloomshade.ts:1063-1108). In the
  chapter about finding the real one, the allies will keep popping copies
  and getting cursed.
- **Snoozaku**: only one bot walks the rune pads; the others stand still
  during the dream (apps/server/src/raid-somnara.ts:977-1002).
- **Prismell**: one ally fixes mirrors, the others stand at a fixed relay
  spot (apps/server/src/raid-prismatail.ts:820-850). **Lumiwick**: allies
  claim a brazier each (apps/server/src/raid-emberwing.ts:783-849). **Storm
  Twins**: they pair up and keep the twins' health level
  (apps/server/src/raid-storm-twins.ts:852-944). These three are workable.
- Bound Wicks and Short Circuit, which chapters 6 and 7 use, exist only in
  the Ascendant forms (raid-ascendant-lumiwick.ts:1172-1287,
  raid-ascendant-storm-twins.ts:1349-1400).
- Numbers: `partySize = players.length` (raid.ts:296). Two seated allies
  make a party of three, so Cragmuff's health goes from about 3,175 (solo)
  to about 8,372 (base 1450, +900 a raider, × 1.6 × 1.4 × 1.15, solo × 0.85:
  raid.ts:322-333, packages/shared/src/raid.ts:40-52, 716), the self-revive
  goes (only when `partySize === 1`, raid.ts:567), the rhythm speeds up 5% a
  raider (raid.ts:948), and with three alive single-target attacks hit a
  second raider (raid.ts:1522-1528). The design's "one self-revive, as a
  solo raid on a one-star boss has" is right for a real solo raid and
  wrong for this one.

**Suggested fix.**

1. Give the `story` variant its own party rule: health, rhythm, pressure
   and the self-revive read the number of **people**, not bodies; the
   allies are companions the boss targets less (say a third of the time)
   and who can't die for good (they sit dizzy and stand up, as the world
   bible's tussle does).
2. Write a small `storyHint` per Keeper, beside each raid's `botHint`, for
   the one teamwork beat the chapter is about: baiting a charge into a
   pillar (Cragmuff), walking a rune after you (Snoozaku), standing in your
   lantern light instead of guessing (Inkpurr). Each is one scripted
   behaviour, not a smarter bot.
3. Let the allies' raid tricks fire on cue (a scripted cast with its
   callout line), so the "they talk as they do it" moment is real.
4. Measure each T8 with `scripts/balance/raid-sim.ts` (stand-in clears,
   win rate, clear time) before a chapter ships; no saved results exist
   today (not found).

**Importance: high.** It is every chapter's climax, and as specified it is
either much harder than intended or carried by allies who look silly.

### 2. Ten stages, one template, few rules

**Problem.** Every chapter has the same ten slots (02-chapters.md:15-27):
a hello duel, a rule, waves, a 2v2, a rule, a partner duel, a gate, the
Keeper. Chapter 1 has four duels against one bot (T1, T5, T6, S2), plus T2
which is two duels in a row. The rule slots draw from five rules, so over
the seven chapters and the finale "hold the hill" comes up seven times
(ch1 T7 and S1, ch2 T2, ch5 T2, ch6 T5, ch7 T5, finale 2) and "protect"
six times (ch2 T5, ch3 T2, ch4 T7, ch5 T5, ch6 T7, finale 3); "no ultimate"
and "4× ultimates" twice each. A player who finishes chapter 3 has seen
every kind of stage.

**Why.** Ten fights a chapter for eight chapters is about 75 fights, and
the only change between chapter 2's and chapter 6's hill is the court.
Meanwhile the game already has ten match rules (`MUTATORS`,
packages/shared/src/index.ts:1602-1645) that the design never uses:
Turbo, Glass cannon, Orb rain, Quick match, Calm court, Crown Hill (a
centre hill that already works on any court), Fighter roulette, Double
time, Giants, and **Orb Rush** ("Grab gems and carry them to your goal;
bank 5 to win the round"), a whole objective mode.

**Suggested fix.** Keep ten stages, but give each chapter its own mix,
drawn mostly from rules that exist:

| Chapter    | Stage ideas from existing rules                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 2 Water    | **Orb Rush** as "carry the pearls home before the tide"; Double time on the Flats ("the current")                                     |
| 3 Shadow   | **Fighter roulette** as "which one am I?": Inkpurr's copies swap you into a random champion each round, the chapter's theme made play |
| 4 Psychic  | **Giants** (looks only) in a dream; Turbo as a dream where everything recharges                                                       |
| 5 Light    | Glass cannon as "the Glare": every hit 50% harder, short and sharp                                                                    |
| 6 Fire     | Orb Rush as "carry embers to the cold hearths"                                                                                        |
| 7 Electric | Double time ("the surge") with Ultimate Overload; the twin captains' five-second finish                                               |

And cut the duel count: at most two one-on-one stages a chapter, the
hello and the partner. Teach the Keeper's raid mechanic in an earlier
stage (ch1's T5 already does it: "lead the Echo under a rock"); make that
the rule for every chapter.

**Importance: high.** Repetition is what makes a demanding player stop at
chapter 3, and most of the fix is data.

### 3. Seven story phases are one move

**Problem.** Every Keeper's story phase resolves by walking somewhere and
standing: into the circle (Cragmuff), onto the island (Tidelotl), next to
the real one (Inkpurr), onto the rune (Snoozaku), into the gap in the beam
(Prismell), into a ring (Lumiwick), onto the ribbon (Twins). Four of them
(chapters 1, 2, 3, 5) have nothing pushing back and can't be lost. Then the
finale's "The Octave" asks for all seven again, about twenty seconds each
(02-chapters.md, Finale, stage 4).

**Why.** Chapter 1's version is the best idea in the design: the mechanic
the player learned, turned round, with no words. Its power is surprise.
The second time it is a callback; by the fourth the player walks in
before the circle has formed, and the "quiet beat" is a formality. Two
minutes of standing in the finale's fourth stage repeats it once more,
right before the climax.

**Suggested fix.**

- Keep "walk in and stand" for chapter 1 only, as the story's signature.
- Give the others an active, cooperative beat under pressure that can be
  failed and retried at once: hold Lumiwick's three rings through ember
  rain (as designed), carry Duskveil's lantern through copies that try to
  knock it out of your hands, step Snoozaku's runes while nightmare Echoes
  crowd in (as designed), relay Prismell's beam by moving and turning
  mirrors while the Glare pulses. The emotional turn comes from what the
  action means, not from doing nothing.
- Make The Octave a medley of under a minute: the Keepers act (each one
  shows its note on the court), and the player does one combined thing,
  such as escorting Fawnfare across a court where each Keeper's zone
  helps, rather than seven repeats.

**Importance: high.** It is where each chapter's emotion lands.

### 6. A reason for skilled players to replay

**Problem.** Third stars are "story goals", and in chapter 1 most are
easy for anyone who plays this game often: "Land your ultimate once", "Use
each of your three skills at least once", "Finish in under 2:00"
(03-chapter-1.md:204-213). The 05-rewards.md argument that "the veteran's
extra is the third stars" doesn't hold for the owner's skilled players
(CLAUDE.md, 30 Nov).

**Why.** A replay pays 25 XP and no coins (05-rewards.md), which is right.
So what brings a veteran back must be a challenge and something to show.

**Suggested fix.** An **Encore** level per stage, open after its third
star: the same stage with the opponents at Hard (the duel bots) and the
Keeper at a "story Ascendant" setting. No coins. An Encore mark per stage,
the chapter stamp's third state (bronze, gold, then a ringed gold), and a
title for all Encores (say "Perfect Pitch"). It costs a bot-level field in
the stage row and a star bit. Measure it with Expert and the human-like
bot as CLAUDE.md asks.

**Importance: medium.**

### 7. Collectibles found by ear, on muted phones

**Problem.** Amber chips "chime when you walk near… the chime rises as
you get closer" (03-chapter-1.md:181-183).

**Why.** Many phone players play with the sound off. A hunt that relies
on sound is a chore for them, and finding eight things on a 2400 × 1500
map with a thumbstick on a 667 × 375 screen is already the most tedious
part of the design.

**Suggested fix.** Pair the chime with a visual cue that fades in and out
(a glint on the chip and a small "warmer" ring on the quest chip), and
show found and missing chips per area on the region's map once the
chapter is cleared. Give the chips a reason to be where they are, using
the Plaza's own toys (next point).

**Importance: medium.**

### 8. Side quests are errands; the Plaza's toys could make them play

**Problem.** Chapter 1's side quests are find three rocks and bring them
back; find two kids and three letters and post them; fetch three plugs;
hit three dummies (03-chapter-1.md:118-177). Each pays 30 coins. The
region scene leaves out the Plaza's "fishing, pitch, gifts, crowd"
(04-systems.md, section 5).

**Why.** The Plaza already has a dash track with hurdles, bounce pads, a
jump, a ball pitch, fishing and boba (packages/shared/src/plaza.ts:6-40;
apps/client/src/plaza/plaza-fishing.ts). Those are the parts of the Plaza
people play with. Walking back and forth is the part they don't.

**Suggested fix.** Once the walk kit exists, let a region use one Plaza
toy per side quest: a hurdle race against Voltkit in Coilworks, fishing
up Terradon's 200-year-late bottle in Pearlwater, a bounce pad to reach
the ledge instead of a tunnel, an Orb Ball kick-about at the Gladiators'
Camp. Put two or three chips where only a dash-jump or a pad reaches.
This adds to the walk-kit work (toys out of `plaza-scene.ts` too), so do
it from chapter 2 on, not for chapter 1.

**Importance: medium.**

### 9. Difficulty

**Problem and why.** The ramp mostly works: Easy, Normal, Hard bots, and
the Keepers' own stars rise from ★ (Cragmuff) through ★★ (Tidelotl,
Inkpurr, Snoozaku) to ★★★ (Prismell, Lumiwick, Twins)
(packages/shared/src/raid-roster.ts:39-112). Two gaps:

- The ★★★ tier has no solo self-revive and hits two raiders from its
  first chapter (`RAID_TIERS[3]`, packages/shared/src/raid.ts:117-131). With
  the party rule of point 1 unsettled, chapters 5–7's Keeper stages could
  jump in difficulty.
- Nothing slows a level-7 player from going straight from chapter 1 to 7
  in a day once all are out (05-rewards.md, "Pacing").

**Suggested fix.** Tune each story Keeper from its own tier but at a
fixed party of one person, and show a recommended level on each region's
card (not a lock: the owner chose level 7). Run the balance bots on T6
and T8 of each chapter with the chapter's real allies.

**Importance: medium.**

### 10. The region's HUD at 667 × 375

**Problem.** Mock 2 (844 × 390) carries a World button, the region plate,
stars, the quest chip, coins, the gear, the clock, Map, Emote, Talk, Dash
and Jump, plus a speech bubble over the scene. The design notes it wasn't
looked at on 852 × 393 or desktop (README.md:117-118), and 667 × 375 is
the smallest target (CLAUDE.md rule 10).

**Suggested fix.** Drop the clock and Emote from regions (no other
players to emote to), fold stars into the region plate, and check at
667 × 375 in Spanish and Vietnamese before building.

**Importance: low.**

## Story

### 4. The twist is told too early, and nothing is at stake

**Problem.** The clues are spelled out. Chapter 4: "Green. Like rain on
dirt. Whoever dreams it has never been awake." Chapter 5: "It's new. I
know a debut when I hear one." Chapter 6: "One tiny green light, down at
the Spire's foot." Chapter 7: "There's supposed to be one more."
(02-chapters.md). Add Pangrove's sprout pointing, Mossloth's "things
grow" three times and Acorn's hum in chapter 1, and by chapter 5 most
players know: a green newborn under the Spire. Meanwhile nothing is at
risk: soup goes cold, a tram stops. Each chapter has the same emotional
shape too: a Keeper fears it is the wrong note, covers it up, is tussled,
and learns it isn't alone.

**Why.** A twist the player guessed two chapters ago is a confirmation,
not a moment. Seven chapters with one moral and no rising danger give the
middle of the story no pull. "Funny with heart" (owner's choice) works
best when the heart has something to lose.

**Suggested fix.**

- **Make the party hunt the wrong note.** From chapter 4 (Snoozaku tastes
  the strange dream), the party, reasonably, decides there is something
  out there making the Hum wrong and that they have to find it and stop
  it. Cindrake and Tidefin want to fight it; Mystowl, who "foresaw it",
  says nothing. Every clue then points at "the culprit". In the finale it
  is a terrified baby, hooves over its mouth, who thinks they came to
  silence it, and the player has been leading the hunt. The design's
  "it thinks the party has come to make it stop" becomes true, and the
  reversal lands on the player.
- **Let it get worse.** The wobble grows chapter by chapter, and reaches
  home: the Plaza's fountain sputters, an off-key Echo appears in the
  Plaza after chapter 5, the Spire's light flickers on the world map.
  Fixing a Keeper buys time; it doesn't fix the Hum. That gives the
  middle chapters urgency without a villain.
- **Hide the clues better.** Keep one clue a chapter, made to fit the
  "culprit" reading ("something new and loud", "it hides when it's
  looked at"), and let the green and the newborn be seen only in hindsight
  (Acorn's hum, the sprout). The Notebook can collect them, so a replay
  shows how fair it was.
- **Vary the Keepers' turns.** Not every Keeper needs the "I'm the wrong
  note" fear. Tidelotl could blame the party; the Twins blame each other
  (as designed); Lumiwick could know more than it says. Distinct fears
  make distinct chapters.

**Importance: high.**

### 11. The Keepers as characters

**Problem and why.** The seven are well told apart by voice (01-world-bible.md:166-181:
gruff, royal, chorus, sleep-talk, starlet, heckler, bickering) and each
story matches its raid's teamwork, taken from the real game
(docs/raid-roster-design.md §1; raid-roster.ts signatures). That is the
design's strength. Two Keepers are less distinct in their arcs: Prismell
(turns the light up so nobody looks closely) and Inkpurr (lights out so
nobody sees) both hide by controlling light, in consecutive odd
chapters, and both are healed by someone standing next to them in light.

**Suggested fix.** Give Prismell's chapter a different shape: its fear is
being seen grey, so the beat could be the party asking it to dim on
purpose, and finding the grey rainbow beautiful ("new", as its clue
says). Inkpurr keeps the light.

**Importance: low.**

### 12. "Earth's note, grown", and which note Fawnfare is

**Problem.** The eighth note "is the first note again, one octave up:
Earth's note, grown" (01-world-bible.md:120-121), but Fawnfare is the
Keeper of Nature, and the finale letters **DO** (Earth's note).

**Why.** A player who notices will think Nature's note is Earth's, or that
the scale is wrong. It's a lovely idea that is never said in the story.

**Suggested fix.** Say it once, in the finale: Terradon: "Same note as
mine. Higher. That's what a seed does to a mountain." Then DO! lands as
the payoff.

**Importance: low.**

### 13. ĐỒ, ĐỐ, ĐÔ

**Problem.** The Vietnamese note letters are "ĐỒ, RÊ, MI, FA, SON, LA, SI"
for chapter 1 and "ĐỐ" for the finale (03-chapter-1.md:352-356). Both
can't be right.

**Why.** The note is written "Đô" in Vietnamese music. "Đồ!" shouted
alone reads as the start of name-calling ("Đồ ngốc!"), and "Đố" means a
riddle or a dare. The finale's last word must not be misread.

**Suggested fix.** Use **ĐÔ** in both places (and consider "PHA" for FA,
the usual Vietnamese spelling; "FA" also reads fine). Check with the
owner, who reads Vietnamese.

**Importance: medium** (it is the story's last word).

### 14. "First Tussle" and its stars

**Problem.** The finale's last stage can't be lost and ends when Fawnfare
lands its 1-damage headbutt (02-chapters.md, Finale 5), yet the finale has
"five stages, fifteen stars" and no star goals are given for it.

**Suggested fix.** Either one star (it's a moment, not a test), with the
finale at 13 stars, or playful goals that still can't fail: "don't hit
it once", "let it land within 10 seconds". Fix the totals (225 stars, the
"All 225 stars" reward) to match.

**Importance: low.**

## Rewards

### 15. Coins: sound; XP and shards a minute: low

**What checks out.** Every per-chapter and finale total in 05-rewards.md
adds up (1,200 coins, 790 XP, 26 shards a chapter; 890, 390, 16 for the
finale; 9,440 in all). Raid pay is `COINS.raidClear` 60 at Peril 3 with 5
paid a day (packages/shared/src/shop.ts:2259, 2273). Level 7 is 975 XP
(packages/shared/src/journey.ts:11-16) and 5,920 XP from there reaches
level 21 (thresholds 6,750 and 7,350; the Daily Spark doubles a day's
first 500 XP, journey.ts:51, so slightly more). Seasons are 30 tiers of 800
XP at 50 coins (journey.ts:68-73). A story chapter's coins a minute (about
20 on a first pass) sit between missions and five raid clears, as the
design says. The coins work as a goal.

**Problem.** XP and Void Shards a minute are low:

| Source (same time)      | XP                                       | Shards                                  |
| ----------------------- | ---------------------------------------- | --------------------------------------- |
| PvP match, ~3 min       | 130 win, 80 loss (shop.ts:2239)          | 4 win, 2 loss, 25 a day (shop.ts:40-60) |
| Raid clear, ~2.5 min    | 120/160/200 by stars (shop.ts:2247-2251) | 6/8/10, 50 a day                        |
| Story stage, ~2.5–4 min | 60 (Keeper 150)                          | 2 (Keeper 8)                            |

A story chapter's 790 XP over 40–75 minutes is about 10–20 XP a minute;
a lost PvP match is about 27. A new player who spends an evening on the
story levels up slower than if they had lost matches. Raid medians are
from docs/rewards-audit.md:24-26 (about 95 s in the fight, 2.5 minutes in
and out); story stage lengths are the design's estimates (not measured).

**Suggested fix.** Raise stage XP to about 100 (the partner's 100, the
Keeper 200, the same as a ★★★ raid clear; the finale's stages the same).
That is about 2,900 XP more for the whole story (390 a chapter and 210
for the finale), so a new player who starts at level 7 ends near level 25
instead of 21: four more level-ups and the level 25 milestone. Leave shards as they are:
they are a bonus, and the story's 540 friendship shards are already
generous.

**Importance: medium.**

### 16. Friendship is undefined

**Problem.** Friendship has three levels for eighteen champions, paying
36 Lobby lines, 18 portraits and 540 shards (05-rewards.md:51, 63-65), but
nothing says how a level is earned. Chapter 1 only says a side quest
gives "friendship with Terradon" (03-chapter-1.md:133, 176). The finale's
four non-lead champions and the cameo champions have no source at all.

**Why.** It is the second-largest shard source in the design, and if it
rises from walking steps it is client-reported (point 17).

**Suggested fix.** Tie each level to server-decided events: level 1 for
the champion's chapter cleared, level 2 for its side stage, level 3 for
winning the chapter's Keeper stage as that champion or with it as ally.
Write it down in 04-systems.md before the migration is designed.

**Importance: medium.**

### 17. Farming and tampering

**What checks out.** Replays can't pay twice (claim row plus the ledger's
unique ref, as the Spire does); a second account can't pass coins;
pets' powers work against the story's bots, which bring a pet of their
own kind (packages/shared/src/pets.ts:128-133), so pets don't make the
stars pay-to-win.

**Problems.**

- **Daily missions.** If story stages are filed as bot matches, the
  database bumps "bot-wins" for any bot level and "hard-bot-win" for Hard
  (supabase/migrations/014_missions.sql:164-167; missions "Beat a Hard
  bot", 70 coins, and "Beat 3 Hard bots", 120 coins, shop.ts:2414, 2457).
  A Keeper stage with Hard stand-ins beside you, or a Hard partner duel
  replayed, would be an easy "Beat a Hard bot". The design leaves this open
  (04-systems.md, section 3).
- **The tamper ceiling** (05-rewards.md:149) counts 1,470 coins of
  client-reported steps, but leaves out what else those steps unlock: the
  Shellkin look for all 28 side quests, the Quillpup look and 150 coins
  for all collectibles, and friendship if it rises from steps.

**Suggested fix.** File a story stage with its own match kind: it counts
for "play", "skill-uses" and "ults", never for the bot-win missions. Make
the item rewards behind side quests also need the stage clears that gate
those quests (as the coins already do), and settle point 16.

**Importance: medium** (missions), **low** (tampering: once per account).

### 18. Colours that are hard to tell apart

**Problem.** The world map's medallions, the Spire's bands and the
fountain's jets take each Keeper's roster colour (04-systems.md, sections
7 and 8). Two pairs are near-twins: Inkpurr `#9c7bff` and Snoozaku
`#c9a3ff` (violets), Prismell `#ffe27a` and the Storm Twins `#ffd65b`
(yellows), and both yellows sit next to gold, which means "press this"
(packages/shared/src/raid-roster.ts:38-111). On mock 3 the two violet
bands of the Spire are side by side and barely distinct.

**Suggested fix.** Keep the colours (rule 3: one thing, one colour) and
add a second sign: each medallion, band and jet carries its note's letter
(DO … TI), which also teaches the scale before the finale. Check the
yellow medallions against the gold Continue button on the PLAY screen.

**Importance: low.**

## Feasibility

### 5. Shipping chapters, and the order to build them

**Problem.** 04-systems.md misses the biggest delivery risk and
underestimates two steps.

**Why.**

- **Every chapter is an App Store release.** The iOS app carries its own
  copy of the game (`webDir: "dist"`, apps/client/capacitor.config.ts;
  "The app carries its own copy of the game, so it falls behind the server
  until the player installs a newer one", docs/ios-app.md:259-262). A
  chapter's map, comic, words and art are client code, so each needs a
  build, Apple's review, and players who update. The server will meet apps
  that don't know a chapter, a stage id or a reward item, and must not
  offer them. The design's "chapters reach players one at a time, weeks
  apart" (05-rewards.md, Pacing) is right, but the build plan has no step
  for it.
- **The walk kit is bigger than XL suggests.** `plaza-scene.ts` is 7,155
  lines under a 7,209 cap and refers to `PLAZA_*` constants 132 times;
  `plazaStep` and `plazaCollide` read the Plaza's constants directly
  (packages/shared/src/plaza.ts:855, 1078). The good news: the client
  already runs `plazaStep` for instant local movement (plaza.ts:6-11), so
  solo regions walking on the device is sound.
- **The Spire's waves are not a pure move.** They live in `SpireRules`, a
  mixin over each zone's raid arena with its Ascendant's rules
  (apps/server/src/spire.ts:1-40, 152, 966-1825): Echoes are champions on
  team 1 inside a raid room, with the raid's warnings. Taking the waves
  "without the climb" into an ordinary `Arena` means re-homing raid
  machinery.
- **Arcade rules on other courts need data.** `ArcadeArena.start` forces
  the Conductor Ring (apps/server/src/arcade.ts:32), the moving hill's four
  points are that court's coordinates (arcade.ts:39-47), and meteors land
  in a fixed box (arcade.ts:87). On another court they can fall in walls.
- **Allies are seated only on a disconnect** (point 1), so `story-allies.ts`
  is new seating plus the party rule, not reuse.

**Suggested fix.**

1. Add a step 0.5: story content behind a server-side list of what each
   app version can show, and a "chapter needs the new version" card on
   the world map. Plan chapter releases with the App Store's review time.
2. Run wave stages in a Spire room with a story floor list (one floor, no
   blessings, no checkpoint), as an option of `SpireRules`, instead of
   moving the runner out.
3. Give each court that hosts a rule a hill path and a meteor box as
   court data.
4. **Build a vertical slice first:** chapter 1 as a stage list on the
   world map, with its comics and T8, steps 3, 4, 5, 7 and 8 of the
   order, before the region and the walk kit (steps 1, 2 and 6). Players
   get chapter 1's story and fights weeks earlier, the balance and the
   ally AI are measured on real players, and the XL refactor of the
   Plaza's biggest file is paid for only once the fun is proven.
5. Expect 30–40 PRs to chapter 1 in players' hands, not 20–30, counting
   the ally AI, the party rule and the version gating.

**Importance: high.**

### 19. Other risks to name

- **Words.** 12,000 lines in six languages (04-systems.md, Risks), plus 18
  "twin" lines and 36 friendship lines. Every bubble needs its
  667 × 375 check in Spanish and Vietnamese. Plan a review pass per
  chapter, not per PR.
- **Account deletion** of the six new tables is "not checked" in the
  design; make it a test in the migration's PR.
- **Raid file sizes.** Seven story phases go in the raids' own files;
  `raid.ts` is 2,370 lines and on the size-cap list
  (tests/unit/file-size-cap.test.ts:65). Put the shared "holding" state
  and each phase in their own modules.
- **Fawnfare** gates the finale and is the one piece of new creature art;
  start it right after approval, as the design says.

**Importance: low** (each is known; they need a line in the plan).

## Small corrections to the documents

- "No rite drafts between chapters: a line of dialogue instead"
  (03-chapter-1.md:242-243) suggests raids draft rites between chapters
  today. They don't: rites are picked at the start and grow a step each
  chapter (apps/server/src/raid.ts:2295-2296; docs/boss-raid.md:74 is out
  of date and still says otherwise).
- `server.ts` is 3,425 lines on `b356405`, under its 3,522 cap
  (04-systems.md, section 3 says "capped at 3,522", which is right; the
  file is smaller).
- The Spire's header comment lists six zones; zone 7 exists
  (`SpireStormArena`, apps/server/src/spire.ts:1825). The design's use of
  the zone 7 court is fine.

## What I did not check

- How long a stage or a chapter really takes (every story coins- or XP-a-
  minute figure is from the design's estimates).
- Whether the ally ideas in point 1 balance: no raid simulations were run.
- Today's wallets or real match data in Supabase.
- The mocks at 667 × 375 and 852 × 393.
- Whether Apple's review time is short enough for the chapter cadence the
  design assumes.
