# The comics' shadows

For LEAD (23 Dec 2026). Real comic pages, still. Nothing here is on a chapter branch.

- `comic-shadows.patch`: the whole change so far. It applies cleanly on `claude/story-chapter-5-comic` at 59405d35e, and on no other chapter: their comic engines differ until chapter 1's shared head is out (#320).

## The roll-out, by chapter

Each sheet has the page at 667x375 on the left and its feet on the right, 3 pixels to each of the page's own (it is taken at 2 to a CSS pixel). Only pages where someone isn't on plain floor.

- `pages-7-10-59.webp`: LEAD's three fixes (chapter 4 page 7, chapter 5 pages 10 and 59), and chapter 4 page 64, found in the sweep. Taken on the patch as it is now.
- `chapter-4.webp`, `chapter-5.webp`: taken one step earlier, before those fixes.
- `ch4-pages-38-53-667.webp`, `ch4-page-53-3x.webp`: the Nest by lantern light, with the rim line below tried on page 53. Taken earlier, before the contact on a perch was narrowed.
- Chapters 1, 2, 3, 6, 7 and the finale: not started. They wait for the shared head.

## What the patch adds since the six pages

- **Never wider than what it lies on.** Someone up on a thing (`on:`) keeps only the dark contact at the feet. `onWide` says how wide a narrow thing's top is (Mystowl's post).
- **It ends where the ground does.** `groundEnds` on a backdrop is the line of its end (the dock's, the balcony's round rim), and every shadow on it is cut along that line. A walking figure takes its cut along with it, so nobody should walk up to such an end.
- **High up:** wide, level and pale, with no dark middle (Lumoth by the lamp).
- **`noEffects`** on a figure: without its skin's smoke and sparks. "You" has it on the Atrium's white pages, where the Mythical skin's own dark smoke read as gray discs.
- **Night:** darker at the feet. **The bench:** a touch between Halcyra's claws.
- **In the air:** a floater's shadow, and an Echo's, no longer fades as fast as the figure does.
- **`noShadow` says why:** "cut off", "in the air", "in the water", "behind a thing", "in a dream", "hanging", "painted" or "all light". `tests/unit/story-comic-shadows.test.ts` fails on one with no reason, on a "cut off" whose feet are in the frame, and on a figure standing on a backdrop with no ground. Chapters 1 to 3 are excused until they are gone over.

For chapter 4's session, not in the patch: `on: "the rim"` on the seats of page 53 (`seated` in chapter-4-table.ts), and `on: "the fountain's rim"` on the sleeper of `missed-a-beat`.

## The six pages LEAD approved

- `six-pages-667.webp`, `six-pages-1440.webp`: before on the left, after on the right. `feet-3x-667.webp`: the same at the feet. Taken before the night, bench and Echo changes above.
- `echoes-3x.webp`: chapter 3's Echoes on the roof.
