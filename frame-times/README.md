# Frame times: main against the joined moves (23 Dec 2026)

- `frame-times.sh BEFORE_TREE AFTER_TREE OUT [RUNS] [LEVELS] [SQUADS...]`, then `frame-times.py OUT`. Each tree needs its own `node_modules`; keep the machine idle.
- Squads: `voltkit,cindrake,tidefin,lumoth` and `auralynx,mystowl,glacelle,tidefin`; `pvp4` of `tests/visual/battle-performance.spec.ts`, 12 s, `PERF_GPU=1`. All four cast the same slot every 45 ticks. `PERF_SETTLE_SECONDS=14` starts the sample after 14 s of fight (default 4).
- `perf-prof.sh TREE PORT HEROES LEVEL NAME` takes a CPU profile of that fight (`PROF_BY=1`: vertices by the function that drew them). It and the readers below hold this session's folder in `S=` / `D=`: change that line.
- `slowby.py .08 28 s1-mn s2-mn s3-mn -- s1-sk s2-sk s3-sk`: the slowest 8% of frames, by the effect that made the work. `bytime.py`: the same by quarter of the sample.

`runs/`: every run's own numbers, `before` / `after`, level, squad, run.

| File | before | after |
| --- | --- | --- |
| ft-final | main 20cbd7ecf | b76f02948, 10 rounds |
| ft-light | main 20cbd7ecf | b76f02948 + Low lightening (`voltkit-lighter.patch` for all but floor-edge.ts, then `lighter.py`), 6 rounds; merges ran beside the first |
| ft-ab | b76f02948 | the same + Low lightening, 6 rounds |
| ft-warm | main 20cbd7ecf | b76f02948 + Low lightening, sample after 14 s, 6 rounds |

`profiles/`: Low, Voltkit squad, 24 s, 0.1 ms sampling; `mn` main 20cbd7ecf, `sk` b76f02948 + Low lightening. gunzip into the folder `D=` names.
