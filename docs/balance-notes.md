# Balance notes

The history of balance passes: new champions, the "every kit its own" and skill-revolution waves, and the health and attack-speed passes. Newest first. Moved here from the README (27 Nov 2026). The numbers in `packages/shared/src/index.ts` are the truth; these notes say why they are what they are. Back to the [README](../README.md).

**Longer rounds (5 December 2026).** Rounds against people ended too fast to feel like a fight (owner, 5 Dec: "Nếu mỗi trận đấu đều quá ngắn thì phải xem xét chỉnh toàn game lại cho ra lâu lâu xíu chứ để tránh sự hụt hẫng"). On main, Hard bots' duel rounds had a median of 11.4 s, more than half ended before the first healing orb (12 s), and real bot duels in the server logs ran about 12 s.

**What changed** (`packages/shared/src/index.ts`, `apps/server/src/simulation.ts`):

- **30% more health in every match against people** (`PVP_HEALTH = 1.3`, through `maxHealth`): duel, 2v2 and free-for-all. Raids and the Spire keep their health.
- **Ultimates come after the same share of health as before:** charge from damage dealt and taken is divided by the same 1.3, so the ultimate isn't more frequent per round.
- **The first orb comes at 8 s in PvP** (`RULES.orbFirstPvp`; raids keep 12 s), so a long first trade can still end at an orb. Energy orbs (+35 ultimate) and heal orbs (25% of full health) scale with the new health on their own.
- **Duel tuning** (`DUEL_TUNING`, new, duels only): 30% more health moved some champions' duels, so a small PvP-only correction brings each back toward its rate before the change. CHARACTERS stays the primary duel number. Factors within 1.5% of 1 are left out.
- **2v2 and free-for-all tables retuned** (`TEAM_TUNING`, `FFA_TUNING`, `FFA_THREE_TUNING`): longer rounds changed who wins there more than in duels (tanks lost ground in four-player free-for-all, sustained damage gained in 2v2).
- The roster and champion cards still show base health (the raid number). PvP health is 1.3× that, times the mode's factor.

**How it was measured.** Bot round robins on the real server Arena, random PvP courts (`RR_COURTS=1`), Expert without look-ahead (`EXPERT_OFF=lookAhead`) and Hard, 48 games a pairing (816 games a champion a level); round and match lengths from `scripts/balance/round-length.ts`. The duel factors started at 1 and took four rounds of `f ← f × (1 + 0.5 × (main − branch)/100)` on seed 5000, then were pooled with seeds 91000 and 33000 and checked on fresh seeds 61000 and 77000. Main measured against itself on two seeds differs by about 1.5 points RMS (Expert and Hard averaged), which is the noise floor here. The 2v2 and free-for-all tables come from `tune-teams.ts --levels expert,hard --fresh` (four rounds of 1,000 matches a level, factors averaged over rounds 2–4), verified at 2,000 matches a level on seed 7777.

Terradon is kept below its rate on main on purpose: tuned all the way back for Expert and Hard (factor 1.079), its Normal duels went from 67% to 78%. At 1.04 it sits mid-band for Expert and Hard (main had it above Hard's band), and Normal stays near 71%.

**Round and match lengths** (bot duels, eight-court mix, seed 77000, 7,344 matches a level; main → longer rounds):

| Level  | Round median  | Rounds under 12 s | Rounds under 8 s | Match median | Match, 90th percentile | Cut off at 12 min |
| ------ | ------------- | ----------------- | ---------------- | ------------ | ---------------------- | ----------------- |
| Expert | 11.5 → 16.2 s | 53% → 29%         | 23% → 10%        | 48 → 66 s    | 106 → 138 s            | 0 → 0             |
| Hard   | 11.4 → 16.2 s | 54% → 29%         | 23% → 11%        | 47 → 65 s    | 102 → 135 s            | 0 → 0             |
| Normal | 15.5 → 21.7 s | 32% → 14%         | 10% → 2%         | 66 → 89 s    | 173 → 245 s            | 0 → 1             |

**Duel win rates by champion** (Expert first, then Hard and Normal; eight-court mix after #945 and the Expert bot's Aftershock fix #960, seed 77000, 816 games a champion a level; main → longer rounds). Pangrove's row at 0.98 comes from its own pairings with the same seeds. Spread from 50%: Expert sd 9.0 → 7.5 points (range 35.7–66.3% → 38.8–62.3%), Hard 5.6 → 4.0 (40.7–59.3% → 43.8–58.8%). Every champion is inside Expert's 35–65% band; in Hard only Cindrake is just over (58.8%; the kit review lowers its health next). Normal widens, 6.3 → 7.9 (42.2–68.0% → 37.9–71.4%): Normal is not a tuning target, and Terradon (71.4%) and Sunbara (62.0%) were already its top two on main. An independent seed on the same branch (91000, the balance session) put all 18 inside both bands, with Pangrove at the top edge before its 0.98.

| Champion  | Duel factor | Expert        | Hard          | Normal        |
| --------- | ----------- | ------------- | ------------- | ------------- |
| Astrabun  | 1.021       | 60.5% → 58.3% | 57.0% → 52.6% | 50.4% → 48.8% |
| Auralynx  | 1.017       | 56.3% → 54.3% | 51.0% → 50.6% | 48.3% → 47.4% |
| Cindrake  | 0.978       | 62.9% → 61.9% | 56.9% → 58.8% | 53.9% → 42.4% |
| Coilemur  | 0.968       | 51.7% → 53.2% | 47.4% → 46.9% | 47.3% → 45.2% |
| Duskveil  | —           | 45.0% → 42.4% | 46.6% → 46.0% | 47.5% → 49.8% |
| Glacelle  | 1.017       | 49.3% → 50.0% | 47.8% → 52.9% | 46.6% → 53.1% |
| Halcyra   | —           | 51.3% → 51.1% | 54.8% → 52.3% | 46.9% → 52.6% |
| Lumoth    | —           | 35.7% → 40.3% | 43.5% → 43.8% | 43.4% → 46.3% |
| Mossloth  | 0.982       | 62.9% → 55.8% | 56.3% → 52.7% | 48.9% → 44.9% |
| Mystowl   | —           | 43.1% → 47.8% | 43.5% → 46.4% | 44.5% → 48.4% |
| Pangrove  | 0.98        | 66.3% → 62.3% | 56.5% → 54.9% | 49.5% → 37.9% |
| Pyranda   | —           | 38.0% → 41.3% | 50.7% → 53.6% | 53.3% → 56.0% |
| Shadopus  | 0.98        | 49.8% → 52.0% | 40.7% → 44.4% | 42.2% → 39.1% |
| Sunbara   | 0.978       | 52.3% → 54.7% | 52.0% → 51.0% | 61.5% → 62.0% |
| Terradon  | 1.04        | 47.5% → 40.7% | 59.3% → 49.8% | 68.0% → 71.4% |
| Tidefin   | —           | 40.2% → 39.5% | 45.3% → 45.1% | 43.0% → 45.2% |
| Voltkit   | —           | 36.9% → 38.8% | 43.9% → 50.7% | 54.0% → 56.1% |
| Wombolder | —           | 50.4% → 52.0% | 46.9% → 46.1% | 50.7% → 51.5% |

**2v2 and free-for-all** (the per-mode tables were retuned with `tune-teams.ts` on the longer rounds, Expert and Hard, then checked as #938 checked them: seed 7777, 2,000 matches a level a mode, eight-court mix). Spread from the fair rate as RMS points over the 18 champions, of each champion's Expert and Hard average (main → longer rounds):

| Mode                    | Fair  | RMS, Expert+Hard average | Expert    | Hard      | Range                   |
| ----------------------- | ----- | ------------------------ | --------- | --------- | ----------------------- |
| 2v2                     | 50%   | 4.1 → 3.6                | 5.9 → 4.6 | 3.1 → 3.9 | 42.5–57.7% → 44.9–59.2% |
| Free-for-all, 4 players | 25%   | 2.8 → 2.6                | 5.1 → 3.7 | 2.8 → 3.4 | 18.2–29.8% → 19.7–28.4% |
| Free-for-all, 3 players | 33.3% | 4.9 → 2.6                | 5.6 → 3.8 | 5.2 → 2.7 | 22.5–45.7% → 27.4–38.1% |

Without retuning, the longer rounds had pushed the spread well past main's (on the single court before #945: 2v2 3.3 → 7.4, four-player 3.3 → 5.1, three-player 4.7 → 10.1); the retuned tables brought it to 2.2, 2.3 and 3.0 there, and the eight-court check above keeps every mode at or under main's spread.

**Lightning Rod replaces Ball Lightning (1 December 2026).** Voltkit is the face of the game, and its Ball Lightning felt weak: a slow orb whose 3-damage zaps came to about 12 damage a cast for Hard bots (10 s cooldown). **Lightning Rod** (10 s): Voltkit plants a rod at the aim (up to 450 px) for 3 s, and a line of lightning runs from Voltkit to it. Every enemy the line crosses takes 8 and is paralysed 0.4 s, each at most every half second. Voltkit runs, glides and circles to sweep it through them. Walls cut the line, and it fades while Voltkit is more than 750 px from the rod (drawn as a dotted thread). No other skill draws a line from its caster to a point it placed. Bots plant the rod 140 px past their target, so the line runs through it. Rites: Tall Rod (4 s), High Voltage (11). Its Lantern Yard trick: the rod lights the ground round it for 3 s. 2v2 factor 1.054 → 1. Voltkit's duels, Ball Lightning → Lightning Rod (8 games a pairing): Expert 42.6% → 48.5%, Hard 42.6% → 44.1% (at 6 damage a hit: 43.4% and 39.7%, below Hard's band). 2v2 at 1.054: 55.2%; at 1: 49.0%. Four-player free-for-all stays at 0.9 (18.5–26.1% over three noisy rounds; fair 25%).

**Shell Ricochet replaces Bedrock Pillar (1 December 2026).** The owner didn't like Bedrock Pillar, and bots agreed: it dealt 2–4% of Terradon's damage (its crack made it easy to step off, and a bot doesn't build walls). **Shell Ricochet**: Terradon tucks into its shell and shoots 750 px along the aim, bouncing off up to 2 walls (shared movement, so the client predicts the path; the aim preview draws each leg); each enemy it passes takes 16 and is knocked aside, and nothing knocks the shell off course. It is Terradon's way into a fight, and no one else bounces off walls. Shaken now pays off on it (a Shaken enemy it hits takes 30% more and is stunned 0.8 s). Rite Tall Stone became Long Roll (950 px). The pillar's code is gone. Terradon, Bedrock Pillar → Shell Ricochet (8 games a pairing): Expert duels 57.4% → 58.8%, Hard duels 45.6% → 47.8%; 2v2 at its 0.823 factor 51.3% and 49.0% (two rounds); four-player free-for-all factor 1.017 → 0.95 (35.0% at 1.017 and 21.2% at 0.915 in two noisy rounds). Hard bots land the roll on 38% of casts, 9% of Terradon's damage.

**Terradon reworked (30 November 2026).** Hardly anyone played Terradon: the slowest champion (222 speed, a 600 ms swing) and the only brawler with no way to close a gap, it waited for fights to come to it. Its kit now shapes the court instead, with skills no one else has. **Bedrock Pillar** (in place of Shell Bash): the ground cracks at the aim (up to 450 px) and 0.4 s later a stone pillar rises there for 4 s, a wall for walking, shots and sight; an enemy still on the crack takes 12 and is pushed off (never out of the court: if there is no open side, the pillar breaks). **Aftershock** (in place of Mud Mire): for 3 s the ground within 320 px of Terradon shakes; every half second enemies on it who moved take 6 and are slowed, and one who dashed or jumped is stunned. Standing still is safe. **Mountain Wake** (in place of Tremor): for 4 s Terradon is a walking mountain, 40% faster, half again as big, unslowable and unmovable, trampling enemies it walks into for 18 (once a second each). Shell Up stays. Combo **Shaken**: a pillar rising under an Aftershock-shaken enemy deals 30% more and roots it for 1 s. In raids a pillar breaks on a boss, a boss is never slowed or stunned by the quake (only hurt), and Cragmuff's slams keep the old Tremor (`TREMOR`); Aftershock takes over Tremor's Tidelotl trick. Health 196 → 186; 2v2 factor 0.911 → 0.823, free-for-all 0.959 → 1.017 (four players) and 1.069 → 1.007 (three). Terradon's win rates, main → now (Expert bots first; duels 8 games a pairing; 2v2 and free-for-all from tune-teams, 300 matches a level a round, the last three rounds):

| Mode                            | Expert        | Hard                                 |
| ------------------------------- | ------------- | ------------------------------------ |
| Duel                            | 69.9% → 57.4% | 49.3% → 45.6%                        |
| 2v2 (fair 50%; Hard and Normal) | —             | 61.9% at the old factor → 44.5–58.8% |
| FFA, four players (fair 25%)    | —             | 18.6% at the old factor → 24.3–25.8% |
| FFA, three players (fair 33%)   | —             | 38.9% at the old factor → 32.6–35.5% |

The first version's pillar rose at once: Expert 82%, Hard 68%. The 0.4 s crack (which bots read as a mark) and 10 less health brought both inside the targets.

**Sunbara heals from afar (30 November 2026).** Sunbara's heals reached its teammates only when they stood at its feet, which in real matches they rarely do: in bot 2v2s about three quarters of its healing went to Sunbara itself. **Warm Spring** now opens at the aim (up to 600 px, heal 5 a tick, was 4 at its feet), and **Sunlink** replaces Sanctuary: a ray of sunlight locked onto the ally nearest the aim that heals it 3 HP every quarter second for 4 seconds wherever it goes (it snaps beyond 800 px or out of sight). With no ally in reach Sunbara links itself, at three quarters. Health 190 → 203; 2v2 factor 1.052 → 0.93; free-for-all factors 0.914 → 0.792 (four players) and 0.878 → 0.8 (three), since with no ally Sunlink always links Sunbara itself. Healing that reaches the ally in an Expert 2v2: about 101 → 122 HP a match. Sunbara's win rates, main → now (Expert bots first, as for every balance change since 30 Nov; duels 20–40 games a pairing, 2v2 150 matches, FFA 400 matches a difficulty):

| Mode                                           | Expert        | Hard          |
| ---------------------------------------------- | ------------- | ------------- |
| Duel                                           | 37.5% → 37.4% | 46.8% → 57.9% |
| 2v2 (fair 50%)                                 | 55.3% → 44.7% | 65.3% → 50.0% |
| FFA, four players (fair 25%; Hard and Normal)  | —             | 28.4% → 29.9% |
| FFA, three players (fair 33%; Hard and Normal) | —             | 33.7% now     |

Sanctuary also slowed enemies near Sunbara, and that slow carried its duels: with a half-strength self link the Expert bot's duels fell about 9 points against the same rivals, and in full the Hard bot's rose to 68%. Three quarters keeps both inside the targets, though the Hard duel sits near the top of its 42–58% band.

**Eight new champions (November 2026).** Coilemur (Electric lemur, grappler), Pyranda (Fire red panda, artillery), Glacelle (Water sea angel, frost controller), Halcyra (Aura kingfisher, marksman), Sunbara (Light capybara, support), Astrabun (Psychic moon rabbit, blink duelist), Wombolder (Earth wombat, charger) and Shadopus (Shadow octopus, stealth assassin) join the roster, each with a basic attack, four skills, a signature combo, six rites and three raid champion tricks. They bring new mechanics: pulls, blinks, charges that slam into walls, stealth with an ambush bonus, healing springs and marksman shots that hit harder at range. Health and attack speed were then re-tuned for all sixteen together: bot win rates now run 47–52% (before: 42–60%). Kits, design and numbers are in [docs/new-champions](new-champions/README.md). Apply [migration 052](../supabase/migrations/052_sixteen_champions.sql) after 051, or choosing one of them as your portrait, or playing one, is refused. Each has seven Shop skins (migrations 053 and 054).

**Nature element: Pangrove and Mossloth (November 2026).** A ninth element brings the roster to eighteen, two per element again, and both play on mechanics no other champion has. **Pangrove** (a pangolin whose scales are living leaves, armoured burrower) wears three **armour plates** that each stop most of a big hit and grow back out of combat; it zips in on a **grappling tongue**, sheds its plates as a fan of blades (more plates, more blades), **tunnels underground** where nothing can hit it (its mound of dirt gives it away) and bursts up flinging enemies, and its ultimate whips its plates into a **storm of leaf blades** that circles it and bursts outward. **Mossloth** (a three-toed sloth with a moss garden on its back, time gardener) grows **moss while it stands still** (less damage taken, regeneration), plants **seeds that grow** from sprout to bloom and go off when stepped on, slows enemies and their shots in a **time bubble**, **swaps places** with an enemy or its own seedling, and its ultimate blooms every seedling at once. Each has a basic attack, four skills, a signature combo (Latched, Timelocked), six rites, three raid champion tricks, eight Shop skins (a Cyber Mecha Epic each; Void Knight Mythicals Thorn Warden and Blight Sentinel), illustrated icons and battle effects; the roster's overview explains each passive. Bot win rates and the design: [docs/nature-champions.md](nature-champions.md). Apply [migration 070](../supabase/migrations/070_eighteen_champions.sql) and then [071](../supabase/migrations/071_nature_void_knights_and_cyber.sql) after 069, or choosing one of them as your portrait, or playing one, is refused; they also give them their skins.

**Every kit its own, wave 1 (November 2026).** Seven skills that were copies of another champion's now play on mechanics no one else has. Tidefin's **Gill Siphon** locks a draining stream onto an enemy; Pyranda's **Ember Curtain** is a wall of embers that burns up enemy shots; Halcyra's **Halcyon Rewind** dives back to where it was two seconds ago and wins back some health, and its **Pinning Quill** leashes its target to where it was hit; Wombolder's **Bush Boomerang** hits on the way out and again on the way back, and its **Grudge Thump** taunts enemies into walking at it while it braces against knockback; Shadopus's **Ink Jet** blinds, so basic attacks miss. The waves still to come, the new mechanics and the balance: [docs/unique-kits.md](unique-kits.md).

**Every kit its own, wave 2 (November 2026).** Four of the six stun strikes and two of the four blast-ring ultimates now play differently. Lumoth's **Eyespot Flash** stuns only the enemies looking at it (look away to dodge it), and its **Radiant Flare** turns three rays of light round it like a lighthouse; Coilemur's **Static Clamp** fixes a charge on its target that goes off a moment later and arcs to enemies nearby; Astrabun's **Mochi Pound** is a chain of three pounds; Shadopus's **Kraken Grasp** seizes an enemy and hurls it where you aim (harder into a wall); Auralynx's **Shard Nova** became **Crystal Cage**, a ring of crystal no one and no shot can cross. Shatter Paw, Shell Bash, Overcharge and Tremor keep their roles. Details and balance: [docs/unique-kits.md](unique-kits.md).

**Every kit its own, wave 3 (November 2026).** The slow zones and the "big circle at the aim" ultimates that copied each other now play differently. Tidefin's **Undertow** is a current that sweeps enemies along your aim (jump out of it); Astrabun's **Moon Gravity** makes enemies float, sliding with almost no grip; Coilemur's **Spark Trail** speeds it up and leaves a crackling trail behind it; Cindrake's **Sunfire Pillar** follows your aim for 3 seconds; Mystowl's **Mind Maze** confuses enemies, reversing every way they walk. Mud Mire and Chestnut Storm keep their roles. Details and balance: [docs/unique-kits.md](unique-kits.md).

**Skill revolution, wave A (November 2026).** Skills that did little for their champion, and ultimates that only hurt up close, are replaced, starting with the four that needed it most ([design](skill-revolution.md)). Tidefin's **River Dash** shoots it through enemies on a jet of water (go through someone and it is ready again in 3 seconds), and its **Riptide Wave** is now a wall of water as wide as a quarter of the court that rolls across all of it, carrying enemies into the walls (jump it). Voltkit's **Ball Lightning** flies through enemies, zapping whoever is near, and its new ultimate **Thunderstorm** drops three bolts on the enemy nearest its aim, anywhere on the court (keep changing direction). Duskveil's **Shade Crawl** roots, and its new ultimate **Wraith Hunt** sends a wraith that hunts you through walls and takes you if you are badly hurt (run). Lumoth's **Radiant Flare** hangs like a little sun at the aim, draws enemies in, then bursts and stuns (dash out).

**Skill revolution, wave B (November 2026).** Five more kits get a skill that pulls its weight ([design](skill-revolution.md)). Cindrake's **Magma Leap** leaps over ground attacks and lands in an eruption that burns. Pyranda's **Chestnut Storm** creeps along the aim in five marked blasts, over walls (step out of the line). Mossloth's **Overgrowth** grows a garden at the aim that slows, and roots whoever is still on it at the end. Mystowl's **Hush** silences everyone close for 1.2 seconds: no skills. Astrabun's **Sticky Mochi** grounds the first enemy it hits: no dash, no jump. Cindrake's fire also costs older phones much less to draw.

**Skill revolution, wave C (November 2026).** Glacelle's Hailstone becomes **Black Ice** ([design](skill-revolution.md)): a patch of ice at the aim where enemies slide with almost no grip, so they can't step out of Frost Bloom's freeze in time. The other five champions in the wave (Halcyra, Sunbara, Coilemur, Shadopus, Auralynx) already use every skill, so their kits stay as they are; Normal bots were retuned so each lands near half its duels.

**Creature remodel (November 2026).** Each of the original eight kits was rebuilt around its creature's real animal (Static Glide, Shell Up, Tide Double, Eyespot Flash, Haunted Lantern; the rest renamed), and basic attacks now play at their stated speed (ticks used to round every interval up, costing up to 10%). The kits were tested against the eight new champions being designed, then health and attack speed were re-tuned for the eight that ship: bot win rates now run 48–54% (before: 45–54%). Details and the new numbers are in [docs/creature-remodel.md](creature-remodel.md).

**November 2026 pass (health and basic-attack speed).** Bot round robins on the server simulation (every pairing, 40 games each, Hard and Normal bots, sides swapped every game) showed the fighters had drifted apart. Averaged over both bot settings, win rates ran from 24% (Mystowl) to 73% (Terradon). Each fighter's maximum health and basic-attack interval were tuned toward 50% over repeated rounds of matches. Damage, cooldowns, skills and rite texts are unchanged, and changes stay within about a quarter so no fighter changes role.

| Fighter  | Health    | Basic attack (ms) | Win rate before | After |
| -------- | --------- | ----------------- | --------------- | ----- |
| Voltkit  | 138 → 146 | 280 → 270         | 40%             | 45%   |
| Cindrake | 156 → 144 | 450 → 470         | 66%             | 51%   |
| Tidefin  | 131 → 154 | 260 → 240         | 26%             | 48%   |
| Auralynx | 175 → 171 | 320 → 325         | 57%             | 50%   |
| Lumoth   | 144 → 142 | 300               | 52%             | 51%   |
| Mystowl  | 130 → 148 | 400 → 375         | 24%             | 54%   |
| Terradon | 219 → 195 | 600 → 635         | 73%             | 51%   |
| Duskveil | 150 → 138 | 350 → 365         | 63%             | 50%   |

Win rates are the average of Hard and Normal bots, fighting only each other. The two settings still disagree for some fighters: Cindrake wins 32% against Hard bots, which dodge, but 71% against Normal ones; Mystowl (73% / 36%) and Duskveil (36% / 64%) split the other way. One strength number can only centre the average, so those gaps need kit changes and human playtesting. Health and attack speed also apply in raids, so raid difficulty for these fighters shifts slightly.

The earlier durability pass increased every fighter’s maximum HP by 25% (rounded to whole HP) and Hibernate healing from 60 to 75 HP (Hibernate is now Shell Up). Damage, cooldowns and sleep duration are unchanged. The earlier win-rate results below predate this pass and need fresh playtesting.

Hibernate (since replaced by Shell Up) then got a price: while Terradon slept it took 20% more damage (`STATUS_RULES.sleepVulnerability`), and the HUD shows `SLEEP +20% DMG` so the opponent knows to punish. In 168-match simulations per style, a Terradon that sleeps carelessly mid-fight took about 12% more damage and its win rate fell from 24% to 17%. A Hard bot Terradon that only sleeps when safe was unaffected (72%).

October 2026 pass, tuned with thousands of simulated matches (simple human-like players and Hard bots, every fighter pairing) until every fighter averaged 44–59% wins (before: 10–96%):

- Basic attacks knock back lightly by default (20), so ranged darts no longer shove brawlers away; melee basics barely push (Cindrake 10, Auralynx 12, Terradon 25) so they can chain hits.
- Brawlers hit harder and reach further: Cinder Snap 17 dmg / 170 range, Prism Jab 15 / 130, Boulder Swipe 18 / 150; Ember Gust 6 per tick; Terradon speed 222.
- Mystowl toned down: 104 HP, Mind Dart 9, Focus Ray 18, Thoughtstrike 38.
- Duskveil 120 HP and Lantern Wisp 9; Glint 6; Tide Needle range 640.

**Longer matches (Oct 2026):** every mode is now best of five (first to three round wins). Healing orbs appear 12 s into each round and every 18 s after (one at a time in 1v1, alternating top and bottom centre; both spots in 2v2); the closest hurt fighter who touches one regains 25% of full health, and full-health fighters walk through them. Basic attacks were trimmed (Spark Dart 6, Cinder Snap 15, Tide Needle 5, Prism Jab 13, Glint 6, Mind Dart 8, Boulder Swipe 15, Lantern Wisp 9) so skills and positioning matter more. Simulated fighters stay within 47–53% average win rates.

Fighter cards show **Long range** or **Close range** instead of the basic attack; the basic attack's details stay in the panel below the roster.
