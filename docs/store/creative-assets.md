# App Store creative assets: header and search results

Key art for the App Store's product page **header** and **search results**
(new in App Store Connect for iOS 27 and iPadOS 27). They are optional;
without them the App Store shows the screenshots
([app-store-screenshots.md](../app-store-screenshots.md)) as before.

The owner picked **v8, "Open-mic night"** (15 Dec), after asking for
playful ideas with a story, jokes between the champions and plenty to spot:
a little theatre where three champions sing their hearts out to a packed
hall. Every champion, pet and colour is the game's own.

The owner uploaded the two v8 files to App Store Connect on 15 Dec 2026.

| File                                                               | Where it goes        |
| ------------------------------------------------------------------ | -------------------- |
| [header-3840x1646-v8.png](creative-assets/header-3840x1646-v8.png) | Header (21:9)        |
| [search-3840x2560-v8.png](creative-assets/search-3840x2560-v8.png) | Search results (3:2) |

There is no universal file for v8, so the two slots each get their own
file, and "Use header asset in search results" stays unticked. The
screenshots are unchanged
([app-store-screenshots.md](../app-store-screenshots.md)).

## v9: the same night with the 2.0 champions (approved, for 2.0)

The owner, 24 Dec: "giữ cảnh sân khấu hát, thay tướng mới vào" (keep the
theatre, put the new champions in). v9 is v8's scene, jokes, framing and
light, played by the 2.0 champions. **v8 stays what the store shows for
1.1;** v9 is for 2.0.

**Approved by the owner on 25 Dec** (passed on by the coordinating session):
the two files below, as on `claude/store-art-2-0-pictures` at ab30ebd93
(sha256 01e13216… header, 4445400a… search). The owner uploads them, and only
with 2.0. The scene stays exactly as it is. Before 2.0 ships, both are drawn
once more from the final champions and compared with the approved files; if
anything visible differs, they go back to the owner, old beside new.

**Compared on 1 Jan 2027** (not replaced): the five champions' own bodies look
the same, but the outfits' and pets' 2.0 drawings came after v9. Both
Quillpups (the rocker has a red mohawk and a guitar, the DJ another face),
Mystowl's graduate cap and jacket, and the crowd's hats and bows differ, so the
final take goes back to the owner.

| File                                                               | Where it goes        |
| ------------------------------------------------------------------ | -------------------- |
| [header-3840x1646-v9.png](creative-assets/header-3840x1646-v9.png) | Header (21:9)        |
| [search-3840x2560-v9.png](creative-assets/search-3840x2560-v9.png) | Search results (3:2) |

- **One scene, two casts.** `v8/spotlight.ts` draws the night for both; what
  is measured on the bodies is in a cast (`v8/cast.ts`):
  `v8/classic-cast.ts` for version 1's, `v9/new-cast.ts` for the 2.0 ones.
  A later redrawing of the champions gets a cast, not a copy of the scene.
- **The arms are the game's own**, posed for the song (`bent-arms.ts`): bent
  along another spine, or the game's raised arm turned up. They hang from
  under the torso as in the game; a bent arm comes round in front of the
  chest from its elbow on. A paw closes on
  its microphone (`v9/grip.ts`), and Cindrake's stand runs from the floor
  through its paw to its mouth.
- **The mouths** open where each 2.0 face has its own (`v9/song.ts`); the
  generator stops with the champion's name if a face changes.
- **What changed besides the champions:** the microphones are drawn in more
  detail; Tidefin's blade is on its back; Voltkit's free paw is
  on the side away from its cable; two music notes and the sparks moved
  clear of the new ears; the soft light round the glow sticks and lamps
  no longer ends in a straight line.
- **The shadows** on the stage (`v9/soft-shadows.ts`): one soft shape per
  lamp in the floor's violet, rounded so fins and spikes don't smear across
  the floor, darkest at the feet. v8 keeps its own (`v8/shadows.ts`).
- `tests/unit/store-art-open-mic.test.ts` checks that every picture in both
  is a whole SVG, the mouths and grips are there, and the stand's foot is in
  Apple's safe area. The generator also stops on a picture that doesn't draw.

## What is in the picture (v8)

Drawn in vectors (`scripts/store-art/v8/`), so it is sharp at 4K: champions
from `creatureSvg` with their 0.8 outline, pets from `petSvgById`, colours
from the tokens. The props and the theatre (microphones, speakers, lamps,
curtains, mirror ball, footlights, neon sticks) are drawn for this picture
in the game's ink and tokens (`props.ts`, `scenery.ts`); they are not game
art.

- **In the safe area, the three singers:** Cindrake (Fire) in the middle,
  belting with its head back, one paw on a tipped microphone stand and a
  fist in the air; Tidefin (Water) and Voltkit (Electric) either side, each
  with a microphone at its mouth in one paw and the other paw up. Their
  mouths are opened in song by the script (`perform.ts`); the game's art is
  not changed. A rockstar Quillpup has walked into the front of Cindrake's
  beam for a set of its own.
- **Round them, on the stage:** two speakers that run off Voltkit's tail (a
  cable and sparks), Mystowl in a mortarboard on one and a DJ Quillpup on
  the other; Lumoth, a moth, dizzy among the lights; three stage lamps, four
  coloured wash lights, a mirror ball, confetti, velvet curtains, footlights.
- **The crowd:** it stands between us and the stage, so it is the biggest
  thing in the picture: three rows seen from behind, heads and shoulders,
  cheering and holding neon sticks. The frame's bottom edge and sides cut
  it, as a photograph from the back of a hall would (the owner's call, 15
  Dec: a crowd in front of the singers must be bigger than they are). Fans
  come in skins (Starlight Idol, Neon Campus, Rainy Day, Wayfarer), and the
  same champion appears more than once, as it would among players.
- **Light:** each figure on the stage casts a shadow per lamp across the
  floor (`shadows.ts`); nothing in the air casts one. The neon sticks are
  drawn as light, with no ink line: a white core, a colour body, a soft glow.
- **No champion on the stage is cut by the canvas.** The header shows the
  whole house; the search art, which is narrower, shows the middle of the
  same crowd.
- **No words, no digits and no logo:** the App Store lays the app's name,
  icon and Get button over these slots itself.

The pick before it, **v7** (9 Dec: the sticker squad, all 18 champions as
die-cut stickers on a bright field, Voltkit in the middle on a gold burst;
`scripts/store-art/v7/`), stays in the folder, with **v4** (8 Dec: Astrabun
vs Pangrove on Bamboo Dojo). Two other v8 directions (a winners' podium
where a tortoise beats the hare; a capybara in a hot spring with pets
stacked on its head) were shown and not picked, and are not kept. v6 and
two other v7 directions were turned down earlier and are not kept.

## Apple's specifications (read 8 Dec 2026, again 24 Dec: unchanged)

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
npx tsx scripts/store-art/creative-assets.ts            # v9, for 2.0 (header and search)
npx tsx scripts/store-art/creative-assets.ts header     # one
ART=v8 npx tsx scripts/store-art/creative-assets.ts     # v8, what the store shows for 1.1
ART=v7 npx tsx scripts/store-art/creative-assets.ts     # v7, the pick before
ART=v4 npx tsx scripts/store-art/creative-assets.ts     # v4, the pick before that
ART=v2 npx tsx scripts/store-art/creative-assets.ts     # v2, all three sizes
ART=v1 npx tsx scripts/store-art/creative-assets.ts     # v1
GUIDES=1 OUT_DIR=/tmp/ca npx tsx scripts/store-art/creative-assets.ts   # with Apple's safe area drawn on
```

To make v8 to upload, use the stored files: drawn again on the 2.0 branch it
differs a little (Voltkit's version 1 face lost the shade round its eyes, and
the soft light above).

In a cloud container, add
`PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.

## Uploading (the owner)

App Store Connect → Apps → TussleTails: Live Battles → the iOS version in the sidebar →
**Product Page Information** → the **Header and Search Results** tab:

1. **Header**: drag `header-3840x1646-v8.png` in (or **Browse Assets**),
   **Save**. Leave **Use header asset in search results** unticked.
2. **Search Results**: drag `search-3840x2560-v8.png` in, **Save**.
3. **Preview** to see it on iPhone and iPad, then submit with the version.

Or upload them first to **Asset Library** (+ → **Upload Creative Assets**);
once approved there, they can be put in either slot without another
review.
