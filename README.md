# Raid balance data for party rewards (never merge)

Raw runs behind the change of boss health per extra raider. Game code: main at
`7e1f17fc`; harness: `raid-sim.ts.txt` (the branch `claude/party-rewards` carries it as
`scripts/balance/raid-sim.ts`). Reaction delay 0.35 s. No player data: bots only.

| Files (`raw/`)         | Runs a cell | Seed | Health per extra raider            |
| ---------------------- | ----------- | ---- | ---------------------------------- |
| `base-<level>`         | 60          | 1    | as on main, all seven bosses, 1–4  |
| `c650-<level>`         | 60          | 1    | Inkpurr and Snoozaku at 650, 2–4   |
| `d650-human`           | 180         | 2    | Inkpurr and Snoozaku at 650, 2–4   |
| `d730-human`           | 180         | 2    | Inkpurr at 730, 2–4                |
| `<label>-<boss>-<level>` | 180       | 2    | b2 = main, d650, d730, d400        |

`gloomshade` is Inkpurr, `somnara` is Snoozaku. `partial/` holds logs of runs cut off by a
restart; they were run again from the start. Command: `piece.sh`. Table:
`python3 pivot.py base=raw/base-human` (labels joined with `+`).
