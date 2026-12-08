# App Store creative assets: header and search results

Key art for the App Store's product page **header** and **search results**
(new in App Store Connect for iOS 27 and iPadOS 27). They are optional;
without them the App Store shows the screenshots
([app-store-screenshots.md](../app-store-screenshots.md)) as before.

| File                                                               | Where it goes                                                        |
| ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| [universal-5244x2950.png](creative-assets/universal-5244x2950.png) | Header, with "Use header asset in search results" ticked: both slots |
| [header-3840x1646.png](creative-assets/header-3840x1646.png)       | Header only (21:9)                                                   |
| [search-3840x2560.png](creative-assets/search-3840x2560.png)       | Search results only (3:2)                                            |

Use either the universal file alone, or the header and search files
together. The dedicated pair give the three heroes more room in each slot
(the universal file's safe area is the smallest of the three).

## Apple's specifications (read 8 Dec 2026)

From [Creative assets specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications/):

| Placement           | Aspect | Size                       | Art safe area                     | Files       |
| ------------------- | ------ | -------------------------- | --------------------------------- | ----------- |
| Product page header | 21:9   | 3840 × 1646                | 1646 × 661 at (1097, 493)         | PNG         |
| Search results      | 3:2    | 1920 × 1280 to 3840 × 2560 | at most 2168 × 1030 at (836, 765) | JPEG or PNG |
| Universal asset     | 16:9   | 5244 × 2950                | 1402 × 962 at (1921, 660)         | PNG         |

- "Images can't include alpha channels or transparencies." The generator
  writes 8-bit RGB PNGs with no alpha channel.
- Key characters go inside the art safe area; the rest of the canvas is
  "auxiliary art" that some devices and orientations crop. The universal
  safe area sits above the middle of the canvas (Apple's numbers).
- App Review Guideline 2.3.14: the art must be about the app's content or
  brand, suitable for all ages (4+), with no other apps, unverifiable
  claims or prices. Apple's
  [asset best practices](https://developer.apple.com/app-store/asset-best-practices/)
  also rule out website URLs, copyright symbols, other platforms' logos and
  Apple awards, and ask for a short phrase at most if there is text.

Apple's own templates (Figma, Photoshop, Pixelmator, Sketch) are linked
from the best-practices page. Check the art in App Store Connect's
**Preview** before submitting: it shows each placement on iPhone and iPad
in both orientations.

## Two versions (owner to pick)

Each slot has two files: v1 (`<name>.png`) and v2 (`<name>-v2.png`).
Upload one version; the other is deleted from the repo once the owner picks.

- **v1:** Poster backdrop, nine champions in element rings, flat comet shots.
- **v2 (default):** a clear duel on the real Lily Marsh court
  (`ARENAS["tide-pools"]`), painted by the game's own court art
  (`apps/client/src/courts`, with its stands, apron and surrounding marsh,
  via `scripts/store-art/court-entry.ts`) and laid back in perspective row
  by row, so the ground runs the full width below the horizon (no board edges). Cindrake breathes fire and
  Tidefin throws a wave; the two crash in a flash between them. Each acts its
  move with its own limbs (`scripts/store-art/pose.ts` turns the arms, legs,
  tail and head round the joints the match rig uses). Pangrove and Duskveil
  fight out of focus behind. Speed lines and a smear on the two lunging
  heroes. (An earlier v2 had Voltkit leaping in with lightning over the
  middle; the owner asked why it was there, so it is out: the duel reads
  clearer.)

### More options: v3 to v5 (header and search only)

The owner asked for more options, in the header and search sizes only
(`<name>-v3.png` to `-v5.png`). They use the same renderer as v2, with
another court and pair from `SCENES` in `scripts/store-art/key-art-v2.ts`:

| Option | Court            | Duel                                    | Behind             |
| ------ | ---------------- | --------------------------------------- | ------------------ |
| v2     | Lily Marsh       | Cindrake (Fire) vs Tidefin (Water)      | Pangrove, Duskveil |
| v3     | Neon Rooftop     | Voltkit (Electric) vs Shadopus (Shadow) | Coilemur, Astrabun |
| v4     | Bamboo Dojo      | Astrabun (Psychic) vs Pangrove (Nature) | Halcyra, Glacelle  |
| v5     | Sandstorm Canyon | Terradon (Earth) vs Auralynx (Aura)     | Pyranda, Mossloth  |

The sky runs from the left hero's element colour to the right one's, and
each cast takes its element's colour. Most champions' arms are small in
profile, so their action is mostly the lean, the stride and the tail;
Astrabun also winds its hammer up behind its head.

## What is in the picture (v1)

Drawn from the game's own art, in vectors, so it is sharp at 5K:
champions from `creatureSvg` (through `scripts/app-store/compose.ts`, the
screenshots' helpers) and Poster's colour tokens, no new colours.

- **In the safe area:** Cindrake (Fire) and Tidefin (Water) fire at each
  other in their element rings; their shots meet in a gold burst, and
  Voltkit (Electric) leaps out of it with bolts.
- **Round them, in the auxiliary art:** Terradon, Lumoth, Pangrove,
  Duskveil, Mystowl and Auralynx in their own element rings, casting in
  (as many a side as fit: three on the universal and header canvases, two
  on search), on a meadow court with the arena ring.
- **No words and no logo.** The App Store lays the app's name, icon and Get
  button over these slots itself, and the safe areas are too small for the
  TUSSLETAILS wordmark next to three champions; a logo outside the safe
  area could be cut. So nothing in the art needs translating either.

Every champion is one of the 18 on `main` (`FIGHTER_IDS`), with its
element from `CHARACTERS`.

## Making them again

```bash
npx tsx scripts/store-art/creative-assets.ts            # v2, all three, into docs/store/creative-assets/
ART=v1 npx tsx scripts/store-art/creative-assets.ts     # v1
ART=v3,v4,v5 npx tsx scripts/store-art/creative-assets.ts  # the other options (header and search)
npx tsx scripts/store-art/creative-assets.ts header     # one
GUIDES=1 OUT_DIR=/tmp/ca npx tsx scripts/store-art/creative-assets.ts   # with Apple's safe area drawn on
```

In a cloud container, add
`PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.

## Uploading (the owner)

App Store Connect → Apps → TussleTails: Live Battles → the iOS version in the sidebar →
**Product Page Information** → the **Header and Search Results** tab:

1. **Header**: drag the file in (or **Browse Assets**), **Save**.
   - Universal: upload `universal-5244x2950.png` and tick **Use header
     asset in search results**.
   - Dedicated: upload `header-3840x1646.png` here, then
     `search-3840x2560.png` under **Search Results**.
2. **Preview** to see it on iPhone and iPad, then submit with the version.

Or upload them first to **Asset Library** (+ → **Upload Creative Assets**);
once approved there, they can be put in either slot without another
review.
