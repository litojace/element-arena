# Everything else that shows Inkpurr

What has to change if the lantern cat replaces the 2.0 Inkpurr, checked
against the code and the pictures on 27 Dec 2026.

## Follows the rig by itself

Turned on by one line in `apps/client/src/boss-redesign/in-use.ts`:

- the raid, normal and Ascendant, copies included;
- chapter 3's fight and "Lights On";
- chapter 3's comics where he moves (`story/comic/cast/inkpurr-rig.ts`).

Already painted on this branch: his page, the raid guide's pictures and
outline, and the results' standing and beaten pictures, plain and gilded.

## Rerun a script, then look

| What                                  | Files                                                                                      | Script                   |
| ------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------ |
| Sticker "Guess which one"             | `story/stickers/painted/c3-which.webp`                                                     | `scripts/sticker-paint/` |
| Chapter 2's last card: his shape      | `story/comic/scenery/painted/inkpurr-shape.webp`                                           | `scripts/story-paint/`   |
| Chapter 3's copies in the dark garden | `story/comic/scenery/painted/gardens-copy-1.webp` to `-13.webp`, `gardens-yard-crowd.webp` | `scripts/story-paint/`   |
| The website's raid picture            | `apps/site/img/raids/gloomshade-fight-{960,1440}.{webp,avif}`                              | `scripts/site-clips/`    |

The garden copies are tinted to moonlight, and a lit belly may need a dimmer
setting there, as it did in "Lights On". The comics' held poses were made
for a body that floats: each of chapter 3's panels with him needs a look.

## New drawing

- **The raid cover**, a painting: `apps/client/src/art/raid-splash/gloomshade.webp`,
  `-lower`, `-portrait` and `-thumb`. The raid hall, the raid pick, the room,
  the Spire, the profile and the world map use them. The website's
  `apps/site/img/bosses/gloomshade.webp` is cut from it. No script makes it.
  Its focus point is in `apps/client/src/boss-frames.ts`.
- **The small crest** in `apps/client/src/raid-crests.ts`: a cat with a moon
  and a dot for the gem. Take the dot out; a lantern can go in.

## May stay

- The attacks' ink (`boss-skills/sheets/inkpurr.webp`): paws, little ghosts
  and splashes, a brighter violet than his new ink. It reads as his.
- The Crescent and Inkwell frames, and the title: a moon, ears and eyes.

## Does not show him

The App Store pictures and preview (Lumiwick, champions), the store headers,
the README's pictures, and the Reels' scripts on main and on the Reel
branches of this repo. A film made elsewhere was not checked.

## Tests that name today's page

`tests/visual/inkpurr.spec.ts` holds the page's name (`inkpurr-atlas-a`) and at most 22 images for
one body: he has 24, his whiskers and feet among them.

## Can it be in by 29 December?

- **Everything but the cover: yes**, about half a day of a session's work:
  the scripts take minutes each, and most of the time goes on looking at
  chapter 3's panels, then the full test run.
- **The cover: not promised.** It is a painting, no session here can rerun
  it, and it needs the owner's eye. Until it is done the raid hall would
  show the old violet cat and the fight the new one.
- So nothing here has to hold the 2.0 submission: the new cat can follow in
  an update, all at once, by one line in `in-use.ts`.
