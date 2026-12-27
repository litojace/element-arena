# TussleTails website (`apps/site`)

These notes live in `docs/` rather than in `apps/site/`, because everything
in `apps/site/` is served to the public as it is.

The public front page for the game: what it is, the champions, modes, raid
bosses, real screenshots, "coming soon" for the apps, and **Play now**
buttons into the game at `https://play.tussletails.com/`. Phones come
first (owner, 25 Nov): check portrait and landscape phone sizes before desktop.

It is static HTML and CSS with one small script (`site.js`, no libraries)
and no build step on the server, kept apart from the game: nothing here is imported by `apps/client`, it is not in
the game's build, its precache or its CI build, and the game never loads it.

```
apps/site/
  index.html          the page (all copy lives here)
  site.css            styles: Poster, the game's look (ink, element colours, Anton, Archivo)
  device.js           names the device in the head: which way into the game leads
  site.js             the pause switch, skin loops, pickers, champion panel, transitions
  fonts/              the game's own woff2 files (OFL licences beside them):
                      Anton and Archivo, for every page here
  img/                images made from the game's art by tools/make-images.py;
                      img/skins/ the skin loops' posters and thumbnails
  media/skins/        the skin loops (MP4, 60 frames a second), tools/make-skin-clips.py
  robots.txt, sitemap.xml, favicon.ico, favicon-32.png, icon-192.png, apple-touch-icon.png
  tools/make-images.py   regenerates img/ and the icons from the game's art
  tools/demo.mjs         builds a one-page preview for a claude.ai Artifact
```

## The look: Poster (owner, 27 Nov)

The game moved to Poster for every player (docs/ui-themes.md), so the
website did too, "in a professional style with today's panel transitions".
The tokens are Poster's (`apps/client/src/themes/poster/tokens.css`): ink
`#0d0d0f` and its three lifts, cream words (`--paper`, the game's
`#f4ead5`), `--dim` greys, and the game's element and mode colours; nothing is
rounded (the phone mock-up and Apple's sign-in button are the exceptions,
as real objects); shadows are hard offsets, never blur or glass; Anton
capitals for titles, labels and buttons, Archivo for text and numbers that
line up (Anton has no tabular figures). Colour means what it means in the
game (CLAUDE.md, rules 2 and 3; Round 12): gold (`--gold-top`,
`--gold-bottom`, `--gold-edge`) is what to press, every Play and "Try it
on"; cream is what is chosen (a tab, a pick, the chip and card on show,
the nav's section); red is leaving and danger, so the home page has none;
new things wear the game's `--tx-new` and time its `--tx-time`; a champion
card, a boss or a Shop piece brings its own colour (`--el`), and a mode in
Ways to play its own (`--mode-*`, as on the game's PLAY screen; the Weekend
Cup and the Plaza have none in the game, so their frames stay cream). Words
on a colour are ink. Pieces taken from the game's screens: the Lobby's
halftone and its huge outlined name (the champion stage, the footer),
slanted tabs (the nav, the element filter), cards that lift on a hard
shadow in their element's colour, and slanted slab edges (the raid panel,
the roster cards' art).

## Open beta (owner, 28 Nov; ended 8 Dec 2026)

The hero carried an "Open beta" sticker beside "Free to play" and a line
under the buttons while the game was in open beta. The game left beta on
8 Dec 2026 (docs/open-beta.md): the sticker went, and the line now says the
game is free in the browser and that progress carries over through every
update. That last part is true of the code: progress lives on the server,
and nothing plans a wipe (the only reset is the monthly ranked soft reset,
`arena_season_reset()`). The iPhone app's TestFlight beta is a separate
thing: it ended when the app reached the App Store ("The iPhone and iPad
app", below).

## Easy to read (owner, 28 Nov: "đảm bảo nội dung text dễ đọc cho khách hàng")

- **Contrast, measured on the pixels:** `tests/visual/website.spec.ts`
  ("every word reads at AA contrast") shoots each screenful with its words
  hidden and compares every word's colour with the middle of the pixels
  under it (as `poster-contrast.spec.ts` does for the game): WCAG AA, 4.5:1,
  3:1 for large text. It runs over the whole page at 390 × 844 and
  1440 × 900, every Shop piece, and the champion panel in each element's
  colour, top and bottom.
- **No words on texture:** the hero's halftone fades out above its words,
  and the panel's skin count is on an ink block, not the halftone. (The
  outlined "TussleTails" behind the hero went in Round 7: beside the words,
  as the hero is now, it would sit behind them.)
- **Sizes:** sentences 16 to 17 px, secondary lines at least 15 px, small
  capital labels at least 14 px; the skill tabs' names are 12.8 px and
  hidden under 480 px wide (the move below names it in full).
- **Words** (owner, 4 Dec: "write the numbers as numbers, not formal like
  'eighteen'; and a bit of Gen Z language, fresher"): numbers as digits
  ("18 creatures, 9 elements", "Best of 5", "7 zones, 10 floors each"), and
  the page's own lines in the game's English voice (docs/localization.md,
  "English (en)", owner 4 Dec): "you", contractions, a friend on voice
  chat; slang that lasts, one at most in a line ("a lot of clutch plays",
  "you're the main character", "bring your bestie", "a glow-up, never extra
  power", "lowkey iconic"); no chat abbreviations, fresh memes or emoji;
  buttons plain (Play now, Get the app). Still readable first:
  short sentences, no slang a newcomer can't guess, US spelling. Words the
  game writes itself (boss blurbs, skin lines, the pets' fair-play note)
  stay as the game has them,
  and the heritage sets keep a warm, respectful line ("Japanese heritage,
  made with love"). "Coming soon" is white on the red fill: the red as
  words on ink was 3.65:1.

## Champion data comes from the game

`data/champions.json` (stats, range, basic attack, three skills, the ultimate,
featured skins), the roster cards, the raid panels and the Shop spotlight in
`index.html` are written from the game's code:

```bash
npx tsx apps/site/tools/gen-data.ts && npx prettier --write apps/site/index.html
```

A champion's three bars are the fighter screen's own three: Health, Speed and
Basic DPS. Its range is the game's word (Ranged or Close) beside the element,
with no number (owner, 23 Dec). Both come from
`apps/client/src/screens/fighter-facts.ts`, which the game reads too. The word is
translated by the game's key, not by its English line: "Close" is also a ×
button's word.

`tests/unit/site.test.ts` fails when the JSON no longer matches
`packages/shared` (a balance change, a renamed skill, a new skin), so CI
says when to run it. The panel's text is the game's own skill descriptions.

## Ways to play, the raid bosses and the Shop

Skill clips in the champion panel and the "Straight from the game"
screenshot strip were tried and taken out (owner, 26 Nov: they looked too
much like Ways to play). The panel shows the game's own skill text.

### Ways to play: real fights, not paintings

The modes' pictures (Ways to play's tabs since Round 7) show the game itself (owner, 26 Nov: the
painted loading art is decoration, and a feature should show the feature in
play, with skills going off). `scripts/site-clips/scenes.spec.ts` stages each
mode in the real client and simulation (a duel, 2v2, free-for-all, a raid on
Lumiwick, a Spire floor) with every fighter firing its ultimate a tick or two
apart, and writes a frame per tick at three device pixels;
The Plaza is the App Store capture. `make-scenes.py` holds the chosen frame and crop for
each, picked by eye:

```bash
npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/scenes.spec.ts scripts/site-clips/shop.spec.ts
python3 apps/site/tools/make-scenes.py   # -> apps/site/img/modes/, img/shop/
```

### The Shop spotlight

"Make it yours" is the Shop's window (owner, 26 Nov: Shop items and effects
sell better than raid rewards, mastery and friends; then "the Shop looks
boring"). One piece at a time on a lit stage: its loop from the fitting
room at 60 frames a second (below), light rays turning behind it in its
rarity's colour, sparks rising, its name, collection, kind and line, and
"Try it on in the Shop". Six pieces to pick from under it (three
Legendaries from three collections, two Mythicals, a victory); it turns to
the next every 7 s while on screen and motion is on, until the reader picks
one.

- **No prices, and no word of the game's money** (owner, 27 Nov: "tránh
  nhắc đến số tiền trong game"). The page says what a piece is and that
  every piece is cosmetic, never what it costs; the coin icon and the
  "spend a coin" line are gone. `site.test.ts` ("never names an amount of
  the game's money") fails on "coin" or "gem" in the page's words, on any
  Shop price of 1,000 or more written either way, or on a price in
  `data/champions.json`.
- The words are written by `gen-data.ts` from the catalog
  (`packages/shared/src/shop.ts`: names, rarities, collections, lines,
  `MYTHIC_TRIAL_WINS`); `site.test.ts` fails on a name the Shop doesn't
  sell, a wrong rarity, or a missing loop, poster or thumbnail.
- To show other pieces: `SHOWCASE` (gen-data); a piece that is not a
  featured skin also goes in `SPOTLIGHT_EXTRA` (skins.spec.ts).

### Skins with their effects, at 60 frames a second (owner, 27 Nov)

"Skin tướng nên có đủ hiệu ứng full … tăng số khung hình lên luôn cho
mượt": every look the champion panel shows (the Classic look and the four
featured skins of each champion, 90 loops) and the spotlight's pieces play
as the fitting room plays them, at 60 frames a second. The panel and the
spotlight used still SVGs and 17-frame-a-second WebP loops before.

```bash
npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/skins.spec.ts --workers=4
python3 apps/site/tools/make-skin-clips.py        # -> media/skins/, img/skins/
```

- **What each loop plays** is the fitting room's own showcase cycle
  (4.4 s, `shop-preview.ts`): a Mythical or a Legendary plays its own
  victory (the Mythicals' loops on the page still cast their ultimate, below), a victory item
  plays on Voltkit, and the Classic look plays the champion's own entrance
  and then its victory, two cycles (owner, 27 Nov: every champion has its
  own entrance and victory moves, `animation/champion-moves.ts`, so the
  loops were recorded again from 07bdf35; the Classic look stood in its idle
  before). Each action's recording starts where the stage's clock
  (`data-animation-time`) crosses a cycle, so it is one whole cycle. Its
  first eight frames are faded in from what comes before them (the same
  action's next cycle, or the action before it), so nothing jumps where the
  loop wraps or one action follows another.
- **The cut** leaves room above the head: a move that hops (Voltkit's glide
  rises a third of its height) stays in the picture. Cindrake (its crest
  flame), Astrabun (its ears) and Sunbara's Mythical (the eclipse over its
  head) get a taller one (`TALL` in skin-clips.ts). A set whose own victory
  is wider than that square gets a wider one (`VICTORY_CUT`, 25 Dec): Sky
  Pirates and the heritage sets nearly the stage's whole width, Nova
  Vanguard 0.9 of it. After recording, each
  loop's frames were checked for the fighter touching the picture's edge,
  and every champion's moves looked at on a sheet of frames against the
  owner's rules (nothing leaves the body, the head on the neck, no spin, no
  flattened face, the legs move). What still crosses the top is a skin's own
  effect leaving the stage: a Sky lantern drifting up, a Mythical's lightning
  coming down.
- **How 60 frames a second come off a machine that draws a few:** the
  stage runs on Playwright's clock. Time is paused and moved on 16 ms
  between screenshots, so a frame takes as long as the CPU renderer needs
  and every frame is in its place. Steps of 1000/60 ms let two animation
  frames through on every 25th step (Playwright's clock runs them every
  16 ms): the loop jumped 2.5 times a second. With 16 ms steps encoded at
  60 frames a second the loop plays 4% slower than the game, which no one
  can see.
- **One file per loop, H.264 MP4**, 720 x 720, CRF 28 tuned for animation,
  fast start, no sound: a Classic look (two actions, 9.2 s) 179 to 443 KB
  (median 251), a Legendary 160 to 315 KB (median 252), a Mythical 211 to
  340 KB (median 271); 24 MB for all 92, and 2.6 MB of posters and
  thumbnails. VP9 and
  AV1 (WebM) came out larger than H.264 on these stages, and older iPhones
  play no AV1, so there is no WebM. (Playwright's own Chromium has no H.264;
  the cloud container's Chrome for Testing plays it.)
- **Posters and thumbnails:** `img/skins/<name>.webp` is a frame with the
  effect in full (shown until the loop plays, in Low Power Mode, and while
  motion is paused); `<name>-thumb.webp` (384 px, cut closer) is the skin
  strip's and the spotlight picks' picture. The strip shows a champion's
  looks side by side, so the fighter is one size in all of them: the
  recorder works out the thumbnail's square from the champion's own cut and
  how far the stage zoomed out (`thumb-cut.ts`), whatever the loop's cut.
  Shadopus's poster is taken at 1.4 s, not 1.0: its victory cloaks it then
  (`CHAMPION_POSTER_AT`). A Classic look's poster is a lively moment with its
  eyes open (`POSTER_FRAME` in `make-skin-clips.py`; `--posters` cuts the
  posters again from the recorded frames, without the loops).
- **Recorded again on 25 Dec**, from 19b61ed66 (#1694, #1698): the 42 loops
  whose skin's own victory was redrawn, the 18 of Sky Pirates and the 18 of
  Nova Vanguard, and the six heritage figures (Sun Dynasty, Hồn Việt, Wa no
  Kokoro, Arirang, Hua Yun, Alma Mexicana). Void Knights and Goldmend cast
  their ultimates in theirs: they were recorded with the Shop's "Ultimate"
  button, which is gone (owner, 26 Dec). Recorded again, they play their own
  victories (`skin-clips.ts`): then change what `gen-data.ts` says of them
  (`PLAYS`) in the same PR, and look at the cut.
- **Loading:** only a loop on screen plays (IntersectionObserver), the
  spotlight's loops wait with `preload="none"`, and the panel loads the
  look picked. `site.test.ts` checks every look has its loop (under 900 KB),
  poster and thumbnail. The loops and posters don't count toward the fast
  lane's file limit (`scripts/merge-lane.mjs`, `siteAsset`).

### The champion select screen (Round 12)

The roster is a fighting game's select screen, in the page (it was a
`<dialog>` over it until 18 Dec). The cards pick; the panel shows the
champion picked: the champion's colour with halftone and its name huge and
outlined behind a framed stage (the loop of the look on show, its name in a
tag across the frame's corner, always on one line and, on a small frame,
with the rarity as the colour of its edge instead of a word; the pause
switch), the skin strip (Classic,
then the featured skins, rarest first), previous / count / next under it;
the details in an ink column (element tag, name, role, stats as slanted
bars, the Basic / 1 / 2 / 3 / Ult tabs, Play). The first champion is on
show from the start without touching the address; a card or previous/next
writes `#champion-<id>`, and a link with one shows that champion and scrolls
to the stage. The card on show has a cream ring (`aria-current`).

- **Wide screens (1100 px and up):** the cards in a column of three beside
  the panel (stage and details side by side).
- **Phones held sideways:** the cards as a row to swipe above the panel;
  Play up top beside the element, with the name on its own row under them
  (beside the name it covered it), the description and the "Skills"
  heading left out, so the panel is a screen tall.
- **Phones held upright:** the stage first, the cards as a row to swipe
  under it, then the details.
- The tabs show their key only where they are narrow (under 480 px, from
  1100 px, and on a phone held sideways): the name is read out and shown in
  full in the move below, so no name is cut. A tab grows to its key's
  longest word where that is wider than its share (Vietnamese "Đánh
  thường"); elsewhere the five are equal.
- The panel's colour is its champion's element: `elementId` in the data
  (`--el-<id>` in site.css), the same in every language; `element` is the
  word shown, translated.
- The loop plays only while on screen (`preload="none"`, the page's
  IntersectionObserver); without the script the panel is hidden and the
  cards are the roster.

### Panel transitions

`site.js` wraps each switch in `document.startViewTransition` where the
browser has it (Chrome and Edge 111, Safari 18, Firefox 144; Baseline since
October 2025) and sets `html[data-vt]` so `site.css` picks the animation:

| `data-vt`       | What moves                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| `open`, `close` | the card's portrait grows into the stage and back; the panel wipes in on a slant, the details slide in after it |
| `next`, `prev`  | the details slide out and the next champion's slide in, as whole panels; the stage cuts over                    |
| `look`          | a new skin cuts in on a slant over the old one, then an element-coloured slash crosses the stage                |
| `cut`           | a raid boss or Shop piece cuts in the same way                                                                  |
| `filter`        | the roster's cards move to their new places                                                                     |

The pairs that cut over each other blend normally (not the cross-fade's
plus-lighter, which added the two pictures' colours), the old picture stays
whole under the new one, and the details are clipped to their own column.
Elements that take part in one kind only are named for it alone (a name on
them always would capture them in every transition), and the fixed bar is
named for the page's own transitions so a moving panel stays under it.
Without view transitions a switch is instant, with small CSS entrances.
Checked by slowing every animation to a quarter (CDP
`Animation.setPlaybackRate`) and screenshotting each kind mid-way.

Scroll reveals use CSS scroll-driven animations (`animation-timeline:
view()`, Chrome 115, Safari 26, Firefox 159) on transform and opacity, so
they run on the compositor at the screen's rate; `site.js`'s
IntersectionObserver does it elsewhere. They fill both ways: an element
below the screen already waits at its first frame, so nothing jumps as it
starts to enter. They used to fill forwards only, keeping their own look
until then, which on an iPhone made them blink: Safari draws the page under
its bottom toolbar too, below the edge the timeline measures, so a title
seen whole in that band went blank as it crossed the edge and came back in
(owner, 28 Nov). `website.spec.ts` checks that no entrance changes as it
starts.

On top of the reveals, the page moves with the reader's scroll (owner,
27 and 28 Nov: "words and panels gather in as you reach them, then each
moves off its own way for the next part"), all in `site.css` under
`@supports (animation-timeline: view()) and (animation-range: exit-crossing …)`,
no script:

- a red stripe fills the top bar's yellow edge as you read down
  (`scroll(root)`);
- the hero's painting sinks back and leans as it leaves, and the outlined
  "TussleTails" behind it drifts slower than the page (from 600 px);
- section titles wipe out to the left, cards lift away one column after
  another, and the raid and Shop panels ease back as they cross the top
  edge, with no fill, so before and after they are their own selves; the
  words stay whole until most of a box has gone;
- the boss faces come in from above and below in turn; the phone picture
  straightens to its own slight lean as it rises, and tilts away as it goes.

A `view()` timeline follows the nearest scroll container, and
`overflow: hidden` makes one: `.hero` and `.app` clip with
`overflow: clip` instead where these timelines exist (with `display:
flow-root`, the block formatting context hidden gave them), or their
contents would follow a box that never scrolls. Nothing pins a section or
snaps the scroll. `tests/visual/website.spec.ts` ("scroll-driven motion")
checks each follows the page, that paused motion and a browser without the
timelines get the still page, and no sideways scroll at phone sizes.

### Motion and the pause switch

Every loop, the rays and the turning stages stop with one
switch, shown on each stage (WCAG 2.2.2). The page starts paused on a
device set to Reduce Motion, showing each look's poster, and the switch
plays the loops for a reader who wants them; the choice is kept on the
device (`ea-site-motion`). This differs from the game, where less motion is
the player's switch and never the device's (CLAUDE.md): the game has a
Settings screen to turn it on; the website's first visit has none, so it
follows the device until the reader presses play. `tests/unit/reduced-motion.test.ts`
covers `apps/client` only. When Low Power Mode refuses to start a loop
(`NotAllowedError`), the switch shows play, and a tap starts it.

### The backdrop: element glyphs, never across a word (owner, 12 Dec)

"The black background looks rather dull: decorate it with a cool animation
running behind." The owner approved drifting element glyphs ("Ok hướng đó
được, làm tiếp đi"), asked through the lead that no glyph cross a word or a
control, and kept the yellow ("thôi giữ màu vàng đi": colour fields in
place of the hero's and the Mobile slab's yellow were tried and dropped).
One component for every page, `backdrop.js` and `backdrop.css`:

- **The glyphs.** The game's nine element glyphs
  (`apps/client/src/element-icons.ts`, the badges on the PLAY screen and
  Lobby), each in its own `--el-*` colour, 18 to 36 px, at 14 to 26 %
  opacity, rising slowly with a sway and a turn. Hard-edged, as Poster
  draws: no glow, no blur, Earth's ridges and Shadow's eyes in ink as in the
  game. html carries the ink and the body is clear; the `.alt` bands and the
  Mobile band are a 3.3 % white lift over the ink (the tone of `--ink-1`),
  so the glyphs show through them. The yellow hero, the Mobile slab and the
  Support and Privacy heroes are as before.
- **Desktops, every page: in the margins.** Where the margin beside the
  content column is 80 px or more (`MARGIN_MIN` in backdrop.js: the mask
  fades the glyphs out over the 40 px nearest the column), one fixed layer
  behind the page with glyphs only in the margins, about one per 20,000 px²
  of margin, 4 to 20, crossing the screen in 30 to 60 s. On site.css's
  pages the column runs gutter to gutter, so the margin is the gutter less
  16 px (`--drift-edge`; from about 1790 px wide); on Support and Privacy
  it is legal.css's centred column (`COLUMN`, 1140 px).
- **Narrower screens, the home page: in the bands' gaps** (on a desktop
  too, below that width). Each dark band
  (and the footer) has its own layer of glyphs, about one per 25,000 px², 4
  to 16, rising at 14 to 28 px a second, masked (`mask-composite`, no
  visible box) everywhere a block of words, a control or a picture sits,
  with 16 px round it. The holes are measured by layout offsets, so a
  scroll entrance caught half-way doesn't move them, and measured again when
  the band changes size, after a tab or pick, and once the fonts are in.
  Support, Privacy, Account and Stats have no glyphs on narrower screens:
  their text fills them.
- **Checked by pixels** (12 Dec): each screenful of the home page, Support,
  Privacy and Account at 390 × 844, 844 × 390 and 1440 × 900, motion held,
  shot with and without the glyphs; no changed pixel fell inside any word's,
  control's or picture's box (100 screens). With the masks off, the same
  check finds glyphs on words, so it can fail. In motion the holes stay
  still: only a word moving through its own scroll entrance (up to 56 px, at
  the screen's top or bottom edge) can pass a glyph for a moment.
- **Still:** the home page's pause switch, and elsewhere the reader's kept
  choice from it, else the device's Reduce Motion, hold every glyph where it
  is. Glyphs sleep off screen, while the tab is hidden, and (behind the
  page) while the hero fills the screen.
- **Cost:** moving the glyphs is the compositor's work, but Chromium still
  updates each running animation's style when the page draws a frame for
  something else, so the counts are kept low and glyphs nobody can see
  don't run. Two things measured worse and went: a canvas (about 12 ms a
  frame more, slowed 4×, software raster), and the colour fields' crossfade
  on a registered property.
- `tests/unit/site.test.ts`: the glyphs are the game's and in backdrop.css's
  copies of site.css's tokens, every page links the backdrop, the column is
  site.css's content width, and the bands mask their glyphs.

### The Plaza (owner, 29 Nov)

"Instead of only fishing, introduce all of the Plaza's small features; no
fish list or fishing steps, players find those in the game", then "give
each part its own picture and turn through them on their own, like the
parts above" (this replaces 27 Nov's "merge the Plaza intro into fishing").
The Plaza is one place on the page: since Round 7 the Plaza tab of Ways
to play (`#plaza`; it was a band of its own in Water's blue): the words (walk,
dash, jump, bounce pads, emotes and pair emotes, a player's card: title,
add friend, invite to party; day and night by the player's clock), a
picture for each place on the Plaza's map turning like the Shop's
spotlight, three numbers.

- **The places** are written by `gen-data.ts` from `PLAZA_PLACES`, the list
  the game's Plaza map shows, in the map's order: each place's picture with
  its name and its map card's line under it, and a pick (thumbnail and
  name, the map pin's short name where it has one). A place added to the
  game shows here on the next run (its pictures from `make-scenes.py`);
  `site.test.ts` fails when the page and the game's list differ, or a
  picture is missing.
- **Turning** is the Shop spotlight's code (`turning()` in `site.js`): the
  next place every 7 s while the band is on screen, the page in view and
  motion on, a bar filling under the pick on show; for good once the reader
  picks. Four picks to a row (two even rows); on a phone held sideways the
  picture sits beside its picker so both fit the short screen.
- **The numbers** come from the Plaza's rules: players in each Plaza
  (`PLAZA.capacity`), minutes between Orb Showers (`ORB_SHOWER.everyMs`),
  quests every day (`PLAZA_QUESTS`).
- **The pictures** are the game: `scripts/site-clips/plaza.spec.ts` takes
  one per place ("plaza place <id>": the player at the place's own spot,
  made-up players doing what it is for, enough of them that the townsfolk
  walk out and none stands over a name, TOP DASH with made-up laps), the
  pond's from "plaza fishing", the Ways to play card's from "plaza square";
  `make-scenes.py` names the frame picked by eye for each and cuts it 3:2
  round the player (`img/plaza/<id>-*`, `img/modes/plaza-*`).
- No fishing lesson, no Fish book, and no word of what a quest pays (no
  amounts of the game's money).

### Raid bosses

The raid section is a stage with one boss at a time and a picker of all
seven, in the Raid Hub's order (`RAID_BOSS_ORDER`). It says what the game
does: every boss can be raided any day, Cragmuff first, and one Cragmuff
clear opens the other six (`raidUnlocked` in
`apps/client/src/screens/raid-hall-view.ts`). There is no boss of the day:
`RaidBossInfo.day` in `raid-roster.ts` is left over from an older design and
nothing reads it, so the page must not use it (`site.test.ts` fails on a
weekday name). From 600 px wide the splash and its words sit side by side, never on top
of each other, so no word covers a boss's face (owner, 26 Nov); each boss's
`face` in gen-data keeps its face in view where the picture is cut. Only
the boss on show downloads its picture, a real fight on that boss
(`img/raids/<boss>-fight-*`, Round 8; it was the raid splash art before). The panels and picks
are written by `gen-data.ts` between the `raids` and `bosses` markers, so
the names, stars, reward counts (as the boss cards count them), signature
tricks and blurbs come from the game.

## Round 12: the cinematic page with a select screen (owner, 18 Dec: "A kết hợp C")

The owner asked for other directions for the site ("website của mình còn
kiểu thiết kế nào nữa, m demo t vài kiểu khác đi"); four demos were made
(cinematic, sticker book, roster first, app page; branch
`claude/site-design-demos`, `.coordinator-shots/site-demos/`) and the owner
chose A, the cinematic page, with C's select screen as its roster.

- **The painting is the first screen** (lead, 18 Dec: demo A, not the old
  page recoloured). The hero's painting covers the whole first screen at
  every size (`object-fit: cover`, each painting framed on its fighters by
  its own focal point, `--fx`/`--fy`). On a wide screen or a phone held
  sideways it lies behind the words and slides right until its fighters'
  middle (`--mid`, from `make-images.py`; `--mid-land` for a wide pair on a
  phone held sideways) stands at 72% (80% sideways), so no word covers a
  face; its left edge fades into the ink (since 18 Dec, `--left` and
  `--right` keep every fighter whole beside the words instead: "Images").
  On a phone held upright it is the
  hero's last row, starting under the New chips however tall a language
  runs them (lead, 18 Dec: a chip sat on a fighter's face). An ink
  gradient lies under the words (from the left on a wide screen, from the
  top on a phone), the title is larger, the gallery crossfades slowly
  behind, and its controls sit small in the bottom corner. It sinks back
  with the page's scroll from the top (`scroll(root)`, 0 to 85vh). Free to
  play is a cream clipping, the New strip the game's `--tx-new`.
- **Sharpness and the hero:** the game's loading paintings are at most
  1536 px, so covering the first screen draws them up to 1.9x past their
  pixels on a 3x phone held sideways and a 2x desktop. The owner approved
  the page with that hero (18 Dec, through the lead), so the sharpness
  check (`website.spec.ts`) lets the hero's paintings alone stretch, at
  most 2x past their pixels; every other picture stays as strict as
  before. Larger paintings would remove the exception.
- **The roster is a select screen** (above).
- **Chapters:** a painting from the game sits behind the titles of Ways
  to play (the Ember Forge) and the Shop (Hoi An). On a wide screen (900 px
  and up, taller than 500 px) it stands beside the title, melting into the
  ink at its left and foot, and the title block ends at its edge; on a
  phone it is a strip across the band's top, dimmed and fading into the
  ink, behind the title (in landscape, on the right). Lazy at every size;
  its widths keep the 1536 px painting sharp (760 px at 2x, 430 px at 3x,
  512 px at 3x in landscape).
- **Section heads:** the outlined 01–04 numbers went; eyebrows are plain
  dim words, titles one colour.
- **Colours by meaning** (above, "The look"): Play gold everywhere, chosen
  states cream, no red on the home page (hard shadows are the ink's lift;
  the reading stripe in the bar is cream on a plain edge), Ways to play's
  frames and counts in their mode's colour, the Mobile slab the ink's lift.
  The store tiles' "Out now" is `--tx-new` and "Coming soon"
  `--tx-time`, with ink words (cream on the old red read 4.06:1). The
  iPhone card's sticker runs across its top, on one line at every size,
  the icon and name under it (`website.spec.ts`).
- **Back to top steps aside** below 1760 px wide (`cornerStepsAside`,
  site.js): while the select screen is on screen (`is-picking`), so it
  never sits on the skill tabs, and while any row of tabs is in the bottom
  fifth of the window, where the button sits (`is-on-tabs`), so it never
  sits on a tab (on a phone it lay over the Shop's "Dens" tab, 20 Dec;
  `website.spec.ts`, "back to top never sits on a tab").
- **The finish** (owner, 18 Dec: "trao chuốt bóng bẩy và có thêm nhiều
  animation hiện đại"), in `polish.css` and `count-up.js`: the bar is
  see-through over the hero and fills with ink over the first 120 px of
  scroll; embers rise and a soft light crosses the hero's painting (asleep
  off screen, `.in-view`); the chapters' paintings fade in and drift a
  little slower than the page; the select screen washes the new champion's
  element colour over the stage; gold buttons and cards spring under the
  finger; 18, 9, 70 and 7 count up once in view. Transform and opacity
  only, every effect fading in and out, all of it still under the pause
  switch. A swap's view transition no longer cross-fades the page round
  the stage (it dimmed the whole page for two frames). A slow bob of the
  stage was tried and left out.
- **Swaps stay smooth** (lead, 18 Dec: p95 100–183 ms at 4x CPU was jank).
  A trace put the cost in style recalculation: the Play buttons' glint
  animated `background-position` forever, restyling the page every frame.
  It now glints three times, then only on hover or focus. The wash is a
  Web Animation (no forced layout to restart it); the new look's video
  starts 120 ms after the swap frame; the next and previous champions'
  posters and thumbnails load while the page is idle; a device with 4 or
  fewer cores or 4 GB or less memory swaps without a view transition.
  After: p50 17 ms, p95 33 ms, 4–8 frames over 50 ms in about 210 (4x
  CPU, no GPU in the measuring container, so noisy).
- **Media:** every skin loop the site had still plays: the select screen
  plays the 90 champion looks (Classic and featured skins) one at a time,
  the Shop spotlight its 11; the mode, raid, Plaza, pet and den pictures
  stay; nothing in `media/` or `img/` stopped being shown, and
  `social/` (the Instagram reels) is untouched.
- **Kept:** the New strip, the account and legal links, the Mobile section
  as it is (the iPhone beta on TestFlight, Android coming, no store badge),
  the page's screenful budget (`website.spec.ts`).
- **Not in this round:** the site is English only, as it was; a
  six-language site is its own change. Support, Privacy and Account keep
  their pages' look (`legal.css`).

## Round 13: six languages (owner, 18 Dec)

The site speaks the game's six languages: English at `/`, and `/vi/`,
`/es/`, `/zh-Hans/`, `/ja/` and `/ko/`, each a whole page of its own.

- **Written, not translated in the browser.** `index.html` stays the one
  page people edit. `tools/site-i18n.ts` writes each language's
  `<lang>/index.html` and `<lang>/data/champions.json` from it: every text
  node, `alt`, `aria-label`, `title` and meta description goes through the
  language's table, the page's links point one level up (`../`), and its
  `lang`, canonical URL and `og:url` are its own. The script's own words
  (`T("…")` in `site.js`) travel in a `<script type="application/json"
id="site-lines">` block on each page. Run it after any change to the
  page, `site.js` or the data:
  `npx tsx apps/site/tools/gen-data.ts && npx tsx apps/site/tools/site-i18n.ts`.
  One run is enough (`tests/unit/site-i18n.test.ts` fails when a page is
  stale).
- **The words.** Champion names, roles, bios, skills, elements and skins
  come from the game's own translations (`apps/client/src/i18n`), so the
  site says what the game says. The site's own copy lives in
  `apps/site/i18n/<lang>.json`, keyed by the English line, in the voice of
  `docs/localization.md` (cute, funny, Gen Z, never rude). Brand names, the
  email address and the © line stay English (`tools/site-locales.ts`,
  `KEEP_ENGLISH`). Legal pages (Privacy, Support, Account) stay English in
  every language (owner, 4 Dec). `--status` counts what a table lacks;
  `--missing` writes the Vietnamese gaps to `i18n/missing.json`.
- **Choosing.** The footer lists the six languages, each in its own
  language, with `hreflang`; the page's head names all six as alternates
  (and English as `x-default`), and so does `sitemap.xml`. On a first visit
  to the English page, `lang.js` (a small script in the head, before
  anything draws) sends the reader to their phone's language when the site
  has it (`navigator.languages`; Chinese other than Traditional goes to
  Simplified, as in the game). A pick in the footer is remembered
  (`localStorage`, `ea-site-lang`) and always wins; picking English stays
  on English. Only the English page moves a reader: a link to `/vi/` opens
  Vietnamese for anyone, and a crawler (which reports English) stays on
  `/`.
- **Fonts.** Vietnamese headings are Oswald (`lang.css`, "Site VI
  Display", the Latin and Vietnamese subsets in `fonts/`), as in the game:
  Anton has no Vietnamese marks. Chinese, Japanese and Korean use the
  device's own fonts, with line breaking set for each.
- **Checks.** `tests/visual/website-languages.spec.ts` opens each language
  at 667×375 and 390×844: the `lang`, the translated champion role, no
  sideways scroll, no font fallback and clearance section by section, the
  footer marking the page's language; and the first-visit redirect and a
  remembered pick. `tests/unit/site-i18n.test.ts` checks every table is
  complete, keeps each line's `{placeholders}` and tags, and has no stale
  lines.
- **Hosting.** Nothing to change: the Static Site serves `/vi/` from
  `vi/index.html` under the same headers, and `lang.js` is same-origin
  (`script-src 'self'`).

## Round 11: the game as of 16 Dec (owner, 16 Dec: "cập nhật tất cả website của game luôn chưa")

Through the LEAD: bring every page of the site up to date. Every claim on
Home, Support, Privacy, Account, Stats and /iphone/ was checked against
main (d5cfe8f), not against the last round:

- **Generated parts were current.** `gen-data.ts` on main changed nothing
  (roster, kits, raids, Plaza numbers: 50 players since #1365, Shop words).
- **Support** had five stale answers and one wrong name:
  - "Element Arena has no real-money purchases": the wrong name, and no
    longer true once the Founder pack went on sale (`FOUNDER_PACK_ENABLED`
    on, 16 Dec). That answer is rewritten in its own pull request (#1373,
    with the Privacy policy's purchase records, for the owner to approve),
    so this round leaves it alone.
  - A bot match is PLAY → Solo → Vs AI (Easy, Normal or Hard). "Battle an
    AI bot" is hidden in the drawer and never shown.
  - The phone's buttons are 3 skills, the ultimate, Dash, Jump and the
    crosshair. They fit the screen on their own: resizing went on 22 Nov.
  - Report a problem is under the gear's Help. No "Menu" has it.
  - In a battle the button is **Mute others**. "Mute rivals" is gone.
  - Two additions: Continue with Apple for Apple accounts, and Delete
    account at the bottom of the player card's Overview.
  - A new answer on the six languages and where to switch.
- **The New strip** is today's news, written by `gen-data.ts` (`newItems`):
  Goldmend Mythicals (every champion's second Mythical, #1273, #1277),
  Mythical pets (their own entrance, aura and signature move, #1284 to
  #1297), Plaza for 50 and Roulette. Squad up, Heritage sets and the
  Weekend Cup left it, so it stays two rows on a phone held upright; the
  Cup's tab keeps its New. The Shop's Skins and Pets tabs carry New;
  Heritage sets and Dens no longer do. `website.spec.ts` now opens
  whatever the strip lists, not a fixed list of tabs.
- **Pick names fit their picks.** From 640 to 899 px wide the Pets tab's
  three picks stood in the side column beside the picture, 49 px each, and
  "Sproutling" ran into "Quillpup" (on the live site too); they now stand
  under the picture. "Mexicana" ran past its heritage pick's edges on a
  phone held upright; it now has a smaller name and less padding under
  480 px. `website.spec.ts` ("every pick's name fits its pick") checks
  every pick at 390 × 844, 667 × 375, 760 × 400, 844 × 390, 852 × 393 and
  1440 × 900.
- **The Shop spotlight** opens on Thunderglaze (Voltkit's Goldmend), so
  the strip's link lands on it. It replaced the second Void Knight piece
  (Abyssal Reaver, still in Tidefin's panel).
- **The Spire** takes a crew of up to 4 (`PARTY_SIZE`), not "your bestie".
- **Every picture of the game was taken again on main.** The art had
  changed since the last takes (7 Dec; the Goldmend loops 14 Dec): the eyes
  (#1312, #1316, #1317, #1328), hats on the head's outline (#1320), the
  Goldmend halo (#1339, #1353), the Mythical pets (#1284 to #1297) and the
  painted dens (#1074, #1081).
  - All skin loops (`skins.spec.ts`, 2.0 h on four workers;
    `make-skin-clips.py`): 24.1 MB, the largest 428 KB.
  - The modes, raid fights, Plaza places, pets and dens (`scenes.spec.ts`,
    `plaza.spec.ts`, `extras.spec.ts`; `make-scenes.py`), with the frames
    picked before, except:
    - Cragmuff and Inkpurr are cut wider, so no player's name is cut at
      the edge;
    - the Storm Twins take frame 64, raised over the static field;
    - the pets' crops moved up for their taller Mythical parts.
  - The Mobile phone's duel, raid, Plaza and 2v2.
- **A recording gap, closed.** Goldmend replaced Hồn Việt as each
  champion's featured skin on 14 Dec, so the recorder stopped recording
  the Hồn Việt skins. The Heritage tab still played Halcyra's, which kept
  its 7 Dec look.
  - The loops' list moved to `scripts/site-clips/skin-clips.ts`, a module
    without Playwright. It now names every heritage figure, each loop
    recorded once.
  - `site.test.ts` fails on a loop the page plays that the recorder
    doesn't list, and on a loop or poster the page doesn't play. The 17
    unused Hồn Việt loops (about 4 MB) went.
- **Zoom-checked** (CLAUDE.md rule 11): every poster on a sheet, then 3–4×
  crops (nearest-neighbour) of:
  - the posters' edges;
  - Goldmend's crests and ear tips, Mystowl's stars, Sunbara's eclipse,
    Astrabun's ears and the Hồn Việt headdress;
  - the pets' tops and feet;
  - every name and bar at the raid pictures' edges.

  What still meets a poster's edge is a skin's own effect, from the sky
  or across it: Goldmend's lightning (Voltkit, Coilemur), the hanabi, the
  papel-picado garland, Borealis. The Volt Boba picture's corner cuts the
  Runway screen's scrolling words behind it, as before.

- **Unchanged and still true:**
  - the link preview (`og.jpg`);
  - the iPhone beta on TestFlight with 100 places (`IPHONE_BETA`; whether
    it is full was not checked);
  - "Free to play" and "No ads".

## Round 10: the game as of 7 Dec (owner, 7 Dec: "cập nhật instagram với website nha")

The owner, about 1:50 AM PT through the LEAD: the game's UI is in good
shape, so bring the website (and Instagram, another session) up to date.
Every claim was checked against main, not against the page's last round:

- **House rules were gone.** Free-for-all said "House rules like Turbo,
  Giants and Orb Rush keep it chaotic", but private rooms lost their rule
  picker ("removed (unused)", `MUTATORS` in `packages/shared/src/index.ts`)
  and no path sets those three any more: searched rooms set only Roulette's
  `random` (`FILL_MATCH`), and the arcade weeks set crown, quick and orbs.
  The line now says what is there: Roulette, a random fighter every round
  (docs/play-modes.md, "Roulette").
- **PLAY's Solo | Party** (#1038): Ways to play's header says everything
  starts from PLAY, Solo with bots stepping in, Party with your crew.
- **Lobby lines** (#1045): the roster says champions talk back when poked
  in the Lobby (no count, so the page never goes stale on it).
- **The New strip** is today's news: Squad up (to Ways to play), Roulette
  (to Free-for-all), Pets, Heritage sets, Weekend Cup. Dens, Ultimates and
  6 languages (3 and 4 Dec) left it, so it stays two rows on a phone held
  upright; Dens keep their Shop tab, and the languages are no longer news.
- **Pictures retaken on main**, after the champions' and pets' lines went
  to 0.8 (6 Dec), 30% more health in PvP (#979: eight health segments, not
  six) and the feet in the middle of their shadow: the four modes, the
  seven raid fights (`scenes.spec.ts`, `make-scenes.py`), and the Mobile
  phone's raid, Plaza and 2v2 (from the README's pictures of 6 Dec). The
  modes keep their frames and crops. The raid courts were redesigned, so the
  old frames missed the boss's attack (Inkpurr had walked out of the
  picture): Cragmuff (its red ring), Inkpurr (face up, ink hands rising from
  the marked tiles) and Lumiwick (bursting into flame) were picked again
  from a sheet of frames; Tidelotl's and Inkpurr's alt text follow.

### Round 10, part 2: the Plaza (7 Dec)

Once #1048 (Plaza champions walk and breathe on their own parts) was on
main, every Plaza place was taken again (`plaza.spec.ts` "plaza place",
"plaza fishing"; `make-scenes.py`, same crops). The pitch's frame moved to
`place-pitch-02` (GOAL! on the board): the old frame now bunched three
players' names into one knot.

### Round 10, part 3: Pets and Dens (7 Dec)

After #1039 (every champion stands on one line in the Lobby and the Shop),
the Shop's Pets and Dens tabs were taken again (`extras.spec.ts`,
`make-scenes.py extras`): the dens are the redrawn rooms at the dens' 0.6
pen, the pets their current art. The Sproutling's halo and the comet over
Quillpup's crown now sit higher, so their crops moved up (`cy` 0.335 and
0.38) to keep the whole pet in.

### Round 10, part 4: the skins' loops (7 Dec)

All 96 loops (the Classic look and featured skins of all 18 champions, the
heritage figures and the spotlight's extras) recorded again on main at
b6ef289, with #1039's one-line stage, #1049's still Auralynx capes and
packs, and the champions' 0.8 lines (`skins.spec.ts`,
`make-skin-clips.py`): 24.1 MB in all, every poster looked at on a sheet.
The container restarted once mid-run; the ten loops already finished
(Voltkit's and Coilemur's, which #1049 doesn't touch) were kept.

### Round 10, part 5: 2v2 with your party (7 Dec)

After #1047: the 2v2 tab says a party of 2 or 3 plays with bots filling
the empty seats (docs/play-modes.md, "Party, in a party": Hard bots, a bot
match) and that a party can be opened in Rooms for anyone to join
(docs/rooms.md, "Parties open to everyone"). The private room code it used
to name is still there, one tap behind Rooms; the line names what a player
reaches for first now.

### Round 10, part 6: the Mobile phone's duel (owner, 8 Dec)

The owner asked for the last picture too ("Chạy lại cho t đi"), then "chụp
những cảnh xài skill sống động hoành tráng ấy": the Mobile phone's first
picture is now a duel with both ultimates going off at once, Halcyra's
Skyline Lance beam through Coilemur's Electromagnet lightning, HUD and touch
controls in view. It is Instagram's whole-screen capture of the duels scene
(`scripts/instagram/battles.spec.ts`, `SCENE=duels`, the iPhone Pro Max
held sideways), frame 14 picked by eye from its 37; `make-images.py` reads
it as `PHONE_DUEL` (the App Store's calmer duel when it is missing).

## Round 9: skill icons, standing thumbnails, fuller Shop tabs (owner, 4 Dec)

- **Skill icons.** The champion panel's move tabs (Basic, 1, 2, 3, Ult) and
  the move below them show each move's own icon, the illustrated one the
  game draws (`apps/client/src/skill-art.ts`). `gen-data.ts` writes each as
  a file of its own, `img/skills/<move>.svg`, with only the gradients it
  uses (`tools/skill-icons.ts`), so it is a plain picture under the CSP; the
  JSON names it (`icon`). `site.test.ts` checks every move has its icon,
  current with the game and whole, and none is left over.
- **Thumbnails standing.** A skin's thumbnail (the panel's strip, the Shop's
  and heritage picks) is cut from the end of its first action, where every
  action settles back into the stance, not from the poster: a victory's
  poster caught some mid-move (Hua Yun's Cindrake crouched).
  A victory sold on its own (Sky-curtain) shows its scene, the poster's frame.
  `make-skin-clips.py --thumbs` cuts them from the recorded frames.
- **Pets and Dens on a wide screen** (900 px and up): the picks stand under
  the words, so the left column has no empty band, and the picture beside
  them is larger (7 of 12 columns).

## Round 8: sharp pictures, smooth swaps, framed paintings (owner, 4 Dec)

The owner's notes on the live redesign (through the coordinator, about
12:30 PM PT): raids should show real, sharper pictures; the Plaza's are
blurry; switching pictures goes black and isn't smooth; some hero paintings
have too much floor under the fighters; and at about 900 px wide the hero's
words looked cut off.

- **Real raid pictures.** The raid stage shows each boss's own fight, not its
  splash: `RAID_SCENES` in `scripts/site-clips/scenes.ts` stages four
  climbers round each of the seven bosses in the real client and server,
  every ultimate going off (kept apart from `SCENES`, which Instagram's
  specs walk too). `make-scenes.py raids` cuts the frame picked by eye 3:2:
  `img/raids/<boss>-fight-960/1440`. Tidelotl dives as the fight warms up,
  so its scene keeps it above the water. The owner then asked for pictures where
  the boss shows clearly, using a big skill: `BOSS_SKILL_SCENES` lets each
  boss fight back for 12 seconds while the climbers use basics only, and a
  sheet of options (the climbers' ultimates, or the boss's own attack cut
  closer) was picked from: Cragmuff, Tidelotl, Inkpurr, Lumiwick and the
  Storm Twins show the boss's attack; Snoozaku and Prismell keep the
  ultimates, their own attacks being quiet from above (`RAIDS` in
  make-scenes.py). The splash copies are gone
  (`make-images.py` makes only the picks' portraits).
- **Sharp everywhere.** Fights are captured at four device pixels, modes
  exported at 640/960/1440, the Plaza's places at 640/1280/1600, the picks'
  thumbnails at twice their old size (skins 384, Plaza, pets and dens 480 ×
  320; `make-skin-clips.py --thumbs` cuts them from the posters), and each
  `sizes` says how wide the page really draws the picture. The Plaza tab
  draws its picture at most 780 px wide on a desktop (its numbers stand
  beside it) instead of across the whole band. `website.spec.ts` ("every
  picture is sharp") checks every picture on show, in every tab, has the
  pixels it is drawn at, at 390 × 844 (3x), 852 × 393 (3x) and
  1440 × 900 (2x).
- **No black between pictures.** Every stage that swaps one picture for
  another (the raid boss, the Shop's pieces and heritage sets, the Plaza's
  places, the pets, the dens, the tabs) waits for the next one's pictures to
  download and decode (`decodeIn` in `site.js`, at most 4 s), then lays it
  over the last in the same grid cell and fades between them (`crossfade`,
  0.42 s; at once with motion paused). A pick or tab under the pointer or
  focus starts its download before the tap, and a turning stage fetches the
  next one while the current one is on show. The view-transition "cut" for
  these is gone: it captured the stage before the new picture had drawn.
  `website.spec.ts` ("never shows an empty stage") delays every picture by
  0.7 s and checks through each swap that something is always drawn and
  nothing on show is blank; with the decode taken out it fails.
- **Each painting framed round its fighters** (replaces 29 Nov's "scaled
  just enough to fill the frame"): the hero's frame is 1.9:1 at every size,
  and each painting has its own window: `--fy` (how far down, 0 to 1),
  `--fx` (how far across) and `--z` (a little zoom where the fighters are
  small, at most 1.15, so a 1536 px painting is never drawn past its own
  pixels on a 2x desktop). The values are chosen per painting so the
  fighters fill the frame with room above their heads and their feet in it;
  all 13 were checked at 390 × 844, 667 × 375, 900 × 700 and 1440 × 900.
  The no-blur rule stands: the zoom stays inside the painting's pixels.
  "Free to play" (and, until 8 Dec, "Open beta") moved off the painting (under it on a phone
  held upright, beside it held sideways, over the frame's top edge on a
  desktop), so no sticker covers a fighter.
- **900 to 1280 px wide:** checked at 900 × 700, 960 × 600, 1100 × 800,
  1280 × 720 and short windows (900 × 480, 1100 × 500, 1280 × 460): nothing
  runs past the right edge or is clipped, and the bar's logo is whole. The
  cut-off words in the owner's picture were most likely the screenshot's
  own crop. Nothing on the page is sized from `100vw` (which would overshoot
  by a desktop's scrollbar) except the champion panel's width, which also
  subtracts a margin.

## Round 7: fewer screens, what's new up front (owner, 4 Dec)

"Redesign the website so it reflects the game's changes and promotes the
new features. Design it so players don't have to scroll down so much"
(through the coordinator session). The page was a hero and seven long
bands; it is now a hero and four bands, about half as tall or less:

| Screen                            | Before (screens) | After (screens) |
| --------------------------------- | ---------------- | --------------- |
| 390 × 844 (phone upright)         | 14.2             | 6.4             |
| 667 × 375 (small phone, sideways) | 21.7             | 8.5             |
| 844 × 390                         | 22.4             | 8.1             |
| 852 × 393 (Dynamic Island)        | 22.4             | 8.1             |
| 1440 × 900                        | 9.6              | 4.7             |

(Page height ÷ screen height, every picture loaded.
`tests/visual/website.spec.ts` keeps each under a budget, about half of
before.)

- **The hero's first screen** says what the game is, has Play now and a
  "New" strip: Pets, Dens, Heritage sets, Weekend Cup, Ultimates (links to
  their tabs, site.js) and 6 languages. On a phone held upright the words
  sit under the painting; held sideways and on a desktop, beside it, with
  the strip under both. The painting's frame is never narrower than a
  painting (1.5:1), so its whole width still shows (owner, 29 Nov). The
  facts band, the champion tape and the outlined name behind the hero are
  gone: the lede has the numbers, and the roster below is the champions.
- **Jumping:** the bar's section links (Champions, Modes, Shop, Mobile) are
  on every screen now: a second row under the brand and Play on a phone held
  upright, in the bar from 600 px. Nothing pins or snaps the scroll.
- **Champions** are a compact grid (portrait, name, element; four across on
  a phone, nine on a wide screen, two rows), still opening the champion
  panel; the element filter is one row that slides inside itself.
- **Ways to play** is one band of tabs: Duels, 2v2, Free-for-all, Weekend
  Cup (new), Raids (the boss stage and picker), Spire and Plaza (its places,
  turning). The party, Golden Hour and house-rules note went into the
  modes' own lines.
- **The Weekend Cup** (#859) tab says what the game does, from
  `WEEKEND_CUP` and `GOLDEN_HOUR`: every match against people in Golden Hour
  (Fri, Sat and Sun, 6 to 9 PM Pacific) scores 3 for a win and 1 for a loss,
  3 matches make the table, the top 10 show in Ranks, and first place takes
  the title Weekend Champion and the Weekend Cup frame (#876), drawn with
  the game's own art (`img/cup/`, the two layers of
  `apps/client/src/frames/collection-cup-*.svg`, placed as
  `collection-frames.css` places them; `site.test.ts` checks they match).
  Never what it pays.
- **Make it yours** is one stage with four tabs: Skins (the spotlight as
  before), Heritage sets, Pets and Dens.
  - **Heritage sets** (the five on main: Hồn Việt and #860, #866, #869,
    #872): one figure from each of Hồn Việt (Vietnamese), Wa no Kokoro
    (Japanese), Arirang (Korean), Hua Yun (Chinese) and Alma Mexicana
    (Mexican), each playing its victory in the fitting room (`HERITAGE` in
    gen-data.ts: Chim Lạc Đông Sơn, Maneki Neko, Seonbi, Wu Long, Luchador,
    picked by eye; Hồn Việt's figures are featured skins already, so their
    loops are recorded with the champions', and skins.spec.ts records the
    other four). The words are the
    catalog's own, and the line says what each set is: "Japanese heritage, made
    with love: 18 figures, 1 for every champion, each with its own story."
  - **Pets** (#843 to #852): what a pet is and does, the three kinds with
    their game lines and powers, the number of looks (63, from the
    catalog), the free day to try each, and the game's own fair-play line
    (`PET_FAIR_NOTE`). Pictures: each kind on the Shop's Pets stage in its
    rarest skin (`scripts/site-clips/extras.spec.ts`).
  - **Dens** (#868): eight rooms for the Lobby, from `DENS`: three free, two
    that open by level, three more in the Shop (the brief said "five to
    earn"; three of those are bought, so the page says "in the Shop").
    Pictures: the Lobby in each den with every button hidden, so no coin
    count is in them (extras.spec.ts; make-scenes.py cuts them clear of the
    rail's edge).
- **Ultimates** (#864, #871): the New strip leads to the modes, whose
  pictures were taken again from main, with the raised ultimate art.
- **Six languages** (#850, #855, #867): the strip says "6 languages". While
  #867 was open it said "6-language menus" (raids, the Spire, the Plaza,
  item names and skills were still English); #867 merged before this did.
- **No home-screen how-to** (owner, via the coordinator 4 Dec): iPhone
  readers go to the TestFlight beta instead.
- **Brush marks** (#854) and **hats** (#887, #889): the champions lost their
  fur and scale marks, and the old loops showed them (speckles on Voltkit's
  ears and head at the panel's size), so all 92 loops and their posters were
  recorded again from main, with the heritage figures; the Legendary ones
  once more after the hat-fit fixes merged.
- **Mobile** is two columns from 600 px (the words and buttons beside the
  phone and the two store cards), with shorter words.

```bash
npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/extras.spec.ts
python3 apps/site/tools/make-scenes.py extras     # -> img/pets/, img/dens/
```

## Support and Privacy on the website

`tussletails.com/support/` and `/privacy/` are the game's own pages
(`apps/client/public/support.html`, `privacy.html`), copied by
`apps/site/tools/legal-pages.mjs` with this site's paths (owner, 26 Nov:
"put Support and Privacy in the main website"). The game's pages stay the
source: the app and the store listings link to them on
play.tussletails.com. Edit those, then run the tool;
`site.test.ts` fails when the copies drift. Both versions have a Home button
in the bar (back to tussletails.com) and "TussleTails website" beside
"Back to the game" in the footer.

Their look is Poster, as the rest of the site (owner, 28 Nov: "update
Support and Privacy too"): the yellow halftone hero with ink words and the
key word on a slanted ink block, the ink bar with the yellow edge and
slanted tabs, ink cards, square yellow icons on red shadows, questions that
open with a yellow plus. It is the game's `apps/client/public/legal.css`,
so play.tussletails.com/support.html and /privacy.html change with
them. The words are the owner's to change: Privacy is legal text.
`website.spec.ts` ("Support and Privacy") checks every word at AA, no
sideways scroll and 44 px controls at 390 × 844, 667 × 375 and
1440 × 900, with every question open.

## Visit counts and the stats page (owner, 1 Dec)

The owner asked to see how many people visit the website. Render keeps no
request counts or logs for a Static Site, so the site counts its own visits,
without an outside analytics service (the Privacy page says so: "no outside
analytics services", and "Website visits" under Technical information).

- **Counting:** `visit.js`, after `/config.js`, on every public page (Home,
  Account, and Privacy and Support through `tools/legal-pages.mjs`; the
  game's own copies of those two count nothing). When a page opens it calls
  `site_visit_record(path, source, new_today)` in the game's Supabase
  (migration `20261201090000_site_visits.sql`) with the public key; the
  live CSP's `connect-src` already allows the Supabase host. `source` is the
  `?utm_source=` tag, else the referring site's host (`internal` from this
  site's own pages, empty for direct). The device keeps only the Pacific day
  it last counted (`ea-visit-day`), so a visitor counts once a day per
  browser. Only on `tussletails.com` and `www.`, never in an automated
  browser (`navigator.webdriver`), so tests and local copies count nothing.
- **People, not robots (owner, 4 Dec):** the first three days counted far
  more visitors than came to play. The database's request logs showed why:
  of 75 counts in one day, about 11 came from Orange County (most likely the
  owner) and perhaps 6 more looked like people; the rest were Googlebot and
  GoogleOther (which render pages and run their scripts), Meta's link
  checkers, scanners on Amazon, OVH, Scaleway and other hosts, and a burst
  of one old Chrome user agent from many networks in 13 minutes. Each opens the page with empty storage,
  so each read as a new visitor. Since then `visit.js`:
  - skips a browser whose user agent says it is a crawler, an assistant
    (Claude, ChatGPT, Perplexity), a link preview or a headless or testing
    browser ("Cubot", a phone brand, is not a bot);
  - counts a page only at the first sign of a person: `pointerdown`,
    `pointermove`, `touchstart`, `keydown` or `wheel` (not `scroll`: a link
    to `/#champions` scrolls with nobody there). `/iphone/` still counts at
    once: it moves on to the App Store in a second, and whoever opened it
    tapped a link;
  - skips the admins' own devices: the stats page, once it shows the counts,
    sets `ea-visit-skip` on the device.

  Counts from before 4 Dec include those robots and can't be told apart
  (the table keeps totals only). A robot that fakes a normal browser and
  moves the mouse still counts; the request logs (Supabase, about a day)
  are the place to check by hand.

- **What is kept:** `site_visit_days`, one row per Pacific day, page and
  source, with views and visitors: no account, IP address, cookie or id.
  Paths and sources that don't look like ours fold into `/(other)` and
  `other`, and a day keeps at most 300 rows. Anyone can add counts (the page
  has no sign-in), so a determined person could inflate them; nobody but an
  admin can read them, and nobody can read the table directly.
- **Reading them:** `tussletails.com/stats/` (`stats/index.html`,
  `src/stats.ts` and `src/stats/` bundled to `stats/stats.js` by `tools/build-account.mjs`),
  `noindex` and out of the sitemap. It uses the session the account page and
  the game share; signed out, it sends you to `/account/`. The database
  answers `site_visit_stats(days)` only for an account in `arena_admins`.
  It shows visitors today, then visitors, page views and visits to the App
  Store over 7, 30 or 90 days, a bar per day from the first day counted
  (hover or focus a bar for its numbers), and the sources and pages.
- **How it looks** (owner, 23 Dec 2026: "màu sắc sinh động dễ đọc hơn"):
  `stats/stats.css`, `src/stats/`. One thing, one color in every tile, bar,
  icon and list, set once as `--stat-*`: today green, visitors blue, page
  views violet, the game and its App Store page orange; sources by kind:
  search teal, direct yellow, social pink, this site and other sites gray.
  Color sits on numbers, icons and bars; words stay cream, cards ink, and
  cream fills only the chosen period. Every color has its icon and word
  beside it.
- **Names** (`src/stats/names.ts`): one source's many addresses are one line
  (`ig` and `l.instagram.com` are Instagram, `yandex.kz` and `ya.ru`
  Yandex); a campaign tag it doesn't know (`ig-reel`) keeps its own. Hover a
  name for the raw ones. Add new pages and sources there.
- **Campaign links:** add `?utm_source=<name>` to a link you share (for
  example `https://tussletails.com/?utm_source=instagram`) and its
  visits show under that name: Instagram's in-app browser usually sends no
  referrer, so they would otherwise count as direct.
- **SQL instead:** in Supabase's SQL editor,
  `select day, sum(visitors), sum(views) from site_visit_days group by day order by day desc;`
- **Tests:** `tests/integration/site-visits.test.ts` (counts, admin only,
  junk and the day's cap), `tests/visual/website-stats.spec.ts` (what each
  page sends, from the first sign of a person; robots, Claude and an
  admin's device sending nothing; and the stats page at phone and desktop
  sizes), `tests/unit/site-stats.test.ts` (names, shares, averages, the
  chart's days and axis) and
  `tests/unit/site.test.ts` (every page loads it; the bundle is current).

## What we took from big games' sites

Patterns (no art, text or branding copied; the live sites could not be opened
from the build machine, so this is from what they are known to do):

- League of Legends / Overwatch: a filterable portrait grid; a champion
  view with role, a stat strip and the abilities as a row of tabs (basic,
  skills, ultimate), the ultimate set apart. Here: element chips, a
  `<dialog>` panel, Basic / 1 / 2 / 3 / Ult tabs with arrow keys.
- Valorant: browsing next/previous inside the detail view. Here: ‹ › in
  the panel, and `#champion-<id>` links that open it directly.
- League skins strip: thumbnails that swap the big art. Here: four featured
  skins (rarest first) plus the Wardrobe count.
- The App Store in the first screen and the bar (22 Dec 2026). The games'
  sites were blocked from the build machine again (Supercell, HoYoverse,
  Riot, Pokémon UNITE, Among Us, Stumble Guys, Call of Duty: Mobile), so
  no layout was checked first-hand. A player guide says Genshin Impact's
  site has a QR code to its app, and landing-page guides keep the store
  badges in the hero and a download button in the header.
- Sticky header with the Play button; Play repeated in the hero, the panel
  and the apps section.
- Game sites lean on motion more than any other kind (Muffin Group's
  survey of gaming sites, 2026), but heavy animation costs phones their
  load time (Muzli's 2026 landing-page report). So the motion here is CSS
  and small loops, loaded only when shown: a band of light sweeping the
  hero, the champion ticker (a tap opens the champion), the facts counting
  up, mode pictures leaning in, the Shop spotlight.
- The hero (owner, 26 Nov: "the words cover the art"): the painting is a
  band of its own, cut to the two fighters and the beam, and the words sit
  under it, on phones and desktops alike; no word covers a creature.
- The hero's gallery (owner, 29 Nov: "the loading paintings are lovely",
  then "there are more paintings"): after the hero painting, the game's
  other 12 loading paintings take turns in the same frame, one every 6.5 s while the hero is on screen, the tab in view
  and motion on; each fades in and drifts slowly closer. Previous and next
  buttons (and a sideways swipe) step at once; the pause switch at its
  bottom left stops it. A painting downloads only just before its turn
  (`data-src`/`data-srcset`), and shows only once decoded. Without the
  script it is the hero painting alone.
- Play now (owner, 29 Nov: "make it stand out"): every Play link has a glow
  that breathes behind it and a streak of light that crosses it every few
  seconds; both stop with the pause switch. The account page's form
  buttons stay still.
- Avoided for speed: autoplay video heroes, preloading every skin or clip,
  canvas/WebGL scroll engines, framework bundles. Motion here moves
  transform and opacity only, scroll reveals start readable, and the pause
  switch (or the device's Reduce Motion, until the reader presses play)
  stops all of it.

Round 5 (27 Nov, Poster). Searched, not opened: the build machine's network
blocked the live sites and web.dev, so this is from search results and
write-ups; marked where it is memory rather than a source.

- Character-select switching is the pattern every big game site shares: a
  strip of portraits swaps one large panel with a slide or cut (Valorant's
  agents, League's champions, Honkai: Star Rail; from memory). Here: the
  roster opens a panel whose portrait grows into the stage, and next /
  previous slide the details as whole panels.
- Skins are shown in motion with short muted loops beside a thumbnail strip
  (League's skin pages and its client's hover videos; Riot moved its client
  to video previews, players having asked to see a skin before buying).
  Here: each look's own fitting-room loop, at 60 frames a second.
- Poster's references (Persona 5's red, black and white boxes, Valorant's
  near-square corners and condensed capitals): one accent on ink, hard
  edges, huge type, a single contrasting colour for the selected item
  (mechanicsofmagic.com on Persona 5; a third-party breakdown of Valorant's
  site). Marvel Rivals' comic gallery was made plainer after players found
  it hard to use (PC Gamer): flourish never at the cost of reading.
- Video, not GIF or animated WebP, for loops (web.dev: a 3.7 MB GIF was a
  551 KB MP4); `muted loop playsinline`, a poster for Low Power Mode, and one
  pause control for everything that moves (WCAG 2.2.2).
- View transitions and scroll-driven animations are where today's sites
  make panels move without a framework; Chrome's case studies are shops
  (Tokopedia), not games. Clip-path is kept to the few panels, transforms
  for the many.

## Images

All art is the game's own: the loading art and raid splash
(`apps/client/src/art/`), the fighter portraits
(`apps/client/public/assets/fighters/*/portrait.svg`) and real gameplay
captures from `scripts/app-store` (docs/app-store-screenshots.md). To
refresh them:

```bash
npx playwright test --config scripts/app-store/playwright.config.ts   # real captures
python3 apps/site/tools/make-images.py                                # needs Pillow 11+
```

The hero's thirteen slides are the game's loading paintings, whole and
uncut: first the duel painting (Halcyra's Skyline Lance, `img/hero-dusk-*`),
then the gallery (`img/gallery/`). The game's copies are 1536 px lossy WebP,
and the hero covers a whole window, so on a 1694 x 1270 window they were drawn
up to 2.5 times their pixels (owner, 18 Dec: "blown up it is really
blurry"). Each is now made from a 4x master, upscaled here with Real-ESRGAN's
animevideo-v3 model (`apps/site/tools/upscale-paintings.py`, open, run on the
CPU, no outside service), in widths from 960 to 3840 (AVIF; WebP, for
browsers without AVIF, up to 2560):

```bash
/tmp/up/bin/python apps/site/tools/upscale-paintings.py realesr-animevideov3.pth /tmp/masters
PAINTING_MASTERS=/tmp/masters python3 apps/site/tools/make-images.py gallery
```

The masters (about 20 MB each) are not in the repo. Of the models tried (18
Dec), animevideo-v3 sharpened the outlines and eyes without redrawing the
painting; anime-6B flattened grass and stone into plastic fills and drew new
outlines (the windmill's sails), x4plus added a grain and doubled thin
lines, and the hero's old EDSR 2x copy was softer than all three. No slide is
drawn more than 1.2 times its file's pixels (`website.spec.ts`, "every
picture is sharp", which includes 1694 x 1270 at 1x and 2x).

Each slide is framed in its markup and fills the hero edge to edge at every
width (owner, 18 Dec: "the painting spread full"): `--fy` places it up and
down, `--z` zooms it (at most 1.15), and `--left` and `--right` say where
its leftmost fighter starts and its rightmost ends, ears, wings, tails and
what they hold too (shares of the painting's width). Within covering the
frame, every fighter stands whole inside the window, and the group stands
in the middle of the room beside the words where covering allows (site.css
"Hero gallery"; `website.spec.ts`, "fighters stand whole"). A painting whose
fighters stand at its left would keep them under the words on any window
3:2 or wider, so it is shown mirrored (`--flip: 1`, with `--left` and
`--right` measured on the mirrored painting; owner, 18 Dec: "if the words
cover a face, flip the painting"): slides 3, 5, 7, 10, 12 and 13. The words
sit on an ombre into the page's black ink. On a window taller than a
painting (3:2) the hero keeps the painting's shape, and on a wide window
the painting's frame is never taller than that shape, so a long language
cannot draw it wider than the window.

The bar, the hero's words and every section's column share one edge,
`--gutter` (20 px on a phone, 4% of a wide window, centred past 1600 px;
`--edge-l` and `--edge-r` add the notch's safe area). The column runs
gutter to gutter, but from 1180 px each picture and clip keeps the size it
had when the column stopped at 1180 px (sharp from its file, as its
`sizes` says), and the words beside it take the extra room. At the foot of
the page the back-to-top button stays clear of the footer's rows: they end
76 px from the window's edge where the gutter is narrower.

## Preview locally

```bash
npx serve apps/site      # or: python3 -m http.server -d apps/site 8080
```

## Hosting

A Render Static Site of its own (pending the owner's approval):

| Setting             | Value                                                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository / branch | this repo, `main`                                                                                                                                                                                                   |
| Root directory      | `apps/site`                                                                                                                                                                                                         |
| Build command       | `node tools/write-config.mjs` (plain Node, no install)                                                                                                                                                              |
| Publish directory   | `.`                                                                                                                                                                                                                 |
| Env                 | `SITE_SUPABASE_URL`, `SITE_SUPABASE_ANON_KEY` (the game's public values), `SITE_APPLE_SIGN_IN=on` if the game has it                                                                                                |
| Build filter        | include `apps/site/**` only                                                                                                                                                                                         |
| Headers `/*`        | `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy` (below) |
| Custom domains      | `tussletails.com`, `www.tussletails.com` (Render redirects www to the apex)                                                                                                                                         |

CSP: `default-src 'self'; img-src 'self' data:; style-src 'self';
style-src-attr 'unsafe-inline'; script-src
'self'; connect-src 'self' https://<project>.supabase.co; frame-ancestors
'none'; base-uri 'self'; form-action 'self'` (the JSON-LD block is data, not
script, so `script-src 'self'` still allows it).

The canonical URL, Open Graph URLs and sitemap use
`https://tussletails.com/`; Play, Support and Privacy point at `https://play.tussletails.com/`.

## The iPhone and iPad app (on the App Store since 21 Dec 2026)

[The listing](https://apps.apple.com/app/id6834571864) took the place of
the TestFlight beta (2 to 21 Dec 2026):

- **/iphone/** (`iphone/index.html`) is its short link, for captions, word
  of mouth and the game's own offer in Safari
  (`apps/client/src/iphone-app-offer.ts`): it counts the visit (`visit.js`,
  path `/iphone/`, so the stats page shows how many came; `keepalive` lets
  the count leave with the page) and a second later moves on to the App
  Store, with the button as a fallback. Out of search (`noindex`) and out
  of the sitemap.
- **The App Store leads the first screen** (owner, 22 Dec 2026: "t muốn link
  tải game từ app store được đưa lên hàng đầu như những website của game nổi
  tiếng"). Apple's badge is in the hero on every device, in each language.
  What goes round it depends on the device, which `device.js` names in the
  head (`html[data-device]`: `ios`, `android` or `computer`) before anything
  is drawn, so no button swaps in front of the reader; `site.css` ("Each
  device's own way in") shows `data-ios`, `data-android` and their
  `data-not-…` parts:

  | Device         | Top bar          | Hero, in order                                       | Mobile section                                |
  | -------------- | ---------------- | ---------------------------------------------------- | --------------------------------------------- |
  | iPhone, iPad   | gold Get the app | badge, Play in your browser                          | gold Get the app, Play in your browser        |
  | Android        | gold Play now    | gold Play now, badge, Android app (the Chrome steps) | gold Play in your browser, Install on Android |
  | Computer, rest | gold Play now    | gold Play now, badge, the QR code where it fits      | gold Play in your browser                     |

  The hero's Champions button went: the bar has the link and the roster is
  the next thing down. All the ways in share one height (`--way-h`: 56 px on
  an iPhone, 52 px elsewhere, 46 px on a phone held sideways, 44 px under
  360 px wide). On a short window the title and the wordmark shrink with its
  height, so the ways in stay in the first screen.

- **The QR code** (`img/app-qr.svg`, written by `tools/app-qr.ts` with the
  game's own encoder, no outside service) stands beside Play now and the
  badge on a computer at least 1000 px wide and 760 px tall, exactly as tall
  as the two, for the phone in the reader's hand. It opens
  `/iphone/?utm_source=qr`. `website.spec.ts` reads it off the drawn page
  with jsQR at 1x and 2x.
- **Counting:** the badge and Get the app go straight to the App Store (one
  tap, no page between). `visit.js` counts that tap as a visit to `/iphone/`
  from this site, what the stats page counted when those buttons went
  through that page, so its line ("To the App Store") carries on: source
  "This site's other pages" for the buttons, `qr` for the code, and the
  sharing link's own sources as before. Nothing new is sent or kept. It
  counts taps, not installs: App Store Connect has those.
- **Mobile:** "The app is out!" and the iPhone card, with the game's own app
  icon and the listing as a link in words: Apple allows one badge to a
  layout, and the hero has it. The phone beside it shows the duel, then a raid, the Plaza and a 2v2 in turn
  (four seconds each, opacity only, still when motion is paused;
  `make-images.py` copies them from `docs/readme`, so retaking the README
  pictures and running it again keeps them current).
- **Safari's own banner** (Apple's Smart App Banner, the
  `apple-itunes-app` meta tag) is on the home page in every language. The
  game doesn't have it: it has its own offer, and two at once would be one
  too many. Here it stays above our badge (22 Dec 2026): it is the only one
  that says Open to someone who has the app, a reader who closes it keeps it
  closed, and it shows in Safari only, so the badge is still needed everywhere else (Chrome on an iPhone, an app's own browser). Not checked on a real iPhone: how much of a sideways phone's first screen it takes.
- **Apple's rules** (developer.apple.com/app-store/marketing/guidelines,
  read 21 Dec 2026):
  - no Apple logo of our own anywhere (site, Instagram, game);
  - the "Download on the App Store" badge only as Apple's own artwork,
    unchanged, one to a layout, at least 40 px tall, with a quarter of its
    height clear on every side, and never the dominant artwork. So the page
    shows one, in the hero (read again 22 Dec 2026). Ours are `apps/site/badges/`, one a
    language, from the owner's download of 21 Dec 2026 (Spanish is Apple's
    Latin American one). `site.test.ts` holds each file to its checksum;
    `site-i18n.ts` puts in each page's own. They are sized by
    height because their widths differ (`website.spec.ts`);
  - a credit line, once on the site, for the Apple marks it uses: at the foot
    of the home page, in English in every language (`APPLE_CREDIT`,
    `tools/site-locales.ts`; the owner said yes on 21 Dec 2026). A new Apple
    mark on the site joins it;
  - "TussleTails for iPhone", not "the TussleTails iPhone app";
  - "iPhone", "iPad" and "App Store" are never translated and never set in
    all capitals. Our headings, stickers and buttons are in capitals, so
    those names stay out of them; the card's name is drawn as written
    (`.store-n.is-apple`);
  - our phone is a plain one of our own, with no iPhone details; Apple's
    own device frames may only be used unchanged (not tilted or cropped).

## Android: install from Chrome (owner, 21 Dec 2026)

The game installs on Android as a web app, from Chrome
(docs/mobile-pwa.md), so the site names no store for it (its Play listing
isn't live):

- **Mobile:** the second card, "Get it in Chrome" (`#android-install`),
  with the game's own app icon, gives the two steps: open the game in
  Chrome, tap the three-dot menu, then Install app. On every device.
- **On an Android phone only** (`device.js`, `data-android`): the hero's
  "Android app" after Play now and the badge, and Mobile's "Install on
  Android" beside Play in your browser, both to that card.
- Two cards share a row down to a phone held sideways (844 px), so each
  sticker and each card's name fits one line there in every language
  (`website.spec.ts` checks all six): the names are smaller on that screen,
  since "ANDROID" ran past its card.
- No Google or Android logo: the robot and the Play badge are trademarks.
  Swap the card for the Google Play badge only once the listing is live.

## When the apps reach the stores

The iPhone app is there, with Apple's official badge in the hero ("The
iPhone and iPad app", above).
Replace the Android card (Install from Chrome) with the Google Play badge
when that listing is live (Google allows its badge only then), and put it
in the hero after Apple's (Apple's comes first in a line of badges) in place
of the Android button.

## Progress (keep current)

Round 10 (owner, 7 Dec): see "Round 10" above.

Round 9 (owner, 4 Dec, evening): see "Round 9" above.

Round 8 (owner, 4 Dec, afternoon): see "Round 8" above.

Round 7 (owner, 4 Dec): see "Round 7" above.

Round 6 (owner, 27 Nov, through the coordinator on 28 Nov: redo the clips
with the champions' new moves; merge the Plaza intro into fishing, for fun):

- [x] All 92 loops recorded again from main at 07bdf35; the Classic look
      plays the champion's own entrance and victory; every loop looked at
      against the owner's move rules
- [x] The Plaza band: hang out and fish, the pond's picture, the Fish book
      from the game's data and drawings; the Plaza card points to it
      (replaced 29 Nov: a picture for every place on the Plaza's map, turning)

Round 5 (owner, 27 Nov: the website in Poster, professional, today's panel
transitions; no amounts of the game's money; skins with their full effects
at a higher frame rate; study famous games' sites):

- [x] Poster across the page and the Account page (tokens, Anton and
      Archivo, halftone, slabs, stickers, hard shadows)
- [x] Every look in the champion panel and every spotlight piece plays its
      fitting-room loop at 60 frames a second (92 MP4 loops, ~20 MB)
- [x] No prices or coin words anywhere; a test keeps it so
- [x] View transitions for the panel, skins, next / previous, raids, the
      spotlight and the filter; scroll-driven reveals; one pause switch
- [x] Checked at 390×844, 375×667, 667×375, 844×390, 852×393 with the
      island inset and 1440×900, and each transition mid-way
- [x] Easy to read (owner, 28 Nov): AA contrast measured on the pixels,
      no words on texture, minimum sizes, plain US wording
- [x] Support and Privacy in Poster (owner, 28 Nov), through the game's
      `legal.css` so both copies change together; their words unchanged

Round 3 (owner, 25 Nov 3:35 PM PT: Arena Dusk; bought elementarenausa.com;
website at the apex, game at play., one session cookie):

- [x] Arena Dusk only; addresses → elementarenausa.com / play.elementarenausa.com
- [x] Account page `/account/` (sign in, Apple, forgot password, change email,
      change or set password, sign out; guests told to add an email in game)
- [x] `packages/shared/src/session-cookie.ts` + `accounts.ts` uses it on
      elementarenausa.com only; unit tests, real-Chromium cross-host check
- [x] typecheck, all unit/integration tests, login visual specs (11) pass
- [ ] Domain session (session_01GGURqQADMUMD98DeB1Czb3) moves the game to
      play. first; agree who merges first (accounts.ts)
- [ ] Owner approves the production list (Render site, DNS, Supabase), then
      create the Static Site, DNS, check HTTPS, sign-in across both hosts
- [ ] SHARE_SITE → https://elementarenausa.com (small PR; tests in share-qr
      and share-card.spec)
- [x] Animated clips of every champion's moves (round 4; later taken out)

Round 4 (owner, 26 Nov: skill clips, a more creative raid section, anything
that helps the game):

- [x] Raid bosses: a stage and a picker in the game's order, cinematic
      entrance (the splash settles, a wind-up ring, the name wipes in).
      A first version showed a "boss of the day" from the unused `day` field;
      the owner caught it (26 Nov): the game has no daily boss, so it was
      dropped. The live page's old line "one is featured each day of the
      week" is gone with it.
- [x] Skill clips (18 × 5) shipped in #518, then taken out with the
      screenshot strip (owner: too close to Ways to play)
- [x] Ways to play with real fights, every ultimate going off (owner,
      26 Nov: not the painted art); a phone held sideways playing a real duel
      in the Mobile section
- [x] Make it yours is now the Shop's window: Legendary and Mythical skins,
      an aura and a victory from the fitting room, names from the catalog
- [x] Raid stage: splash and words side by side, faces never covered
- [x] Hero band (words under the painting), Shop spotlight with loops and
      prices, champion ticker, count-up facts, light sweep; Support and
      Privacy on the website with Home buttons
- [x] A sharper hero from the owner's lossless original, upscaled 2x
- [x] Checked at 390×844, 375×667, 360×800, 667×375, 844×390, 852×393,
      915×412 (phones first, owner 25 Nov) and once at desktop

Round 2 (owner, 25 Nov 3:15 PM PT: motion, interactive champions, an account
area with one-tap Play, QR to the website):

- [x] Research notes (above); data from game code + drift test; element
      filter; champion panel (stats, skills, ultimate, skins, prev/next,
      deep links); hero drift, entrance, scroll reveals, reduced motion
- [x] Account / one-tap Play proposal: `docs/website-accounts.md` (recommends A, same
      origin). **No sign-in code until the owner approves.**
- [ ] Not done: animated clips of each champion's real in-game moves (the
      panel uses the game's vector portraits with CSS motion). Next step
      after the style choice: capture loops from the visual harness,
      loaded only when a panel opens.
- [ ] Waiting for the owner: style, domain/hosting (A or C), Supabase settings
- [ ] Then: build the chosen option, PR (FULL lane if A), Cloudflare CNAME,
      HTTPS check, send the QR session the final URL

Round 1:

- [x] Page, styles, fonts, images from the game's art, real gameplay captures
      (scripts/app-store fixed: Create room moved into the mode menu)
- [x] robots.txt, sitemap.xml, link preview image (og.jpg), favicons
- [x] Checked at 390×844, 844×390, 667×375, 852×393, 1440×900 in all three styles
- [x] Speed: Lighthouse itself was blocked by the session's permissions, so
      measured with Playwright on a throttled phone (4× CPU, slow 4G):
      FCP ≈ 0.9 s, LCP ≈ 0.9 s, CLS 0, 16 requests, 268 KB first load
      (uncompressed server). Contrast: the main text and label colours checked by hand, fixed to ≥ 4.5:1 (not an automated audit).
- [x] Demo published (claude.ai artifact 8pd1gyLZnre9guVQ1EG7PY), sent to the owner
- [ ] **Waiting for the owner:** style (Arena Dusk recommended) and domain
- [ ] Then: keep one style (drop the other two style blocks and heroes),
      set the canonical URL, open the PR, create the Render Static Site,
      add the domain, check HTTPS and links, tell the QR-card session
      (session_01GGURqPpVwxSv9M2de9odTn) the final URL, and the coordinator
      (session_01GGURqSvcdeJjPNb1K3n9YJ) the PR
- [x] Game build unchanged: `npm run build` + `scripts/verify-pwa.mjs` pass,
      entry 1,686,815 bytes (limit 2,400,000), 56 precache entries, no site files
- [ ] PR description must say (coordinator, 25 Nov): **FULL on main's rules
      (72 files), FAST with this PR's rule**; why the exception can't hide game
      files (only `apps/site/` images and fonts, anchored at the repo root;
      tests pin that other images and the site's code still count); and the
      `scripts/app-store/screenshots.spec.ts` fix as a separate item
- [ ] QR hand-off (PR #478, `SHARE_SITE` in `apps/client/src/share-link.ts`):
      send that session the final URL and say whether `?ref=card|result` should
      land on this page or the game (this page is static and ignores `?ref`;
      the game is where it can be counted)
- DNS (checked read-only via the Cloudflare connector, 25 Nov): litojace.com is a
  Cloudflare zone. `litojace.com` and `www` point at a Vercel site (also
  `amatyc`, `pet`); `mathpath` is another Render app; `parena` is a CNAME to
  element-arena-np34.onrender.com (Render routes it to the static site by host).
  So the website takes a new subdomain (proposed `arena.litojace.com`), and a
  cookie on `.litojace.com` would be readable by those other sites.
