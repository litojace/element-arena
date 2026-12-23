# Pictures 2.0: every picture onto the new champions and bosses

Version 2.0 redraws the 18 champions and the 7 raid bosses. This page lists
every picture and video in the repo that shows one, how each is made, who
redoes it, and where it stands.

**Nothing here is live.** The work is on `claude/pictures-2-0`, cut from
`claude/champions-2-0` with `claude/bosses-2-0` merged in. Version 1.1 ships
first with today's designs. No picture goes to main, the website, a store or
Instagram before 2.0 lands.

Read on 23 December 2026, from the files and the code that uses them.

## The switch

One commit draws the new cast everywhere, so every generator uses it with no
flag: `champion-redesign/adopted.ts` (imported by `creature-design.ts`) and
`boss-redesign/adopted.ts` (imported by `main.ts`). Without the two imports
the drawings from before come back.

With it on, 90 unit tests are red, in about 25 files. Most pin today's bodies
(hat heights, eyes, crops); others use a fake Phaser image without
`setFlipX`. They belong to the sessions that adopt 2.0.
`redesign-bounds-fresh`, `boss-pictures` and `visual-cast` pass.

## Made by a script

"Old" says whether the picture on the branch still shows the old bodies.

| Family                                                       | Files                         | Where it is used                                           | Made by                                                                                                 | Old              | State                                                                 |
| ------------------------------------------------------------ | ----------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------- |
| Fighter portraits, `public/assets/fighters/*/portrait.svg`   | 18, and 18 `selection.svg`    | Source of the website's creatures, the app icons and posts | `npx tsx scripts/export-fighters.ts`                                                                    | No               | Made                                                                  |
| Website creatures, `apps/site/img/creatures`                 | 18                            | The champion cards and the Cup                             | `make-images.py` (copies the portraits)                                                                 | No               | Made (portraits)                                                      |
| Website skins, `img/skins` and `media/skins`                 | 97 posters, 97 thumbs, 97 mp4 | The champions' stage and the Shop spotlight                | `scripts/site-clips/skins.spec.ts`, then `apps/site/tools/make-skin-clips.py`                           | Yes              | Recording                                                             |
| Website raids, `img/raids`                                   | 28 (7 fights)                 | The raid stage                                             | `scripts/site-clips/scenes.spec.ts`, then `make-scenes.py raids`; frames picked by eye                  | Yes              | Batch 2                                                               |
| Website modes, `img/modes`                                   | 24 (4 modes)                  | Ways to play                                               | The same, `make-scenes.py`; frames picked by eye                                                        | Yes              | Batch 2                                                               |
| Website dens, `img/dens`                                     | 40 (8 dens)                   | The Shop's Dens tab: Voltkit stands in each                | `scripts/site-clips/extras.spec.ts`, then `make-scenes.py extras`                                       | Yes              | Batch 2                                                               |
| README, `docs/readme`                                        | 15                            | README.md; three also feed the website's phone             | `scripts/readme/playwright.config.ts`, then `to-webp.py`                                                | Yes, but `ranks` | Batch 3                                                               |
| Website phone, `img/shots`                                   | 8                             | The Mobile section                                         | `make-images.py`, from the README's pictures and Instagram's duel (`scripts/instagram/battles.spec.ts`) | Yes              | Batch 3, after README                                                 |
| App icons (web, iPhone, Android), launch pictures            | 8 web, 15 iOS, 26 Android     | The installed game, the stores, Settings → App icon        | `scripts/generate-icons.mjs`, from the portraits                                                        | Yes              | Prepared last: the LEAD decides, an icon is part of the store listing |
| Website favicons, `favicon*`, `icon-192`, `apple-touch-icon` | 4                             | The site's tab                                             | `make-images.py`, from the app icon                                                                     | Yes              | With the icons                                                        |
| Boss pages, `boss-redesign/painted`                          | 9                             | The game                                                   | `scripts/boss-redesign/pictures.ts`                                                                     | No               | Done by the bosses' session                                           |

`img/pets` shows pets alone, `img/skills` icons, `img/cup` a trophy, the
wordmarks letters, `painted/` in the dens and the story trail scenery: no
champion or boss in them.

The README and phone pictures also show the game's screens. This branch does
not have the 208 commits main has gained, so their UI would be older than the
game's. They are taken last, once the champions' branch has main.

## Painted by hand

A script can't make these again.

| Family                                               | Files                                       | Where it is used                                                           | How it was made                                                                                     | Old         | State                  |
| ---------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------- | ---------------------- |
| Loading paintings, `src/art/loading-art`             | 13                                          | The startup curtain                                                        | The owner, in ChatGPT ([loading-art-prompts.md](loading-art-prompts.md)); `import-loading-art.py`   | Yes         | New package, step 3    |
| Raid splash, `src/art/raid-splash`                   | 7 paintings in 4 cuts, and `somnara-mobile` | The raid hall, a room, the profile, the website's boss cards               | Paintings; cuts by `docs/ui-remodel/tools/boss-art.py` ([raid-boss-splash.md](raid-boss-splash.md)) | Yes         | New package, step 3    |
| **Avatars**, `public/assets/avatars`                 | **77, all of them**                         | Every player's picture                                                     | ChatGPT ([avatar-prompts.md](avatar-prompts.md)); `import-avatars.py`                               | Yes         | Open: the LEAD decides |
| **Sign-up pictures**, `public/assets/welcome`        | 4                                           | The title screen and sign-up (`themes/poster/onboarding.css`): 6 champions | Painted                                                                                             | Yes         | Open: the LEAD decides |
| **Email banner**, `public/email/hero.jpg`            | 1                                           | The four account emails (`supabase/templates`)                             | Cut from the painting `rest-market`                                                                 | Yes         | Follows that painting  |
| **Title backdrop**, `backgrounds/elemental-horizon*` | 2                                           | `welcome-scene.css`, the website's legal pages                             | Painted; a small creature like Voltkit sits with its back to us                                     | Yes, barely | Open: could stay       |

- **Avatars:** in each of the three styles, 18 are champions and 8 are bosses
  (7 in the third style, where the twins share one): 54 and 23. Players chose
  them, so the ids must stay.

Follow by themselves once the paintings are replaced:

| Family                                            | Files | Made by                                                                                                                                             |
| ------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Website hero and gallery (`hero-dusk`, `gallery`) | 130   | `upscale-paintings.py`, then `PAINTING_MASTERS=… make-images.py gallery`; framing in the page's markup (`--left`, `--right`, `--fy`) measured again |
| Website boss cards, `img/bosses`                  | 7     | `make-images.py`, from the splash's portrait cut                                                                                                    |
| Website share picture, `apps/site/og.jpg`         | 1     | `npx tsx apps/site/tools/og.mjs`, from the hero                                                                                                     |

## Other sessions'

Listed only; not touched here.

| Family                                                                                                                | Whose                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Plaza: `src/plaza/painted` (272), website `img/plaza` (56), `backgrounds/plaza-lobby*`, `lobby-backdrop*`             | Account 2. The two backgrounds show the empty Plaza. `plaza-painted.test.ts` stays red until it is painted again  |
| Instagram and TikTok: `apps/site/social` (79), `docs/tiktok` (3)                                                      | Account 2. A post already out stays as it was                                                                     |
| App Store and Google Play pictures, preview video: `scripts/app-store`, `docs/store/creative-assets` (6)              | The App Store session, for 2.0. The finished screenshots are not in the repo; these are the header and search art |
| Story comics, Keeper paintings and painted props: `src/story`, and `keeper-art/painted` (7, on `claude/story-finale`) | The story's sessions (`scripts/keeper-paint`, `scripts/story-paint`)                                              |

## Left as they are: history

Records of a past look, each linked from the page that tells it: `docs/*.webp`,
`*.png`, `*.jpg` (30), `docs/founder`, `docs/goldmend`, `docs/legendary-*`,
`docs/mythic-eyes`, `docs/rig-bounds`, `docs/perf`, `docs/shop-new-items`,
`docs/story/fawnfare-rig`, `docs/ui-remodel/images`, and
`apps/client/art-source` (studies). The Founder pack has no picture of a
champion in the game itself: its ring and crest are drawn, and players see it
on the live fighter.

## Nobody uses

Named only; nothing deleted.

- `public/assets/fighters/*/selection.svg` (18): the game would load one only
  for a fighter with rendered frames, and all 18 are drawn live.
- `src/art/raid-splash/<boss>.webp`, the wide cut: the game shows
  `<boss>-lower.webp`. The seven are read only by
  `scripts/boss-redesign/sheets.ts`, and Lumiwick's by Instagram's posts.
- `docs/loading-art-references`: the pictures for the 7 scenes that were never
  painted (`duel-storm-vs-forge`, `duel-vanguard`, `duel-eclipse`,
  `teams-hon-viet`, `teams-stars-stripes`, `ffa-mythicals`, `ffa-sky-pirates`)
  and for no other scene.
- `docs/store/creative-assets/*-v4.png` and `*-v7.png`: earlier rounds of v8.
- `.coordinator-shots/plaza-model-split` (12): review pictures.

## The order

1. Website: creatures, skins and their clips. Raids, modes and dens next.
2. The package for the 20 paintings, and one trial of each kind by our own means.
3. README and the website's phone, once the branch has main's screens.
4. The app icons, as a proposal.

## The paintings' package

[pictures-2-0-paintings.md](pictures-2-0-paintings.md): the 20 prompts, with
new references of the 32 skins and 7 bosses. The 13 loading scenes need the
new bodies; the 7 raid splashes already show the 2.0 bosses closely.
