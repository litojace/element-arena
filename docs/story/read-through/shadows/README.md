# The comics' shadows

For LEAD (23 Dec 2026). Real comic pages, still. Nothing here is on a chapter branch.

## The patches: one per chapter, each the whole change

A patch holds the shared drawing and that chapter's own data. Apply it with `git apply` on the commit named; each was checked there.

| Patch                                     | On                                          | Checked                                                                                                                      |
| ----------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `chapter-1.patch`                         | `claude/story-chapter-1` at fd62cbce5       | its comic specs: 95 passed (before the last two shared commits: the front edge, the least width)                             |
| `chapter-3.patch` (chapter 2's pages too) | `claude/story-chapter-3` at df11f224e       | types, 97 unit tests                                                                                                         |
| `chapter-4.patch`                         | `claude/story-chapter-4` at 49d007e61       | types, 106 unit tests                                                                                                        |
| `chapter-5.patch`                         | `claude/story-chapter-5-comic` at c49471e76 | types, 132 unit tests                                                                                                        |
| `chapter-6.patch`                         | `claude/story-chapter-6` at d55624b8a       | types, 98 of 100 unit tests; the two that fail also fail there without it (chapter 3's old opening, and Tidelotl on no page) |

Chapter 2's own branch lacks chapter 1's shared head, so its shadows ride on chapter 3's branch, which holds chapter 2.

**Not run:** the visual specs on chapters 3 to 6 with these patches; 844x390 and 852x393 by eye; a shadow by eye while its figure walks or hops.

**Still to do:** the finale (in work), chapter 7.

**For chapter 6's session:** Granny Maple's rocking chair has no shadow under it (the wish wall, the festival). It is a picture, so its shadow belongs in the picture, like the patched lantern's.

## The sheets

`chapter-1.webp` to `chapter-6.webp`: the page at 667x375 on the left, its feet at 3x on the right. Only pages where someone isn't on plain floor. Every page of the six chapters was looked at. The pictures were taken before the least width below, except chapter 3 page 57 and chapter 5 page 30, retaken since.

## What the patches add since the six pages

- **Never wider than what it lies on.** Someone up on a thing (`on:`) keeps only the dark contact at the feet; `onWide` says how wide a narrow thing's top is. It is never narrower than a pair of feet either: a hop on the photo stand once left a speck.
- **It ends where the ground does.** `groundEnds` on a backdrop is the line of its end: left, right and, new, its front edge (a dock, a landing, an island). Someone standing past an end, on the sand beside the dock, keeps a whole shadow.
- **Each place's own light.** `shadows` on a backdrop, read from the shadows painted in it. Chapter 2: by day to the right, at dusk toward us, at night only the round one. Chapter 6: short, to the right.
- **High up:** wide, level and pale, with no dark middle.
- **`noEffects`** on a figure: without its skin's smoke and sparks ("you" on the Atrium's white pages).
- **`noShadow` says why:** "cut off", "in the air", "in the water", "behind a thing", "in a dream", "hanging", "the ground tips", "painted", "all light", and for chapter 3 "a copy" and "left behind". `tests/unit/story-comic-shadows.test.ts` fails on one with no reason, on a "cut off" whose feet are in the frame, and on a figure standing on a backdrop with no ground. With chapter 3's patch no chapter is excused.

## Chapter 3's gate: why the big Echo had hardly any shadow

It stands at 27 %, where the paving begins (about 28.5 %). The far half of its shadow falls on the near-black inside the gate, where nothing can get darker, and an Echo's is paler. The near half shows now, with no number raised. If chapter 3 wants more of it, stand the Echo nearer, at about 24 %.

## The six pages LEAD approved

- `six-pages-667.webp`, `six-pages-1440.webp`: before on the left, after on the right. `feet-3x-667.webp`: the same at the feet. `echoes-3x.webp`: chapter 3's Echoes on the roof.
