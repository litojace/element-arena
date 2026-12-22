# App Store screenshots with the curving road: finals so far

15 of 20 JPEGs. iPhone 1 to 10 at 2622 x 1206; iPad 3, 7, 8, 9 and 10 at
2752 x 2064. RGB with an sRGB profile, no alpha. iPad 1, 2, 4, 5 and 6 are
missing: they wait for the larger iPad controls on main.

| Files | Screens captured from | Laid out by |
| --- | --- | --- |
| All but shot 9 | main 4925826 | `claude/app-store-road` 54d00e132 |
| `*-09-pets` | main 70ae478c6 | `claude/app-store-road` 56061cb0a |

Shot 9 was taken again because main moved the Shop's pet floor. The same main
commit repainted the Plaza houses' shadows. No house stands in shot 7; only the
tiny ones on its map board could differ, so shot 7 was not taken again.

## Checks

- `seams.spec.ts` passes on both devices. For the iPad's missing shots it ran
  with the approved curving-road pictures on today's controls.
- Each file was looked at whole.

## Approval

The owner approved the curving road (version A on iPhone, and the iPad set) on
22 Dec 2026, 12:35 AM PT, relayed by the LEAD session.
