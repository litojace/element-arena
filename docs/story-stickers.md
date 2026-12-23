# Comic stickers: Story mode's faces to send

Owner, 21 Dec: each Story chapter gives a few stickers drawn from its
comic's funniest faces, to send in a battle, in chat and in the Plaza.
Story mode is still off for players (`story/story-flag.ts`), so no player
owns one yet, and quick chat and the emote wheel look exactly as before for
anyone without a pack.

## The packs

`packages/shared/src/stickers.ts` holds them all. A chapter's pack is one
reward-only item, given with its first star chest (6 stars).

| Pack          | Chapter       | Stickers (stand-in emote)                                                               |
| ------------- | ------------- | --------------------------------------------------------------------------------------- |
| `stickers-c1` | 1, Earth      | Cragmuff hmph 😎, Terradon nap time 😂, Wombolder hello 👋, Wombolder dizzy 👏          |
| `stickers-c2` | 2, Water, Ice | Tidefin awkward 😂, Tidelotl as expected 😎, Glacelle oops 😂, Tidelotl don't go ❤️     |
| `stickers-c3` | 3, Shadow     | Duskveil boo 👋, Inkpurr guess which 😎, Shadopus I'm not here 😎, Duskveil NOT cute 🔥 |
| `stickers-c4` | 4, Psychic    | Snoozaku yawn 😎, Astrabun mochi ❤️, Mystowl what?! 😂, Astrabun help 😂                |

A sticker is a face that says something you would really send mid-match,
kind and never rude. Faces need no words; the names above are only read out
by screen readers (`i18n/areas/storystickers/`).
A pack is called by its place's name in the player's language, the one the map,
the raid and the Spire use, and a face says a thing the way the comic does.
In Japanese and Chinese keep a pack's name to 10 characters, one line of its
preview at 667x375: two Japanese packs go by a part of the place's name.

A chapter whose data lands gives its pack in its first chest:
`items: [{ id: stickerPackOf("c2").item, since: … }]`
(`tests/unit/stickers.test.ts` fails without it).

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
  calls, so the menu stays clear of the joystick and Dash.
- **Over a fighter's head** (`battle/sticker-pops.ts`): 44 px on the
  nameplate for 2 s, fading in and out. Drawn in the arena, on the floor
  and under all else there (fighters and their rings, danger zones, warnings
  and effects), so it never hides one. Over a raider's signal
  (`raid-ping-badges.ts`) it stands above the badge, as a chat bubble does.
  In the feed, 30 px.
- **Chat** (`chat/sticker-tray.ts`): a chip leads the quick row and opens the
  tray of every sticker owned, the newest chapter first. "Pick 4 for battle" chooses the four at hand;
  a fifth pick replaces the oldest (`sticker-picks.ts`, kept on the device).
  Until you pick, they are the newest chapter's.
- **The Plaza**: the same four under the emote wheel, and 64 px over a head.
- **As a prize**: the pack shows its four faces on the chest's card, the
  results and the preview.

The pictures and their textures are made behind a match's loading screen
(`StickerPops.warm`, in `matchWarm`): a rival's sticker may be one you don't
own.

## Drawing one

Each is the champion's or Keeper's own rig with a face over it
(`story/stickers/paint/sticker-art.ts`), cut out with a cream rim and an ink
edge. After changing one, paint them again and commit
`story/stickers/painted/` in the same PR:

```bash
npx playwright test --config scripts/sticker-paint/playwright.config.ts
```

`tests/unit/stickers.test.ts` fails when the pictures are older than the
drawings. Look at a new one at 3× and at 44 px on a court's floor.

## When a champion is redrawn

Eleven of the 16 stickers show a champion. `painted/inputs.json` remembers
each one's drawing, and `tests/unit/stickers.test.ts` fails, naming the champion
and its stickers, when it changes. Whoever redraws one of these (all 18 get
new bodies in version 2.0) places its face again in `sticker-art.ts`, paints
and looks:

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

The other five show Keepers: `c1-hmph`, `c2-royal`, `c2-stay`, `c3-which`,
`c4-yawn`.
