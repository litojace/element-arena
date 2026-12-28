# Every other sound: the audit

Owner, 22 Dec: "còn âm thanh nào trong game cần làm lại thì làm nha". This is
step 1: every moment outside the champions' skills that has, or should have, a
sound; what played before; and what to do with it. The first four groups are
made ("The pilot", "The silent attacks", the four bosses and the Ascendants,
next), and the owner approved their clips the same day ("Duyệt âm thanh boss",
"Duyệt âm 4 boss", "Duyệt cả ba" for the Ascendants, and "Bản mới ổn" of a
warning under your own ultimate). "Today" below is the game
before them.
Skills are in [skill-sounds.md](skill-sounds.md).

Verdicts: **KEEP** as it is. **REDO** as a recording. **ADD** where there is
none. **SILENT**: stays quiet, or goes quiet.

## The pilot (step 2)

Made: hits (yours, on you, between others, misses, KOs), dash, jump, land, the
countdown, ultimate ready, "OPEN!", down, helped up, back up, the tap, a
purchase, a match found, and all of Cragmuff. The rest keeps today's sounds.

| Where                                                                     | What                                                                      |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `apps/client/src/game-audio/fight-sounds.ts`, `menu-sounds.ts`, `bosses/` | Which clips each moment plays, and how loud (`levels.ts`: the rank)       |
| `apps/client/src/game-audio/raid-tracker.ts`                              | What happens in a raid, read from its snapshots; plays nothing            |
| `apps/client/src/game-audio/raid-audio.ts`                                | Who hears it, and how                                                     |
| `apps/client/src/game-audio/mix-bus.ts`                                   | The lanes (alerts, skills, your ultimate, small), and who holds whom down |
| `apps/client/src/game-audio/game-audio.ts`                                | Loads the sheets with the skills' `SheetLibrary`, plays a part            |
| `apps/client/src/sounds/game/`                                            | The sheets, baked by `scripts/sounds/bake-game.py`; `CREDITS.md`          |

- **Loading.** The fight's and the menus' sheets are decoded after the
  Lobby's song and stay. A boss's comes behind the raid's loading screen and
  goes in the Lobby. A sheet that can't be had leaves today's sound.
- **A new boss** is a sheet in `scripts/sounds/game_sheets/`, a file in
  `bosses/` naming its attacks' `warning`, `hit` and `run`, and a line in
  `bosses/index.ts`. A warning is played a little slower or faster (0.8 to
  1.25 times) so it ends on the blow, however long the raid gives.
- **Ducking.** A warning holds small sounds 7 dB down for 0.7 s, and the
  skills 5 dB down until its blow, your own ultimate 6 dB further (it rings
  for seconds, in a lane of its own inside the skills'); a hit on you holds the skills 5 dB and
  small sounds 6 dB down for 0.15 s; an ultimate, small sounds 5 dB for
  0.9 s. Nothing is made louder. Each sound is ducked in one place: a skill
  under another skill in `skill-audio/make-room.ts`, all else in `mix-bus.ts`.
- **A warning calls first** (`boss_sheet.py`): its first 0.4 s are as loud as
  it ever is, the rest lies 5 dB under, so it is noticed at once and does not
  cover the blow. Its beats and pitch still say how near the blow is.

To hear and measure it (each needs `PW_CHROMIUM`):

- `scripts/game-sfx/scenes.ts` makes the scenes: `fight`, each boss, and a
  whole `teams` and `raid` of 32 s.
- `scripts/pvp-video/record.spec.ts` films one;
  `scripts/skill-sfx/play-match.spec.ts` renders its sound. `ONLY=today` runs
  in a checkout from before these sounds, `ONLY=new` in this one.
- `scripts/skill-sfx/kit-clip.ts` cuts today and new one after the other;
  `scripts/game-sfx/warning-row.ts` puts a boss's warnings in a row;
  `scripts/game-sfx/compare.py` measures one against the other.
- `scripts/game-sfx/intro.spec.ts` films the way into a match (Lobby, PLAY, 2v2,
  pick room, loading screen) and writes down each sound the menus ask for.
  `play-match.spec.ts` with `BEFORE=<its intro.json> MUSIC=1` then plays menus,
  songs and the match as one.

## The silent attacks (step 3, first group)

Made: all of Snoozaku and the Storm Twins, and the one attack each Spire
captain borrows from its zone's boss (`SPIRE_ELITE_MECHANICS`). Cragmuff's and
Snoozaku's captains use their boss's own clips; the others' came first and
their bosses now play them too.

- **What a boss leaves behind** is read by `props/<boss>.ts`: a lullaby's rings,
  bubbles, a dream's steps, the twins' beam, marks and falls. A step of a dream
  sounds by how far it has come, never by its rune, which only the Dreamer
  sees. A + or − is heard by the raider who wears it.
- **What goes on is not heard going on**: Static Field fizzes as it lies down
  and is quiet; the Link Beam is strokes with air between them, 8 dB under a
  warning.
- `scripts/sounds/game_sheets/warning_shapes.py` holds the shapes every boss
  shares; a boss's own file gives them its material.
- Scenes: `scenes.ts snoozaku`, `twins`, `captain-1` to `captain-7`.

## Tidelotl, Inkpurr, Prismell and Lumiwick (step 3, second group)

Every attack in a raid's own lists has its warning
(`tests/unit/raid-audio.test.ts` reads them off `raidPattern`), and every
wind-up at Peril 1 to 3 is within a clip's reach (speed 0.8 to 1.25).

- **A sound never tells which Inkpurr is real.** On screen every copy winds up
  the same pulse, so its warnings, blows and voice come from the middle, not
  from where it stands (`hides`), and every copy pops alike.
- **A Heat Mark is heard by those it is on** (`own`); its burst by all.
- **Ember Rain lands softly, every other ember** (`every`).
- **Prismell's light** sounds a note as it reaches further, higher the more it
  has linked; flickering as raiders move, it plays at most each 0.4 s. A mirror
  a raider turns clicks; one that turns back by itself runs down.
- **Tidelotl's prison** beats three times in its last 2 s, higher each time,
  for everyone: only the others can open it. Its swim home is silent.
- **Lumiwick's braziers** make a chord, one, two, three. Burning out is heard
  while it flies, when it matters.
- Scenes: `scenes.ts tidelotl`, `inkpurr`, `prismell`, `lumiwick`.

## The Ascendant bosses (step 3, third group)

The same boss, from the same sheet, with sounds for the attacks only its Spire
floor has (section 4's list): `tests/unit/raid-audio.test.ts` reads those off
`raidPattern(…, "ascendant")` too, so an attack without a sound fails it.

- **What lies on a raider for 5 s and more** (Umbral Prism, Bound Wicks,
  Mirror Charge) says so once as it starts (`begins`, or your sign) and warns
  only in its last seconds: nothing plays all the way through.
- **A Mirror Charge is heard as your own sign**, + or −, and again when it
  flips; discharged in time, two notes settle. Umbral Prism chimes when its
  raider is handed the light.
- **Dream Tide comes from the middle**: which pad stays awake is for the
  raider who sees it to call.
- **A Twin Slam is one warning** for its two rings, and two blows.
- **New clips go at a sheet's end**, and each sheet has its own place in the
  kit's noise (`NOISE_FROM` in `bake-game.py`), so baking one again leaves the
  approved clips to the sample.
- Scenes: `scripts/game-sfx/scenes-ascendant.ts`, `scenes.ts ascendant-1` to
  `ascendant-7`.

## Court hazards (section 2)

One sheet for the five courts (`courts.py`, `court-sounds.ts`), decoded with
the fight's. A court still has no background: each sound is one danger's.

- **The warning** is read from the court's clock (`battle/court-clock.ts`), as its
  drawing is (`hazard-tracker.ts`), and heard only within a step of the hazard:
  120 px (`hazard-audio.ts`). That is four or five a minute in a duel between
  bots; at 300 px it was ten, and ticked like a background. Standing in it, it
  is an alert and always finds a voice.
- **The strike** is the server's event, for everyone, and dies away with
  distance: 18 dB down across the court, where one goes off every few seconds.
- The block's sinking is heard beside it only.
- Scenes: `scenes.ts court-<arena id>` (you beside it, then in it) and
  `kitchen`, a duel on the court whose hazards go off most.

## Rounds, pick-ups, a raid's party and the Spire's climb (sections 1, 3, 5)

One sheet more, `match` (`match.py`, `match-sounds.ts`), decoded with the
fight's. Its notes are a steel drum: one recorded stroke, tuned (`Drum`).

- **From the server's events** (`battle-sounds.ts`): the round's end, told by how
  it went for you (`battle/round-outcome.ts`; somebody watching hears it won), at half
  on the last round, whose song comes in; health and energy, appearing and
  taken; Orb Rush's gems; a step of a boss's puzzle, which the server sends as
  a heal of nothing. Only your own pick-ups are heard.
- **Read from two snapshots** (`match-tracker.ts`, played by `match-audio.ts`): your
  rite or blessing taken; another raider's ping; the raid's horn; an Echo's
  ring (one swell a group), an Echo beaten, a wave and a floor cleared; the
  captain's call, once. A boss's floor is left to the boss's own fall.
- **Pick-ups come often**, so they stay under the lightest hit you land
  (`tests/unit/match-sounds.test.ts`): −22 dB, their appearing −21 and less
  from far.
- Scenes: `scenes.ts rounds`, `pickups`, `climb`, `escorts` and `busy`, a raid with
  many of them at once.

## What must be heard, in a crowded fight (22 Dec)

How often each stands out over the median of the 0.5 s before it, today and
with all the new sounds (skills too). `scenes.ts` stages the fights,
`moments.ts` says when, `compare.py` measures.

| 21 raids of 50 s, four raiders     | Today | New | 8 dB, not taken |
| ---------------------------------- | ----- | --- | --------------- |
| A boss's warning, by 6 dB          | 72%   | 75% | 79%             |
| A hit on you, by 6 dB (62 of them) | 85%   | 84% | 98%             |
| A hit you land, by 3 dB            | 83%   | 74% | 74%             |

"New" holds the skills 5 dB down until a boss's blow, the mix the owner
approved. Holding them 8 dB down makes a hit on you easier to hear still: take
it up if players say those are hard to hear. A hit you land stands out less on
purpose: before, it was 3 dB louder than one you take, now it is 4 dB quieter.
The raid's median is 2 dB under what it was.

Your own ultimate rings through the next warning, so it goes 6 dB further
down; the owner heard it so ("Bản mới ổn"). Twelve raids with every
champion's recorded skills, a warning within 4 s of your own ultimate (23):

| Near your own ultimate                             | Today | Without | With |
| -------------------------------------------------- | ----- | ------- | ---- |
| Loudest warning over the loudest of what plays too | –     | 1.4 dB  | 4.2  |
| By 6 dB over the half second before it             | 74%   | 43%     | 43%  |

It leads what plays with it by more, but does not jump out of the half second
before it: the last warning's hold has let go by then and the skills are back.
(Six raids of `scenes.ts raid-ultimate` first said 65 to 85%. They all open
with the same three warnings, 18 of the 26; the 8 others stayed at 62%.)

Tidelotl, Inkpurr, Prismell and Lumiwick, one raid of 50 s each
(`BOSS=<id>`), with all of the above:

| Four raids together, 36 warnings | Today | New |
| -------------------------------- | ----- | --- |
| A boss's warning, by 6 dB        | 65%   | 81% |
| A hit on you, by 6 dB (22)       | 64%   | 77% |
| A hit you land, by 3 dB          | 89%   | 74% |

Measured with a heavy hit of yours at 18 damage and −18 dB. The owner then
asked for Boulder Swipe's weight back ("Trả lại độ nặng"): a hit is heavy
from 15 damage now, and 3 dB louder (`HEAVY_DAMAGE`, `GAME_LEVEL.dealtHeavy`).

**The weight under your hits (option C, the owner's pick, 22 Dec).** Beside the
old synthesized hits the recorded ones had lost their punch, so every hit you
land has a thump under it: a short drop from 200 to 62 Hz (`THUMP` in
`fight.py`, laid by `Sheet.weigh`), peaking at −5.8 dBFS under a light hit and
−3.8 under a heavy one. It carries the weight, so a heavy hit's own part is
back at −18 dB. From 200 Hz and not 300, because the higher one covered more of
the bosses' warnings. A clip's `db` stays the one measured without the thump:
measured with it, the hit itself would play quieter.

One thing to know: with the lows counted (headphones, a tablet), a hit you land
is now louder than one you take; through a phone's speaker the one you take
stays ahead.

| Three rounds of 2v2       | Today | New  |
| ------------------------- | ----- | ---- |
| A hit on you, by 6 dB     | 61%   | 76%  |
| A hit you land, by 3 dB   | 95%   | 95%  |
| Median level              |       | +1.1 |
| Quietest quarter          |       | +3.9 |
| Jumps over 6 dB that stay |       | 75%  |

## How it was measured (22 Dec)

- `scripts/game-sfx/measure.spec.ts` plays each of today's sounds through the
  game's own `AudioManager`, Effects slider full; `spectrum.py` measures it.
  **Level** is the loudest 50 ms through a phone's range (300 Hz to 9 kHz),
  dBFS, after the effects bus. For scale, one skill (Static Lance) is −16.3.
  **Lost** is how much louder the sound is in full than on a phone: the part
  a phone speaker can't play. **Length** is until 30 dB under its loudest.
- `scripts/game-sfx/density.ts` counts what a minute of a real fight asks to
  play (four Hard bots, one run each, the client's own rules and gaps, before the cap on
  voices).
- Timings and code places were read in the code. Counts "a session" are
  estimates, there are no analytics behind them. Nobody has judged any of
  this by ear, and nothing was played on a phone.

## What stands out

1. **The rank is upside down.** A hit you take is 3 to 5 dB quieter on a phone
   than the same hit you deal (−21.5 against −17.7 at 15 damage).
2. **Raids are crowded by things you don't need.** A four-player raid asks for
   21 to 31 sounds a second (a 2v2: 13). About half are other raiders' basics
   (5 to 8 a second) and hits (5 to 9). Another 4 a second are the boss being
   hurt, on top of the hits that hurt it. `core` (an open boss being hurt) is
   the loudest of all, −12.3, louder than any boss attack.
3. **Boss warnings can't be told apart, or aren't there.** Five bosses play
   one same roar for every attack. **Snoozaku's and the Storm Twins' attacks
   have no sound at all**, wind-up or impact. A captain's borrowed attack on
   a Spire elite floor is silent too. Most impacts are silent for every boss.
4. **Boss lows are lost on a phone.** Slam, charge and fall are 14 to 15 dB
   louder in full than on a phone, where a slam is −24.2, 8 dB under a skill.
5. **Court hazards never warn.** They sound as they strike, never in the 1 to
   1.2 s before. Neon Rooftop's electric rail plays the kitchen's steam vent.
6. **Outside a fight there is one sound, the tap**, besides the songs and the
   story. Match found, an invite, a purchase, the daily gift, a level up, a
   goal and a fish biting are all silent.
7. **The tap plays on the press**, so a scroll that starts on a button taps.

## The mix, by rank

Proposed, to be fitted by ear and measured against today and the skill pilot.
Skills keep the levels the owner approved.

| Rank | What                                                     | Proposed level               | Today                                      |
| ---- | -------------------------------------------------------- | ---------------------------- | ------------------------------------------ |
| 1    | A boss's or hazard's warning; a hit on you; you are down | −14 to −16                   | −17.8 (one roar); −19.8 to −22.9; KO −17.6 |
| 2    | Your skills                                              | unchanged                    | about −16; ultimates about 4 dB over       |
| 3    | A boss's impact; KOs; ult ready; "Fight"                 | −15 to −18                   | −24.2 (slam), most silent                  |
| 4    | Hits you land                                            | −20, heavy −18 and a thump   | −19.8 to −15.2                             |
| 5    | Your dash, jump, land; pick-ups                          | −22 to −27                   | −20.8 to −25.9                             |
| 6    | Others' skills                                           | unchanged                    | 42%, less with distance                    |
| 7    | Others' hits                                             | PvP −30; in a raid silent    | −23.3                                      |
| –    | Boss `chip` and `core`                                   | silent: your own hit says it | −28.0, −12.3                               |

- Taking out others' hits and `chip`/`core` in a raid removes 9 to 13 sounds
  a second, 38 to 45% of them.
- An ultimate and a boss's warning duck ranks 4 to 7 by a few dB, never the
  skills: a separate change, so it can be reverted alone.
- Rank 1 always has a voice free.

## 1. Fights: hits and moves

Code: `battle-sounds.ts` `eventSound`, `sfx-recipes.ts` `hitRecipe` and `CUES`.

| Moment                             | Today                                                  | How often, how long                                       | Level                 | Verdict                                                                              |
| ---------------------------------- | ------------------------------------------------------ | --------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------ |
| Hit you land: light, medium, heavy | recipe, grows with damage                              | 52 a minute in a 2v2, 55 to 204 in a raid; 0.06 to 0.09 s | −19.8 / −17.7 / −15.2 | **REDO** 4 light, 4 heavy variations; quieter, a dry "pap", as it repeats most       |
| Hit you take                       | recipe, dull                                           | 35 a minute in a 2v2; 0.07 s                              | −22.9 / −21.5 / −19.8 | **REDO** 4 variations, louder than yours, with mids a phone plays                    |
| Others' hits                       | recipe at half                                         | 90 a minute in a 2v2, 300 to 560 in a raid                | −23.3                 | **REDO** quieter in PvP; **SILENT** in raids                                         |
| Burn or field tick                 | tiny tick                                              | 25 to 170 a minute                                        | −30.2                 | **KEEP** on you; **SILENT** on others: the field's own bed says it                   |
| Miss (blinded)                     | swish                                                  | rare                                                      | −29.7                 | **REDO** a clear "whiff": it tells you why nothing landed                            |
| Combo, ambush                      | bells; a low buzz on the hit                           | a few a match                                             | −16.4, −16.3          | **REDO** one short accent each over the new hit                                      |
| Wall slam                          | nothing of its own; only text and a push of the camera | Shadopus, Tidefin, Wombolder                              | –                     | **ADD** a thud: victim and attacker both hear it                                     |
| KO by you, on you, between others  | hit + bells; hit + falling note                        | 1 to 3 a round; 0.3 s                                     | −16.0 / −17.6 / −18.5 | **REDO** three, told apart. Finishes are elsewhere                                   |
| A shot ends on nothing (`impact`)  | nothing                                                | about 460 a minute                                        | –                     | **SILENT**: the biggest count in the game                                            |
| Pet power (`pet`)                  | nothing                                                | a few a match                                             | –                     | **ADD** a soft chirp for yours only                                                  |
| Dash                               | whoosh                                                 | your own, 3 a minute for the bot, more for people; 0.09 s | −20.8                 | **REDO** 3 variations                                                                |
| Jump, land                         | blip; thud                                             | your own; 0.05 s                                          | −23.7, −25.9          | **REDO** 3 variations each, light and soft                                           |
| Others' dash, jump, land           | nothing                                                | about 60 a minute                                         | –                     | **SILENT**                                                                           |
| Healing orb appears                | chime                                                  | a few a minute                                            | −21.9                 | **KEEP** level, **REDO** as a recording                                              |
| You pick up health                 | rising chord                                           | up to 8 a minute; 0.29 s                                  | −18.9                 | **REDO** softer: it now also stands for eight other raid moments (below)             |
| Ultimate ready                     | four notes up                                          | 1 to 3 a round; 0.39 s                                    | −16.8                 | **REDO**: it should stand out from the other chimes                                  |
| EX armed                           | two notes                                              | your press                                                | −22.1                 | **REDO** to match                                                                    |
| Countdown; "Fight"                 | tick; chord                                            | 3 + 1 every round                                         | −22.2, −16.5          | **REDO** wood-block 3-2-1 and a bright hit                                           |
| Round ends                         | bell and gong, one for all                             | 2 to 5 a match; 0.48 s                                    | −14.7                 | **REDO** three: won, lost, drawn; quieter on the last round, where the song comes in |
| Skill off cooldown                 | 12 ms buzz                                             | many                                                      | –                     | **SILENT**: the buzz is enough                                                       |
| Quick chat or emote in a match     | nothing                                                | 0 to 20                                                   | –                     | **ADD** one tiny pop, others' only, with a long gap                                  |
| Touch buttons in a fight           | nothing, by rule                                       | –                                                         | –                     | **SILENT**, stays so                                                                 |
| Court background                   | nothing, by the owner's ban                            | –                                                         | –                     | **SILENT**, stays so                                                                 |

## 2. Court hazards (PvP)

Made ("Court hazards", above). "Today" is before them. The server sends an
event only at the strike; the warning is the client's own.

| Hazard, court          | Warning, then what                             | Today                | Level                        | Verdict                                                                   |
| ---------------------- | ---------------------------------------------- | -------------------- | ---------------------------- | ------------------------------------------------------------------------- |
| Burners, Sweet Kitchen | 1.1 s, then an instant burst; a pair every 4 s | steam at the strike  | −21.6, 83% over 3 kHz: hissy | **REDO** gas "click-fwoomp"; **ADD** ticking before                       |
| Ponds, Lily Marsh      | 1.2 s, instant surge; one every 3.5 s          | bubbles              | −23.0                        | **REDO** a splash; **ADD** gurgle before                                  |
| Block, Toy Box         | 1 s, up 7 s, down 5 s                          | rumble as it rises   | −24.3, 8.6 lost              | **REDO** toy-wood clack; **ADD** a rattle before, a soft drop as it sinks |
| Wind, Sandstorm Canyon | 1.2 s, blows 3 s; every 5 s                    | 0.7 s whoosh         | −27.1                        | **REDO** a gust as it starts, about 1 s; **ADD** a rising breath before   |
| Rails, Neon Rooftop    | 1.2 s, instant zap; one every 4 s              | **the steam vent's** | −21.6                        | **ADD** its own hum before and zap                                        |
| Ice, Frostbite Lake    | always there                                   | nothing              | –                            | **SILENT**                                                                |

None of these is a background: each is one short sound for one danger, and
the wind stops at its start, not held for the 3 s it blows (the owner's ban on
court ambience).

## 3. Raids: what every boss shares

Code: `audio.ts` `playRaid`; cues from `raid-boss-motion.ts` and `raid-*-art.ts`.

| Moment                                                    | Today                                                                                                                                         | Lasts                  | Verdict                                                                  |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------ |
| Boss is hurt (`chip`) / while open (`core`)               | about 4 a second, −28.0 / −12.3                                                                                                               | –                      | **SILENT**                                                               |
| Boss opens: stagger, core, found, grounded, shield broken | `crash` or `awaken` on some; **nothing** on Cragmuff's, Tidelotl's, Lumiwick's and the Twins' stagger, Lumiwick grounded or Prismell's shield | 3.6 to 8 s             | **ADD** one shared "OPEN!" for all: hit it now                           |
| It closes again                                           | nothing                                                                                                                                       | –                      | **ADD** a quiet one                                                      |
| New chapter (67%, 33%)                                    | `awaken`, −14.5; **nothing** for Snoozaku and the Twins                                                                                       | twice a raid           | **REDO** each boss's own voice                                           |
| Boss beaten                                               | `fall`, −24.8, 15 lost. On a Spire boss floor six of seven get **none at the kill**                                                           | once                   | **REDO**, and at the kill in the Spire too                               |
| Enrage                                                    | nothing                                                                                                                                       | up to 4 times          | **ADD** a low horn                                                       |
| Raider down                                               | only the hit's KO                                                                                                                             | –                      | **ADD** for you, and a softer one for a party member: someone needs help |
| Revive: start, filling, done                              | nothing, nothing, `heal` for the revived raider only                                                                                          | 3.5 to 4.5 s (alone 8) | **ADD** a rising loop for both raiders, and a done for the party         |
| Ping                                                      | nothing                                                                                                                                       | 0 to 10                | **ADD** one short ping, others' only                                     |
| Rite cards                                                | tap                                                                                                                                           | 20 s                   | **ADD** a soft choose, as in PvP                                         |

`heal` also stands for: freed from a bubble, a lantern relit, a correct dream
step, woken, a brazier lit, a polarity cancelled, a mark cleansed and a
polarity discharged. It is heard by one raider only; three boss-owned ones are
heard by nobody. **ADD** one shared "puzzle step done" for the whole party.

## 4. Raids: each boss

**The plan for warnings.** The _shape_ of a warning says what to do, the same
on every boss; the _material_ says who is coming (Cragmuff stone, Tidelotl
water, Inkpurr ink and paper, Snoozaku breath and chimes, Prismell glass,
Lumiwick fire and cloth, the Twins static).

| Shape    | Do this                | Sound                                  |
| -------- | ---------------------- | -------------------------------------- |
| Jump     | jump as the ring lands | one deep rise that snaps up at its end |
| Lane     | step aside             | a scrape or growl rising, fast pulses  |
| Circle   | get out of it          | two short knocks, then the drop        |
| Together | stand together         | a slow warm toll, one a second         |
| Room     | find the safe place    | a wide swell, as long as the wind-up   |

A warning starts with its wind-up and lasts as long: from the warning itself
(`startedAt`, `at`), never a timer. A cancelled one stops. Warnings that come
together sound once. A feint cuts the first and plays the second.

Wind-ups are a live raid's (Peril 3). "Impact" is a sound of its own as it
lands; today it is silent unless it says otherwise.

| Boss, attack                                  | Wind-up                   | Impacts                                | Today                                                               | Verdict                                                                          |
| --------------------------------------------- | ------------------------- | -------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Cragmuff** (stone): Mountain Charge         | 1.52 s, back in 0.9       | runs up to 1.3 s                       | roar + charge; steps −42.1 (not heard on a phone)                   | **REDO** Lane; a gallop as long as the run                                       |
| into a pillar                                 | –                         | 1                                      | crash −20.3                                                         | **REDO** rock breaking, then "OPEN!"                                             |
| Ground Slam                                   | 1.25 s                    | 1, from chapter 2 a second 2.3 s later | roar; slam −24.2                                                    | **REDO** Jump + KRUMP a phone can play                                           |
| Rock Volley                                   | 1.33 s                    | 1 cone                                 | roar                                                                | **REDO** Lane; **ADD** impact                                                    |
| Falling Debris                                | 1.38 s                    | one a raider, together; centre 1.81 s  | roar + debris; hit −22.8                                            | **REDO** Circle + rocks landing                                                  |
| Chasing Eruption                              | 1.25 s, then 0.75 apart   | 3                                      | roar three times                                                    | **REDO** Circle; **ADD** 3 climbing bursts                                       |
| Shared Meteor                                 | 3.04 s                    | 1                                      | roar                                                                | **REDO** Together; **ADD** impact                                                |
| Closing ring                                  | none                      | holds, chapter 3                       | nothing                                                             | **ADD** a stone grind once, as it starts                                         |
| **Tidelotl** (water): Dive                    | 1.93 s                    | 1; may strand it 3.4 s                 | roar; slam. Slam also plays when it only swims home, with no danger | **REDO** Circle, "bloop" down, splash up; home **SILENT**                        |
| Tail sweep                                    | 1.0 s                     | 1                                      | roar                                                                | **REDO** Jump; **ADD**                                                           |
| Tidal Wave                                    | 1.4 s                     | crosses in 1.6 to 4 s                  | roar                                                                | **REDO** Room; **ADD** the wave going by                                         |
| Bubble Barrage                                | 0.9 s                     | 7 to 11 bubbles, 5 s                   | roar                                                                | **REDO** short; pops with a cap                                                  |
| High Tide                                     | 1.84 s                    | floods 5 s                             | roar                                                                | **REDO** Room; **ADD** water in and out                                          |
| Undertow                                      | 1.2 s                     | pulls 3 s                              | roar                                                                | **REDO** Room; **ADD** a pull as long as it lasts                                |
| Bubble Prison                                 | 1.0 s                     | 5.5 s, deadly at the end               | roar                                                                | **REDO** Circle; **ADD** sealing, and hurry in the last 2 s                      |
| An island sinks                               | none                      | 1                                      | nothing                                                             | **ADD**                                                                          |
| **Inkpurr** (ink, paper): Shadow Lunge        | 1.2 to 1.93 s             | 1 to 4 lanes                           | roar                                                                | **REDO** Lane, one each; **ADD** swipe                                           |
| Grasping Hands                                | 1.33 s, tiles flip at 0.7 | 1                                      | roar                                                                | **REDO** Room; **ADD** the flip and the grab                                     |
| Lantern Snuff                                 | 1.38 s                    | 1                                      | roar                                                                | **REDO** Circle; **ADD** a puff out, a "fwip" relit                              |
| Creeping Curse                                | 1.0 s                     | 3 stacks, then 6 s                     | roar                                                                | **REDO** Circle; **ADD** only as you become Haunted                              |
| Mirror Split                                  | 1.2 s                     | 1                                      | roar, slam                                                          | **REDO** paper tearing; copies pop alike, so sound never gives the real one away |
| Nightmare Pulse                               | 1.4 s                     | 1, or 2                                | roar                                                                | **REDO** Jump; **ADD**                                                           |
| **Snoozaku** (breath, chimes): Lullaby Rings  | 1.1 s                     | 3, 2.3 s apart                         | **nothing**                                                         | **ADD** Jump, one chime a ring                                                   |
| Nightcap Slam                                 | 1.25 s                    | 1                                      | **nothing**                                                         | **ADD** Circle + soft whump                                                      |
| Dream Bubbles                                 | 0.9 s                     | 3 to 4, 8 s                            | **nothing**                                                         | **ADD** short, pops                                                              |
| Falling Stars                                 | 1.38 s                    | 5 to 7 together                        | **nothing**                                                         | **ADD** Circle; one twinkling crash                                              |
| Thunder Snore                                 | 4 s, dangerous all along  | 1 long                                 | **nothing**                                                         | **ADD** Room, a huge breath in and a snore as long as it lasts                   |
| Dream sequence                                | none                      | 9 s, 3 to 5 runes                      | **nothing**                                                         | **ADD** its start, a note a right step, a sour one for a wrong                   |
| Nightmare / solved                            | –                         | 1                                      | nothing / awaken                                                    | **ADD** / "OPEN!"                                                                |
| **Prismell** (glass): Prism Lance, Refraction | 1.1 s                     | 1; 2, 0.18 s apart                     | roar                                                                | **REDO** Lane; **ADD** a glass beam each                                         |
| Fan Display                                   | 1.45 s                    | 1 slice                                | roar                                                                | **REDO** Room; **ADD**                                                           |
| Glare                                         | 1.58 s                    | blinds 1.5 s                           | roar                                                                | **REDO** its own: look away; **ADD**                                             |
| Halo Crush                                    | 1.54 s                    | 1                                      | roar                                                                | **REDO** Circle; **ADD**                                                         |
| Light relay, shield, mirrors                  | hold 1 to 2 s             | –                                      | nothing                                                             | **ADD** a note a link, glass breaking, a click a turn                            |
| **Lumiwick** (fire, cloth): Dive              | 1.15 s, back 0.95         | up to 0.4 s                            | roar                                                                | **REDO** Lane; **ADD** fwoosh                                                    |
| Ember Rain                                    | 1.2 s, then 0.18 apart    | 8 to 9                                 | one roar                                                            | **REDO** Circle; **ADD** soft landings, 4 at most                                |
| Hot Gust                                      | 1.1 s                     | 1                                      | roar                                                                | **REDO** Room; **ADD**                                                           |
| Flame Ring                                    | 1.0 s                     | spreads 3.85 s                         | roar                                                                | **REDO** Jump; **ADD**                                                           |
| Scorched Earth                                | 1.23 s                    | burns 30 s                             | roar                                                                | **REDO** Circle; the burning itself **SILENT**                                   |
| Heat Mark                                     | 2.64 s                    | 2 to 3 raiders                         | roar                                                                | **REDO** a fuse, heard by the marked; **ADD** burst                              |
| Braziers, grounded, aloft                     | 2 s to light              | –                                      | `heal` for the lighter; nothing                                     | **ADD** lit for all, out, "OPEN!", takeoff                                       |
| **Storm Twins** (static): Link Beam           | 1.15 s                    | 2.4 s                                  | **nothing**                                                         | **ADD** Lane, a buzz as long as the beam                                         |
| Chain Lightning                               | 1.3 s                     | 3 at once                              | **nothing**                                                         | **ADD** Circle, zap                                                              |
| Static Field                                  | 1.2 s                     | 6 s                                    | **nothing**                                                         | **ADD** Circle; the field itself quiet                                           |
| Twin Rush                                     | 1.35 s                    | 2 lanes, 0.6 s                         | **nothing**                                                         | **ADD** Lane                                                                     |
| Polarity                                      | none                      | 4 s                                    | **nothing**                                                         | **ADD** + and − as two notes, heard by the marked                                |
| Thunderclap                                   | 1.2 s                     | 1                                      | **nothing**                                                         | **ADD** Jump, clap                                                               |
| One twin falls / gets up                      | –                         | 7 s between                            | fall, awaken                                                        | **REDO** two voices; a clock in the last 3 s                                     |

**Ascendant bosses** (Spire floors 10 to 70) add 15 attacks and feints:
avalanche, fissure, twin slam; breaker wall, geysers; nightfall, pounce; twin
dream, dream tide; eclipse, umbral prism; snuff gale, bound wicks; mirror
charge with its overload, short circuit. Before, they played the roar too,
except Snoozaku's and the Twins', which were silent. Made, with the shapes
above and some of the same boss's clips.

The story's Cragmuff phase ("Hold the Mountain") is the story's: elsewhere.

## 5. The Spire

Made ("Rounds, pick-ups…", above; the captains' attacks with their bosses).
"Today" is before them. No boss cue plays on a wave or elite floor.

| Moment                          | Lasts, how often   | Today        | Verdict                                                 |
| ------------------------------- | ------------------ | ------------ | ------------------------------------------------------- |
| Echo about to appear            | 0.8 s              | nothing      | **ADD** one soft swell a group: something is behind you |
| Echo beaten                     | many a floor       | KO of others | **REDO** a light puff, not a full KO                    |
| Wave cleared                    | 1.6 s              | nothing      | **ADD** a short up                                      |
| Captain's borrowed attack       | every 6.5 s        | **nothing**  | **ADD** that boss's own warning and impact              |
| Captain calls escorts, staggers | once; 2.5 s        | nothing      | **ADD** a horn; "OPEN!"                                 |
| Floor cleared, stairs open      | 2.5 s, every floor | nothing      | **ADD** a small fanfare under 1.5 s                     |
| Blessing chosen                 | every floor        | tap          | **ADD** the rite's                                      |
| Countdown, music, end           | –                  | as in raids  | with section 1                                          |

## 6. Buttons and the Lobby

Code: the tap, `main.ts:725`; toasts, `app/toast.ts:27`.

| Moment                                  | Today                            | Often a session | Verdict                                                                 |
| --------------------------------------- | -------------------------------- | --------------- | ----------------------------------------------------------------------- |
| Any button                              | tap, −27.1, 0.02 s, on the press | 100s            | **REDO** 4 soft variations, on the tap itself, not when a scroll starts |
| Main gold button (PLAY, Join, READY)    | the same tap                     | 5 to 20         | **ADD** a rounder one                                                   |
| Back, close, leave                      | the same tap                     | 10 to 30        | **ADD** the tap, a step lower                                           |
| Tabs, toggles, sheets opening           | tap                              | 10 to 40        | **SILENT** beyond the tap                                               |
| Champion steps by                       | tap                              | 0 to 15         | **SILENT** beyond the tap: a voice each would tire                      |
| Champion or pet poked                   | tap; pet nothing                 | 0 to 10         | **ADD** a small boing; a chirp for the pet                              |
| Toast: done / note                      | nothing                          | 2 to 15         | **SILENT**: the thing it reports sounds                                 |
| Toast: error, refused, not enough coins | nothing                          | 0 to 5          | **ADD** one soft "nuh-uh", never a buzzer                               |
| Loading, curtain, tour, coach           | nothing                          | –               | **SILENT**                                                              |
| Effects slider let go                   | nothing                          | rare            | **ADD** one sound at the new level                                      |
| Disconnected / back                     | nothing                          | rare            | **ADD** two notes down / up                                             |

## 7. Finding a match, rooms, party

| Moment                               | Code                                        | Today   | Verdict                                                                         |
| ------------------------------------ | ------------------------------------------- | ------- | ------------------------------------------------------------------------------- |
| Search starts, waits (up to 20 s)    | `lobby/menu.ts:264`                         | tap     | **SILENT**: a loop would nag                                                    |
| **Match found**                      | `lobby/menu.ts:263`, `:305`                 | nothing | **ADD** first of all: people look away while they wait                          |
| "Fight a bot?" (6 s)                 | `quick-match.ts:182`                        | nothing | **ADD** a question note                                                         |
| Lock in                              | `room/pick-room.ts:308`                     | tap     | **ADD** a stamp, once the server agrees                                         |
| Last 5 s to pick                     | `room/pick-room.ts:105`                     | nothing | **ADD** the countdown's tick, quieter                                           |
| Roulette reel                        | `pick-room.css:1247`                        | nothing | **ADD** clicks slowing down (2.6 to 2.8 s)                                      |
| Someone joins, leaves, is ready      | `net/snapshot-intake.ts`                    | nothing | **ADD** join and ready; a leave **SILENT**                                      |
| Versus cards                         | `battle/vs-reveal.ts:29`                    | song    | **ADD** a card flip each (0.38 s apart, 4 at most)                              |
| **Invite, ask to join, ready check** | `room-invites.ts:74`, `:88`, `:105`         | nothing | **ADD** one knock-knock; it expires, so it must be heard                        |
| Friend joins your party              | `party/party.ts:504`                        | nothing | **ADD** the join                                                                |
| Friend request, GG received          | `main.ts:1263`, `net/session-events.ts:319` | nothing | **ADD** one soft note                                                           |
| Chat message                         | `chat/chat-ui.ts:876`                       | nothing | **ADD** a tiny pop for party and whispers, chat closed; **SILENT** for the rest |

## 8. Results, rewards, progress

| Moment                                        | Code                                     | Today               | Verdict                                               |
| --------------------------------------------- | ---------------------------------------- | ------------------- | ----------------------------------------------------- |
| Victory, defeat, draw                         | `battle-music.ts`                        | songs, 5.4 to 9.6 s | **KEEP** (owner: songs stay)                          |
| Reward tiles land (from 0.25 s, 0.16 apart)   | `results/screen/results-screen.ts`       | song                | **ADD** soft ticks climbing, under the song           |
| XP, rank and season bars fill (0.8 s)         | same                                     | song                | **SILENT**: too much with the tiles                   |
| **Level up**, tier up, rank up (at 1.5 s)     | `results/end/moments.ts`                 | song                | **ADD** one fanfare, once however many                |
| Rank down                                     | same                                     | song                | **SILENT**: don't rub it in                           |
| Cards turn over (0.7 s)                       | `reward-reveal.ts:203`                   | song                | **ADD** flip, and a sparkle by rarity                 |
| **Daily gift** opens; is claimed              | `lobby/hub.ts:1062`, `daily-gift.ts:213` | nothing; tap        | opens **SILENT**; claimed **ADD** a box pop and coins |
| Mission paid, achievement, shards             | `accounts.ts:1874`                       | nothing             | **ADD** one small chime for all, never stacked        |
| Feature unlocked                              | `lobby/hub.ts:958`                       | nothing             | **ADD** the level-up's little brother                 |
| Spire floor, raid clear                       | –                                        | song                | with sections 3 and 5                                 |
| Rolling counters, raid chest, weekly missions | not in the game                          | –                   | –                                                     |

## 9. Shop and Wardrobe

| Moment                               | Code                                               | Today    | Verdict                                                         |
| ------------------------------------ | -------------------------------------------------- | -------- | --------------------------------------------------------------- |
| Try something on                     | `screens/fitting-room.ts:561`                      | tap      | **ADD** a cloth rustle, 3 variations                            |
| **Bought** (coins, shards, pet, den) | `:726`, `:821`, `:1053`, `lobby-den-picker.ts:182` | tap only | **ADD** coins and a ribbon, about 0.7 s, once the server agrees |
| Equipped, saved                      | `:1084`, `:902`                                    | tap      | **ADD** a snap                                                  |
| Taken off                            | `:1205`                                            | tap      | **SILENT** beyond the tap                                       |
| Not enough, failed                   | `:977`, `:514`                                     | tap      | the soft "nuh-uh"                                               |
| **Founder pack**                     | `iap/founder-celebration.ts:85`                    | tap      | **ADD** its own, about 1.5 s: once a player                     |

## 10. The Plaza

All of it is silent but the Lobby's song, button taps, Orb Ball and fishing. Many people stand
there at once, so others' sounds play only near you, quieter, a few at most.

| Moment                              | Code (`plaza/`)                         | How long, how often            | Verdict                                                                     |
| ----------------------------------- | --------------------------------------- | ------------------------------ | --------------------------------------------------------------------------- |
| Your steps                          | `plaza-gait.ts`                         | one each 0.26 s, all the time  | **SILENT**: the most tiring sound a game can have                           |
| Your jump, landing, dash            | `plaza-scene.ts:1889`, `:6264`, `:1894` | 5 to 100                       | **ADD** the fight's, quieter                                                |
| Bounce pad                          | `:6255`                                 | 1.15 s                         | **ADD** boing                                                               |
| Emote, dance, pair emote            | `:1924`, `:1942`, `:1977`               | 2.6 s                          | **ADD** one pop; an ask is the knock                                        |
| Pet trick, pets meet                | `:1521`, `:6399`                        | 0 to 10                        | **ADD** the chirp; meeting **SILENT**                                       |
| Ball kicked, saved, off a post      | `game-audio/pitch-audio.ts`             | 0 to 100                       | **DONE**, below                                                             |
| **Goal**                            | `plaza-scene.ts`, `onNews`              | 0.7 s                          | **DONE**, below: the net and three notes; no whistle, no cheer              |
| Track: start, trip, **lap, record** | `:3197`, `:6265`, `:1120`               | 0 to 20                        | **ADD** beep, bonk, ding, ding-ding                                         |
| Orb Shower starts, ends             | `:3270`, `:3267`                        | 60 s every 15 minutes          | **ADD** a call; the end quiet                                               |
| Orb lands / you catch one           | `:3286` / `:897`                        | up to 3 a second / 10 a shower | **SILENT** / **ADD** a note                                                 |
| Runway cheers                       | `:3077`                                 | every 0.6 s                    | **ADD** once as you step on; the rest **SILENT**                            |
| Quest done                          | `:1018`                                 | up to 6 a day                  | the mission's chime                                                         |
| Fishing: cast, plop, nibble         | `game-audio/fishing-audio.ts`           | 0.7 s; every 0.9 to 3.1 s      | **DONE**, below                                                             |
| **Bite**                            | same                                    | 1 s to react                   | **DONE**, below: the loudest of them                                        |
| Reel, thrash, line straining        | same                                    | up to 25 s                     | **DONE**, below: a ratchet while held, a splash; no creak yet               |
| Landed, catch card by rarity, lost  | same                                    | 0.45 s                         | **DONE**, below: a splash, a pat, four fanfares, a soft "bloop"             |
| Gift thrown, lands, **bursts open** | `plaza-gifts.ts:334`, `:342`            | 0.75 s, 0.3 s                  | **ADD** whoosh, thud, pop; bigger for golden and rainbow                    |
| Gift orb, lucky coin                | `plaza-scene.ts:2449`                   | 0 to 20                        | the orb's note; a coin                                                      |
| Volt Boba drunk / wears off         | `:2522`, `:3130`                        | 30 s                           | **ADD** a slurp / **SILENT**                                                |
| Photo                               | `:2547`                                 | 0 to 2                         | **ADD** a shutter                                                           |
| Corgi, cat, ducks, pigeons, fish    | `:4875` to `:5019`                      | now and then                   | **ADD** the corgi's bark and pigeons' wings, near only; the rest **SILENT** |
| Feed line, cards, map, books        | –                                       | 5 to 50                        | **SILENT** beyond the tap                                                   |
| Seats, fireworks, doors, other food | not in the game                         | –                              | –                                                                           |

**Orb Ball (owner, 26 Dec: "Duyệt tiếng đá banh").** These are the set and the
levels of the clip the owner heard: another take or level needs their ear. A
kick (light at your feet, hard from 450 px/s, louder with the ball's speed), a
keeper's save, the post, and a goal. Nothing else: no crowd, whistle or bed.
`pitch-tracker.ts` reads what the ball did from one frame to the next, never
from the steps (each news plays the last ones again); the goal goes with the
server's news and its sign. `pitch-audio.ts` says who hears it: full within
90 px, 22 dB down by 640 px and silent past that; a bot's kick at 0.45 of
yours, another player's touch and any keeper's save at 0.65; at most two of
others' in a quarter of a second. KICK itself no longer plays the menus' tap
as well (`data-own-sound`). To render a filmed game:
`scripts/game-sfx/plaza.spec.ts`.

**Fishing (owner, 26 Dec: "Tiếng câu cá duyệt").** These are the set and the
levels of the clip the owner heard: another take or level needs their ear. Only
what you do makes a sound: no water at the pond, and nobody else's fishing
(the server tells only the angler). `fishing-tracker.ts` reads what happened
from one frame to the next (`plaza-fishing.ts`, `moment`), so a sound starts
in the frame that shows it; `fishing-audio.ts` plays it. The reel is a loop of
eight whole turns of the handle, 32 clicks 46 ms apart, that turns only while
the hand holds; it stops with the hand, the line, the Plaza, the effects'
slider, and by itself after a second without a frame. The fight's Hold button
makes no menu tap (`data-own-sound`).

| Sound                                    | Level (dB)         | As loud as                             |
| ---------------------------------------- | ------------------ | -------------------------------------- |
| Bite                                     | -15                | a boss's warning (-14), a match found  |
| Catch: common, uncommon, rare, legendary | -19, -18, -17, -16 | up to Orb Ball's goal (-16)            |
| Leap                                     | -18.5              | a keeper's save (-19)                  |
| Thrash                                   | -20.5              | a hit you land                         |
| It got away                              | -21                | a hit you land (-20.5)                 |
| Cast; plop and the fish in the paw       | -22.5; -23.5       | your own moves (-23.5)                 |
| Nibble                                   | -27.5              | a button's tap                         |
| Reel                                     | -28                | your steps (-27), a hit between others |

To film three casts and hear them (`scripts/fishing-scene`, the film
`sounds`), then:

```bash
TOLD=<film>/sounds/heard.json SECONDS=37 OUT=<folder> npx playwright test \
  --config scripts/game-sfx/playwright.config.ts plaza.spec.ts --trace off
```

## 11. Elsewhere, not this work

Champions' skills (`claude/skill-sounds-v2`); knockout finishes
(`claude/knockout-finishes`); the pause after a knockout (#1558), which moves
the moment the round's end sounds; the story: comics, stars, its star chest,
its map and its Cragmuff phase; Den Keepers; every song.

## Size of it, estimated

- **Fight set** (hits, moves, cues, "OPEN!", revive, hazards): about 45 clips,
  about 12 s. Decoded once at launch: about 1.5 MB; download about 100 KB.
- **A boss**: about 14 to 18 clips, about 15 to 18 s. Only the match's boss,
  behind its loading screen: about 2.3 MB; about 150 KB each, 1 MB for seven.
- **Menus and Plaza**: about 60 clips, about 25 s: 3.2 MB, 200 KB.

Mono, decoded at 32 kHz (128 KB a second), 64 kbps, as the skill sheets are.
With the skills' roughly 10 MB, a raid holds about 17 MB. The menus' set can
be let go in a raid if that is too much.
