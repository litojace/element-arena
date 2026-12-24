# Overgrowth, a little lighter: waiting for a yes

`before-after.webp`: the same moment (1.6 s after the cast) on High and Low, real size and 4x.
`overgrowth-lighter.patch` applies on claude/moves-2-0 at f4da058d6.

- The hedge: each clump loses its three undermost leaves. About a tenth of each was seen;
  the shade behind them takes a tone between theirs and its own.
- The bed: 10 faint patches of turf where there were 16.

Model cost (11.5 ms a million pixels covered, 39 and 28 a million pixels of edge across and
down; not times on a phone), averaged over its five dearest sampled frames, one in six:

| Level | Before | After |
| --- | --- | --- |
| High | 25.7 | 22.6 |
| Low | 13.2 | 11.4 |

The dearest second of any move, same model, from the table of 18's raw data (that data's
own numbers for Overgrowth, before this patch: 24.6 and 11.9):

| Level | main | claude/moves-2-0 at c33b068ae |
| --- | --- | --- |
| High | Pyranda's ultimate, 31.6 | Glacelle's ultimate, 25.5 |
| Low | Pyranda's ultimate, 12.7 | Overgrowth, 11.9 |
