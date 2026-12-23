# Whiteout and Overgrowth, lighter

`before-after.webp`: before (949234fb4) on the left, after on the right. Rows: Whiteout on Low at 1.7 s; Overgrowth on Low at 0.8 s and 1.7 s; Overgrowth's end on High at 3.1 s. The film hides the fighters' bodies.

Each ultimate cast once, alone, in a four-player match; ms a frame while it shows, by the cost model fitted in `claude/skills-upgrade-a-pictures`, `effect-cost/` (this container, no GPU, not a phone; fitted on Low, so High is only a comparison).

| | before | after | after, with session A's 0956342bb |
| --- | --- | --- | --- |
| Whiteout, Low | 7.2 | 6.0 | 4.7 |
| Overgrowth, Low | 14.0 | 11.5 | 8.8 |
| Whiteout, High | 16.0 | 14.0 | 11.8 |
| Overgrowth, High | 27.0 | 22.3 | 17.8 |

Covered area on Low: Whiteout 0.30 to 0.28 screens, Overgrowth 0.61 to 0.48.

`ab.spec.ts` draws the old and new functions with the same inputs; it needs that kit's `run.sh`. `fn.py` splits a `squad` run (`WHO=1`) by drawing function.
