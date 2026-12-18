# Story mode: the four mock pictures

**Seen by the owner on 17 Dec** (the four Vietnamese pictures, mocks 2 and
3 as fixed in `79d526a`; as the lead relayed): no change asked. That is
not an approval of screens: the build sessions bring real screens back for
that. **None of this is in the game.** Each
picture was taken in the game's own client (the visual harness), drawn by
the game's own renderers, at a phone in landscape (844 × 390, two pixels a
point), in English and in Vietnamese. The strip under each picture says
what it is.

The code that made them is on a throwaway branch, never to be merged:
`claude/story-mock-code` (commit `68ed7ed`), in
`tests/visual/harness/story-*.ts` and `tests/visual/story-mock.spec.ts`.

| Picture                                                                          | Shows                                                               | Drawn by the game                                                                                                                                                                                                                                                                        | New in the mock                                                                                                                                                                    |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01-comic-panel-en](01-comic-panel-en.webp) · [vi](01-comic-panel-vi.webp)       | One comic page: chapter 1, panels 2 and 3 with the reply choice     | Terradon, Wombolder and "you" (Voltkit) from the battle rig in its own poses (idle, victory, hurt: `animation/rig.ts`); Wombolder's close-up is the game's mood art (happy: `creature-design.ts`); the rocks are the Plaza's (`hub-art/gfx.ts`); Poster's fonts and tokens               | The panel frames, bubbles with their tails, lettered sound, the reply buttons, the page's layout                                                                                   |
| [02-region-corner-en](02-region-corner-en.webp) · [vi](02-region-corner-vi.webp) | A corner of chapter 1's region: Pillarfoot's square, Stonewool Vale | Houses, pines, rocks from the Plaza's art kit; cobbles, grit and tufts from its ground art; champions from the rig at the Plaza's size; residents from the pets' painter in Shop looks (Gentleman, Cinnamon, Acorn Scout); the Plaza's own coins, gear, clock, Map, Emote, Dash and Jump | The sand ground and the layout; the Humming Pillar, the notice board, the amber; the red World button, the region's name plate, stars, the quest chip, Talk, the resident's bubble |
| [03-world-map-en](03-world-map-en.webp) · [vi](03-world-map-vi.webp)             | The world map                                                       | The Raids screen's backdrop and masthead, with its red Back, its tabs and the kit's gold button (real classes: `raid-screen.css`, `play-modes.css`, `kit.css`); the seven Keepers' splash art; their roster colours; Wombolder's and Terradon's avatars                                  | The map itself: stops, trail, the Spire's bands, the chapter card; the colour `--mode-story`                                                                                       |
| [04-plaza-gate-en](04-plaza-gate-en.webp) · [vi](04-plaza-gate-vi.webp)          | The Plaza's south gate as the Trailhead                             | Everything: it is the real Plaza scene, running, with its HUD                                                                                                                                                                                                                            | The words over the arch (the Photo Spot's own sign recipe, `signWords`), the signpost, and one more spot ("Story")                                                                 |

## Design check

How the mocks map to the design rules in CLAUDE.md.

- **Rule 1, Poster only.** Every new style is under
  `:root[data-ui="poster"]`, in Poster's fonts and tokens.
- **Rule 2, colour has a meaning.**
  - Red is leaving: the region's **World** button (it leaves the region
    for the world map) and the world map's **Back** (the game's own
    `is-leave`).
  - Gold is what to press, and progress on ink: **Continue**; the star
    counts; the gold edge on Talk and on the quest chip (the Plaza's own
    interact button has that edge).
  - Cream is what is chosen: the chosen tab (Map), the chosen stop's ring
    and name on the world map.
  - Words are ink or cream. Colour sits only on elements and Keepers: the
    Earth token (`--el-earth`) on name tags, chapter kickers and the card's
    edge; each Keeper's roster colour on its stop.
  - Reply choices and Skip are ink blocks: neither is the one main action,
    and Skip is a panel's own close, not leaving.
- **Rule 3, one thing, one colour.** A Keeper's stop wears the colour its
  raid already has. The story itself had no colour: `--mode-story`, a leaf
  green (`#a6e06e`), is proposed for it in 04-systems.md and is the only
  new colour in the mocks, accepted by the owner on 17 Dec. It is on the
  world map's rays and on its
  **Story** tag (the tag was gold in the first render; gold is for
  Continue, so the tag took the mode's colour). The gate in mock 4 carries
  no mode colour: its words are drawn by the Photo Spot's own sign recipe.
- **Rule 7, one control for one job.** The region has two maps and each
  has one button: the red **World** button goes out to the world map; the
  **Map** icon on the right is the Plaza's own and opens this region's map
  (where the quests and stage doors are). In the first render both were
  called Map.
- **Rule 4, ink boxes dropped.** Lettered sound (KRUMP!, Zzz, mm~), the
  residents' and champions' names in the region, and a stop's star count
  are bare words with an ink edge. Kept: boxes that are controls or panels
  (buttons, the quest chip, the name plate, the chapter card), and the
  stops' names, which sit on a busy backdrop of rays.
- **Rule 5, sizes.** Touch targets are 44 px or more. The two replies are
  one size. Continue is the kit's own gold button, with its room round the
  label.
- **Rule 6 and 8, clearance and languages.** English and Vietnamese only
  (the design's two). Vietnamese headings come out in Oswald, as the theme
  sets them.
- **Rule 9, no font fallback.** The game's own check
  (`tests/visual/font-fallback.ts`, `assertNoFontFallback`) ran on every
  mock before its picture was written, and on the caption strips: no
  fallback. It reads the page's words; words painted on a canvas (the
  Plaza's names and sign, the region's names and lettered sound) are drawn
  with the game's canvas fonts (`canvas-fonts.ts`) and were checked by eye
  in the zooms.
- **Rule 10, sizes looked at.** 844 × 390 for all four, in both languages.
  667 × 375 for the comic, the region and the world map, in both languages
  (they fit; the world map's stop names sit close together there, and the
  built screen should space its stops for that width). **Not done:**
  852 × 393 with the Dynamic Island's inset, desktop, and Spanish. They
  are mocks for a look, not screens to merge.
- **Rule 11, small marks at 3×.** Crops scaled three times with
  nearest-neighbour, looked at one by one (Vietnamese, the harder case),
  kept in [zoom/](zoom/):
  - comic: the title's marks, KRUMP!, Zzz, a bubble's tail and name tag,
    the "you" tag, a reply button's ends;
  - region: the top row and quest chip, the bubble and its name tag, Mayor
    Plod, Acorn and its note, the player's ring, Talk and Dash, the amber,
    Emote;
  - world map: the masthead, the chosen stop's ring and name, the star
    counts, the card's foot and the gold button; the locked stops and
    their padlocks;
  - gate: the sign's marks, the arch's top, the signpost's three boards,
    the Story button, the player and name.
    Found and fixed on the way: figures cut by a panel's edge at 667 px;
    lettered sound in the panel's own colour (it vanished, so it is cream
    with the element's colour as its shadow); the gate's words crossed by
    the lamp string, then hidden under the Plaza's event line; a resident
    hidden behind the Talk button; a stop's name touching the chosen stop's
    ring; two buttons both called
    Map; a gold tag that wasn't the main action; Terradon's name sitting
    nearer the mayor than Terradon (the last three found by the lead).

## What a mock is not

- **The region's ground is a quick paint.** Sand, patches, the Plaza's
  cobbles. A built region gets its own ground art and its own props
  (cliffs, the canyon, the camp), which don't exist yet.
- **The champions are not the Plaza's walkers.** They are the battle rig
  seen from the front, at the Plaza's size (84 px drawn). In a built region
  they would be the Plaza's own sprites and rigs, turning as they walk.
- **Residents' sizes are a guess** (about 46–50 px tall beside a champion's
  84).
- **The comic's backdrops are flat colour.** Built panels would stand on a
  painting of the place.
- **The gate's signpost** is three plain boards in the first three
  Keepers' colours. It is a placeholder for "the roads go on from here".
- Nothing can be pressed. The pictures are stills.

## Making them again

On the mock branch, with the harness's server on its own port:

```bash
VISUAL_PORT=4180 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  npx playwright test --config tests/visual/playwright.config.ts \
  tests/visual/story-mock.spec.ts -g "comic|region|map |gate" --trace off --workers=2
# then the captions
... -g "captions" --workers=1
```

`MOCK_OUT=<folder>` says where the pictures go.
