# Two complete sets of 20 App Store screenshots

Send one of them, whole. Each has iPhone 1 to 10 (2622 x 1206) and iPad 1 to 10
(2752 x 2064): RGB JPEG, sRGB profile, no alpha.

| Folder | Use it when | iPad 1, 2, 4, 5, 6 | iPhone 6 |
| --- | --- | --- | --- |
| `grown-controls` | #1563 merges with head f4e3d67a unchanged | main d4ae84ca + #1563 f4e3d67a | same |
| `main-controls` | #1563 misses 1.1 | main d4ae84ca | accepted shot, main 4925826 |

The other 14 files are the same accepted finals in both (`finals/PROVENANCE.md`).

## Why iPhone 6 differs

#1563 leaves the size and place of a phone's controls alone, but gives the names
"Turn mirror" and "Look away" an ink outline on every touch screen. Only the
Spire shot shows them, so the accepted iPhone 6 would no longer match the game.

## Checks

- `seams.spec.ts` passes on both devices, for both sets.
- iPad seams 1 to 7 at 3x: `sets-seams-3x.png` (grown on top, main below).
- The controls of all five iPad shots at 3x, in both sets.
- iPhone 2 and 6 were taken with #1563: button sizes and places match the
  accepted shots. iPhone 1, 4 and 5 were not retaken with it.
- The duel uses burst frame 6 in both sets.
- Raw captures: `raw/sets/`.

## iPad 1 laid out again

The road's end showed under "7 giant bosses" in both sets. Both pictures were
laid out again from the same captures with `claude/app-store-road` 48043a9b6:
the road starts further up behind the sign. The other 38 files are unchanged.
The road's other hidden ends (iPhone 1 behind "Danger zone", iPhone 7 behind
the bubble and behind the heart) were checked in the pictures and do not show.

## The set for 1.1: `app-store-screenshots-1.1.zip`

#1563 merged unchanged (f4e3d67a, in main 195e8855a), so 1.1 takes
`grown-controls`. The zip holds its 20 files, byte for byte, as
`iphone/01-raid.jpg` to `iphone/10-roulette.jpg` and `ipad/01-raid.jpg` to
`ipad/10-roulette.jpg`: upload each folder in that order.
sha256 214613db29d170ef81b10752e81b9b6a52e3353fdda607035b7bc69b3e114061

Checked against main 195e8855a: ten screens taken again (iPhone 2, 3, 6, 8, 10;
iPad 1, 3, 6, 8, 10) show the same game. They differ only in the moment caught
(effects, idle motion, which player the raid boss breathes at, the capture
mouse resting on another roster card, the connection dot's color).
