# Smarter player bots (Easy, Normal, Hard)

Players said the bots were too dumb. A Normal bot stood still for whole
seconds (its `dazeBy` handicap), an Easy or Normal bot stopped dead while it
"hesitated", and every level walked into corners, left a fight it was
winning to pick up an orb, fired slow skill shots with the basic attack's
lead, and in 2v2 each bot fought whoever was nearest. The aim of this change: each level plays like a person of
that level. A weaker bot is slower to react, aims more loosely and uses
fewer skills; it does not do stupid things.

All of it is in `apps/server/src/bot.ts` and applies **outside raids only**
(`arena.mode !== "raid"`). Raider stand-ins and Spire Echoes keep the old
play exactly, with the same random draws in the same order: seeded Spire
floors in all five zones and three seeded raids replay step for step as
before (positions, health and damage of every fighter compared).

## What each level does now

| Behaviour                                                                                                              | Easy                  | Normal                | Hard       |
| ---------------------------------------------------------------------------------------------------------------------- | --------------------- | --------------------- | ---------- |
| A lapse (see below) keeps it moving and out of hazards; it never freezes                                               | yes                   | yes                   | -          |
| Hesitating lets a skill chance go by instead of freezing on the spot                                                   | yes                   | yes                   | -          |
| A shooter facing a brawler keeps out of the corners (`kite`)                                                           | 0.25                  | 0.6                   | 1          |
| Low and behind on health: a shooter backs off, everyone goes for healing                                               | < 20%                 | < 30%                 | < 35%      |
| Never leaves an opponent it is about to finish to pick up an orb (Hard: unless it would be knocked out first)          | yes                   | yes                   | yes        |
| A moment to read the round when it starts (see "Third round")                                                          | 0.3–0.45 s            | 0.25–0.4 s            | 0.2–0.35 s |
| Healing orbs: keeps going once it sets off; Hard weighs the trade and goes farther when losing it                      | -                     | keeps going           | both       |
| Brawlers dash in once the opponent's dash is spent (3× keener)                                                         | yes                   | yes                   | yes        |
| Skill shots lead by their own speed (at most 0.45 s ahead)                                                             | yes                   | yes                   | yes        |
| Saves its ultimate for an opening (`pvpSmartUltimate`)                                                                 | -                     | yes                   | yes        |
| 2v2: joins its teammate's target; FFA: finishes the nearly beaten one and picks on fighters already brawling (`focus`) | -                     | yes                   | yes        |
| Plans its way out of marked blasts (`dodgeMarks`), after `markReaction`                                                | 0.9 s                 | 0.75 s                | 0.6 s      |
| Hops or steps round enemy seedlings (`jumpSeeds`)                                                                      | -                     | yes                   | yes        |
| Looks away from a ready Eyespot Flash between attacks (`lookAway`)                                                     | -                     | -                     | yes        |
| Share of seconds lapsed (`dazeBy`)                                                                                     | brawlers only, ≤ 0.21 | 0.20–0.46 by champion | none       |

The last four rows are the expert balance bot's counterplay
(`ExpertFlags`, PR #236), reused as it is: each level has some of it, in
PvP only. The expert reads a mark 0.15 s after it appears; a player level
takes its `markReaction`, and until then walks out of the mark as bots
always did. An instant read took Hard Pyranda (a kit of marks) to 41%, and
0.5 s to 44%; at 0.6 s it is at 51%.

**Lapses instead of dazes.** Normal's per-champion handicap (`dazeBy`) used
to freeze it for whole seconds. Now a dazed second is a lapse of attention:
it keeps walking (and out of hazards), but attacks, casts and dodges
nothing. A lapse costs a bot less than standing still did, so the shares
were recalibrated. Easy lapses 0.25 less than Normal on the same champion
(`EASY_DAZE_GAP`), so only with brawlers (Cindrake 0.21, Duskveil 0.11,
Pangrove 0.11, Coilemur 0.11, Wombolder 0.09, Shadopus 0.08, Mossloth 0.06,
the rest 0.04 or less). Before, Easy had no daze and Normal froze for up
to 47% of its seconds, so Easy Pyranda beat Normal Pyranda 85% of the time.

### Tried and left out

Wider spacing against brawlers and a dash back out when one gets close
(stronger kiting) made shooters far too strong for the champions' balance,
which assumes the old footwork: Hard duels went from 44–56% to 32–67%
(Coilemur 32%, Glacelle 67%). The escape dash alone took Wombolder to 38%.
Only staying out of corners stayed inside the balance.

Leading slow skill shots fully (Ball Lightning at 360 px/s) missed bots
that change direction: Hard Voltkit fell to 43–45%. Capping the lead at
0.45 s brings it back to 49–51%.

An Easy with no lapse at all lost to Normal with Pangrove (55%) and only
just beat it with Cindrake and Wombolder (73%): slow reactions and loose
aim cost a brawler little.

## The difficulty curve

Mirror duels (`scripts/balance/difficulty-mirror.ts 40 <strong> <weak>`):
every champion against itself, 40 duels each, 720 in all, sides swapped.

| Pairing        | Before | After |
| -------------- | ------ | ----- |
| Hard vs Normal | 99.6%  | 99.3% |
| Normal vs Easy | 71.5%  | 91.7% |
| Hard vs Easy   | 100%   | 100%  |

Before, Easy beat Normal with Pyranda (85%), Pangrove (62%) and Cindrake
(57%). After, Normal wins with every champion: Pangrove 68%, Coilemur 75%,
Duskveil, Wombolder and Shadopus 88%, the rest 90–100%.

The new bots against the old ones (the code before this change), the same
champion on both sides, two seeds of 10 duels per champion:

| Pairing                  | New wins       |
| ------------------------ | -------------- |
| New Hard vs old Hard     | 47.8% (of 360) |
| New Normal vs old Normal | 68.6% (of 351) |
| New Easy vs old Easy     | 56.4% (of 348) |

Normal and Easy are stronger than before through playing better, not
through fewer handicaps. Hard plays smarter but no stronger in a mirror
duel (47.8% is within the noise of 50%): its new habits pay off against
particular kits (marks, seedlings, the gaze, brawlers in corners) and in
2v2 and free-for-all, and Hard's duel balance leaves no room to make it
stronger across the board (see "Tried and left out").

## Champion balance

Bot round robins (`scripts/balance/round-robin.ts`, every pair, 24 games),
two seeds (5000 and 200000), 7,344 duels per level ("before" is the code
before this change, just before the Pangrove rework, #235):

| Level  | Before        | After         |
| ------ | ------------- | ------------- |
| Hard   | 46.0% – 56.5% | 46.0% – 53.3% |
| Normal | 45.7% – 53.8% | 45.2% – 54.4% |
| Easy   | 16.1% – 89.1% | 23.9% – 71.8% |

Normal's `dazeBy` was recalibrated: secant steps toward each champion's
Hard rate (clipped to 46–54%), the last three averaged, then small steps
for Glacelle, Auralynx, Sunbara and Coilemur. Easy was never calibrated per
champion and still is not: Easy brawlers beat Easy shooters (Cindrake 72%,
Mystowl 24%), less than before (89% and 16%).

Raids keep the old values: Normal's `raidDazeBy` is `RAID_DAZE_BY` over
Normal's duel daze from before this change (`NORMAL_DAZE_BEFORE_SMART_BOTS`),
and `RAID_DAZE_BY` is unchanged. In raids only a level with `raidDazeBy`
(Normal) is dazed, so Easy Echoes never are.

## 2v2 and free-for-all

Checked on line-ups the tuning never played (`FRESH_BASE=7000`,
`tune-teams.ts 1 1000 --fresh`, 1,000 matches per difficulty):

| Mode                  | Fair  | Old bots      | New bots, old factors | New bots, retuned |
| --------------------- | ----- | ------------- | --------------------- | ----------------- |
| 2v2                   | 50%   | 45.2% – 53.0% | 41.0% – 61.1%         | 44.0% – 54.8%     |
| 4-player free-for-all | 25%   | 22.4% – 29.8% | 17.9% – 31.5%         | 21.1% – 28.4%     |
| 3-player free-for-all | 33.3% | -             | 27.9% – 39.5%         | (not retuned)     |

Focus fire moved 2v2 the most (Auralynx, Terradon and Wombolder gained ten
points, Tidefin, Lumoth and Halcyra lost five to ten). `TEAM_TUNING` was
retuned with four rounds of 1,000 fresh line-ups per difficulty
(`FRESH_BASE` 5010–5040, one round per call) and the last three rounds'
factors averaged; `FFA_TUNING` with three rounds, starting from the check's
suggestion. Three-player free-for-all stayed inside its earlier range
(27.5% – 40.5%), so `FFA_THREE_TUNING` is unchanged. (The 2v2 "new bots,
old factors" check ran before the expert's counterplay was added.)

## Second round: every level a step up (2026-11-22)

Real matches showed Hard falling behind. In duels against bots
(`arena_matches`, `vs_bot`, 4–22 November), the players who play often won
55–82% of their Hard duels, and more each week; Easy and Normal won nearly
every time. So each level moved up a step, measured against the level it
replaces in bot duels (`difficulty-gap.ts 4`, every pair, 612 duels):

| New level vs the old one | New wins | Old takes of rounds |
| ------------------------ | -------- | ------------------- |
| Hard                     | 73.2%    | 35.5%               |
| Normal                   | 72.1%    | 37.2%               |
| Easy                     | 69.1%    | 38.7%               |

(The Normal and Easy rows are the candidates' numbers before Normal's
`dazeBy` was recalibrated.)

| Setting                       | Easy          | Normal        | Hard          |
| ----------------------------- | ------------- | ------------- | ------------- |
| Reaction                      | 0.5 → 0.47 s  | 0.36 → 0.33 s | 0.25 → 0.2 s  |
| Aim spread                    | 0.27 → 0.26   | 0.215 → 0.19  | 0.14 → 0.12   |
| Dodges                        | 10 → 18%      | 43 → 47%      | 55 → 80%      |
| Decides every                 | 0.45 → 0.38 s | 0.19 → 0.17 s | 0.12 → 0.08 s |
| Holds fire (`rest`)           | 42 → 36%      | 12 → 10%      | 5 → 0%        |
| Uses a good skill chance      | 35 → 38%      | 42 → 52%      | 90%           |
| Leads moving targets          | 0 → 5%        | 20 → 40%      | 85%           |
| Looks away from Eyespot Flash | -             | - → yes       | yes           |
| Reads marks after             | 0.9 → 0.88 s  | 0.75 → 0.72 s | 0.6 s         |

Hard now has the balance expert's reaction, aim and decisions (a good
player's hands, not a machine's) without its look-ahead. Three of the
expert's other edges stayed out, each measured in a Hard round robin:

- Dodging 90% of shots took the slower shooters down (Voltkit 39.5%,
  Pyranda 39.2%); 75% let Halcyra's learned style take it to 64%; 80%
  without styles is the middle.
- The expert's instant read of marks sank Pyranda, whose kit is marks
  (37.5%); Hard keeps its 0.6 s.
- The learned styles (`expert-style.ts`, only Halcyra's is kept) are tuned
  for the expert's hands; on Hard's, Halcyra rose to 64%.

A "steady lead" (leading a shot by how the opponent moved over the last
0.3 s, against players who jink left and right) was tried for Normal and
Hard and taken out: it cost Voltkit six points in Hard duels (39.5% →
33.3%), and what it gains against jinking players can't be measured with
bots, which change direction rarely.

**Sunbara**, the support, was the one champion the new Hard left behind
(38.2%): its damage is projectiles, and a better dodger slips its slow
Yuzu Toss. Yuzu Toss now flies at 760 px/s (was 650) with a 7 s cooldown
(was 8): 40.9% → 46.1% in a 408-duel probe. Its Spire Echo made floor 49
harder (68 clears in 144 against 85), so floor 49's armour is 3.25 (was
3.05; 88 clears). The other ten floors with a Sunbara Echo (12, 41–48, 68)
stayed within the noise of 72 seeds.

**Raids and the Spire play as before.** Raider stand-ins and Spire Echoes
keep the levels they were tuned with (`RAID_BOT_PROFILES`: a brain swaps
to them on its first think in raid mode), and the balance-only expert is
still built on the old Hard. Ten seeded Spire floors in all seven zones
gave the same clear counts on main and on this branch before Sunbara's
change.

| Round robin (24 games a pair, 3,672 duels) | Before (main) | After         |
| ------------------------------------------ | ------------- | ------------- |
| Hard                                       | 42.9% – 58.3% | 43.4% – 57.8% |
| Normal (`dazeBy` recalibrated)             | 43.1% – 54.4% | 43.9% – 54.9% |
| Easy (never calibrated per champion)       | 23.9% – 71.8% | 22.3% – 72.8% |

Normal's `dazeBy` was recalibrated toward each champion's Hard rate
(clipped to 46–54%): three full steps, which overshot (the win rate moves
150–250 points per unit of daze), a least-squares fit through those three,
then two steps at 0.4 gain. The gaps between the levels stay as they were:
Hard beats Normal in 99.7% of duels (99.7% on main), Normal beats Easy in
91.7% (93.1%).

**2v2 and free-for-all.** The sharper bots moved both (checked on
line-ups no tuning played, `FRESH_BASE=7000`, 1,000 matches per level):
2v2 to 40.9% – 62.0% (Mossloth 62%), four-player free-for-all to 20.3% –
34.6%. `TEAM_TUNING` was retuned with four fresh rounds (`FRESH_BASE`
5010–5040) and `FFA_TUNING` with five (5010–5050), the last three rounds'
factors averaged. Three-player free-for-all stayed inside its range
(27.4% – 41.1%), so `FFA_THREE_TUNING` is unchanged.

| Mode (fresh line-ups) | Before (main) | New bots, old factors | Retuned       |
| --------------------- | ------------- | --------------------- | ------------- |
| 2v2                   | 41.9% – 55.8% | 40.9% – 62.0%         | 45.7% – 55.8% |
| 4-player free-for-all | 21.4% – 29.1% | 20.3% – 34.6%         | 20.4% – 28.9% |
| 3-player free-for-all | 27.7% – 41.5% | 27.4% – 41.1%         | (unchanged)   |

## Third round: reading the round, healing orbs, unstuck at cover (2026-12-10)

The owner, from Reels and real matches: the moment the countdown ended the
bots cast and ran into each other, which looked unnatural; and with healing
orbs on the court even the expert traded blows until it was knocked out,
where a person would have gone for the orb.

**A moment to read the round** (PvP, 2v2 and free-for-all;
`Profile.opening`). A person needs a beat to take in the court when a
round starts; the bots used to act on the very first tick (in
free-for-all the first skill went out a median 0.03 s after the countdown
ended). Now each takes a random 0.15 – 0.3 s (the expert), 0.2 – 0.35 s
(Hard), 0.25 – 0.4 s (Normal) or 0.3 – 0.45 s (Easy): it walks as usual
but sends no attack, skill or dash, and the expert doesn't look ahead. A
rival within 320 px (or its reach), a rival's shot, zone, wind-up or
channel, a dash its way, or a rival fighter's hit on it ends the moment at
once, so a person who rushes in is answered straight away (a court
hazard's hit or a teammate's effect doesn't count). A bot that takes a
seat mid-round has none. After that it plays as before: a shooter pokes
as soon as its rival is in range, a brawler commits when it can land.

**No cast that can't matter.** Every skill the bots cast with no range or
sight test was checked. Thunderstorm's bolts find the rival nearest the
aim, Wraith Hunt homes and Riptide Wave is a wall 380 px wide rolling
1,500 px, so those can hit from anywhere (and are ultimates that Normal
and up already save for an opening). Ember Curtain raised against a
shooter whose shots can't reach yet could not matter: in PvP it now goes
up against shots only within the rival's basic range + 120 px.

**Tried and left out: a long walk before the fight.** The first version
gave each round a 0.5 – 1.2 s walk, circling in toward a standoff, and
held skills until the first exchange. Real players don't save their poke:
a shooter fires as soon as its rival walks into range. It was replaced by
the short read above.

**Healing orbs** (PvP; `Profile.orbs`). Normal and up keep going for a
healing orb for a second (`ORB_COMMIT`) once they set off, instead of
re-deciding every tick. Hard and the expert also weigh the trade: from each
side's health over the last three seconds (damage net of healing, so a
fighter healing through a trade isn't losing it), the time until each is
knocked out. Losing a trade where damage flows both ways (its own time
under 85% of its rival's), or below 35% with the win not near, it goes for
the healing orb it reaches soonest that it survives the walk to at the
current damage, and that no hurt rival reaches 0.4 s sooner (a rival at
full health walks through a healing orb, so it is no race). A rival
standing on the way makes an orb cost more, so in 2v2 and free-for-all it
takes the safer one. On the way it casts no skill that would carry it at
its rival (rush, blink, surf, leap, grapple, tunnel, a lunge) and doesn't
dash in. The expert also dashes toward the orb when the race is close or
it might not last the walk. Easy keeps the old rule (an orb nearer to it
than to its rival, re-decided every time).

In free-for-all, "losing" reads only the exchange with its target (hits
from the others still count toward surviving the walk), and an orb with two
rivals or more within 250 px is left alone. With the duel rule as it is,
free-for-all spread from 20.6 – 29.3% (RMS from 25%: 2.2) to 20.0 – 31.6%
(2.9; Tidefin, the fastest, 31.6%, won the races); with these two, 21.4 –
29.8% (2.4), the same as with the rule off (1,500 matches a level, Expert
and Hard, line-up seed 8101).

A brawler being kited (taking damage, dealing none) keeps chasing until it
is low. Counting that as a lost trade sent brawlers off to heal whenever
they were under 70%, undoing the poke a kiter wins by: Hard Pyranda 50.4%
→ 41.9% (16 games a pairing, seed 5000), back to 50.7% with the rule off.

**Unstuck at cover** (PvP). Bots plan their way round cover by line of
sight, which passes gaps too narrow to walk: on Classic, a bot just right
of the two middle pillars aimed through the 50 px gap between them, turned
back at it and tried again for the rest of the round. On main, a Hard
Auralynx placed there never reached a still target 800 px away, from 20 of
20 spots tried; now it does from all 20. A bot with no sight of its target
that has moved under 60 px in 1.5 s (`UNSTICK`) plans by room for its body
(`roomAlong`) for 3 s, moving on from a corner it has reached. Planning
that way all the time was tried first: brawlers then chased kiters round
cover far better than the champions were balanced for (Hard 42.3 – 57.0%
became 34.9 – 68.8%: Auralynx 68.8%, Halcyra 34.9%; 16 games a pairing,
seed 5000).

Raids and the Spire keep their bots exactly: seeded raids (three bosses,
solo and four players) replay byte for byte as on main.

## Fourth round: backing off when low (2026-12-10)

The owner, watching Reels: a bot that is nearly out sometimes keeps
charging in instead of getting away. Lack of intelligence or a gamble? On
main it was the rules: only a shooter backed off when low (`retreating`:
under 35% and 10 points behind its target), and a brawler never did ("a
brawler can only win up close"). In free-for-all "behind" read only its
target's health, not the other rivals about.

**Backing off** (PvP, Hard and the expert; `Profile.disengage`,
`BotBrain.lowPlay`). Under its retreat line (35%), behind (a rival about
healthier by 10 points, or losing the trade as the orb rule reads it) and
not winning the trade, it backs off when it has a reason to, brawlers too:

- **"orb"**: a healing orb appears within `ORB_SOON` (4 s) at a spot it
  reaches at least 40 px before every rival and lives to reach at the
  damage it is taking. It goes there and waits (an orb already on the court
  stays the orb rule's). A player learns a court's rhythm, so the bots read
  the next orb's time and spot (`Arena.orbsComing`, read only).
- **"crowd"** (2v2): two rivals or more within reach that are a danger to
  it (no lower than it, or hitting it in the last 2 s): it falls back to
  its teammate.
- **"wait"** (a brawler): outgunned for now: its damaging skills spent and
  the rival's ready, or the rival's ready hits would finish it and its own
  would not finish the rival. Against a shooter only when cover is a few
  steps off (in the open, running feeds a shooter free shots).

Backing off, it scores each step by getting farther from every rival it
backs off from, out of their sight, toward its goal (round cover by the
usual corners), never into a corner. It casts nothing that carries it at a
rival, dashes clear of a rival closing in and, with the dash spent, sends
a blink, leap, surf or rush the way it is going (not the ultimate).

**It stays in** to finish a rival within a hit or two (two basic hits or
its best ready skill), with a damaging ultimate ready (within 500 px), when
it is not behind, and when it can't get away from a brawler on it: one in
reach + 120 px that it doesn't outrun by 8%, unless its own dash is ready
and the brawler's spent. Turning its back there only gave free hits: in a
first version without this, Expert Wombolder won 0 of 16 duels against
Auralynx (8 on main; 16 games, seed 5000).

**Never for long.** A back-off lasts 0.8 s at least (it doesn't turn back
at the next hit) and 3 s at most (an orb's, until the orb appears), ends
when its reason is gone, when it is healed 10 points over its line, or
when the rival is no longer ahead; the next (not for an orb) waits 4 s.
In 2v2, falling back to the teammate again needs no wait: the rest left
17% of the bots knocked out while low waiting it out, and without it
Hard 2v2's "charged" (below) fell 70.8 -> 67.9%.

**Tried and left out: shooters waiting out a brawler too.** Shooters
already keep their distance when low (`retreating`). Letting them "wait"
as well sank the slow brawler Wombolder from 51.5 to 41.9% on Expert (16
games a pairing, seed 5000), mostly against the quicker shooters.

**Tried and left out: leaving crowds in free-for-all.** In free-for-all
every fighter is a rival, and backing out of every fight with two of them
sank the brawlers: they won 24.0% of the matches on main and 21.3% with it
(RMS from 25%: 2.4 -> 4.4; 1,500 matches a level, Expert and Hard,
line-up seed 8101). Shooters leaving cost the brawlers 2.0
points of that and brawlers leaving 1.5 (500 matches a level). Without it the brawlers
win 23.7% (main 23.9%) over two line-up seeds (8101 and 8202, 3,000
matches a level each way).

**Balance** (`round-length.ts`, the same matches as `round-robin.ts`,
random courts, 48 games a pairing, Expert without look-ahead; main
measured in a worktree the same way). No match was undecided.

|                                                 | Main                  | Backing off           |
| ----------------------------------------------- | --------------------- | --------------------- |
| Expert duels, seed 5000                         | 35.4 – 59.6% (sd 5.5) | 37.1 – 61.5% (sd 5.5) |
| Expert duels, seed 91000                        | 35.0 – 60.3% (sd 5.6) | 36.0 – 58.7% (sd 5.4) |
| Hard duels, seed 5000                           | 44.0 – 55.8% (sd 3.6) | 44.5 – 57.2% (sd 3.4) |
| Hard duels, seed 91000                          | 43.3 – 57.7% (sd 3.7) | 43.4 – 58.6% (sd 3.7) |
| 2v2 (fair 50%), RMS                             | 45.4 – 53.8%, 2.0     | 46.9 – 54.4%, 1.9     |
| Free-for-all (fair 25%), RMS, seeds 8101 + 8202 | 21.2 – 30.8%, 2.45    | 20.7 – 30.7%, 2.71    |
| Round, Expert duels (seeds 5000 / 91000)        | 18.63 / 18.54 s       | 19.02 / 18.93 s       |
| Round, Hard duels (seeds 5000 / 91000)          | 18.14 / 18.09 s       | 18.50 / 18.42 s       |

Pyranda, lowest on Expert, rises (35.4 -> 37.1%, 35.0 -> 36.0%). Hard
Astrabun's 58.6% (seed 91000; 57.7% on main) is within noise: with the
escape casts switched off it is 59.7%. Free-for-all's RMS is 0.26 above
main pooled (2.41 -> 2.78 on seed 8101, 2.94 -> 2.95 on seed 8202),
mostly Tidefin (28.3 -> 30.7%).

**Head to head** (Hard, the change on against the same bot with it off,
8 games a pairing, 1,224 duels): the new bot won 632 (51.6% ±1.4). Not a
weaker bot; its gain is in looking like a player more than in winning.

**What a low bot does** (`scripts/balance/low-health.ts`, 120 matches of
each mode and level, the same matches on main and here; Expert with its
look-ahead, as in the Reels). Each time a fighter falls under 30% it is
followed until it is knocked out, the round ends or it is healed over 45%:
"charged" is knocked out without ever getting clear (out of every rival's
sight or reach for a second), "back" is got clear and then hit a rival
again or was healed or won.

|                     | Charged: main -> here | Back: main -> here | Brawlers back | Round          |
| ------------------- | --------------------- | ------------------ | ------------- | -------------- |
| Hard duel           | 52.2 -> 50.6%         | 10.3 -> 13.4%      | 3.6 -> 8.1%   | 18.4 -> 18.6 s |
| Hard 2v2            | 73.9 -> 67.9%         | 7.1 -> 10.5%       | 3.2 -> 6.9%   | 21.9 -> 22.7 s |
| Hard free-for-all   | 70.8 -> 70.3%         | 10.9 -> 11.6%      | 9.9 -> 11.3%  | 20.4 -> 20.4 s |
| Expert duel         | 50.1 -> 48.0%         | 13.2 -> 16.5%      | 2.8 -> 5.4%   | 29.0 -> 29.3 s |
| Expert 2v2          | 71.2 -> 67.4%         | 7.5 -> 11.1%       | 4.0 -> 7.3%   | 27.3 -> 28.1 s |
| Expert free-for-all | 71.1 -> 70.6%         | 11.5 -> 13.0%      | 10.7 -> 12.9% | 26.5 -> 26.9 s |

In a duel without health coming back someone is knocked out every round,
so "charged" can't fall far: the change is in how the loser goes out.
Brawlers that get clear and come back about double in duels and 2v2. In
free-for-all it barely moves, as the crowd rule had to go. Rounds run 0
– 4% longer.

**Why a bot still goes down without getting clear** (`LH_WHY=1`: what its
rule said in its last second; for main, `LH_MAIN=1` asks the rule without
letting it act). About a third chose to stay (mostly "can't get away"
from a brawler on it). The largest group is "no reason": low and behind,
with no orb coming, no crowd and (a shooter) no "wait". That is 33 – 40%
in duels and free-for-all.

**Tried and left out: backing off from any healthier rival.** In
free-for-all, with a 4 s rest and brawlers only to cover, Hard "charged"
fell 70.8 -> 67.0% and "back" rose 10.9 -> 16.7%, with rounds 12% longer.
But the brawlers' share of the wins fell 24.2 -> 19.3% (RMS 3.4 -> 5.9;
500 matches a level), as low shooters got away from them. Without the
rest, rounds ran 51% longer. In duels it moved "charged" only 0.7 points
(Hard) and 2.4 (Expert) more, and the kiters rose: Expert Mossloth 66.2%
and Mystowl +11.8 (16 games a pairing). Free-for-all backing off needs
`FFA_TUNING` re-tuned with it; that is its own change.

## Fifth round: fighting from inside a healing zone (2026-12-27)

The owner, watching a bot Sunbara: it opens its bath (Warm Spring) to heal
and walks straight out of it, instead of staying in, dodging there and
shooting back. The cause: `choosePath` scores twelve ways to step by range,
sight, walls and danger, and knew nothing of a zone that heals its own
side. A hurt bot was in its bath about half the time, by chance.

**What a bot does now** (`apps/server/src/bot-healing-zone.ts`). It reads
the zone's data (it heals, and it is on its side), never a champion, so a
new healing zone needs nothing more.

- **Hurt, it stays in.** A step out of the zone costs points. The pull
  grows with the health it has lost (in full from 40%) and with the healing
  left, and is none at full health. Inside, it keeps moving across the
  circle, turns round before the rim, dodges and shoots; it leaves energy
  orbs, and a brawler doesn't dash out after its target.
- **It leaves when staying is worse:** a rival brawler on a shooter, enemy
  zones over most of the circle, a target one or two hits from a knockout
  just out of reach, or a healing orb about to appear (25% of full health,
  more than a bath gives). Dodging a big hit always came first and still
  does.
- **A hurt teammate walks in** from up to 360 px away, when it sees the
  zone and the healing left after the walk is worth it.
- **It opens its own where it can stay:** a rival in sight or near, no
  brawler on it, no enemy zones over the place, and not on the run.
- **By level** (`Profile.healingZones`): Easy 0.2, Normal 0.6, Hard, the
  expert and the human-like bot 1. Easy hardly knows it and still opens its
  bath when pressed.

Raids, the Spire and the story use the same profiles, so their bots
(stand-ins and Echoes) do this too; bots with no healing zone on the court
play as before.

**What rivals do about it** (`apps/server/src/bot-answer-healing.ts`). With
only the change above, a free-for-all let a hurt Sunbara heal in peace: it
won 34.8% (Hard) and 31.8% (the human-like bot) of its four-player matches,
where 25% is fair. That was a fault of the other three. Now, against a hurt
rival healing in a zone of its side, by the same level setting: with
several rivals a bot goes for that one sooner (160 px nearer), skills that
land on an area count for up to 80% more, and in PvP they are aimed 40% of
the way toward the middle of the circle. No strength factor was changed.

**Inside its bath** (`scripts/balance/healing-zones.ts`; 170 duels a level,
100 matches in 2v2; the same line-ups on main and here):

|                               | Hurt, inside: main -> here | Healed a cast   | Knocked out in it |
| ----------------------------- | -------------------------- | --------------- | ----------------- |
| Easy duel                     | 50.7 -> 55.9%              | 9.0 -> 9.9 HP   | 3.3 -> 2.3%       |
| Normal duel                   | 53.1 -> 83.8%              | 9.7 -> 15.5 HP  | 2.9 -> 1.3%       |
| Hard duel                     | 53.6 -> 82.2%              | 10.5 -> 16.4 HP | 5.5 -> 3.7%       |
| Human-like duel               | 52.3 -> 84.6%              | 10.3 -> 16.9 HP | 5.0 -> 3.2%       |
| Hard 2v2, cast for itself     | 51.9 -> 80.0%              | 12.5 -> 19.6 HP | 15.6 -> 8.1%      |
| Hard 2v2, cast for a teammate | 50.3 -> 64.1%              | 22.2 -> 30.5 HP | 12.5 -> 13.3%     |

It crosses the rim less in a duel (Hard 1.41 -> 0.84 times a cast), so it
doesn't dance on the edge, and stands still 4% of the time.

**Sunbara's win rate** (main -> here, the same line-ups, players' courts):

|                                           | Hard          | Human-like    | Expert        |
| ----------------------------------------- | ------------- | ------------- | ------------- |
| Duel                                      | 49.8 -> 57.6% | 50.0 -> 61.5% | 34.3 -> 33.8% |
| 2v2 (fair 50%)                            | 50.3 -> 55.7% | 49.4 -> 55.0% | 49.5 -> 44.0% |
| Four-player free-for-all, seed 4242 (25%) | 22.5 -> 26.7% | 21.2 -> 22.6% | 11.1 -> 11.1% |
| The same, seed 9191                       | 29.7 -> 30.3% | 25.7 -> 21.3% |               |

408 duels a cell (±2.5; Expert 68, ±5.8), 1,600 2v2 or free-for-all matches a
cell (±2.7; Expert 400, ±5.2 and ±3.3). Expert's numbers are too few to show
more than "no big change". Hard sits at the top of its 42 – 58% in duels. No
target is written for the human-like bot; its 61.5% is inside Expert's 35 –
65%. People's real free-for-alls were not read for this change.

**Raids, the Spire, the story:** with a Sunbara in the party, 112 of 112
solo raids won on both, 110 -> 108 of 112 with four. Spire floors with a
Sunbara Echo: 657 -> 652 clears of 1,056 (the two that dipped most in an earlier version, 47 and 68, on fresh seeds: 209 -> 225 of 480). The story's stages (54 games each,
Hard and human-like): no stage's wins moved by more than 3. Seventeen
duels without a Sunbara play tick for tick as on main.

## Tools

- `scripts/balance/difficulty-mirror.ts <games> [strong] [weak] [shard shards out.json]`:
  the difficulty curve on equal terms (same champion on both sides).
- `npx vitest run tests/unit/bot-difficulty.test.ts tests/unit/bot-targeting.test.ts tests/unit/bot.test.ts`:
  raid daze unchanged, the PvP lapse, Easy and Hard never dazed, 2v2 focus
  fire, and Normal beating Easy with Pyranda (it failed 2 of 8 before).
- `scripts/balance/low-health.ts <duel|teams|ffa> <matches> <level>`: what
  bots do when nearly out: each time a fighter falls under 30%, whether it
  won the round, was knocked out without getting clear, got clear and came
  back, or was healed; and the rounds' average length.
- `scripts/balance/healing-zones.ts <duel|teams|ffa> <matches> <level>`:
  how much of a healing zone's life the hurt fighter it was cast for spends
  inside, the health each cast gives, and whether it trembles at the rim.
- `scripts/balance/spire-floors.ts champion:<id> <seeds>`: how often a
  stand-in clears the Spire floors where that champion is an Echo.
- `RAID_SIM_WITH=<id>` (`scripts/balance/raid-sim.ts`): that champion in
  every raid party.

## Easy lets you breathe (2.0, 1 Jan 2027)

Of 32 accounts whose first finished match was against a bot, 12 lost it. What
does Easy do that a beginner can't answer? A stand-in newcomer (`newcomer` in
`apps/server/src/bot.ts`: late, loose, few skills) played one-round matches
against Easy, every champion against every other, 306 matches a row
(`scripts/balance/first-match.ts`), with one habit of Easy's eased at a time:

| Easy with                            | Newcomer wins |
| ------------------------------------ | ------------- |
| nothing changed                      | 23.2%         |
| a longer opening                     | 23.9%         |
| fewer dodges                         | 26.8%         |
| looser aim, no leading               | 27.8%         |
| fewer skills                         | 29.4%         |
| slower reactions and decisions       | 37.3%         |
| more pauses                          | 38.2%         |
| **the last two, smaller (as built)** | **41.2%**     |

So it was the pace, not the aim or the skills. Easy now reacts in 0.58 s (was
0.47), decides every 0.5 s (0.38), stands still on 27% of decisions (22%) and
holds fire in 45% of seconds (36%). Its worst pairing for the newcomer's
champion went from 6% to 18%. Only bot matches from the menu play this Easy:
raids, the Spire and the story have their own levels.

The price: the step up to Normal is wider. Normal beat Easy in 92.8% of 153
duels before and 98.7% after (Easy's share of rounds 18.9%, then 9.2%).

Until a new player's first win the bot is gentler still, the "rookie"
([onboarding.md](onboarding.md), "The first real match").
