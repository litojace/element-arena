# Dens: the room behind the Lobby's stage

The owner asked (4 Dec 2026) for the Lobby to stand in a room, after the
demo of eight of them: "triển khai liền design này đi … làm chi tiết và sinh
động hơn nữa" (build it now, more detailed and lively), with three free, the
rest opening by level or bought with coins, and the bought ones "tương xứng
với level và giá tiền" (as rich as their level and price).

In code and on screen a den is never a "room": a room is the leader's
private match room (`party.room`, the `party-room` event).

## What a player sees

- Their den fills the Lobby behind the stage: walls, floor and props in
  the den's own colours (wood is wood, sand is sand), the ink slab and its
  cream stripe on top as before. The room runs up to the screen's top
  edge, under the top bar (no band over it: owner, 4 Dec, option E), and
  nothing in it changes with the fighter.
- A sofa icon is the first thing in the top bar's scene switch, beside the
  **Lobby** tab (`hub-scene.ts`). It opens **Your den**, a sheet of eight
  tiles, each with its picture and what it takes: _In use_, _Free_,
  _Yours_, _Lv 15_ or a price. A tap stands you in a den you may use (the
  stage changes behind the sheet). A level ahead says which. Coins short
  says how many. Otherwise the usual purchase confirmation runs (price,
  coins after), then the den is yours and you stand in it.
- The icon is the Lobby's: on the Plaza it folds away, and pops back
  beside the Lobby tab when you return (owner, 4 Dec). A second tap on it
  closes the sheet, as the rail's icons, the coins and the player card
  close their screens. In someone else's party it says the den is the
  leader's.
- **In a party everyone stands in the leader's den** (`lobbyView` in
  `main.ts`: `den` is the leader's when you're in someone else's party).

## The dens

| id       | Name        | Opens       | How much it moves                                                      |
| -------- | ----------- | ----------- | ---------------------------------------------------------------------- |
| `club`   | Clubhouse   | free        | pennants, a drifting cloud, dust motes, the clock, the arcade's screen |
| `locker` | Locker Room | free        | lamps hum, the clock, the open door swings, the jersey sways           |
| `tree`   | Treehouse   | free        | leaves sway, fireflies in their jars, the string lights                |
| `dojo`   | Dojo        | Lv 8        | lanterns, shoji glow, bamboo shadow, incense, falling petals           |
| `beach`  | Beach Hut   | Lv 15       | waves, clouds, gulls, a crab, a palm, chimes, a tiki torch             |
| `cabin`  | Snow Cabin  | 1,500 coins | a fire in three layers with sparks, snow, steam, a sleeping cat        |
| `roof`   | Rooftop     | 2,500 coins | stars, a shooting star, windows, a neon bolt, a plane, a beacon        |
| `space`  | Space Deck  | 3,500 coins | star streams, a planet's moon, a comet, a hovering robot, a hologram   |

Prices sit beside the Shop's skins (Rare 1,500, Epic 3,500 coins:
`docs/economy-review.md`), so the dearest den costs an Epic. They are coins
earned in the game, not real money.

## Where it lives

- **The list:** `packages/shared/src/lobby-dens.ts` (ids, names, what opens
  each). The database mirrors it in `arena_den_rule()`, and
  `tests/integration/lobby-dens.test.ts` holds the two equal.
- **The database** (migration `20261205120000_lobby_dens.sql`):
  - `arena_preferences.den` holds the den you stand in. `arena_dens_owned`
    holds those you bought.
  - `arena_buy_den` charges the wallet and writes the ledger (reason
    `den`). Admins pay nothing, with an audit row (`den_test_purchase`), as
    for skins.
  - `arena_choose_den` refuses a den you can't use. `arena_my_den` is the
    den the game server reads for the party.
- **The server:**
  - Routes: `GET /api/account/dens`, `POST /api/account/den`,
    `POST /api/account/den/buy` (`apps/server/src/accounts.ts`).
  - The party's appearance reads each member's den with their own token
    (`loadPartyAppearance` in `server.ts`). `partyView` sends it with the
    member, so guests see the leader's.
- **The client:**
  - `accounts.ts`: `dens`, `chooseDen`, `buyDen`.
  - `lobby-den-picker.ts`: the sheet.
  - `lobby-dens/`: the drawings, one module each in `dens/`, all loaded
    behind the loading screen (`preloadDens`). `kit.ts` holds the shared
    pieces.
  - `themes/poster/lobby-dens.css`: colours, motion, the icon and the sheet.

## Drawing a den

- One SVG string, viewBox 1600×720, `preserveAspectRatio="xMidYMax slice"`,
  so the floor stays on the screen's bottom and the sides crop on narrow
  screens. Keep what matters inside x 300–1300.
- **A thin pen** (owner, 5 Dec: the dens looked drawn with too thick a
  pen; shown 100%, 70% and 50%, they chose 60%). Draw at the old widths
  (outlines 2–5, the wall's foot 8): `svg()` in `kit.ts` draws every ink
  line at `INK_LINE` (0.6) of the width it names. An ink line under a
  coloured line of the same shape (a rope, a band, a neon tube, a wreath)
  is its outline, and only the ink showing past the colour thins, so the
  rim stays. White shines, coloured lines and ink filled in as shapes (a
  window's bars) keep their size. `tests/unit/den-ink.test.ts`.
- **The top bar stands on the room** (owner, 4 Dec: option E, no band).
  The drawing fills the stage up to the screen's top edge, and the bar's
  card, chat, switch, coins and gear stand over its top strip: down to
  about y 100 of the 720 units on a phone (667×375: the card's bottom), 58
  on a desktop. So **keep the strip above y 106 plain**: wall, ceiling
  boards, beams, a chimney, sky and stars. What hangs (lamps, lanterns,
  bulbs, flags, a clock, a mantel's things, vines) starts at y 106 or
  lower; a cord may run up into the strip to its hook. The card and the
  switch are ink blocks, and the coins' number and the gear carry their
  own outline and shadow, so they read on a light wall and a night sky
  alike. `lobby-dens.spec.ts` lists small pieces above the line; look at
  a new den at 667×375, 844×390 and 915×412 before calling it done.
- **Drawn past its box** (owner, 6 Dec: with a party the fighters stood on
  the props). The Lobby's camera pulls back with a party ("The camera",
  below), so every den is drawn from x −400 to 2000 and from y −300 to 1000
  (`X0`, `X1`, `Y0`, `Y1` and `WIDE` in `kit.ts`): the wall, its bands and
  the ceiling up to `Y0`, the floor and its seams down to `Y1`, each side
  with a piece or two of its own. `woodFloor`, `floorShade` and
  `wallShade` already are. Inside 0–1600 × 0–720 a den looks as before,
  and the picker's thumbnails still show only that box. Check a den with
  `PW_CHROMIUM=<chrome> npx tsx scripts/den-render.mts <folder> <den>`: the whole drawing with
  its guides, and the camera's views.
- **Nothing stands on the floor in front of the party** (owner, 4 Dec:
  "hạn chế đặt items ở đằng trước chỗ tướng sẽ đứng … đặt items ở đằng phía
  sau lưng hay hơn"). Four friends fill the stage from x 300 to 1300, their
  feet at about y 500 on a phone. So a beanbag, a crate, a chair or a toy
  stands back by the wall, its foot at or above y 500 (the wall meets the
  floor at 460): behind the party, never in front of it. Draw it where it
  reads best and put it there with `placed(markup, from, to, scale)`
  (`kit.ts`), a little smaller for the distance. What lies flat (planks,
  tiles, sand, a rug, a mat, light on the floor) goes in `ground()`. The
  corners too: an arcade or a pot in the far corner stands by the wall
  like the rest (owner, 5 Dec: the Clubhouse's arcade still stood out on
  the floor). `lobby-dens.spec.ts` holds every den to this, across the
  whole drawing. Since the camera (6 Dec), a party of four stands from x
  180 to 1440 of the pulled-back den, with their feet at y 600, so what
  stands on the floor (`placed()` with its foot at 470 or lower marks it
  `.den-prop`) stands wholly left of 180 or right of 1440, the right side
  first: the left lies under the menu. `lobby-floor-camera.spec.ts` checks
  that no fighter covers one.
- **Nothing hangs behind something it should hang in front of** (owner,
  4 Dec: the Clubhouse's flags ran behind its curtains). Look at each den
  alone at full size (1600 wide, the stage hidden) and check that a
  garland, a string of lights or a rope ends on a nail, a pole or a rod,
  never in the air or behind a window; that a shelf, a rack or a lamp
  doesn't sit half behind another prop; and that a porthole or a window
  clears the pipes and rails around it. Colour inside a drawing comes from
  the den's own variables (`--den-w`, `--den-wo`, `--den-wo2` …, set by
  `svg()` in `kit.ts`): a variable nobody sets draws nothing.
  A soft fade to the field there read as fog over the room
  (owner, 4 Dec), and walls tinted in the fighter's colour made every den
  one colour (a purple log cabin), so both went.
- Colour with the classes `.w` `.wd` `.wh` (wall, deep, light) and `.wo`
  `.wo2` (wood, dark wood): each den passes its palette to `svg()` in
  `kit.ts`; accents are fixed colours (the kit's `GOLD`, `HOT`, `MINT`,
  `SKY` …). Never `var(--fighter)` in a drawing: a den stays the same
  room whoever stands in it (owner, 4 Dec; `tests/unit/den-colours.test.ts`).
- **Motion:** every moving piece has the class `den-m` and one loop class
  (`den-sway`, `den-flicker`…, from `kit.ts`'s `moves()`). Its start goes in
  `--d`, a negative delay. Rules end in a class, never an attribute or `*`:
  the page's rules are rechecked on every battle HUD change, even a closed
  screen's (CLAUDE.md, "Keeping battles smooth"). The Lobby leaves the page
  during a match, so a den costs nothing there.
- **It moves like a room, not a metronome** (owner, 5 Dec: _"thông minh và
  tự nhiên hơn"_, smarter and more natural):
  - **Each piece keeps its own tempo.** `moves()` writes `--s`, a tempo
    from 0.8 to 1.25 drawn from the piece's class and delay (`tempo()` in
    `kit.ts`), and every loop's length is multiplied by it. Two flags side
    by side drift in and out of step, and the same piece keeps its tempo every
    time.
  - **Loops are uneven on purpose:** a flame's seven steps, a glow that
    swells fast and fades slow, a neon tube that stutters twice in 11 s, a
    blink that is sometimes double, steam that leans and spreads.
  - **Gusts cross the room.** Swaying pieces (`den-sway`, `den-sway-slow`)
    add a second animation over their flutter, `den-gust`: a weak gust and
    a strong one every 21 s, each dying away. `placeGusts()` in
    `lobby-dens/index.ts` writes each piece's place across the den as
    `--gx` (0 left, 1 right) once a drawing shows, and the gust's delay
    follows it, so it reaches the left of the room first.
  - **The stage stirs it.** A new fighter in the middle, or a friend
    joining the party, adds `.is-stirred` for 3.4 s (`stirDen()`, called
    from `lobby-screen.ts`): one extra gust over the swaying, travelling
    left to right, and the flames flare once. The running loops carry on
    where they were (`animation-composition: add`); a browser without it
    keeps the plain flutter.
- Nothing moves for **Reduce motion** (`:where([data-motion="reduced"])`),
  **Low graphics** or in a thumbnail (`.den-art.is-still`).
- A free den moves a little, a level den more, a bought den the most.
- The loop is the one endless CSS animation Poster allows besides the
  title's sunburst (`tests/unit/ui-theme.test.ts`, `docs/ui-themes.md`).
- **It moves while you linger, and rests while you are busy.** It pauses
  under a screen (`.lobby-layer.is-covered`) or a sheet (`has-panel`), from
  a tap on a control off the stage, and for 10 s once the Lobby shows again
  (`is-settling`, `denSettle` and `DEN_SETTLE_MS` in `lobby-screen.ts`).
  Taps on the stage (the arrows, the fighter) leave it moving.
- **A den you look at moves at once** (owner, 5 Dec: a den chosen in the
  picker stood still a while). The den picker never rests it, the sofa
  icon and any tap while the picker is up wake a den still resting from
  the screen before (`denWake`), and closing the picker or a purchase's
  confirmation over it doesn't start the 10 s.
- **Every den loads behind the loading screen** (`preloadDens`, called
  from `warmLobby` in `accounts.ts`; owner, 5 Dec: a moment's wait at the
  start is fine). Eight small scripts, about 190 KB before compression, so
  the Lobby's den, the picker's pictures and a den you choose show at
  once.
- Each drawing's ids are made unique where it is shown (`ownIds()`), as
  the Lobby and the sheet's thumbnails show the same den at once.

## Painted layers

The owner asked (8 Dec 2026) for the Lobby to be painted like the new PvP
courts. Clubhouse was the pilot, painted by hand (below); the owner
approved it and asked for the rest at once ("quá đẹp luôn, triển khai liền
cho những DEN còn lại"), so the other seven are painted on their own.

- **Every other den, painted on its own** (`autoPaint` in `paint-kit.ts`,
  called by `index.ts` for a den with no painter and no `bake()` marks):
  the drawing is laid out once in a hidden box; its still pieces are
  found and repainted like Clubhouse's props, neighbours together as one
  picture (no bigger than 760 × 440), the insides of a swaying group
  painted within it so it still sways. Whatever the Lobby moves or reads
  by its class (`.den-m`, a clock hand, `.den-rug` …) stays drawn; pieces
  too big (a whole wall, a floor) or too small (stars, a lit window) stay
  drawn too, their ink thinned to the same warm line. Then a soft picture
  on the wall (mottle, the room's falloff, each piece's shadow; none on the
  Rooftop's open sky) and one on the floor (mottle, the wall's foot in
  shade, each standing piece's cast shadow).
- **Every window's view, painted** (owner, 8 Dec: like the Clubhouse's):
  `paint/<den>.ts` paints what each den looks out on with the shared
  brushes in `lobby-dens/scenery.ts` (sky, sun or moon, cotton clouds,
  ridges paling with distance, pines, leafy trees): the Treehouse's hills,
  the Dojo's garden and far peak, the Beach Hut's sea under a low sun, the
  Snow Cabin's wood at dusk, the Space Deck's nebulae and its two planets,
  the Rooftop's night sky (the Locker Room has no window). The view's old
  ink scenery is wrapped in `fallback(name, …)` (`kit.ts`), shown until
  the picture is baked and then taken out; what moves in a view (the
  boat, the waves, the bird, the snow, a planet's clouds) stays drawn over
  it, and drifting clouds are painted cotton inside their moving groups.
- **The start waits for one den:** `preloadDens(den)` loads every den's
  drawing (small) and paints the one the Lobby opens in behind the loading
  screen. The others paint when they are wanted, never behind the player's
  back: a den shown before it is painted shows in ink and becomes painted
  the moment it is ready (`showDen` never waits on a bake: the curtain
  waits only so long, LOBBY_WAIT_MS, and a slow phone bakes for seconds),
  and the picker's tiles show a den painted once it has been, in ink
  before (`denPreview`). Baking goes on only in idle moments
  (`requestIdleCallback`), so taps, animations and screens go first, and
  only while the Lobby shows (`setBakeGate`: never under a battle, the
  Plaza or a screen over the Lobby). A bake lays a whole den out in a hidden frame
  (`measuringRoom`), which a screen opening at the same moment would pay
  for (`lobby-covered.spec.ts`).

- **What is painted:** a den's still surfaces, with the courts' brush
  (`courts/kit.ts` and `world-art/kit.ts`: noise texture, soft light, cast
  shadows down and to the right, the light from the upper left). Clubhouse
  paints five pictures (`lobby-dens/paint/club.ts`): `oak`, the wainscot's
  grain; `wall`, the paper's mottle and the wall's light and shade (the
  window's spill, the lamp's glow, each prop's soft shadow, the rail's
  shade); `floor`, oak planks with grain, knots, seams and joints;
  `light`, over the rug and under the props (the sun through the
  window's four panes, the lamp's pool, the rug's soft edge, each standing
  prop's cast shadow); and `view`, the landscape through the window
  (owner, 8 Dec: more detailed and real), baked at twice the density.
- **Painted props** (owner, 8 Dec: the props still looked drawn with a
  thick, stiff pen; paint everything): every still prop is wrapped in
  `bake(name, markup)` (`kit.ts`). At load `index.ts` measures each one in
  a hidden drawing (one layout for all, never in a battle) and
  `bakeMarkups` (`paint-kit.ts`) repaints it into a picture: the same
  shapes, their ink thinned to a warm brown hairline, a soft shade inside
  the edges facing away from the light and a soft light inside those facing
  it, a gentle fall of light across it and a faint grain. Clubhouse bakes
  32: the window frame, sill, cactus and mug; each curtain; the rod; the
  cord and each flag; the clock's face; the cork board and its notes; the
  shelf; the arcade; the lamp; the skateboard; the frame; the plant's pot
  and leaves; the beanbag, comic and can; the socket; the wainscot; the
  rug. The ink markup stays where no canvas can bake it.
- **What still moves:** a swaying curtain, flag or leaf is its picture
  inside its moving group, so it sways as before; the clock's hands, the
  arcade's blinking screen and coin slot, the dust and the drifting cloud
  (painted like the window's clouds) stay over the pictures. Never put a
  moving piece inside `bake()`: it would freeze (`index.ts` skips one that
  holds a `.den-m`). The rug keeps an empty `.den-rug` ellipse for the
  camera's tests.
- **Quiet behind the stage:** the paper and planks vary by a few percent
  where the party stands, and the light is warm and wide, never a spot on
  a fighter.
- **How it is put in:** the den's markup marks each picture's place with
  `paintSlot(name, rect)` (`kit.ts`; `WALL_RECT` and `FLOOR_RECT` cover the
  whole drawing the camera can show, `X0`–`X1`, `Y0`–`Y1`). `index.ts`
  loads the den's painter (`paint/<id>.ts`) with its drawing, bakes the
  pictures (`bakePaint` in `paint-kit.ts`) and fills each slot with its
  blob URL before the drawing first shows. A page without a canvas keeps
  the empty slots and the den's flat colours.
- **Baked once, at the screen's density:** `paintScale()` reads what the
  screen's long side needs (0.5 to 1 device px per drawing unit; phones
  reach 1). Soft layers (`soft`) bake at half that, a small close-up one
  (`dense`) at more. Clubhouse's pictures come to about 2.6 million
  pixels, the props under 2.3 million more (at 1.25 times the den's
  density; the wainscot and the rug at 0.75). They are encoded with `toDataURL` (a few ms each; `toBlob`'s
  callback waits behind the page's frames) and painted in strips with a
  breath between (`textureStrips`), behind the loading screen like every
  den. Measured 8 Dec in the cloud container's headless Chrome with
  software drawing, layers and props: about 2 s unthrottled and 9 s at 4×
  CPU slowdown (the layers alone were 1.5 s and 6 s), longest task 140 ms.
  The page breathes once 25 ms of baking has gone by, not between every
  piece: each breath waits for a frame, slow in that container.
- **In a battle it costs nothing:** the pictures are static images inside
  the den, which leaves the page during a match; no CSS rule was added.
- `scripts/den-render.mts` renders a den's markup without its pictures
  (it has no browser page to bake them in).

## The camera

With friends on the stage the fighters shrink to share it, and the room
used to stay as it was behind them, so their feet came up to the wall's
foot: Pal stood on the beanbag and Bo on the wainscot (owner, 6 Dec). Now
the camera dollies back (`lobby-dens/camera.ts`):

- **Alone** the den is drawn as before (xMidYMax slice).
- **With friends** the drawing shrinks about the screen's bottom middle,
  to 0.92, 0.85 and 0.8 for two, three and four, and rises so the
  fighters' feet stand at y 600, on the rug, 140 in front of the wall and
  100 in front of what stands at it. The room shrinks less than the
  fighters (about 0.74 on a phone), so the far wall moves less than the
  near party, as with a real camera. It never pulls back past what the den
  draws: where the floor or a side would run out, it zooms out less.
- **The move** is one CSS transform on the drawing (`lobby-dens.css`), 620
  ms on the glide's ease-out, while the fighters glide to their places
  (420 ms): the room settles just after them. Reduce motion and Low
  graphics snap, as the glide does. Pets and the entrance stand in the
  fighters' places, so on the same floor.
- **What it costs:** `lobby-screen.ts` measures the middle fighter's shadow
  once when the party changes size or the window does (`aimCamera`,
  through offsets, so a glide still running doesn't count), never per
  frame, never in a battle or while the Lobby is hidden. Nothing in the
  drawing restyles: only its own transform changes.
- `tests/unit/den-camera.test.ts` holds the numbers (feet on the floor,
  never past the drawing); `tests/visual/lobby-floor-camera.spec.ts` the
  Lobby at four sizes with one to four friends, and every den with four.

## What the motion costs

Measured 4 Dec 2026 in headless Chrome at 844×390, 4× CPU slowdown, 10 s in
the Lobby on High graphics, the harness drawing on the CPU (so frames are
low everywhere; compare the rows, not the numbers with a phone):

| Den behind the stage | Frames drawn | Style recalculations |
| -------------------- | ------------ | -------------------- |
| none moving          | about 275    | (fighter only)       |
| Clubhouse            | 190–245      | about 246            |
| Snow Cabin           | about 237    | —                    |
| Space Deck           | 207–225      | about 214            |

A running animation restyles once per frame. A moving SVG piece is also
laid out every frame: 87 to 90 layouts in 1.5 s with the den moving, none
with it still. That is cheap, because the layout stays inside the den
(`contain: strict`). Over 3 s at 4× CPU, the Clubhouse adds 22 ms of
layout and about 100 ms of style. Most of the cost is that fixed work each
frame, not the number of pieces: one small moving piece costs nearly as
much as a full den.

- **What did not help:** `contain: strict` alone, `will-change: transform`
  (Chromium does not composite SVG children), and stepping the motion at
  20 fps (half the restyles, no more frames drawn).
- **Opacity-only loops lay nothing out:** the Clubhouse with only those
  running read 2 layouts. Moves (sway, drift, falling) and the Space
  Deck's flowing dashes do.
- **Why it rests while you are busy:** a moving den tripled the layouts of
  a screen opening (`panel-open-budget.spec.ts`, missions 5 to 23,
  friends 6 to 18, profile 5 to 16). It now rests from the tap, so those
  opens read as they do with the den still.
- **Players who want the Lobby still** have Reduce motion and Low
  graphics. Nothing of the den runs in a battle.

## Tests

- `tests/integration/lobby-dens.test.ts`: the rules, defaults, the level
  gate, buying and the ledger, isolation, bad ids.
- `tests/integration/lobby-dens-routes.test.ts`: the routes.
- `tests/unit/den-ink.test.ts`: the thin pen in every den, outlines kept.
- `tests/multiplayer/party.test.ts`: the den each member chose reaches the
  party.
- `tests/unit/den-camera.test.ts`, `tests/visual/lobby-floor-camera.spec.ts`:
  the camera (above).
- `tests/visual/top-bar-toggles.spec.ts`: a second tap on the den icon,
  the coins or the player card closes its screen.
- `tests/visual/lobby-dens.spec.ts`: the den behind the stage and the icon
  at four screen sizes. It also covers:
  - the sheet's states, choosing and buying;
  - a guest in the leader's den, and the icon folding away on the Plaza;
  - each den drawing and moving, and Reduce motion stopping them (a new
    fighter doesn't stir a still den);
  - pieces on their own tempos, gusts placed left to right, and a new
    fighter stirring the den without restarting what was moving;
  - the den resting from a tap and under a sheet, and moving again when
    you linger;
  - a den you choose moving at once, even right after another screen;
  - every den's drawing loading behind the loading screen.
