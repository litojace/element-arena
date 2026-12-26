# Hub redesign: Lobby, Plaza and Journey (handoff)

This folder handed a design prototype over to the real implementation. The
prototype was built and reviewed with the owner in one long design session,
and **it has since been built into the game**: the Lobby, the Plaza and the
Journey to level 100 with the Daily Spark. What is left here is the ported
source the code comments point to, the tuning numbers a unit test reads
(`tests/unit/journey-cosmetics.test.ts`), and the plan with the owner's
decisions.

The prototype also had an Elemental Farm and a second currency, Gold Leaves.
Both were built, then removed from the game in Nov 2026 (migration
`20261119190000_remove_farm_bistro_leaves`, docs/removed-features.md), and
their prototype source, numbers and economy models were deleted from this
folder in Dec 2026. Git history has them.

| Path                        | What it is                                                                                                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`PLAN.md`](PLAN.md)        | The owner's decisions before and while building it, and the order of work.                                                                                               |
| [`NUMBERS.md`](NUMBERS.md)  | The player level curve, level rewards, missions, Daily Spark and season numbers.                                                                                         |
| `prototype/app/*.js, *.css` | Prototype source: `plaza.js` (the Plaza), `progress.js` (Journey and Missions), `icons.js` (the shared icon set) and `art.js` (procedural buildings, trees and animals). |

## What the prototype contained

**Lobby**

- **HUD:** profile with level, the coin wallet and the scene switcher. The
  boxes have fixed sizes, use tabular numbers and keep text optically centred.
- **Missions vs Journey:** Missions are 6 daily tasks (2 easy, 2 medium, 2
  hard), with a bonus for finishing all six and a 7-day streak. Journey is the
  account level (1 to 100) with a level road, plus a monthly season road,
  weekly goals and the Daily Spark (the first 500 XP each day count double).

**Plaza**

- A catwalk stage with an LED wall; a ball pitch with two bot teams playing Orb
  Ball; a dash race track with a timed gate, 3 hurdles and a TOP DASH board;
  photo spots; Volt boba (+30% speed for 30 s); bounce pads in the corners.
- Pigeons, ducks, koi and a cat; the Orb Shower in the first minute of every
  quarter hour; day and night by the clock; a minimap with travel, and a
  joystick on phones.

## Lessons from the prototype that still hold

- **The server owns time.** The prototype read the device clock and saved to
  `localStorage`, so anyone could cheat by changing their clock. Gameplay
  timestamps live on the server, and the client only animates.
- **Every economy change is a validated server call.**
- **Client loops:** clamp frame `dt` to at least 0 (a first frame stamped
  before `enter()` once pushed a walker backwards), and never drive gameplay
  time from frame `dt`: slow phones and hidden tabs drop frames.
- **UI rules the owner asked for:** HUD boxes keep a fixed size and numbers use
  tabular figures; text is centred straight in its box; buttons line up; all
  game text is in English; icons are duotone, each outline a darker shade of
  its own fill (`shade()` in `icons.js`); phone landscape never overlaps.
