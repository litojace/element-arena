# Match reports

Newest report: 2026-12-22 03:09 UTC. From the game server's log (`scripts/perf/export-perf-reports.mjs` on `main`). One row per player's device per match; times are UTC. No accounts or names are kept.

## Needs attention

- **2026-12-22 03:09**, voltkit against wombolder (bot, easy) (match `9qslu2`):
  - 16.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 45 voltkit wombolder`.
  - Wi-Fi held the phone's inputs 91 times a minute (up to 13 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-22 03:08**, voltkit against halcyra (bot, easy) (match `yae53f`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 42 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 95.5 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-22 03:01**, voltkit against sunbara (bot, normal) (match `n91t8f`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 36 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 79.5 times a minute (up to 6 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-22 02:54**, voltkit against auralynx (bot, easy) (match `h4sk34`):
  - Wi-Fi held the phone's inputs 108.6 times a minute (up to 7 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-22 02:53**, voltkit against auralynx (bot, easy) (match `6yyumj`):
  - Wi-Fi held the phone's inputs 50.6 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-22 02:52**, voltkit against auralynx (bot, easy) (match `snwffe`):
  - slow connection: ping 105 ms, slowest 5% 410 ms. The player's network: compare other players at the same time before changing the game.
  - 13.6 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 53 voltkit auralynx`.
  - 7 hit(s) landed while you were drawn over 24 px away (largest 142 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - the phone sent 31.55 inputs a second, not 30: its input clock (the scene's accumulator in main.ts) drifted or lost time.
  - 35 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 150.4 times a minute (up to 18 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-22 02:51**, voltkit against auralynx (bot, easy) (match `4dsvqp`):
  - slow connection: ping 89 ms, slowest 5% 154 ms. The player's network: compare other players at the same time before changing the game.
  - Wi-Fi held the phone's inputs 188.4 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-22 02:50**, voltkit against auralynx (bot, easy) (match `jr4q2e`):
  - drawing slow: 59.9 fps, 7.8% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - Wi-Fi held the phone's inputs 121.7 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 16:51**, voltkit against glacelle (bot, easy) (match `dyj8qx`):
  - Wi-Fi held the phone's inputs 99.3 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 16:50**, voltkit against glacelle (bot, easy) (match `o8lv31`):
  - slow connection: ping 86 ms, slowest 5% 295 ms. The player's network: compare other players at the same time before changing the game.
  - 37.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 43 voltkit glacelle`.
  - 9 hit(s) landed while you were drawn over 24 px away (largest 514 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - the phone sent 31.67 inputs a second, not 30: its input clock (the scene's accumulator in main.ts) drifted or lost time.
  - 58 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 153.5 times a minute (up to 15 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 16:48**, voltkit against glacelle (bot, easy) (match `5z1taj`):
  - Wi-Fi held the phone's inputs 93.6 times a minute (up to 5 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 16:47**, voltkit against glacelle (bot, easy) (match `mmk7et`):
  - Wi-Fi held the phone's inputs 272.3 times a minute (up to 5 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 11:35**, voltkit against terradon (bot, normal) (match `2ein7i`):
  - slow connection: ping 178 ms, slowest 5% 290 ms. The player's network: compare other players at the same time before changing the game.
  - 7.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 89 voltkit terradon`.
  - 6 hit(s) landed while you were drawn over 24 px away (largest 149 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - 15 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 102.4 times a minute (up to 16 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 11:33**, voltkit against astrabun (bot, normal) (match `3ch1o9`):
  - slow connection: ping 112 ms, slowest 5% 312 ms. The player's network: compare other players at the same time before changing the game.
  - 3 hit(s) landed while you were drawn over 24 px away (largest 62 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 97 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 11:32**, voltkit against shadopus (bot, easy) (match `2huef5`):
  - slow connection: ping 186 ms, slowest 5% 265 ms. The player's network: compare other players at the same time before changing the game.
  - 3.5 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 93 voltkit shadopus`.
  - 2 hit(s) landed while you were drawn over 24 px away (largest 62 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 123.8 times a minute (up to 8 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 11:31**, voltkit against shadopus (bot, easy) (match `unlgyq`):
  - 28.4 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 45 voltkit shadopus`.
  - 2 hit(s) landed while you were drawn over 24 px away (largest 349 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 74.9 times a minute (up to 10 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 11:30**, voltkit against shadopus (bot, easy) (match `qs0o15`):
  - slow connection: ping 113 ms, slowest 5% 158 ms. The player's network: compare other players at the same time before changing the game.
  - drawing slow: 59.9 fps, 6.3% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 96 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 134 times a minute (up to 16 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 10:58**, pyranda against mystowl (bot, normal) (match `3hgxco`):
  - slow connection: ping 165 ms, slowest 5% 271 ms. The player's network: compare other players at the same time before changing the game.
  - 7.3 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 83 pyranda mystowl`.
  - 15 hit(s) landed while you were drawn over 24 px away (largest 124 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - the phone sent 31.88 inputs a second, not 30: its input clock (the scene's accumulator in main.ts) drifted or lost time.
  - 31 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 198 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 10:33**, pyranda against grumblecrag (raid boss) (match `hr2f40`):
  - slow connection: ping 134 ms, slowest 5% 258 ms. The player's network: compare other players at the same time before changing the game.
  - Wi-Fi held the phone's inputs 184.3 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 10:31**, pyranda against wombolder (bot, normal) (match `v0et2b`):
  - slow connection: ping 119 ms, slowest 5% 175 ms. The player's network: compare other players at the same time before changing the game.
  - 21.6 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 60 pyranda wombolder`.
  - 4 hit(s) landed while you were drawn over 24 px away (largest 151 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 183.5 times a minute (up to 6 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 09:03**, pyranda against tidefin (bot, normal) (match `mk3yh2`):
  - slow connection: ping 170 ms, slowest 5% 332 ms. The player's network: compare other players at the same time before changing the game.
  - 22 hit(s) landed while you were drawn over 24 px away (largest 132 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 183.6 times a minute (up to 15 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-21 08:57**, pyranda against glacelle (bot, normal) (match `rgs254`):
  - slow connection: ping 188 ms, slowest 5% 333 ms. The player's network: compare other players at the same time before changing the game.
  - 7 hit(s) landed while you were drawn over 24 px away (largest 71 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - 6 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 200.3 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-20 17:10**, pyranda against pangrove (bot, easy) (match `qauov2`):
  - slow connection: ping 66 ms, slowest 5% 155 ms. The player's network: compare other players at the same time before changing the game.
  - Wi-Fi held the phone's inputs 79.7 times a minute (up to 8 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-20 07:29**, pyranda against glacelle (bot, normal) (match `pefs9d`):
  - slow connection: ping 86 ms, slowest 5% 156 ms. The player's network: compare other players at the same time before changing the game.
  - Wi-Fi held the phone's inputs 113.1 times a minute (up to 6 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-20 07:27**, pyranda against glacelle (bot, normal) (match `zmxays`):
  - Wi-Fi held the phone's inputs 166.2 times a minute (up to 6 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-20 07:25**, pyranda against glacelle (bot, normal) (match `pmpg49`):
  - Wi-Fi held the phone's inputs 59.6 times a minute (up to 5 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-20 05:39**, voltkit against wombolder (bot, easy) (match `6nh8q6`):
  - 16.5 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 34 voltkit wombolder`.
  - Wi-Fi held the phone's inputs 125.1 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-20 05:37**, voltkit against mystowl (bot, easy) (match `9eggjr`):
  - slow connection: ping 60 ms, slowest 5% 169 ms. The player's network: compare other players at the same time before changing the game.
  - Wi-Fi held the phone's inputs 66.2 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-20 05:26**, voltkit against halcyra (bot, easy) (match `owdv5g`):
  - slow connection: ping 78 ms, slowest 5% 159 ms. The player's network: compare other players at the same time before changing the game.
- **2026-12-17 03:41**, astrabun against terradon, terradon, auralynx (bot, hard) (match `m6cdgk`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 225 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 312.7 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-17 03:40**, astrabun against terradon, terradon, auralynx (bot, hard) (match `g3bzg8`):
  - 5 hit(s) landed while you were drawn over 24 px away (largest 158 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 224.2 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-17 03:37**, shadopus against terradon, terradon, auralynx (bot, hard) (match `9p47om`):
  - 3 hit(s) landed while you were drawn over 24 px away (largest 149 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 320.1 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-17 03:36**, shadopus against terradon, terradon, auralynx (bot, hard) (match `63tmh1`):
  - 6 hit(s) landed while you were drawn over 24 px away (largest 128 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 130.6 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-17 03:33**, shadopus against shadopus (bot, hard) (match `posdm3`):
  - 45.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 31 shadopus shadopus`.
  - 7 hit(s) landed while you were drawn over 24 px away (largest 390 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 133.2 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-17 03:07**, pyranda against halcyra (bot, hard) (match `9rwdwf`):
  - Wi-Fi held the phone's inputs 192.3 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-17 03:02**, pyranda against grumblecrag (raid boss) (match `c3v995`):
  - Wi-Fi held the phone's inputs 264.6 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-17 03:00**, pyranda against cindrake (bot, hard) (match `joedpi`):
  - 4 hit(s) landed while you were drawn over 24 px away (largest 61 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 398.5 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-16 19:17**, shadopus against grumblecrag (raid boss) (match `cwgoe4`):
  - Wi-Fi held the phone's inputs 69.1 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-16 19:15**, shadopus against coilemur (bot, hard) (match `jgbmiu`):
  - Wi-Fi held the phone's inputs 27.2 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-15 00:38**, voltkit against wombolder (bot, hard) (match `1ptrs6`):
  - 15.4 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 45 voltkit wombolder`.
  - Wi-Fi held the phone's inputs 153.9 times a minute (up to 18 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-15 00:35**, voltkit against mossloth (bot, easy) (match `98ydov`):
  - Wi-Fi held the phone's inputs 310.4 times a minute (up to 5 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-15 00:34**, voltkit against mossloth (bot, easy) (match `k1geth`):
  - drawing slow: 56.8 fps, 19.9% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - Wi-Fi held the phone's inputs 171.8 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-14 09:57**, voltkit against duskveil (bot, hard) (match `519vys`):
  - Wi-Fi held the phone's inputs 12.7 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-14 09:03**, voltkit against wombolder (bot, hard) (match `zcij3w`):
  - 16.7 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 31 voltkit wombolder`.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 25 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 131.3 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-12 17:36**, voltkit against lumoth (bot, hard) (match `6ztiq3`):
  - slow connection: ping 275 ms, slowest 5% 324 ms. The player's network: compare other players at the same time before changing the game.
  - drawing slow: 25.6 fps, 78.0% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - 9 hit(s) landed while you were drawn over 24 px away (largest 67 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 38.5 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 02:04**, pyranda against astrabun (match `0xqml5`):
  - Wi-Fi held the phone's inputs 31 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.

## Latest matches

| Time (UTC) | Match | Mode | You | Against | Ping (slowest 5%) | Lead | Late updates | Jumps | Hits off-screen | Skill confirm | FPS | Stutter | Graphics | Device | Build |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-22 03:09 | `9qslu2` | duel vs bot | voltkit | wombolder (bot, easy) | 90 ms 🟡 (102) | 123 ms | 0.7% | 72.8/min (max 183 px), ⚠️ 16.8 unexplained | 0 | 161 ms | 59.9 | 2.2% | high (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-22 03:08 | `yae53f` | duel vs bot | voltkit | halcyra (bot, easy) | 88 ms 🟡 (104) | 120 ms | 0.1% | 22.7/min (max 160 px) | ⚠️ 2 (max 42 px) | 133 ms | 59.9 | 1.1% | high (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-22 03:01 | `n91t8f` | duel vs bot | voltkit | sunbara (bot, normal) | 86 ms 🟡 (102) | 116 ms | 0.2% | 30.9/min (max 97 px) | ⚠️ 1 (max 36 px) | 132 ms | 59.9 | 1.3% | high (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-22 02:54 | `h4sk34` | duel vs bot | voltkit | auralynx (bot, easy) | 89 ms 🟡 (94) | 117 ms | 0.1% | 25.8/min (max 205 px) | 0 | 141 ms | 59.9 | 1.2% | medium (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-22 02:53 | `6yyumj` | duel vs bot | voltkit | auralynx (bot, easy) | 91 ms 🟡 (112) | 121 ms | 0.1% | 20/min (max 226 px), ⚠️ 2.4 unexplained | 0 | 139 ms | 59.9 | 0.8% | low (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-22 02:52 | `snwffe` | duel vs bot | voltkit | auralynx (bot, easy) | 105 ms 🟡 (410) | 136 ms | 0.7% | 38.5/min (max 228 px), ⚠️ 13.6 unexplained | ⚠️ 7 (max 142 px) | 147 ms | 59.9 | 1.2% | low (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-22 02:51 | `4dsvqp` | duel vs bot | voltkit | auralynx (bot, easy) | 89 ms 🟡 (154) | 116 ms | 0.7% | 26.2/min (max 12 px) | 0 | 135 ms | 59.9 | 1.3% | low (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-22 02:50 | `jr4q2e` | duel vs bot | voltkit | auralynx (bot, easy) | 105 ms 🟡 (129) | 97 ms | 0.0% | 15.2/min (max 181 px) | 0 | 124 ms | 59.9 | 7.8% | low (auto) | android, 8 cores, 8 GB, 60 Hz | a1d5493 |
| 2026-12-21 16:51 | `dyj8qx` | duel vs bot | voltkit | glacelle (bot, easy) | 83 ms 🟡 (95) | 101 ms | 0.2% | 24.8/min (max 36 px) | 0 | 125 ms | 59.9 | 0.9% | low (auto) | android, 8 cores, 8 GB, 60 Hz | 56c8fef |
| 2026-12-21 16:50 | `o8lv31` | duel vs bot | voltkit | glacelle (bot, easy) | 86 ms 🟡 (295) | 119 ms | 0.6% | 75.6/min (max 356 px), ⚠️ 37.8 unexplained | ⚠️ 9 (max 514 px) | 116 ms | 59.5 | 1.0% | low (auto) | android, 8 cores, 8 GB, 60 Hz | 56c8fef |
| 2026-12-21 16:48 | `5z1taj` | duel vs bot | voltkit | glacelle (bot, easy) | 84 ms 🟡 (96) | 100 ms | 0.1% | 21.8/min (max 44 px) | 0 | 113 ms | 58.8 | 2.5% | low (auto) | android, 8 cores, 8 GB, 60 Hz | 56c8fef |
| 2026-12-21 16:47 | `mmk7et` | duel vs bot | voltkit | glacelle (bot, easy) | 89 ms 🟡 (133) | 93 ms | 0.0% | 30/min (max 20 px) | 0 | 100 ms | 59.5 | 4.4% | low (auto) | android, 8 cores, 8 GB, 60 Hz | 56c8fef |
| 2026-12-21 11:35 | `2ein7i` | duel vs bot | voltkit | terradon (bot, normal) | 178 ms 🔴 (290) | 163 ms | 2.2% | 44.2/min (max 245 px), ⚠️ 7.8 unexplained | ⚠️ 6 (max 149 px) | 225 ms | 59.9 | 1.3% | high (auto) | android, 8 cores, 8 GB, 60 Hz | 7740617 |
| 2026-12-21 11:33 | `3ch1o9` | duel vs bot | voltkit | astrabun (bot, normal) | 112 ms 🟡 (312) | 126 ms | 1.1% | 46.1/min (max 169 px) | ⚠️ 3 (max 62 px) | 151 ms | 59.9 | 1.1% | high (auto) | android, 8 cores, 8 GB, 60 Hz | 7740617 |
| 2026-12-21 11:32 | `2huef5` | duel vs bot | voltkit | shadopus (bot, easy) | 186 ms 🔴 (265) | 173 ms | 4.4% | 28.3/min (max 65 px), ⚠️ 3.5 unexplained | ⚠️ 2 (max 62 px) | 198 ms | 59.9 | 1.4% | high (auto) | android, 8 cores, 8 GB, 60 Hz | 7740617 |
| 2026-12-21 11:31 | `unlgyq` | duel vs bot | voltkit | shadopus (bot, easy) | 90 ms 🟡 (149) | 116 ms | 0.9% | 49.1/min (max 335 px), ⚠️ 28.4 unexplained | ⚠️ 2 (max 349 px) | 149 ms | 59.9 | 2.2% | medium (auto) | android, 8 cores, 8 GB, 60 Hz | 7740617 |
| 2026-12-21 11:30 | `qs0o15` | duel vs bot | voltkit | shadopus (bot, easy) | 113 ms 🟡 (158) | 131 ms | 2.6% | 23/min (max 10 px) | ⚠️ 1 (max 96 px) | 145 ms | 59.9 | 6.3% | low (auto) | android, 8 cores, 8 GB, 60 Hz | 7740617 |
| 2026-12-21 10:58 | `3hgxco` | duel vs bot | pyranda | mystowl (bot, normal) | 165 ms 🔴 (271) | 179 ms | 3.4% | 33.9/min (max 172 px), ⚠️ 7.3 unexplained | ⚠️ 15 (max 124 px) | 187 ms | 82.6 | 0.9% | high (auto) | android, 8 cores, 8 GB, 89 Hz | 54b059d |
| 2026-12-21 10:33 | `hr2f40` | raid | pyranda | grumblecrag (raid boss) | 134 ms 🟡 (258) | 122 ms | 1.4% | 2.3/min (max 31 px), ⚠️ 2.3 unexplained | 0 | 147 ms | 58.8 | 4.6% | high (auto) | android, 8 cores, 8 GB, 60 Hz | 54b059d |
| 2026-12-21 10:31 | `v0et2b` | duel vs bot | pyranda | wombolder (bot, normal) | 119 ms 🟡 (175) | 121 ms | 1.2% | 51.6/min (max 192 px), ⚠️ 21.6 unexplained | ⚠️ 4 (max 151 px) | 131 ms | 59.9 | 0.7% | high (auto) | android, 8 cores, 8 GB, 60 Hz | 54b059d |
| 2026-12-21 09:03 | `mk3yh2` | duel vs bot | pyranda | tidefin (bot, normal) | 170 ms 🔴 (332) | 168 ms | 3.4% | 28.8/min (max 260 px), ⚠️ 2.1 unexplained | ⚠️ 22 (max 132 px) | 178 ms | 76.3 | 4.6% | low (auto) | android, 8 cores, 8 GB, 90 Hz | e62fdc9 |
| 2026-12-21 08:57 | `rgs254` | duel vs bot | pyranda | glacelle (bot, normal) | 188 ms 🔴 (333) | 188 ms | 3.9% | 24.7/min (max 85 px), ⚠️ 1.3 unexplained | ⚠️ 7 (max 71 px) | 181 ms | 85.5 | 2.8% | medium (auto) | android, 8 cores, 8 GB, 45 Hz | e62fdc9 |
| 2026-12-20 17:10 | `qauov2` | duel vs bot | pyranda | pangrove (bot, easy) | 66 ms 🟢 (155) | 93 ms | 0.7% | 5/min (max 12 px) | 0 | 98 ms | 58.8 | 0.1% | high (auto) | ios, 4 cores, 59 Hz | a0fe7e4 |
| 2026-12-20 07:29 | `pefs9d` | duel vs bot | pyranda | glacelle (bot, normal) | 86 ms 🟡 (156) | 119 ms | 1.3% | 24.2/min (max 42 px) | 0 | 134 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | bbdbffe |
| 2026-12-20 07:27 | `zmxays` | duel vs bot | pyranda | glacelle (bot, normal) | 82 ms 🟡 (133) | 103 ms | 0.3% | 32.6/min (max 25 px), ⚠️ 0.8 unexplained | 0 | 115 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | bbdbffe |
| 2026-12-20 07:25 | `pmpg49` | duel vs bot | pyranda | glacelle (bot, normal) | 75 ms 🟢 (104) | 120 ms | 0.7% | 28.9/min (max 63 px) | 0 | 107 ms | 58.8 | 0.2% | high (auto) | ios, 4 cores, 59 Hz | bbdbffe |
| 2026-12-20 05:39 | `6nh8q6` | duel vs bot | voltkit | wombolder (bot, easy) | 67 ms 🟢 (97) | 82 ms | 0.7% | 46.1/min (max 178 px), ⚠️ 16.5 unexplained | 0 | 165 ms | 59.9 | 2.0% | low (auto) | android, 8 cores, 8 GB, 120 Hz | bbdbffe |
| 2026-12-20 05:37 | `9eggjr` | duel vs bot | voltkit | mystowl (bot, easy) | 60 ms 🟢 (169) | 97 ms | 0.6% | 23.6/min (max 160 px), ⚠️ 1.1 unexplained | 0 | 83 ms | 59.9 | 0.9% | high (auto) | android, 8 cores, 8 GB, 120 Hz | bbdbffe |
| 2026-12-20 05:29 | `7a3goy` | duel vs bot | voltkit | halcyra (bot, easy) | 71 ms 🟢 (89) | 96 ms | 0.2% | 20.6/min (max 160 px) | 0 | 106 ms | 59.9 | 0.3% | high (auto) | android, 7 cores, 8 GB, 120 Hz | bbdbffe |
| 2026-12-20 05:27 | `e548sb` | duel vs bot | voltkit | halcyra (bot, easy) | 67 ms 🟢 (87) | 91 ms | 0.3% | 13/min (max 160 px) | 0 | 100 ms | 59.9 | 0.1% | high (auto) | android, 7 cores, 8 GB, 120 Hz | bbdbffe |
| 2026-12-20 05:26 | `owdv5g` | duel vs bot | voltkit | halcyra (bot, easy) | 78 ms 🟢 (159) | 94 ms | 0.2% | 8.9/min (max 160 px) | 0 | 104 ms | 59.9 | 0.4% | medium (auto) | android, 7 cores, 8 GB, 120 Hz | bbdbffe |
| 2026-12-17 03:41 | `m6cdgk` | teams vs bot | astrabun | terradon, terradon, auralynx (bot, hard) | 62 ms 🟢 (74) | 66 ms | 0.0% | 49.3/min (max 251 px) | ⚠️ 2 (max 225 px) | 104 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-17 03:40 | `g3bzg8` | teams vs bot | astrabun | terradon, terradon, auralynx (bot, hard) | 61 ms 🟢 (66) | 73 ms | 0.0% | 37.9/min (max 235 px) | ⚠️ 5 (max 158 px) | 102 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-17 03:37 | `9p47om` | teams vs bot | shadopus | terradon, terradon, auralynx (bot, hard) | 61 ms 🟢 (66) | 70 ms | 0.0% | 51.5/min (max 218 px) | ⚠️ 3 (max 149 px) | 95 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-17 03:36 | `63tmh1` | teams vs bot | shadopus | terradon, terradon, auralynx (bot, hard) | 62 ms 🟢 (65) | 79 ms | 0.0% | 38.9/min (max 300 px), ⚠️ 0.8 unexplained | ⚠️ 6 (max 128 px) | 93 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-17 03:33 | `posdm3` | duel vs bot | shadopus | shadopus (bot, hard) | 61 ms 🟢 (71) | 80 ms | 0.0% | 125.1/min (max 380 px), ⚠️ 45.8 unexplained | ⚠️ 7 (max 390 px) | 97 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-17 03:07 | `9rwdwf` | duel vs bot | pyranda | halcyra (bot, hard) | 82 ms 🟡 (90) | 92 ms | 0.0% | 18.9/min (max 65 px) | 0 | 100 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-17 03:02 | `c3v995` | raid | pyranda | grumblecrag (raid boss) | 82 ms 🟡 (86) | 89 ms | 0.1% | 0/min | 0 | 94 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-17 03:00 | `joedpi` | duel vs bot | pyranda | cindrake (bot, hard) | 76 ms 🟢 (135) | 77 ms | 0.0% | 18.2/min (max 90 px) | ⚠️ 4 (max 61 px) | 103 ms | 58.8 | 0.1% | high (auto) | ios app, 4 cores, 59 Hz | a3e684c |
| 2026-12-16 19:23 | `7fvrau` | duel vs bot | shadopus | sunbara (bot, normal) | 54 ms 🟢 (56) | 60 ms | 0.0% | 53.1/min (max 96 px) | 0 | 69 ms | 58.8 | 0.1% | high (auto) | ios, 4 cores, 59 Hz | a0fb52f |
| 2026-12-16 19:21 | `rvaqpv` | duel vs bot | shadopus | sunbara (bot, normal) | 54 ms 🟢 (57) | 53 ms | 0.0% | 41/min (max 89 px) | 0 | 65 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | a0fb52f |
| 2026-12-16 19:17 | `cwgoe4` | raid | shadopus | grumblecrag (raid boss) | 54 ms 🟢 (56) | 49 ms | 0.0% | 0/min | 0 | 63 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | a0fb52f |
| 2026-12-16 19:15 | `jgbmiu` | duel vs bot | shadopus | coilemur (bot, hard) | 55 ms 🟢 (56) | 56 ms | 0.0% | 66.6/min (max 146 px) | 0 | 60 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | a0fb52f |
| 2026-12-15 00:38 | `1ptrs6` | duel vs bot | voltkit | wombolder (bot, hard) | 89 ms 🟡 (113) | 102 ms | 0.3% | 57.9/min (max 181 px), ⚠️ 15.4 unexplained | 0 | 118 ms | 59.9 | 0.5% | low (auto) | android, 10 cores, 8 GB, 60 Hz | 6f463fe |
| 2026-12-15 00:35 | `98ydov` | duel vs bot | voltkit | mossloth (bot, easy) | 88 ms 🟡 (104) | 90 ms | 0.2% | 28.7/min (max 239 px), ⚠️ 1.6 unexplained | 0 | 132 ms | 59.9 | 0.7% | low (auto) | android, 10 cores, 8 GB, 60 Hz | 6f463fe |
| 2026-12-15 00:34 | `k1geth` | duel vs bot | voltkit | mossloth (bot, easy) | 90 ms 🟡 (135) | 92 ms | 0.1% | 25.6/min (max 470 px) | 0 | 112 ms | 56.8 | 19.9% | low (auto) | android, 10 cores, 8 GB, 60 Hz | 6f463fe |
| 2026-12-14 09:57 | `519vys` | duel vs bot | voltkit | duskveil (bot, hard) | 51 ms 🟢 (54) | 53 ms | 0.0% | 32.1/min (max 65 px) | 0 | 65 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e0e853d |
| 2026-12-14 09:03 | `zcij3w` | duel vs bot | voltkit | wombolder (bot, hard) | 61 ms 🟢 (72) | 65 ms | 0.0% | 88.3/min (max 180 px), ⚠️ 16.7 unexplained | ⚠️ 1 (max 25 px) | 0 ms | 58.8 | 0.3% | high (auto) | ios, 4 cores, 59 Hz | e0e853d |
| 2026-12-12 17:36 | `6ztiq3` | duel vs bot | voltkit | lumoth (bot, hard) | 275 ms 🔴 (324) | 284 ms | 0.7% | 77/min (max 90 px) | ⚠️ 9 (max 67 px) | 294 ms | 25.6 | 78.0% | low (auto) | android, 8 cores, 8 GB, 30 Hz | 473ca20 |
| 2026-12-11 02:04 | `0xqml5` | duel | pyranda | astrabun | 47 ms 🟢 (61) | 52 ms | 0.6% | 29.9/min (max 150 px) | 0 | 64 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |

## By day

| Day (UTC) | Reports | Needs attention | Ping, median | Ping, worst 10% | Lead, median | Jumps/min, median | Skill confirm, median | FPS, median | Stutter, median | Dropped connections |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-22 | 8 | 8 | 89 ms | 105 ms | 117 ms | 25.8 | 135 ms | 59.9 | 1.2% | 0 |
| 2026-12-21 | 14 | 14 | 113 ms | 186 ms | 122 ms | 28.8 | 147 ms | 59.9 | 1.4% | 1 ping timeout |
| 2026-12-20 | 9 | 7 | 71 ms | 86 ms | 96 ms | 23.6 | 106 ms | 59.9 | 0.2% | 1 client namespace disconnect |
| 2026-12-17 | 8 | 8 | 62 ms | 82 ms | 77 ms | 37.9 | 97 ms | 58.8 | 0.0% | 1 client namespace disconnect, 1 transport close |
| 2026-12-16 | 4 | 2 | 54 ms | 55 ms | 53 ms | 41 | 63 ms | 58.8 | 0.0% | 1 client namespace disconnect |
| 2026-12-15 | 3 | 3 | 89 ms | 90 ms | 92 ms | 28.7 | 118 ms | 59.9 | 0.7% | 0 |
| 2026-12-14 | 2 | 2 | 51 ms | 61 ms | 53 ms | 32.1 | 0 ms | 58.8 | 0.0% | 0 |
| 2026-12-12 | 1 | 1 | 275 ms | 275 ms | 284 ms | 77 | 294 ms | 25.6 | 78.0% | 1 client namespace disconnect |
| 2026-12-11 | 28 | 28 | 48 ms | 59 ms | 53 ms | 31.8 | 65 ms | 58.8 | 0.0% | 3 client namespace disconnect |
| 2026-12-10 | 2 | 2 | 43 ms | 43 ms | 52 ms | 19.7 | 60 ms | 58.8 | 0.0% | 0 |
| 2026-12-09 | 8 | 8 | 53 ms | 60 ms | 60 ms | 39.8 | 65 ms | 58.8 | 0.1% | 2 client namespace disconnect |
| 2026-12-08 | 0 | 0 | – | – | – | – | – | – | – | 2 client namespace disconnect |
| 2026-12-07 | 0 | 0 | – | – | – | – | – | – | – | 1 client namespace disconnect |
| 2026-12-06 | 1 | 1 | 53 ms | 53 ms | 142 ms | 42.2 | 63 ms | 58.8 | 0.2% | 0 |
| 2026-12-05 | 1 | 1 | 54 ms | 54 ms | 151 ms | 30.6 | 87 ms | 58.8 | 0.0% | 0 |
| 2026-12-04 | 3 | 2 | 52 ms | 61 ms | 150 ms | 41.7 | 64 ms | 58.8 | 0.0% | 0 |
| 2026-12-02 | 1 | 1 | 211 ms | 211 ms | 288 ms | 18.6 | 222 ms | 75.2 | 1.2% | 3 client namespace disconnect |
| 2026-12-01 | 11 | 7 | 51 ms | 69 ms | 150 ms | 20.6 | 65 ms | 58.8 | 0.0% | 3 client namespace disconnect, 2 transport close |
| 2026-11-29 | 2 | 2 | 53 ms | 69 ms | 140 ms | 0 | 61 ms | 58.8 | 0.0% | 0 |
| 2026-11-28 | 6 | 6 | 58 ms | 62 ms | 144 ms | 49.4 | 66 ms | 58.8 | 0.0% | 0 |
| 2026-11-26 | 12 | 12 | 77 ms | 134 ms | 184 ms | 41.1 | 100 ms | 58.1 | 2.7% | 9 transport close, 2 client namespace disconnect, 1 server namespace disconnect |
| 2026-11-25 | 7 | 7 | 68 ms | 100 ms | 179 ms | 28.9 | 104 ms | 58.8 | 0.0% | 3 client namespace disconnect, 1 server namespace disconnect |
| 2026-11-24 | 25 | 24 | 74 ms | 131 ms | 179 ms | 11.4 | 99 ms | 58.8 | 0.1% | 4 client namespace disconnect, 2 transport close, 1 server namespace disconnect, 1 server shutting down |
| 2026-11-23 | 9 | 9 | 59 ms | 68 ms | 188 ms | 25.6 | 87 ms | 58.8 | 0.1% | 4 client namespace disconnect, 3 transport close, 2 server shutting down |
| 2026-11-22 | 33 | 32 | 49 ms | 54 ms | 172 ms | 7.9 | 83 ms | 55.6 | 3.9% | 17 transport close, 1 server shutting down |
| 2026-11-21 | 4 | 4 | 47 ms | 64 ms | 168 ms | 34.5 | 74 ms | 58.8 | 0.0% | 1 transport close |
| 2026-11-20 | 65 | 64 | 51 ms | 68 ms | 188 ms | 33.8 | 80 ms | 58.8 | 0.1% | 3 transport close |
| 2026-11-19 | 20 | 20 | 56 ms | 73 ms | 187 ms | 62.1 | 85 ms | 58.8 | 0.1% | 3 transport close |
| 2026-11-18 | 65 | 65 | 48 ms | 56 ms | 174 ms | 44.1 | 79 ms | 58.8 | 0.4% | 3 transport close |
| 2026-11-17 | 10 | 10 | 64 ms | 91 ms | 204 ms | 74.2 | 112 ms | 58.8 | 0.1% | 4 transport close, 1 server namespace disconnect |
| 2026-11-16 | 11 | 11 | 67 ms | 68 ms | 201 ms | 41.9 | 89 ms | 59.9 | 0.7% | 1 ping timeout |
| 2026-11-14 | 4 | 4 | 58 ms | 70 ms | 196 ms | 40.4 | 95 ms | 58.8 | 0.0% | 0 |
| 2026-11-13 | 12 | 12 | 72 ms | 80 ms | 241 ms | 118.1 | 122 ms | 67.1 | 2.7% | 2 transport close |
| 2026-11-12 | 3 | 3 | 59 ms | 78 ms | 195 ms | 15.6 | 91 ms | 58.8 | 0.0% | 0 |
| 2026-11-11 | 23 | 16 | 63 ms | 68 ms | 217 ms | 91.2 | 108 ms | 64.9 | 2.0% | 7 transport close |
| 2026-11-10 | 29 | 1 | – | – | – | – | – | 58.8 | 0.1% | 11 transport close |
| 2026-11-09 | 0 | 0 | – | – | – | – | – | – | – | 2 transport close |
| 2026-11-08 | 0 | 0 | – | – | – | – | – | – | – | 1 transport close |
| 2026-11-06 | 0 | 0 | – | – | – | – | – | – | – | 6 transport close |

## What the columns mean

- **Match**: a random tag shared by every player's row of the same match, so both sides read together.
- **Ping**: the match's median round trip to the server (the badge in battle), and in brackets its slowest 5%: 🟢 under 80 ms, 🟡 under 150, 🔴 above.
- **Lead**: how far ahead of the last server update your fighter, and the shots around it, are drawn.
- **Late updates**: share of the server's 15-a-second updates that came over 120 ms apart (Wi-Fi hiccups).
- **Jumps**: times a minute your own fighter was moved over 4 px when a server update disagreed with the phone's guess, and the largest. Hits that push you and stuns always cause some (the phone cannot know a hit is coming); **unexplained** ones mean the prediction is wrong somewhere.
- **Hits off-screen**: hits on you that landed while you were drawn over 24 px from where the server hit you: hits that looked like a miss.
- **Skill confirm**: median time from pressing a skill to the server confirming it.
- **FPS**: frames per second at the median frame. **Stutter**: share of the time in frames that missed 30 fps.
- **Build**: the version of the game the device ran (its commit).
- Columns a device did not report show –: Ping and Lead since 10 Nov 2026 (23:23 UTC); Late updates, Jumps and Skill confirm since 11 Nov; Match, Against, Hits off-screen, Build and the system since the update after that.

## How to investigate

| Symptom | Start here |
| --- | --- |
| Shots hit after you stepped out, or skills look late | `docs/network-performance.md` sections 9 and 11; `tests/visual/shot-timeline.spec.ts` |
| Unexplained jumps | `npx tsx scripts/perf/correction-sim.ts <seconds> <one-way ms> <you> <bot>`: names each jump's cause with the real server and bot |
| Opponents move jerkily, or freeze on a bad link | `npx tsx scripts/perf/net-sim.ts 120` (prediction and smoothing under modelled latency, jitter and stalls) |
| Low FPS or stutter when skills go off | `tests/visual/effect-budget.spec.ts` (`EFFECT_BUDGET_MEASURE=1` prints each champion's cost); `?perf=1` in the game |
| Late updates or slow confirms for everyone | the server: run it with `ARENA_DIAGNOSTICS=60`; `npx tsx scripts/perf/server-load.ts` |
| Many dropped connections | the `arena-disconnect` reasons in `reports/<day>.jsonl` (`ping timeout`: the phone went quiet; `transport close`: the connection closed) |

Every report is in `reports/<day>.jsonl` (one JSON object per line).
