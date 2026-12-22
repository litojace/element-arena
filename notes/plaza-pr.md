The Plaza's play controls (Dash, Jump, the stick, Fish, Cast, Reel, Hold) had two sizes on touch screens: a phone's, and from 500 px of height the ones the owner picked on an iPad Pro 13" (#416, 24 Nov). So an open fold or an iPad mini got the 13-inch buttons, and Jump took a fifth of a fold's height.

Now each size is a straight line between those two picks, by the screen's short side: a phone's up to 480 CSS px, the 13-inch one from 900 px. It is the same share of the way that a fight's controls grow by (#1563).

| Dash / Jump / stick, CSS px | Before | After |
| --- | --- | --- |
| Phones | 70 / 88 / 124 | the same |
| Fold 841×701 | 112 / 148 / 150 | 92 / 120 / 138 |
| iPad mini 1133×744 | 112 / 148 / 150 | 96 / 126 / 140 |
| iPad 11 1210×834 | 112 / 148 / 150 | 105 / 139 / 146 |
| iPad Pro 13 1376×1032 | 112 / 148 / 150 | the same |
| Desktop | 67 / 88 / none | the same |

Fish follows Dash. Cast and Reel go from 92 to 162, Hold from 112 to 186.

## What changes

- `input/control-growth.ts`: `controlShare(width, height)`, how far a screen is from a phone's controls to the largest's. `controlGrowth` reads it too; a fight's sizes don't change.
- `plaza/plaza-screen-size.ts`: sets the layer's `phone` and `coarse` classes (moved from `plaza-scene.ts`) and `--pz-grow`.
- `plaza/plaza.css`: one block has every play control's size. The older rules it always overrode are gone.
- A commit of its own: while fishing, the news line ("... scored a goal on the pitch") stands over the red Leave button. It ran under it on tablets. It fades out during a hooked fish's close-up, where the tension gauge stands.
- `docs/mobile-combat-layout.md`: the Plaza's sizes.

## Design check

- Colours, words and ink boxes: none changed (gold Jump, ink Dash, blue Fish and red Leave are as they were).
- Sizes: every touch target is at least 70 px. Labels stay centred with room round them in Spanish, Vietnamese and Japanese on a fold and an iPad 11.
- Nothing overlaps: Fish, Dash and Jump on the dock; Reel at the bite; Hold in the fish fight, clear of the rod.
- Looked at: 667×375, 844×390, 852×393 with the island, fold, iPad mini, 11, Pro 13 and desktop, before and after.

## Checked

- Phones (667×375, 844×390, 852×393, 932×430, 1100×480), two desktop windows and the iPad Pro 13: every computed style and position of the controls is the same before and after.
- `plaza-controls.spec.ts` holds the sizes to the line on phones, fold, mini, 11 and 13, and the news line over Leave (it fails without that fix). Eight other Plaza and iPad specs passed (65 tests), before the news line's commit.
- Unit and integration: 8,165 passed, 1 skipped (38338d07). Typecheck and eslint clean. @@AGAIN AFTER MERGING MAIN@@

## Lane

**FULL**: `input/control-growth.ts` is a file the battle reads. It merges after verify and the 30 visual shards are green.

Refs #320

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqUgE8YGagQfu5NpdC
