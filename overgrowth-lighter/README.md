# Overgrowth, a little lighter (approved 24 Dec, UTC)

`before-after.webp`: the same moment (1.6 s after the cast) on High and Low, real size and 4x.
`overgrowth-lighter.patch` applies on claude/moves-2-0 at f4da058d6.

- The hedge: each clump loses its three undermost leaves. About a tenth of each was seen;
  the shade behind them takes a tone between theirs and its own.
- The bed: 10 faint patches of turf where there were 16.

Model cost (11.5 ms a million pixels covered, 39 and 28 a million pixels of edge across and
down; not times on a phone), averaged over its five dearest sampled frames, one in six:

| Level | Before | After |
| ----- | ------ | ----- |
| High  | 25.7   | 22.6  |
| Low   | 13.2   | 11.4  |

Against every other move, same model, from the table of 18's raw data. Overgrowth there is
as it was before this patch. (An earlier version of this page called the mean of a move's
30 dearest samples its "dearest second"; the samples are three frames apart, so it wasn't.)

| Level |                    | Dearest move on main     | Overgrowth before |
| ----- | ------------------ | ------------------------ | ----------------- |
| High  | dearest second     | Pyranda's ultimate, 52.9 | 25.9              |
| High  | mean over the film | Pyranda's ultimate, 24.8 | 19.0              |
| Low   | dearest second     | Pyranda's ultimate, 20.6 | 13.2              |
| Low   | mean over the film | Pyranda's ultimate, 10.3 | 8.9               |

With the patch, on High: dearest second 22.6, mean 16.5.
