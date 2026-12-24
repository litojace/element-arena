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

## Reading the page's size after the browser's layout: moved, not saved (taken back)

Six rounds, four sides taking turns, 144 runs, all on the clock: main c05b28971 (`before`), main with the four savings
(`fourth`), 096965e59 (`third`), 096965e59 with the four savings (`after`). Our own frame's script got shorter by the
layout it no longer forces, but the browser does that layout right after it: its total a frame did not fall, nor did the
time between frames. So script time alone does not judge a change like that; `main-thread.py` gives the browser's total.

Main without -> with, 36 pairs, mean change and its 95% range:

```
low  frameStepMs     mean    4.13 ms  -0.41 [-0.56, -0.29] (-10.1%)  down in 17 of 18
low  frameStepMs     p50     3.79 ms  -0.26 [-0.37, -0.16] (-6.7%)  down in 15 of 18
low  frameStepMs     p95     6.56 ms  -1.43 [-1.68, -1.17] (-21.8%)  down in 18 of 18
low  frameIntervalMs mean   36.49 ms  -0.05 [-1.16, +0.96] (-0.1%)  down in 9 of 18
low  frameIntervalMs p50    34.45 ms  -0.01 [-1.17, +0.98] (-0.0%)  down in 7 of 18
low  frameIntervalMs p95    57.46 ms  -0.98 [-2.74, +0.59] (-1.7%)  down in 8 of 18
high frameStepMs     mean    5.53 ms  -0.58 [-0.78, -0.38] (-10.5%)  down in 17 of 18
high frameStepMs     p50     5.16 ms  -0.41 [-0.59, -0.23] (-8.0%)  down in 14 of 18
high frameStepMs     p95     8.42 ms  -1.53 [-1.97, -1.12] (-18.1%)  down in 17 of 18
high frameIntervalMs mean   74.29 ms  +2.03 [-0.46, +4.54] (+2.7%)  down in 5 of 18
high frameIntervalMs p50    68.65 ms  +1.87 [-0.26, +4.05] (+2.7%)  down in 6 of 18
high frameIntervalMs p95   123.87 ms  +2.59 [-2.58, +8.12] (+2.1%)  down in 10 of 18
all  frameStepMs     mean    4.83 ms  -0.50 [-0.63, -0.38] (-10.3%)  down in 34 of 36
all  frameStepMs     p50     4.47 ms  -0.33 [-0.44, -0.23] (-7.4%)  down in 29 of 36
all  frameStepMs     p95     7.49 ms  -1.48 [-1.73, -1.24] (-19.7%)  down in 35 of 36
all  frameIntervalMs mean   55.39 ms  +0.99 [-0.38, +2.40] (+1.8%)  down in 14 of 36
all  frameIntervalMs p50    51.55 ms  +0.93 [-0.29, +2.18] (+1.8%)  down in 13 of 36
all  frameIntervalMs p95    90.66 ms  +0.81 [-1.96, +3.86] (+0.9%)  down in 18 of 36

The browser's own totals, ms a frame:
low  TaskDuration     35.78 ms  -0.06 [-1.12, +0.93]  down in 9 of 18
low  ScriptDuration    5.74 ms  -0.24 [-0.47, -0.04]  down in 14 of 18
low  LayoutDuration    0.18 ms  -0.00 [-0.01, +0.01]  down in 8 of 18
low  RecalcStyleDuration    2.35 ms  +0.00 [-0.09, +0.09]  down in 5 of 18
high TaskDuration     72.51 ms  +1.94 [-0.39, +4.30]  down in 5 of 18
high ScriptDuration    8.09 ms  +0.12 [-0.29, +0.53]  down in 9 of 18
high LayoutDuration    0.28 ms  +0.02 [+0.00, +0.04]  down in 5 of 18
high RecalcStyleDuration    2.82 ms  +0.14 [+0.00, +0.27]  down in 6 of 18
```

### The two lines of the limit, in that run

1. 2.0 with the savings against main c05b28971:

```
low  frameStepMs     mean    4.13 ms  +0.52 [+0.37, +0.67] (+12.6%)  down in 0 of 18
low  frameStepMs     p50     3.79 ms  +0.62 [+0.48, +0.77] (+16.4%)  down in 0 of 18
low  frameStepMs     p95     6.56 ms  +0.37 [+0.08, +0.67] (+5.6%)  down in 4 of 18
low  frameIntervalMs mean   36.49 ms  +3.12 [+1.85, +4.37] (+8.6%)  down in 4 of 18
low  frameIntervalMs p50    34.45 ms  +3.84 [+2.57, +5.11] (+11.2%)  down in 2 of 18
low  frameIntervalMs p95    57.46 ms  +6.01 [+3.52, +8.66] (+10.5%)  down in 2 of 18
high frameStepMs     mean    5.53 ms  +0.68 [+0.51, +0.85] (+12.3%)  down in 0 of 18
high frameStepMs     p50     5.16 ms  +0.68 [+0.47, +0.89] (+13.3%)  down in 1 of 18
high frameStepMs     p95     8.42 ms  +1.24 [+0.85, +1.62] (+14.8%)  down in 2 of 18
high frameIntervalMs mean   74.29 ms  +7.49 [+5.22, +10.06] (+10.1%)  down in 0 of 18
high frameIntervalMs p50    68.65 ms +10.12 [+7.71, +12.72] (+14.7%)  down in 0 of 18
high frameIntervalMs p95   123.87 ms +14.37 [+10.12, +19.36] (+11.6%)  down in 0 of 18
all  frameStepMs     mean    4.83 ms  +0.60 [+0.48, +0.72] (+12.4%)  down in 0 of 36
all  frameStepMs     p50     4.47 ms  +0.65 [+0.52, +0.78] (+14.6%)  down in 1 of 36
all  frameStepMs     p95     7.49 ms  +0.81 [+0.52, +1.09] (+10.8%)  down in 6 of 36
all  frameIntervalMs mean   55.39 ms  +5.31 [+3.84, +6.97] (+9.6%)  down in 4 of 36
all  frameIntervalMs p50    51.55 ms  +6.98 [+5.34, +8.75] (+13.5%)  down in 2 of 36
all  frameIntervalMs p95    90.66 ms +10.19 [+7.43, +13.42] (+11.2%)  down in 2 of 36
low  TaskDuration     35.78 ms  +3.07 [+1.82, +4.28]  down in 3 of 18
low  ScriptDuration    5.74 ms  +0.77 [+0.52, +1.02]  down in 2 of 18
low  LayoutDuration    0.18 ms  +0.01 [+0.00, +0.02]  down in 6 of 18
low  RecalcStyleDuration    2.35 ms  +0.07 [-0.03, +0.17]  down in 6 of 18
high TaskDuration     72.51 ms  +7.28 [+5.03, +9.84]  down in 0 of 18
high ScriptDuration    8.09 ms  +1.46 [+1.16, +1.82]  down in 0 of 18
high LayoutDuration    0.28 ms  +0.02 [+0.01, +0.04]  down in 4 of 18
high RecalcStyleDuration    2.82 ms  +0.11 [-0.00, +0.24]  down in 6 of 18
```

2. The moves alone: 2.0 with the savings against main with the same savings:

```
low  frameStepMs     mean    3.71 ms  +0.94 [+0.78, +1.09] (+25.2%)  down in 0 of 18
low  frameStepMs     p50     3.54 ms  +0.88 [+0.73, +1.02] (+24.8%)  down in 0 of 18
low  frameStepMs     p95     5.13 ms  +1.79 [+1.48, +2.16] (+35.0%)  down in 0 of 18
low  frameIntervalMs mean   36.44 ms  +3.17 [+1.91, +4.49] (+8.7%)  down in 2 of 18
low  frameIntervalMs p50    34.44 ms  +3.85 [+2.48, +5.21] (+11.2%)  down in 3 of 18
low  frameIntervalMs p95    56.48 ms  +6.99 [+4.86, +9.64] (+12.4%)  down in 0 of 18
high frameStepMs     mean    4.95 ms  +1.26 [+1.03, +1.50] (+25.5%)  down in 0 of 18
high frameStepMs     p50     4.74 ms  +1.09 [+0.87, +1.32] (+23.1%)  down in 0 of 18
high frameStepMs     p95     6.89 ms  +2.77 [+2.33, +3.26] (+40.2%)  down in 0 of 18
high frameIntervalMs mean   76.32 ms  +5.46 [+1.98, +8.88] (+7.1%)  down in 3 of 18
high frameIntervalMs p50    70.52 ms  +8.26 [+4.82, +11.50] (+11.7%)  down in 2 of 18
high frameIntervalMs p95   126.46 ms +11.78 [+4.80, +18.29] (+9.3%)  down in 2 of 18
all  frameStepMs     mean    4.33 ms  +1.10 [+0.96, +1.25] (+25.4%)  down in 0 of 36
all  frameStepMs     p50     4.14 ms  +0.99 [+0.84, +1.13] (+23.8%)  down in 0 of 36
all  frameStepMs     p95     6.01 ms  +2.28 [+1.96, +2.63] (+38.0%)  down in 0 of 36
all  frameIntervalMs mean   56.38 ms  +4.31 [+2.45, +6.20] (+7.7%)  down in 5 of 36
all  frameIntervalMs p50    52.48 ms  +6.05 [+4.18, +7.95] (+11.5%)  down in 5 of 36
all  frameIntervalMs p95    91.47 ms  +9.38 [+5.74, +13.11] (+10.3%)  down in 2 of 36
low  TaskDuration     35.72 ms  +3.13 [+1.89, +4.39]  down in 2 of 18
low  ScriptDuration    5.50 ms  +1.01 [+0.77, +1.26]  down in 0 of 18
low  LayoutDuration    0.17 ms  +0.01 [-0.00, +0.02]  down in 7 of 18
low  RecalcStyleDuration    2.35 ms  +0.07 [-0.03, +0.17]  down in 10 of 18
high TaskDuration     74.46 ms  +5.33 [+2.09, +8.66]  down in 3 of 18
high ScriptDuration    8.21 ms  +1.34 [+0.87, +1.82]  down in 2 of 18
high LayoutDuration    0.30 ms  +0.00 [-0.02, +0.03]  down in 6 of 18
high RecalcStyleDuration    2.96 ms  -0.03 [-0.19, +0.12]  down in 7 of 18
```

Every single frame of the six rounds:

| Squad | Level | Side | Frames | Script > 8.3 ms | > 16.7 ms | > 33 ms | Between > 100 ms | > 200 ms |
|---|---|---|---|---|---|---|---|---|
| auralynx | low | before | 1938 |   14 ( 0.7%) |    1 ( 0.1%) |    1 ( 0.1%) |    3 ( 0.2%) |    0 ( 0.0%) |
| auralynx | low | fourth | 1981 |    4 ( 0.2%) |    0 ( 0.0%) |    0 ( 0.0%) |    4 ( 0.2%) |    0 ( 0.0%) |
| auralynx | low | third | 1916 |   34 ( 1.8%) |    0 ( 0.0%) |    0 ( 0.0%) |    1 ( 0.1%) |    0 ( 0.0%) |
| auralynx | low | after | 1916 |    5 ( 0.3%) |    0 ( 0.0%) |    0 ( 0.0%) |    2 ( 0.1%) |    0 ( 0.0%) |
| mossloth | low | before | 2294 |   16 ( 0.7%) |    1 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |
| mossloth | low | fourth | 2233 |    3 ( 0.1%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |
| mossloth | low | third | 1973 |   49 ( 2.5%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |
| mossloth | low | after | 1966 |    8 ( 0.4%) |    1 ( 0.1%) |    0 ( 0.0%) |    4 ( 0.2%) |    0 ( 0.0%) |
| voltkit | low | before | 1813 |   37 ( 2.0%) |    1 ( 0.1%) |    0 ( 0.0%) |    2 ( 0.1%) |    0 ( 0.0%) |
| voltkit | low | fourth | 1820 |    7 ( 0.4%) |    1 ( 0.1%) |    0 ( 0.0%) |    2 ( 0.1%) |    0 ( 0.0%) |
| voltkit | low | third | 1703 |  153 ( 9.0%) |    5 ( 0.3%) |    1 ( 0.1%) |    7 ( 0.4%) |    0 ( 0.0%) |
| voltkit | low | after | 1670 |   93 ( 5.6%) |    2 ( 0.1%) |    0 ( 0.0%) |    7 ( 0.4%) |    0 ( 0.0%) |
| auralynx | high | before | 961 |   53 ( 5.5%) |    0 ( 0.0%) |    0 ( 0.0%) |  172 (17.9%) |    0 ( 0.0%) |
| auralynx | high | fourth | 925 |   14 ( 1.5%) |    0 ( 0.0%) |    0 ( 0.0%) |  173 (18.7%) |    1 ( 0.1%) |
| auralynx | high | third | 898 |  219 (24.4%) |    4 ( 0.4%) |    0 ( 0.0%) |  185 (20.6%) |    6 ( 0.7%) |
| auralynx | high | after | 894 |  115 (12.9%) |    0 ( 0.0%) |    0 ( 0.0%) |  204 (22.8%) |    3 ( 0.3%) |
| mossloth | high | before | 1114 |   41 ( 3.7%) |    0 ( 0.0%) |    0 ( 0.0%) |   75 ( 6.7%) |    0 ( 0.0%) |
| mossloth | high | fourth | 1105 |    2 ( 0.2%) |    0 ( 0.0%) |    0 ( 0.0%) |   81 ( 7.3%) |    0 ( 0.0%) |
| mossloth | high | third | 985 |  149 (15.1%) |    0 ( 0.0%) |    0 ( 0.0%) |  141 (14.3%) |    0 ( 0.0%) |
| mossloth | high | after | 947 |   58 ( 6.1%) |    1 ( 0.1%) |    0 ( 0.0%) |  162 (17.1%) |    0 ( 0.0%) |
| voltkit | high | before | 917 |  101 (11.0%) |    0 ( 0.0%) |    0 ( 0.0%) |  162 (17.7%) |    0 ( 0.0%) |
| voltkit | high | fourth | 901 |   43 ( 4.8%) |    0 ( 0.0%) |    0 ( 0.0%) |  181 (20.1%) |    0 ( 0.0%) |
| voltkit | high | third | 844 |  266 (31.5%) |    6 ( 0.7%) |    0 ( 0.0%) |  237 (28.1%) |    4 ( 0.5%) |
| voltkit | high | after | 864 |  147 (17.0%) |    0 ( 0.0%) |    0 ( 0.0%) |  223 (25.8%) |    0 ( 0.0%) |

Raw: raw/ft-four.tgz.

## A concave shape keeps its cut into triangles (8b0a736a)

Same picture: every champion's moves at High, 35,206 concave shapes drawn, 90% of them with a kept cut; at 18.2 million
points in their boxes the cover is the same as a fresh cut's, none different (frame-times/cover-spec.py). Time: next run.
