# Hub redesign: implementation plan and decisions

> **The Farm, the Bistro and Gold Leaves were removed in Nov 2026**
> (migration `20261119190000_remove_farm_bistro_leaves`), and their parts of
> this plan with them (Dec 2026; git history has them). What is left is the
> Lobby, the Plaza and the Journey.

The design handoff (README, NUMBERS, prototype) is in this folder via pull
request #5. This file records what the owner decided before implementation
started, and the order of work. Update it when a decision changes.

## Facts found when mapping the prototype to the code (2 Nov 2026)

- There is no Lobby screen yet. After login the player is in the walkable town
  (Phaser, 3200×2000). Play and Fighters are drawers; Shop, Missions, Journey
  and Friends open in `#dialog`.
- Live already allows 5 free mission changes a day (migration 026), the same
  as the prototype. The handoff README's "live has 3" is out of date.
- The game already has one server day: `arena_today()` is the Pacific date
  (`America/Los_Angeles`). Missions, Today's Picks, daily coin caps, season
  months and Monday weeks all follow it.
- The client never calls Supabase for data. It calls the game server
  (`/api/*`), which calls the RPC with the player's own token (`auth.uid()`),
  or with the service role for match and raid results.
- "Raid of the day" (shown on the prototype Lobby) was retired in migration 028.

## Decisions

| #   | Question                   | Decision                                                                                                                                                                                                                                       |
| --- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Time zone for clock events | One server time. Daily, weekly and monthly resets stay on the Pacific day (`arena_today()`). Short cycles (the Orb Shower every 15 min) use UTC boundaries. The UI shows countdowns. Plaza day/night follows the device clock (cosmetic).      |
| 2   | Free mission changes       | Keep 5 (already live).                                                                                                                                                                                                                         |
| 6   | Lobby                      | Build the one-screen Lobby from the prototype as the screen after login. The walkable world becomes the Plaza tab.                                                                                                                             |
| 7   | Party and fitting room     | Party before a room: its own pull request right after the Lobby. The merged Shop + Wardrobe fitting room: not now.                                                                                                                             |
| 8   | Plaza                      | **A new Plaza map from the prototype** (2700×1700: stage and LED wall, ball pitch, dash track, photo spot, Volt boba, bounce pads), not additions to the current town. (The first answer was "add to the current town"; the owner changed it.) |
| 10  | Level 55–100 cosmetics     | Phase 1 ships the levels, coins and titles. The cosmetics come in a later art pull request and are granted to anyone already past those levels.                                                                                                |
| 11  | Claim buttons              | Keep automatic payouts (missions, weekly goals, levels, tiers). Only the look changes.                                                                                                                                                         |

Defaults accepted with these answers:

- The 30-tier season starts with the month after migration 035 runs (planned
  1 Dec 2026, Pacific). The month in progress keeps 20 × 400.
- The Daily Spark applies to every XP source, and the doubled XP also counts
  for the season (as in the prototype).
- Migrations: the owner asked (2 Nov 2026) for them to be applied to the
  production Supabase project as part of the work. Each migration is applied
  after its pull request merges, then checked with read-only queries.
- The Lobby's "Raid of the day" card becomes a Raid Hall card.
- Numbers missing from NUMBERS.md (Plaza quest rewards) come from the
  prototype source and live in shared constants in `packages/shared`.

## Level 55–100 cosmetics (decision 10), done (3 Nov 2026)

Migration 051. Prism frame (Lv 55), Nova entrance (65), Starlit colors (70),
Solar aura (80), Eclipse finale (85), Prismatic laurel (95) and, with the
Element Master title, the Element Master frame (100). NUMBERS.md calls the
last one "prismatic frame"; it is named after the title so it can't be
mistaken for the Lv 55 Prism frame. All seven are Mythical (the Lv 10–45
pieces are Rare to Legendary) and have their own art instead of the shared
journey ring and falling stars. `arena_add_xp` grants them on the way up and
also hands back any level cosmetic a player is missing whenever it saves XP;
the migration backfilled everyone already past those levels (on 3 Nov 2026
nobody was: the highest level in production was 29).

The same pull request fixed two things that kept every Journey reward from
being worn: the Journey dialog's Equip button called a route that only takes
the first two boss rewards, and the server's appearance route didn't know
Journey items. The Wardrobe now lists owned Journey rewards too.

## The new Plaza: decisions made while building it (2 Nov 2026)

These numbers are not in NUMBERS.md or the economy model; they are mine and
open to change.

- **Orb Shower:** orbs are spawned and caught by server positions, and count
  for the Plaza quest that asks for them. (The prototype paid Gold Leaves,
  which went with the Farm.)
- **Runway cheers:** the prototype's fans were bots. Here the server counts a
  cheer every 0.6 s you stand on the runway, plus each ❤️ 🔥 👏 emote from
  another player within 750 px. "15 cheers" takes about 9 s alone.
- **Ball pitch:** four server bots per Plaza copy (two a side) play Orb Ball
  with the prototype's brain while anyone is in that copy; a goal counts for
  your quest when you touched the ball last.
- **TOP DASH:** each player's best lap of the (Pacific, Monday) week. Laps are
  timed from server positions; leaving the lane cancels a lap.
- **Quests** are paid automatically (decision 11), not with Claim buttons.
- **Old town:** removed (3 Nov 2026) now that the Plaza is live: its client
  code, art, styles, server world and `town-*` socket events, shared layout
  and tests are gone. What the Plaza reused stays under Plaza names
  (`PlazaAppearance` on the server, `plazaOutfitKey` on the client). The
  presence value `"town"` stays on the wire (clients show it as "In the
  Plaza"). Tapping a player in the Plaza shows their card with Add friend and
  Invite to party, in place of the town's Nearby players panel.
- **The photo album (decided 3 Nov 2026): on the device, not the server.**
  "Save to album" on the polaroid keeps the photo in this browser's
  IndexedDB (`apps/client/src/plaza/plaza-album.ts`): the newest 30, and a
  31st pushes out the oldest (the toast says so). The Album button in the
  Plaza opens a fixed grid of 30 slots; an open photo can be saved as a
  picture or deleted. Nothing goes to the game server or Supabase. Why: the
  photos show other players and their names, and keeping them on the server
  raises storage cost, retention and privacy questions (who may see a photo
  of you, deleting on request) that are the owner's to answer. What this
  costs: the album belongs to one browser (an iPhone home-screen app has its
  own), is not synced or backed up, and is gone if site data is cleared or
  the browser evicts it for space; the album says "Saved on this device
  only". Moving it to the server later needs the owner's decision first.
- Treats came with the farm systems (049) and stayed in the Plaza.
- **Night lights (4 Nov 2026):** the runway's spotlights hang from the
  truss in front of the LED screen, so their beams are drawn over it (the
  screen used to cut them off). More LED strings: a garland on the truss and
  lights round its legs, festoons from the square down the south path and
  out along the east path, and bulbs on the Photo Spot and south gate arches
  and the stage's edge. At night every bulb glows and twinkles (Low graphics
  drops the glow, reduced motion the twinkle), and the night is a little
  lighter than before. Whoever stands in front of a bulb of the stage or
  the runway covers it (`plaza-bulb-cover.ts`, 26 Dec).
- **Any screen shape (4 Nov 2026):** the Plaza fills the screen
  on ultrawide monitors, tall windows and phones alike. The Plaza zooms in
  when the screen is wider or taller than its 2700 × 1700 map, and its camera
  stops at the map's edge (it used to show a 40 px strip below the map).

### Line weights (owner, 6 Dec)

- **Trees and bushes at 0.6, the dens' pen.** Every tree canopy's and
  bush's dark rim, a pine's outline and a trunk's outline are drawn at
  `TREE_LINE` (0.6) of their old widths (`apps/client/src/hub-art/tree-line.ts`,
  applied in `hub-art/gfx.ts` `canopy()`, `bush()`, `pine()` and
  `trunk()`), and the grey boulders on the grass (`rock()`; owner: "viền
  đá luôn"). The path cobbles and the pond's bank stones have no dark
  outline, only a slightly darker shaded side, so they stay. The owner saw 1.0, 0.8, 0.6 and 0.5 side by side (#1007) and
  chose 0.6: "làm cho mấy bụi cây luôn".
- The rims are filled discs a little bigger than each leaf ball, not
  strokes: draw a new tree or bush rim as `r + rim(<old offset>)`, an
  outline stroke as `rim(<old width>)`. `tests/unit/tree-line.test.ts`
  draws the real sprites and measures them.
- **Everything else keeps its width** (the dock, lamps, benches, houses,
  the fountain): thinning those made no visible difference, and the
  owner's rule is "nếu không có khác biệt thì đừng sửa gì". Leaf
  highlights, the scallops inside a canopy and bark marks keep theirs too.
- Only the Plaza draws these sprites (its scene and the countryside round
  it, `plaza-surround-art.ts`); the Lobby dens are SVG with their own pen
  (`lobby-dens/kit.ts` `INK_LINE`), and Inkpurr's raid art uses other GFX
  pieces.

## Phases

Each phase: branch from `main`, pull request into `main`. Before every push:
`npm run typecheck`, `npm run test`, `npm run build`; phases with UI also run
`npm run test:visual`.

1. **Journey and Missions numbers** (migration 035). Levels 1–100, 100 coins a
   level from Lv 50, titles at 60/75/90/100, the Daily Spark, season rules by
   month (30 × 1,200 from the next month), a one-time backfill for saved XP
   past Lv 50, and the Adventure dialog and result card for all of it.
2. **Lobby and HUD.** The Lobby as the screen after login; fixed-size HUD
   boxes with tabular numbers; the Lobby / Plaza switcher; Full screen in
   Settings; Missions and Journey as Lobby drawers; an alignment pass on Shop
   and Wardrobe. Then party before a room (server).
3. **The new Plaza.** The prototype's Plaza map (shared layout, server
   movement with dash and bounce pads, client art from `art.js`); then its
   features: Orb Shower scheduled and checked on the server, "Plaza today"
   quests, Volt boba, TOP DASH, the ball pitch.

The Farm's phases (4 to 6) went with the Farm.
