# App Store creative assets: header and search results

Key art for the App Store's product page **header** and **search results**
(new in App Store Connect for iOS 27 and iPadOS 27). They are optional;
without them the App Store shows the screenshots
([app-store-screenshots.md](../app-store-screenshots.md)) as before.

The owner picked **v7, the sticker squad** (9 Dec), after asking for the
header and search art "in a different way, inspired by famous games": all
18 champions as die-cut stickers (the game's ink rim, then a cream edge)
on one bright field, Voltkit in the middle on a gold burst. The lessons
taken from the big games' store pages are composition only (big
characters looking at you, one clear hero, a clean graded field); every
champion, colour and line is the game's own.

| File                                                               | Where it goes        |
| ------------------------------------------------------------------ | -------------------- |
| [header-3840x1646-v7.png](creative-assets/header-3840x1646-v7.png) | Header (21:9)        |
| [search-3840x2560-v7.png](creative-assets/search-3840x2560-v7.png) | Search results (3:2) |

There is no universal file for v7, so the two slots each get their own
file, and "Use header asset in search results" stays unticked. The
screenshots use the same sticker frame
([app-store-screenshots.md](../app-store-screenshots.md)).

## What is in the picture (v7)

Drawn in vectors from the game's own art (`scripts/store-art/v7/`:
`key-art.ts`, `kit.ts`), so it is sharp at 4K: champions from
`creatureSvg` with their 0.8 outline, colours from the tokens (`--el-aura`
and `--el-water` for the field, `--gold` for the floor and the burst,
`--paper` for the sticker edge, `--ink`).

- **In the safe area:** Voltkit (Electric), arms open, on the burst, with
  Cindrake and Astrabun either side and Tidefin, Mystowl, Lumoth and
  Auralynx behind.
- **Round them, in the auxiliary art:** the rest of the roster in rows,
  bigger towards the front. The header shows all 18 (`FIGHTER_IDS`); the
  search art, which is narrower, shows 11.
- **No champion is cut by the canvas:** one whose sticker would cross the
  edge is left out of that placement. Stars keep clear of the edges too.
- **No words and no logo:** the App Store lays the app's name, icon and
  Get button over these slots itself.

The pick before it, **v4** (8 Dec: Astrabun vs Pangrove on Bamboo Dojo),
stays in the folder. v6 (pairs sparring with the game's own skill effects)
and two other v7 directions (nine element panels; Lumiwick's raid
painting) were turned down and are not kept.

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

## The earlier options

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

### v3 to v5 (header and search only)

The owner asked for more options, in the header and search sizes only
(`ART=v3,v4,v5`). They use the same renderer as v2, with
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
Astrabun also winds its hammer up behind its head. In v4, Pangrove thrusts
both arms forward to cast (the owner saw the first v4 with its arm lying
across its face: the lunge's raised arm was made for Tidefin's fin-blade).

## What was in the picture (v1)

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
npx tsx scripts/store-art/creative-assets.ts            # v7, the pick (header and search)
npx tsx scripts/store-art/creative-assets.ts header     # one
ART=v4 npx tsx scripts/store-art/creative-assets.ts     # v4, the pick before
ART=v2 npx tsx scripts/store-art/creative-assets.ts     # v2, all three sizes
ART=v1 npx tsx scripts/store-art/creative-assets.ts     # v1
GUIDES=1 OUT_DIR=/tmp/ca npx tsx scripts/store-art/creative-assets.ts   # with Apple's safe area drawn on
```

In a cloud container, add
`PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.

## Uploading (the owner)

App Store Connect → Apps → TussleTails: Live Battles → the iOS version in the sidebar →
**Product Page Information** → the **Header and Search Results** tab:

1. **Header**: drag `header-3840x1646-v7.png` in (or **Browse Assets**),
   **Save**. Leave **Use header asset in search results** unticked.
2. **Search Results**: drag `search-3840x2560-v7.png` in, **Save**.
3. **Preview** to see it on iPhone and iPad, then submit with the version.

Or upload them first to **Asset Library** (+ → **Upload Creative Assets**);
once approved there, they can be put in either slot without another
review.
