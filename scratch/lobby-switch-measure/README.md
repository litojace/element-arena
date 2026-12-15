Measuring tools for PR #1330 (Lobby fighter-switch stutter), kept on a data-only branch, never merged.
- zz-measure-switch.spec.ts: 12 switches at 4x CPU; prints per-switch frames/long tasks (TRACE=, PROFILE=, STEPS= env). Copy into tests/visual to run.
- zz-measure-parts.spec.ts, zz-layout.spec.ts, zz-inval.spec.ts, zz-element-diff.spec.ts: isolated style/layout/invalidation measurements.
- tr*.mjs, cmp.mjs, prof.mjs, tree.mjs, callers.mjs: trace/profile readers. ab.sh: before/after runner.
- ab-*.log: the before/after runs on main 4759524 quoted in the PR.
