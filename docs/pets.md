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
- Art: `apps/client/src/pets/pet-art.ts`. Lines are drawn at the usual widths (a 2-unit outline) and thinned to 0.8 in `petLayers` ([art-line-weight.md](art-line-weight.md)).
- In battle: `apps/client/src/pets/pet-follow.ts`, plus `petPowerText` in `main.ts` and the ultimate's name in `apps/client/src/battle/ult-name/`.
- In the pick room: `pickPets` in `main.ts`, `petRow` in `apps/client/src/screens/pick-room-view.ts` (below, "In the pick room").
- The Shop's Pets tab and My Pets: `apps/client/src/screens/pets-view.ts` (wired in `fitting-room.ts`), `pet-stage-motion.ts`, `pet-stage-rig.ts` and `themes/poster/pets.css`.
- Flying or walking, and the size of a following pet: `apps/client/src/pets/pet-gait.ts`.
- In the Plaza: `apps/client/src/plaza/plaza-pets.ts` (drawn by `plaza-scene.ts`); the server reads the pet into the Plaza profile (`apps/server/src/plaza-appearance.ts`).
- On the Plaza's card: `apps/client/src/pets/pet-badge.ts` (drawn by `plaza-scene.ts`).
- In the Lobby, beside your fighter: `apps/client/src/pets/lobby-pet.ts` and `themes/poster/lobby-pet.css`.
- The art painted once per skin for the battle and the Plaza: `apps/client/src/pets/pet-paint.ts` (whole, and part by part: `paintPetParts`).
- Moving part by part, like a fighter: `apps/client/src/pets/pet-rig.ts` (the art's parts: `petLayers` in `pet-art.ts`).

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

## Bots bring pets too

The owner, 4 Dec 2026: "nếu vậy ko công bằng cho bot AI rồi, cho phép bot
AI tự có pet nếu người chơi vào đấu có đem theo pet đi" (that isn't fair to
the bots: let a bot have a pet when the player brings one).

- While a person's pet power is awake in a match (no enemy of theirs is a
  person), **every bot in the match** has a pet of the **same species**,
  its power awake (`Arena.syncBotPets` in `simulation.ts`). Allies too: in
  a 2v2 with a bot partner against two bots, each side has two pets.
- Same species, so the same power: the fight stays even, as the owner
  asked. With several people, the bots take their species in turn.
- Its look is one of the species' 21 (Classic and the 20 skins), picked
  from the bot's id (`botPetLoadout` in `pets.ts`), never the person's own
  skin, so the two pets can be told apart. A bot in a Mythical skin also
  shows players what the Shop has.
- A pet without power (asleep, or company only against people) brings
  none: a bot's pet would only be more drawing for older phones.
- It follows the person's pet every tick: read after joining, a plan that
  ends mid-match, a species changed. When no person's power is awake, the
  bots' pets go.
- **Not in raids or the Spire** (`RaidArena.botPets = false`): a raid's
  bots are stand-ins for players who dropped (they keep their own pet), and
  the Spire's are its Echoes. A pet there still answers the bosses alone.
- It changes no pet it did not give: the balance runs set bots' pets
  themselves.
- Bot pets draw and pop like any pet: the client draws every fighter's pet
  in the snapshot (`syncPets` in `main.ts`).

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
| Common    | its own colours (Mossy and Moss Stone also wear the moss they're named for)         |
| Rare      | an accessory made for that species                                                  |
| Epic      | particles (sparkles, hearts, bubbles, leaves, petals, embers, snow, stars or notes) |
| Legendary | a two-colour body, a glow and a trail                                               |
| Mythical  | a shimmer over all of it                                                            |

- **Tiny Climber** (floor 20 of the Spire, Epic, never sold) is one look for
  all three: a felt hat, a canvas pack and a coil of rope bigger than the pet,
  each cut to the species' measures (`apps/client/src/pets/tiny-climber.ts`,
  `packages/shared/src/spire-pet-skins.ts`).
- Accessories belong to one species each, ten per species
  (`PET_ACCESSORIES`):
  - Sproutling: flower crown, acorn cap, bee wings, lotus crown and more.
  - Quillpup: bandana, goggles, knight helm, headphones, comet crown and more.
  - Shellkin: sailor cap, top hat, scuba mask, coral crown, nebula crown and more.
- Each skin idles in its own motion (bob, hop, float, sway or wiggle).
  "float" (Legendary and Mythical) no longer holds a pet up for good: see
  "Flying or walking" below.
- **Eyes** (owner, 4 Dec 2026: some skins' white eyes looked scary): no
  eye is ever a blank white. Each has a dark pupil and an iris round it in
  a soft gradient, a dark rim and two white sparkles (`eyeInk` in
  `pet-art.ts`). A pale eye colour (a pale gold) gets a near-black pupil
  and keeps its colour as the iris; a near-white one takes the skin's
  accent as its iris instead; a dark one keeps its colour as the pupil
  with a lighter, blue-tinted iris.

## Flying or walking (5 Dec 2026)

The owner, 5 Dec: "cả 3 pet là bay lơ lửng hay đi dưới đất? ... cho
sproutling với quillpup bay được lúc di chuyển, xong đáp xuống khi tướng
ngưng đi. còn shellkin thì cho đi bộ dưới đất". All three looked as if
they flew: a "float" skin hung 7 px up even standing, and the idle bob
lifted every pet a pixel or two off its shadow.

- **By species, not by skin** (`PETS[species].flies` in
  `packages/shared/src/pets.ts`, `pet-gait.ts`):
  - **Sproutling flies, all the time** (owner, 6 Dec: "cho nó bay hẳn luôn
    với cử động riêng hợp với năng lực bay"). It hovers about 5 px up
    (`PET_FLIGHT.hoverHeight`, ×0.85) even while its person stands, with a
    slow bob, its leafy arms beating slowly and wide like little wings and
    a gentle sway; while they go it rises to about 7 px, beating fast and
    leaning into it. From the front and from behind its arms stay behind its
    body whatever it does (standing, walking, flying, a cheer or a hop), so
    only the leaf past its outline shows (owner, 7 Dec: "góc nhìn thẳng vẫn
    bị lỗi lộ hai tay kìa, giấu phía sau body đi", then "mọi hành động của
    sprout thì nên giữ 2 tay phía sau body của nó nha, góc nhìn trước và
    sau"; `partsInOrder`). Raised side wings (#1030) looked like both arms held
    up high ("dơ hai tay lên bay cao quá rồi, làm như lúc ban đầu"), so the
    beat is the first one again. It never lands, so it never squashes on landing. Until
    6 Dec it flew only while its person moved and landed when they stopped.
  - **Quillpup walks** (owner, 6 Dec: "hồi bữa t bảo cho pet nhím bay, thôi
    giờ cho nó chạy ở dưới như rùa đi, vì nhím sao mà bay đc"). It flew
    for a day, its ears beating like wings; now it trots on the ground as
    Shellkin does, its shadow right under its feet, in the Plaza, matches
    and the Shop's stage (no flight act there).
  - **Shellkin walks**, always: feet stepping in time, its shadow under it.
- **Legendary and Mythical "float" skins:** a flier in one hovers and flies
  a little higher (about 7 and 9 px against 5 and 7). A walker in one stands
  on the ground: a floating tortoise read wrong. Its rarity still shows in
  its glow, trail and shimmer.
- **A walker standing**, moving part by part, has no lift at all: its body
  breathes and bobs by itself and its feet stay on its shadow.
- **Its shadow stays on the ground** under it, smaller and fainter the
  higher it is (`petShade`, every place); on the Shop's stage drawn as one
  picture, its figure floats 11 units up and its shadow is three-quarters
  size (`.pet-flies`). The Lobby's extra shrink for fliers
  (`.lobby-pet-shadow[data-flies]`, 0.4 of the box) went on 17 Dec: its
  hover already shrinks it, as everywhere.
- **With Reduce motion** a flier hovers at its fixed height, without its
  bob; a walker stays on the ground.
- **Everywhere:** the Lobby, the Plaza, matches and the Shop's stage. The
  pick-room badge is a still picture.

### Each species' own moves (6 Dec 2026)

The owner: "cho 2 con kia bộ cử động/hành động riêng luôn nha". Each
species has its own walk, idle moves, tap reaction and power moment
(`PET_MOVES` in `pet-rig.ts`), the same in the Lobby, the Plaza, matches and
the Shop's stage:

| Species    | Walk                                                       | Idle                                                    | Tap                                              | Power                  |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------ | ---------------------- |
| Sproutling | flies: a slow flutter hovering, fast flying                | looks about, wags its sprout, stretches, flutters       | a hop, a cheer or a giggle                       | Mend: a cheer (a jump) |
| Quillpup   | a scurry (a stride every 1.15 lengths), quills ruffling    | noses about, ruffles its quills, stretches              | curls into a spiky ball, shakes it off or sniffs | Thorns: the spiky ball |
| Shellkin   | a slow plod (a stride every 2.4 lengths), its head bobbing | looks about, pulls its head in and peeks out, stretches | tucks into its shell, a happy hug or a sniff     | Guard: into its shell  |

- New tricks: `curl` (head and paws in, ears flat, eyes shut, quills up
  all round, a rock), `shake` (a shake-off, nose to tail, dying away) and
  `tuck` (head and legs into the shell, a moment there, then a peek out).
  New idle moves: `nose`, `ruffle` and `flutter`.
- A tap goes through its species' tap moves in turn, never a spin: the
  Plaza's tap, the Lobby's (a tap on your fighter: its tap move; the fourth
  tap its power move).
- Its moves while it waits (the Lobby's every 10 to 16 s) are its species'
  `show` list.
- **On the Shop's and Pets tab's stage it only says hello** (owner, 7 Dec:
  "ko cần show tất cả hành động của pet ở trong shop/pet của bạn đâu, chỉ
  cần 1 hành động chào của riêng từng pet lúc bấm chọn là đc rồi"): picked,
  it plays its species' `greet` once (Sproutling a cheer, a leap with its
  leaves up; Quillpup a bouncy hop; Shellkin a happy bounce, eyes shut in a smile), then only breathes,
  blinks and looks about. A tap on the stage, or on its tile again, says
  hello again.
- In a match its power going off plays its power move: Sproutling still
  jumps; Quillpup curls and Shellkin tucks in place.
- With Reduce motion a match, the Plaza and the Lobby keep their still
  poses (no tricks), as before.
- **A Mythical keeps its aura, still** (owner's rules of 22 Dec): with Reduce
  motion or at Low, in the Lobby, on the Shop's and My Pets stage and in the
  Plaza, its ring and head sprites are drawn at one moment
  (`pets/mythic-still.ts`; the stage's canvas: `screens/pet-stage-still.ts`).
- **Size** (owner, 5 Dec: "giảm kích cỡ pet đi theo tướng xuống 1 tí xíu để
  tiết kiệm space"; option C of four): a following pet is 85% of its old
  size (`PET_FOLLOW_SCALE`): 44 px in the Plaza (was 52) and 37 px in a match
  (was 44). Its shadow, flight and steps scale with it. The Shop's stage
  keeps its own size (next).
- **Size on the Shop's and My Pets stage** (owner, 1 Jan 2027: "t thấy trên
  mobile size hơi to"): one rule for every pet and skin, no number per pet.
  The pet's box is 0.42 of the width a fighter is drawn in on the same stage
  (0.37 on a phone, whose camera stands further back; `--fit-host-w` in
  `screens/fitting-room.css`, `.pet-stage-pet` in `themes/poster/pets.css`), so a pet's body is about 60% of a champion's
  height and the tallest (the World Seed with its tree) stays shorter than
  one. Its ring shrinks with it and lies where the fighter's does.
  `tests/visual/pet-stage-size.spec.ts` measures every pet and skin on three
  phones.
- **Shellkin's shadow** is its shell's on the floor, the same everywhere
  a pet stands (owner, 5 Dec: the Lobby's "B4", then "dùng chung cho
  tiện" for the Plaza, the Shop and matches). It is a little wider than the
  shell: 90 of the box's 100 from the front, 1.2 times the shell's foot in
  each view (`SHELLKIN_SHADOW` in `pet-art.ts`, which shifts it back under
  the shell from the side). It is 4 wide to 1 deep everywhere
  (`SHELLKIN_SHADOW_ASPECT`), its own depth rather than each place's
  ground depth: a match's ground is seen nearly from above, and a shadow
  that deep rose behind the shell, over its top. Its feet stand inside it, and its front
  edge reaches 5 units past them (`SHELLKIN_SHADOW_FRONT`), so the shell
  reads as shading the floor round it. Sproutling's and
  Quillpup's shadows keep their old size, now in the art's units so they
  scale with the pet.
- **One shape, every place** (owner, 17 Dec: the turtle's shadow "cho
  thống nhất"): `petShadowShape` in `pet-art.ts` is the shadow's middle and
  size in a view, in art units. The svg, the Shop and Pets stage, a
  Mythic's ground circle and the Lobby draw it; the Plaza and a match draw a
  Shellkin's from `petShadowSpan` and the others' at their ground's depth.
  The Lobby's is a page element in the fighters' ink (`--lobby-shadow-ink`,
  a crisp ellipse) sized by `pets/lobby-pet-shadow.ts`. It used to be
  `--lobby-shadow`'s core, 55% of its box, and when the fighters' lighter
  rim went (7 Dec) a Shellkin's Lobby shadow shrank to 52 units under its
  75-unit shell, the others' to 30 (`tests/visual/lobby-pet-shadow.spec.ts`
  measures what is drawn).
- **Tests:** `tests/unit/pet-gait.test.ts`, and in
  `tests/visual/plaza-pets.spec.ts` "fliers fly while you walk and land
  when you stop; a Shellkin walks" at the four sizes.

## Sharp, on its shadow, with its effects (6 Dec 2026)

The owner's notes of 6 Dec, all four places (the Lobby, the Plaza, the
Shop and matches):

- **Sproutling stands on its shadow.** Its drawing's feet ended at 89.5,
  2.5 units over the ground (92), so it floated over its shadow everywhere;
  Quillpup's end at 93.25 and Shellkin's at 91.5. `PET_STAND_DROP`
  (`pet-art.ts`) moves Sproutling's drawing down 2.5 units, and its
  skeleton with it (`pet-rig.ts` `skeletonFor`), so its joints stay where
  they were on it. It still flies while its person moves (above).
- **Painted as finely as it shows** (the owner: low resolution, outlines
  jagged). Every pet was painted at 1.6 px a unit (160 px for its box), and
  the Lobby's and the Shop's pets were stretched over 2.6 to 7.5 device
  pixels a unit on a 3× phone. `pet-paint.ts` now paints at 1.6, 2.4, 3.2,
  4.8 or 6.4 px a unit (`petPaintRes`), and each place asks for what it
  shows:
  - the Shop's stage: its canvas at the screen's ratio (up to 3×, was 2×);
  - the Lobby: its canvas (up to 480 px), painted again finer if it grows;
  - the Plaza: 2.4 on a sharp screen, as fine as its fighters' pictures
    (`spriteScale`);
  - matches: 1.6, as before. A pet there is about 37 world px, and finer
    textures would only cost memory.
    A fine paint is cut a view at a time, so it never holds one huge sheet.
- **A tap hops, never spins**: the Plaza's taps no longer include a spin,
  and the Shop's stage no longer turns its pet to its sides.
- **Effects everywhere.** A skin's glow (Legendary and up; a Mythical's
  turns between its body's two colours) and particles (Epic and up) showed
  only on the Shop's svg. `pet-fx.ts` paints them once per skin into small
  pictures and draws them on the Lobby's and the Plaza's canvases: the glow
  behind the pet, the particles rising round it one after another as in
  the Shop, a little larger over a lit floor. With Reduce motion or as one
  picture (Low graphics, a far crowd) they stand still: the glow steady,
  each particle at its spot. Matches already draw theirs through the
  effects engine (below). The pick-room badge is another session's work.
- **Tests:** `tests/unit/pet-polish.test.ts`, and in
  `tests/visual/pets.spec.ts` "every pet's feet reach the ground in every
  view" (every skin and view between 91 and 94: it failed on Sproutling at
  89.5 before) and "the stage's pet is painted as finely as a 3× phone shows
  it".

## In battle

- The pet trots a little behind and beside its champion, just outside the
  champion's ground ring, with a shadow.
- **It faces the way it goes** (below, "Three views"): its back trotting
  up the screen, its side across, its face down. Standing, it faces the
  way its champion does (up: its back; down: its face; across: its side,
  mirrored), turning at most once every 0.12 s so a diagonal never
  flickers.
- **It moves part by part**, as in the Plaza (below, "Moving like a
  fighter"): one image per part, each part's texture painted once per skin
  while the room fills (`preparePets`, never mid-fight) and placed by its
  joint's matrix every frame. Its feet step as fast as it really goes,
  and it breathes, blinks and wags while its champion stands. When its
  power goes off, it cheers with its arms up.
  - The motion costs about 4 µs a pet a frame (measured in Node, 4 Dec),
    and nine small images instead of one.
  - At Low graphics (the battle's decorations thinned), with Reduce
    motion, and while it is faded (stealth, its champion down) it is the
    one picture (`pet-art.ts` → a canvas texture) with its skin's motion.
- `PET_SIZE` is 44 world px (the drawn pet about 35 px, some three fifths
  of its champion: "a bit smaller", as asked).
- Skin particles, glows and trails draw through the effects engine
  (`fx-engine.ts`), so the graphics levels thin them like any effect. At Low
  your own pet keeps its glow and a Mythical its aura, the others' go
  (`battle/own-first.ts`); with Reduce motion every pet keeps them, still.
  Loose particles are drawn at neither.
- The scene re-reads the pets whenever the snapshot it drew them from
  changes (`petsFor`). A scene restarted between snapshots still shows them.
- **A power goes off:** its word (MEND, THORNS, GUARD) pops over the pet
  in the power's colour, with a ring, then rises and fades in about a
  second. It is shown at most once every 0.4 s per pet, never over the
  champion, and never blocks input.
- **An ultimate:** its name lands over the caster, clear of every plate, and
  fades after about a second, once per 1.5 s per caster
  ([docs/ultimate-moment.md](ultimate-moment.md), "The name's lettering").
- With Reduce motion, both show still and leave after about a second.
- **Its side takes a round** (owner, 4 Dec 2026: "cho pet trong trận cũng
  làm trò khi thắng nha"; then "lúc thắng cả trận màn hình kết quả che hết
  thì ko cần ... chỉ lúc giữa mỗi trận nhỏ thôi"): over the break before
  the next round, as its champion strikes its victory pose (the same
  `victory` in `main.ts`, in `intermission` only). The pet stops
  wandering, turns to face you at its champion's heel and runs its victory
  routine until the next round (`PET_VICTORY`): a cheer, a spin, a hop, a
  cheer and a dance, over and over. A cheer or a spin throws a few sparks
  of its colours through the effects engine (none at Low or with Reduce
  motion; with Reduce motion it stays still). Not the match's win: the
  results sheet covers the arena at once.
- `tests/visual/pet-battle.spec.ts` checks:
  - the pet is shown, in parts, and its size;
  - its parts move while it stands;
  - both popups appear;
  - they are gone within 1.8 s.

## In the pick room (6 Dec 2026)

The owner, 6 Dec: "a small icon while picking a champion, right before a
match" that shows whether you bring a pet, then "redesign the area with
the player's avatar, name, picked champion and pet to be roomier".

- **Where:** each player has a card in the pick room's side columns
  (`screens/pick-room-view.ts`, "player cards" in `themes/poster/pick-room.css`).
  On your side, a player who brings a pet has a **pet row** on their card:
  its face (cut to the face, `PET_FACE` in `main.ts`) in a ring of its
  skin's rarity (`--r-*`), its skin's name and its power's state. A 2v2
  teammate's shows the same way. Another side's never shows (their picks
  are hidden too).
- **Its power, at a glance:** a green dot and the words "Power on" in
  `--tx-ok` when its power works in this match: powered (`pet.power`, its
  plan not run out) and no person on the other side (`Arena.petAwake`).
  Empty enemy seats count as bots, since the match fills them with bots.
  Otherwise "Just vibes" (people across) or "Power asleep" in dim words.
- **A tap** on the row opens a note: name and species, state, its power in
  the Shop's words, and why (bots bring the same kind of pet; powers nap
  against people; wake it in Shop → Pets). On a phone the note floats
  beside your column, over the stage, so every card and pet row stays in
  sight. A tap on the note or the row puts it away. Informational only:
  changing your pet stays in the Shop.
- **No pet: no row.** An empty slot would be one more control beside the
  champion choice (CLAUDE.md rule 6). When a teammate brings one and you
  don't, your card keeps the row's room empty (nothing drawn), so the
  column's cards and pictures line up. A pet's name and state wrap rather
  than end in "…"; on a phone every pick of a column is held to the
  smallest (`fitPickCards` in `main.ts`), so a card whose words take two
  lines keeps the same pick as its neighbours.
- **Host and portrait off the pick** (owner, 6 Dec: "cái huy hiệu trưởng
  phòng thiết kế nó thành 1 icon ko có ô bao bọc và nằm ở góc trái trên
  cùng ô panel"): the host's crown is a bare gold icon (no block), before
  the name on a side-by-side card and in the card's top-left corner on a
  phone, where the player's portrait sits in the top-right one; the pick
  in between reads whole.
- **No player titles** (owner, 6 Dec: "ko cần danh hiệu người chơi trong
  phòng chọn tướng đâu", no player titles in the pick room): the card
  shows none; the room is for the champion and the pet.
- **Data:** the room's own snapshot (`players[].pet`, read by the server at
  join with `arena_my_pet`), not the party's, so a matchmade teammate's pet
  shows too. The server reads it just after you join, so the menu's redraw
  key carries each player's pet (`main.ts`), or it would never appear.
- **Art:** a still `petSvg` from `pets/pet-art.ts`, imported on demand in
  the pick room (the battle kit's chunk loads the same module), never
  during a fight.
- Code: `pickPets` in `main.ts`, `petRow` and `petNote` in
  `screens/pick-room-view.ts`, `.pr-pet*` in `themes/poster/pick-room.css`.
  Test: `tests/visual/pick-room-pet.spec.ts`.

## In the Lobby

The pet you take along stands with your fighter in the Lobby (owner, 5 Dec
2026: "pet vô lobby đứng với tướng luôn ... canh chỉnh vị trí + personal
space cho tướng"), so a glance says which pet comes into the match.

- **Who:** the pet you take along (`PetState.active`, woken once), in the
  skin it wears: `accountsUI.companion`, loaded with your profile at login
  (`/api/pets`) and changed at once by _Take along_ or _Put away_ in the
  Shop. Like a match (`arena_my_pet`), it shows whether or not its power is
  awake: the companion is kept for good, only the power runs out.
- **Friends' pets too** (owner, 5 Dec: "làm luôn pet của bạn bè trong
  party, kiểu ảnh 2"): every party member's pet stands beside them on
  everyone's stage. The game server reads it from the member's own account
  (`arena_my_pet`, in `loadPartyAppearance`, with their skins and den) and
  sends only its look (`members[].pet`: species and skin), never its power
  or time. _Take along_ and _Put away_ reach the party at once (the pet
  routes ask the server to read the player again). In someone else's
  party, their leader stands in the middle with their pet, and yours stands
  by your seat. An older app ignores the field.
- **Where** (`themes/poster/lobby-pet.css`): on your fighter's left, level
  with it (owner, 15 Dec: "Pet ngang hàng"). Its feet are on the fighter's
  ground line (93% down the figure, where the fighter's shadow lies), its
  middle 9% of the figure outside the figure's left edge, clear of the
  fighter's body; its box 40% of the fighter's (it draws about a third of
  the fighter's height). This replaces the first place (owner, 5 Dec: "đứng
  sát sát vô tướng xíu để tiết kiệm space": a step behind the fighter,
  drawn under its edge). Alone, it stands in the room the left seat leaves;
  the INVITE keeps the right. With friends the row takes 0.3 of a fighter
  more on the left of everyone with a pet (`--pet-room`, times `--pets`, set
  by `lobby-screen.ts`), everyone a little smaller; a member without one
  keeps the row as it was beside them. It was 0.18 while the pets stood
  0.12 of a fighter closer in.
- **In front of the fighter's canvas** (owner, 15 Dec: "vòng nằm sau pet"):
  the pet's canvas lies over its fighter's, so nothing that canvas draws (a
  Mythic's halo, a ring on the ground, a glow, a move's effects) ever
  covers the pet, and the stage does no work for it. A friend's pet sorts
  against that friend's canvas the same way. The pet's shadow stays on the
  floor, under the fighter. Before, the pet's canvas lay under the
  fighter's and the stage cut the pet's shape out of what it drew behind
  the fighter, every frame ([network-performance.md](network-performance.md),
  section 29).
- **Moving** (`pets/lobby-pet.ts`): in one spot, never wandering (owner,
  5 Dec: "đừng cho nó chạy lung tung, chỉ cần đứng 1 chỗ lâu lâu làm mấy
  hành động"). Part by part as in the Plaza: it faces straight ahead, as
  its champion does (owner, 5 Dec: "nhìn hướng thẳng phía trước ... chứ ko
  phải 3/4"), breathes, blinks, looks about, and (after settling in for its
  first 12–16 s) every 10–16 s does one
  small trick where it stands (a hop, a giggle, a heart or a cheer). Every pet stands on the floor
  there, a floating skin too: pets fly only on the move, and land when
  their champion stands. A tap on your fighter makes it hop (a cheer after
  four taps).
- **Its shadow** is the same as its champion's (owner, 5 Dec, the
  fighter's shadow in the Lobby): a flat ellipse, 5 wide to 1 tall, under
  its feet, painted with the Lobby's `--lobby-shadow-ink`
  (`themes/poster/lobby.css`), so whatever kind of shadow the fighters
  wear, the pets wear too. Sized to the pet. A Shellkin's is its shell's
  on the floor (owner, 5 Dec: "đúng với vật lý học hơn", option B moved
  forward, "B4"): 90 of its 100 art units wide (the shell is 78), 4:1, its
  feet inside it and its front edge 6 units in front of them.
- **Cheap:** one canvas the size of the pet, about nine images a frame,
  stopped while a screen covers the Lobby. Measured in the cloud
  container's Chromium (844×390, 5 s): about 7 ms more script a second
  (0.12 ms a frame), the frame rate unchanged at 60. With Reduce motion or
  at Low graphics it is one still picture, drawn once, facing ahead.
- **Tests:** `tests/visual/lobby-pet.spec.ts` at 667×375, 844×390,
  852×393 with the Dynamic Island and 1280×720: its size and place, beside
  its fighter on the fighter's ground line, clear of its body and drawn in
  front of its canvas, in one spot, never over a button, a card, another
  fighter, another pet or a safe area; that it moves;
  parties of two to four with friends' pets; a guest's pet by their seat;
  none without a pet; Take along and Put away in the Shop; Reduce motion
  and Low graphics. `tests/visual/lobby-pet-layer.spec.ts`: nothing covers
  the pet, on the page as the player sees it, beside each champion's
  Goldmend at Stage III through the Lobby's moves, and for friends' pets
  on both sides of you. `tests/multiplayer/party.test.ts` checks that each
  member's pet is read from their own account and only its look is sent.

## In the Plaza and on cards

The pet you take along follows you around the Plaza and shows on the card
others open when they tap you (owner, 4 Dec 2026).

- **Who has which pet:** the game server reads it with `arena_my_pet()`,
  as for a match, when you join the Plaza and whenever your account
  changes. _Take along_ in the Shop therefore shows in the Plaza at once.
- **Back from the Lobby, no blink** (owner, 5 Dec: "pet bị chớp tắt xong
  hiện lại mỗi lần thoát plaza xong vô lại"): leaving for the Lobby leaves
  the Plaza on the server, and coming back joins it again. The new profile
  didn't say which pet you walk until the database was read again, and the
  client dropped the pet meanwhile. Now:
  - the server remembers the pet with your spot for 10 minutes
    (`PLAZA_RETURN_MS`) and puts it on the new profile at once;
  - a profile that doesn't say yet (`pet` missing, not `null`) keeps the
    pet the client has (`petFor`).
  - `tests/visual/plaza-pets.spec.ts` ("back from the Lobby, your pet never
    blinks out") checks every frame, with the server remembering and
    without; it failed on the old code (47 frames without the pet).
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
  - part by part, like a fighter (below), on top of its skin's motion (a
    bob, a hop, a float, a sway or a wiggle);
  - 44 Plaza px, about half a fighter (`PET_FOLLOW_SCALE`, above);
  - its skin's glow and particles, as in the Shop (`pet-fx.ts`; below,
    "Effects everywhere");
  - with Reduce motion it is one still picture, and still follows. At
    Low graphics, and beyond the dozen pets nearest you, it is one
    picture with its skin's motion.
- **Townsfolk walk no pets** (owner, 4 Dec 2026: "đừng cho NPC plaza có
  pet để đỡ bị rối"): with players' pets, theirs made the Plaza busy.
  Every pet there is a player's (`tests/unit/plaza-pets.test.ts`).
- **The Plaza's card** (tap someone):
  - On a desktop, the pet has a row under the name: the pet, its rarity
    and kind, and its skin's name, edged in its rarity's colour.
  - On a phone held sideways, a player's card already reaches the foot of
    a 375 px screen, so the pet goes beside their level instead, in one
    line: its picture and its skin's name in its rarity's colour.
- **Your player card shows no pet** (owner, 4 Dec): it is about you. A pet
  belongs in pictures with its champion, such as a shared match.
- **Tests:** `tests/visual/plaza-pets.spec.ts` covers 667×375, 844×390,
  852×393 with the Dynamic Island, and 1280×720. It checks:
  - the pet following, on the dock;
  - the Plaza's card, a townsperson's and a player's, with sizes, words
    never cut, and nothing off the screen or under Dash;
  - that the tap opening a card presses none of its buttons.

## Moving like a fighter

A pet moves part by part, as a champion does (owner, 4 Dec 2026: "đầy đủ
hành động sinh động uyển chuyển như tướng"). Its art is split into parts
(`petLayers` in `pet-art.ts`: feet, arms, legs, body, head, ears, tail,
quills, sprout, eyes, and what it wears behind and in front). Each part is
painted once per skin (`paintPetParts`: one picture decoded, each part cut
to what it draws), and turns on its own joint (`pet-rig.ts`).

- **Walking:** its feet step in turn, as fast as it really goes, one
  stride every 1.7 of its lengths. The body bobs twice a stride and leans
  into the walk.
  - A Sproutling swings its arms.
  - A Quillpup nods a beat after each step.
  - A Shellkin paddles its legs in diagonal pairs and reaches its head out.
- **Standing:**
  - it breathes and blinks, sometimes twice;
  - its eyes look about, and ahead when it walks;
  - every 4–10 s it does something of its own: a look round, a stretch
    (arms up, eyes shut), a wag, or a Shellkin's duck into its shell.
- **Follow-through:** loose parts hang on springs, so they swing back as
  the pet sets off and overshoot a little as it stops: a Sproutling's
  sprout, a Quillpup's ears and tail, a cape. Bee wings flap (fast in the
  air), a flame mane flickers, a halo bobs.
- **Turning** goes round through its drawings (owner, 4 Dec: "hiệu ứng
  xoay làm nó giống như tờ giấy"): an eighth of a turn every 0.05 s
  (`TURN_STEP`, `turnWay` in `pet-rig.ts`). Left to right shows its
  three-quarters, its face and its other three-quarters (about a fifth of
  a second); to walk up or down it turns through its three-quarters. Half
  round, it goes past its face, not its back. Turned again mid-turn, it
  carries on from where it is. It never narrows a picture to a line and
  back mirrored, which looked like a sheet of paper turned over.
- **Tricks** move the parts:
  - a cheer and a hop raise the arms (a hop waves one);
  - a sniff bows its head (a Sproutling, all head, its body) to the
    ground, half shuts its eyes and sniffs a few times, its tail wagging;
  - a dance swings them in turn and taps the feet;
  - a giggle and a heart shut the eyes happily.
  - A raised arm comes in front of the body (`partsInOrder`); behind it,
    it would vanish. Not a Sproutling's: its leafy arms always stay behind
    its round body, front and back (owner, 7 Dec), and the leaf past its
    outline still shows.
- **At rest the parts are the picture:** `tests/visual/pet-rig.spec.ts`
  puts every skin's parts together and compares them with its painted
  picture (under 1% of pixels may differ, at the parts' edges). It also
  draws a sheet of poses (`VISUAL_SHOTS`) and checks that no joint strays
  from the pet.
- **Cost:** the motion is a few numbers per part. Drawing is one image per
  part, about nine per pet. Forty pets in parts took 6.5 ms a frame in
  Chromium drawing without a graphics card, against 1.8 ms as one picture
  each. So the Plaza moves the dozen pets nearest you part by part
  (`PET_RIG_MAX`), and the rest as pictures. Low graphics and Reduce
  motion draw pictures only.
- **In battle** it moves part by part too (`pet-follow.ts`, "In battle"
  above).

### Drawn like the Plaza (4 Dec 2026)

The owner asked for pets drawn with the Plaza's care (owner, 4 Dec 2026: a
Shellkin's front legs looked cut off from its body; "vẽ trau chuốt và chi
tiết, sinh động và chân thật hơn"). All three are drawn again in
`pet-bodies.ts`, in all five views, on the same parts and joints:

- **Light and shade** like the Plaza's: each body has a lit side and a
  shaded one (gradients from `bodyDefs`), a soft shadow where parts meet,
  and a rim of reflected light.
- **Sproutling:** a glossy seed with a seam, its sprout's leaves veined.
- **Quillpup:** a coat of layered quills with cream tips (`quillCoat`),
  clipped to its back, and a cap of quills over its brow; round ears and
  soft paws with little pale claws.
- **Shellkin:** a tortoise shell with raised plates (scutes), growth rings
  and a scalloped rim; scaly legs that come out from under the rim (drawn
  first, so the rim covers each top); a small smile.
- Every view keeps the parts it had, so the rig, the accessories
  (`SHAPES`, where each sits) and the tests read it as before. Clip ids
  carry the view (`shell-side`), since `paintPetParts` puts all five views
  in one picture.

### Faces and what they wear, view by view (4 Dec 2026)

Every skin was looked over face by face in all five views (owner, 4 Dec
2026: "soi kỹ mắt mũi miệng từng pet và skin ... phụ kiện phải phù hợp và
dynamic với từng góc nhìn"). What changed:

- **Hats sit on the crown, brims above the eyes.** A Shellkin's head
  anchors (`SHAPES`) are raised so a sailor cap, top hat, wizard hat or
  nebula crown rests on its crown in every view; the sailor cap is
  shallower, the top hat's brim sits lower on its head. The coral crown
  has a band to sit on instead of floating, and the diver's mask has a
  see-through lens: its eyes show through.
- **Quillpup:** goggles are pushed up on its brow (they covered the tops
  of its eyes), and three-quarters round they turn with its face, the
  strap still ending at the head's edges (`Anchor.span`). The bandana
  crosses its brow above the eye from the side. Three-quarters round,
  the far headphone cup is behind its head, peeking past it, not over its
  far eye. Its quills vary a little in length and lean, and the smear of
  light on its back is gone.
- **Others:** the vine cape has a rounded hem (no box corners), the dew
  pendant's cord shows as a clasp from behind (it read as a smile), the
  gem shell's gems move with the shell three-quarters round (they sat on
  its head), and the Sproutling's side smile is a curve, not a line.
- **Test:** `tests/visual/pet-faces.spec.ts` paints every skin with and
  without what it wears, in the views with a face, and fails if more than
  12% of its eyes are covered; a mask meant to go over them (the scuba
  mask) must keep over half of their light and dark. On the art before
  these fixes it failed 22 times.

### Eyes of its own (5 Dec 2026)

The three had the same eyes (owner, 5 Dec 2026: "3 con đều có mắt giống
nhau, giờ thử cho 3 con mỗi con 1 vẻ"). After a chibi demo, each got eyes
that fit it (`eyeSprout`, `eyeQuill`, `eyeShell` in `pet-bodies.ts`):

- **Sproutling, dreamy:** big round eyes, nearly all colour, a leaf of a
  glint with a vein and a dewdrop; a tiny smile.
- **Quillpup, up to something:** glossy black buttons, as a real
  hedgehog's, one big glint each, a perky arched brow (`pet-brow`, which
  may tuck under a helm's brim); a small ω mouth with a little fang.
- **Shellkin, chill:** drowsy eyes under a heavy lid arched over their top
  quarter, a star of a glint and a lash at the outer corner; a content
  smile.
- Cheeks are bigger, with three little strokes, under the eyes. The
  honeybee's stripes and the vine cape's clasps moved down to clear the
  new mouth and cheeks.
- `tests/visual/pet-faces.spec.ts` checks every skin still shows these
  eyes in every view with a face (a brow doesn't count).

### Accessories that fit (5 Dec 2026)

- **Honeybee, redrawn** (owner, 6 Dec: "nhìn 4 góc hơi kì và đường sọc
  đen ngang người hơi che bộ phận cơ thể"). Its four wings stuck out at its
  four corners, and its two black stripes crossed its face, blush, mouth and
  arms. Now (`beeWing`, `beeStripes` in `pet-art.ts`):
  - one pair of wings set high on its back and rising behind it, on each
    side a big teardrop wing over a small one from the same root, a vein
    in each. They read as one shape from the front, the side and behind,
    and flap from their root (`ACC_PIVOT`);
  - two thin, softer stripes (its dark brown, not black) low on its belly,
    curved to its roundness, clear of its face, blush, mouth and arms.
  - `tests/unit/pet-polish.test.ts` checks both in every view.

Some skins wore odd-looking accessories (owner, 5 Dec 2026: "nhiều skin
pet thiết kế lạ lùng phụ kiện weird quá như con rùa captain scarf rồi
pearl"). Each was redrawn to sit where it would really be worn, in all
five views:

- **Shellkin captain scarf:** a neckerchief rolled round under its chin
  with a sailor's knot and two short tails, not a red bib hanging on its
  face. Three-quarters round it follows that view's chin (`SHELL_CHIN`),
  and from the side it wraps the neck where it leaves the shell, knotted
  at the throat. These drawings are placed as drawn (`AS_DRAWN`), not
  turned with the neck, so nothing sticks out sideways.
- **Shellkin pearl necklace:** a strand of small pearls under its chin
  with one big drop in a gold cap, instead of big pearls ringing its jaw;
  from the side it wraps the neck the same way.
- **Coral crown:** its branches were invisible (a gradient can't paint a
  straight stroke, so only twigs and tips showed, floating), and redrawn
  as sticks it still didn't read as coral (owner: "nhìn có giống đâu").
  Now it's a tiara of the sea: three trees of branching coral (thick at
  the root, forking unevenly, blunt knobbly tips; `CORAL_TREE`) round a
  scallop shell, with pearls on the band.
- **Nebula crown:** smaller (it towered over its head), with a gem in the
  band. The pink blob behind it is gone (from the side it read as ears).
- **Quillpup flame mane:** a crest of flames fanned up round its crown,
  rising from behind its quills, instead of flames sticking out sideways
  from its cheeks.
- **Sproutling dew pendant** ("Wears the first drop of the day"): a big
  dewdrop on its leaf that catches the light, instead of a cord across
  its face. The drop is drawn where each view puts the sprout
  (`SPROUT_AT` in `pet-bodies.ts`), and in the Plaza it sways with the
  sprout (`pet-rig.ts`). On Firefly Night it glows gold.

A second look over every skin (owner, 5 Dec: "còn skin nào weird nữa thì
xem kỹ sửa luôn") fixed the rest:

- **Comet crown (Comet King):** the comet is the star on its crown. Its
  tail (`cometTail`: tapering plumes with a bright core) now streams back
  from that star and sways about it, instead of three lines floating in
  the air beside the crown.
- **Lotus crown on a dark trim (Sunflower Sovereign):** brown petals read
  as dead leaves. A lotus crown on a dark trim opens as a sunflower:
  golden petals (from the skin's body colours) round a seeded disc in the
  trim. Light trims (Lotus Dream, Aurora Bloom) keep the lotus.
- **Scuba mask (Deep Diver):** the mask is strapped round its head and the
  snorkel runs up the side of its head, mouthpiece by its mouth and tip
  just over its crown, instead of a pole standing off its shell. From
  behind, nothing shows (only a rim of glass peeked out past the shell).
- **Top hat (Gentleman), straight from behind:** only a stray sliver
  cleared the shell, so it stays hidden there (`LOW_FROM_BEHIND`); from
  three-quarters behind the hat still shows. A wizard's hat is tall
  enough to show its tip.
- **Vine cape (Ancient Grove):** "A thousand years old... wears the
  forest", but it wore a dark green sack over its back (green on green,
  a blob from behind, a slab from the side) tied with gold ties that sat
  at its cheeks like whiskers (owner, 5 Dec: "ancient grove là gì mà lạ
  vậy"). Now it's a cloak of overlapping leaves (`leafCloak`: rows from
  the hem up in three greens, outer leaves swinging out, a moss collar,
  a toadstool and a white flower growing on it), and from the front a
  garland of leaves on a vine under its smile with a gold leaf clasp
  (`leafGarland`). From the front only the cloak's tips show round its
  sides: its moss collar is left out there, as it stood up like ears.

### What its story says (motif, 5 Dec 2026)

Some skins' words promised something their art didn't show (owner, 5 Dec:
"còn skin nào bị wrong như vậy nữa ko"). A skin can name a `motif`
(`PetSkin.motif` in `packages/shared/src/pets.ts`), and the art paints it
(`ON_SHELL` in `pet-art.ts`, inside the shell's outline and under the
head's shade, so it fits every view; `ON_TOP` over a part, below):

- **Nebula Shell** (`galaxy`): "carries a galaxy on its back", but its
  shell was plain sky blue. Now it's a night sky in its body colour, its
  plates faint under it, with nebula clouds in its pink and blue, a band
  of stardust and a few stars.
- **Ancient Leviathan** (`reef`): "the oldest turtle in the sea, its
  shell a reef of jewels", but it looked like a pale glass turtle. Now
  its shell is an old sea green, deeper toward the rim, with barnacles,
  tufts of coral and a strand of kelp under its gems.
- **Moon Tide** (`moon`): "its lantern pulls the tide in and out". Its
  lantern now holds a crescent moon instead of a flame, and the tide's
  waves run across its shell.

- **Moss Stone** (`moss`) and **Mossy** (`moss`): two commons named for
  moss that showed none (owner, 5 Dec: "thêm rêu cho Moss Stone với Mossy
  luôn đi"). Moss Stone, "has sat still so long it grew a garden", wears a
  mat of moss over the top of its shell, hanging in soft lumps, a few
  patches lower down, and on top a clover, a white flower and a sprout
  rising over the shell's edge (`mossShell` in the shell, `mossGarden`
  over it). Mossy, "naps in the forest so long it grew moss", has soft
  clumps of moss on its crown and quills, a sprout in the biggest
  (`mossCoat`). They are the only commons with more than a palette: the
  owner's call, since their names promise it.

- A third pass over every skin (owner, 5 Dec: "còn skin nào khác bị sai
  nữa không") found five more:
  - **World Seed** (`stars`): "stars grow on its leaves", but its leaves
    were plain. Now two gold stars grow along each leaf (`leafStars`), and
    its halo floats above the sprout instead of round its leaves, where it
    hid them.
  - **Void Howler** (`voidmoon`): "howls at a moon from another sky", with
    no moon. A pink crescent moon now hangs up behind its quills, glowing,
    with two small stars (`voidMoon`).
  - **Frost Knight** (`frost`): "its helm never thaws", but the helm was
    plain steel. Now snow is packed on its crown and icicles hang from the
    brim at its sides, clear of its eyes (`helmFrost`).
  - **Firefly Night** (`firefly`): "glows softly after sundown", but its
    drop was a dull yellow. Now it's lit from inside, with a wide, warm
    glow, a firefly's light.
  - **Golden Fortress**: "a shell of solid gold" looked bronze. Its shell
    colour is a brighter gold now (palette only).

Art drawn over a pet's own parts rather than inside its shell goes in
`ON_TOP`, with the part it rides on in each view (a Shellkin's `body`; a
Quillpup's `head`, or its `quills` from behind, where they cover its head;
a Sproutling's sprout, `top`), so it moves with that part in the Plaza;
`"behind"` puts it under that part instead (Void Howler's moon, behind its
quills). A motif that changes an accessory (Moon Tide's lantern, Firefly
Night's drop, Frost Knight's helm) is read in that accessory's art.

A new skin whose story names something on it should get a motif rather
than a branch on its id.

### Three views

A pet shows itself as a fighter does (owner, 4 Dec 2026: "làm pet đủ góc và
hướng như tướng luôn, tướng đi hướng nào nó đi theo hướng đó"): its face
walking down the screen, its side walking across, its back walking up.
`pet-art.ts` draws each species in all three (`PetView`), with every limb:

- **Sproutling:** from the side, one eye and cheek, its smile at the edge,
  the near arm and foot in front of the body and the far ones in shade
  behind; from behind, the seed's seam down its back and no face.
- **Quillpup:** paws in every view; from the side a snout, both ears (the
  far one in shade), quills fanning back over head and back, the tail
  behind; from behind a crown of quills over its head and its tail curling
  up its back.
- **Shellkin:** from the side a long dome on four legs, its head out in
  front on its neck and a pointed tail; from behind the whole shell, its
  back legs and tail toward you and its front feet peeking out. Its legs
  are drawn before the shell, so each comes out from under the rim, never
  floating below it. From the side its neck is a part of its own (`neck`,
  below the shell): it stretches as the head reaches out and shortens as
  it ducks in (`neck()` in `pet-rig.ts`).
- **What it wears turns too** (`ACC_TURNED`): collars wrap round the neck
  from the side (a Shellkin's stands upright on its forward neck) and show
  as a band from behind; capes cover the back of the body from the side
  and all of it from behind (drawn over the body, a tail under them); wings
  sit on the back; goggles, bandanas, headphones, a knight's helm and a
  scuba mask have their own side (and back) look. Other headwear is the
  front's, narrower from the side. A Shellkin's head is hidden by its
  shell from behind, so is its hat, all but the tip of a tall one; a
  collar doesn't show.
- The side view faces left; facing right is the same mirrored.
- **Each view has its own joints** (`SKELETONS` in `pet-rig.ts`), and the
  walk fits it: from the side the feet stride, the arms swing against them
  and the body leans in; from the front or back the feet only lift and it
  waddles side to side. A cape streams back only from the side.
- **Painting:** `paintPet(skin, view)` paints each view's picture;
  `paintPetParts` paints every view's parts (five, with the
  three-quarters ones) in one picture. Both are
  painted while a room fills (`preparePets`), so a turn mid-fight loads
  nothing.
- **In the Plaza** the view follows how the pet itself moves, as its
  person's does (`stepPlazaView`, plaza-view.ts), its face again once it
  stands 0.6 s; a trick keeps its face.
- **Tests:** `tests/unit/pet-rig.test.ts` (a joint for every part in every
  view; limbs; layer order; striding and waddling), `pet-rig.spec.ts`
  (every view's parts at rest are its picture; a pose sheet per view),
  `pet-turn.spec.ts` (the Plaza) and `pet-battle.spec.ts` (a match).

### A spin, not a card flip

A pet's spin (a tap, an errand, a win) turns it round on the spot as a 2D
fighter turns (owner, 4 Dec 2026: "làm pet nó xoay vòng như thế nào cho
ko giống tờ giấy xoay qua xoay lại"). The old spin squeezed the picture to
a line and back mirrored: a card being flipped. Now (`spinTurn`,
`pet-rig.ts`):

- **Round through its eight drawings**, an eighth of a turn each: its
  face, three-quarters to its left (`front3q`), its left (the side view),
  its back three-quarters (`back3q`), its back, then the same round its
  right (mirrored), its face again (owner, 4 Dec: "vẽ thêm góc 3/4").
  Three-quarters round, `pet-art.ts` draws what a turned round body shows:
  the face left of middle, the near eye full and the far one narrow by the
  edge, the near limbs in front of the body and the far ones in shade
  behind; from behind, the seam, the crown of quills or the tail turned
  round, only a cheek's edge of the face. What it wears is the front's
  (or the back's) at the turned anchors (`SHAPES`), headwear and collars
  a little narrower.
- **Each drawing is shown whole, as drawn** (owner, 4 Dec: "animation
  xoay vòng thì còn lộ ra mắt mũi miệng và các bộ phận cơ thể bị lệch lạc
  do thiếu góc"). For a while the rig slid each part round the body
  between drawings by how far it stood toward you; the eyes slid off the
  mouth drawn on the body, a face showed where the back was turning in,
  and limbs came apart from it. Now nothing slides: only its tail and
  sprout trail the turn a little. Its arms and ears stay as drawn too:
  raised, they swung off its body in the side and back drawings.
- **It never flattens:** a round body keeps its width as it turns.
- **One smooth turn** (owner, 4 Dec: "ko thích kiểu xoay khựng khựng ...
  làm thành cú xoay bình thường"): it speeds up, goes round at an even
  pace and slows down (`SPIN_EASE`), in one hop, each drawing showing for
  about an eighth of the turn.
- **A crouch before it, a squash as it lands.** It lasts 1.3 s.
- As one picture (Low graphics) it swaps its views the same way.
- **Tests:** `tests/unit/pet-rig.test.ts` (the eight drawings in order
  from every start, never narrower than itself, no part sliding off where
  it is drawn, arms hanging; one smooth turn: never stopping or going
  back, an even pace through the middle, each drawing over 0.08 s, one
  hop; a turn of view round through its drawings, never in between;
  three-quarters round, the near limbs in front of the body and the far
  ones behind) and `tests/visual/pet-rig.spec.ts` ("a spin turns round", a
  sheet of the turn: never under 0.75 of its narrower side's width drawn;
  the old card flip measured 0.04).

### A mind of its own

A pet doesn't just wait at its person's heel (owner, 4 Dec 2026: "pet sẽ
thông minh, tướng đứng yên sau 1 chút thì nó sẽ di chuyển cử động làm trò
xung quanh"), but it is well-behaved about it (owner, 4 Dec: "cho pet bớt
năng động lại, tại vì giờ đứng yên thì nó di chuyển hơi nhiều. thông minh
thì vẫn thông minh nhưng đứng ngoan ngoãn hơn xong rồi lâu lâu làm những
hành động cute tương tác với xung quanh"). `pets/pet-roam.ts` decides
where it goes; the Plaza (`plaza-pets.ts`) and the battle
(`pet-follow.ts`) move and draw it.

- **Good as gold at heel:** while its person stands it stays at their
  heel, breathing, blinking, looking about and now and then stretching or
  wagging (`pet-rig.ts`, "Standing").
- **Now and then, an errand:** the first after its person has stood still
  5 s (6 s in battle), then one every 9–16 s (10–18 s in battle,
  `rest`). About two in three are a few steps to a spot nearby; the rest
  it does right at heel, looking up at its person. There it does one cute
  thing: most often a **sniff** at the ground, or a giggle or a hop; now
  and then a little dance or a spin; never a heart, which is for friends.
  Then it walks back to heel and sits again. In two minutes still it
  walks about a tenth of the time and sits at heel most of it
  (`tests/unit/pet-roam.test.ts`, "is calm").
- **Where:** a ring round its person, 34–60 Plaza px (46–66 world px in
  battle, outside the champion's ground ring), squeezed up and down for
  the ground's depth, never on its person's body (well to their side, or
  clearly in front of their feet: straight behind them they'd hide it,
  just in front it would stand on their feet; `clearOfOwner`) and only on
  open ground (the Plaza's houses, trees and pond; the court's walls and
  pillars, by the rules' own `blocked`). Often on the far side from where
  it stands, so its errands go round its person. Seeded per pet, so two
  pets never wander in step.
- **It walks there at a stroll** (55 Plaza px/s; 45 world px/s in battle),
  slowing as it arrives, turning and stepping like a fighter. Something
  solid in its way stops it short, there; boxed in, it stays put.
- **The moment its person moves** (more than 0.6 px in a frame) it stops
  its errand and trots back to heel; the wait starts again. A trick of its
  own ends there too (an errand's, or a hello to a pet it met), so it
  turns to follow at once; a trick asked of it (a tap, its person's emote)
  plays on. A dance left to run kept its face to you as its person walked
  off, for tens of seconds on a slow phone, whose frames the Plaza caps at
  0.05 s.
- **A trick under way** (a tap, an emote, a friend's pet) holds it: it
  doesn't walk off or start its own trick until that one ends.
- **Reduce motion:** it stays at heel and does no tricks of its own.
- **Tests:** `tests/unit/pet-roam.test.ts` (the wait, calm and resting
  between errands, walking back, the ring, mostly sniffs, clear of its
  person, open ground only, stopping short, two pets apart),
  `tests/visual/pet-roam.spec.ts` (the Plaza, at the three phones and a
  desktop, and Reduce motion) and `pet-battle.spec.ts` (a standing
  champion's pet). The two visual specs cut its rests short to see its
  errands; how long it sits is the unit test's.

### Playing in the Plaza

- **Tap a pet** (yours or anyone's): it does a trick (a hop, a cheer or a
  giggle, in turn; never a spin round since 6 Dec: the owner liked the hop
  and didn't need the turn), and its name shows over it for 2.4 s, with
  a little sparkle. This is only on your screen. It opens no card. The
  name is bare words in its rarity's colour behind a rarity diamond, with
  the thin dark outline the Plaza's names have; it sat in a dark pill until
  the owner's rule against boxes kept only to be read (5 Dec).
- **It joins in its person's emotes:**
  - a hop for a wave;
  - hearts for a heart;
  - a giggle for a laugh;
  - a dance as long as theirs;
  - a cheer for the rest.
  - In a pair emote, a hug is a heart, a dance a dance, and anything
    else a hop.
- **Pets meet:** when your pet comes within 56 px of another pet, the two
  turn to each other with a heart. Each does this at most once every
  25 s, and only once both people have stood still for 0.4 s. Begun on
  the way past, the hello ended a frame later as its person walked on, and
  the 25 s were spent all the same.
- **A catch:** your pet cheers when you land a fish.
- **Photos:** the Photo Spot's caption names your pet with you ("Ann &
  Comet King at the Photo Spot").
- With Reduce motion, the tricks don't move the pet, but its name and the
  hearts still show.
- **Tests:** `tests/visual/plaza-pets.spec.ts` ("your pet plays") taps a
  pet, starts a dance and brings a friend's pet near, at 667×375, 844×390
  and 1280×720. `tests/unit/pet-rig.test.ts` covers the motion itself.

## The Shop's Pets tab

**Shop → Pets** is a tab of its own beside the champion sections.

- On the left, the **stage** shows the chosen pet in the chosen skin, with:
  - its power and whether it is awake ("Awake · 5d 23h", "Asleep" or
    "Not adopted yet"), as words with no box, centred under the pet's floor
    (owner, 5 Dec: the box sat over the pet's head on a phone, then "Bỏ ô
    mực luôn còn text thôi"). The power's name is tinted its colour, the
    state green when awake, with a soft shadow on the stage's dark;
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
  - **My Pets**, on a skin you own (dressing the pet in it is My Pets'
    job, below);
  - or a note to wake the pet first.
- On a pet you have already, the power panel says how long it has and
  that it is renewed in My Pets, with no plans of its own.
- Buying a skin asks to confirm. Then "It's yours!" shows the pet in it,
  with a gold "Take it along" (`screens/bought/`); a pet not yet awake can't
  wear it, so there it says to wake it first.
- On phones the cards stack their name under the art, the plans become
  two-line buttons, and "Mythic Hall" shortens to "Mythic" so five tabs
  fit at 667 px.
- **The stage pet moves part by part** (owner, 5 Dec: "trong shop pet cứng
  đờ, tay chân body mắt mũi bộ phận cơ thể ko cử động được sinh động như ở
  ngoài plaza"): the same rig and painted parts as the Plaza
  (`pet-stage-rig.ts`), on a canvas over the stage's svg.
  - It breathes, blinks, looks about and fidgets. Picked, it says hello
    once (its species' `greet`), and again on a tap; until 7 Dec it did
    one act every 4–7 s (a hop, a flight, a cheer). It faces you: it
    turned to show its sides until 6 Dec (the owner: the hop is good, the
    turn isn't needed).
  - The svg keeps the label, glow and particles and hides its own figure
    and shadow once the parts are painted; until then, or if they fail,
    the svg's pet shows as before.
  - It runs while the stage shows, waits while the page is hidden, and
    doesn't run at all with Reduce motion or on Low graphics (the svg's pet
    stands still; a Mythical's is one still canvas with its aura). One rAF, about a dozen pictures a frame; the
    canvas is measured once and on a resize.
  - `tests/visual/pets.spec.ts` ("the stage's pet moves part by part") at
    the four sizes: its feet on the floor, what it draws changing, a hop
    that keeps facing you, a flight up and back down, and a Shellkin that
    won't fly.
- **The glow and particles fidget:** about every 5 s, and at once for a
  newly picked skin, they play once, then rest.
  - It is a timed class (`pet-stage-motion.ts`), as the glint on PLAY,
    not a CSS animation that runs for ever: Poster allows none
    (`tests/unit/ui-theme.test.ts`).
  - It waits while the page is hidden, with Reduce motion and on Low
    graphics.
  - It waits too while a newly picked skin's parts are painted: the svg
    stands still until they take its place, so a flier hovers from its
    first frame and a Mythical's colours don't snap back.

## My Pets, beside the Wardrobe (6 Dec 2026)

The owner asked for "a new, separate tab for pets next to the Wardrobe,
where you can both renew and dress your pet in skins, for convenience".
The fitting room's switch is now **Shop | Wardrobe | My Pets**
(`FitMode` "pets" in `fitting-room-view.ts`), and the two pet places
split the work, one place for each job (rule 6, fewer buttons):

| Job                                    | Where              |
| -------------------------------------- | ------------------ |
| Adopt a pet (its free day, a 1st plan) | Shop → Pets        |
| Buy a skin                             | Shop → Pets        |
| Renew an adopted pet's power           | My Pets            |
| Dress a pet in a skin you own          | My Pets (**Wear**) |
| Take it along, put it away             | My Pets            |

- **My Pets** shows only what you have: a card for each adopted pet (and
  "Adopt more", a dashed card to the Shop, while one is missing), the
  picked pet's power with its three plans in gold (the main action here),
  then the skins you own with a "More in the Shop" tile for the rest. The
  stage is the Shop's: the pet alive in the picked skin, glow, particles
  and the part-by-part rig included.
- The action bar: **Wear** (gold) when the pet is out in another skin,
  **Take along** (gold) when it isn't out, **Put away** when it is out in
  this skin. Put away is undone by Take along, so it is not red.
- With no pet yet: "No pets yet" and one gold **Find a pet**, to the
  Shop's Pets tab on the first pet you haven't adopted.
- A Shop pick of a pet or skin you don't have gives way to yours
  (`petsManageView`), and the Shop's **My Pets** button opens My Pets on
  the skin it was showing.
- Room for the switch in the Shop: on a phone held sideways it shows the
  three places as icons (a bag, a hanger, a paw; the chosen one cream;
  named for touch and screen readers), narrower than Shop | Wardrobe was.
  Taller screens (tablets, desktops) put the Shop's five tabs on a row of
  their own under the switch, as tablets already did. The Wardrobe and My
  Pets have no tabs and show all three words.
- Same routes, same prices, no new server rule: `/api/pets/rent` and
  `/api/pets/choose`, through the Shop's own confirm.
- `tests/visual/my-pets.spec.ts`: the four sizes, the wear / put away /
  take along / renew flow and the calls it sends, the links both ways,
  no pet yet, and Spanish, Vietnamese, Chinese, Japanese and Korean at
  667×375.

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

### Against bots that bring pets (4 Dec)

Since bots bring a pet of the player's species ("Bots bring pets too"), the
numbers above are what a pet is worth in raids and the Spire, not against
bots. `PET_MIRROR=1 npx tsx scripts/balance/pet-edge.ts …` gives the other
side the same species, as a bot now has, and pairs each game with the same
game with no pets. Same seeds and pairings as above (612 duels each):

| Pet               | Expert: edge | Expert: pet side wins | Hard: edge | Hard: pet side wins | Powers a match (both pets) |
| ----------------- | ------------ | --------------------- | ---------- | ------------------- | -------------------------- |
| Sproutling (Mend) | +0.2 ±3.4    | 51.5%                 | +2.5 ±4.4  | 50.0%               | 7.0–7.1                    |
| Quillpup (Thorns) | −3.6 ±3.7    | 47.7%                 | +1.3 ±4.7  | 48.9%               | 4.7–4.9                    |
| Shellkin (Guard)  | −2.3 ±3.1    | 49.0%                 | +4.6 ±4.1  | 52.1%               | 3.1–3.4                    |

(± is 95%.) Both sides carry the same power and the sides swap, so the true
edge is zero: every number is within the noise, and the earlier +3 to +10
is gone. HARD_SHELLKIN_RERUN
