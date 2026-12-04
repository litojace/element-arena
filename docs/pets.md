# Pets

A small companion that trots after your champion in every match, with one
power that can save you in a fight against bots, bosses or the Spire, and
twenty skins each to buy for coins (owner, 3 Dec 2026).

Code:

- Rules and catalogue: `packages/shared/src/pets.ts`.
- Database (sells, charges, checks): `supabase/migrations/20261203100000_pets.sql`.
- Server routes `/api/pets*`: `apps/server/src/accounts.ts`.
- The fighter's pet at join (`arena_my_pet`): `apps/server/src/fighter-appearance.ts`.
- Powers in the fight: `apps/server/src/simulation.ts` (`petPower`, `petAwake`, `dealPetReflects`).
- Art: `apps/client/src/pets/pet-art.ts`.
- In battle: `apps/client/src/pets/pet-follow.ts`, plus `petPowerText` and `ultimateCallout` in `main.ts`.
- The Shop's Pets tab: `apps/client/src/screens/pets-view.ts`, `pet-stage-motion.ts` and `themes/poster/pets.css`.
- In the Plaza: `apps/client/src/plaza/plaza-pets.ts` (drawn by `plaza-scene.ts`); the server reads the pet into the Plaza profile (`apps/server/src/plaza-appearance.ts`).
- On cards: `apps/client/src/pets/pet-badge.ts` (the Plaza's card in `plaza-scene.ts`, your player card in `screens/profile-view.ts`).
- The art painted once per skin for the battle and the Plaza: `apps/client/src/pets/pet-paint.ts`.

## What the owner asked, and what changed

The owner proposed three pets with small in-battle chances:

1. Heal 5% when attacked.
2. Block a hit and reflect it.
3. Block critical hits.

They also proposed timed ownership at several prices, a Pets section in the
Shop, about 20 skins per pet across every rarity, popup text when a power
goes off, a cool ultimate callout that never interrupts, and pets a bit
smaller than the champions. They asked for a review rather than a
literal build. What changed and why:

| Idea                         | Built                                                                                                                | Why                                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heal 5% when attacked        | **Mend** (Sproutling): on a hit, 10% chance to heal 5% of max health, then rests 8 s                                 | The heal stays the owner's 5%. Without a chance and a rest it would fire on every hit; at 15% with a 5 s rest it won Expert duels 7 points more often, twice the other pets. |
| Block and reflect the damage | **Thorns** (Quillpup): on a hit, 6% chance to block it whole and send **30%** back, then rests 12 s                  | A hit blocked and sent back in full swings a duel twice over. At 10% with half sent back it won Expert duels almost 10 points more often, the strongest by far.              |
| Block critical hits          | **Guard** (Shellkin): a heavy blow (10%+ of max health in one hit) has a 30% chance to be **halved**, then rests 6 s | The game has **no critical hits**: every hit deals what its skill says. Guard keeps the idea by answering the blows a critical hit would have been.                          |
| Powers in every fight        | Powers work **only when no enemy is a person** (bots, raid bosses, Spire Echoes)                                     | Every match against people is rated, so a bought chance there would be pay-to-win. Against people the pet is company only, and the Shop says so (`PET_FAIR_NOTE`).           |
| Own a pet for a time         | The **companion is kept for good** once woken; only its **power** runs on time                                       | Losing a pet you dressed in a 4,500-coin skin would feel like a theft. Renting only the power keeps the spend coming back and never takes a look away.                       |

Shared rules for all three powers:

- Only a real hit from an enemy wakes one: at least 2.5% of your max health
  (`PET_RULES.minHit`), so burn ticks, slivers, allies' hits and your own
  never do.
- A power that goes off rests for its cooldown, whatever the chance.
- Pets roll on their own seeded stream (`petSeed`), apart from the arena's
  `random`. A pet never changes what a bot or a boss does, and a replayed
  room repeats.
- Thorns' blocked hit lands no damage, charge, status or push. It is checked
  before Pangrove's armour plates, so a blocked hit breaks none. The share
  sent back lands on the **next tick**, outside the step that dealt the hit.
  Dealing it at once crashed the server when it knocked out a channelling
  breather mid-loop (found by the Expert balance run; test: "Thorns never
  hits back in the middle of a channelled breath").
- A sent-back hit can't wake the attacker's own pet (`petReflecting`).

## How players get them

| What                       | Price                                                       | Kept                    |
| -------------------------- | ----------------------------------------------------------- | ----------------------- |
| Free try, once per species | free, 24 hours of power                                     | the companion, for good |
| 1 day of power             | 120 coins                                                   |                         |
| 7 days of power            | 600 coins (86 a day)                                        |                         |
| 30 days of power           | 1,800 coins (60 a day)                                      |                         |
| A pet skin                 | 300 / 800 / 1,600 / 2,800 / 4,500 coins (Common → Mythical) | for good                |

- Buying time adds to what is left. Power can't be bought more than 120
  days ahead (`PET_MAX_DAYS`), so nobody spends a year of coins by mistake.
  The Shop greys out a plan that would pass it.
- Coins only: no real money, no in-app purchase. A real-money pet offer
  would need the owner first (CLAUDE.md).
- Why these prices: the median player day earned about 310–370 coins
  ([economy-review.md](economy-review.md), 2.2). A day of power is about a
  third of a day's coins; a month is about five days' coins. Pet skins cost
  about 55–60% of a champion skin of the same rarity (`SKIN_PRICES` in
  `shop.ts`), because a pet is the smaller thing on screen.
- The database decides: `arena_pet_try`, `arena_pet_rent`,
  `arena_pet_buy_skin` and `arena_pet_choose` lock the balance, charge,
  and write a ledger row (reason `pet`). Testers (`arena_is_admin`) pay
  nothing, on the record, as with `arena_buy_item`. The game server reads
  `arena_my_pet()` with the player's own token when they join a room. An
  older database without it simply means no pet.
- A plan that runs out mid-session stops at once: the fighter carries its
  `until`, and `petAwake` checks the clock.

## Skins

Each species has a free **Classic** look and **20 skins**: 6 Common,
5 Rare, 4 Epic, 3 Legendary and 2 Mythical (63 looks in all). Each rarity
adds what it promises (`tests/unit/pets.test.ts` checks every skin):

| Rarity    | Adds                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| Common    | its own colours                                                                     |
| Rare      | an accessory made for that species                                                  |
| Epic      | particles (sparkles, hearts, bubbles, leaves, petals, embers, snow, stars or notes) |
| Legendary | a two-colour body, a glow and a trail                                               |
| Mythical  | a shimmer over all of it                                                            |

- Accessories belong to one species each, ten per species
  (`PET_ACCESSORIES`):
  - Sproutling: flower crown, acorn cap, bee wings, lotus crown and more.
  - Quillpup: bandana, goggles, knight helm, headphones, comet crown and more.
  - Shellkin: sailor cap, top hat, scuba mask, coral crown, nebula crown and more.
- Each skin idles in its own motion (bob, hop, float, sway or wiggle).

## In battle

- The pet is one image painted once per skin (`pet-art.ts` → a canvas
  texture) plus a shadow, trotting a little behind and beside its champion,
  just outside the champion's ground ring.
- `PET_SIZE` is 44 world px (the drawn pet about 35 px, some three fifths
  of its champion: "a bit smaller", as asked).
- Skin particles, glows and trails draw through the effects engine
  (`fx-engine.ts`), so the graphics levels thin them like any effect. Low
  graphics and Reduce motion draw none.
- The scene re-reads the pets whenever the snapshot it drew them from
  changes (`petsFor`). A scene restarted between snapshots still shows them.
- **A power goes off:** its word (MEND, THORNS, GUARD) pops over the pet
  in the power's colour, with a ring, then rises and fades in about a
  second. It is shown at most once every 0.4 s per pet, never over the
  champion, and never blocks input.
- **An ultimate:** its name sweeps in over the caster, above the name
  plate, on a band in the caster's colour. It rises and fades after about
  0.8 s, once per 1.5 s per caster.
- With Reduce motion, both show still and leave after about a second.
- `tests/visual/pet-battle.spec.ts` checks:
  - the pet is shown and its size;
  - both popups appear;
  - they are gone within 1.8 s.

## In the Plaza and on cards

The pet you take along follows you around the Plaza and shows on cards
(owner, 4 Dec 2026).

- **Who has which pet:** the game server reads it with `arena_my_pet()`,
  as for a match, when you join the Plaza and whenever your account
  changes. _Take along_ in the Shop therefore shows in the Plaza at once.
  The profile carries only the look (`PlazaProfile.pet`: species and
  skin). A power, or how long it has left, never leaves the server. An
  older server sends none, and an older app ignores it.
- **Following:** it trots a little behind you, on the side you came from,
  and a step nearer the viewer. It eases after you (about 0.15 s to close
  the gap), turns the way it moves, and faces your way once it stands.
  - A teleport (a long jump in position) puts it beside you at once.
  - It keeps out of what is solid as you do (`plazaCollide`): houses,
    trees, the fountain, the stage wall and the pond. At the end of the
    dock it stays on the planks.
- **Drawing:**
  - one picture per skin, painted once and shared with the battle
    (`pet-paint.ts`), plus a shadow;
  - depth-sorted with everyone else;
  - its skin's motion (a bob, a hop, a float, a sway or a wiggle) and a trot
    while it walks;
  - 52 Plaza px, about three fifths of a fighter, as in a match;
  - no particles or glows, so a full Plaza of 40 costs 40 pictures;
  - with Reduce motion it stands still, and still follows.
- **Townsfolk walk pets** to show them off: the Stroller a Sakura Bud
  Sproutling, the Sightseer a Bandit Quillpup, and the Café Regular a
  Captain Shellkin. Only Common and Rare skins
  (`tests/unit/plaza-pets.test.ts`), so the top tiers stay players'.
- **The Plaza's card** (tap someone):
  - On a desktop, the pet has a row under the name: the pet, its rarity
    and kind, and its skin's name, edged in its rarity's colour.
  - On a phone held sideways, a player's card already reaches the foot of
    a 375 px screen, so the pet goes beside their level instead, in one
    line: its picture and its skin's name in its rarity's colour.
- **Your player card:**
  - The same badge sits under your tags.
  - On a phone held sideways the card's column has no height to spare
    (the badge's row shrank your avatar from about 93 px to 57–66 px). So
    the pet stands beside your portrait, feet level with its foot, on a
    floor of its rarity's colour. The badge's words stay for screen
    readers.
  - A friend's card shows no pet yet: their pet would need a new database
    function.
- **Tests:** `tests/visual/plaza-pets.spec.ts` covers 667×375, 844×390,
  852×393 with the Dynamic Island, and 1280×720. It checks:
  - the pet following, on the dock;
  - both cards, with sizes, words never cut, and nothing off the screen or
    under Dash;
  - your avatar's size.

## The Shop's Pets tab

**Shop → Pets** is a tab of its own beside the champion sections.

- On the left, the **stage** shows the chosen pet in the chosen skin, with:
  - its power chip ("Awake · 5d 23h", "Asleep" or "Not adopted yet");
  - the skin's name, rarity and description.
- On the right:
  1. **Three species cards** (art, name, power and status, with "Out" on
     the one following you).
  2. **The power panel:**
     - what the power does;
     - the free try (while unused);
     - the three plans with their prices;
     - the fairness note.
  3. **The skins grid:** 21 tiles, Classic first, then by rarity, with
     "N/21 owned".
- The bar below has one action for the selected skin:
  - **Buy**, with **Earn coins** when short;
  - **Take along**;
  - **Put away**;
  - or a note to wake the pet first.
- Buying a skin asks to confirm, with a "Take it along now" box.
- On phones the cards stack their name under the art, the plans become
  two-line buttons, and "Mythic Hall" shortens to "Mythic" so five tabs
  fit at 667 px.
- **The stage pet fidgets:** about every 5 s, and at once for a newly
  picked skin, it plays its skin's motion once with its glow and
  particles, then rests.
  - It is a timed class (`pet-stage-motion.ts`), as the glint on PLAY,
    not a CSS animation that runs for ever: Poster allows none
    (`tests/unit/ui-theme.test.ts`).
  - It waits while the page is hidden, with Reduce motion and on Low
    graphics.

Tests:

- `tests/visual/pets.spec.ts`:
  - layout at four sizes, from 667×375 to desktop;
  - 44 px targets;
  - the whole try / rent / buy / wear / put-away flow against the fake
    server;
  - the 120-day limit;
  - Reduce motion;
  - fidgets that end.
- `tests/integration/pets.test.ts` and `pet-routes.test.ts` cover the
  database and the routes.

## Balance

Measured with `scripts/balance/pet-edge.ts` (3 Dec):

- Bots play every pairing of the 18 champions, 4 games each (612 duels).
  Sides alternate, and so does which champion carries the pet.
- The edge is **paired**: the same seeded games are played with no pet
  (`none`). It counts games the pet turned into wins, less those it turned
  into losses. Pets roll on their own stream, so a game without a power
  going off plays the same either way.
- `PET_TUNE='{"chance":0.1}'` tries other numbers before changing `pets.ts`.

Expert bot (CLAUDE.md: balance with Expert first):

| Pet               | First numbers                | Edge      | Powers a match | Shipped numbers         | Edge      | Powers a match |
| ----------------- | ---------------------------- | --------- | -------------- | ----------------------- | --------- | -------------- |
| Sproutling (Mend) | 15%, rest 5 s                | +7.2 ±3.5 | 5.0            | 10%, rest 8 s           | +3.1 ±3.4 | 3.5            |
| Quillpup (Thorns) | 10%, rest 8 s, half back     | +9.6 ±3.7 | 3.5            | 6%, rest 12 s, 30% back | +3.8 ±3.4 | 2.3            |
| Shellkin (Guard)  | 30% of heavy blows, rest 6 s | +3.1 ±2.8 | 1.7            | unchanged               | +3.1 ±2.8 | 1.7            |

Hard bot (what players meet), shipped numbers:

| Pet               | Edge       | Powers a match |
| ----------------- | ---------- | -------------- |
| Sproutling (Mend) | +9.2 ±4.1  | 3.4            |
| Quillpup (Thorns) | +10.1 ±4.7 | 2.3            |
| Shellkin (Guard)  | +5.4 ±3.4  | 1.6            |

Hard's duels are closer than Expert's (no champion wins under 26% or over
74% of them), so one power going off flips more of them. The three overlap
within the noise.

So a pet wins about 3–4 more of every 100 duels against the Expert bot and
5–10 more against Hard: a help worth paying for, never a sure win. To turn
one down, change its `chance` or `cooldown` in `pets.ts` and measure again. None of it applies in a match
against a person.
