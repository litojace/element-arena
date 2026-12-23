# The comics' shadows: six pages, before and after

For LEAD to judge before the roll-out (23 Dec 2026). Real comic pages, still, at 667x375 and 1440x900.

- `six-pages-667.webp`, `six-pages-1440.webp`: before on the left, after on the right.
- `feet-3x-667.webp`: the same pages at the feet, 3 pixels to each CSS pixel.
- `comic-shadows.patch`: the change, against `claude/story-chapter-5-comic` at 23a4707fa. Not on any chapter branch.

"Before" is the chapter branch as it was; the marble hall is shown twice, for Prismell from the front and from the side. The Ring is chapter 7's branch (abf72b9c) with the same change ported to it, in a local copy only.

Added after LEAD's two notes (23 Dec):

- `ch4-pages-38-53-667.webp`, `ch4-page-53-3x.webp`: chapter 4's Nest by lantern light. On page 53 the seats are marked `on: "the rim"` (chapter-4-table.ts, one line, for chapter 4's session to take; it is not in the patch), so each keeps only the contact and nothing runs over the railing.
- `echoes-3x.webp`: chapter 3's Echoes on the roof. An Echo's shadow, and a floater's, no longer fades as fast as the figure does.
