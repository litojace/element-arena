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

## Second change: run a script, then look

| What                                  | Files                                                                                      | Script                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------- |
| Chapter 2's last card: his shape      | `story/comic/scenery/painted/inkpurr-shape.webp`                                           | `scripts/story-paint/` |
| Chapter 3's copies in the dark garden | `story/comic/scenery/painted/gardens-copy-1.webp` to `-13.webp`, `gardens-yard-crowd.webp` | `scripts/story-paint/` |
| The website's raid picture            | `apps/site/img/raids/gloomshade-fight-{960,1440}.{webp,avif}`                              | `scripts/site-clips/`  |
| The website's words about him         | `apps/site/index.html`, `apps/site/i18n/`                                                  | by hand                |

The comics' held poses were made for a body that floats: each of chapter 3's
panels with him needs a look. White porcelain may need a dimmer moonlight in
the garden.

Also by hand: the painted avatars that show him (`docs/pictures-2-0.md`), and
the small crest in `apps/client/src/raid-crests.ts`, a cat with a moon and a
dot for the gem.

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
