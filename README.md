# Story stickers: design pictures

Pictures only, never merged. From the game's visual harness on `claude/story-stickers` (all four packs owned, as if chapters 1 to 4 were done).

- `design/00-all-16-stickers.png`: the 16 stickers, large and at the sizes players see.
- `sticker-battle-menu-*`: the quick chat menu in a fight. `sticker-battle-*`: a teammate's and a rival's sticker, held open for the picture.
- `sticker-tray-*`, `sticker-pick-*`: the chat drawer, sending and picking the four for battle.
- `sticker-plaza-wheel-*`, `sticker-plaza-*`: the emote wheel, and a sticker over your head.

## Second round (after LEAD's review)

`review-2/`: the two redrawn faces beside their neighbours (big, at 44 px
enlarged, and at 44 px), the battle menu and stickers over heads, the tray,
"Pick 4" and the raid menu, each at 667x375 in Vietnamese and Spanish.
`design/` holds every screen as it is now.

## Before the PR

`design/` taken again on 22 Dec (PT) from da2644f7c, with main (#1607, #1598) merged in. `sticker-raid-signal-*`: a sticker over a raider's signal. `sticker-pack-*`: each pack's preview at 667x375 in five languages, from 739cad44e (opened by a test, so every chapter there says Earth). New:
`sticker-raid*-841x701-es` (an open fold) and `sticker-raid*-1210x834-es` (an
iPad), whose touch controls are bigger now.

## The finale's pack: two ways, Keepers only (23 Dec)

`finale/`: drafts, not on any code branch. `way-1-one-keeper-one-mood.png` and `way-2-keepers-together.png`: each set at 4x, at 44, 56 and 30 px (a phone's x2), then in a fight, the battle menu and the Plaza's chat at 667x375 (the harness, the drafts standing in for chapter 4's pack). `all-eight-large.png`: all eight big, and at the three sizes. `drafts.patch`: how they were drawn, over 975fbd437.
