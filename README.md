# Trial of version 1.1 (data only, never merged)

`auras-after-1617.patch`: for `claude/shop-auras` once main holds #1617. Apply it with `git apply` after the merge; it changes tests only.

`report-2026-12-23.md`: what the trial found.

## `1592-settled/`: #1592 once main holds #1611

Three files as they should end up, made from #1592 at 86e1fa610 and #1611 at 826c15a32. `changes.patch` is for reading: it shows what was changed by hand after git's own merge.

1. Merge main into the #1592 branch. `rig.ts` and `plaza-cosmetics.ts` conflict; `still-piece.ts` doesn't, but no longer compiles.
2. If neither side has changed these files since those two heads, copy them: `rig.ts` to `apps/client/src/animation/`, `plaza-cosmetics.ts` to `apps/client/src/plaza/`, `still-piece.ts` to `apps/client/src/skins/`. If one has, make the same edits by hand from `changes.patch`, or the newer change is lost.
3. `docs/network-performance.md` conflicts too once #1617 or #1620 is in: keep every section, and number #1592's last (33 when both are in). Change its mentions in `CLAUDE.md` and the code.
4. Run the typecheck, the unit tests and `tests/visual/still-cosmetics.spec.ts`, and look at Rockslide Flex with Reduce motion in a match: the fighter stands on the pile, which holds still and fades out.
