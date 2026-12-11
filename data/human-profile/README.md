# Raw runs for the human-like measuring bot (branch claude/bot-human-profile)

Data only, never merged.

- `round-robin/human-<seed>.<shard>.json`: `scripts/balance/round-robin.ts human 48` with
  RR_COURTS=1, seeds 5000 and 91000, two shards each.
- `calibration/<level>-<shard>.json`: `scripts/balance/human-calibrate.ts <level> 2 <shard> 2`
  (the person side of the real person-vs-Hard duels replayed by expert, hard or human).
  `v0`..`v3` are the HUMAN_PERCEIVE variants tried (see the PR).
