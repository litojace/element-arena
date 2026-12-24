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

`grown-controls` with nine pictures taken again from the 1.1 build: seven from
its branch at f99548888 (#1597), and 08 from the final commit, main ca940c4d9
(#1607):

- 01 and 06, both devices: Prismell's new Turn mirror and Look away buttons,
  the raid callout's new look, Lumiwick's new braziers.
- iPhone 05 and 06, iPad 01, 02, 05 and 06: a green connection dot by the
  gear. The approved set had it red in these six: it timed the capture
  machine, not the game (`scripts/app-store/connection.ts`, on
  claude/app-store-road, answers the ping at once). iPad 04's dot is
  under the RED TEAM tag.
- 08, both devices: the vest's light on the fighter trying on Cinder Medic no
  longer spills over its arms (`animation/twin-order.ts`).

The other 11 are byte for byte `grown-controls`.

The zip holds the 20 files as `iphone/01-raid.jpg` to `iphone/10-roulette.jpg`
and `ipad/01-raid.jpg` to `ipad/10-roulette.jpg`: upload each folder in that
order. It replaces the zips of 56dc7ad40 (old 01 and 06), 89186a3f3 (red
dots) and 16b51e064 (old light in 08). sha256 a9a5c4c738ac764f1effa7e5162360049eb149573094be46a620f4bab19447c0

Checked: all 20 screens taken again from f99548888, then from ca940c4d9. The
pictures kept show the same
game; they differ in the moment caught (effects, idle motion, passersby, where
the Plaza's camera stopped), and in 04 the three leaf counters under Moss sit a
few pixels lower in the build. The seam test passes on both devices.
iPhone 01 was taken with the page's Math.random seeded (12), so Lumiwick aims
at Frost and faces the camera as in the approved picture.

## The approved set for the 1.1 build: `sets/ios-1.1-build/`

Taken on 24 Dec 2026 from release/ios-1.1 6d6a51f8f (game code: main
c05b28971), with the capture scripts of claude/app-store-road ae932724c. The
approved set and its zip above are untouched. The owner approved this set on
23 Dec 2026 (PT), relayed by the coordinating session.
Before | after: `compare/ios-1.1-build/before-after.jpg`.

16 pictures changed, on both devices:

- 01, 02, 04, 05, 06: the softer, smaller shadow under each fighter (#1616).
- 03 and 04: Voltkit no longer has dark rings round its eyes (#1627).
- 03: no lifted tile either. The capture's mouse pointer rested on it
  (`scripts/app-store/pointer.ts` moves it away).
- 08: a sharper fighter on the stage (#1620), and no lifted tile. On the iPad
  the game's cards are taller, so the last row's prices are out of view.
- 09: the tick by "Out" is green (#1604), and no lifted tile.

07 and 10 are byte for byte the approved files. 10 is the same taken again. 07
differs in passersby, pigeons and the moment caught, and in one thing of the
game: the Dancer is a Voltkit, so #1627 took faint rings off its eyes. It is
about 60 pixels wide there and the change does not show at normal size.

Fights: burst frames as in the script, `duel:6` on the iPad. To frame the raid
like the approved pictures, the page's Math.random was seeded: 5 on the iPhone,
12 on the iPad. iPhone 04 is the closest of six takes. No caption changed.

Checked: font fallback (in every capture), the seam test on both devices, size,
RGB, sRGB profile, and the changed parts at 3 to 4x.

Zip: `app-store-screenshots-1.1-build.zip`, the 20 files as `iphone/01-raid.jpg`
to `ipad/10-roulette.jpg`: upload each folder in that order.
sha256 965e0a536c739c3d3ddc89318bfd44d4b6ab396173e5e8ba7f739f3b99658c96
