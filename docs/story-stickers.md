# Comic stickers: Story mode's faces to send

Owner, 21 Dec: each Story chapter gives a few stickers drawn from its
comic's funniest faces, to send in a battle, in chat and in the Plaza.
Story mode is still off for players (`story/story-flag.ts`), so no player
owns one yet, and quick chat and the emote wheel look exactly as before for
anyone without a pack.

## The packs

`packages/shared/src/stickers.ts` holds them all. A chapter's pack is one
reward-only item, given with its first star chest (6 stars).

| Pack                   | Chapter        | Stickers (stand-in emote)                                                                         |
| ---------------------- | -------------- | ------------------------------------------------------------------------------------------------- |
| `stickers-c1`          | 1, Earth       | Cragmuff hmph 😎, Terradon nap time 😂, Wombolder hello 👋, Wombolder dizzy 👏                    |
| `stickers-c2`          | 2, Water, Ice  | Tidefin awkward 😂, Tidelotl as expected 😎, Glacelle oops 😂, Tidelotl don't go ❤️               |
| `stickers-c3`          | 3, Shadow      | Duskveil boo 👋, Inkpurr guess which 😎, Shadopus I'm not here 😎, Duskveil NOT cute 🔥           |
| `stickers-c4`          | 4, Psychic     | Snoozaku yawn 😎, Astrabun mochi ❤️, Mystowl what?! 😂, Astrabun help 😂                          |
| `stickers-c5`          | 5, Light       | Lumoth ooh, shiny ❤️, Sunbara not worried 😎, Halcyra iconic 👏, Prismell no photos 😂            |
| `stickers-c6`          | 6, Fire        | Lumiwick HAH 😂, Pyranda sorry, sorry ❤️, Cindrake I look good 😎, Pyranda I was brave 👏         |
| `stickers-c7`          | 7, Electric    | Voltkit go, go, go 🔥, Coilemur and Voltkit stuck ❤️, Crackle sigh 😎, Coilemur's sock 😂         |
| `stickers-finale`      | the finale     | Fawnfare's high DO 👏, Cragmuff and Fawnfare hugging ❤️, Fawnfare hic 😂, Fawnfare bring it on 🔥 |
| `stickers-medal-moods` | an achievement | Gold medal: I know 😎, steel medal: happy tears ❤️, star medal: whoa 👏, wooden medal: I tried 😂 |

Medal Moods comes from no chapter: an achievement milestone (55 medals)
gives it, so it has no `chapter` in `stickers.ts` and its name stands alone
(`achievements/items.ts`). It is drawn in `art-medal-moods.ts`: four of the
achievements' medals (`medal-bodies.ts`), each with a mood
(`medal-faces.ts`). Its pictures and words sit with the story's, so an app
built without the story (`build-tools/story-cut.ts`) shows its stand-ins
instead: 2.0 carries both.

A sticker is a face that says something you would really send mid-match,
kind and never rude. Faces need no words; the names above are only read out
by screen readers (`i18n/areas/storystickers/`).
A pack is called by its place's name in the player's language, the one the map,
the raid and the Spire use, and a face says a thing the way the comic does.
In Japanese and Chinese keep a pack's name to 10 characters, one line of its
preview at 667x375: five Japanese packs go by a part of the place's name.

A chapter whose data lands gives its pack in its first chest:
`items: [{ id: stickerPackOf("c2").item, since: … }]`
(`tests/unit/stickers.test.ts` fails without it).

## A pack that keeps a secret

The finale's stickers show Fawnfare, whom nobody meets before the finale. The
rule (23 Dec): **nobody who hasn't finished the finale ever sees them**. A
pack with `secret: true` in `stickers.ts` follows it, by the **viewer's** own
clear of its chapter, whoever sends the sticker and whoever owns the pack:

- **A sticker** is its stand-in emote: in a battle's feed and over a head, in
  chat, in a friend's kept messages and on the Plaza. `sticker-pictures.ts`
  has no picture of it to give, so every place falls back as it does for an
  unknown id.
- **An owner who hasn't finished** doesn't have it in the battle's menu, the
  tray, the picks or the wheel. (The five stars of the finale's first chest
  can be won before its last fight.)
- **The pack as a prize** (the chest's card, the preview, the results) is
  "A secret" with a question mark (`pack-words.ts`, `pack-view.ts`).

`story/finished-chapters.ts` holds what the player has finished, read live.
It is told by their story state, asked once an account at sign-in
(`app/story-finished-wiring.ts`) and again by the world map, and by the last
stage's saved win. Not known is not finished: a guest, offline, before the
answer. When it changes, an open chat is drawn again. A game too old to know
the pack shows the stand-in, as for any sticker.

A new place that shows a sticker or a pack takes it from those two modules,
never from `STICKER_PACKS` or `painted/`, and gets its case in
`tests/unit/secret-stickers.test.ts` or
`tests/visual/secret-stickers.spec.ts`.

## How one travels

- The client sends `chat-send { channel, quick, sticker }`. The server looks
  the sticker up, checks that the sender owns its pack
  (`sticker-owners.ts`, the RPC `arena_sticker_packs`, server only), and
  sends the line on with **the sticker's own stand-in** in `quick`, whatever
  the client claimed.
- **An older app** reads only `quick`: it shows the stand-in emote. A newer
  app that doesn't know a sticker's id, or a build without the pictures,
  shows it too. So a stand-in must be an emote both a battle and the Plaza
  know.
- A friend's message is kept as the sticker's id alone (`keptQuick`,
  `saidQuick`), so its table needed no change.
- It is an emote in every rule: the same slow-down, the same "Mute others"
  and chat switches, blocked players and watchers.
- An owned pack is remembered; one that isn't is asked about again after
  five seconds at the earliest, so a chest just opened works at once and
  tapping never floods the database. When the database doesn't answer, the
  sticker is refused and the server logs `sticker-packs-failed`.

## Where they show

- **A battle's menu** (`chat/battle-chat.ts`): the first row, in the emotes'
  place, so it keeps the three rows it has without stickers: nobody may lose
  a fight to a menu. In a raid on a phone they sit two by two beside the
  calls, so the menu stays clear of the joystick and Dash. It ends 8 px
  short of Dash (`--dash-reach`, touch-controls.ts) whatever its words: a
  call too long for that takes two lines (Inkpurr's, in Vietnamese and
  Spanish).
- **Over a fighter's head** (`battle/sticker-pops.ts`): 44 px on the
  nameplate for 2 s, fading in and out. Drawn in the arena, on the floor
  and under all else there (fighters and their rings, danger zones, warnings
  and effects), so it never hides one. Over a raider's signal
  (`raid-ping-badges.ts`) it stands above the badge, as a chat bubble does.
  In the feed, 30 px.
- **Chat** (`chat/sticker-tray.ts`): a chip leads the quick row and opens the
  tray of every sticker owned, the newest chapter first. "Pick 4 for battle" chooses the four at hand;
  a fifth pick replaces the oldest (`sticker-picks.ts`, kept on the device).
  Until you pick, they are the newest chapter's. A pack is NEW, on the chip
  and on its four stickers, until one of them is tapped
  ([new-marks.md](new-marks.md)).
- **The Plaza**: the same four under the emote wheel, and 64 px over a head.
- **As a prize**: the pack shows its four faces on the chest's card, the
  results and the preview.

The pictures and their textures are made behind a match's loading screen
(`StickerPops.warm`, in `matchWarm`): a rival's sticker may be one you don't
own. A line of chat and the battle menu's buttons draw theirs from those
pictures (`stickerElement`, a canvas), since a new `<img>` of one asks the
network again on some browsers.

## Drawing one

Each is the champion's or Keeper's own rig with a face over it
(`story/stickers/paint/sticker-art.ts`; chapters 5 to 7 in
`art-chapters-5-7.ts`), cut out with a cream rim and an ink edge. After
changing one, paint them again and commit
`story/stickers/painted/` in the same PR:

```bash
npx playwright test --config scripts/sticker-paint/playwright.config.ts
```

`tests/unit/stickers.test.ts` fails when the pictures are older than the
drawings. Look at a new one at 3× and at 44 px on a court's floor.
A Keeper comes from `keeper-figure.ts`: its 2.0 design
(`boss-redesign/in-use.ts`), placed by the fight's own code. A sticker names
its Keeper and pose in its `keeper` entry, and `draw` says where it stands.
Fawnfare comes from `fawn-figure.ts`; no hash follows its art: paint again when
it changes. `place-figure.ts` puts any of them where the sticker wants it,
`marks.ts` and `props.ts` hold what is drawn round them (a drop, a pond,
sunglasses). `tests/unit/sticker-keepers.test.ts` fails when a pose places a
piece its design doesn't have.

## When a champion is redrawn

Twenty of the 32 stickers show a champion. `painted/inputs.json` remembers
each one's drawing, and `tests/unit/stickers.test.ts` fails, naming the champion
and its stickers, when it changes. Whoever redraws one of these (all 18 get
new bodies in version 2.0) paints again and looks. A pose or mood follows the
new body by itself. What needs a hand is where a figure
stands and what lies on it: `x`, `top` and `w` where a new head is bigger or
smaller, eyes drawn by us (`c1-nap`, `c2-awkward`, `c7-sock`), and a thing worn or
held (the sock). The painter stops, naming the sticker and the side, when a new
body no longer fits. Painted on the 2.0 bodies as they were on 24 Dec, every one
of these fitted as it is but `c2-oops`, whose Glacelle stands taller:

| Champion    | Stickers                |
| ----------- | ----------------------- |
| `terradon`  | `c1-nap`                |
| `wombolder` | `c1-hello`, `c1-dizzy`  |
| `tidefin`   | `c2-awkward`            |
| `glacelle`  | `c2-oops`               |
| `duskveil`  | `c3-boo`, `c3-not-cute` |
| `shadopus`  | `c3-sneaky`             |
| `astrabun`  | `c4-mochi`, `c4-help`   |
| `mystowl`   | `c4-surprise`           |
| `lumoth`    | `c5-shiny`              |
| `sunbara`   | `c5-not-worried`        |
| `halcyra`   | `c5-iconic`             |
| `pyranda`   | `c6-sorry`, `c6-brave`  |
| `cindrake`  | `c6-look-good`          |
| `voltkit`   | `c7-go`, `c7-stuck`     |
| `coilemur`  | `c7-stuck`, `c7-sock`   |

Eight show Keepers (`c1-hmph`, `c2-royal`, `c2-stay`, `c3-which`, `c4-yawn`,
`c5-no-photos`, `c6-hah`, `c7-sigh`) and the finale's four Fawnfare (Cragmuff
hugs it in `finale-hug`, with a bent foreleg of its own: `cragmuff-hug.ts`).
Crackle and Fizz are two persons: a line names the one it shows, never "a
twin".

## When a Keeper is redrawn

`painted/inputs.json` remembers each Keeper too: the files that paint its
design (its folder in `boss-redesign/` and `boss-redesign/kit/`) and where the
fight's code puts its pieces in the stickers' poses. The same test fails,
naming the Keeper and its stickers, when either changes. Paint again, and look
at each one: a kit change turns all of them red, though most come out the same.
