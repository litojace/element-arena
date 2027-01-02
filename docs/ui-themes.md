# The game's look: Poster

Every player gets Poster (owner, 27 Nov 2026). The owner had seen the whole
game in two looks, Poster and Showcase, and first asked for both with a
choice; the same evening they chose Poster alone, for good: "Thôi bỏ
showcase đi, đổi vĩnh viễn qua poster luôn" (drop Showcase, switch
permanently to Poster), then "xóa showcase ra khỏi code, chỉ giữ lại
poster". Showcase, the look picker, Settings' Look row and the "asked" flags
are gone from the code (pull request #564; Poster went live with #553). The approved screenshots and the demo CSS are on the
branch `claude/ecstatic-shannon-3ieyzd`, `docs/ui-remodel/themes-demo/`.

On 29 Nov 2026 the owner agreed to remove the look the game had before,
which had stayed underneath Poster while the visual suite moved over ("Đồng
ý xoá giao diện cũ"). Poster is now the only look the code can show.

Code: `apps/client/src/ui-theme.ts`, `themes/poster/`. Tests:
`tests/unit/ui-theme.test.ts`, `tests/visual/ui-theme.spec.ts`,
`tests/visual/poster.spec.ts`.

## How the look is shown

- The page carries `<html data-ui="poster">`, always. `?ui=` in the address
  and `ea-ui` on the device are no longer read; `applyUiTheme()` forgets an
  `ea-ui` a tester or the visual suite left behind.
- `applyUiTheme()` runs first thing in `main.ts`. Poster's stylesheet ships
  in the game's own script, so it goes into `<style id="ui-theme-css">` and
  the attribute is set before the first frame.
- It is not an inline script in `index.html`: those are allowed by hash in
  the Content-Security-Policy and in Render's headers.
- The Lobby fighter's element colour (`setUiElementColour`, which the
  Lobby keeps in step). Poster's chrome has colours of its own, so it is
  `--fighter`, written by one rule in `<style id="ui-fighter-colour">` on
  the few places that still show it (`FIGHTER_COLOUR_HOSTS`: the Lobby, the
  raid room, the battle's sheets) and never on the root: a custom property
  on the root restyles every element on the page at each fighter switch.
  `--ui-coin` and `--ui-coin-deep` are the coins' own gold.

## What is left of the look underneath

Poster is a layer of rules over the shared stylesheets (`style.css`,
`ui/`, `screens/`, each screen's CSS), which were that look's. Those keep
the layout Poster builds on, and also rules Poster overrides everywhere (the
glass tokens and their blur, PLAY's endless glow, `--el` accents). They do
no harm, but they are dead weight: when you find a rule Poster always
overrides, delete it, and check the screens it touched in Poster.

## The visual suite runs in Poster

Every spec runs in Poster, as players see the game: the harness no longer
pins a look (`tests/visual/harness/look-asked.ts` and
`tests/visual/players-look.ts` are gone, with `VISUAL_UI` and
`VITE_VISUAL_LOOK`). The suite moved spec by spec first:

- slice 1, a new player's flows, in #569;
- slice 2, the hub screens, in #581;
- slice 3, the match screens, in #601;
- slice 4a, the raids, in #607, and 4b, the Spire, the rank road and the
  rewards, in #632;
- slice 5, the Plaza, in #754;
- slice 6, the title, sign-in, account and chat, in #756;
- slices 7 to 13 (around a fight, the app around it, cosmetics, the bosses
  and raids on the canvas, the battle's core) in #759 to #767.

The rest moved with the look's removal: the timing and budget specs, and
`skin-thumbnails`, whose "same picture" check now allows the one-pixel
shift of outlines between an SVG and its bitmap. The checks that only
measured the look underneath went with it:

- `glass-readability` is gone;
- `glass` keeps its phone layout checks;
- `light-effects` and `ui-foundation` now check that Poster blurs nothing
  and runs no decorative loop.

**The budgets measure Poster** (27 Nov 2026): `battle-style-budget`,
`match-flow-budget` and `panel-open-budget` check `lookShown(page)`
(`tests/visual/helpers.ts`) and fail if the page shows no Poster, so CI
counts what players' phones pay for. Measured side by side before the switch, on the
cloud container: a duel restyles 4 elements per recalculation at the
median, 16 at p90 and 59 at most in Poster (three runs), 4 / 16 / 59 to 61
underneath; a match reads the layout 0 times per frame in both; a repeat
open of a panel lays the page out 0 to 6 times in Poster, 0 to 5
underneath (the limit is 12). The numbers are on pull request #553. Not
moved: `effect-budget` (it counts the effects engine's own work in the
battle canvas, which no look touches) and the frame-rate profiles
(`battle-performance`, `pvp-performance`, `lobby-perf`).

## Poster's folder

`apps/client/src/themes/poster/`:

- `index.ts` exports `css`, the whole stylesheet as text
  (`import css from "./theme.css?inline"`). More files: `@import` them from
  `theme.css`.
- Every selector sits under `:root[data-ui="poster"]`; no `backdrop-filter`
  (`tests/unit/no-glass.test.ts`, for every sheet of the client: only a raid's
  prism glare blurs) and no animation that runs for ever
  (`tests/unit/ui-theme.test.ts`).
  - **The front door's airship, by the owner's ask (29 Dec 2026):** the
    clouds and the ship behind the title and the forms loop in one rule
    (`welcome-deck.css`, [welcome-deck.md](welcome-deck.md)). It took the
    place of the sunburst's turn (27 Nov). It cannot reach a fight: it
    leaves the page before the Lobby. Nobody aboard moves. It stops with Settings → Reduce motion and on Low graphics.
    `tests/visual/welcome-deck.spec.ts` checks where it runs and stops.
  - **A second motion that never ends, also by the owner's leave (27 Nov
    2026):** the glint on the Lobby's PLAY and the title's "Tap to start",
    a hard-edged bar of light that crosses the button behind its word about
    every 5 s for as long as the button shows. It is **not** a CSS
    animation that runs for ever, and the unit test still fails on one:
    `glint.ts` puts `.is-glinting` on the button for one 0.7 s sweep
    (`poster-glint` in `lobby.css`, `poster-glint-prompt` in `screens.css`)
    and takes it off again, so between sweeps nothing of it animates. Its
    timer stops when the button does not show (the Lobby covered by a
    panel, or closed for a battle or the Plaza; the title gone), while the
    page is hidden, with Reduce motion and on Low graphics. Only transform
    and opacity move. Keep it to those two buttons, so the shine still
    means "press here". `tests/unit/glint.test.ts`,
    `tests/visual/poster-glint.spec.ts`.
    Measured over 30 s at 4× CPU (28 Nov 2026, headless Chrome, 844×390).
    On a screen where nothing else moves, the timed sweeps cost 264 drawn
    frames and 271 style recalculations; the same sweep as a CSS `infinite`
    costs 258 and 1,793 on PLAY (a running animation is restyled on every
    frame, through its still part too) and 642 and 1,799 on the title's
    prompt. In the Lobby on High graphics the fighter already keeps the
    main thread busy and the glint adds about 190 drawn frames in 30 s
    either way; on the title the scene behind already draws every frame. On Low graphics and with Reduce motion,
    the only settings where those screens rest, there is no glint.
  - **The Lobby's den, by the owner's leave (4 Dec 2026):** "làm chi tiết
    và sinh động hơn nữa" (more detailed and lively). Each den's moving
    pieces (`.den-m`, `themes/poster/lobby-dens.css`) loop for ever: the
    one endless rule the unit test allows in that file.
    - **When they run:** only while you linger. They pause under a screen
      or a sheet, from a tap off the stage, and for 10 s once the Lobby
      shows again (`is-covered`, `has-panel`, `is-settling`).
    - **When they stop:** with Reduce motion, on Low graphics and in the
      picker's thumbnails (`.is-still`).
    - **Never in a fight:** the Lobby leaves the page for a battle and the
      Plaza.
    - **Cost while they run:** one style recalculation and one small
      layout, held inside the den, per frame. The numbers are in
      `docs/lobby-dens.md`.
      `tests/visual/lobby-dens.spec.ts`.
  - **The story trail, by the owner's ask (21 Dec 2026):** "kéo qua lại
    được có hiệu ứng animation". While a chapter's trail shows, its
    clouds drift, birds glide across, the player's token bobs and the next
    stop's ring breathes out, each fading in and out, only transform and
    opacity (`themes/poster/story-trail.css`, one endless rule). They stop
    with Reduce motion and on Low graphics (`.is-still`), and leave the
    page with the story map. `tests/visual/story-trail.spec.ts`;
    docs/story-trail.md.
  - **The story's painted world (29 Dec 2026):** part of the owner's brief
    for the map. While it shows, clouds and their shadows drift, the water
    glints, smoke rises and the eighth land's mist moves, each fading in and
    out, only transform and opacity (`themes/poster/story-world.css`, one
    endless rule). Reduce motion and Low graphics hold it still
    (`.is-still`), and it leaves the page with the map.
    docs/story-world-map.md.
  - **The Shop's pet, by the owner's leave (5 Dec 2026):** "trong shop pet
    cứng đờ ... ko cử động được sinh động như ở ngoài plaza". The Pets
    tab's stage pet moves part by part for as long as the stage shows:
    a canvas drawn by one rAF (`screens/pet-stage-rig.ts`), not a CSS
    animation, so the unit test's rule is untouched.
    - **When it waits:** while the page is hidden, and once the stage is
      gone (another tab, the Shop closed).
    - **When it doesn't run:** with Reduce motion and on Low graphics: the
      svg's pet stands still there, as before.
    - **Cost while it runs:** about a dozen `drawImage` calls a frame on a
      canvas measured once and on a resize; no layout reads per frame.
      `tests/visual/pets.spec.ts`.
- Fonts are self-hosted woff2 (latin and Vietnamese subsets) with their OFL
  licence files, inside the folder (`font-src 'self'` is already allowed).
- Markup Poster added while the look underneath was still there sits in the
  shared markup, hidden by default, and Poster shows it. New markup can
  simply be shown.

Checks for a change: the screens at 667×375, 844×390, 852×393 with the
island inset and desktop, looked at box by box; `battle-style-budget` and
`panel-open-budget`; `poster.spec.ts`.

## Poster (`themes/poster/`)

Ink black, cream paper, the game's gold and a hot red; nothing rounded,
hard offset shadows; Anton capitals and Archivo text (in Vietnamese the
capitals are Oswald: `fonts.css`, docs/localization.md).

**The Lobby's top-right corner: the Journey's star** (owner, 9 Dec 2026:
the Journey card folded into a small button and the Daily missions card
gone, the rail's Missions with its badge being the one way in; before:
"the Today cards", 27 Nov; `themes/poster/lobby.css`,
`tests/visual/poster-today-cards.spec.ts`):

- Under the coins and the gear, a cream block with the Journey's tilted
  gold **star sticker**, the season tier ("12/20") in Anton and a thin
  bar of the tier's XP, ink on cream as progress on cream is. A tap opens
  the Journey. While today's **Daily Spark** still doubles XP, "×2" hangs
  on its corner: an ink tag in the XP blue (`--tx-time`); its label and
  title say the tier and the Spark's XP left in words.
- A new player's **Getting started** card (its flag sticker, the next step,
  three pips) stands in the star's place until the guide is done or
  hidden: it says what to do in words, which a star can't. In a party,
  where the stage needs the room, the star itself shows the guide: a flag
  and the steps done ("1/3") over the pips.
- With the cards gone **the fighter stands in the middle of the screen**,
  under the top bar's Lobby / Plaza switch (the stage is as far from the
  right edge as the rail's side is from the left), and a party stands
  centred as one group, so the den shows on both sides.
- **Motion, once:** when the Lobby appears the star slides in and its bar
  fills (the guide card's sticker pops), and a pressed one sinks into its
  hard shadow. None of it runs for ever or plays with Reduce motion or on
  Low graphics.

**One chrome for every fighter** (owner, 27 Nov 2026, "direction G"; the
chrome used to be the Lobby fighter's colour, and with Voltkit the whole
game was yellow):

- **Cream** (`--paper`): words on ink, the Lobby's clippings, and `--el`,
  the accent of every chosen thing (a chosen tab, the open screen on the
  rail, a pressed chip, a picked tile's frame).
- **Gold** (`--gold`): what to press (a primary button, PLAY), coins and
  progress.
- **Red** (`--hot`): the level badge, a sale, leaving. Nothing else.
- **A masthead** is ink with cream words and a cream rule under it
  (`--head-bg`, `--head-ink`, `--head-dim`; what sits on it is `--head-box`).
  The chosen tab is a cream block standing on that rule.
- **A fighter's element colour only where it means the fighter**: what
  carries its own `--el` (a stage, a Fighters card, an element chip, a
  boss's banner), and the Lobby fighter's (`--fighter`) on its name plate
  and seats only. The title and sign-in screens are the game's gold.
- **The field is one gold for everyone** (owner, 4 Dec: nothing changes
  colour with the fighter): where a field fills a whole screen (the Lobby
  under its den, the raid room, a win's sheet) it is `--field`, the game's
  gold 20% of the way to the cream (`color-mix(in oklab, …)`). It used to
  be the Lobby fighter's colour.
- **Voltkit's field is a lemon of its own** (`POSTER_FIELD` in
  `lobby-screen.ts`): its colour is the game's gold, and PLAY and the XP
  bar sat on a field of the same gold. Its art, card and chip keep its own
  colour; the look underneath is not touched.
- **One white**: words on ink are the cream (`--ui-text`), as light
  surfaces are. Pure white stays only on red fills, where cream misses AA.
- **A panel's board** (`--board`, `--board-dots`) is a step lighter than
  its masthead, with a faint halftone. Files: `fonts.css` (and
  `fonts/`, with the two OFL licences), `tokens.css` (the shared tokens
  re-pointed: most of the look), `kit.css` (panels, tabs, buttons, tiles,
  rows, toast), `lobby.css` (the Lobby and the hub's top bar), `screens.css`
  (what single screens, the battle HUD, the result and raid sheets and the
  raid room need). Sweep: `tests/visual/poster.spec.ts`.

- **Bare icons on scenes, blocks in panels** (owner, 27–28 Nov 2026: "drop
  the black circle, keep just the icon a little bigger, with a bit of
  shadow"; then "this icon style fits, where else does it apply?"):
  - **Bare:** a control drawn straight on a scene (the playfield, the
    Plaza, the Lobby's field, a fighter's stage) has no block behind it.
    Its icon is cream with an ink outline and a hard drop, a size up from
    its block version. Its word (if it has one) is cream with an ink
    stroke, and it turns gold under a finger or while it is open. Today:
    the battle's chat and gear, the Plaza's HUD (Map, Gifts, Album, Today,
    the clock, the fishing count), the top bar's chat and gear, the ‹ ›
    beside the Lobby fighter and on the Fighters stage, and a raid's or a
    Spire floor's clock under the gear (cream Anton digits with the ink
    stroke, no pill), the front door's MENU (its gear and word, on the
    title and sign-in screens; the tools it opens stay on their ink
    panel), and the room's chat in a match and over a whole-screen sheet
    (a raid's briefing and results, a round's break). Beside the boss's name, its phase (or the floor's
    wave) is a square ink label with cream words, never under 11 px.
  - **The Lobby's INVITE** is a bare plus and word drawn like the gear:
    cream, a 2 px ink outline (the balance's, which `poster-contrast.spec.ts`
    measures the word against) and the hard drop, no card and no ink pill
    (owner, 5 Dec: "the word needs no ink box … try the settings button's
    style"). The stage stands in a den now, light wood or a dark deck, where
    plain ink vanished. Under a finger it turns gold and the seat's dashed
    outline shows (owner, 29 Nov: "do the INVITE tiles"). The top bar's
    balance is the one exception (owner, 29 Nov: option F, no pill; 4 Dec:
    "P1" and "X2"): the coin is the game's one coin ("One coin", below) in its
    own ring, no shadow ("Its own rim", below), and the number is slanted Anton in the coin's gold
    with a **2 px** ink outline (eight 1 px drop-shadows, then the hard
    one), the same on the Lobby, every screen over it and the Plaza. An
    outline that wide is the letters' backdrop, as WCAG reads a halo
    (Understanding SC 1.4.3), so `poster-contrast.spec.ts` measures a word
    in eight opaque ink drop-shadows against the ink (gold on ink, 13:1).
    The 1 px edge of `--bare-word-edge` is not enough for this: keep cream
    or gold words on a light scene to that 2 px outline
    (`--bare-word-halo`: the names of Prismell's Turn mirror and Look away
    on her pale marble). The
    title's server line and hint are cream words with it, no chip. On a dark scene the cream recipe holds: the Shop stage's Hold
    to compare is a bare icon and word.
  - **The preview stage's buttons are one row at every size** (owner, 1 Jan
    2027: "trên ipad/desktop thì thiết kế dàn nút giống trên phone luôn cho
    đồng bộ"): Your look at the top left, Entrance and Victory at the top
    right, bare icons (`themes/poster/stage-buttons.css`; larger on a tablet
    and a desktop). Each one's word is its name for a screen reader and shows
    under it for a mouse or a keyboard.
  - **One recipe** (`tokens.css`): `--bare-ink` (cream), `--bare-hot`
    (gold), `--bare-icon-edge` (the outline, a `filter` for an icon),
    `--bare-word-edge` (the same as a `text-shadow` for words) and
    `--bare-chevron` (a drawn ‹, as a `clip-path`). A new bare control
    reads these: no copies of the shadows.
  - **Its own rim:** an icon that draws its own rim takes no second edge
    and no shadow: the coin (`ownRim` in `menu-icons.ts` marks it
    `data-own-rim`) and the Void Shard. For them `--bare-icon-edge` is
    `none`, so put that filter on the icon itself, never on a box round it
    (owner, 31 Dec 2026: the results' coin was thicker on one side).
    `coin-ring.spec.ts` looks for a second edge on every screen with coins.
  - **The box stays:** a bare button keeps its box, so its tap area stays
    44 px (with `phone-fit.css`'s reach on a phone) and nothing beside it
    moves.
  - **Blocks stay** for what is not an icon on a scene: menus, panels and
    dialogs (ink blocks; the gear and Close on a panel's masthead, as the
    chat drawer's, are the panel's own blocks), the touch controls in a fight, prices
    and counters on panels and cards, and calls to action (PLAY, Buy). An icon
    beside its word on a stage on a desktop (Entrance, Victory) is a text
    button, and stays a block.
  - **Words lose their ink box too** (owner, 5 Dec 2026: "chỗ nào bỏ được
    ô mực đen cho text thì cứ bỏ, miễn hợp lý"): a label, status line,
    name or note that sits in an ink box only to be read, over a scene or
    a stage, drops the box and keeps bare words with this recipe (cream
    with `--bare-word-edge` on a dark scene; ink or the 2 px outline on a
    light one). First: the Shop pet preview's power and adoption line
    (#959). The blocks above still stay.
  - **The battle's glass is ink** (`battle-hud.css`): in a match Poster sets
    `--aero-tint-solid` to ink and `--aero-rim` to clear, so the score
    badge, its phase note, Jump, Dash, the target button, the spectate bar,
    a round's card and the battle's settings lose the old look's navy and
    gold hairline together. The touch buttons' rims are ink; a skill's art
    keeps its own ring. Small pills (the ultimate's charge, key letters,
    the ping, a desktop's skill labels) are square ink labels.
  - **Badges** on a bare icon are Poster's one indicator (the red square
    with an ink edge, as on the Plaza); this recipe doesn't style them.
  - **The Lobby's rail stays on its ink slab** (coordinator for the owner,
    28 Nov): its icons and words already stand bare on the slab, with no
    block per button, and the slab with its cream stripe is G's main shape.
    The open screen keeps its slanted cream block, the clearest "you are
    here".
- The Lobby's ink slab and its white stripe are pseudo-elements. Behind
  them the Lobby's backdrop holds the party's den (`#lobby-den`,
  docs/lobby-dens.md), where the fighter's huge name used to stand.
- The Lobby's cards keep the look underneath's widths on phones: the notice
  above the stage is sized to clear them.
- Three `!important`s, each with its reason beside it: PLAY's colour and
  font (the Lobby sets them so) and the rank's name on your own row of the
  ladder (its colour is inline).
- **Contrast** (`tokens.css`): cream, gold and every element, boss and
  Spire colour are light, so words on them are ink, never white.
  `--on-el-dim` is the quieter ink on an element colour (a win's sheet),
  `--hot-fill` the red behind white words (`--hot` stays for shadows and
  lines), and `--el-text` (behind `--ui-accent`) is `--el` lifted to OKLCH
  lightness 0.72 for words on the panels' greys.
  `tests/visual/poster-contrast.spec.ts` measures every word on the Lobby,
  the hub's screens and Settings with the Lobby in each element colour,
  against the pixels really under it.
- Inside a Fighters card `--el` is that card's element colour
  (`roster-view.ts` sets it), not the chrome's cream.
- One screen, one file: `screens.css` has the title screen, the countdown,
  the round break and the match's boxed cards (a pause, practice's break:
  square, a hard shadow; `poster-match-cards.spec.ts`); `results.css`,
  `results-story.css` and `results-beside.css` the end of every match
  ([results-2-0.md](results-2-0.md)); `sheets.css` the Reveal, the rite cards and the raid
  rites; `onboarding.css` the sign-in card; `plaza.css` the Plaza and the
  chat. They load in that order (`theme.css`), so a rule for a screen
  another file already styles goes beside that file's rules: a later file
  wins a tie. Pull request #567 merged a block written apart from #555 and
  #557, and those three had styled the same screens twice.
- **Clearance** (owner, 6 Dec 2026: "phần chữ level của skin đang bị tên
  skin che xíu, cho thêm clearance đi": the skin's big name covered a little
  of the rarity line above it). Stacked words never touch: a heading's
  letters, marks included, stay at least 1 px clear of the words or the
  painted box right above and below it.
  - **Why it happens:** Oswald's capitals with marks reach about 1.12 em
    over the baseline in Vietnamese (Ắ, Ỗ; Ự's horn and Ọ's dot go below
    it). A box that cuts its overflow gets room above its words and gives it
    back with a negative margin (`padding-top: X; margin-top: -X`,
    `themes/poster/vietnamese.css`), so its marks are whole but sit in the
    space of whatever is above. Give back less than the room, or add a
    gap, until the marks clear.
  - **The check:** `tests/visual/clearance.ts` measures where each display
    heading's letters really are (its baseline from the page, the glyphs'
    height from the font) against the ink of the element just above and
    just below (its words' letters and its painted boxes, not empty
    padding). Every language spec runs it on each screen through
    `expectMarksWhole` (`marks-cut.ts`), in every language.
- **Whole marks** (owner, 15 Dec 2026: "Từ giờ về sau phải kiểm tra kĩ
  lưỡng những cái này để t đỡ phải bảo m check lại và sửa chửa tốn token",
  after the Founder title's hearts reached them cut flat on top, missed in
  several rounds of screenshots). A full screenshot hides a mark a few
  pixels short. Before a picture goes to the coordinator or the owner,
  and before a coordinator passes one on:
  - **Crop and zoom** each small mark (icons, hearts, stars, badges,
    rings, frame edges, diacritics, the first and last letter of a label)
    3–4× with nearest-neighbour scaling, so no smoothing hides a cut edge.
    Each is whole: no flat or cut top or side, nothing clipped by its box,
    viewBox, mask, `overflow` or `line-height`, nothing touching its
    border. The report names the crops looked at.
  - **Inline SVG and CSS masks:** a path's bounds lie inside its
    `viewBox`, or the box cuts it. Watch arcs: when an arc's two ends are
    further apart than 2r, SVG scales its radius up until it reaches them
    (SVG 1.1, F.6.6), and the bigger arc can leave the box. For a mark
    shared across screens, prefer a unit test that checks its path's
    bounds against its `viewBox`.
  - **Stars and sparks:** count the points and compare them: each is as
    sharp as the next. A four-point star comes from `sparkStar` or
    `starPath` (`ui/spark-star.ts`), never from a hand-written path: one
    went out with its left and right points flat (owner, 31 Dec 2026).
- **Fonts: no fallback** (owner, 8 Dec 2026: "check kỹ xem có bị lỗi font
  ko nha, rồi xài font ko bị lỗi xuyên suốt luôn", after the 20-heritage
  post drew Đ, ồ, ộ in another face because its generator loaded only
  Archivo's Latin half). Words are drawn only in Poster's fonts: Anton,
  Archivo, and Oswald for Vietnamese headings, each loaded in both halves
  (Latin and Vietnamese, the unicode ranges of `fonts.css`) wherever it is
  loaded, in the game, on the site and in every generator. The phone's
  fonts draw only what none of them has: Chinese, Japanese and Korean (by
  design, docs/localization.md, "Fonts"), emoji, and symbols (`NO_POSTER_GLYPH`:
  arrows, checks, shapes, maths, fractions; never a letter, mark, digit or
  punctuation).
  - **One exception: a high title's letters** (owner, 2 Jan 2027: "độ hiếm
    càng cao thì m có quyền đổi font, xài font chữ fancy và xịn có tính mỹ
    thuật hơn nha, đừng lố quá thôi"). Epic, Legendary and Mythical titles
    have a display font each ("Title Epic", "Title Legendary", "Title
    Mythic": `themes/poster/title-fonts.css`), under the Open Font License,
    hosted by the game in both halves and loaded when it starts. Titles
    only; the same checks hold for them
    ([docs/title-look.md](title-look.md)).
  - **The check:** `tests/visual/font-fallback.ts` asks Chromium which
    fonts drew each element's words (CDP `CSS.getPlatformFontsForNode`)
    and, where a system font drew some, measures each character in the
    element's own `@font-face` families to name the letters that fell
    back. The language specs run it on every screen in every language
    through `expectMarksWhole` (`marks-cut.ts`); the Instagram posts
    (`make-posts.mjs`), the README's and the App Store's pictures
    (`assertNoFontFallback`) and `apps/site/tools/og.mjs` stop before
    writing a picture that fails it. Pillow's pictures (`make-reel.py`'s
    `Checked` font, which the PvP Reel uses too) refuse to draw a letter
    the font file lacks, since Pillow would draw an empty box.
    `tests/visual/font-fallback.spec.ts` proves it sees a Vietnamese line
    with only the Latin half loaded.
  - **Before anything is drawn:** `tests/unit/font-subsets.test.ts` fails
    when a file loads a font's Latin half (`<font>-latin-…woff2`) without
    its Vietnamese half; its short list of exceptions (the legal pages,
    preloads, a developer's preview) may only shrink.
  - **Words on a canvas** (the Plaza's signs, board and LED wall, the
    battle's floating numbers and words) take Poster's stacks from
    `canvasBody()` and `canvasDisplay()` (`canvas-fonts.ts`, the page's
    `--font-body` and `--font-display` in the player's language: Archivo,
    and Anton or Oswald in Vietnamese, at 400), never a family named in
    the drawing. The old look's DM Sans and Barlow Condensed are no longer
    drawn in the game (9 Dec).
  - **When it fails:** load the face's missing half with the same unicode
    range as `fonts.css` (Fontsource's files are in `themes/poster/fonts/`
    and `public/assets/fonts/`), or set the element's `font-family` to the
    theme's (`var(--font-body)`, `var(--font-display)`), never a bare
    `sans-serif`. Never widen `NO_POSTER_GLYPH` past symbols: a letter,
    mark, digit or punctuation that falls back is the bug.
- **Numbers that line up:** Anton has no tabular figures (its 1 is about a
  third narrower than its other digits, with or without `tabular-nums`). So
  numbers in columns or that change in place (`.ui-num`, `.ui-price`, the
  battle clock) take Archivo's tabular figures, heavy; Anton stays for
  words and labels ("Lv 12", "Tier 0 / 20", the medals) and for the top
  bar's balance (owner, 4 Dec), which is redrawn whole, never counted up,
  in a box of one width (`lobby.css`), so a narrow 1 moves nothing beside
  it. `tests/visual/poster-numbers.spec.ts` checks the Ranks road's column.
- **One coin** (owner, 4 Dec: "P1"): every coin in the game is one
  drawing, `COIN_ART` in `menu-icons.ts`: a flat gold disc (`--gold`) in an
  ink ring, a darker gold ring inside (`#d9a12a`) and a brown mark
  (`#7a4a05`). It carries its own fills, so it looks the same wherever it
  sits: `menuIcon("coin")` and `buttonIcon("coin")` (the top bar, a
  result's coins tile, a buy button), `coinIcon()` for a price or reward
  (`.ui-coin`, 1em: Shop prices, the Journey's tiers, a Spire floor's
  rewards), the Plaza's coin icon in HTML and on its canvas signs
  (`hub-art/icons.ts`) and its lucky coin orb (`plaza-gifts.ts`). A new
  coin uses one of these, never an emoji or a coin of its own. (A skin
  effect's coin-shaped particles are sparks, not this icon.)
- **A notice of coins shows the coin** (owner, 30 Dec: "nên có thêm icon
  coin vô cho sinh động"): a line that pays or names coins (a toast, a
  catch's card, a result's medal) marks its amount and word in every
  language, `[coins]+{coins} coins[/coins]`, and `coinWords()`
  (`ui/coin-words.ts`; `toast()` calls it) draws the coin, then the amount
  in the coins' gold. The word stays for screen readers. On a toast and a
  catch's card the coin drops in with one turn; Reduce motion: still.
  What you lack ("You need 300 more coins") stays in words.
- **Tabs a finger can't miss:** a tab's box is its touch target, so a
  slanted or inset block draws inside the box rather than moving it. A tab
  row's 2 px between tabs is covered by each tab's invisible reach (a
  `::before`), so a tap between two tabs takes one of them
  (`phone-fit.spec.ts`, `spire-safe-area.spec.ts`; #607, #643).
- **Colour that means something** (owner, 27 Nov 2026: "colour text by how
  dangerous or important it is, but it must not contradict the look").
  Colour goes only where it means something: an element (its `--el-*`
  colour), a rarity (the five `--r-*`, as in `title-tier.ts`), how serious a
  word is, or a state. The Plaza's fish use the same five plus their own
  Uncommon green, `#4fbf86`, between Common and Rare in lightness
  (`rarity.css`, `poster-fish-rarity.spec.ts`). Body copy stays ink or cream. The roles of the look's
  own colours: cream is what is chosen; gold is what to press and coins,
  and progress on ink only (gold on cream is about 1.2:1); red is the level
  badge, a sale, leaving and danger. One exception: the loading screen's
  bar fills in cream, because its page is gold and a gold fill read as a
  hole in the ink bar (`server-connection.css`; over a painting it is gold).
  - **How serious** (`severity.css`): neutral and info have no colour of
    their own (info shows an ⓘ); highlight is weight, not colour; success
    is green (`--sev-ok`), warning amber (`--sev-warn`), danger the look's
    red (`--sev-danger`). Each has a darker twin for cream
    (`--sev-*-paper`), 4.8:1 or more on cream and white and 4.5:1 on gold.
  - The colour goes on the key word, a mark or a thin edge, never a whole
    paragraph, and never alone: a tick, a warning sign or a word goes with
    it. Amber is not gold: a warning always carries its sign and a word,
    and is never a fill on or beside a gold button.
  - Toasts take a kind (`toast(message, "ok" | "warn" | "error")` in
    `main.ts`); a confirm that can't be taken back passes `danger: true`
    (`confirmModal`); the battle clock's `data-clock` is `ring` (amber, a
    sign before RING CLOSING) or `low` (the last 10 seconds, red).
    `tests/visual/severity.spec.ts` measures them on the real surfaces.
  - **Leaving is one red block** (owner, 5 and 6 Dec 2026: "nút exit màu
    đỏ cho dễ nhận diện, nhớ áp dụng toàn game"). Every button that leaves
    something (a room, a party, a match, a raid or Spire run, a queue, a
    pick room, watching, test mode, fishing, the account) is `--hot-fill`
    with white icon and words, from one recipe: `themes/poster/leave.css`.
    A new one takes the class `is-leave`; the older ones are listed there
    by the hook their screen gives them. The pick room's Leave, the room ⋯
    menu's Leave row and Quick Match's Cancel set the same red where they
    live. A panel's own close (×) is not leaving and keeps its look; what
    can't be taken back (Block, Remove, Delete) is red words, confirmed by a
    red block. `tests/visual/leave-red.spec.ts` checks each one.
  - **Plaza interact buttons are blue, like Fish** (owner, 21 Dec 2026:
    "nút cốt truyện này cũng như những nút khác tương tác trong plaza ví
    dụ chụp hình hoặc uống boba nên được thiết kế màu xanh dương giống câu
    cá t thấy dễ nổi bật hơn"). The button for the spot you stand next to
    (Fish, Take photo, Volt Boba, Plaza map, Leaderboard, the Story's
    Trailhead) is pond blue (`--pz-act`, its hard step `--pz-act-step`,
    the words' shadow `--pz-act-deep`, in `tokens.css`) with a cream ring,
    white words in the display face and the icon on a cream sticker edge.
    This is an owner-set exception to "gold is what to press", for the
    Plaza's spots only: one rule for every spot
    (`themes/poster/plaza-album.css`), Fish round because its word fits a
    circle, the rest pills as wide as their label, 44 px tall on a phone.
    `tests/visual/plaza-interact-blue.spec.ts` checks each spot's colour,
    that its label shows whole, its size and that it stays clear of Dash
    and Jump, in English, Vietnamese and Spanish.
  - **A raider's signals** (Stack, Revive, Bait) keep one colour each, as
    tokens in `tokens.css`: `--ping-stack` (the gold of the circle a team
    stacks in), `--ping-revive` (green, as the ring round a downed raider)
    and `--ping-bait` (a warning's amber). The badge is HTML over the name
    plates (`battle/raid-ping-badges.ts`, `raid-pings.css`), never drawn in
    the canvas, where names and pillars cover it; `raid-pings.spec.ts` checks
    it is whole, off the names and off everyone's face.
    The line under the boss bar says it in words while it is up, in place of
    any hint (`hint()` in `raid-presentation.ts`); only an attack's own line
    keeps the place. Wrap a new boss's hints the same way:
    `raid-signal-line.test.ts` checks every boss, chapter and attack.
- **Mode colours** (owner, 5 Dec 2026: the tiles under PLAY's modes were
  "too randomly coloured, not fitting each mode"; one thing, one colour,
  everywhere). Each way to play has one colour, as a token in `tokens.css`.
  Use it wherever the mode shows (PLAY's mode cards and tiles, the rooms
  list's badges) and never a new hex. All are light, so ink goes on them.
  None is red (leaving), gold (the main action) or cream (chosen).

  | Token             | Mode                     | Colour   | Where the game already shows it                                                                                    |
  | ----------------- | ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------ |
  | `--mode-duel`     | Quick Match, 1v1 Duel    | sky blue | PLAY's Quick Match card (owner-approved, 5 Dec)                                                                    |
  | `--mode-teams`    | 2v2 Teams                | coral    | PLAY's 2v2 card (owner-approved, 5 Dec)                                                                            |
  | `--mode-ffa`      | Free-for-all             | pink     | none before; moved off violet, which the Spire owns                                                                |
  | `--mode-roulette` | Roulette                 | yellow   | PLAY's Roulette card, its hazard stripes                                                                           |
  | `--mode-bots`     | Vs AI                    | steel    | none before (the machine); its levels use the severity ramp                                                        |
  | `--mode-practice` | Practice                 | sand     | none before (the training ground)                                                                                  |
  | `--mode-raids`    | Raids                    | ember    | none as a mode: each raid wears its boss's colour; ember for boss fire                                             |
  | `--mode-spire`    | The Spire                | violet   | the Lobby's Spire card (edge and kicker, since 27 Nov), which now reads this token; `--mode-spire-deep` its shadow |
  | `--mode-room`     | A private or custom room | teal     | none before (your own space)                                                                                       |

  A big card takes its mode's colour as its whole field. A row of small
  tiles shares one ink style and carries the colour only on its icon's
  block and a 3 px edge on top, so the row reads as a set, not a rainbow.
  A bot's level (Easy, Normal, Hard) follows the severity ramp
  (`--sev-ok`, `--sev-warn`, `--tx-hot`), not three new hues.

- **The Founder colour** (owner's pick, 15 Dec 2026; docs/founder/). The
  Founder pack's frame, aura and title share one colour, `--founder`
  (indigo `#8c9bff`, its deep twin `--founder-deep` `#2b3480`, with
  platinum `#eef2fb`), in `tokens.css`. Nothing else had it: it sits
  between Rare's blue and the Spire's violet, and the deep band with
  platinum tells it apart. It means "supported the game" and nothing else;
  never a button or a price (gold), never a rarity.

- **Text colour** (owner, 28 Nov 2026: "more colour in text than plain
  cream, above all what needs the player's attention, should stand out or
  feel lively"; 29 Nov, from a demo of a light and a strong version: "the
  light one"). Five meanings, as tokens in `tokens.css`, so players learn
  them once. Each has a darker `-paper` twin for words on a cream card.

  | Token       | Means                                          | On ink (`--ink-3`) | Twin on cream    |
  | ----------- | ---------------------------------------------- | ------------------ | ---------------- |
  | `--tx-coin` | coins, prices, rewards (the gold)              | 10.2:1             | `#7a5200`, 5.8:1 |
  | `--tx-hot`  | urgent: a limited offer's clock, the last hour | 4.5:1              | `#b8122d`, 5.6:1 |
  | `--tx-ok`   | done, online, joinable                         | 8.3:1              | `#166a33`, 5.6:1 |
  | `--tx-new`  | new, unlocked, an event                        | 6.2:1              | `#5b36d1`, 6.1:1 |
  | `--tx-time` | a countdown that isn't urgent, and XP          | 8.1:1              | `#00648a`, 5.5:1 |
  - **The light version:** the colour goes on numbers and key words only;
    headings, labels and body copy stay cream or ink. Today: every price
    and coin amount on a panel (`kit.css`; a price on a button keeps the
    button's ink, a struck-out price stays grey) are gold, and so is the
    top bar's balance, in its 2 px ink outline ("Bare icons"); the Journey star's "×2" (Daily Spark) is the XP blue; countdowns
    (`.ui-timer`) are blue, red for the Shop's deal of the day and for a
    Journey clock in its last hour (`journey-view.ts` marks it `is-soon`);
    a mission's XP and a match's XP and season XP are blue; Missions' done
    count and Friends' "Online" kicker (`fr-kicker is-online`) are green;
    the results' coins are gold, in the row and under a medal; the Plaza's next-event countdown is blue.
  - **Ranks and tiers wear their colour in words**: a rank's name (#745)
    and a mastery tier's name on the results (`--own`, `results.css`).
    Elements and rarities keep their own colours, and warnings keep
    severity's amber with its sign.
  - **Color on words and icons, not on fields** (owner, 22 Dec 2026). The
    owner asked for a livelier Poster, was shown two full-color looks
    (colored bands and section worlds, colored tiles behind icons) and
    chose neither: "thôi t thấy cũng hơi rối, giữ như cũ đi, nói chung màu
    sắc cho text với icon chủ yếu thôi" (a bit cluttered; keep it as it
    was; color mainly for words and icons). So Poster's backgrounds,
    panels, cards and layout stay, and color goes on a word or an icon
    where it tells the player something. This replaces one rule only, the
    5 Dec one that asked for a lively color on every tile of a set and a
    colorful backdrop; the fields Poster has keep theirs (the PLAY mode
    cards, red for leaving, gold for the main action, cream for what is
    chosen). Since then: Missions' clock is
    the time blue, a finished mission's count and tick green; the result's
    XP mark is blue and its Rank mark your rank's color; a friend you can
    join reads green; what you wear in the Wardrobe is in its rarity's
    color, and "Equipped" has a green tick. The Lobby's six menu icons
    stay cream: the owner looked at them and said so the same day ("Phần
    icon bên trái lobby màu trắng ok rồi").
    Color is never the only sign: each keeps its word, number or shape.
  - A new word that means one of these takes its token, not a new colour;
    a sixth meaning is a change to this list first.
    `tests/visual/poster-text-colour.spec.ts` holds the palette to AA and
    checks the Lobby, the Shop and the Journey.
