# Drawing outside the champions' own frame on main (0e9d3620a, 23 Dec)

Measured with `creatureSvg(id, view)` (today's champions, own look; champions
have no stages, only skins do), drawn again with the frame (CREATURE_VIEWBOX
"0 -12 200 202") widened by 30 units on every side at 4 px a unit. The table
counts drawn pixels (alpha > 24) outside the frame. All 18 champions were measured
in three views: down (front), left (side), up (back). Those not listed have nothing
outside. Crops: the red line is the frame.

| Champion | View | Outside (px) | What is cut | Seen? |
|---|---|---|---|---|
| Astrabun | side (left) | 1189 | the far ear's tip, about 4 units | yes, clearly |
| Cindrake | front (down) | 503 | the middle flame's tip, outline open | yes, clearly |
| Cindrake | back (up) | 302 | the middle flame's tip | yes |
| Cindrake | side (left) | 33 | the flame's tip, about 1 unit | barely |
| Shadopus | front, side, back | 2685 each | the floor shadow's soft outer edge (alpha 64 at most), up to 4 units | faint |
| Glacelle | front, side, back | 341 each | the floor shadow's soft outer edge (alpha 64 at most), about 1 unit | faint |
| Astrabun | front, back | 24 each | the ear tip's outline, half a unit | barely |
| Tidefin | front | 12 + 12 | both gill tips at the sides, half a unit | barely |

That frame is the default in creatureSvg, and creatureSvg is used by
fighter-selection.ts, fighter-art.ts, the fitting room views, plaza-sprite.ts and
scripts/export-fighters.ts (selection.svg). Which screens show which crop was not
checked one by one in a running game.
