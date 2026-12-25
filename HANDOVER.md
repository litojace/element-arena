# Signature effects: hand-over (25 Dec 2026, 08:00 UTC)

For whoever takes this over. LEAD (account 2) gives the CI slots; account 1's
LEAD merges, from heads named on issue #320. We never merge ourselves.

## Pull requests, in merge order

| PR | Branch, head | State |
| --- | --- | --- |
| #1709, #1694 | | merged |
| #1698 | `claude/legend-victories-four`, `6574ea103` | green (run 51737152310), ready, named on #320: a merge commit |
| #1712 (one-scene) | `claude/one-scene`, main merged in | draft; full run started about 08:00 UTC. Green: `ccr/ready_for_review`, name head and run on #320 (after #1698), tell LEAD. LEAD has approved its pictures, the crowd's burst too |
| polish | `claude/firebird-chest`, `09c72fea8` | approved pictures; merge one-scene in, then a PR of its own. Takes the slot after #1712 |
| #1710 | | closed, its commit is in #1712 |

## What one-scene holds

1. Only the scene worn plays; the skin's own stays out (`skins/own-scene.ts`).
2. The Wardrobe names and pictures a skin's own scene.
3. An empty still with Reduce motion (`runUp` in `skins/still-skin.ts`), its own commit.
4. The Plaza's crowd: own scenes play for you and the nearest five, settled as
   the scene starts (`settleNear` in `plaza/plaza-cosmetics.ts`,
   `tests/unit/plaza-crowd.test.ts`). Twenty winning at once, ms a frame in the
   browser without a GPU: Legendaries 14 to 28 before, 7.4 to 12.3 after; Void
   Knights 13 to 9; Goldmend 30 to 14.4 (14 before #1694). The crowd throws a
   burst instead (`skins/crowd-burst.ts`). Standing 3.3 to 4.6 (Mythicals 6 to 7).
5. Two Japanese Shop cards.

Pictures for its PR: `one-scene/` on this branch (approved by LEAD).

## Left after those

- Website skin videos: a small PR after #1698 is on main, only the skins whose
  own entrance or victory changed in #1694 and #1698, recorded once from main
  (`scripts/site-clips/skins.spec.ts`, `apps/site/tools/make-skin-clips.py`,
  docs/website.md). Nothing of 2.0.
- A pure clean-up PR: the unused parameters of `drawCollectionVictory` and
  `hasOwnFinale` in `collection-fx.ts` (about 14 call sites).
- The pets' entrances, filmed for LEAD.
- Ideas kept: the polish branch's treasure chest and lantern dragon, for a later
  shared victory.
- Nothing measured, filmed or photographed of 2.0 until "PICTURES 2.0: GO" on #320.
- Not checked on a real phone: any of it.
