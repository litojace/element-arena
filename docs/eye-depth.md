# Eye depth by rarity

Every champion's iris has depth, and a rarer skin's iris has more (owner,
15 Dec, picked "B" from the proposal sheets). Code:
`apps/client/src/skins/eye-depth.ts`, drawn from `creatureLayers` in
`creature-design.ts`. Test: `tests/unit/eye-depth.test.ts`.

## Why

An audit of all 522 looks (`scripts/skins/eye-audit.ts`, the 18 champions
and 504 skins) found these problems:

- Voltkit draws its iris in the skin's `accent`. Where that accent is a
  deep blue or purple (Astral Court, Wa no Kokoro, Birthstone, Hero Squad,
  Alma Mexicana, Stars & Stripes), the iris melted into the pupil's ink,
  and the eye read as one black blot.
- The irises were flat everywhere: one colour, the same at every rank.

## The rules

1. **The iris reads against the ink.** `irisColour` keeps any ring with a
   WCAG contrast of at least 3 (`IRIS_MIN_CONTRAST`) against the ink
   `#1b1636`. A ring below that is lifted toward white, in steps of 10%,
   until it reaches 3. The rule works from the two colours, not from a list
   of champions, so it also covers a new skin.
2. **Depth sits on the crescent the pupil leaves.** These layers go on in
   order:

   | Rank                | What the iris gets                                                                                                                                                  |
   | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Base look, Common   | A lighter band at the bottom (the iris mixed 45% toward white)                                                                                                      |
   | Rare                | The band, plus a shade under the lid (mixed 50% toward the ink)                                                                                                     |
   | Epic                | The band, the shade, plus a deep rim round the edge (62% toward the ink, 1.4 wide)                                                                                  |
   | Legendary, Mythical | The band, the shade, the rim, plus a bright line along the lower edge (80% toward white, opacity .7), under the set's own finish ([mythic-eyes.md](mythic-eyes.md)) |

3. **A near-white iris stays plain.** Shade would only grey it over
   (Auralynx's Cherry Blossom).
4. **Nothing from behind.** The back view draws no eyes.

The finish's arc stays the brightest line on a Legendary's iris: the bright
lower line is fainter (opacity .7, under the .9 that
`legendary-eyes.test.ts` holds for the arc).

## Looking at it

```bash
npx tsx scripts/skins/eye-flag-sheet.ts <out.png> voltkit-astral-court,voltkit-stormcrown
```

This draws head close-ups (front, side, behind) and the fighter at battle
size. `scripts/skins/eye-audit.ts <out.json>` measures every look again:
how far the iris sits from the ink, how far the eye's edge sits from the
face, and how much of the eye shows.
