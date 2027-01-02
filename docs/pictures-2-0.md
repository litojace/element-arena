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

The collecting branch `claude/game-2-0` draws the new cast, so every generator
uses it with no flag: `CHAMPION_CAST` in `champion-redesign/in-use.ts`, and
`boss-redesign/in-use.ts` for the bosses. This branch follows it, last merged at
294ce8074 (26 December).

## Made by a script

"Old" says whether the picture on the branch still shows the old bodies. The
champions' final drawings are 607a13b5d on `claude/champions-2-0`.

| Family                                                       | Files                         | Where it is used                                           | Made by                                                                                                 | Old              | State                            |
| ------------------------------------------------------------ | ----------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------- | -------------------------------- |
| Fighter portraits, `public/assets/fighters/*/portrait.svg`   | 18, and 18 `selection.svg`    | Source of the website's creatures, the app icons and posts | `npx tsx scripts/export-fighters.ts`                                                                    | No               | Made, final drawings             |
| Website creatures, `apps/site/img/creatures`                 | 18                            | The champion cards and the Cup                             | `make-images.py` (copies the portraits)                                                                 | No               | Made, final drawings             |
| Website skins, `img/skins` and `media/skins`                 | 97 posters, 97 thumbs, 97 mp4 | The champions' stage and the Shop spotlight                | `scripts/site-clips/skins.spec.ts`, then `apps/site/tools/make-skin-clips.py`                           | No               | Again, new Shop framing (#2242)  |
| Website raids, `img/raids`                                   | 28 (7 fights)                 | The raid stage                                             | `scripts/site-clips/scenes.spec.ts`, then `make-scenes.py raids`; frames picked by eye                  | Yes              | Next, from the collecting branch |
| Website modes, `img/modes`                                   | 24 (4 modes)                  | Ways to play                                               | The same, `make-scenes.py`; frames picked by eye                                                        | Yes              | Next, from the collecting branch |
| Website dens, `img/dens`                                     | 40 (8 dens)                   | The Shop's Dens tab: Voltkit stands in each                | `scripts/site-clips/extras.spec.ts`, then `make-scenes.py extras`                                       | In part          | Again, in the final Stormcrown   |
| README, `docs/readme`                                        | 15                            | README.md; three also feed the website's phone             | `scripts/readme/playwright.config.ts`, then `to-webp.py`                                                | Yes, but `ranks` | Next, from the collecting branch |
| Website phone, `img/shots`                                   | 8                             | The Mobile section                                         | `make-images.py`, from the README's pictures and Instagram's duel (`scripts/instagram/battles.spec.ts`) | Yes              | After README                     |
| App icons (web, iPhone, Android), launch pictures            | 8 web, 15 iOS, 26 Android     | The installed game, the stores, Settings → App icon        | `scripts/generate-icons.mjs`, from its own drawings                                                     | No               | Made, final drawings             |
| Website favicons, `favicon*`, `icon-192`, `apple-touch-icon` | 4                             | The site's tab                                             | `make-images.py`, from the app icon                                                                     | No               | With the icons                   |
| Boss pages, `boss-redesign/painted`                          | 9                             | The game                                                   | `scripts/boss-redesign/pictures.ts`                                                                     | No               | Done by the bosses' session      |

**After the boss faces:** the seven bosses' turned faces were drawn again on
2 January ([the sheets](bosses-turned-faces/README.md)). Take the website's raid
fights and the App Store's raid picture and film after that is in.

`img/pets` shows pets alone, `img/skills` icons, `img/cup` a trophy, the
wordmarks letters, `painted/` in the dens and the story trail scenery: no
champion or boss in them.

The README and phone pictures also show the game's screens, so they are taken
last, on the branch that collects 2.0 with all of main.

**Renewed on 2 January:** all 18 `portrait.svg` and `selection.svg`, once what
the champions wear, their shoulders and their bending tails were in. Two scripts
read them: `apps/site/tools/make-images.py` (the website's creatures, copies of
the portraits) and `scripts/instagram/make-posts.mjs` (posts). The app icons no
longer do: they are the owner's approved pictures, so `scripts/generate-icons.mjs`
reads its own copies of Pyranda and Glacelle in `scripts/app-icons/fighters`.
Before and after: [the sheet](pictures-2-0/portraits.webp).

## Painted by hand

A script can't make these again.

| Family                                    | Files                    | Where it is used                                                            | How it was made                                                                                   | Old | State                                            |
| ----------------------------------------- | ------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --- | ------------------------------------------------ |
| Loading paintings, `src/art/loading-art`  | 13                       | The startup curtain                                                         | The owner, in ChatGPT ([loading-art-prompts.md](loading-art-prompts.md)); `import-loading-art.py` | Yes | `ffa-ember-forge` with the owner; the rest later |
| Raid posters, `src/art/raid-splash`       | 7 posters in 4 pictures  | The raid hall, the boss page, a room, the profile, the website's boss cards | From the rigs, by `scripts/boss-posters` ([raid-boss-splash.md](raid-boss-splash.md))             | No  | Done: all seven new                              |
| **Avatars**, `public/assets/avatars`      | **25** (001–052 retired) | Every player's picture                                                      | ChatGPT ([avatar-prompts.md](avatar-prompts.md)); `import-avatars.py`                             | Yes | Counted below                                    |
| **Email banner**, `public/email/hero.jpg` | 1                        | The four account emails (`supabase/templates`)                              | Cut from the painting `rest-market`                                                               | Yes | Follows that painting                            |

- **Decided (owner, 29 Dec):** Soft 3D and Anime 2D (001–052) are retired, and
  the Expressions avatars stay as they are ("mấy avatar expression cũng đẹp
  r ko cần vẽ lại"). No library avatar waits for a repaint; the counts below
  are from before.
- **Avatars:** in each of the three styles, 18 are champions and 8 are bosses
  (7 in the third style, where the twins share one): 54 and 23. Players chose
  them, so the ids must stay.

**How many avatars contradict the new bodies**, each looked at beside today's
body and the 2.0 one, large and at 56 px (lists show them at 34 px on a phone
and 44 px on a desktop):

| Verdict                         | Avatars                | Why                                                                                     |
| ------------------------------- | ---------------------- | --------------------------------------------------------------------------------------- |
| **Another creature: redo**, 5   | 13, 39, 65 (Sunbara)   | A brown bear's face; 2.0 is a honey capybara with a long square muzzle and a broad nose |
|                                 | 11, 37 (Glacelle)      | A bald head with two thin horns; 2.0 has soft orange ears and a cap of snow             |
| One part differs, 9: could stay | 5, 31 (Lumoth)         | Thin antennae with yellow lights; 2.0's are green feathers                              |
|                                 | 6, 32, 58 (Mystowl)    | A dark, spiky crest; 2.0's is soft and pale pink                                        |
|                                 | 9, 35 (Coilemur)       | Dark ears and a glowing bulb on the tail; 2.0 has light ears and no bulb                |
|                                 | 14, 40 (Astrabun)      | A dark crescent; 2.0's is gold                                                          |
| Wrong today already, 1          | 54 (Cindrake)          | Ears where its horns are                                                                |
| Fine, 62                        | The other 39 champions | Same creature, marks and colors                                                         |
|                                 | All 23 bosses          | Same creature, marks and colors                                                         |

**Looked at again, 25 December, beside the final bodies' front, side and back:**
the table above was too kind. In the first two sets (001 to 052) 22 avatars of
11 characters contradict their body, the eight of the table's second row among
them (`avatars/contradict-2-0.png` on the sheets branch); the LEAD decides which
are mended. In the third set
(53 to 77) five more do: 53, 55, 62, 64 and 66; the seven bosses fit theirs.

| Avatars            | They show                                            | 2.0 has                                              |
| ------------------ | ---------------------------------------------------- | ---------------------------------------------------- |
| 10, 36 (Pyranda)   | A studded collar; a cream tail tip                   | A thin plain bag strap; a gold tail tip with a flame |
| 3, 29 (Tidefin)    | A gem on the headband                                | A shell                                              |
| 14, 40 (Astrabun)  | A dark crescent                                      | A gold one                                           |
| 1, 27 (Voltkit)    | A triangle pendant                                   | A bolt                                               |
| 8, 34 (Duskveil)   | A diamond on the collar                              | A moon                                               |
| 12, 38 (Halcyra)   | No monocle                                           | A monocle                                            |
| 5, 31 (Lumoth)     | Thin antennae with yellow ends                       | Green feathers and a white tuft                      |
| 9, 35 (Coilemur)   | Dark ears, a hanging bulb, dark striped arms         | Light ears, no bulb, light arms with two cuffs       |
| 15, 41 (Wombolder) | A green gem, a gray strap, a shoulder plate          | A stone with a leaf, no strap or plate               |
| 19, 45 (Cragmuff)  | Gray stone wool                                      | Cream wool and a white forelock                      |
| 6, 32 (Mystowl)    | A dark spiky crest, a dark beak and back of the head | Pale pink feathers, a cyan beak and crescent         |
| 62 (Pyranda)       | A studded collar                                     | A thin plain strap                                   |
| 66 (Astrabun)      | A dark crescent with a gold middle                   | A gold one                                           |
| 64 (Halcyra)       | A pale blue monocle                                  | A gold one                                           |
| 55 (Tidefin)       | A gem on the headband                                | A shell                                              |
| 53 (Voltkit)       | A cyan bolt                                          | A gold one                                           |

**Mended in place:** `scripts/avatar-art/mends.py` paints only the part that
contradicts, at four times the size, over the library's painting; the rest keeps
its pixels. `mend.py` holds the shared brushes, and each character has its own
`mend_<id>.py`. Always start from the paintings before any mend (as of
eb50c623), never from a mended one.

All 25 are in the library, on the LEAD's word of 25 December: 1, 3, 5, 8, 9, 10,
12, 14, 15, 19, 27, 29, 31, 34, 35, 36, 38, 40, 41, 45, 53, 55, 62, 64 and 66.
Before and after: `avatars/mends/` on the sheets branch. Wombolder's 15 and 41
keep their strap and plate; only the gem became the stone with a leaf. If 9 and
35 should keep their dark ears after all, only the bulb goes.

Mystowl 6, 32 and 58 stay as they are.

Cragmuff's 19, 45 and 71 are painted anew since (28 December), with his crown on
([cragmuff-pictures.md](bosses-own-design/cragmuff-pictures.md)); his mend is gone.

Lumiwick's 24, 50 and 76 are painted anew too (28 December), from its balloon
([lumiwick-pictures.md](bosses-own-design/lumiwick-pictures.md)).

Inkpurr's 21, 47 and 73 are painted anew too (28 December), from its cat in
the ink pot ([repaint-list.md](inkpurr-own-design/repaint-list.md)).

**Decided by the LEAD earlier that day:** the 62 stay. The nine with one part changed
stay for 2.0 too, on the list to be painted later with the loading scenes. Six
are replaced: the five, and 54.

The six are painted from the game's own drawing, not in ChatGPT, each in its own
pose and scene: `scripts/avatar-art/cut.ts` cuts the champion out of the rig
part by part, `paint.py` lights each part and `scenes.py` paints what is behind
it. All six are in the library.

**The Storm Twins** (25, 26, 51, 52, 77) are painted the same way, as the two
umbrellas: `scripts/boss-art/cut.ts` cuts them out.

**The third set fills its circle:** 53 to 77 were cut small and off center (up
to 12 px clear of 128), so a dark crescent showed beside the picture on the
badge, the player card and in rooms. `scripts/avatar-art/recenter.py` moved and
enlarged the other 23, for 2.0 only; `avatars.spec.ts` ("every library avatar
fills its circle") fails on the old ones.

- **Title and sign-up pictures** are gone (29 December): the front door is the
  champions' airship, painted by our own script ([welcome-deck.md](welcome-deck.md)). The old
  title backdrop, `elemental-horizon*`, showed on no screen and is gone too.
- **Raids and modes** are taken again (27 December), with new frames picked by
  eye (`PICKS` and `RAIDS` in `make-scenes.py`) and new descriptions in the six
  languages. The website's duel stands its player on open floor
  (`WEBSITE_SCENES`), and Snoozaku stands just above the court's middle, since
  a boss with nothing to aim at looks at the middle and showed its back
  (`BOSS_SPOTS`). Inkpurr's was the climbers' ultimates for the same
  reason; since 28 December it is its own Shadow Lunge, its climbers before it
  (`BOSS_CLIMBERS`), so its face and its pot show.
- **The website's phone:** taken again (`make-images.py shots`), its raid, Plaza and
  2v2 from the README's new pictures.

Follow by themselves once the paintings are replaced:

| Family                                            | Files | Made by                                                                                                                                             |
| ------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Website hero and gallery (`hero-dusk`, `gallery`) | 130   | `upscale-paintings.py`, then `PAINTING_MASTERS=… make-images.py gallery`; framing in the page's markup (`--left`, `--right`, `--fy`) measured again |
| Website boss cards, `img/bosses`                  | 7     | `make-images.py`, from the splash's portrait cut                                                                                                    |
| Website share picture, `apps/site/og.jpg`         | 1     | `npx tsx apps/site/tools/og.mjs`, from the hero                                                                                                     |

## Other sessions'

Listed only; not touched here.

| Family                                                                                                   | Whose                                                                                                                           |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Plaza: `src/plaza/painted`, `src/plaza/fight/painted`, website `img/plaza` (56)                          | Account 2. The first two are modeled in Blender ([modeled-plaza.md](modeled-plaza.md)). The website's still show an older Plaza |
| Instagram and TikTok: `apps/site/social` (79), `docs/tiktok` (3)                                         | Account 2. A post already out stays as it was                                                                                   |
| App Store and Google Play pictures, preview video: `scripts/app-store`, `docs/store/creative-assets` (6) | The App Store session, for 2.0. The finished screenshots are not in the repo; these are the header and search art               |
| Story comics and painted props: `src/story`                                                              | The story's sessions (`scripts/story-paint`)                                                                                    |

README fights: `docs/readme/duel`, `teams`, `ffa`, `raid` and `spire` (5) were
planned for account 2's ultimates session (24 December), which never started
them; they are taken here with the other 10 (27 December). `pick-room` had no
scene of its own and has one now. The website's phone copies `raid`, `plaza`
and `teams`, so it is made after them.

## Outside the app: still an old boss or raid reward

Looked at on 29 December, picture by picture, on `claude/game-2-0` at
8cf8af8ca; the films at 20 moments each. Joined with account 2's table (the
issue #320, comment 8130932398). **Retake nothing yet:** that waits until 2.0's
look is final. Where a row above says something else about these pictures, this
table is the newer one.

| Picture                                                                        | Shows                                                                                                                      | Made by                                                                                         | Then                                          |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------- |
| README, `docs/readme/raid.webp`                                                | Lumiwick's old lantern                                                                                                     | `SCENES=raid`, `scripts/readme/playwright.config.ts`, then `to-webp.py`                         | Retake                                        |
| README, `docs/readme/spire.webp`, and its words                                | The Ascendant Prismell's first body, a crystal snail                                                                       | The same, `SCENES=spire`                                                                        | Retake, and word it again                     |
| Website phone, `apps/site/img/shots/phone-raid-720.webp` and `-1280.webp`      | Lumiwick's old lantern                                                                                                     | `make-images.py shots`, a copy of the README's raid                                             | After the README                              |
| App Store screenshots 1 and 6, every size (not in the repo)                    | 1: Lumiwick's old painting and fight; 6: the first Prismell. Read from what the script draws, not from the live store page | `scripts/app-store/playwright.config.ts`, which reads the new posters and bodies by itself      | Render again for 2.0                          |
| App Store preview films, iPhone and iPad (not in the repo)                     | Cragmuff's old body, 14 to 19 s; seen in Reel 28, cut from the iPad one                                                    | `scripts/app-store/preview`                                                                     | Film again for 2.0                            |
| Instagram 04, `04-raid-lumiwick-feed.jpg` and `-story.jpg`                     | Lumiwick's old painting                                                                                                    | `scripts/instagram/make-posts.mjs`, from `raid-splash/emberwing.webp`, which is the new one now | Out already: stays                            |
| Instagram Reel 28, `28-ipad-reel.mp4`                                          | Cragmuff's old body                                                                                                        | `scripts/instagram/ipad-reel.ts`, from the iPad preview                                         | Out already: stays                            |
| Instagram Reel 30, `30-app-store-reel.mp4` and its cover                       | Lumiwick's old lantern                                                                                                     | No script in the repo; `docs/instagram.md`, "Post 30"                                           | Out already: stays                            |
| Instagram Reel 31, `31-update-reel.mp4`, its last card                         | The old Tidal aura (two baby axolotls) under Tidefin                                                                       | No script in the repo                                                                           | Out already: stays; on YouTube a private test |
| Films of Cragmuff and Tidelotl, now Crabalot (account 2's, not on this branch) | Cragmuff's old body; the other waited for its look. From account 2's table, not looked at here                             | The 2.0 Reels session                                                                           | Film again once final                         |

`apps/site/social` files are named without their folder. "Out already" is read
from the plan's dates (`scripts/instagram/plan.json`), not from the account.

**Looked at and clear:** the website's boss cards, its seven raid fights, its
modes, gallery, hero, Plaza pictures and `og.jpg` (no boss or raid reward, or the
2.0 one); the README's other 13; `docs/store/creative-assets`; `docs/tiktok`; the
other posts and Reels in `apps/site/social`. A moment between two of a film's 20
could have been missed. Not looked at: the website's skin loops (each skin's
own entrance and victory) and its dens.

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
- `src/art/raid-splash/<boss>.webp`, the wide picture: the game shows
  `<boss>-lower.webp`. The seven are read only by
  `scripts/boss-redesign/sheets.ts`, and Lumiwick's by Instagram's posts.
- `docs/loading-art-references`: the pictures for the 7 scenes that were never
  painted (`duel-storm-vs-forge`, `duel-vanguard`, `duel-eclipse`,
  `teams-hon-viet`, `teams-stars-stripes`, `ffa-mythicals`, `ffa-sky-pirates`)
  and for no other scene.
- `docs/store/creative-assets/*-v4.png` and `*-v7.png`: earlier rounds of v8.
- `.coordinator-shots/plaza-model-split` (12): review pictures.

## The website's loops

All 97 were filmed again on 26 December, on the final bodies, costumes and
victories: a skin now plays its own victory (`skins/legend-moments/`, a
Mythical its scene), and the page's words say so. Each picture is nearly the
stage's whole width (`CUT`, `scripts/site-clips/skin-clips.ts`);
`tests/unit/site-thumb-cut.test.ts` fails if a move or its scene grows past it.

## The order

1. Website: creatures, skins and their loops; avatars; the app icons
   ([icon A](#the-app-icon-a)): done.
2. README, then the website's phone, dens, raids and modes: done.
3. The paintings the owner makes, as they come. `teams-hon-viet` is not in 2.0.

## The app icon: A

The owner chose A on 24 December and approved its redraw from the final
champions on 25 December: the clash of Pyranda and Glacelle with the 2.0 faces.
`scripts/app-icon.svg` is that drawing, and every size is made from it
(`node scripts/generate-icons.mjs`, then `make-images.py icons` and `og.mjs` for
the website). It ships with 2.0 only: main and `release/ios-1.1` keep today's.

- **iPhone:** default, dark and tinted. Only the background goes dark: the burst
  and the bolt stay bright (owner, 25 December).
- **Android and the maskable icon** keep A's composition: big faces at the
  burst, running off the sides. They shrink only until A's eyes, noses, mouths
  and burst fit the smallest circle (66 dp; 80% for the maskable). Past the
  mask the figures are whole, so nothing is cut when the layers move.
- **Themed icon (Android 13):** a stencil of its own,
  `scripts/app-icon-stencil.svg`: one color, no shades, so it reads dark on
  light and light on dark.
- **The other three icons in Settings** use the same drawings
  (`scripts/app-icons/fighters`); the snowflakes on Glacelle's cheeks are left out of all icons.
- **Emails** show `arena-192.png` from the live game, so they follow by
  themselves.

## Glacelle's fin

Its root was see-through where it left the body; mended in 2da006ea0 (#1725),
and the Classic pictures made again from the mended drawing. Glacelle's Shop
skins wear the same fins. In the icons only,
`generate-icons.mjs` lays the fins' ice under them (`GROUNDED`): the strong blue
turned their see-through peach gray.

## The paintings' package

[pictures-2-0-paintings.md](pictures-2-0-paintings.md): the 13 loading scenes'
prompts, with references of the 32 skins they show.

## Prismell with the mirror ball

Its own body for 2.0 (`boss-redesign/prismell-disco/`; the choice is in
[bosses-own-design](bosses-own-design/prismell.md)): a mirror ball for a shell,
its eyes on long stalks, heart sunglasses. Searched on 27 December, on
`claude/game-2-0` and the story branches.

| Picture                                                                    | What it needs                                                                                 |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| The game's page, the briefing's and the results' (`boss-redesign/painted`) | Done                                                                                          |
| Raid poster, `prismatail` in 4 pictures                                    | Done: `scripts/boss-posters`, from the rig; in the Sun Atrium by morning since 2 January      |
| Avatars 23, 49 and 75                                                      | Done: `scripts/prismell-art/avatars.py`; the ids stay                                         |
| Website boss card, `img/bosses/prismatail`                                 | Done                                                                                          |
| Website raid stage, `img/raids/prismatail-fight-*`                         | Done, with its words in the six languages                                                     |
| Story chapter 5 and the finale                                             | Given out once the chapters are in 2.0; `cast/prismell-rig.ts` poses feelers it no longer has |

Still the first body: the README's Spire picture (`docs/readme/spire.webp`,
the Ascendant Prismell on floor 50) and its words there.

Not touched: the README's raid and the website's phone show Lumiwick, and
`boss-skills/sheets/prismell` holds only crystals.

## The Shop's cart

2.0's Shop has a cart in its header and a cart button on every card sold for
coins ([shop-cart.md](shop-cart.md)). The README's Shop and pets pictures
(`docs/readme/shop.webp`, `pets.webp`) are retaken with it. Still without it:
the App Store's Shop picture, to be retaken with the others for 2.0.
