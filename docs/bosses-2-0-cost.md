# Bosses 2.0: what a fight costs a frame

The new bodies and the new attacks together, against today's game (23 Dec
2026). Bodies: `claude/bosses-2-0` at d05bbf05e. Attacks:
`claude/boss-skills-2-0`. Nightfall, Dream Tide, Flame Ring and Twin Slam were
made lighter and timed again at 5d0169853, the others at 5dded5371 to
0062724f5.

One recorded fight is played in two browsers in lockstep, today's and 2.0's,
twice, and each frame's drawing is timed. The percentage is the middle of the
frame-by-frame differences. "Heaviest second" compares the costliest second of
each. Today's game against itself came out 0.1% apart.

Heat Mark and Mirror Charge were drawn lighter after that (6b0a41354), so
their rows are a little high.

**How far to trust it:** this machine has no graphics chip and draws every
pixel on its processor, at 844 × 390 and one pixel to a pixel. Only the two of
a pair can be compared, not milliseconds with a phone's, nor one row with
another: the four at 5d0169853 ran when it was over twice as fast. Nightfall
and Dream Tide at Low with one raider are the middle of three runs (+3.9% to
+4.3%, and +4.8% to +5.4%). No real phone was measured. Medium was timed for the attacks alone,
by the boss skills session.

## Low

| Boss                        | Attack                   | One raider: today → 2.0 (ms) |       | Heaviest second | Four raiders: today → 2.0 (ms) |       | Heaviest second | Memory, one raider (MB) |
| --------------------------- | ------------------------ | ---------------------------- | ----- | --------------- | ------------------------------ | ----- | --------------- | ----------------------- |
| Cragmuff                    | Ground Slam              | 32.2 → 32.2                  | +0.5% | -0%             | 146.6 → 144.0                  | -1.1% | +3%             | 24.5 → 25.4             |
| Cragmuff, Ascendant         | Twin Slam                | 12.1 → 11.8                  | -4.0% | -6%             | –                              | –     | –               | 25.1 → 26               |
| Tidelotl                    | Dive                     | 22.8 → 23.4                  | +1.6% | +5%             | 142.7 → 143.1                  | -0.7% | +4%             | 29.8 → 33.7             |
| Inkpurr                     | Mirror Split             | 27.8 → 27.5                  | -0.6% | -11%            | 147.3 → 150.4                  | +1.5% | +3%             | 25.8 → 27.3             |
| Inkpurr                     | The next chapter         | 33.4 → 34.4                  | +2.9% | +5%             | –                              | –     | –               | 25.8 → 27.3             |
| Inkpurr                     | Grasping Hands           | –                            | –     | –               | –                              | –     | –               | –                       |
| Inkpurr, Ascendant          | Nightfall                | 17.4 → 18.9                  | +4.3% | +3%             | 59.5 → 62.4                    | +3.3% | +2%             | 25.8 → 27.3             |
| Snoozaku                    | Thunder Snore            | 30.9 → 29.4                  | -4.7% | -11%            | 154.4 → 152.9                  | -2.3% | -1%             | 29.2 → 27.7             |
| Snoozaku, Ascendant         | Dream Tide               | 10.3 → 10.7                  | +4.9% | +2%             | 58.4 → 59.1                    | +1.7% | +2%             | 28.3 → 26.8             |
| Prismell                    | Carry the light          | 26.0 → 26.9                  | +4.0% | -3%             | 170.8 → 172.4                  | +1.2% | +1%             | 25.3 → 24.8             |
| Prismell, Ascendant         | Umbral Prism             | 29.0 → 28.5                  | -2.2% | -8%             | 165.2 → 162.3                  | -1.7% | -2%             | 25.3 → 24.8             |
| Lumiwick                    | Flame Ring               | 8.9 → 8.7                    | -3.2% | -6%             | 61.6 → 59.5                    | -2.7% | -4%             | 24.8 → 25.6             |
| Lumiwick                    | Heat Mark                | 28.8 → 29.4                  | +0.3% | -2%             | 28.9 → 28.8                    | -1.0% | -1%             | 24.8 → 25.6             |
| Lumiwick, Ascendant         | Bound Wicks, three bowls | 32.5 → 31.2                  | -2.6% | -9%             | 33.8 → 33.5                    | -0.3% | -1%             | 24.7 → 25.5             |
| Fizz and Crackle            | Link beam                | 21.7 → 21.9                  | +0.9% | -9%             | 143.2 → 143.3                  | +0.4% | -2%             | 21.9 → 22.3             |
| Fizz and Crackle, Ascendant | Mirror Charge            | 30.1 → 29.2                  | -1.2% | -4%             | 115.3 → 112.7                  | -3.1% | -2%             | 21.9 → 22.3             |

## High

| Boss                        | Attack                   | One raider: today → 2.0 (ms) |        | Heaviest second | Four raiders: today → 2.0 (ms) |       | Heaviest second | Memory, one raider (MB) |
| --------------------------- | ------------------------ | ---------------------------- | ------ | --------------- | ------------------------------ | ----- | --------------- | ----------------------- |
| Cragmuff                    | Ground Slam              | 33.1 → 35.7                  | +4.7%  | +8%             | 164.5 → 168.6                  | +1.5% | +4%             | 24.5 → 28.8             |
| Cragmuff, Ascendant         | Twin Slam                | 11.4 → 11.6                  | +1.3%  | +1%             | –                              | –     | –               | 25.1 → 29.8             |
| Tidelotl                    | Dive                     | 25.0 → 26.0                  | +3.1%  | +12%            | 154.3 → 153.4                  | -0.6% | -2%             | 29.8 → 49.6             |
| Inkpurr                     | Mirror Split             | 29.4 → 29.1                  | -0.6%  | -8%             | 156.5 → 164.6                  | +4.1% | +3%             | 25.8 → 31.9             |
| Inkpurr                     | The next chapter         | 25.5 → 26.8                  | +3.8%  | +11%            | –                              | –     | –               | 25.8 → 31.9             |
| Inkpurr                     | Grasping Hands           | 39.1 → 31.7                  | -14.8% | -21%            | 180.2 → 182.8                  | +0.8% | -2%             | 25.8 → 31.9             |
| Inkpurr, Ascendant          | Nightfall                | 17.4 → 18.8                  | +5.3%  | +1%             | 72.3 → 78.3                    | +6.8% | +7%             | 25.8 → 31.9             |
| Snoozaku                    | Thunder Snore            | 33.9 → 33.1                  | -1.4%  | -5%             | 169.8 → 176.7                  | +4.7% | +4%             | 29.2 → 29.8             |
| Snoozaku, Ascendant         | Dream Tide               | 11.1 → 11.9                  | +8.0%  | +6%             | 75.9 → 79.3                    | +4.2% | +5%             | 28.3 → 28.9             |
| Prismell                    | Carry the light          | 26.7 → 27.9                  | +5.7%  | +3%             | 246.8 → 251.8                  | +1.8% | -2%             | 25.3 → 25.6             |
| Prismell, Ascendant         | Umbral Prism             | 32.4 → 30.8                  | -3.7%  | -6%             | 232.7 → 240.9                  | +3.6% | +2%             | 25.3 → 25.6             |
| Lumiwick                    | Flame Ring               | 9.5 → 10.1                   | +4.0%  | +2%             | 74.0 → 76.6                    | +2.7% | +3%             | 24.8 → 29.3             |
| Lumiwick                    | Heat Mark                | 27.3 → 27.1                  | -1.0%  | -1%             | 30.4 → 31.2                    | +0.6% | -2%             | 24.8 → 29.3             |
| Lumiwick, Ascendant         | Bound Wicks, three bowls | 33.0 → 33.7                  | +1.0%  | -4%             | 30.4 → 31.4                    | +2.3% | +7%             | 24.7 → 29.3             |
| Fizz and Crackle            | Link beam                | 19.4 → 20.0                  | +3.0%  | +2%             | 176.9 → 177.4                  | -0.4% | +1%             | 21.9 → 24               |
| Fizz and Crackle, Ascendant | Mirror Charge            | 30.6 → 30.4                  | +0.0%  | +1%             | 143.4 → 144.0                  | +0.0% | +3%             | 21.9 → 24               |

## Where the extra comes from

The three heaviest cases at 0062724f5, before their attacks were made lighter,
with only one of the two new:

| Attack, one raider | Only the bodies new | Only the attacks new | Both   |
| ------------------ | ------------------- | -------------------- | ------ |
| Dream Tide, Low    | -0.4%               | +6.4%                | +8.1%  |
| Nightfall, Low     | -0.6%               | +6.7%                | +7.7%  |
| Flame Ring, High   | -0.1%               | +9.3%                | +11.6% |

"–": not recorded with that many raiders, or not timed at that level. The
raw numbers are in `final-5/fights.jsonl` on `claude/bosses-2-0-pictures`.
