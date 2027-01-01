# High Voltage (Voltkit): 11 against 13

Measured 29 December 2026 (PT) on `claude/rites-2-0`, whose rules are those of `claude/game-2-0`. Win rate of
Voltkit against the other 17 champions, on the courts players get, only Voltkit holding the rite.
Without it Lightning Rod's line hits for 10; the game ships 11.

`RR_ONLY=voltkit RR_COURTS=1 RR_RITE=voltkit-high-voltage RR_RITE_SET='{"damage":13}' npx tsx scripts/balance/round-robin.ts - <shard> 4 <games> <bot> <out>`

| Bot        | No rite     | 11 (shipped) | 13          | Duels each |
| ---------- | ----------- | ------------ | ----------- | ---------- |
| Expert     | 47.8% ±4.8% | 51.5% ±4.8%  | 51.2% ±4.9% | 408        |
| Human-like | 84.6% ±3.5% | 85.3% ±3.4%  | 89.7% ±2.9% | 408        |
| Hard       | 50.7% ±3.4% | 57.5% ±3.4%  | 64.1% ±3.3% | 816        |

± is the 95% range of one rate.
