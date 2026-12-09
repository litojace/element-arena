# Match reports

Newest report: 2026-12-09 02:44 UTC. From the game server's log (`scripts/perf/export-perf-reports.mjs` on `main`). One row per player's device per match; times are UTC. No accounts or names are kept.

## Needs attention

- **2026-12-09 02:44**, mossloth against cindrake, coilemur, shadopus (bot, hard) (match `6wfwwr`):
  - 4.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 30 mossloth cindrake`.
  - 9 hit(s) landed while you were drawn over 24 px away (largest 114 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - 8 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 109.7 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 2afe158 (the newest is 5d0a80c): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-09 02:44**, cindrake against mossloth, coilemur, shadopus (bot, hard) (match `6wfwwr`):
  - 5.2 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 30 cindrake mossloth`.
  - 7 hit(s) landed while you were drawn over 24 px away (largest 84 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 38.6 times a minute (up to 13 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:41**, shadopus against astrabun (match `x000iu`):
  - 4.1 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 22 shadopus astrabun`.
  - 11 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 35.7 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 2afe158 (the newest is 5d0a80c): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-09 02:41**, astrabun against shadopus (match `x000iu`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 49 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 68.7 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:39**, shadopus against astrabun (match `e0rtbx`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 93 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 25.8 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 2afe158 (the newest is 5d0a80c): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-09 02:39**, astrabun against shadopus (match `e0rtbx`):
  - 16.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 astrabun shadopus`.
  - 3 hit(s) landed while you were drawn over 24 px away (largest 289 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - 8 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 32.3 times a minute (up to 15 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:36**, astrabun against shadopus (match `he4937`):
  - 19.9 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 astrabun shadopus`.
  - 4 hit(s) landed while you were drawn over 24 px away (largest 358 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 21 times a minute (up to 15 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:36**, shadopus against astrabun (match `he4937`):
  - Wi-Fi held the phone's inputs 45.1 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-06 10:26**, voltkit against sunbara (bot, hard) (match `x4rtc9`):
  - Wi-Fi held the phone's inputs 77.6 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-05 00:46**, pyranda against lumoth (bot, hard) (match `zijjo4`):
  - 4 hit(s) landed while you were drawn over 24 px away (largest 74 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 100.5 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-04 02:58**, cindrake against halcyra (bot, hard) (match `v7t3fi`):
  - Wi-Fi held the phone's inputs 20.3 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-04 02:56**, cindrake against cindrake (bot, normal) (match `4jfvb4`):
  - 9 hit(s) landed while you were drawn over 24 px away (largest 98 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 13.9 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-02 18:18**, voltkit against lumoth (bot, easy) (match `rbr5t7`):
  - slow connection: ping 211 ms, slowest 5% 269 ms. The player's network: compare other players at the same time before changing the game.
  - Wi-Fi held the phone's inputs 18.6 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-01 21:19**, terradon against grumblecrag (raid boss) (match `a4lfhp`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 33 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 44.5 times a minute (up to 11 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-01 09:23**, terradon against pyranda (bot, easy) (match `ubxds0`):
  - 3.3 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 35 terradon pyranda`.
  - 3 hit(s) landed while you were drawn over 24 px away (largest 157 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 219.7 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-01 08:22**, terradon against shadopus (bot, easy) (match `85zhsj`):
  - 29 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 35 terradon shadopus`.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 155 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 10.9 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-01 08:20**, terradon against glacelle (bot, easy) (match `31ujj1`):
  - Wi-Fi held the phone's inputs 67.5 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-01 07:44**, tidefin against cindrake (match `nbozlg`):
  - Wi-Fi held the phone's inputs 178.7 times a minute (up to 5 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-01 07:44**, cindrake against tidefin (match `nbozlg`):
  - slow connection: ping 51 ms, slowest 5% 151 ms. The player's network: compare other players at the same time before changing the game.
  - 20 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 177.8 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-01 05:11**, voltkit against halcyra (bot, normal) (match `fg3c8n`):
  - Wi-Fi held the phone's inputs 153.8 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-29 11:57**, voltkit against grumblecrag (raid boss) (match `63ceji`):
  - Wi-Fi held the phone's inputs 39.8 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-29 05:02**, voltkit against wombolder (bot, normal) (match `faykic`):
  - 6.7 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 35 voltkit wombolder`.
  - Wi-Fi held the phone's inputs 118.6 times a minute (up to 8 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-28 04:40**, cindrake against duskveil (bot, normal) (match `mnysxk`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 28 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 152.9 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-28 04:38**, cindrake against duskveil (bot, normal) (match `5ma79o`):
  - 6 hit(s) landed while you were drawn over 24 px away (largest 53 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 136 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-28 03:17**, tidefin against coilemur (bot, normal) (match `4hmc5z`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 221 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 118.9 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-28 02:38**, tidefin against shadopus (bot, hard) (match `skr364`):
  - 31.5 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 30 tidefin shadopus`.
  - 5 hit(s) landed while you were drawn over 24 px away (largest 453 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 180.3 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-28 02:37**, tidefin against shadopus (bot, hard) (match `03jvab`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 28 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 185.8 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-28 02:35**, tidefin against shadopus (bot, hard) (match `uoh6jo`):
  - 13.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 29 tidefin shadopus`.
  - 3 hit(s) landed while you were drawn over 24 px away (largest 392 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 222.7 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 09:00**, pyranda against tidewyrm (raid boss) (match `hkd11d`):
  - 129.2 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 26 pyranda cindrake`.
  - Wi-Fi held the phone's inputs 169.4 times a minute (up to 8 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 06:16**, pyranda against terradon (bot, hard) (match `iywctt`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 38 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 139 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 06:11**, pyranda against mossloth (bot, hard) (match `nip4yy`):
  - slow connection: ping 79 ms, slowest 5% 173 ms. The player's network: compare other players at the same time before changing the game.
  - drawing slow: 57.5 fps, 6.2% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 588 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 186.7 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 06:09**, pyranda against mossloth (bot, hard) (match `cpm6bs`):
  - slow connection: ping 77 ms, slowest 5% 414 ms. The player's network: compare other players at the same time before changing the game.
  - drawing slow: 56.8 fps, 9.6% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - 9.6 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 39 pyranda mossloth`.
  - 14 hit(s) landed while you were drawn over 24 px away (largest 1100 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - the phone sent 31.19 inputs a second, not 30: its input clock (the scene's accumulator in main.ts) drifted or lost time.
  - 57 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 139 times a minute (up to 20 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 06:06**, pyranda against mystowl (bot, hard) (match `ckkvii`):
  - Wi-Fi held the phone's inputs 181.8 times a minute (up to 7 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 06:04**, pyranda against mystowl (bot, hard) (match `306xzx`):
  - slow connection: ping 83 ms, slowest 5% 248 ms. The player's network: compare other players at the same time before changing the game.
  - 14 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 122.3 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 06:01**, cindrake against pangrove (bot, hard) (match `merdy9`):
  - slow connection: ping 78 ms, slowest 5% 165 ms. The player's network: compare other players at the same time before changing the game.
  - 12 hit(s) landed while you were drawn over 24 px away (largest 119 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 152.4 times a minute (up to 7 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 03:32**, voltkit against pangrove (bot, normal) (match `pe9w1q`):
  - slow connection: ping 149 ms, slowest 5% 171 ms. The player's network: compare other players at the same time before changing the game.
  - drawing slow: 49 fps, 21.4% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - 5 hit(s) landed while you were drawn over 24 px away (largest 67 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 225.6 times a minute (up to 15 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 03:28**, mossloth against astrabun (bot, hard) (match `pmyfyd`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 29 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 245.9 times a minute (up to 5 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 03:27**, halcyra against cindrake (bot, hard) (match `0grjzn`):
  - 7 hit(s) landed while you were drawn over 24 px away (largest 102 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 218.8 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 03:26**, glacelle against sunbara (bot, hard) (match `x2vbmx`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 29 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 175.3 times a minute (up to 6 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-26 03:18**, voltkit against auralynx (bot, normal) (match `o7bnf0`):
  - slow connection: ping 134 ms, slowest 5% 160 ms. The player's network: compare other players at the same time before changing the game.
  - drawing slow: 31.1 fps, 43.5% stutter at low graphics. Reproduce with tests/visual/effect-budget.spec.ts; ?perf=1 shows it live.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 65 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - the phone sent 29.47 inputs a second, not 30: its input clock (the scene's accumulator in main.ts) drifted or lost time.
  - Wi-Fi held the phone's inputs 179.4 times a minute (up to 10 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-25 08:38**, pyranda against voltkit (bot, hard) (match `7r9e5m`):
  - Wi-Fi held the phone's inputs 156.8 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-25 05:19**, pyranda against grumblecrag (raid boss) (match `91cva2`):
  - Wi-Fi held the phone's inputs 43.7 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-25 05:09**, pyranda against glacelle (bot, hard) (match `jzdik4`):
  - Wi-Fi held the phone's inputs 132.2 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-25 05:07**, pyranda against glacelle (bot, hard) (match `pbmqbg`):
  - Wi-Fi held the phone's inputs 54.3 times a minute (up to 6 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-11-25 05:03**, terradon against glacelle (bot, hard) (match `3m9k0k`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 29 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 16.6 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.

## Latest matches

| Time (UTC) | Match | Mode | You | Against | Ping (slowest 5%) | Lead | Late updates | Jumps | Hits off-screen | Skill confirm | FPS | Stutter | Graphics | Device | Build |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-09 02:44 | `6wfwwr` | ffa vs bot | mossloth | cindrake, coilemur, shadopus (bot, hard) | 59 ms 🟢 (77) | 68 ms | 0.1% | 52.9/min (max 368 px), ⚠️ 4.8 unexplained | ⚠️ 9 (max 114 px) | 92 ms | 59.9 | 0.3% | medium (auto) | android, 8 cores, 8 GB, 60 Hz | 2afe158 |
| 2026-12-09 02:44 | `6wfwwr` | ffa vs bot | cindrake | mossloth, coilemur, shadopus (bot, hard) | 60 ms 🟢 (76) | 66 ms | 0.2% | 51.6/min (max 163 px), ⚠️ 5.2 unexplained | ⚠️ 7 (max 84 px) | 86 ms | 58.8 | 0.3% | high (auto) | ios, 4 cores, 59 Hz | 5d0a80c |
| 2026-12-09 02:41 | `x000iu` | duel | shadopus | astrabun | 44 ms 🟢 (49) | 59 ms | 0.0% | 32.3/min (max 150 px), ⚠️ 4.1 unexplained | 0 | 66 ms | 59.9 | 0.1% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 2afe158 |
| 2026-12-09 02:41 | `x000iu` | duel | astrabun | shadopus | 55 ms 🟢 (65) | 61 ms | 0.1% | 25.4/min (max 183 px) | ⚠️ 1 (max 49 px) | 65 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | 5d0a80c |
| 2026-12-09 02:39 | `e0rtbx` | duel | shadopus | astrabun | 46 ms 🟢 (78) | 60 ms | 0.0% | 33.6/min (max 150 px), ⚠️ 2.6 unexplained | ⚠️ 2 (max 93 px) | 64 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 2afe158 |
| 2026-12-09 02:39 | `e0rtbx` | duel | astrabun | shadopus | 53 ms 🟢 (65) | 65 ms | 0.1% | 56.2/min (max 342 px), ⚠️ 16.8 unexplained | ⚠️ 3 (max 289 px) | 64 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | 5d0a80c |
| 2026-12-09 02:36 | `he4937` | duel | astrabun | shadopus | 54 ms 🟢 (115) | 58 ms | 0.1% | 50.3/min (max 380 px), ⚠️ 19.9 unexplained | ⚠️ 4 (max 358 px) | 64 ms | 58.8 | 0.1% | high (auto) | ios, 4 cores, 59 Hz | 5d0a80c |
| 2026-12-09 02:36 | `he4937` | duel | shadopus | astrabun | 45 ms 🟢 (55) | 54 ms | 0.1% | 39.8/min (max 172 px), ⚠️ 1 unexplained | 0 | 83 ms | 59.9 | 0.3% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 2afe158 |
| 2026-12-06 10:26 | `x4rtc9` | duel vs bot | voltkit | sunbara (bot, hard) | 53 ms 🟢 (58) | 142 ms | 0.0% | 42.2/min (max 170 px) | 0 | 63 ms | 58.8 | 0.2% | high (auto) | ios, 4 cores, 59 Hz | 8b3202f |
| 2026-12-05 00:46 | `zijjo4` | duel vs bot | pyranda | lumoth (bot, hard) | 54 ms 🟢 (59) | 151 ms | 0.0% | 30.6/min (max 170 px) | ⚠️ 4 (max 74 px) | 87 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | 242003e |
| 2026-12-04 02:58 | `v7t3fi` | duel vs bot | cindrake | halcyra (bot, hard) | 52 ms 🟢 (54) | 144 ms | 0.0% | 43.8/min (max 160 px) | 0 | 64 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | b0a1316 |
| 2026-12-04 02:56 | `4jfvb4` | duel vs bot | cindrake | cindrake (bot, normal) | 61 ms 🟢 (135) | 151 ms | 0.2% | 41.7/min (max 90 px) | ⚠️ 9 (max 98 px) | 133 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | b0a1316 |
| 2026-12-04 02:55 | `cne10e` | duel vs bot | cindrake | tidefin (bot, easy) | 52 ms 🟢 (69) | 150 ms | 0.1% | 33.5/min (max 22 px), ⚠️ 1.8 unexplained | 0 | 63 ms | 58.8 | 0.2% | high (auto) | ios, 4 cores, 59 Hz | b0a1316 |
| 2026-12-02 18:18 | `rbr5t7` | duel vs bot | voltkit | lumoth (bot, easy) | 211 ms 🔴 (269) | 288 ms | 0.0% | 18.6/min (max 61 px), ⚠️ 1.4 unexplained | 0 | 222 ms | 75.2 | 1.2% | high (auto) | windows, 12 cores, 16 GB, 75 Hz | 7957870 |
| 2026-12-01 21:19 | `a4lfhp` | raid | terradon | grumblecrag (raid boss) | 44 ms 🟢 (120) | 149 ms | 0.5% | 16.2/min (max 237 px), ⚠️ 0.6 unexplained | ⚠️ 2 (max 33 px) | 62 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | d2cd04d |
| 2026-12-01 09:23 | `ubxds0` | duel vs bot | terradon | pyranda (bot, easy) | 69 ms 🟢 (84) | 172 ms | 0.0% | 35/min (max 150 px), ⚠️ 3.3 unexplained | ⚠️ 3 (max 157 px) | 107 ms | 58.8 | 0.4% | high (auto) | ios, 4 cores, 59 Hz | 6a6cbf8 |
| 2026-12-01 08:22 | `t2dsax` | duel vs bot | terradon | shadopus (bot, easy) | 70 ms 🟢 (81) | 172 ms | 0.0% | 18.4/min (max 10 px) | 0 | 97 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 2d0cdc2 |
| 2026-12-01 08:22 | `85zhsj` | duel vs bot | terradon | shadopus (bot, easy) | 69 ms 🟢 (81) | 176 ms | 0.0% | 56.2/min (max 143 px), ⚠️ 29 unexplained | ⚠️ 1 (max 155 px) | 95 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 2d0cdc2 |
| 2026-12-01 08:20 | `31ujj1` | duel vs bot | terradon | glacelle (bot, easy) | 66 ms 🟢 (74) | 176 ms | 0.0% | 24.9/min (max 21 px) | 0 | 97 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 2d0cdc2 |
| 2026-12-01 07:44 | `nbozlg` | duel | tidefin | cindrake | 60 ms 🟢 (67) | 151 ms | 0.0% | 6.7/min (max 80 px) | 0 | 66 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | 1432599 |
| 2026-12-01 07:44 | `nbozlg` | duel | cindrake | tidefin | 51 ms 🟢 (151) | 150 ms | 0.1% | 20.6/min (max 57 px), ⚠️ 0.5 unexplained | 0 | 65 ms | 54.9 | 0.0% | high (auto) | windows app, 28 cores, 32 GB, 164 Hz | 2d0cdc2 |
| 2026-12-01 05:11 | `fg3c8n` | duel vs bot | voltkit | halcyra (bot, normal) | 51 ms 🟢 (55) | 145 ms | 0.0% | 15.4/min (max 67 px), ⚠️ 1.2 unexplained | 0 | 61 ms | 54.9 | 0.3% | high (auto) | windows, 12 cores, 16 GB, 164 Hz | bd7c9c6 |
| 2026-12-01 05:08 | `7xrg7g` | duel vs bot | shadopus | sunbara (bot, easy) | 37 ms 🟢 (40) | 145 ms | 0.0% | 29.5/min (max 65 px) | 0 | 63 ms | 54.9 | 0.1% | high (auto) | windows, 12 cores, 16 GB, 164 Hz | bd7c9c6 |
| 2026-12-01 05:06 | `qshxfw` | duel vs bot | shadopus | sunbara (bot, easy) | 38 ms 🟢 (40) | 143 ms | 0.0% | 34.3/min (max 79 px) | 0 | 65 ms | 54.9 | 0.0% | high (auto) | windows, 12 cores, 16 GB, 164 Hz | bd7c9c6 |
| 2026-12-01 05:05 | `z1ithx` | duel vs bot | shadopus | sunbara (bot, easy) | 39 ms 🟢 (47) | 143 ms | 0.0% | 16.1/min (max 65 px) | 0 | 56 ms | 54.9 | 1.7% | high (auto) | windows, 12 cores, 16 GB, 164 Hz | bd7c9c6 |
| 2026-11-29 11:57 | `63ceji` | raid | voltkit | grumblecrag (raid boss) | 53 ms 🟢 (56) | 140 ms | 0.0% | 0/min | 0 | 61 ms | 58.8 | 0.1% | high (auto) | ios, 4 cores, 59 Hz | 1432599 |
| 2026-11-29 05:02 | `faykic` | duel vs bot | voltkit | wombolder (bot, normal) | 69 ms 🟢 (76) | 169 ms | 0.1% | 30.1/min (max 185 px), ⚠️ 6.7 unexplained | 0 | 115 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 54ccaad |
| 2026-11-28 04:40 | `mnysxk` | duel vs bot | cindrake | duskveil (bot, normal) | 58 ms 🟢 (63) | 147 ms | 0.0% | 50.4/min (max 65 px) | ⚠️ 2 (max 28 px) | 72 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 1df7c26 |
| 2026-11-28 04:38 | `5ma79o` | duel vs bot | cindrake | duskveil (bot, normal) | 62 ms 🟢 (71) | 150 ms | 0.0% | 53.1/min (max 65 px) | ⚠️ 6 (max 53 px) | 66 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 1df7c26 |
| 2026-11-28 03:17 | `4hmc5z` | duel vs bot | tidefin | coilemur (bot, normal) | 61 ms 🟢 (63) | 159 ms | 0.0% | 46.2/min (max 224 px), ⚠️ 1.4 unexplained | ⚠️ 2 (max 221 px) | 92 ms | 58.8 | 0.3% | high (auto) | ios app, 4 cores, 59 Hz | b7d3684 |
| 2026-11-28 02:38 | `skr364` | duel vs bot | tidefin | shadopus (bot, hard) | 59 ms 🟢 (64) | 143 ms | 0.0% | 75/min (max 380 px), ⚠️ 31.5 unexplained | ⚠️ 5 (max 453 px) | 64 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | e7adc3f |
| 2026-11-28 02:37 | `03jvab` | duel vs bot | tidefin | shadopus (bot, hard) | 57 ms 🟢 (59) | 144 ms | 0.0% | 23.7/min (max 77 px) | ⚠️ 1 (max 28 px) | 104 ms | 58.8 | 0.1% | high (auto) | ios app, 4 cores, 59 Hz | e7adc3f |
| 2026-11-28 02:35 | `uoh6jo` | duel vs bot | tidefin | shadopus (bot, hard) | 57 ms 🟢 (62) | 144 ms | 0.0% | 49.4/min (max 380 px), ⚠️ 13.8 unexplained | ⚠️ 3 (max 392 px) | 66 ms | 58.8 | 0.1% | high (auto) | ios app, 4 cores, 59 Hz | e7adc3f |
| 2026-11-26 09:00 | `hkd11d` | raid | pyranda | tidewyrm (raid boss) | 52 ms 🟢 (58) | 143 ms | 0.0% | 142.5/min (max 63 px), ⚠️ 129.2 unexplained | 0 | 59 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e026f38 |
| 2026-11-26 06:16 | `iywctt` | duel vs bot | pyranda | terradon (bot, hard) | 79 ms 🟢 (122) | 185 ms | 0.0% | 15.4/min (max 240 px) | ⚠️ 2 (max 38 px) | 101 ms | 58.1 | 2.7% | low (auto) | android, 9 cores, 8 GB, 60 Hz | 27c30e2 |
| 2026-11-26 06:11 | `nip4yy` | duel vs bot | pyranda | mossloth (bot, hard) | 79 ms 🟢 (173) | 182 ms | 0.1% | 25.4/min (max 593 px) | ⚠️ 1 (max 588 px) | 100 ms | 57.5 | 6.2% | low (auto) | android, 9 cores, 8 GB, 60 Hz | 19104e7 |
| 2026-11-26 06:09 | `cpm6bs` | duel vs bot | pyranda | mossloth (bot, hard) | 77 ms 🟢 (414) | 202 ms | 0.1% | 58.9/min (max 853 px), ⚠️ 9.6 unexplained | ⚠️ 14 (max 1100 px) | 103 ms | 56.8 | 9.6% | low (auto) | android, 9 cores, 8 GB, 60 Hz | 19104e7 |
| 2026-11-26 06:06 | `ckkvii` | duel vs bot | pyranda | mystowl (bot, hard) | 76 ms 🟢 (99) | 186 ms | 0.1% | 26.7/min (max 160 px), ⚠️ 1.7 unexplained | 0 | 104 ms | 57.1 | 3.5% | medium (auto) | android, 9 cores, 8 GB, 60 Hz | 19104e7 |
| 2026-11-26 06:04 | `306xzx` | duel vs bot | pyranda | mystowl (bot, hard) | 83 ms 🟡 (248) | 195 ms | 0.1% | 22.2/min (max 160 px), ⚠️ 1.3 unexplained | 0 | 103 ms | 58.8 | 2.9% | medium (auto) | android, 9 cores, 8 GB, 60 Hz | 19104e7 |
| 2026-11-26 06:01 | `merdy9` | duel vs bot | cindrake | pangrove (bot, hard) | 78 ms 🟢 (165) | 184 ms | 0.1% | 68.7/min (max 131 px), ⚠️ 1.5 unexplained | ⚠️ 12 (max 119 px) | 95 ms | 59.2 | 1.1% | medium (auto) | android, 9 cores, 8 GB, 60 Hz | 19104e7 |
| 2026-11-26 03:32 | `pe9w1q` | duel vs bot | voltkit | pangrove (bot, normal) | 149 ms 🟡 (171) | 220 ms | 4.0% | 41.1/min (max 106 px) | ⚠️ 5 (max 67 px) | 138 ms | 49 | 21.4% | low (auto) | android, 4 cores, 16 GB, 60 Hz | 50a5d68 |
| 2026-11-26 03:28 | `pmyfyd` | duel vs bot | mossloth | astrabun (bot, hard) | 61 ms 🟢 (95) | 170 ms | 1.4% | 48.7/min (max 471 px) | ⚠️ 1 (max 29 px) | 86 ms | 59.9 | 1.4% | low (auto) | android, 10 cores, 8 GB, 60 Hz | 4897bc2 |
| 2026-11-26 03:27 | `0grjzn` | duel vs bot | halcyra | cindrake (bot, hard) | 61 ms 🟢 (73) | 171 ms | 1.7% | 44.8/min (max 391 px) | ⚠️ 7 (max 102 px) | 84 ms | 59.9 | 1.0% | low (auto) | android, 10 cores, 8 GB, 60 Hz | 4897bc2 |
| 2026-11-26 03:26 | `x2vbmx` | duel vs bot | glacelle | sunbara (bot, hard) | 67 ms 🟢 (100) | 176 ms | 0.2% | 28.4/min (max 117 px) | ⚠️ 1 (max 29 px) | 82 ms | 59.9 | 2.2% | low (auto) | android, 10 cores, 8 GB, 60 Hz | 4897bc2 |
| 2026-11-26 03:18 | `o7bnf0` | duel vs bot | voltkit | auralynx (bot, normal) | 134 ms 🟡 (160) | 232 ms | 1.4% | 44.4/min (max 170 px) | ⚠️ 1 (max 65 px) | 152 ms | 31.1 | 43.5% | low (auto) | linux, 4 cores, 16 GB, 30 Hz | 4897bc2 |
| 2026-11-25 08:38 | `7r9e5m` | duel vs bot | pyranda | voltkit (bot, hard) | 61 ms 🟢 (68) | 154 ms | 0.0% | 19.9/min (max 30 px), ⚠️ 0.4 unexplained | 0 | 70 ms | 58.8 | 0.0% | high (high) | ios, 4 cores, 59 Hz | 0cdcb94 |
| 2026-11-25 05:19 | `91cva2` | raid | pyranda | grumblecrag (raid boss) | 66 ms 🟢 (84) | 179 ms | 0.0% | 0/min | 0 | 118 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 7f9157c |
| 2026-11-25 05:09 | `jzdik4` | duel vs bot | pyranda | glacelle (bot, hard) | 68 ms 🟢 (76) | 177 ms | 0.0% | 28.9/min (max 57 px), ⚠️ 0.6 unexplained | 0 | 104 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 7f9157c |
| 2026-11-25 05:07 | `pbmqbg` | duel vs bot | pyranda | glacelle (bot, hard) | 68 ms 🟢 (97) | 184 ms | 0.1% | 26.6/min (max 85 px), ⚠️ 0.4 unexplained | 0 | 101 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 7f9157c |
| 2026-11-25 05:03 | `3m9k0k` | duel vs bot | terradon | glacelle (bot, hard) | 68 ms 🟢 (99) | 181 ms | 0.0% | 60.8/min (max 48 px), ⚠️ 0.8 unexplained | ⚠️ 2 (max 29 px) | 108 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 7f9157c |

## By day

| Day (UTC) | Reports | Needs attention | Ping, median | Ping, worst 10% | Lead, median | Jumps/min, median | Skill confirm, median | FPS, median | Stutter, median | Dropped connections |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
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
