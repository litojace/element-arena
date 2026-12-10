# WIP: bot back-off results (not for merge as is)

Branch `claude/bot-back-off-low`, measured on the code in commit 0098af27
("v6") against main 1c5ee9b8 in a worktree, the same way: duels with
`scripts/balance/round-length.ts` (same matches as round-robin.ts),
`RR_COURTS=1`, Expert with `EXPERT_OFF=lookAhead`, 48 games a pairing.
2v2 and free-for-all with `measure-ffa.ts 1500 --levels expert,hard --seed
8101`, `RR_COURTS=1`, `EXPERT_OFF=lookAhead`. Raw rows: branch
`claude/bot-back-off-low-data`.

Status: duels and 2v2 within bounds; **free-for-all is not** (brawlers
24.0% -> 21.3% of FFA wins, RMS 2.4 -> 4.4). Ablations running.

## Duels

### expert
| Champion | Seed 5000: main → branch | Seed 91000: main → branch |
| --- | --- | --- |
| Pyranda | 35.4 → 37.1 | 35.0 → 36.0 |
| Voltkit | 42.6 → 43.1 | 43.6 → 41.8 |
| Shadopus | 46.6 → 45.3 | 46.1 → 46.6 |
| Mystowl | 46.3 → 46.3 | 48.4 → 49.5 |
| Lumoth | 48.0 → 46.3 | 45.7 → 45.3 |
| Halcyra | 47.7 → 46.7 | 46.8 → 47.3 |
| Duskveil | 47.2 → 47.9 | 48.3 → 48.7 |
| Wombolder | 51.0 → 48.5 | 52.3 → 49.5 |
| Tidefin | 50.1 → 50.1 | 50.1 → 49.8 |
| Coilemur | 52.0 → 50.1 | 49.1 → 53.2 |
| Sunbara | 47.4 → 50.4 | 50.5 → 48.4 |
| Auralynx | 52.5 → 52.2 | 53.7 → 55.6 |
| Glacelle | 53.1 → 52.7 | 49.8 → 51.0 |
| Cindrake | 54.8 → 53.8 | 56.1 → 53.4 |
| Terradon | 53.7 → 54.5 | 54.3 → 53.8 |
| Mossloth | 55.6 → 55.3 | 52.1 → 53.4 |
| Astrabun | 56.5 → 58.0 | 60.3 → 58.0 |
| Pangrove | 59.6 → 61.5 | 57.7 → 58.7 |
| **Range** | 35.4 – 59.6% (sd 5.5) → 37.1 – 61.5% (sd 5.5) | 35.0 – 60.3% (sd 5.6) → 36.0 – 58.7% (sd 5.4) |
expert main 5000: n=7344 undecided=0 round 18.63s over 29927 rounds, match 75.9s
expert main 91000: n=7344 undecided=0 round 18.54s over 29859 rounds, match 75.4s
expert v6 5000: n=7344 undecided=0 round 19.02s over 29877 rounds, match 77.4s
expert v6 91000: n=7344 undecided=0 round 18.93s over 29890 rounds, match 77.0s

### hard
| Champion | Seed 5000: main → branch | Seed 91000: main → branch |
| --- | --- | --- |
| Mossloth | 44.0 → 44.5 | 48.3 → 46.6 |
| Shadopus | 44.4 → 44.6 | 43.3 → 44.5 |
| Pyranda | 46.4 → 45.1 | 44.2 → 43.4 |
| Halcyra | 45.3 → 46.0 | 49.1 → 47.5 |
| Duskveil | 46.7 → 47.1 | 49.1 → 49.3 |
| Lumoth | 51.2 → 48.7 | 51.1 → 49.1 |
| Sunbara | 49.6 → 49.4 | 48.9 → 49.4 |
| Terradon | 52.7 → 49.6 | 53.9 → 50.5 |
| Wombolder | 50.9 → 50.5 | 46.1 → 47.3 |
| Glacelle | 49.3 → 50.7 | 48.4 → 50.7 |
| Tidefin | 52.1 → 50.9 | 52.5 → 50.6 |
| Coilemur | 47.3 → 50.9 | 51.3 → 52.3 |
| Voltkit | 50.9 → 52.0 | 46.6 → 47.9 |
| Mystowl | 50.5 → 52.8 | 49.8 → 49.3 |
| Cindrake | 54.9 → 52.9 | 50.7 → 52.3 |
| Pangrove | 55.1 → 53.3 | 52.2 → 55.9 |
| Auralynx | 52.9 → 53.9 | 56.7 → 54.8 |
| Astrabun | 55.8 → 57.2 | 57.7 → 58.6 |
| **Range** | 44.0 – 55.8% (sd 3.6) → 44.5 – 57.2% (sd 3.4) | 43.3 – 57.7% (sd 3.7) → 43.4 – 58.6% (sd 3.7) |
hard main 5000: n=7344 undecided=0 round 18.14s over 29848 rounds, match 73.7s
hard main 91000: n=7344 undecided=0 round 18.09s over 29857 rounds, match 73.6s
hard v6 5000: n=7344 undecided=0 round 18.50s over 29908 rounds, match 75.3s
hard v6 91000: n=7344 undecided=0 round 18.42s over 29903 rounds, match 75.0s

## 2v2 and free-for-all

### teams
| Champion | Main: Expert / Hard → avg | This PR: Expert / Hard → avg ± SE |
| --- | --- | --- |
| Shadopus | 47.9 / 50.9 → **49.4** | 49.3 / 44.5 → **46.9** ±1.9 |
| Pyranda | 41.3 / 49.4 → **45.4** | 46.0 / 48.3 → **47.2** ±1.9 |
| Mossloth | 51.3 / 47.1 → **49.2** | 48.1 / 47.4 → **47.8** ±2.0 |
| Lumoth | 58.5 / 49.1 → **53.8** | 48.7 / 47.6 → **48.2** ±1.9 |
| Sunbara | 46.7 / 50.4 → **48.6** | 49.4 / 47.0 → **48.2** ±1.9 |
| Mystowl | 49.1 / 51.1 → **50.1** | 51.2 / 45.6 → **48.4** ±1.9 |
| Wombolder | 54.2 / 44.4 → **49.3** | 47.2 / 50.8 → **49.0** ±1.9 |
| Pangrove | 52.0 / 52.6 → **52.3** | 44.5 / 54.7 → **49.6** ±1.9 |
| Cindrake | 52.5 / 47.5 → **50.0** | 53.7 / 45.8 → **49.7** ±1.9 |
| Voltkit | 48.4 / 52.4 → **50.4** | 47.6 / 52.7 → **50.1** ±1.9 |
| Auralynx | 47.8 / 53.5 → **50.7** | 47.5 / 53.2 → **50.4** ±2.0 |
| Terradon | 47.4 / 51.2 → **49.3** | 50.6 / 51.8 → **51.2** ±1.9 |
| Tidefin | 49.5 / 50.9 → **50.2** | 51.1 / 51.6 → **51.3** ±2.0 |
| Astrabun | 50.9 / 50.3 → **50.6** | 48.2 / 54.5 → **51.3** ±1.9 |
| Glacelle | 48.9 / 49.2 → **49.0** | 56.1 / 46.9 → **51.5** ±1.9 |
| Halcyra | 54.1 / 51.7 → **52.9** | 52.1 / 52.3 → **52.2** ±1.9 |
| Coilemur | 53.9 / 50.3 → **52.1** | 53.3 / 54.0 → **53.7** ±2.0 |
| Duskveil | 45.7 / 48.0 → **46.9** | 55.8 / 52.0 → **53.9** ±1.9 |
| **Range** | 45.4 – 53.8%, RMS from 50% 2.0, outside 2 SE: 1 | 46.9 – 53.9%, RMS from 50% 2.0, outside 2 SE: 1 |

### ffa
| Champion | Main: Expert / Hard → avg | This PR: Expert / Hard → avg ± SE |
| --- | --- | --- |
| Auralynx | 23.0 / 25.6 → **24.3** | 17.0 / 18.9 → **18.0** ±1.5 |
| Terradon | 21.2 / 25.6 → **23.4** | 18.3 / 17.9 → **18.1** ±1.6 |
| Coilemur | 22.6 / 20.3 → **21.4** | 18.3 / 18.9 → **18.6** ±1.5 |
| Wombolder | 23.3 / 25.1 → **24.2** | 21.2 / 20.4 → **20.8** ±1.6 |
| Cindrake | 23.4 / 27.8 → **25.6** | 18.9 / 24.1 → **21.5** ±1.6 |
| Pangrove | 24.0 / 21.6 → **22.8** | 24.0 / 19.7 → **21.8** ±1.6 |
| Duskveil | 21.7 / 21.7 → **21.7** | 22.9 / 24.0 → **23.5** ±1.6 |
| Halcyra | 26.8 / 26.2 → **26.5** | 28.0 / 21.2 → **24.6** ±1.6 |
| Shadopus | 29.1 / 26.5 → **27.8** | 26.8 / 23.1 → **24.9** ±1.7 |
| Voltkit | 19.5 / 25.0 → **22.2** | 24.3 / 27.8 → **26.0** ±1.7 |
| Glacelle | 31.9 / 27.8 → **29.8** | 26.6 / 25.9 → **26.3** ±1.7 |
| Astrabun | 23.4 / 22.8 → **23.1** | 26.9 / 26.1 → **26.5** ±1.7 |
| Mossloth | 25.0 / 20.4 → **22.7** | 29.1 / 24.1 → **26.6** ±1.7 |
| Mystowl | 26.0 / 26.8 → **26.4** | 28.3 / 27.8 → **28.0** ±1.8 |
| Lumoth | 28.7 / 27.5 → **28.1** | 28.2 / 32.9 → **30.5** ±1.8 |
| Sunbara | 26.3 / 25.7 → **26.0** | 32.3 / 29.4 → **30.8** ±1.8 |
| Pyranda | 27.5 / 27.7 → **27.6** | 30.4 / 32.7 → **31.6** ±1.8 |
| Tidefin | 26.0 / 27.2 → **26.6** | 27.8 / 35.9 → **31.9** ±1.8 |
| **Range** | 21.4 – 29.8%, RMS from 25% 2.4, outside 2 SE: 3 | 18.0 – 31.9%, RMS from 25% 4.4, outside 2 SE: 9 |

## Head-to-head (Hard, the change on vs off, 8 games a pairing, 1,224 duels)

- v4 (an earlier, looser version): new bot won 659 (53.8%, ±1.4).
- v6 (this commit): new bot won 632 (51.6%, ±1.4).

## Hard Astrabun with escape casts off (seed 5000 / 91000)

main 55.8 / 57.7, v6 57.2 / 58.6, v6 without escape casts 56.9 / 59.7: the
escape casts are not why Astrabun rose.

## Raids

Cragmuff, Inkpurr and Storm Twins, solo and four, 2 runs each
(`raid-sim.ts` JSON): byte for byte as on main (v5; recheck on the final).

## Free-for-all ablations (first 500 matches a level of the same line-ups)

Brawlers' share of FFA wins (Auralynx, Astrabun, Cindrake, Coilemur,
Pangrove, Shadopus, Terradon, Wombolder) and RMS from 25%:

| Variant | Brawlers | RMS | Range |
| --- | --- | --- | --- |
| main | 24.2% | 3.38 | 18.4-31.2% |
| no back-off in FFA | 24.2% | 3.38 | 18.4-31.2% |
| crowd: brawlers only | 23.4% | 3.81 | 19.1-31.6% |
| crowd: shooters only | 22.9% | 3.40 | 18.1-34.7% |
| v6 (crowd for all) | 21.4% | 4.68 | 18.1-32.9% |

"No back-off in FFA" replays main exactly. The crowd back-off is what moves
FFA, from both sides. Next: no crowd back-off in FFA (2v2 keeps its fall
back to the teammate), 1,500 a level.

### No crowd back-off in FFA (2v2 keeps it), 1,500 a level

    main-wt-ffa N<1000000000: range 21.4-29.9 RMS 2.41 brawlers 24.0%   coil21 dusk22 volt22 pang23 moss23 astr23 terr23 womb24 aura24 cind26 sunb26 myst26 halc26 tide27 pyra28 shad28 lumo28 glac30
    abl4 N<1000000000: range 20.3-31.3 RMS 2.78 brawlers 23.8%   volt20 coil20 aura21 pang23 terr23 dusk23 myst25 moss25 astr25 womb25 cind26 halc26 lumo27 sunb27 pyra27 shad27 glac28 tide31
    wt-v6-ffa N<1000000000: range 18.0-31.7 RMS 4.41 brawlers 21.3%   aura18 terr18 coil19 womb21 cind21 pang22 dusk23 halc25 shad25 volt26 glac26 astr26 moss27 myst28 lumo30 sunb31 pyra32 tide32

Brawlers back to 23.8% (main 24.0%), RMS 2.78 (main 2.41): Tidefin, the
fastest, 31%: it wins the races to an orb about to appear. Next: FFA
without the crowd and the coming-orb rules (the brawler "wait" only).
