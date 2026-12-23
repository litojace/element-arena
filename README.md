# Chapter 7's backdrops, for the lead to look at

Data only: never merged. The code is on `claude/story-chapter-7` (bd8cffb).

Every picture is a screenshot of the game's own comic screen, with the real
cast and chapter 7's own English lines. `panels/` has one sheet a panel at
667x375, 844x390, 852x393 (Dynamic Island inset) and 1440x900. `zoom/` has the
small marks cut from the desktop screenshots at 3x, nearest neighbor.

Not final in these pictures, because the panels themselves wait for #1548:

- the heading says chapter 1, whose comic the preview borrows;
- where the cast stands, and Cindrake's bubble touching the frame (panel 17);
- the captions are dark on a night sky: chapter 3's `light: "night"` fixes that;
- panel 1's surge, the tram passing and the sock's close-up wait for the kit.

## Round 6: the fuller comics, all twelve, in English

`round-6/` has one sheet a comic, in story order, at 667x375 and 844x390
(`claude/story-chapter-7` at 24d2dbae): 82 pages, each as it stands once its
motion is over. A page with replies shows both; the page a reply opens is
next to it. Checked at 852x393 (Dynamic Island inset) and 1440x900 too.

Not final: "remember" (last comic) is black until chapter 6's panel is there;
the second "Previously" page is not built, for the same reason; the bubbles are today's, not the manga ones; the last card's "Coming soon" is the
player's own.

## Round 7: the lead's six picture notes

`round-7/` has only the pages that changed (`claude/story-chapter-7` at
9da031b2), at 667x375 and 844x390, checked at 852x393 (Dynamic Island inset)
and 1440x900 too. `*-changed.jpg`: the nine pages, in the order of the notes.
`*-new-sky.jpg`: the other dawn pages, under the paler sky.
`667-dawn-three-ways.jpg`: the caption as it was, in cream (3.0 to 3.5, not
enough), and in ink on the paler sky (chosen). `zoom-ampere-4x.jpg`: Old
Ampere's crown on the iron foot of the tram's pole.

## Round 8: the two picture fixes, and chapter 6's pictures looked back on

`round-8/` has only the pages that changed (`claude/story-chapter-7` at
6635f9e3), at 667x375 and 844x390, read left to right: The Tram 1 and 2 (Old
Ampere's shell rests on the roof, with its shadow), Two Whole Minutes 2 and 3
and both Listen pages (Coilemur's tail behind Voltkit), the two new
"Previously" pages and "Lumiwick had whispered it" (chapter 6's own pictures),
and three pages split from fuller ones so long languages fit (Auntie Rinse's
third bubble, the Twins' look, the big screen). `zoom-ampere-4x.jpg` and
`zoom-voltkit-3x.jpg` are nearest-neighbor crops.

## Round 9: feet on one line, on the open floor, sized by depth

`round-9/`, from `claude/story-chapter-7` at c4353bea, drawn by the game. The
green line is under each figure's lowest drawn row (a line below the panel
belongs to someone shown from the waist up).

- `groups-667-lines.jpg`, `groups-852-lines.jpg`, `groups-1440-lines.jpg`:
  nine group pages at 667x375, 852x393 with the island, and desktop.
- `every-page-667-lines-01.jpg` to `-10.jpg`: every page of the chapter, in
  the order it is read.
- `zoom-3x.jpg`: nearest-neighbor crops of the hunt, the treads, the great
  stair, Old Ampere on the roof, the laundry basket in front of a tail.
- `not-at-the-feet-three-sizes.jpg`: the pages whose picture ended right at
  the feet, mended, from `claude/story-chapter-7` after c4353bea. The first
  five were the lead's; "rang-first", "top" and "stuck" had the same slip.

## Round 10: the Twins hold the ribbon, and shadows

From `claude/story-chapter-7`, the commits after abf72b9cd.

- `arms-taut-three-sizes.jpg`, `arms-slack-three-sizes.jpg`: each twin holds
  its end of the ribbon in one arm (today's drawing), at 667, 852 and 1440.
- `shadows-667.jpg`: other pages whose figures got a shadow, or whose shadow
  now falls away from the sun.
- `zoom-3x.png`: ribbon ends and shadows, enlarged.
- `after-the-three-notes.png`: the LEAD's three notes, fixed (a4463fe92):
  ribbon ends at 3x, then the slack pages at 667, 852 and 1440.
- `ribbon-ends-today.png`, `ribbon-ends-2-0-twins.png`: the taut pages at 667,
  852 and 1440 with today's Twins and with the 2.0 drawing (a throwaway merge).
- `ribbon-ends-gathered-3x.png`, `ribbon-tug-both-drawings.png`: the ribbon runs
  thin into each curl; top rows today, bottom rows the 2.0 Twins.

## round-11

- `t8-low-left-high-right.png`: stage T8 at 844x390, Low on the left, High on the right.
- `twins-in-the-fight-low-high-6x.png`: the Twins from the first pair, 6x.
- `comics-on-low-844.png`: chapter 3's waving shadow and two chapter 7 comics on Low.
- `three-new-lines-*.png`: the Ring, the nine elements and the lever, in six languages at 667x375.

## measurements/comic-memory

Is a comic's decoded picture memory given back? Measured 23 Dec 2026 at
3ef766c7d in the container's Chromium (844x390, x2): ch7.opening, ch7.lastNote,
ch1.oneNight, ch7.opening again, then stage T8. `as-it-is.txt`: today's code.
`with-the-patch.txt`: `forget-pictures.patch`, which lets the pictures go when a
comic closes (not in any branch's code). Not measured on an iPhone.

`measure.spec.ts.txt` is the last version of the spec. The figures after each
single comic came from an earlier version and are only in the report to the LEAD.

### round-11, after the shared head f690c8d2f

- `echoes-violet-844.png`, `stair-echoes-violet-4x.png`: all seven Echo pages, and the stair up close.
- `villagers-smiles-3x-before-two-fixes.png`: the new smile; Rinse's sock covered one eye on `way-up`, and Superpup
  smiled through a sad line on `catch`. `rinse-sock-fixed-8x.png`: the first one fixed.
- `native-lines-*-667.png`: the 20 comic lines the native readers changed, on their pages.

## round-12, with the finished Echo head e3d8d5659

- `echoes-final-violet-844.png`, `echoes-up-close.png`: every Echo page, then six of them enlarged.
- `rinse-sock-all-pages.png`: a sliver of blue between the sock and the smiling eye.
- `three-lines-outside-the-comics-667.png`: a stage's line (vi, briefing and map card), the Encore's (ja), the story so far (zh-Hans).
- `measurements/comic-memory/`: `read-in-rounds.txt` (three comics read whole, four rounds) and `open-and-skip.txt` (one comic, eight times), each after a low-memory signal.
- `front-row-dense-2x.png`, `front-row-before-after.png`: the band's front row with dense Echoes (844x390).
- `wire-clear-844-1440.png`, `wire-clear-3x.png`: the wide town with the tram wire ending at its pole, off the Twins' faces.

## round-13, the shadows at 852x393 and the Vietnamese line breaks

- `shadows-852-1.webp` to `-5.webp`: all 90 pages in English at 852x393 with the Dynamic Island inset.
- `feet-852-3x.webp`, `perched-852-3x.webp`: feet and their shadows up close, on roofs, rails, stairs, stage, transformer and lamp post.
- `visitors-curl-clear.webp`: Fizz's bubble raised off his curl (en, es, zh-Hans at 852; en at 844; es, vi at 667).
- `vietnamese-667-1.webp` to `-5.webp`: all 90 pages in Vietnamese at 667x375, no word or name broken over two lines.
- `last-page-finale-open.webp`: the last page once the player can open the finale: en, vi, es, zh-Hans, ja, ko at 667x375, en at 852x393.
- `ear-tufts-clear.webp`: Auralynx's bubble past the ear, in the same six languages at 667x375, 852x393 and 1440x900.

## round-14, the cold read's fixes, at 6a0119c2a

- `before-after-en-667.webp`, `-852`, `-1440`: the eleven changed pages, before (f81f73e2d) and after, in English.
- `languages-667-1.webp`, `-2`, `languages-852-1.webp`, `-2`: those pages and `one-is-mine` in vi, es, zh-Hans, ja, ko.
- `marks-852-3x.webp`: ears, tail tips, bubble points and Auralynx's gem up close on the new backdrops.
- `you-clear-of-the-rail-667.webp`, `-852`, taken between dd66f020b and 52f69007e: the six pages on the Ring with everyone raised, in all six languages.
- `low-graphics-667-1.webp` to `-3`, `reduce-motion-852-1.webp` to `-3`: all 90 pages in English in each of the two calmer settings.
- `you-are-there-before-after-852.webp`, `you-are-there-languages-667.webp`, `-852`, at a30eb123e: the three pages where somebody speaks to you and YOU were missing (marks `the-marks`, yard `superpup`, band `big-screen`).
