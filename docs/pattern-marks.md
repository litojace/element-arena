# The small marks of a skin's print

Eight prints are made of small marks: runes, petals, stars, snow, glow dots,
gears, facets, and the status lights of armor plating. Version 1 scatters
them as one wallpaper under every part, cut to each part's shape. On the 2.0
bodies, which are rounder and have smaller limbs, that cut runes down to bare
lines at the breastplate and left pieces of them on paws and toes.

So on a 2.0 champion **each mark has a place of its own, where all of it
shows**, and a part with no room for a whole one has none.

- **`apps/client/src/skins/pattern-marks.ts`** draws each kind of mark, for
  both versions, and holds each kind's rules: sizes, how many, how far apart.
- **`apps/client/src/skins/mark-spots.data.ts`** holds the places: skin → view
  → part → x, y, size and variant, in the finished picture. Made by the
  script, never edited.
- **`apps/client/src/skins/mark-spots.ts`** reads them for a layer, and says
  which parts take marks (`takesMarks`): no legs, and no arms that end in
  paws. Sleeves, wings and tentacles in an arm's place do. The seams of armor
  plating follow the same rule.
- **`apps/client/src/art/pattern-over.ts`** lays them on. Prints that are
  cloth or paint (stripes, bands, grid, panels, koi, spots, knit, speckle,
  drips) still run to the part's edge, as cloth does.

## Placing them again

After changing a 2.0 champion's body, arms, or a costume of a skin with such a
print:

```bash
PW_CHROMIUM=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | tail -1) \
  npx playwright test --config scripts/mark-spots/playwright.config.ts
```

(`CHAMPIONS=voltkit,tidefin` for some; about two minutes for all), then
measure the rig's crops again ([rig-bounds.md](rig-bounds.md)) and commit both.
The script floods one part at a time with the print's color, sees which
pixels of the finished picture change, and puts marks only there, clear of
edges, lines and patches. A mark that a later Awakening stage covers must be
covered whole (a cape), never cut.

Where the lines of a part leave no room at all in a view (Lumoth's veined
wings and striped body), marks may cross them on the wings or the tail, and on
the body only when nothing else is left. Look at such marks: where the only
room is on something that is no fur, cloth or wing (the flower on Mossloth's
moss under Cozy Knit), name the skin in `CLEAN_ONLY` (`scripts/mark-spots/room.ts`)
and that view goes without. A rune has a thin dark edge under its
light lines (`RUNE_EDGE`), so it reads on a pale belly as on dark fur.

`tests/visual/pattern-marks.spec.ts` looks for every mark in the finished
pictures at every stage and fails on one that is cut.
`tests/unit/pattern-marks.test.ts` checks that the data and the skins agree.

What floats round the body (Glacelle's flakes) is drawn `inTheAir`
(`champion-redesign/kit.ts`): no print or seam is laid on it.
