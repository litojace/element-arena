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
  coins after), then "It's yours!" shows the den and you move in when you
  press its gold button (`screens/bought/`); until then you stay where you
  were.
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
| `dojo`   | Dojo        | Lv 8        | lanterns, a wind chime, shoji glow, incense, tea steam, falling petals |
| `beach`  | Beach Hut   | Lv 15       | waves, clouds, gulls, a crab, a palm, chimes, a tiki torch             |
| `cabin`  | Snow Cabin  | Lv 15       | a fire in three layers with sparks, snow, steam, a sleeping cat        |
| `roof`   | Rooftop     | 2,500 coins | stars, a shooting star, windows, a neon bolt, a plane, a beacon        |
| `space`  | Space Deck  | 3,500 coins | star streams, a planet's moon, a comet, a hovering robot, a hologram   |

Prices sit beside the Shop's skins (Rare 1,700, Epic 4,000 coins since 2.0:
[coin-packs.md](coin-packs.md)), so the dearest den costs a little less than an
Epic. The dens' own prices didn't change in 2.0.

**The Snow Cabin was 1,500 coins until 22 Dec 2026**, when the owner made it
free at level 15, like the Beach Hut. Apps built before that (iPhone 1.0 and
1.1) still carry the price and ask only whether the den is in `owned`, so
the server covers them:

- `arena_dens` lists in `owned` the dens you bought and the level dens your
  level opens, so those apps show the Snow Cabin as yours at level 15.
- `arena_buy_den` never charges for a level den: at its level it answers as
  bought, before it "Reach level 15 to use this den" (an old app says it
  couldn't change your den).
- A den bought stays its owner's at any level.

## Where it lives

- **The list:** `packages/shared/src/lobby-dens.ts` (ids, names, what opens
  each). The database mirrors it in `arena_den_rule()`, and
  `tests/integration/lobby-dens.test.ts` holds the two equal.
- **The database** (migrations `20261205120000_lobby_dens.sql` and
  `20261222130000_snow_cabin_level.sql`):
  - `arena_preferences.den` holds the den you stand in. `arena_dens_owned`
    holds those you bought.
  - `arena_dens` answers with your den and those that are yours: bought, or
    opened by your level.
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
    pieces; `motion-layers.ts` lifts each moving piece out of the painted
    `<svg>` when the dens are painted ("Moving pieces, composited").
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
  its guides; and as the Lobby shows it with `scripts/den-views/`.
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
  `--d`, a negative delay. In the Lobby each moves as a box of its own,
  outside the den's `<svg>` ("Moving pieces, composited"), by `transform`
  and `opacity` only. Rules end in a class, never an attribute or `*`:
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
- **It moves whenever any of it can be seen, and pauses only where the
  Lobby is hidden whole** (owner, 10 Dec: "lúc từ màn hình mode trở về
  lobby thì DEN sẽ ngưng animation, bấm vô lại nút hình sofa … mới hoạt
  động trở lại"; "không chỉ mode mà tất cả các panel luôn"; "cứ cho
  animation chạy nền trừ khi qua plaza hoặc vô toàn màn hình như mode ...
  lúc ra khỏi toàn màn hình thì animation phải được hoạt động tiếp ngay
  lập tức").
  - It moves under every sheet, panel and dialog (Missions, Friends, the
    Shop, Ranks, Fighters, Profile, the Journey, Settings, the den
    picker), and while they open and close: a full panel leaves the den
    showing above and below it. No tap pauses it.
  - Resting only the pieces a panel hides whole was tried and dropped
    (25 Dec): it took nearly all of the den's work away under Settings
    (GPU process 1,875 → 8 ms a second, on a software GPU: ratios only) but
    a sixth under Fighters (1,530 → 1,250), where the bunting shows above
    the panel. The bunting hangs 2 px inside Settings' edge, so each
    piece's exact swing would have to be measured in the game: too much
    code for two screens open briefly.
  - It pauses under a full-screen layer, which hides the Lobby whole:
    PLAY's mode screen and Rooms (`LOBBY_HIDERS` in `lobby-screen.ts`;
    the layer gets `is-away`, and `lobby-dens.css` pauses `.den-m` under
    it). In the Plaza the Lobby is not drawn, and in a match it is gone.
  - It moves again from the frame that layer starts to leave: the layer
    sets `data-ui-leaving` on itself as it starts (`play-modes.ts`,
    `rooms-browser.ts`), which `syncCovered` hears of. A new full-screen
    layer adds its selector to `LOBBY_HIDERS` and sets that attribute.
  - Before, it rested 10 s after every screen that covered the Lobby and
    10 s more after every tap on a control off the stage (so a screen's
    opening never paid for it), and only the sofa woke it: back from
    PLAY's mode screen none of its 23 pieces moved for 10 s (measured, the
    Clubhouse at 844×390). A player going from screen to screen never saw
    it move, and it read as broken.
- **A den you look at moves at once** (owner, 5 Dec: a den chosen in the
  picker stood still a while): under the den picker as under any sheet.
- **The picker's tiles are small pictures, not dens** (owner, 10 Dec:
  tapping the sofa made the den stutter as the picker opened). Each tile
  used to hold its den's whole drawing: eight drawings, 2,237 elements
  and every den's pictures decoded at once, one frame of 301 to 368 ms on
  every open at a quarter of a desktop's speed (844×390, where a frame at
  rest is about 55 ms). Now `scripts/den-paint` also makes each den's
  thumbnail, `painted/<den>/den-<den>-thumb.webp` (640×288, 17 to 31 KB:
  the den as the Lobby draws it, still), `preloadDens` loads the eight
  behind the loading screen, and a tile is that one picture
  (`denThumb` in `lobby-dens/index.ts`; its ink drawing if the picture
  didn't load). The sheet is 91 elements and its longest frame 88 to
  150 ms on the same machine. The purchase confirmation shows the same
  picture.
- **Every den loads behind the loading screen** (`preloadDens`, called
  from `warmLobby` in `accounts.ts`; owner, 5 Dec: a moment's wait at the
  start is fine). Eight small scripts, about 190 KB before compression, so
  the Lobby's den, the picker's pictures and a den you choose show at
  once.
- Each drawing's ids are made unique where it is shown (`ownIds()`), as
  the Lobby and the sheet's thumbnails show the same den at once.

## Painted when the game is built

The dens are painted once, by a script, and shipped as pictures. The game
never paints one (8 Dec 2026).

- **Why:** the first painted dens (#1074, #1081) were painted in the page
  at every start, and nothing was kept between starts. A den took 1.2 to
  2.3 s of the page's own time in the cloud container, 3 to 4 s at a
  phone's density and 6 to 9 s with the CPU four times slower. The loading
  screen waits 1.5 s at most for the Lobby (`LOBBY_WAIT_MS`), so most of it
  ran in the Lobby the player was already using. Main's full run went red
  on it: the suite took 26% longer (725 to 911 runner-minutes), a tap on
  the Plaza's tab hung for 10 s, and the tests that open all eight dens
  ran past their 90 s.
- **How:** `npx playwright test --config scripts/den-paint/playwright.config.ts`
  (about 30 s; `DENS=club,roof` for some while you work) opens the visual
  harness's page and runs `lobby-dens/paint-build.ts` there: the same
  painters as below (`paint-kit.ts`, `paint/<id>.ts`, `scenery.ts`), at one
  device pixel per drawing unit, what a phone needs. It saves each picture
  as WebP (quality 0.9) in `lobby-dens/painted/<id>/` and the den's markup
  in `lobby-dens/painted/<id>.ts`, where Vite fills in each picture's
  address (the small ones inline). All eight dens come to about 3.6 MB,
  190 to 800 KB a den.
- **After changing a den**, its painter or the brushes (`dens/`, `paint/`,
  `kit.ts`, `motion-layers.ts`, `paint-kit.ts`, `paint-build.ts`,
  `scenery.ts`, `tree-roof/`, `ceilings/`): run the
  script for every den and commit `lobby-dens/painted/` in the same PR.
  The script notes a hash of those files in `painted/inputs.json`, and
  `tests/unit/den-painted.test.ts` fails when they have changed since. The
  courts' brushes it borrows (`courts/kit.ts`, `world-art/kit.ts`) are not
  in the hash: after changing `texture`, `shadowLayer` or `blob` there,
  paint the dens again if they should follow.
- **In the game** (`lobby-dens/index.ts`): `denArt(id)` loads the den's
  painted markup and downloads every picture before the den shows, so it
  appears whole. A den whose pictures can't load (offline) shows its ink
  drawing, and asks again the next time it is wanted. The service worker
  keeps the pictures once used (`sw.ts`, a cache of their own, 320
  pictures: the built game has 181, the picker's eight thumbnails among
  them, the smaller ones being inline in the drawings' scripts).
- **Every den is in before you can tap one** (owner, 9 Dec: "chuyển đổi
  qua lại DEN còn có độ trễ"). `preloadDens` (behind the loading screen,
  `accounts.ts` warmLobby) loads the den the Lobby opens in, decoded, then
  every other den's pictures, downloaded and held, with the picker's
  eight thumbnails (in the built game 181 picture files, about 3 MB, and
  the eight painted drawings' scripts, about 0.9 MB, the first time; from
  the service worker after that).
  They decode as a den is first drawn: all eight decoded at once is more
  memory than an older phone has to spare. The loading screen waits for
  them within its usual caps, never longer.
- **A den you tap shows in the tap itself.** Three things used to stand
  between the tap and the den:
  - The stage waited for the server's answer (a trip to the game server
    and on to the database). Now `AccountUI.chooseDen` moves `dens.den` at
    once and asks the server behind it. Choices go in the order you made
    them and only the last answer moves the stage; a refusal puts back
    the den the server has (`denSaved`) and the sheet says so. Your party
    is told once the server has it (`main.ts` syncParty reads `denSaved`).
    A den you buy still waits for the purchase.
  - A den first shown came in ink and was painted when its pictures had
    downloaded: up to 8.6 s when tapped as the sheet opened, on a phone's
    connection (above: now they are in already).
  - The sheet was drawn again for every change, twice a tap: every den's
    thumbnail left the page and came back to be styled and laid out again
    (about 125 ms each time at a quarter of a desktop's speed). Now each
    tile's class and tag change in place (`lobby-den-picker.ts` refresh),
    a thumbnail is built once, and a den change no longer draws the whole
    menu again (`main.ts`, accountsUI's onChange).
  - Measured at 667×375, CPU at a quarter speed, the server 150 ms away,
    tap to the den painted: 870 to 960 ms before (8.6 s the first time),
    100 to 154 ms after, the same whatever the server takes (150 or
    600 ms), with nothing
    fetched. `lobby-dens.spec.ts` ("a den you tap shows in the same
    frame…") holds it: the den, painted, in the tap's own task, before the
    server is even reached.
- **The look is the painters'**: before and after this change, all eight
  dens at 852×393 3× differ by under 1/255 a channel on average.

## Painted layers

The owner asked (8 Dec 2026) for the Lobby to be painted like the new PvP
courts. Clubhouse was the pilot, painted by hand; the owner approved it and
asked for the rest at once ("quá đẹp luôn, triển khai liền cho những DEN còn
lại"), so the other seven are painted on their own. The Clubhouse is modeled
in Blender since ("Dens modeled in Blender", below); the rest of this section
is about the seven.

- **Every other den, painted on its own** (`autoPaint` in `paint-kit.ts`,
  called by `paint-build.ts` for a den with no `bake()` marks):
  the drawing is laid out once in a hidden box; its still pieces are
  found and repainted as props (below), neighbours together as one
  picture (no bigger than 760 × 440), the insides of a swaying group
  painted within it so it still sways. Whatever the Lobby moves or reads
  by its class (`.den-m`, a clock hand, `.den-rug` …) stays drawn; pieces
  too big (a whole wall, a floor) or too small (stars, a lit window) stay
  drawn too, their ink thinned to the same warm line. Light stays drawn
  too (a glow, a fire's warmth, a lamp's beam, a hologram: `url(#den-glow)`,
  `den-fire`, `den-beam`, `den-holo`): painted, it took a prop's shade
  inside its soft edge and cast a shadow on the wall, so the Treehouse's
  string lights wore dark halos (owner, 8 Dec, "ánh sáng đen"). A clip
  drawn beside the piece it clips goes with it into the picture (the owl
  stood out of its knot hole when its clip was left behind). Then a soft picture
  on the wall (mottle, the room's falloff, each piece's shadow; none on the
  Rooftop's open sky) and one on the floor (mottle, the wall's foot in
  shade, each standing piece's cast shadow).
- **Every window's view, painted** (owner, 8 Dec: like the Clubhouse's):
  `paint/<den>.ts` paints what each den looks out on with the shared
  brushes in `lobby-dens/scenery.ts` (sky, sun or moon, cotton clouds,
  ridges paling with distance, pines, leafy trees): the Treehouse's hills,
  the Beach Hut's sea under a low sun, the
  Snow Cabin's wood at dusk, the Space Deck's nebulae and its two planets,
  the Rooftop's night sky (the Locker Room has no window). The view's old
  ink scenery is wrapped in `fallback(name, …)` (`kit.ts`), shown until
  the picture is baked and then taken out; what moves in a view (the
  boat, the waves, the bird, the snow, a planet's clouds) stays drawn over
  it, and drifting clouds are painted cotton inside their moving groups.
- **See-through light stays drawn** (`LIT` in `kit.ts`, class `den-lit`):
  a glare on glass, the sun's patch on a floor, frost on a pane, a plane's
  lights, a comet's tail. Repainted, such a piece takes a prop's shade and
  turns into a grey blot (9 Dec: a dark bar across the Treehouse's sun, a
  dark ellipse where its sunlight fell). Put `LIT` on the shape itself.
- **Light agrees with itself** (owner, 9 Dec: nothing against physics):
  the sun or moon in a view stands on the side its light falls from in
  the room (the Clubhouse's sun is upper left, as its floor patch and
  shadows say); what hangs, hangs plumb from a fixing you can see; what
  stands, rests on something; a trail lies behind what moves.
- **The start loads every den's pictures:** behind the loading screen,
  `preloadDens(den)` loads every den's drawing (small), then the pictures
  of the den the Lobby opens in, decoded, then every other den's pictures
  (downloaded and held, decoded when first drawn) and the picker's eight
  thumbnails ("Every den is in before you can tap one", above). A den
  shown before its pictures are in (a slow connection, past the loading
  screen's cap) shows in ink and becomes painted the moment they are; a
  picker tile whose thumbnail can't load shows the den's ink drawing
  (`denThumb`, `denInk`).

- **What is painted:** a den's still surfaces, with the courts' brush
  (`courts/kit.ts` and `world-art/kit.ts`: noise texture, soft light, cast
  shadows down and to the right, the light from the upper left).
- **Painted props** (owner, 8 Dec: the props still looked drawn with a
  thick, stiff pen; paint everything): every still prop is wrapped in
  `bake(name, markup)` (`kit.ts`). The painting script (above) measures
  each one in a hidden drawing and
  `bakeMarkups` (`paint-kit.ts`) repaints it into a picture: the same
  shapes, their ink thinned to a warm brown hairline, a soft shade inside
  the edges facing away from the light and a soft light inside those facing
  it, a gentle fall of light across it and a faint grain. The ink markup is what shows until the den's pictures have loaded.
- **What still moves:** a swaying curtain, flag or leaf is its picture
  inside its moving group, so it sways as before; the clock's hands, the
  arcade's blinking screen and coin slot, the dust and the drifting cloud
  (painted like the window's clouds) stay over the pictures. Never put a
  moving piece inside `bake()`: it would freeze (`paint-build.ts` skips one that
  holds a `.den-m`). The rug keeps an empty `.den-rug` ellipse for the
  camera's tests.
- **Quiet behind the stage:** the paper and planks vary by a few percent
  where the party stands, and the light is warm and wide, never a spot on
  a fighter.
- **How it is put in:** the den's markup marks each picture's place with
  `paintSlot(name, rect)` (`kit.ts`; `WALL_RECT` and `FLOOR_RECT` cover the
  whole drawing the camera can show, `X0`–`X1`, `Y0`–`Y1`). The
  painting script loads the den's painter (`paint/<id>.ts`) with its
  drawing, bakes the pictures (`bakePaint` in `paint-kit.ts`) and fills
  each slot with its picture. The ink drawing, shown until the pictures
  have loaded, keeps the empty slots and the den's flat colours.
- **Baked once, at a phone's density:** one device px per drawing unit
  (`paintScale()`; 844×390 at 3× asks for 1.6, and every edge that has to
  be sharp stays drawn in the SVG). Soft layers (`soft`) bake at half
  that, a small close-up one (`dense`) at more. What painting costs, and why it is not done in the game: "Painted when the game is
  built", above.
- **In a battle it costs nothing:** the pictures are static images inside
  the den, which leaves the page during a match; no CSS rule was added.
- `scripts/den-render.mts` renders a den's ink markup, without its
  pictures.

## The ceilings

The camera shows what is over the wall with a party, and on a tablet or a
desktop even with two (up to y -193). The Snow Cabin, the Space
Deck and the Beach hut had flat bands there (owner, 26 Dec: "check lại xem
DEN thiếu chỗ gì thì vẽ thêm cho đủ"). Each has a painted one now, in
`lobby-dens/ceilings/`, seen from the floor's own eye, (800, 369), and drawn
with one pen (`tree-roof/geometry.ts`, `tree-roof/timber.ts`):

- **`geometry.ts` holds the numbers:** where each ceiling meets its wall and
  its picture's rect. A den's drawing reads only this; the painters stay with
  the script. A new ceiling: a row in `CEILING`, a painter
  `ceilings/<den>.ts`, a `ceiling` layer in `paint/<den>.ts` and a
  `paintSlot("ceiling", ceilingRect("<den>"))` in the drawing.
- **What holds each up:** cabin, boards pegged to two round log crossbeams,
  over the wall's top log; the chimney stands in front of that log and stops
  at the boards. Space, hull plates between ribs and frames,
  two dim light strips. Beach, thatch tied to thin battens over bamboo
  rafters, each crossing lashed.
- **Quiet under the top bar:** each darkens the nearer it comes.
- The Clubhouse's, the Locker Room's, the Treehouse's and the Dojo's are
  modeled with their rooms (below); the Rooftop has its sky.
  `tests/unit/den-ceilings.test.ts` holds each painted one to all the camera
  can show.

## Dens modeled in Blender

With four fighters the Clubhouse's wall ran up without end (owner, 31 Dec
2026: "tường nhà nhìn vậy cao quá, chắc cắt bớt rồi thêm trần nhà"), and the
owner asked for every den to be remade in Blender, as the story's scenes and
the courts are. A modeled den is one real room, modeled and lit by scripts,
painted over with the comic's brush and shipped as pictures like the rest;
its moving pieces stay live in the Lobby. All eight dens are modeled.

- **`scripts/den-blender/`** makes the pictures. `room.py` is the drawing's
  own perspective as a real camera (the eye on the floor lines' vanishing
  point, y 369; the wall's foot at y 460), so a thing is placed by where it
  shows: `across(u)`, `up(row)`, `floor(u, row)`. `render.py` renders,
  `paint_den.py` paints over, and a den's folder (`club/`) holds its model:
  `shell` (walls, ceiling, floor), `window`, `outdoors`, `on_the_wall`,
  `furniture`, `rug`, `soft` (what moves), `light`, `air`, `pictures`. The
  brush and the materials are the story's: `scripts/comic-blender` and
  `scripts/trail-blender`, found by `comickit.py` (`COMIC_KIT` points at
  another copy).
- **`lobby-dens/modeled/<den>.json`** holds what the model and the Lobby
  share: each picture's place, the clock, the rug, the cord. Both read it, so
  the clock's hands sit on the modeled face. A lamp the game lights says
  where in there too (`lamps`), and its glow starts at the shade's rim, never
  over the shade. A den with this file is a
  modeled one: `paint-build.ts` fills its slots with
  `painted/<den>/den-<den>-<name>.webp` and paints nothing itself.
- **To change one:** edit its scripts, run
  `PYTHON=<venv>/bin/python npx tsx scripts/den-blender/make.mts club`, then
  the den painter (`scripts/den-paint`) for its markup and thumbnail, and
  commit `painted/`. `tests/unit/den-modeled.test.ts` fails when the scripts
  have changed since. `render.py <work> club --look x0,x1,y0,y1 --scale 2`
  shows one corner in half a minute.
- **A moving piece lays no shade in the room's picture.** A curtain, a flag
  and the plant's leaves are left out of every other picture's render, and
  each carries its own soft shadow (`Shade`), which moves with it. The
  curtains' shape in the sun's patch comes from boards outside the window
  that nobody sees (`in_the_sun`).
- **No pen on the floor and the ceiling** (kind `GROUND`): at that slant the
  brush takes their own fall for a crease and inks everything beyond a
  straight line across the room. Their seams are in the light.
- **Bands:** the still room is cut at the crown and just above the rug, so
  the ceiling, seen only from afar, is kept at 0.75 px a unit, the wall at
  1.25 and the floor at 1.
- **In ink** (a slow start, offline) the drawing shows a flat room with the
  same window, curtains, flags, clock and rug (`flatRoom` in `dens/club.ts`).
- **How bright** (owner, 31 Dec, "Clubhouse B"): the ceiling and the top of
  the wall lie about 13% under the room's own light, so the top bar's cream
  words, coins and gear read on every den. Measure a new one against the
  Clubhouse's strip.
- **Every den is straight** (owner, 31 Dec 2026: "từ giờ làm DEN thẳng hết
  nha"; before that, on the Locker Room: "nét của phòng thay đồ mới cũng bị
  cong cong quằng quện"): each den's `air.py` paints with `wander=0.0`, now
  and for every den to come, so walls, posts, boards, tiles, screens and
  furniture keep the render's own edges. Leaves, bark, rope and cloth get
  their bends from the model. `den-modeled.test.ts` fails on any other
  wander. Lay a ruler line on a post, a beam and a seam at 3x before a new
  den goes out.
- **Every piece is whole:** a picture that moves or stands alone ends inside
  its box. `paint_den.py` stops, naming the picture and the side, when paint
  reaches an edge (`whole.py`); a piece that is meant to run on (the Locker
  Room's door behind its post, a planet's clouds that turn inside a porthole)
  names that side in its `Picture(reaches=…)`. Nothing meant to be whole goes
  on that list: give it a wider place in `modeled/<den>.json`.
- **A live light sits on its thing:** a flame, a lit button, steam or a glow
  is the Lobby's own, drawn where `modeled/<den>.json` says. What stands off
  the wall shows off its wall place (the Space Deck's radar 15 units, beside
  its dark screen), so its model calls `room.light_sits(…)`, which stops the
  render and prints the place when the two part. Then look at the whole den
  as the game draws it (`WHOLE=1`, `scripts/den-views/`), box by box.
- **Clouds are the story's soft fog** (owner, 31 Dec: "nhớ dùng cách vẽ mây
  này cho toàn bộ truyện và chính game"): `fair_weather.cloud(…)` heaps a few
  great puffs on one level foot with thin, melting edges, painted by the
  story's own fog brush (`scripts/comic-blender/fog_brush.py`). By day their
  shade, body and light are `CLOUD` in `paint_den.py`. At night a cloud is
  nearly the sky's own colour, with a little moonlight on top, never white
  unless it is beside the moon; the Rooftop's and the Snow Cabin's skies are
  clear.
- **The centerpiece sits on the axis** (owner, 31 Dec, on the Dojo: "bức
  tranh treo ở võ đường thiết kế mới chưa nằm giữa kìa"): what the room is
  built round (an alcove's scroll, a fireplace, a tall tower) has its middle
  at x 800, where the rug's middle is and a lone champion stands; posts and
  lamps beside it stand as far to its left as to its right. Keep its places
  in `modeled/<den>.json` and hold them in `den-modeled.test.ts`; then
  measure the two edges in the screenshots, which should agree with the
  feet within 2 px.
- **As fresh as the drawing it replaces:** put the two side by side at
  844x390. The floor and the wall behind the party are no browner and no
  darker than before (`through_the_window(…, bright=)` is the room's own
  light), and the rug or mat reads as one: its edge shows on both sides
  even with one fighter.
- **Weather and light through a window:** `daylight.py`
  (`through_the_window`) lights a room by the sun in its own window; the
  patch on the floor is the window's shape.
- **The Dojo's sparrow** stands on the garden lantern's roof, in the wall's
  still picture.
- **The Treehouse's birds are still** and stand in the still pictures: the
  owl on the trunk's branch, the bluebird outside in the window's.
- **To look at one in the Lobby:** `scripts/den-views/` (below) also takes a
  clip (`clip.spec.ts`), checks that Low and Reduce motion hold every piece
  still (`calm.spec.ts`), and prints how far the rug's middle lies from the
  party's (`middles.mjs`).

## The camera

The middle of the den's rug lies under the middle of the party's feet,
sideways and in depth, for one fighter as for four, on every screen (owner,
26 Dec: "tướng luôn được canh đứng giữa tấm thảm giữa nhà"), and the camera
dollies back as friends join, so the room shrinks with the fighters
(owner, 6 Dec; `lobby-dens/camera.ts`):

- **Each den names its floor's middle** (`lobby-dens/floors.ts`): the middle
  of its `.den-rug`. A rug redrawn elsewhere says so there
  (`den-modeled.test.ts` holds it to `modeled/<den>.json`).
- **How far back it stands:** the drawing at its own size alone, 0.92, 0.85
  and 0.8 for two, three and four, on a tablet or a desktop. Alone on a phone, where the feet stand
  high over the name plate, raising the rug to them would slide the wall's
  top up behind the top bar: the camera stands back instead (to about 0.87
  to 0.9, and 0.96 on a low desktop window), and a party's steps run from there to 0.8. The room shrinks less
  than the fighters, so the far wall moves less than the near party, as with
  a real camera. It never pulls back past what the den draws: where the
  floor or a side would run out, it zooms out less.
- **How near the middle:** within 3 drawing units on every screen tested
  (about 2 px on a phone); offsets are whole pixels.
- **The move** is one CSS transform on the drawing (`lobby-dens.css`), 620
  ms on the glide's ease-out, while the fighters glide to their places
  (420 ms): the room settles just after them. Only a party's change glides
  (`.is-gliding`); opening the Lobby, turning the phone, another den or
  another fighter aims at once. Reduce motion and Low graphics always snap.
  Pets and the entrance stand in the fighters' places, so on the same floor.
- **What it costs:** `lobby-screen.ts` measures the fighters' shadows once
  when the party, the window or the stage changes size (`aimCamera`, through
  offsets, so a glide still running doesn't count), never per frame, never
  in a battle or while the Lobby is hidden. Nothing in the drawing restyles
  but the dojo's petals: only its own transform changes.
- **What the stage shows** (`denView` in `camera.ts`): with the camera,
  the stage's size gives the part of the drawing it shows, its left edge,
  width and top edge in drawing units (a party of four on a desktop shows
  up to y -160, a phone's up to x -176 and 1776). `index.ts` writes it on
  the dojo's `.den-petals` group only (`--den-left`, `--den-width`,
  `--den-top`), so its falling petals start just above the top edge as
  seen and reach out to both sides, either side of the party: `aimCamera`
  also reads where the fighters' bodies stand (`--den-lane-l`,
  `--den-lane-r`), so no petal crosses a champion, alone or with four
  (owner, 9 Dec: "rơi từ trên cùng của den xuống ... account for when the
  lobby is extended because of 4 people"). Measured with the camera, alone
  too; until then, a phone's view alone.
- `tests/unit/den-camera.test.ts` holds the numbers (the rug under the feet,
  never past the drawing); `tests/visual/lobby-floor-camera.spec.ts` every
  den at 14 sizes with one to four fighters, the glide and the snaps.
- `scripts/den-views/` takes pictures of the real Lobby at those sizes, with
  what it measured (`DENS`, `SIZES`, `PARTY`; `WHOLE=1` for the whole
  drawings): look at them after changing a den or the camera.

## Moving pieces, composited

A moving piece inside an `<svg>` makes Chrome repaint that `<svg>` at every
refresh: the den's sways, flames and twinkles repainted the whole Lobby
backdrop each frame (15 Dec 2026, measured at 3440×1440: the document and
the den repainted at every frame produced, 34 to 80 times a second; with
the den still, none). `will-change` and `contain: strict` changed nothing:
Chromium doesn't composite an SVG's children. So the pieces no longer move
inside it.

- **Split when the dens are painted** (`lobby-dens/motion-layers.ts`, run
  by `paint-build.ts`; the game only puts the markup in). The den's own
  `<svg>` keeps every still shape no moving piece can reach, and every
  definition. After it, `.den-plane > .den-k` holds, in the drawing's
  paint order, each moving piece and the still shapes that stood in front
  of it (`.den-run`, a small `<svg>` cropped to what it holds).
- **A moving piece is a box** the size of its fill box, so its
  `transform-origin` means what it meant in the SVG, with its classes and
  its `--s`, `--d`. Round it, one `.den-g` box per group it sat in: that
  group's transform, clip (`clip-path`, or an inner `<svg>`'s edge as
  `overflow: hidden`), opacity, class and the paint it passes on. Its
  drawing is a `<svg>` inside, and a moving piece inside it (a petal's
  flutter in its fall) is lifted the same way. A transform of the piece's
  own goes on its box, so it turns about the fill box's middle as before.
- **Only `transform` and `opacity` move** (`tests/unit/den-motion-layers.test.ts`),
  what the compositor runs without painting:
  - a fade (`den-glow`, `den-hum`, `den-twinkle`, `den-blink`,
    `den-window`) animates `opacity` times the piece's own (`--o`, on its
    box), where it animated fill and stroke opacity;
  - a piece the wind moves holds `.den-gust` and `.den-stir`, boxes that
    turn about the same point, so a gust and a stir are animations of
    their own (two on one box, added with `animation-composition`, the
    compositor can't run);
  - the Space Deck's dashes slide one dash to the right instead of
    flowing along their line (`stroke-dashoffset`): they start one dash
    further left, so their start never shows.
- **The plane is scaled like the `<svg>`:** it stands at the box's bottom
  middle, where `xMidYMax slice` puts the drawing's (800, 720), and draws
  in drawing units times `--k`, `max(width / 1600, height / 720)`
  (`camera.ts` `denScale`), which `index.ts` writes from a ResizeObserver.
  The camera moves the `<svg>` and the plane together.
- **The ink drawing** (shown until the painted one is in, or offline)
  stands still: its pieces are still inside its `<svg>`, and the motion
  rules reach only `.den-plane`.
- **Still shapes sink:** a still shape is drawn just above the last moving
  piece before it that can reach it (a piece's box plus `REACH`, or the
  viewport or clip it sits in for one that travels, `TRAVELS`), and above
  every still shape before it that it overlaps. Each run left in the plane
  is a layer drawn again each frame the pieces move, so the fewer and
  smaller, the better for an older phone's GPU.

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

**Since 15 Dec the pieces move outside the `<svg>`** ("Moving pieces,
composited"). Measured in the cloud container on main 498bbc1 and on the
branch, the same spec (`zz-den-paint`, data branch
`claude/lobby-den-composited-data`), 3 s with the den moving:

| Den        | 3440×1440 paints/s | 3440×1440 fps | 844×390 at 4× CPU paints/s | 844×390 fps |
| ---------- | ------------------ | ------------- | -------------------------- | ----------- |
| Clubhouse  | 80 → 0             | 39.9 → 25.2   | 33 → 0                     | 17.3 → 14.6 |
| Locker     | 77 → 1             | 37.8 → 26.2   | 39 → 0                     | 19.5 → 19.4 |
| Treehouse  | 31 → 0             | 15.2 → 15.1   | 37 → 2                     | 18.4 → 17.7 |
| Dojo       | 27 → 0             | 11.9 → 14.3   | 31 → 2                     | 15.9 → 13.5 |
| Beach      | 69 → 0             | 34.2 → 21.9   | 34 → 1                     | 16.8 → 15.1 |
| Snow Cabin | 40 → 0             | 19.6 → 9.2    | 35 → 0                     | 17.3 → 14.2 |
| Rooftop    | 16 → 0             | 7.9 → 5.2     | 31 → 1                     | 15.4 → 12.5 |
| Space Deck | 33 → 0             | 16.3 → 8.0    | 33 → 1                     | 16.3 → 16.1 |

One run each, and runs vary (the Clubhouse on main: 39.9 and 32.5 fps).
The repaints are gone. The frame rate there did not rise: the container
composites in software, its display compositor busy about 940 ms of every
second before and after, so it counts pixels composited, and more layers
cost it more. The main thread lost its paint (17 → 0 ms/s, Clubhouse,
844×390 at 4×), layerizing (29 → 3) and layout (3.7 → 0.3), and gained
style work (39 → 80 ms/s: each animated box restyles each frame, and
every swaying piece's gust is a box of its own). What a real GPU does
with the layers was not measured here.

The rest of this section measured the motion inside the `<svg>`.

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
- **It no longer rests while a screen opens** (owner, 10 Dec; it rested
  from the tap, since a moving den tripled the layouts counted in an
  open: missions 5 to 23). What that costs, measured 10 Dec 2026:
  - The Clubhouse moving, CPU not slowed, per second: 60 style
    recalculations (36 ms) and 60 layouts (6 ms), about 0.7 ms a frame; a
    quarter-speed CPU pays about four times that. Its sways, drifts and
    motes each lay out once a frame; its blinks and gusts restyle only.
  - A screen opened again at a quarter of the CPU's speed
    (`panel-open-budget.spec.ts`, the work in its heaviest frame, two runs
    each, den still / den moving): Profile 142, 109 / 125, 130 ms; Raids
    334, 211 / 244, 148; the Spire 348, 176 / 226, 266; the Shop 197,
    255 / 183, 232; Ranks 137, 91 / 153, 246; Fighters 157, 131 /
    222, 174 ms. The runs differ more than the two columns do. Missions and
    Friends (sheets) had no long frame with the den still, and one of 55
    to 76 ms in three of four opens with it moving; the limit is 450 ms.
  - Layouts counted in an open's 1.5 s: 4 to 11 with the den still, 74 to
    106 with it moving, one a frame. So that test stills the den for its
    count of the screens' own layouts, and `lobby-dens.spec.ts` ("the
    den's motion costs one layout and one restyle a frame, no more")
    holds what the den itself may cost.
- **Players who want the Lobby still** have Reduce motion and Low
  graphics. Nothing of the den runs in a battle.

## Tests

- `tests/integration/lobby-dens.test.ts`: the rules, defaults, the level
  gate, buying and the ledger, isolation, bad ids.
- `tests/integration/lobby-dens-routes.test.ts`: the routes.
- `tests/unit/den-ink.test.ts`: the thin pen in every den, outlines kept.
- `tests/unit/den-motion-layers.test.ts`: no moving piece inside an
  `<svg>` in any painted den, every den keyframe animating only
  `transform` and `opacity`, every motion rule on `.den-plane`.
- `tests/unit/den-painted.test.ts`: the painted pictures are of the
  drawings as they are now, each den has every picture it names, and the
  game's own code never loads a painter.
- `tests/multiplayer/party.test.ts`: the den each member chose reaches the
  party.
- `tests/unit/den-camera.test.ts`, `tests/visual/lobby-floor-camera.spec.ts`:
  the camera (above).
- `tests/visual/top-bar-toggles.spec.ts`: a second tap on the den icon,
  the coins or the player card closes its screen.
- `tests/visual/lobby-dens.spec.ts`: the den behind the stage and the icon
  at four screen sizes. It also covers:
  - the Treehouse's lights, in the den's pixels: each brighter right round
    it than the wall farther out;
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
