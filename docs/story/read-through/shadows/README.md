# The comics' shadows

For LEAD (23 Dec 2026). Real comic pages, still. Nothing here is on a chapter branch.

## The patches: one per chapter, each the whole change

A patch holds the shared drawing and that chapter's own data. Apply it with `git apply` on the commit named; each was applied there and gives exactly the files that were checked. Every head below has the shared comic head f690c8d2f (purple Echoes, smiling villagers). Chapter 5 already holds the first cut, so its patch is only what came after.

The shared head's last commit (3f67cdf9d) is in every branch now. Chapters 1 to 7 have merged their patches; for chapters 2 to 7, compared with the checked trees, their shadows are the same. The finale has taken its patch too (02475ff8b). `sitters.patch` is in every one of them but chapter 7 at 323ec35cd (15:05 UTC, 23 Dec).

| Patch             | On                                          | Story and comic unit tests | Comics read whole                       |
| ----------------- | ------------------------------------------- | -------------------------- | --------------------------------------- |
| `chapter-1.patch` | `claude/story-ch1-panels` at 33164b8f8      | all pass                   | pass; merged by its session (2a8855c40) |
| `chapter-2.patch` | `claude/story-chapter-2-next` at 371f48f98  | all pass                   | pass; merged by its session (fbc9c826e) |
| `chapter-3.patch` | `claude/story-chapter-3` at 8b8161eb2       | 5 fail                     | pass; merged by its session (9cd6809c7) |
| `chapter-4.patch` | `claude/story-chapter-4` at bd0ff0d4d       | 6 fail                     | pass; merged by its session (28773d1bb) |
| `chapter-5.patch` | `claude/story-chapter-5-comic` at 9b59ac1ed | 7 fail                     | pass; merged by its session (c796dbc17) |
| `chapter-6.patch` | `claude/story-chapter-6` at 48c2c9985       | 11 fail                    | pass; merged by its session (770cd2cf7) |
| `chapter-7.patch` | `claude/story-chapter-7` at 8dca69bc0       | 9 fail                     | pass; merged by its session (beb93838f) |
| `finale.patch`    | `claude/story-finale` at 8e04beeb7          | 13 fail                    | pass                                    |

The tests that fail are of the trail, the stage catalog and the painters: work each branch still waits for. For chapters 3, 4 and the finale the same ones fail on the head named, without the patch.

**`sitters.patch`, for every branch that already took its patch** (chapters 1 to 7 and the 2.0 cast): a champion that floats comes down to sit, so its picture no longer waits for a bob it doesn't have. Without it `tests/visual/story-comic-skins.spec.ts` fails for a sitting Auralynx in Goldmend and Nova Vanguard: at that moment one of the crystals that circle it goes by under its foot (3.0, limit 2.5). With it, chapter 1's exemption for those two skins (e048c12fe) isn't needed and should go, so the limit still guards their capes. `finale.patch` already holds it. Checked on chapters 1 and 6 and the finale: all 18 champions pass, on chapter 1 without the exemption. The whole cast's shadow check passes on chapter 1 and the finale. Found by the sessions of chapters 6 and 7; chapter 1's saw that it was a crystal.

**Comics read whole:** every page in English at 667x375 and Vietnamese at 852x393. The whole cast's check (front, side, back; on the floor and up on a thing) passes on the branches of chapters 5 and 7 and the finale, which between them have everybody. It was not run again on the other branches after the last change to how feet are read.

## The sheets

`chapter-1.webp` to `chapter-7.webp` and `finale.webp`: the page at 667x375 on the left, its feet at 3x on the right. Only pages where someone isn't on plain floor. The sheets of chapters 1 to 6 are older than the width rule below.

## What the patches add since the six pages

- **Never wider than what it lies on.** Someone up on a thing (`on:`) keeps only the dark contact at the feet; `onWide` says how wide a narrow thing's top is. It is never narrower than a pair of feet either: a hop on the photo stand once left a speck.
- **It ends where the ground does.** `groundEnds` on a backdrop is the line of its end: left, right and, new, its front edge (a dock, a landing, an island). Someone standing past an end, on the sand beside the dock, keeps a whole shadow.
- **Each place's own light.** `shadows` on a backdrop, read from the shadows painted in it. Chapter 2: by day to the right, at dusk toward us, at night only the round one. Chapter 6: short, to the right.
- **High up:** wide, level and pale, with no dark middle.
- **`noEffects`** on a figure: without its skin's smoke and sparks ("you" on the Atrium's white pages).
- **`noShadow` says why:** "cut off", "in the air", "in the water", "behind a thing", "in a dream", "hanging", "the ground tips", "painted", "all light", and for chapter 3 "a copy" and "left behind". `tests/unit/story-comic-shadows.test.ts` fails on one with no reason, on a "cut off" whose feet are in the frame, and on a figure standing on a backdrop with no ground. With chapter 3's patch no chapter is excused.

- **As wide as the body near the ground** (LEAD's rule), read from the painted pixels, so it holds for the 2.0 cast too. Only a narrower thing under the figure cuts it.
- **It goes with the figure.** A hop draws it in and pales it, and so does a pound. A figure falling in from above has none at first; it gathers as the figure lands. Someone gone down a hole has none.
- **It stays under the feet on sunlit pages.** The old rules for a sun at the left or right dropped `--aside`, so shadows slid out from under the feet (the finale's `its-manners`). Those rules are gone, and `tests/unit/shade-styles.test.ts` fails if a rule drops it again.
- **Hovering champions** (Duskveil, Mystowl, Lumoth, Glacelle, Auralynx) are pictured at the lowest point of their bob, so they rise from their line and never sink onto their shadow. This is `lowestBob`, from f88c80f8d on `claude/story-on-new-cast`; chapter 3's patch also has its lighter shadow for Inkpurr.
- **One wing or curl hanging lower no longer pulls the shadow to its side** (Mystowl from the front, Fizz, Crackle): the feet are read from the lowest 8 % of the body, the higher up the less.
- **The whole cast is measured** (`tests/visual/story-comic-cast-shadows.spec.ts`): every champion, Keeper and villager, front, side and back.

`cast-champions-keepers.webp` and `cast-villagers.webp`: everybody on plain ground, front and side, with the shadow they have now. Fizz and Crackle float on it, as they do on every page where they have a shadow.

`up-on-chapter-2.webp` to `up-on-chapter-7.webp`, `up-on-finale.webp`: everyone up on something, at the feet, at 844x390, with the patches as they are now (chapter 1 has only Pangrove in its hole). In chapter 4 the empty tiles are Astrabun before it comes; in chapter 7, the Echoes on the stair before they land.

`walks-chapter-1.webp` to `walks-chapter-7.webp`, `walks-finale.webp`: every page where someone with a shadow walks, caught halfway, at 844x390.

## Chapter 3's gate: why the big Echo had hardly any shadow

It stands at 27 %, where the paving begins (about 28.5 %). The far half of its shadow falls on the near-black inside the gate, where nothing can get darker, and an Echo's is paler. The near half shows now, with no number raised. If chapter 3 wants more of it, stand the Echo nearer, at about 24 %.

## The six pages LEAD approved

- `chapter-1-villagers.webp`: every page of chapter 1 with Plod, Acorn, Sir Prickle, Coach Cocoa or Cragmuff, their feet at 3x, with the shadows as they are now.
- `six-pages-667.webp`, `six-pages-1440.webp`: before on the left, after on the right. `feet-3x-667.webp`: the same at the feet. `echoes-3x.webp`: chapter 3's Echoes on the roof.

`up-on-chapters-1-7-852.webp`, `walks-chapter-1-852.webp`, `walks-chapter-7-852.webp`: the same two chapters at 852x393, the size of a phone with the Dynamic Island. Every walk and everyone up on something: the shadow is under the feet on each, as at 844x390. The two empty tiles are again the Echoes on the stair before they land.
