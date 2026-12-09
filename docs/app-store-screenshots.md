# App Store screenshots

Nine landscape screenshots of the real game, at the sizes App Store Connect
asks for, each laid out as a marketing shot in the style of the big App
Store games: one composition per shot (a big headline, a sticker or two,
the game's own champion art, the real game screen at its best moment) over
a panorama whose colours, gold ribbon and seam medallions run on from one
shot into the next, so the row reads as one long strip when swiped. They
are rendered by a script, so they can be made again whenever the game
changes:

```bash
npx playwright test --config scripts/app-store/playwright.config.ts
```

The files land in `app-store-screenshots/` (not committed):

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

| #   | Composition (around a real screen)                                                                         | Headline                 | Colour       |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------------------ | ------------ |
| 1   | The wordmark; Lumiwick's raid painting fills half the frame; the squad faces the camera in its danger zone | SQUAD UP. BOSS DOWN.     | `mode-raids` |
| 2   | A diagonal VS split, Cindrake (fire) against Glacelle (ice), a gold lightning seam                         | 1V1 ME, BESTIE           | `mode-duel`  |
| 3   | All 18 champions fanned as a hand of cards, every face and name showing                                    | 18 FIGHTERS. 9 ELEMENTS. | `el-psychic` |
| 4   | The blue duo (Halcyra, Voltkit) and the red duo (Pangrove, Mystowl) back to back                           | BRING YOUR DUO           | `mode-teams` |
| 5   | Four champions charging in from the corners; the closing ring round the screen                             | EVERYONE VS. EVERYONE    | `mode-ffa`   |
| 6   | A tower climbing floors 1 to 70 under a gold medal, Astrabun leaping up it                                 | CLIMB 70 FLOORS          | `mode-spire` |
| 7   | The Plaza edge to edge, chat bubbles, hearts and stars flying out                                          | THE PLAZA IS THE VIBE    | `el-nature`  |
| 8   | Pyranda in four skins (Rare, Epic, Legendary, Mythical) on spotlights                                      | FITS FOR DAYS            | `el-fire`    |
| 9   | Pets peeking round the screen, one sitting on the headline                                                 | PETS THAT TAG ALONG      | `el-aura`    |

The fights (1, 2, 4, 5, 6) are captured at their peak: ultimates go off in
the last ticks (`MOMENTS` in `screenshots.spec.ts`), the battle runs on in
an 8-frame burst (saved to `raw/<device>/burst/`), and the frame with the
most effects is kept unless `PICK` names one (`PICK=raid:3`); the picks
made by eye are in the script. Every real screen is shown whole, at its own aspect, inside a device frame whose bezel keeps the rounded corners off the HUD (owner, 8 Dec). No character's face is covered or
turned away, and no word sits on busy art.

Every number is checked against the code (18 `FIGHTER_IDS`, 70
`SPIRE_FLOORS`, seven raid bosses, `RULES.roundsToWin` 3): recheck them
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
laid out by `scripts/app-store/compose.ts` with Poster's faces (Anton
headlines, kickers, tags and stickers; Archivo in the speech bubbles; the
wordmark keeps its own Barlow tagline), the game's colour
tokens and its own art (`creatureSvg`, skins, `petSvgById`, the raid splash
paintings). The App Store rounds the corners, so nothing that matters sits
in them. The wordmark is `scripts/app-store/wordmark.svg` (owner, 8 Dec):
swap that file to change it.

The iPad set is the game's own iPad layout, not the phone's shots scaled
up: the browser is the iPad app's web view (iPadOS says it is a Mac with
touch, as in `tests/visual/ipad-app-screens.spec.ts`) at the iPad Pro 13"
size, 1376 × 1032 points at 2x, with only the home bar's inset (an iPad
has no notch). See [the iOS app, iPad](ios-app.md#ipad).

To change a shot's words, colour or composition, edit `SHOTS` in `scripts/app-store/compose.ts`; to change the screen, its scene in `scripts/app-store/scenes.ts` (the Spire, Shop and Pets scenes live there too, shared with the README). The README's pictures use the same scenes (`scripts/readme/`, [development](development.md#readme-pictures)).
`SCENES=duel,ffa` renders only those (by scene name); `RAID_BOSS` and `RAID_ATTACK` try
another boss.

App Review Guideline 2.3.3 asks that screenshots "show the app in use";
text overlays are allowed. Keep every shot a real screen of the game.
