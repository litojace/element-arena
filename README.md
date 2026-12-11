# Match reports

Newest report: 2026-12-11 02:04 UTC. From the game server's log (`scripts/perf/export-perf-reports.mjs` on `main`). One row per player's device per match; times are UTC. No accounts or names are kept.

## Needs attention

- **2026-12-11 02:04**, pyranda against astrabun (match `0xqml5`):
  - Wi-Fi held the phone's inputs 31 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 02:04**, astrabun against pyranda (match `0xqml5`):
  - 8 hit(s) landed while you were drawn over 24 px away (largest 86 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 27.7 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 02:02**, pyranda against astrabun (match `xh26pa`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 24 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 02:02**, astrabun against pyranda (match `xh26pa`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 239 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
- **2026-12-11 01:59**, pyranda against shadopus (match `ort82o`):
  - 9.2 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 pyranda shadopus`.
  - 2 hit(s) landed while you were drawn over 24 px away (largest 124 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
- **2026-12-11 01:59**, shadopus against pyranda (match `ort82o`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 69 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 26.2 times a minute (up to 4 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:57**, shadopus against pyranda (match `h1xnwv`):
  - 3 hit(s) landed while you were drawn over 24 px away (largest 94 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:57**, pyranda against shadopus (match `h1xnwv`):
  - 19.5 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 pyranda shadopus`.
  - 2 hit(s) landed while you were drawn over 24 px away (largest 397 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 13.7 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:54**, shadopus against pyranda (match `q4u8oa`):
  - 3 hit(s) landed while you were drawn over 24 px away (largest 153 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:54**, pyranda against shadopus (match `q4u8oa`):
  - 15.6 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 pyranda shadopus`.
  - 2 hit(s) landed while you were drawn over 24 px away (largest 389 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 19 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:51**, shadopus against pyranda (match `a8tejn`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 24 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 15.2 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:51**, pyranda against shadopus (match `a8tejn`):
  - 9.1 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 26 pyranda shadopus`.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 392 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
- **2026-12-11 01:49**, shadopus against pyranda (match `xbwsqf`):
  - 5 hit(s) landed while you were drawn over 24 px away (largest 155 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:49**, pyranda against shadopus (match `xbwsqf`):
  - 7 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 pyranda shadopus`.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 410 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
- **2026-12-11 01:47**, pyranda against mossloth (match `jndvqq`):
  - Wi-Fi held the phone's inputs 20.8 times a minute (up to 3 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:47**, mossloth against pyranda (match `jndvqq`):
  - Wi-Fi held the phone's inputs 14.4 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:44**, coilemur against pyranda (match `kupiif`):
  - 5 hit(s) landed while you were drawn over 24 px away (largest 145 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:44**, pyranda against coilemur (match `kupiif`):
  - slow connection: ping 75 ms, slowest 5% 178 ms. The player's network: compare other players at the same time before changing the game.
  - 4.1 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 38 pyranda coilemur`.
  - 7 hit(s) landed while you were drawn over 24 px away (largest 264 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 104.7 times a minute (up to 12 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:42**, pyranda against coilemur (match `out2wo`):
  - 3 hit(s) landed while you were drawn over 24 px away (largest 118 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 46.2 times a minute (up to 12 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:42**, coilemur against pyranda (match `out2wo`):
  - 5 hit(s) landed while you were drawn over 24 px away (largest 62 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 148.3 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:40**, pyranda against coilemur (match `rcvrid`):
  - 3.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 pyranda coilemur`.
  - 1 hit(s) landed while you were drawn over 24 px away (largest 27 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
- **2026-12-11 01:40**, coilemur against pyranda (match `rcvrid`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 61 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:38**, coilemur against pyranda (match `s2tfju`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 32 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:38**, pyranda against coilemur (match `s2tfju`):
  - 5 hit(s) landed while you were drawn over 24 px away (largest 128 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 176.5 times a minute (up to 2 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:36**, coilemur against pyranda (match `dmbq7t`):
  - 5 hit(s) landed while you were drawn over 24 px away (largest 60 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - old build 263e684 (the newest is e16e0fc): the phone still runs a cached game. Close it fully and open it again.
- **2026-12-11 01:36**, pyranda against coilemur (match `dmbq7t`):
  - 3.2 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 27 pyranda coilemur`.
  - 3 hit(s) landed while you were drawn over 24 px away (largest 229 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 25.4 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:34**, pyranda against coilemur (match `nxdar5`):
  - 3.1 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 30 pyranda coilemur`.
  - 2 hit(s) landed while you were drawn over 24 px away (largest 75 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 11.2 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-11 01:34**, coilemur against pyranda (match `nxdar5`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 154 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 10.2 times a minute (up to 1 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-10 04:25**, pyranda against sunbara (bot, hard) (match `x5xvg4`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 49 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 13.9 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-10 04:18**, pyranda against terradon (bot, hard) (match `xyamh8`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 113 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 10.3 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:44**, mossloth against cindrake, coilemur, shadopus (bot, hard) (match `6wfwwr`):
  - 4.8 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 30 mossloth cindrake`.
  - 9 hit(s) landed while you were drawn over 24 px away (largest 114 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - 8 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 109.7 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:44**, cindrake against mossloth, coilemur, shadopus (bot, hard) (match `6wfwwr`):
  - 5.2 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 30 cindrake mossloth`.
  - 7 hit(s) landed while you were drawn over 24 px away (largest 84 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 38.6 times a minute (up to 13 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:41**, shadopus against astrabun (match `x000iu`):
  - 4.1 unexplained jumps a minute: the phone's prediction disagrees with the server for no reason. Reproduce with `npx tsx scripts/perf/correction-sim.ts 120 22 shadopus astrabun`.
  - 11 of the player's inputs were folded into another's step (steps lost, each a jump): more inputs than ticks. See Arena.drainInputs and docs/network-performance.md, section 16.
  - Wi-Fi held the phone's inputs 35.7 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:41**, astrabun against shadopus (match `x000iu`):
  - 1 hit(s) landed while you were drawn over 24 px away (largest 49 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 68.7 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
- **2026-12-09 02:39**, shadopus against astrabun (match `e0rtbx`):
  - 2 hit(s) landed while you were drawn over 24 px away (largest 93 px): "I dodged but still got hit". See docs/network-performance.md, sections 9 and 11.
  - Wi-Fi held the phone's inputs 25.8 times a minute (up to 14 ticks): the player's network. Each hold now waits rather than jumps; long ones still look like lag.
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

## Latest matches

| Time (UTC) | Match | Mode | You | Against | Ping (slowest 5%) | Lead | Late updates | Jumps | Hits off-screen | Skill confirm | FPS | Stutter | Graphics | Device | Build |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-11 02:04 | `0xqml5` | duel | pyranda | astrabun | 47 ms 🟢 (61) | 52 ms | 0.6% | 29.9/min (max 150 px) | 0 | 64 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 02:04 | `0xqml5` | duel | astrabun | pyranda | 48 ms 🟢 (70) | 51 ms | 0.1% | 47.6/min (max 300 px) | ⚠️ 8 (max 86 px) | 63 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 02:02 | `xh26pa` | duel | pyranda | astrabun | 46 ms 🟢 (49) | 52 ms | 0.0% | 29.2/min (max 150 px) | ⚠️ 1 (max 24 px) | 65 ms | 59.9 | 0.1% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 02:02 | `xh26pa` | duel | astrabun | pyranda | 47 ms 🟢 (63) | 54 ms | 0.0% | 44.2/min (max 269 px) | ⚠️ 2 (max 239 px) | 65 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:59 | `ort82o` | duel | pyranda | shadopus | 53 ms 🟢 (55) | 53 ms | 0.0% | 26.2/min (max 123 px), ⚠️ 9.2 unexplained | ⚠️ 2 (max 124 px) | 64 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:59 | `ort82o` | duel | shadopus | pyranda | 47 ms 🟢 (55) | 56 ms | 0.7% | 29/min (max 150 px) | ⚠️ 2 (max 69 px) | 68 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:57 | `h1xnwv` | duel | shadopus | pyranda | 45 ms 🟢 (49) | 52 ms | 0.0% | 33.3/min (max 151 px) | ⚠️ 3 (max 94 px) | 65 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:57 | `h1xnwv` | duel | pyranda | shadopus | 53 ms 🟢 (72) | 59 ms | 0.1% | 45.4/min (max 380 px), ⚠️ 19.5 unexplained | ⚠️ 2 (max 397 px) | 64 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:54 | `q4u8oa` | duel | shadopus | pyranda | 46 ms 🟢 (49) | 53 ms | 0.0% | 23.8/min (max 150 px) | ⚠️ 3 (max 153 px) | 67 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:54 | `q4u8oa` | duel | pyranda | shadopus | 54 ms 🟢 (65) | 56 ms | 0.0% | 35.9/min (max 380 px), ⚠️ 15.6 unexplained | ⚠️ 2 (max 389 px) | 65 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:51 | `a8tejn` | duel | shadopus | pyranda | 52 ms 🟢 (55) | 72 ms | 0.0% | 26.7/min (max 150 px) | ⚠️ 1 (max 24 px) | 74 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:51 | `a8tejn` | duel | pyranda | shadopus | 52 ms 🟢 (54) | 50 ms | 0.0% | 26.7/min (max 380 px), ⚠️ 9.1 unexplained | ⚠️ 1 (max 392 px) | 63 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:49 | `xbwsqf` | duel | shadopus | pyranda | 45 ms 🟢 (47) | 50 ms | 0.0% | 18.1/min (max 150 px) | ⚠️ 5 (max 155 px) | 61 ms | 59.9 | 0.2% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:49 | `xbwsqf` | duel | pyranda | shadopus | 53 ms 🟢 (55) | 52 ms | 0.0% | 18.7/min (max 380 px), ⚠️ 7 unexplained | ⚠️ 1 (max 410 px) | 65 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:47 | `jndvqq` | duel | pyranda | mossloth | 53 ms 🟢 (63) | 51 ms | 0.0% | 46.7/min (max 566 px) | 0 | 62 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:47 | `jndvqq` | duel | mossloth | pyranda | 46 ms 🟢 (53) | 52 ms | 0.0% | 31.1/min (max 568 px) | 0 | 63 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 119 Hz | 263e684 |
| 2026-12-11 01:44 | `kupiif` | duel | coilemur | pyranda | 48 ms 🟢 (55) | 60 ms | 0.0% | 52.4/min (max 150 px) | ⚠️ 5 (max 145 px) | 66 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:44 | `kupiif` | duel | pyranda | coilemur | 75 ms 🟢 (178) | 84 ms | 1.4% | 30.8/min (max 228 px), ⚠️ 4.1 unexplained | ⚠️ 7 (max 264 px) | 97 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:42 | `out2wo` | duel | pyranda | coilemur | 53 ms 🟢 (69) | 56 ms | 0.3% | 29.1/min (max 319 px), ⚠️ 2.9 unexplained | ⚠️ 3 (max 118 px) | 63 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:42 | `out2wo` | duel | coilemur | pyranda | 45 ms 🟢 (49) | 53 ms | 0.0% | 33.7/min (max 145 px) | ⚠️ 5 (max 62 px) | 64 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:40 | `rcvrid` | duel | pyranda | coilemur | 53 ms 🟢 (55) | 52 ms | 0.0% | 22/min (max 230 px), ⚠️ 3.8 unexplained | ⚠️ 1 (max 27 px) | 62 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:40 | `rcvrid` | duel | coilemur | pyranda | 46 ms 🟢 (48) | 54 ms | 0.0% | 44/min (max 209 px) | ⚠️ 2 (max 61 px) | 65 ms | 59.9 | 0.3% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:38 | `s2tfju` | duel | coilemur | pyranda | 46 ms 🟢 (51) | 56 ms | 0.0% | 33.1/min (max 150 px) | ⚠️ 1 (max 32 px) | 83 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:38 | `s2tfju` | duel | pyranda | coilemur | 60 ms 🟢 (67) | 62 ms | 0.0% | 33.1/min (max 278 px), ⚠️ 2.6 unexplained | ⚠️ 5 (max 128 px) | 67 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:36 | `dmbq7t` | duel | coilemur | pyranda | 46 ms 🟢 (48) | 57 ms | 0.0% | 38.2/min (max 150 px) | ⚠️ 5 (max 60 px) | 69 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-11 01:36 | `dmbq7t` | duel | pyranda | coilemur | 53 ms 🟢 (61) | 51 ms | 0.0% | 31.8/min (max 473 px), ⚠️ 3.2 unexplained | ⚠️ 3 (max 229 px) | 66 ms | 58.8 | 0.0% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:34 | `nxdar5` | duel | pyranda | coilemur | 59 ms 🟢 (102) | 67 ms | 0.1% | 34.7/min (max 226 px), ⚠️ 3.1 unexplained | ⚠️ 2 (max 75 px) | 80 ms | 58.8 | 0.1% | high (auto) | ios, 4 cores, 59 Hz | e16e0fc |
| 2026-12-11 01:34 | `nxdar5` | duel | coilemur | pyranda | 45 ms 🟢 (117) | 64 ms | 0.0% | 46/min (max 150 px) | ⚠️ 2 (max 154 px) | 73 ms | 59.9 | 0.0% | medium (auto) | android, 8 cores, 8 GB, 120 Hz | 263e684 |
| 2026-12-10 04:25 | `x5xvg4` | duel vs bot | pyranda | sunbara (bot, hard) | 43 ms 🟢 (61) | 52 ms | 0.0% | 22/min (max 80 px), ⚠️ 0.2 unexplained | ⚠️ 2 (max 49 px) | 60 ms | 58.8 | 0.0% | high (auto) | ios app, 4 cores, 59 Hz | 3941381 |
| 2026-12-10 04:18 | `xyamh8` | duel vs bot | pyranda | terradon (bot, hard) | 43 ms 🟢 (49) | 52 ms | 0.0% | 19.7/min (max 220 px), ⚠️ 0.4 unexplained | ⚠️ 2 (max 113 px) | 61 ms | 58.8 | 0.1% | high (auto) | ios app, 4 cores, 59 Hz | 3941381 |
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

## By day

| Day (UTC) | Reports | Needs attention | Ping, median | Ping, worst 10% | Lead, median | Jumps/min, median | Skill confirm, median | FPS, median | Stutter, median | Dropped connections |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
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
