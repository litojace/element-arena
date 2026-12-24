# What each saving nobody can see gave, in ms a frame

Script time a frame (p50 and p95, median of the rounds), four champions fighting at once, the fight on tape. A cloud
container: 4 cores of an Intel Xeon at 2.3 GHz, no graphics chip (SwiftShader), Chromium 159. Not a phone: compare only
within a row. The rule stays: merged head against main c05b28971, at most +5% at Low and +10% at High on the median.

Where it started (ten rounds, main c05b28971 -> 096965e59):

| Squad | Low p50 | Low p95 | High p50 | High p95 |
|---|---|---|---|---|
| Voltkit | 4.3 -> 5.0 | 7.5 -> 9.1 | 6.0 -> 7.0 | 9.5 -> 12.5 |
| Auralynx | 3.8 -> 4.8 | 6.0 -> 7.9 | 5.3 -> 6.5 | 9.3 -> 11.2 |
| Mossloth | 3.5 -> 4.8 | 6.2 -> 8.0 | 4.6 -> 6.3 | 8.0 -> 10.1 |

Savings (without -> with, each on the head named):

| Saving | On | Squad | Low p50 | Low p95 | High p50 | High p95 | Clear of zero? |
|---|---|---|---|---|---|---|---|
| Lists of numbers only, one quad writer (127539bb5) | 096965e59 | Voltkit | 4.8 -> 4.9 | 8.7 -> 9.1 | 6.8 -> 6.7 | 12.8 -> 11.8 | no |
| | | Auralynx | 4.8 -> 4.4 | 8.2 -> 7.5 | 6.1 -> 6.0 | 10.4 -> 10.3 | no |
| | | Mossloth | 5.0 -> 4.7 | 8.3 -> 8.0 | 5.7 -> 5.4 | 9.5 -> 9.0 | no |

All 36 pairs of that one together: p50 -0.16 ms, 95% range -0.31 to -0.01 (a look added afterwards, not the rule).
Raw: raw/ft-numbers.txt, raw/ft-numbers.tgz.
