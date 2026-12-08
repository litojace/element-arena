# App Store screenshots

Nine landscape screenshots of the real game, at the iPhone and iPad sizes
App Store Connect asks for, each laid out as a marketing shot in the style
of the big App Store games: a big headline, a background in the shot's own
colour with rays, the real game screen tilted in an ink frame, and a
champion breaking out of it. They are rendered by a script, so they can be
made again whenever the game changes:

```bash
npx playwright test --config scripts/app-store/playwright.config.ts
```

The files land in `app-store-screenshots/` (not committed):

| Folder           | Display in App Store Connect                                       | Size (landscape) |
| ---------------- | ------------------------------------------------------------------ | ---------------- |
| `iphone-medium/` | iPhone with Dynamic Island, medium display (iPhone 16 / 17 Pro)    | 2622 × 1206      |
| `iphone-large/`  | iPhone with Dynamic Island, large display (iPhone 16 / 17 Pro Max) | 2868 × 1320      |
| `ipad-13/`       | iPad 13" display (iPad Pro 13" M4 / M5, iPad Air 13")              | 2752 × 2064      |
| `raw/`           | The plain captures, before the layout (PNG; also valid uploads)    | as above         |

App Store Connect **requires** the iPhone medium display set and, since the
app runs on iPad, the **iPad 13" display** set. It accepts 1 to 10
screenshots per size in PNG or JPEG, without alpha channels. The iPhone
large set is optional: upload it too, so Pro Max owners see screenshots
made at their phone's size. The smaller iPads (12.9", 11", and older) use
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

| #   | Screen                                       | Kicker / headline                                                 | Colour       | Champion |
| --- | -------------------------------------------- | ----------------------------------------------------------------- | ------------ | -------- |
| 1   | Four players against Lumiwick, warnings down | Co-op raids · 1–4 players · 7 giant bosses / SQUAD UP. BOSS DOWN. | `mode-raids` | Pyranda  |
| 2   | Pyranda against Glacelle, both mid-cast      | Real-time duels · best of five / 1V1 ME, BESTIE                   | `mode-duel`  | Glacelle |
| 3   | The Fighters roster                          | Find your main / 18 FIGHTERS. 9 ELEMENTS.                         | `el-psychic` | Voltkit  |
| 4   | A 2v2, Pyranda's ultimate landing            | 2v2 team battles / BRING YOUR DUO                                 | `mode-teams` | Pangrove |
| 5   | A four-way free-for-all                      | Free-for-all · last one standing / EVERYONE VS. EVERYONE          | `mode-ffa`   | Shadopus |
| 6   | The Spire's floor 50, the Ascendant Prismell | The Spire · up to 4 players / CLIMB 70 FLOORS                     | `mode-spire` | Astrabun |
| 7   | The Plaza at midday                          | Hang out, play games, make friends / THE PLAZA IS THE VIBE        | `el-nature`  | Sunbara  |
| 8   | The Shop, a Legendary skin on the stage      | Hundreds of skins · try any on free / FITS FOR DAYS               | `el-fire`    | Halcyra  |
| 9   | The Shop's Pets tab, the crowned Quillpup    | Sproutling · Quillpup · Shellkin / PETS THAT TAG ALONG            | `el-aura`    | Mossloth |

Every number is checked against the code (18 `FIGHTER_IDS`, 70
`SPIRE_FLOORS`, seven raid bosses, `RULES.roundsToWin` 3): recheck them
when the game changes (CLAUDE.md, "What goes out uses the latest
information"). The store build has no Beta mark, and the script hides
`.beta-tag` in case a screen shows one.

## How they are made

`scripts/app-store/screenshots.spec.ts` runs the real client in the visual
harness (`tests/visual`), signed in as "Blaze" with Pyranda as their
fighter. Battles are the real server simulation running in the page,
stepped one tick at a time with scripted inputs, so a run draws the same
frames. The browser emulates each iPhone: its size in points at 3x, touch,
and the safe-area insets around the Dynamic Island. Each capture is then
laid out with Poster's faces (Anton headlines, a Barlow Condensed kicker
on a gold tag) and the champion drawn by the game's own `creatureSvg`,
smiling. On a phone the headline runs across the top and the screen sits
below it, shifted toward the side away from the champion; on an iPad the
headline is bigger and the screen takes less of the width. The App Store
rounds the corners, so nothing that matters sits in them.

The iPad set is the game's own iPad layout, not the phone's shots scaled
up: the browser is the iPad app's web view (iPadOS says it is a Mac with
touch, as in `tests/visual/ipad-app-screens.spec.ts`) at the iPad Pro 13"
size, 1376 × 1032 points at 2x, with only the home bar's inset (an iPad
has no notch). See [the iOS app, iPad](ios-app.md#ipad).

To change a shot's words, colour or champion, edit `STORE` in `scripts/app-store/screenshots.spec.ts`; to change the screen, its scene in `scripts/app-store/scenes.ts` (the Spire, Shop and Pets scenes live there too, shared with the README). The README's pictures use the same scenes (`scripts/readme/`, [development](development.md#readme-pictures)).
`SCENES=duel,ffa` renders only those (by scene name); `RAID_BOSS` and `RAID_ATTACK` try
another boss.

App Review Guideline 2.3.3 asks that screenshots "show the app in use";
text overlays are allowed. Keep every shot a real screen of the game.
