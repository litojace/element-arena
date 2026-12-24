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
points in their boxes the cover is the same as a fresh cut's, none different (frame-times/cover-spec.py).

Taken back: it saves 0.04 ms a frame at Low and 0.07 at High (below), for 198 lines of code.

## One layer for an ultimate's dim and tint (f8e056693): the largest

Every ultimate, on main too, laid two layers over the whole view for about 0.75 s. They are one now. Painted over the same
frame both ways, no pixel moves more than 2 steps of 255 (raw/gap-096965e59.tgz, `veil-*.jsonl`; `veil.spec.ts`): a frame
that shows it takes 19.5 -> 13.7 ms at Low and 49 -> 34.5 ms at High. A shadow move, which only dims, costs what it did.

Live, six rounds, all on the clock (72 runs at Low, 54 at High). `before` main c05b28971, `third` main with every saving,
`after` 2.0 (096965e59) with every saving, `fourth` that and nearly all the art cuts of ART-CUTS.md at Low.
Every saving: the arc fix, Whiteout's list (2.0 only), the menu look, kept cuts, and this.

1. 2.0 with the savings against main, low:

```
low  frameStepMs     mean    4.96 ms  +1.05 [+0.72, +1.38] (+21.1%)  down in 0 of 18
low  frameStepMs     p50     4.59 ms  +0.97 [+0.66, +1.29] (+21.1%)  down in 1 of 18
low  frameStepMs     p95     7.98 ms  +1.76 [+1.21, +2.37] (+22.1%)  down in 1 of 18
low  frameIntervalMs mean   43.06 ms  +2.21 [-0.20, +4.69] (+5.1%)  down in 5 of 18
low  frameIntervalMs p50    41.02 ms  +2.37 [-0.16, +5.06] (+5.8%)  down in 5 of 18
low  frameIntervalMs p95    65.57 ms  +4.29 [+0.44, +8.62] (+6.5%)  down in 7 of 18
low  TaskDuration     42.14 ms  +2.18 [-0.24, +4.54]  down in 5 of 18
low  ScriptDuration    6.99 ms  +1.00 [+0.48, +1.51]  down in 5 of 18
low  LayoutDuration    0.23 ms  +0.01 [-0.01, +0.03]  down in 8 of 18
low  RecalcStyleDuration    3.02 ms  +0.11 [-0.13, +0.38]  down in 8 of 18
```

2. The moves alone: against main with the same savings, low:

```
low  frameStepMs     mean    4.75 ms  +1.25 [+1.10, +1.40] (+26.4%)  down in 0 of 18
low  frameStepMs     p50     4.36 ms  +1.19 [+1.02, +1.36] (+27.4%)  down in 0 of 18
low  frameStepMs     p95     7.67 ms  +2.07 [+1.77, +2.39] (+27.0%)  down in 0 of 18
low  frameIntervalMs mean   40.58 ms  +4.69 [+3.33, +6.02] (+11.6%)  down in 1 of 18
low  frameIntervalMs p50    39.07 ms  +4.32 [+2.84, +5.81] (+11.1%)  down in 3 of 18
low  frameIntervalMs p95    60.09 ms  +9.77 [+7.49, +12.11] (+16.3%)  down in 0 of 18
low  TaskDuration     39.71 ms  +4.60 [+3.27, +5.89]  down in 1 of 18
low  ScriptDuration    6.56 ms  +1.42 [+1.17, +1.65]  down in 0 of 18
low  LayoutDuration    0.22 ms  +0.02 [+0.01, +0.03]  down in 6 of 18
low  RecalcStyleDuration    2.97 ms  +0.15 [+0.03, +0.28]  down in 6 of 18
```

What the savings gave main, low:

```
low  frameStepMs     mean    4.96 ms  -0.21 [-0.45, +0.06] (-4.2%)  down in 13 of 18
low  frameStepMs     p50     4.59 ms  -0.23 [-0.46, +0.03] (-5.0%)  down in 12 of 18
low  frameStepMs     p95     7.98 ms  -0.31 [-0.81, +0.25] (-3.9%)  down in 13 of 18
low  frameIntervalMs mean   43.06 ms  -2.48 [-4.28, -0.57] (-5.8%)  down in 14 of 18
low  frameIntervalMs p50    41.02 ms  -1.96 [-3.87, -0.02] (-4.8%)  down in 12 of 18
low  frameIntervalMs p95    65.57 ms  -5.48 [-8.26, -2.11] (-8.4%)  down in 15 of 18
low  TaskDuration     42.14 ms  -2.42 [-4.18, -0.64]  down in 14 of 18
low  ScriptDuration    6.99 ms  -0.43 [-0.80, -0.04]  down in 13 of 18
low  LayoutDuration    0.23 ms  -0.01 [-0.03, +0.01]  down in 12 of 18
low  RecalcStyleDuration    3.02 ms  -0.05 [-0.24, +0.17]  down in 12 of 18
```

The art cuts at Low, low:

```
low  frameStepMs     mean    6.00 ms  -0.31 [-0.63, -0.01] (-5.2%)  down in 12 of 18
low  frameStepMs     p50     5.56 ms  -0.27 [-0.55, +0.00] (-4.9%)  down in 12 of 18
low  frameStepMs     p95     9.74 ms  -0.63 [-1.26, -0.03] (-6.5%)  down in 11 of 18
low  frameIntervalMs mean   45.28 ms  -4.27 [-6.42, -2.32] (-9.4%)  down in 13 of 18
low  frameIntervalMs p50    43.39 ms  -4.23 [-6.21, -2.38] (-9.7%)  down in 14 of 18
low  frameIntervalMs p95    69.87 ms  -7.12 [-10.97, -3.52] (-10.2%)  down in 14 of 18
low  TaskDuration     44.32 ms  -4.18 [-6.19, -2.19]  down in 13 of 18
low  ScriptDuration    7.98 ms  -0.50 [-0.97, -0.03]  down in 12 of 18
low  LayoutDuration    0.24 ms  -0.02 [-0.05, -0.00]  down in 12 of 18
low  RecalcStyleDuration    3.13 ms  -0.19 [-0.42, +0.01]  down in 12 of 18
```

2.0 with the savings and the art cuts against main, low:

```
low  frameStepMs     mean    4.96 ms  +0.73 [+0.50, +0.98] (+14.8%)  down in 2 of 18
low  frameStepMs     p50     4.59 ms  +0.69 [+0.48, +0.92] (+15.1%)  down in 1 of 18
low  frameStepMs     p95     7.98 ms  +1.13 [+0.59, +1.69] (+14.1%)  down in 3 of 18
low  frameIntervalMs mean   43.06 ms  -2.06 [-3.78, -0.25] (-4.8%)  down in 14 of 18
low  frameIntervalMs p50    41.02 ms  -1.86 [-4.01, +0.31] (-4.5%)  down in 11 of 18
low  frameIntervalMs p95    65.57 ms  -2.82 [-5.19, -0.18] (-4.3%)  down in 13 of 18
low  TaskDuration     42.14 ms  -1.99 [-3.59, -0.27]  down in 14 of 18
low  ScriptDuration    6.99 ms  +0.50 [+0.16, +0.84]  down in 3 of 18
low  LayoutDuration    0.23 ms  -0.01 [-0.03, +0.00]  down in 12 of 18
low  RecalcStyleDuration    3.02 ms  -0.08 [-0.26, +0.10]  down in 11 of 18
```

| Squad | Level | Side | Frames | Script > 8.3 ms | > 16.7 ms | > 33 ms | Between > 100 ms | > 200 ms |
|---|---|---|---|---|---|---|---|---|
| auralynx | low | before | 1692 |   42 ( 2.5%) |    0 ( 0.0%) |    0 ( 0.0%) |    5 ( 0.3%) |    0 ( 0.0%) |
| auralynx | low | third | 1744 |   31 ( 1.8%) |    1 ( 0.1%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |
| auralynx | low | after | 1598 |  158 ( 9.9%) |    0 ( 0.0%) |    0 ( 0.0%) |    1 ( 0.1%) |    0 ( 0.0%) |
| auralynx | low | fourth | 1711 |  135 ( 7.9%) |    1 ( 0.1%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |
| mossloth | low | before | 1917 |   67 ( 3.5%) |    1 ( 0.1%) |    1 ( 0.1%) |    2 ( 0.1%) |    0 ( 0.0%) |
| mossloth | low | third | 2015 |   55 ( 2.7%) |    0 ( 0.0%) |    0 ( 0.0%) |    2 ( 0.1%) |    0 ( 0.0%) |
| mossloth | low | after | 1677 |  180 (10.7%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |
| mossloth | low | fourth | 1953 |  100 ( 5.1%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |    0 ( 0.0%) |
| voltkit | low | before | 1529 |  102 ( 6.7%) |    0 ( 0.0%) |    0 ( 0.0%) |    1 ( 0.1%) |    0 ( 0.0%) |
| voltkit | low | third | 1680 |  100 ( 6.0%) |    1 ( 0.1%) |    0 ( 0.0%) |    2 ( 0.1%) |    0 ( 0.0%) |
| voltkit | low | after | 1572 |  243 (15.5%) |    7 ( 0.4%) |    0 ( 0.0%) |   12 ( 0.8%) |    0 ( 0.0%) |
| voltkit | low | fourth | 1698 |  197 (11.6%) |    4 ( 0.2%) |    0 ( 0.0%) |    2 ( 0.1%) |    0 ( 0.0%) |

1. 2.0 with the savings against main, high:

```
high frameStepMs     mean    6.39 ms  +1.05 [+0.89, +1.21] (+16.5%)  down in 0 of 18
high frameStepMs     p50     5.94 ms  +1.02 [+0.84, +1.21] (+17.2%)  down in 0 of 18
high frameStepMs     p95    10.09 ms  +2.03 [+1.58, +2.48] (+20.1%)  down in 0 of 18
high frameIntervalMs mean   83.11 ms  +0.51 [-1.65, +2.47] (+0.6%)  down in 8 of 18
high frameIntervalMs p50    77.01 ms  +2.41 [+0.46, +4.43] (+3.1%)  down in 5 of 18
high frameIntervalMs p95   136.89 ms  +0.13 [-6.47, +6.83] (+0.1%)  down in 9 of 18
high TaskDuration     81.00 ms  +0.46 [-1.66, +2.36]  down in 8 of 18
high ScriptDuration    9.50 ms  +0.74 [+0.48, +0.99]  down in 1 of 18
high LayoutDuration    0.34 ms  -0.01 [-0.02, +0.00]  down in 12 of 18
high RecalcStyleDuration    3.28 ms  -0.06 [-0.15, +0.04]  down in 11 of 18
```

2. The moves alone: against main with the same savings, high:

```
high frameStepMs     mean    6.22 ms  +1.23 [+1.11, +1.34] (+19.7%)  down in 0 of 18
high frameStepMs     p50     5.79 ms  +1.18 [+1.04, +1.31] (+20.3%)  down in 0 of 18
high frameStepMs     p95     9.72 ms  +2.41 [+1.96, +2.88] (+24.7%)  down in 0 of 18
high frameIntervalMs mean   78.35 ms  +5.28 [+4.00, +6.41] (+6.7%)  down in 1 of 18
high frameIntervalMs p50    74.98 ms  +4.43 [+2.99, +5.79] (+5.9%)  down in 3 of 18
high frameIntervalMs p95   121.25 ms +15.78 [+11.53, +20.11] (+13.0%)  down in 1 of 18
high TaskDuration     76.34 ms  +5.11 [+3.84, +6.21]  down in 1 of 18
high ScriptDuration    8.95 ms  +1.29 [+1.13, +1.45]  down in 0 of 18
high LayoutDuration    0.33 ms  +0.00 [-0.00, +0.01]  down in 7 of 18
high RecalcStyleDuration    3.26 ms  -0.03 [-0.10, +0.03]  down in 12 of 18
```

What the savings gave main, high:

```
high frameStepMs     mean    6.39 ms  -0.17 [-0.34, +0.00] (-2.7%)  down in 12 of 18
high frameStepMs     p50     5.94 ms  -0.16 [-0.33, +0.02] (-2.6%)  down in 10 of 18
high frameStepMs     p95    10.09 ms  -0.37 [-0.69, -0.06] (-3.7%)  down in 10 of 18
high frameIntervalMs mean   83.11 ms  -4.77 [-6.23, -3.21] (-5.7%)  down in 17 of 18
high frameIntervalMs p50    77.01 ms  -2.02 [-3.65, -0.28] (-2.6%)  down in 13 of 18
high frameIntervalMs p95   136.89 ms -15.64 [-20.17, -11.47] (-11.4%)  down in 18 of 18
high TaskDuration     81.00 ms  -4.65 [-6.09, -3.20]  down in 17 of 18
high ScriptDuration    9.50 ms  -0.56 [-0.77, -0.34]  down in 15 of 18
high LayoutDuration    0.34 ms  -0.01 [-0.03, -0.00]  down in 13 of 18
high RecalcStyleDuration    3.28 ms  -0.02 [-0.12, +0.08]  down in 8 of 18
```

| Squad | Level | Side | Frames | Script > 8.3 ms | > 16.7 ms | > 33 ms | Between > 100 ms | > 200 ms |
|---|---|---|---|---|---|---|---|---|
| auralynx | high | before | 861 |  115 (13.4%) |    0 ( 0.0%) |    0 ( 0.0%) |  200 (23.2%) |    0 ( 0.0%) |
| auralynx | high | third | 929 |  101 (10.9%) |    0 ( 0.0%) |    0 ( 0.0%) |  168 (18.1%) |    0 ( 0.0%) |
| auralynx | high | after | 892 |  239 (26.8%) |    2 ( 0.2%) |    0 ( 0.0%) |  211 (23.7%) |    2 ( 0.2%) |
| mossloth | high | before | 1006 |   96 ( 9.5%) |    1 ( 0.1%) |    0 ( 0.0%) |  129 (12.8%) |    0 ( 0.0%) |
| mossloth | high | third | 1054 |  101 ( 9.6%) |    0 ( 0.0%) |    0 ( 0.0%) |   67 ( 6.4%) |    0 ( 0.0%) |
| mossloth | high | after | 970 |  197 (20.3%) |    0 ( 0.0%) |    0 ( 0.0%) |  134 (13.8%) |    0 ( 0.0%) |
| voltkit | high | before | 808 |  233 (28.8%) |    1 ( 0.1%) |    0 ( 0.0%) |  256 (31.7%) |    4 ( 0.5%) |
| voltkit | high | third | 855 |  216 (25.3%) |    0 ( 0.0%) |    0 ( 0.0%) |  197 (23.0%) |    0 ( 0.0%) |
| voltkit | high | after | 797 |  329 (41.3%) |   13 ( 1.6%) |    0 ( 0.0%) |  259 (32.5%) |    8 ( 1.0%) |


## Kept cuts, at every level

Every champion's casts, each kept cut held against a fresh one at 576 points a shape (`cover-spec.py`): shapes drawn, points
compared, points that differ. Raw: raw/cover.tgz.

| Level | Motion | Shapes | Points | Differ |
|---|---|---|---|---|
| High | full | 35,206 | 18,188,352 | 0 |
| Low | full | 44,565 | 23,054,976 | 0 |
| Low | reduced | 46,180 | 23,935,104 | 0 |
| High | reduced | 27,401 | 14,242,176 | 0 |

One budget check failed in the last row: Wombolder's skill 2 "never seen". It fails the same way in one run of two on
096965e59, without any saving: the move is short, and the slow painter samples few of its frames.

## What the small savings take off the processor

`saved-by.py`, profiles of 096965e59 without the savings and with them (raw/small.txz: two squads, three runs, 12 a side),
ms a frame, with everything the functions call. A profile slows everything down a little: read the change.

```
low  cutting concave shapes (earcut, kept cuts)   own 0.095 -> 0.052   with callees 0.108 -> 0.065   (runs [0.1  0.12 0.1  0.14 0.09 0.1 ] -> [0.1  0.05 0.09 0.05 0.04 0.07])
low  writing vertices (quads, lists)              own 0.826 -> 0.717   with callees 1.185 -> 0.999   (runs [1.38 1.38 0.91 1.2  1.05 1.19] -> [1.14 1.   1.07 0.95 0.83 1.01])
low  Whiteout                                     own 0.001 -> 0.000   with callees 0.002 -> 0.001   (runs [0.   0.01 0.   0.   0.   0.  ] -> [0.   0.   0.01 0.   0.   0.  ])
low  a snapshot looks for a menu                  own 0.184 -> 0.156   with callees 2.085 -> 1.889   (runs [2.53 2.4  1.52 2.41 1.85 1.8 ] -> [2.2  2.09 2.02 1.92 1.45 1.65])
low  collector                                    own 0.119 -> 0.095   with callees 0.119 -> 0.095   (runs [0.18 0.12 0.08 0.12 0.1  0.12] -> [0.12 0.1  0.1  0.09 0.08 0.09])
high cutting concave shapes (earcut, kept cuts)   own 0.113 -> 0.052   with callees 0.133 -> 0.065   (runs [0.11 0.15 0.13 0.12 0.13 0.15] -> [0.1  0.08 0.09 0.04 0.04 0.03])
high writing vertices (quads, lists)              own 1.078 -> 0.976   with callees 1.501 -> 1.322   (runs [1.62 1.76 1.67 1.29 1.28 1.39] -> [1.56 1.56 1.54 1.15 0.94 1.2 ])
high Whiteout                                     own 0.000 -> 0.002   with callees 0.001 -> 0.002   (runs [0. 0. 0. 0. 0. 0.] -> [0. 0. 0. 0. 0. 0.])
high a snapshot looks for a menu                  own 0.303 -> 0.288   with callees 3.725 -> 3.302   (runs [3.69 4.87 4.18 3.27 2.99 3.35] -> [3.92 3.96 3.75 2.79 2.35 3.04])
high collector                                    own 0.243 -> 0.145   with callees 0.243 -> 0.145   (runs [0.21 0.29 0.49 0.14 0.15 0.18] -> [0.15 0.18 0.19 0.11 0.11 0.12])
```

Kept: one quad writer (127539bb5), the menu look (6f7332ad3), Whiteout's list (c29e0ee36: nobody plays it in these squads).

## The slow frames of the Voltkit squad

Script over 16.7 ms, all rounds with the one layer: in the first 3.6 s of the sample, and after (`first-seconds.py`):

```
low  before  6 runs, first 3.6 s:   389 frames  p50  5.90  p95  9.56  over 14 ms   3  over 16.7   0
low  before  6 runs, after 3.6 s:  1140 frames  p50  4.90  p95  8.50  over 14 ms   0  over 16.7   0
low  third   6 runs, first 3.6 s:   408 frames  p50  5.70  p95 10.40  over 14 ms   2  over 16.7   1
low  third   6 runs, after 3.6 s:  1272 frames  p50  4.40  p95  8.00  over 14 ms   0  over 16.7   0
low  after   6 runs, first 3.6 s:   348 frames  p50  7.60  p95 13.10  over 14 ms  12  over 16.7   7
low  after   6 runs, after 3.6 s:  1224 frames  p50  5.20  p95  9.10  over 14 ms   1  over 16.7   0
high before  6 runs, first 3.6 s:   191 frames  p50  8.20  p95 11.50  over 14 ms   1  over 16.7   1
high before  6 runs, after 3.6 s:   617 frames  p50  6.50  p95 10.92  over 14 ms   2  over 16.7   0
high third   6 runs, first 3.6 s:   195 frames  p50  8.10  p95 11.50  over 14 ms   4  over 16.7   0
high third   6 runs, after 3.6 s:   660 frames  p50  6.20  p95 10.21  over 14 ms   1  over 16.7   0
high after   6 runs, first 3.6 s:   166 frames  p50 11.20  p95 17.05  over 14 ms  33  over 16.7  12
high after   6 runs, after 3.6 s:   631 frames  p50  7.30  p95 12.10  over 14 ms   3  over 16.7   1
```

With every move rehearsed twice behind the loading screen (`after`; `third` is the same build with one): no better, dropped.

```
low  before  6 runs, first 3.6 s:   440 frames  p50  5.00  p95  8.30  over 14 ms   2  over 16.7   2
low  before  6 runs, after 3.6 s:  1448 frames  p50  3.70  p95  6.50  over 14 ms   0  over 16.7   0
low  third   6 runs, first 3.6 s:   411 frames  p50  6.30  p95 10.35  over 14 ms   3  over 16.7   3
low  third   6 runs, after 3.6 s:  1458 frames  p50  4.20  p95  7.40  over 14 ms   0  over 16.7   0
low  after   6 runs, first 3.6 s:   395 frames  p50  6.60  p95 11.00  over 14 ms   6  over 16.7   1
low  after   6 runs, after 3.6 s:  1387 frames  p50  4.50  p95  7.90  over 14 ms   0  over 16.7   0
high before  6 runs, first 3.6 s:   214 frames  p50  6.70  p95 11.17  over 14 ms   2  over 16.7   1
high before  6 runs, after 3.6 s:   705 frames  p50  5.50  p95  9.28  over 14 ms   0  over 16.7   0
high third   6 runs, first 3.6 s:   188 frames  p50  9.75  p95 14.90  over 14 ms  16  over 16.7   3
high third   6 runs, after 3.6 s:   700 frames  p50  6.30  p95 10.71  over 14 ms   6  over 16.7   0
high after   6 runs, first 3.6 s:   188 frames  p50  9.60  p95 15.26  over 14 ms  19  over 16.7   5
high after   6 runs, after 3.6 s:   708 frames  p50  6.20  p95 10.40  over 14 ms   5  over 16.7   1
```

Vertices a frame in the stepped fight, by second (High): main 62, 73, 55, 64, 71, 51 thousand; 2.0 79, 126, 46, 72, 96, 51.
In the fullest second Riptide has about 40 of the 126. The profiles (raw/hitch.txz) show no build, load or first paint.

## One layer and two, on other courts

Neon Rooftop and Frostbite Lake, Riptide Wave with Kraken Grasp and Sunfire Pillar with Crystal Cage at once, 48 frames each,
High and Low: no pixel more than 2 steps of 255 apart (raw/overlap-rows.jsonl, one-layer.png). With Reduce motion neither
is shown, before or now.
