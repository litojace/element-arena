# Every picture that shows Lumiwick

For version 2.0's new Lumiwick (look "balloon": it toasts marshmallows). Started from [pictures-2-0.md](../pictures-2-0.md) and checked against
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

## Made again by a script

| Picture                                                          | Files | Made by                                                                 | Estimate                      |
| ---------------------------------------------------------------- | ----- | ----------------------------------------------------------------------- | ----------------------------- |
| README raid, `docs/readme/raid.webp`                             | 1     | `SCENES=raid`, `scripts/readme`                                         | 5 min                         |
| Website raid stage, `apps/site/img/raids/emberwing-fight-*`      | 2     | `scripts/site-clips/scenes.spec.ts`, then `make-scenes.py raids`        | 10 min, its frame picked anew |
| Website phone, the raid in `apps/site/img/shots`                 | 1 – 2 | `make-images.py shots`, after the README's                              | 5 min                         |
| App Store and Google Play, the raid screenshot (not in the repo) | 1 set | `scripts/app-store`, after the splash: its hook is the splash itself    | 10 min, the App Store session |
| Raid poster (`scripts/posters`)                                  | 1     | The poster script; its own Lumiwick (`page/bosses.ts`) is drawn by hand | 15 min                        |

## Painted: a new painting

| Picture                                                        | Files | What contradicts the new body                        | Estimate                                                         |
| -------------------------------------------------------------- | ----- | ---------------------------------------------------- | ---------------------------------------------------------------- |
| **Raid splash**, `src/art/raid-splash/emberwing*`              | 4     | The old lantern: no balloon, no bowl, no marshmallow | A painting by the owner, or 30 – 60 min from the rig; cuts 5 min |
| **Avatars** 24, 50 and 76                                      | 3     | The old lantern in three styles                      | 20 – 30 min each from the rig, as the six champions were         |
| Website boss card, `apps/site/img/bosses/emberwing.webp`       | 1     | Cut from the splash                                  | 5 min, after the splash                                          |
| Splash reference, `docs/raid-splash-references/emberwing.webp` | 1     | The drawing to paint from                            | 5 min: do it **first**                                           |

## Left as they are

- `apps/site/social/04-raid-lumiwick-*` (2): a post already out.
- The Brazier frame (`scripts/boss-frames/brazier.mjs`) and the Candlewax frame
  (`scripts/story-frames/candlewax.mjs`): its things, not its body.
- `boss-skills/sheets/lumiwick.webp`, its arena and Spire court: effects and
  scenery.
- The sheets of earlier rounds in `docs/`.

## The order

The reference, then the splash (the card, the App Store's hook and the poster
follow it), then the avatars. README and website raid any time after the rig is
in `claude/game-2-0`.
