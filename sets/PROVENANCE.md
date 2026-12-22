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

## The set for 1.1: `sets/ios-1.1/`, `app-store-screenshots-1.1.zip`

`grown-controls` with seven pictures taken again from the 1.1 build's branch,
claude/ios-1-1-train f99548888 (#1597):

- 01 and 06, both devices: Prismell's new Turn mirror and Look away buttons,
  the raid callout's new look, Lumiwick's new braziers.
- iPhone 05 and 06, iPad 01, 02, 05 and 06: a green connection dot by the
  gear. The approved set had it red in these six: it timed the capture
  machine, not the game (`scripts/app-store/connection.ts`, on
  claude/app-store-road, answers the ping at once). iPad 04's dot is
  under the RED TEAM tag.

The other 13 are byte for byte `grown-controls`.

The zip holds the 20 files as `iphone/01-raid.jpg` to `iphone/10-roulette.jpg`
and `ipad/01-raid.jpg` to `ipad/10-roulette.jpg`: upload each folder in that
order. It replaces the zips of 56dc7ad40 (old 01 and 06) and 89186a3f3 (red
dots). sha256 b44c34136a8646d52bc63df34b7a9a98b421ad717a72d628cc6e7d93bc5a9950

Checked: all 20 screens taken again from f99548888. The 13 kept show the same
game; they differ in the moment caught (effects, idle motion, passersby, where
the Plaza's camera stopped), and in 04 the three leaf counters under Moss sit a
few pixels lower in the build. The seam test passes on both devices.
iPhone 01 was taken with the page's Math.random seeded (12), so Lumiwick aims
at Frost and faces the camera as in the approved picture.
