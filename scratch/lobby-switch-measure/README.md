Measuring tools for PR #1330 (Lobby fighter-switch stutter), kept on a data-only branch, never merged.
- zz-measure-switch.spec.ts: 12 switches at 4x CPU; prints per-switch frames/long tasks (TRACE=, PROFILE=, STEPS= env). Copy into tests/visual to run.
- zz-measure-parts.spec.ts, zz-layout.spec.ts, zz-inval.spec.ts, zz-element-diff.spec.ts: isolated style/layout/invalidation measurements.
- tr*.mjs, cmp.mjs, prof.mjs, tree.mjs, callers.mjs: trace/profile readers. ab.sh: before/after runner.
- ab-*.log: the before/after runs on main 4759524 quoted in the PR.
- zz-heavy.spec.ts, zz-heavy-prof.spec.ts, zz-plaza-prof.spec.ts: Lobby/Plaza idle with Goldmend III / Void Knight III + Mythic pet at 4x (SKIN=, NOPET=, NOSKIN=, DENSTILL=, NORING=). NORING needs a temporary `if ((globalThis as any).__noRing) return;` at the top of backHalo (goldmend-fx.ts) and runeSeal (skin-fx.ts). Results (main 5821882): Lobby Goldmend III ring on/off p50 117/100 ms, script 1161/967 ms per 80 frames.
