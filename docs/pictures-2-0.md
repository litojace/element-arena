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
0aaad77ed (Inkpurr's ink spot and Cragmuff's horn tips).

With this branch's own earlier switch, about 90 unit tests were red
([the list](#red-unit-tests)); not run again since the merge.
`redesign-bounds-fresh`, `boss-pictures` and `visual-cast` pass.

## Made by a script

"Old" says whether the picture on the branch still shows the old bodies. The
champions' final drawings are 607a13b5d on `claude/champions-2-0`.

| Family                                                       | Files                         | Where it is used                                           | Made by                                                                                                 | Old              | State                                    |
| ------------------------------------------------------------ | ----------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------- |
| Fighter portraits, `public/assets/fighters/*/portrait.svg`   | 18, and 18 `selection.svg`    | Source of the website's creatures, the app icons and posts | `npx tsx scripts/export-fighters.ts`                                                                    | No               | Made, final drawings                     |
| Website creatures, `apps/site/img/creatures`                 | 18                            | The champion cards and the Cup                             | `make-images.py` (copies the portraits)                                                                 | No               | Made, final drawings                     |
| Website skins, `img/skins` and `media/skins`                 | 97 posters, 97 thumbs, 97 mp4 | The champions' stage and the Shop spotlight                | `scripts/site-clips/skins.spec.ts`, then `apps/site/tools/make-skin-clips.py`                           | No               | All 97 made, final drawings              |
| Website raids, `img/raids`                                   | 28 (7 fights)                 | The raid stage                                             | `scripts/site-clips/scenes.spec.ts`, then `make-scenes.py raids`; frames picked by eye                  | Yes              | Script ready; waits for the boss attacks |
| Website modes, `img/modes`                                   | 24 (4 modes)                  | Ways to play                                               | The same, `make-scenes.py`; frames picked by eye                                                        | Yes              | Script ready; waits for the new moves    |
| Website dens, `img/dens`                                     | 40 (8 dens)                   | The Shop's Dens tab: Voltkit stands in each                | `scripts/site-clips/extras.spec.ts`, then `make-scenes.py extras`                                       | No               | All 8 made, final drawings               |
| README, `docs/readme`                                        | 10 (the other 5: account 2)   | README.md; three also feed the website's phone             | `scripts/readme/playwright.config.ts`, then `to-webp.py`                                                | Yes, but `ranks` | Waits for the 2.0 collecting branch      |
| Website phone, `img/shots`                                   | 8                             | The Mobile section                                         | `make-images.py`, from the README's pictures and Instagram's duel (`scripts/instagram/battles.spec.ts`) | Yes              | After README                             |
| App icons (web, iPhone, Android), launch pictures            | 8 web, 15 iOS, 26 Android     | The installed game, the stores, Settings → App icon        | `scripts/generate-icons.mjs`, from the portraits                                                        | No               | Made, final drawings                     |
| Website favicons, `favicon*`, `icon-192`, `apple-touch-icon` | 4                             | The site's tab                                             | `make-images.py`, from the app icon                                                                     | No               | With the icons                           |
| Boss pages, `boss-redesign/painted`                          | 9                             | The game                                                   | `scripts/boss-redesign/pictures.ts`                                                                     | No               | Done by the bosses' session              |

`img/pets` shows pets alone, `img/skills` icons, `img/cup` a trophy, the
wordmarks letters, `painted/` in the dens and the story trail scenery: no
champion or boss in them.

The README and phone pictures also show the game's screens, so they are taken
last, on the branch that collects 2.0 with all of main.

## Painted by hand

A script can't make these again.

| Family                                               | Files                                       | Where it is used                                                           | How it was made                                                                                     | Old         | State                                              |
| ---------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------- |
| Loading paintings, `src/art/loading-art`             | 13                                          | The startup curtain                                                        | The owner, in ChatGPT ([loading-art-prompts.md](loading-art-prompts.md)); `import-loading-art.py`   | Yes         | Package ready; the owner tries `rest-picnic` first |
| Raid splash, `src/art/raid-splash`                   | 7 paintings in 4 cuts, and `somnara-mobile` | The raid hall, a room, the profile, the website's boss cards               | Paintings; cuts by `docs/ui-remodel/tools/boss-art.py` ([raid-boss-splash.md](raid-boss-splash.md)) | Yes         | Stay: they show 2.0                                |
| **Avatars**, `public/assets/avatars`                 | **77, all of them**                         | Every player's picture                                                     | ChatGPT ([avatar-prompts.md](avatar-prompts.md)); `import-avatars.py`                               | Yes         | Counted below                                      |
| **Sign-up pictures**, `public/assets/welcome`        | 4                                           | The title screen and sign-up (`themes/poster/onboarding.css`): 6 champions | Painted                                                                                             | Yes         | Stay: they show 2.0                                |
| **Email banner**, `public/email/hero.jpg`            | 1                                           | The four account emails (`supabase/templates`)                             | Cut from the painting `rest-market`                                                                 | Yes         | Follows that painting                              |
| **Title backdrop**, `backgrounds/elemental-horizon*` | 2                                           | `welcome-scene.css`, the website's legal pages                             | Painted; a small creature like Voltkit sits with its back to us                                     | Yes, barely | Stays                                              |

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

**Decided by the LEAD earlier that day:** the 62 stay. The nine with one part changed
stay for 2.0 too, on the list to be painted later with the loading scenes. Six
are replaced: the five, and 54.

The six are painted from the game's own drawing, not in ChatGPT, each in its own
pose and scene: `scripts/avatar-art/cut.ts` cuts the champion out of the rig
part by part, `paint.py` lights each part and `scenes.py` paints what is behind
it. All six are in the library.

**The third set fills its circle:** 53 to 77 were cut small and off center (up
to 12 px clear of 128), so a dark crescent showed beside the picture on the
badge, the player card and in rooms. `scripts/avatar-art/recenter.py` moved and
enlarged the other 23, for 2.0 only; `avatars.spec.ts` ("every library avatar
fills its circle") fails on the old ones.

- **Sign-up pictures:** looked at beside the 2.0 bodies: the same creatures,
  marks and colors, already round and cute. One small difference: Tidefin's
  headband has a gem, 2.0's a shell.
- **Raids and modes wait:** they show the bosses' attacks and the champions'
  new moves, which other sessions still change. Their scripts need no change
  for 2.0.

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

README fights: `docs/readme/duel`, `teams`, `ffa`, `raid` and `spire` (5) are
taken again for 2.0 by account 2's ultimates session (24 December). The other 10
are ours. The website's phone copies `raid` and `teams`, so it is made after
theirs are merged.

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

## To retake once the 2.0 branch holds the new effects

Read from the code on 23 December: main at c2547c10 and `claude/moves-2-0` at
cd125028, each against 8e0a6b32, the main this branch already has.

| Picture                                           | Shows a redrawn effect? | Retake | Time                                    |
| ------------------------------------------------- | ----------------------- | ------ | --------------------------------------- |
| Skin loops, posters, thumbnails (97 looks)        | No                      | 0      | About 1.7 h if all 97 were filmed again |
| Dens (8)                                          | No: nothing is worn     | 0      | Under a minute                          |
| Ways to play (4 modes, 24 files)                  | Yes: moves, ultimates   | All    | Not measured; not made for 2.0 yet      |
| Raids (7 fights, 28 files)                        | Yes: moves, ultimates   | All    | Not measured; not made for 2.0 yet      |
| README (10 of its 15) and the website's phone (8) | Yes: fights and screens | All    | Not measured; not made for 2.0 yet      |

Why no loop changes:

- **Entrances and victories** (main: 17 entrances and 17 victories redrawn): a
  loop plays the champion's own moves (`animation/champion-moves.ts`), which
  neither branch changed. One loop wears a piece, `borealis-victory`, and its
  scene (`signature/sky-curtain.ts`) is the same on both.
- **Auras** (main: 13 redrawn): no fighter in a loop wears one.
- **Shadows** (#1616): only in a fight. The fitting room's (`ground.ts`) is the
  same.
- **Ultimates and moves** (`skill-fx/`, `ultimate-fx/`): a Mythical's loop plays
  its skin's own Stage III effect (`skins/skin-fx.ts`, `skins/goldmend-fx.ts`),
  not the skill's. Neither branch changed how those draw.
- **The renderer** (`graphics-render.ts`) changed on both to cost less. It means
  to draw the same shapes; not compared in pictures.

**The plan, agreed with the LEAD:** once the 2.0 collecting branch exists, film
`borealis-victory` and one Goldmend look on it, about 2 minutes, and compare
them with these files before the switch. Only if they differ are the other 95
filmed again. Raids, modes, the README and the phone are made there too.

### Duskveil's and Shadopus's eyes

The collecting branch is `claude/game-2-0`. Its switch gives these two the
Legendary and Mythical eye finish back (an arc of light and one white star), on
11 skins each, front and side. What was made here before that shows them
without it, so it is made again from that branch:

| Picture                                  | Which                                                                                                                               | Files |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Skin loops: poster, thumbnail and mp4    | `duskveil-` `eclipse`, `goldmend`, `nova-vanguard`, `sky-pirates`; `shadopus-` `nebula`, `goldmend`, `nova-vanguard`, `sky-pirates` | 24    |
| `docs/loading-art-references`, png, webp | `duskveil-eclipse`, `shadopus-sky-pirates`, `shadopus-stars-stripes`                                                                | 6     |
| The paintings' package, on the sheets    | `duskveil-eclipse` in `ffa-ember-forge` and `rest-moonlit-ruins`; `shadopus-sky-pirates` in `ffa-tide-pools`                        | 3     |

The eight loops take about 8 minutes to film. Their bare bodies stay: both
Classic loops, the portraits and the website's champion cards. `rest-picnic`,
the painting the owner tries first, shows neither of them.

## The order

1. Website: creatures, skins and their clips, dens: done. Raids and modes next.
2. The package for the 13 loading paintings, and trials by our own means.
3. README and the website's phone, once the branch has main's screens.
4. The app icons: [icon A](#the-app-icon-a).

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
- **The other three icons in Settings** follow the portraits with the same
  layouts; the snowflakes on Glacelle's cheeks are left out of all icons.
- **Emails** show `arena-192.png` from the live game, so they follow by
  themselves.

## Glacelle's fin

Its root was see-through where it left the body; mended in 2da006ea0 (#1725),
and the Classic pictures made again from the mended drawing. Glacelle's Shop
skins wear the same fins: their loops wait with the other skins. In the icons only,
`generate-icons.mjs` lays the fins' ice under them (`GROUNDED`): the strong blue
turned their see-through peach gray.

## The paintings' package

[pictures-2-0-paintings.md](pictures-2-0-paintings.md): the 13 loading scenes'
prompts, with references of the 32 skins they show. `docs/raid-splash-references`
holds the 7 bosses the same way, to compare the splashes and avatars with.

## Red unit tests

With the switch on, after merging the champions' branch on 23 December: 91
red in 28 files, one of them only slow on a busy machine. Not mended here;
they go to whoever lands 2.0.

Since then the champions' branch fixed two (`svg-ids`, `vanguard-preview`: each
gradient is defined once now). The whole suite was not run again after that.

**Worth a look, not only an old expectation:**

| File               | Red | What it says                                                                                                                                                                                                                                                                    |
| ------------------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sway-clip`        | 2   | An old expectation: the 1,392 ear pictures it lists are clipped only by the ear's own shading, which turns with the ear. The cuts it is about (ids with `-tuck`) are gone: `redesign-definitions.test.ts` checks the champions' own looks. The other red pins Pyranda's old ear |
| `plaza-painted`    | 1   | The Plaza's painted pictures must be painted again (account 2)                                                                                                                                                                                                                  |
| `rig-bounds-fresh` | 1   | The rig's crop boxes for today's bodies must be measured again, or the test retired with them                                                                                                                                                                                   |
| `skin-art`         | 6   | "Fairness" counts parts: 11 skins have 1 or 2 more than their champion's own look. No shared part's pivot or place moved (checked on all skins, stage I). "Three distinct forms" ran out of time on a busy machine. The rest pin old art                                        |

**The test's fake Phaser image is too small** (the game itself is fine): no
`setFlipX` in `auralynx-ring` (6), `rig-head-level` (18), `rig-restart` (4) and
`rigid-headwear` (2); no texture frame in `rig-ground-pinned` (1).

**They compare 2.0 with "today's body", which the switch replaces:**
`redesign-brows` (1), `redesign-fits` (1), `redesign-hung` (1),
`redesign-sleeves` (1), `redesign-worn-pieces` (5; the message was read, not each
drawing).

**They pin today's drawings** (a measure, a color or a mark of the old body):
`art-outline` (1), `creature-profile` (9), `creatures` (1), `cute-art` (2),
`ear-tuck` (1), `fashion-collections` (1), `head-fit` (15: hats checked against the
old skull's height), `legendary-eyes` (2) and `mythic-eyes` (3: both stop at
Duskveil), `legendary-finish` (1), `pyranda-sweat` (2), `skin-thumb-bake` (1).
