# Cosmetics at every graphics level: pictures

One player wearing one of everything (a Mythical skin at Stage III, an aura,
an entrance, a victory, a pet), and a friend who does too, on High, Medium,
Low and with Reduce motion, at 667×375 and 844×390. It is how a change to
what the levels draw is looked at (CLAUDE.md, "Cosmetics show at every
graphics level").

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
OUT=/tmp/shots npx playwright test --config scripts/cosmetic-levels/playwright.config.ts
```

- `menus.spec.ts`: the Lobby, Fighters, the Wardrobe, the pick room.
- `fight.spec.ts`: an entrance, a fight and a victory at chosen moments, and
  the Plaza, on a clock that is stepped.
- `swipe-cost.spec.ts`: what swiping through the Lobby's fighters costs at
  Low with the CPU slowed 6 times (prints the long tasks; no pictures).
- `notices.spec.ts`: the line when Auto turns the graphics down (a fight's
  break, the Plaza) and Settings' notes, in every language (`LANGS=vi,es`).
- `player.ts`: who wears what.

Choose with `SCREENS=lobby,pick`, `LEVELS=low,reduced`, `CHAMPION`, `SKIN`,
`AURA`, `ENTRANCE`, `VICTORY`, `PET`; moments with `ENTRANCE_AT` and
`VICTORY_AT` (seconds); the friend's place in a fight with `FRIEND_X`; the
screens with `SIZES=852x393,1440x900`. `VISUAL_PORT` lets a checkout of main be pictured
beside a branch.

`sheet.py` puts pictures side by side with a label each, or one part of them
enlarged without smoothing:

```bash
python3 scripts/cosmetic-levels/sheet.py out.png \
  --row "main · low=main/lobby__low__844.png" "branch · low=branch/lobby__low__844.png" \
  --crop 300,90,300,250 --zoom 3
```
