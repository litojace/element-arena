# Every picture that shows Lumiwick

For version 2.0's new Lumiwick (look "hairdo": the lantern that combs its
fire). Started from [pictures-2-0.md](../pictures-2-0.md) and checked against
the scripts and files on 27 December 2026. Times are rough, for a
Claude session working alone, renders and looking at the result included; none
of them was measured. A painting by the owner takes the time they have.

## Made with the rig: nothing to hand out

| Picture                                                                    | Made by                                             |
| -------------------------------------------------------------------------- | --------------------------------------------------- |
| Its page, `boss-redesign/painted/lumiwick-hairdo.*`                        | `scripts/boss-redesign/pictures.ts lumiwick-hairdo` |
| Raid briefing, `painted/guide/emberwing-hairdo-*` (2), and its outline (1) | `scripts/boss-redesign/guides.ts emberwing-hairdo`  |
| Raid results, `painted/end/emberwing-hairdo-*` (4)                         | `scripts/boss-redesign/ends.ts emberwing-hairdo`    |
| Chapter 6 of the story, its fight                                          | Live, by the rig itself; look at its cues           |
| Stickers of chapter 6                                                      | None painted yet; the painter draws the boss in use |

## Made again for 2.0

| Picture                                                     | Files | Made by                                                                                  |
| ----------------------------------------------------------- | ----- | ---------------------------------------------------------------------------------------- |
| Raid splash, `src/art/raid-splash/emberwing*`               | 4     | `scripts/boss-art` ([raid-boss-splash.md](../raid-boss-splash.md)), from the rig         |
| Avatars 24, 50 and 76                                       | 3     | The same cutouts, `scripts/avatar-art/paint.py`                                          |
| Website boss card, `apps/site/img/bosses/emberwing.webp`    | 1     | The splash's portrait                                                                    |
| Website raid stage, `apps/site/img/raids/emberwing-fight-*` | 4     | `scripts/site-clips/scenes.spec.ts` (`boss-emberwing`, frame 11), `make-scenes.py raids` |
| README raid, `docs/readme/raid.webp`                        | 1     | `SCENES=raid`, `scripts/readme`                                                          |
| Website phone, `apps/site/img/shots/phone-raid-*`           | 2     | The README's raid, as `make-images.py shots` cuts it                                     |

Its line in the raid hall and on the website, and the raid stage's description,
tell of the hairdo in six languages.

## Still to make

| Picture                                                          | Files | What it needs                                                            |
| ---------------------------------------------------------------- | ----- | ------------------------------------------------------------------------ |
| App Store and Google Play, the raid screenshot (not in the repo) | 1 set | `scripts/app-store`, now the splash is in: its hook is the splash itself |
| Raid poster (`scripts/posters`)                                  | 1     | Its own Lumiwick (`page/bosses.ts`) is drawn by hand                     |
| Splash reference, `docs/raid-splash-references/emberwing.webp`   | 1     | Only if a painting is ever made by hand again                            |

## Left as they are

- `apps/site/social/04-raid-lumiwick-*` (2): a post already out.
- The Brazier frame (`scripts/boss-frames/brazier.mjs`) and the Candlewax frame
  (`scripts/story-frames/candlewax.mjs`): its things, not its body.
- `boss-skills/sheets/lumiwick.webp`, its arena and Spire court: effects and
  scenery.
- The sheets of earlier rounds in `docs/`.
