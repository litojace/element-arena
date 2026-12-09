# App Store screenshots

Nine landscape screenshots of the real game, at the sizes App Store Connect
asks for, each laid out as a marketing shot in one frame, **the sticker
squad** (v7; owner's pick, 9 Dec, with the header and search art:
[store/creative-assets.md](store/creative-assets.md)): the real game
screen at its best moment in its device, a big cream headline with a gold
kicker, and two of the game's champions as die-cut stickers on a gold
floor, over rays in the shot's own colour. The words' side alternates
from shot to shot. They are rendered by a script, so they can be made
again whenever the game changes:

```bash
npx playwright test --config scripts/app-store/playwright.config.ts
```

The files land in `app-store-screenshots/` (not committed); the current
set is kept in [store/screenshots/](store/screenshots/) for the owner to
upload (`iphone-medium/` and `ipad-13/`, nine each, in order):

| Folder           | Display in App Store Connect                                    | Size (landscape) |
| ---------------- | --------------------------------------------------------------- | ---------------- |
| `iphone-medium/` | iPhone with Dynamic Island, medium display (iPhone 16 / 17 Pro) | 2622 × 1206      |
| `iphone-large/`  | Optional: iPhone with Dynamic Island, large display (Pro Max)   | 2868 × 1320      |
| `ipad-13/`       | iPad 13" display (iPad Pro 13" M4 / M5, iPad Air 13")           | 2752 × 2064      |
| `raw/`           | The plain captures, before the layout (PNG; also valid uploads) | as above         |

App Store Connect **requires** the iPhone medium display set and, since the
app runs on iPad, the **iPad 13" display** set. It accepts 1 to 10
screenshots per size in PNG or JPEG, without alpha channels. The iPhone
large set is optional (App Store Connect scales the medium set for it), so
the default deliverable is the medium and iPad sets; `DEVICES=iphone-large`
renders it if a store page ever wants it. The smaller iPads (12.9", 11", and older) use
the 13" set scaled down when they have none of their own. The 13" slot also
accepts the old 12.9" size, 2732 × 2048, but the script makes 2752 × 2064,
the size of today's 13" iPads (checked 6 Dec 2026).

The designed files are JPEG (quality 92), so they have no alpha channel,
as App Store Connect asks. `DEVICES=ipad-13` (or `iphone-medium`,
`iphone-large`, comma separated) renders only those sizes, and
`FRAME_ONLY=1` lays out the raw captures again without playing the game,
to iterate on the design in seconds. Upload the files in their numbered order: the first is the
one people see first, in search results and on the product page. Sizes and
rules: [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications).

## The screenshots

In upload order; the first is the hook. Headlines are in the game's English
voice (docs/localization.md, "English (en)"); each background takes the
colour the game already gives that mode or element (`--mode-*`, `--el-*`,
read from the tokens, never retyped).

| #   | Screen              | Headline                 | Kicker                           | Stickers                                   | Colour       |
| --- | ------------------- | ------------------------ | -------------------------------- | ------------------------------------------ | ------------ |
| 1   | A raid on Lumiwick  | SQUAD UP. BOSS DOWN.     | Co-op raids · 1–4 players        | Wombolder, Tidefin                         | `mode-raids` |
| 2   | A duel              | 1V1 ME, BESTIE           | Real-time duels · best of five   | Cindrake, Glacelle                         | `mode-duel`  |
| 3   | The Fighters screen | 18 FIGHTERS. 9 ELEMENTS. | Find your main                   | Voltkit, Astrabun                          | `el-psychic` |
| 4   | A 2v2               | BRING YOUR DUO           | 2v2 team battles                 | Halcyra, Pangrove                          | `mode-teams` |
| 5   | A free-for-all      | EVERYONE VS. EVERYONE    | Free-for-all · last one standing | Coilemur, Shadopus                         | `mode-ffa`   |
| 6   | The Spire           | CLIMB 70 FLOORS          | The Spire · up to 4 players      | Sunbara, Duskveil                          | `mode-spire` |
| 7   | The Plaza           | THE PLAZA IS THE VIBE    | Hang out · play · make friends   | Mossloth, Lumoth                           | `el-nature`  |
| 8   | The Shop            | FITS FOR DAYS            | Hundreds of skins                | Pyranda in a Mythical and a Legendary skin | `el-fire`    |
| 9   | Pets                | PETS THAT TAG ALONG      | Sproutling · Quillpup · Shellkin | A Sproutling and a Quillpup                | `el-aura`    |

The fights (1, 2, 4, 5, 6) are captured at their peak: ultimates go off in
the last ticks (`MOMENTS` in `screenshots.spec.ts`), the battle runs on in
an 8-frame burst (saved to `raw/<device>/burst/`), and the frame with the
most effects is kept unless `PICK` names one (`PICK=raid:3`); the picks
made by eye are in the script. Every real screen is shown whole, at its own aspect, inside a device frame whose bezel keeps the rounded corners off the HUD (owner, 8 Dec). No sticker's face is covered or
turned away, and no word sits on busy art.

Every number is checked against the code (18 `FIGHTER_IDS` in 9
elements, 70 `SPIRE_FLOORS`, `PARTY_SIZE` 4, `RULES.roundsToWin` 3, 486
skins in `SKIN_ART`; 9 Dec): recheck them
when the game changes (CLAUDE.md, "What goes out uses the latest
information"). The store build has no Beta mark, and the script hides
`.beta-tag` in case a screen shows one.

## How they are made

`scripts/app-store/screenshots.spec.ts` runs the real client in the visual
harness (`tests/visual`), signed in as "Blaze". Battles are the real server
simulation running in the page, stepped one tick at a time with scripted
inputs, so a run draws the same frames; the store set swaps in other
champions and holds the raid boss clear of the squad (`MOMENTS`), which the
README's pictures never see. The browser emulates each device: its size in
points at its scale, touch, and the safe-area insets. Each capture is then
laid out by `scripts/store-art/v7/shots.ts` with Poster's Anton (headline
and kicker), the game's colour tokens and its own art (`creatureSvg`,
skins, `petSvgById`); no page is written with a letter in a fallback font
(`assertNoFontFallback`). `STYLE=v4` lays out the set before it instead
(`scripts/app-store/compose.ts`: a panorama with a composition per shot
and the wordmark). The App Store rounds the corners, so nothing that matters sits
in them.

The iPad set is the game's own iPad layout, not the phone's shots scaled
up: the browser is the iPad app's web view (iPadOS says it is a Mac with
touch, as in `tests/visual/ipad-app-screens.spec.ts`) at the iPad Pro 13"
size, 1376 × 1032 points at 2x, with only the home bar's inset (an iPad
has no notch). See [the iOS app, iPad](ios-app.md#ipad).

To change a shot's words, colour or stickers, edit `SHOTS_V7` in `scripts/store-art/v7/shots.ts`; to change the screen, its scene in `scripts/app-store/scenes.ts` (the Spire, Shop and Pets scenes live there too, shared with the README). The README's pictures use the same scenes (`scripts/readme/`, [development](development.md#readme-pictures)).
`SCENES=duel,ffa` renders only those (by scene name); `RAID_BOSS` and `RAID_ATTACK` try
another boss.

App Review Guideline 2.3.3 asks that screenshots "show the app in use";
text overlays are allowed. Keep every shot a real screen of the game.
