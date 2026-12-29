# Everything else that shows Inkpurr

What has to change with the cat in the ink pot, checked against the code and
the pictures on 28 Dec 2026.

## Follows the rig by itself

Turned on by one line in `apps/client/src/boss-redesign/in-use.ts`, already on
in this branch:

- the raid, normal and Ascendant, copies included;
- chapter 3's fight and "Lights On";
- chapter 3's comics where he moves (`story/comic/cast/inkpurr-rig.ts`).

## Painted on this branch

His page, the raid guide's pictures and outline, the results' standing and
beaten pictures (plain and gilded), and the sticker "Guess which one"
(`story/stickers/painted/c3-which.webp`).

## Done in the second change (28 Dec)

| What                                                                           | Files                                                                                      | Script                                                                                 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Avatars 21, 47 and 73                                                          | `apps/client/public/assets/avatars/`                                                       | `scripts/avatar-art/cut_inkpurr.sh`, `paint.py`                                        |
| The website's raid picture: Shadow Lunge                                       | `apps/site/img/raids/gloomshade-fight-{960,1440}.{webp,avif}`                              | `scripts/site-clips/` (`boss-gloomshade`), then `apps/site/tools/make-scenes.py raids` |
| His words, game and website, six languages                                     | `raid-roster.ts`, `i18n/areas/raid/`, `apps/site/i18n/`                                    | `gen-data.ts`, `site-i18n.ts`                                                          |
| Chapter 2's last card: his shape                                               | `story/comic/scenery/painted/inkpurr-shape.webp`                                           | `scripts/story-paint/`                                                                 |
| Chapter 3's copies in the dark garden                                          | `story/comic/scenery/painted/gardens-copy-1.webp` to `-13.webp`, `gardens-yard-crowd.webp` | `scripts/story-paint/`                                                                 |
| Chapter 3's smudged copy                                                       | `story/comic/scenery/painted/gardens-smudge.webp`                                          | `scripts/story-paint/`                                                                 |
| The story trail: Inkpurr on the Yard's gate, copies on roofs, hedges and walls | `story/world/trail/painted/trail-c3-ground.webp`, `trail-c3-ground-before.webp`            | `scripts/trail-paint/`                                                                 |
| Sticker `c3-which`                                                             | `story/stickers/painted/c3-which.webp`                                                     | `scripts/sticker-paint/`                                                               |

In the comics his pot stands where the comic puts it, and a held pose's `h` is
how far he stands up out of it (`story/comic/cast/inkpurr-rig.ts`): at ease,
sunk low and hugging himself, or stretched up. In the opening's "last flame"
the two near copies turned, so their tails don't cross.

Pictures: `avatars-2.webp`, `pictures-1.webp` (website), `chapters-1.webp`,
`trail-arms.webp`. The small
crest this list named is gone from 2.0 (`raid-crests.ts` was deleted).

## Another session's

**The raid cover** (`apps/client/src/art/raid-splash/gloomshade*.webp`, and the
website's `apps/site/img/bosses/gloomshade.webp` cut from it): done, one
of the seven posters redrawn from the rigs ([raid-boss-splash.md](../raid-boss-splash.md)).

## May stay

- The attacks' ink (`boss-skills/sheets/inkpurr.webp`): paws, little ghosts
  and splashes, a brighter violet than his new ink. It reads as his.
- The Crescent and Inkwell frames, and the title: a moon, ears and eyes.

## Does not show him

The App Store pictures and preview (Lumiwick, champions), the store headers,
the README's pictures, and the Reels' scripts on main and on the Reel
branches of this repo. A film made elsewhere was not checked.
