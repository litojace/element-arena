# Every picture that shows Lumiwick

For version 2.0's new Lumiwick (look "balloon": it toasts marshmallows).
Started from [pictures-2-0.md](../pictures-2-0.md) and checked against
the scripts and files on 28 December 2026. Times are rough, for a
Claude session working alone, renders and looking at the result included; none
of them was measured. A painting by the owner takes the time they have.

## Made with the rig: nothing to hand out

| Picture                                                                     | Made by                                              |
| --------------------------------------------------------------------------- | ---------------------------------------------------- |
| Its page, `boss-redesign/painted/lumiwick-balloon.*`                        | `scripts/boss-redesign/pictures.ts lumiwick-balloon` |
| Raid briefing, `painted/guide/emberwing-balloon-*` (2), and its outline (1) | `scripts/boss-redesign/guides.ts emberwing-balloon`  |
| Raid results, `painted/end/emberwing-balloon-*` (4)                         | `scripts/boss-redesign/ends.ts emberwing-balloon`    |
| Chapter 6 of the story, its fight                                           | Live, by the rig itself; look at its cues            |
| Stickers of chapter 6                                                       | None painted yet; the painter draws the boss in use  |

## Done with its words (28 December 2026)

| Picture                                                     | Files | Made by                                                                        |
| ----------------------------------------------------------- | ----- | ------------------------------------------------------------------------------ |
| Avatars 24 (admiring), 50 (in a rage) and 76 (showing off)  | 3     | `scripts/avatar-art/cut_lumiwick.sh`, then `paint.py` and `import-avatars.py`  |
| Website raid stage, `apps/site/img/raids/emberwing-fight-*` | 4     | `scripts/site-clips/scenes.spec.ts` (`boss-emberwing`), `make-scenes.py raids` |

In both raid scenes the climbers stand in front of it: it turns to whoever it
aims at, and showed its back.

## Still to do

| Picture                                                                                                                      | Files | Who                                                          |
| ---------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------ |
| Raid splash, `src/art/raid-splash/emberwing*`, and its reference in `docs/`                                                  | 5     | The boss poster session                                      |
| Website boss card, `apps/site/img/bosses/emberwing.webp`, cut from the splash                                                | 1     | The boss poster session                                      |
| App Store and Google Play, the raid screenshot (not in the repo): shows the splash                                           | 1 set | The App Store session, after the splash                      |
| README raid, `docs/readme/raid.webp`: `SCENES=raid`, `scripts/readme`. Its climbers already stand in front of it (`FRAMING`) | 1     | With all the README's pictures, once the seven bosses are in |
| Website phone, `apps/site/img/shots/phone-raid-*`: `make-images.py shots`                                                    | 2     | After the README's                                           |
| Raid poster (`scripts/posters`): its own Lumiwick (`page/bosses.ts`) is drawn by hand                                        | 1     | The poster's next round for 2.0                              |

## Left as they are

- `apps/site/social/04-raid-lumiwick-*` (2): a post already out.
- The Brazier frame (`scripts/boss-frames/brazier.mjs`) and the Candlewax frame
  (`scripts/story-frames/candlewax.mjs`): its things, not its body.
- `boss-skills/sheets/lumiwick.webp`, its arena and Spire court: effects and
  scenery.
- The sheets of earlier rounds in `docs/`.

Its face (front and side) and its top, for the comics' bubbles:
[lumiwick.md](lumiwick.md), "Its marks, for the comics".
