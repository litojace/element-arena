# Signature effects: hand-over (25 Dec 2026, 10:35 UTC)

For whoever takes this over. LEAD (account 2) gives the CI slots; account 1's
LEAD merges, from heads named on issue #320. We never merge ourselves.

## Pull requests, in merge order

| PR | Branch, head | State |
| --- | --- | --- |
| #1709, #1694, #1698 | | merged |
| #1712 (one-scene) | `claude/one-scene`, `0b5f5a7d2` | draft; full run 51763063123. Green: `ccr/ready_for_review`, name head and run on #320, tell LEAD. A red "ms a panel" in `story-comic-bubbles` is a slow runner (#1717 mends that test), not ours |
| #1719 (website loops) | `claude/site-skin-clips`, `538406479` | FAST; LEAD has approved it: name the head on #320 when verify and visual-touched are green |
| skin rarity word | `claude/skin-rarity-word` | FAST; name on #320 when verify is green |
| polish | `claude/firebird-chest`, `d42897ec7` | one-scene and main merged in, all tests pass. Opens as its own PR in the slot right after #1712 merges |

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

## The four Mythical scenes: why each has its size

For the "Skin Mythic" session (`claude/mythic-scenes`). Files:
`apps/client/src/skins/mythic-moments/`. `reach` is in effect units: `w` and `h`
of the room it takes, `feet` how far down it the feet stand. For scale, two
fighters side by side stand about 157 units apart.

| Scene | Size now | Why | Held by |
| --- | --- | --- | --- |
| `void-gate.ts` | `reach` 140 x 124, drawn at `SIZE` 0.86, `BACK` -9 | shrunk so there is air under the health bar, and a step back so the knight's own ring stays seen | `mythic-moments.test.ts`: under the name and the bar; leaves the ring's front clear |
| `void-sword.ts` | 246 x 136, `SIZE` 0.9, `AT` 78 to one side, `TOP` -107 | beside the winner, clear of their ring, its portal just under the bar | the same two |
| `moon-jar.ts` | 168 x 132, 52 to each side, 102 tall | tall enough to hold every champion, inside their own ring; its pieces fade within 80 units so none reaches the next fighter | the two above, "pieces fade before they reach the next fighter", "hides the champion only while the jar is shut" |
| `mended-plate.ts` | 252 x 136, plate of radius 54 | stands on its rim on the floor behind the winner, its top under the bar, whatever the champion's height | the first two |

- **Height is the hard limit**, not width: `CEILING` in `legend-victories/index.ts`, 116 units above the floor
  (nothing over the name or the bar). To look grander, go wide, as the
  Legendary scenes do (the ship, the winged sun), or add depth and movement.
- **Width:** `own-scene.test.ts` holds a scene inside its own `reach`, and
  with 4 px of air on the Lobby's canvas. A bigger scene needs a bigger
  `reach`; the Shop and the Wardrobe zoom out by it.
- **After any change of a drawing:** `npx tsx scripts/effect-spread/write.ts`,
  then Prettier on `effect-spreads.ts` (`effect-spread.test.ts`). The Lobby's
  menu and INVITE make way by that table (`STAGE_ASIDE_ALL=1` with
  `lobby-stage-aside.spec.ts`).
- **Cost:** 20 at once in the Plaza, whole near you only (table above). On
  main before #1694 the Goldmends took 14 ms; with #1712, 14.4. `plain` is the
  lighter drawing for Low and a crowd.
- **The polish branch** (`claude/firebird-chest`) changes `moon-jar.ts` and
  `mythic-moments.test.ts` (gold and glaze stay on the jar, its foot follows
  it): merge it in, or start from it.

## Left after those

- Website skin videos: under way on `claude/site-skin-clips`, 42 Legendary
  loops (Nova Vanguard and Sky Pirates on 18 champions, one figure of six other
  sets). The Mythical loops play the ultimate, so the four scenes above are in
  none of them: a redraw needs no new video. Recorded from main
  (`scripts/site-clips/skins.spec.ts`, `apps/site/tools/make-skin-clips.py`,
  docs/website.md). Nothing of 2.0.
- A pure clean-up PR: the unused parameters of `drawCollectionVictory` and
  `hasOwnFinale` in `collection-fx.ts` (about 14 call sites).
- The pets' entrances, filmed for LEAD.
- Ideas kept: the polish branch's treasure chest and lantern dragon, for a later
  shared victory.
- Nothing measured, filmed or photographed of 2.0 until "PICTURES 2.0: GO" on #320.
- Not checked on a real phone: any of it.
