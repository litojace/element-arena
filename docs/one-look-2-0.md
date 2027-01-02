# One thing, one look: what still shows an old drawing in 2.0

The owner, 1 Jan: "mọi thứ nên được đồng bộ xuyên suốt game 2.0, cho nên
những cái cũ thì bỏ đi đừng xài và cho xuất hiện trong game nữa nha. ví dụ như
sân đấu boss cua".

An audit only: nothing in the game was changed for it. Looked at on
`claude/game-2-0` at 2b8e2889b (after #2279), 1 Jan, in the visual harness at
844×390, except where a line says otherwise. Every row under A was seen on its
screen. Paths are under `apps/client/src/` unless they start elsewhere.

In short: **2 places surely show an old drawing (A), 6 are doubtful (B)**, and
about
**7.6 MB of pictures** ship in the app that no screen shows (C).

## A. Certain: the old look is on a screen today

### A1. The Spire in the story

![The Spire](one-look-2-0/a1-spire.webp)

- **What:** the Spire is the round seven-storey tower on the world map and the
  Spire screen. The comic still shows two older ones.
- **Where:** chapter 1, Coach Cocoa's "that tower over there" (a slim violet
  tower); the night map at the end of chapter 7 and the start of the finale (a
  tapered tower with a zigzag stair).
- **Files:** `story/comic/backdrops/spire-view.ts:12`, picture
  `story/comic/scenery/painted/spire-view.webp`; `painted/map-night.webp`, drawn
  by `story/comic/scenery/paint/map-spire.ts`.
- **Whose:** account 1 (comic backdrops). For them to mend.
- **Mend:** medium: two backdrops painted again with today's tower in them.

### A2. The fishing guide

![Fishing guide](one-look-2-0/a2-fishing-guide.webp)

- **What:** four pictures from 28 Dec. The pond, dock, grass and duck are the
  ones from before the Plaza was modeled (#2213).
- **Where:** Plaza, the pond, "How to fish", which opens by itself for a new
  fisher.
- **Files:** `plaza/fishing-guide/painted/*.webp` (4).
- **Whose:** account 2 (the Plaza).
- **Mended here:** taken again with `scripts/fishing-guide/paint.spec.ts`, which
  now also keeps the koi out from under the day's count. Tidefin is today's
  drawing too.

![Old and new guide pictures](one-look-2-0/a2-guide-old-new.webp)

## Who mends what

- The Spire in the comic (A1), Prismell's poster, chapter 1's cave, the boss
  drafts, the unused files and the old raid painters: account 1 (#320).
- Chapter 5's dojo: account 2's comic backdrops, after the crab boss's court.
- The fishing guide (A2): done, with this list.
- B3 to B6: left as they are.

## Kept by the owner: the start screen's paintings

![Start screen](one-look-2-0/kept-startup-curtain.webp)

- **What:** 13 paintings from November. The champions are the old drawings (in
  costumes, so judge by head and body: Glacelle, Terradon, Coilemur, Halcyra),
  and the places are courts that no longer exist: Sweet Kitchen was a forge,
  Toy Box was ruins, Lily Marsh was a beach.
- **Where:** the loading curtain, from a player's second start on. The first
  start shows the plain yellow cover.
- **Files:** `loading-art.ts`, `startup-curtain.ts:173` (`artForThisStart`),
  `art/loading-art/*.webp` (13 files, 3.1 MB).
- **Whose:** not stated in the docs.
- **Decision:** keep them, all 13. The owner, 1 Jan: "bộ tranh vẽ cho màn
  loading thì giữ lại nha". Nothing here is swapped, dropped or redrawn.

## B. Doubtful: two looks, but not clearly an old one

### B1. Boss posters beside their arenas

![Posters and arenas](one-look-2-0/b1-boss-places.webp)

The bosses are today's on every poster. The **places** behind four differ from
where they are fought. Posters: Raid hall, boss page, room, profile, world map
(`art/raid-splash/*.webp`, `scripts/boss-posters`). Account 1's. Best settled
with each arena as it is redone, not before.

| Boss     | Poster                     | Arena today           | Note                                             |
| -------- | -------------------------- | --------------------- | ------------------------------------------------ |
| Prismell | a magenta disco theater    | a cream glass atrium  | clearest; the atrium is already modeled          |
| Lumiwick | an erupting volcano, dusk  | a dark stone hall     | the comic has a third one, a sunset terrace      |
| Crabalot | green stone posts, the sea | green stone, sea star | the arena is under way (#2277); then check again |
| Snoozaku | blue columns in clouds     | a lilac hall          | close in mood                                    |

Cragmuff, Inkpurr and the Storm Twins agree with their arenas.

### B2. Two comic places that share a court's name or idea

![Comic places](one-look-2-0/b2-comic-places.webp)

Chapter 5's "dojo" IS the Bamboo Dojo: the comic follows a duel on that court
(`c5-t1`) and the script says "the Dojo's floor". It is drawn outdoors, on tatami
mats; the court is a wooden hall. Account 2's.

Chapter 1's "hollow" is a brown cave with amber crystals, the Crystal
Hollow court violet with teal ones. Account 1's.

### B3. The Spire's small icon

`menu-icons.ts:69`: a tapered tower with a stair and a flag, on the PLAY tile, in
rooms and on results. It was drawn after the tower in A1's night map, and the
owner picked it (21 Dec). At that size it reads as "a tower", so it can stay;
the owner decides.

### B4. The towers far behind a climb's end

`results/stage/towers/far-towers.webp`: plain lilac towers with a zigzag stair,
like A1's old one. If they are other towers they are fine; if each is meant to
be the Spire, they are old.

### B5. "Raid Coliseum" as the name of the Spire's zone 1

`i18n/areas/spire/en.ts:352`, on the Spire screen and on results. The zone is now a
platform in the sky, not the Coliseum. Words only, in six languages.

### B6. The email page and the account emails' banner

![Email page and banner](one-look-2-0/b6-email.webp)

- **What:** the market painting with the old Mossloth, Wombolder and Lumoth.
- **Where:** the page an email link opens (sign-up, new email, new password),
  and the top of four account emails.
- **Files:** `auth/landing.ts:16`; `apps/client/public/email/hero.jpg`, shown by
  `supabase/templates/{confirm-signup,change-email,reset-password,reauthentication}.html:87`.
- **Whose:** not stated in the docs.
- **Why doubtful:** the painting is one of the set the owner keeps (above), but
  their words name the loading screen, not this page or the emails. Left as it
  is unless they say otherwise. The banner is one address for every app
  version, so a new one would also reach players on 1.x. The emails themselves
  were not opened, only their picture.

## C. Files nothing shows

Checked by resolving every import, and against a production build made earlier
today (before #2279).

**Shipped in the app, never shown:**

| What                                                                 | Size                       | Whose     | Note                                                                                                                                                                                        |
| -------------------------------------------------------------------- | -------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `boss-redesign/painted/**/*-a*`: first drafts of 6 bosses            | 6.8 MB, 81 files (62 ship) | account 1 | `boss-redesign/in-use.ts` picks other designs. Their `design-a.ts` are still read by tests and `scripts/boss-redesign/page/designs.ts`: remove them together                                |
| `apps/client/public/assets/fighters/*/selection.svg`, `portrait.svg` | 0.8 MB, 36 files           | unsure    | The game draws champions live. `portrait.svg` feeds the app icons and the website, so keep it out of the app rather than delete it. Voltkit's and Astrabun's are older than today's drawing |
| `world-art/{coliseum,coliseum-parts,sun-atrium,sun-atrium-parts}.ts` | 0.2 MB source              | account 1 | Painters of two arenas that are pictures now. `world-art/index.ts` still lists them, for their edge color                                                                                   |
| The floor, sky and edge painters in `spire-court-art.ts`             | part of 4,780 lines        | account 2 | All seven zones are pictures since #2279. The file's other parts (themes, layout, star glints) are used: this needs care, its own PR                                                        |

**In the repo, not in the app:**

- `art/raid-splash/<boss>.webp`, the 7 wide posters (1.5 MB): only the Instagram
  and boss-sheet scripts read them. Keep while those do.
- Imported by nobody, safe to delete: `boss-redesign/kit/{crystal,lock,puff}.ts`
  and `story/comic/scenery/paint/{evening-light,heights-balloon,heights-planks,heights-rail}.ts`
  (all account 1's).
- Kept alive only by tests: `boss-directions.ts`, `boss-soft-mesh.ts`,
  `art/raid-directions-frames.json`, `art/raid-whole-frames.json`,
  `skins/hero-fashion-preview.ts`.

**Old on purpose:** the "classic" switches for champions, bosses and pets
(`*/in-use.ts`) are a way back in one line. Nothing shows them. Whether to drop
them is the coordinator's call: some new bosses still borrow pieces from the
classic files.

## Under way, so not counted

- Account 1: the arenas of Crabalot (#2277), Inkpurr, Snoozaku, Lumiwick and the
  Storm Twins. Until each lands, its old one also shows on results and on the
  Spire's boss floors (`results/stage/ground.ts:239`); both follow the arena by
  themselves. The posters of B1 do not.
- Account 1: side-view ornaments of six champions and 51 costume ornaments, with
  the portraits, stickers, avatars and title crew that show them.
- The painters of the eight PvP courts and the Spire's seven zones (see C): the
  courts session removes them.
- The rule "One look of a thing, everywhere" in CLAUDE.md: account 1, #2278.
- The first match's training: #2236.
- Crabalot's old stone court in chapter 2's comic: given to another session.
- The Plaza's square in chapters 4, 5 and the finale: `claude/story-plaza-square`.
- Rain and fires of chapters 4 to 7: `claude/story-moving-water-2-0`.
- The premiere, the finale's pages, the bending tails, the Plaza's animals.

## Looked at, and fine

- Lobby, PLAY modes, party, rooms, Raid hall, the seven boss pages
  (first tab), Spire screen, Plaza and its map.
- All eight courts and seven arenas in a fight; the Spire's seven zones.
- Results on all eight courts, seven arenas and seven Spire zones.
- The world map and all eight chapter maps; ten story briefings.
- 22 comic backdrops on their pages, chapters 1 to 7 and the finale.
- Every skill, attack, blessing and rite tile (173), the avatars, app icons, and
  the story's stickers.
- A picture that is missing or late shows a plain color or a silhouette, never
  the old drawing (read in the code for courts, arenas, Spire and bosses).
- No old boss name in the game's words. "Elemental Plaza" is kept on purpose.

## Also looked at (second pass)

Nothing old found in any of these:

- The seven boss pages' Attacks and Guide tabs, and the pictures on their
  Rewards tab (28 pieces; the crab boss's aura has crabs with sandcastles).
- The share card (player card and a 2v2 result) and match history.
- The comic's large painted pictures (249 files, on contact sheets) and the six
  boss silhouettes. Besides A1 and B2, they are one style.
- The Shop (Today, Skins, Sets), all 50 auras, entrances, victories and frames
  on sale, and the level, season, story, party and Spire pieces.

## Not checked

- Skins and pets in the Shop one by one. They are drawn live from today's
  champions and pets by the code, so they can't keep an older drawing.
- The comic's small pictures (props), and its pages one by one.
- README, website and store pictures (outside the game;
  [pictures-2-0.md](pictures-2-0.md) lists those).
