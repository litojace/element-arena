# Mythical pets

What a Mythical pet skin has that a Legendary never does (owner, 14 Dec
2026: "skin mythic của pet phần thiết kế và hiệu ứng đặc biệt animation có
xứng đáng với ranking chưa"; approved: "ok duyệt pet mythic bản 2"). The
proposal, with today's pictures and the reasons, is on the branch
`claude/pet-mythic-proposal` (`docs/pets/mythic-proposal/README.md`).

A Mythical's `PetSkin.mythic` (`packages/shared/src/pets.ts`) names four
kinds, each drawn once for any skin that names it, in that skin's colours:

| Field       | What                                                                                  | Where it is drawn                                                                                                  | Built  |
| ----------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------ |
| `form`      | its own body parts, on the layer they grow from, so the rig moves them with that bone | `pets/pet-mythic-forms.ts`, merged by `petLayers` (`pets/pet-art.ts`)                                              | step 2 |
| `aura`      | a shaped effect round it, behind it on the far side and in front on the near side     | `pets/mythic-fx.ts` (what), drawn by `mythic-fx-canvas.ts` (Lobby, Plaza, Shop) and `mythic-fx-battle.ts` (fights) | step 4 |
| `signature` | its own move, now and then when idle and on a tap                                     | `pets/mythic-signature.ts`, a trick of the rig (`pets/pet-rig.ts` `petMoves`)                                      | step 5 |
| `entrance`  | how it arrives in the Lobby and on the Shop's stage                                   | `pets/mythic-entrance.ts`, played by `lobby-pet-rig.ts` and `screens/pet-stage-rig.ts`                             | step 6 |

## Forms

- **Aurora Bloom, `aurora-veil`.** Two curtains of aurora fall from its own
  bloom to the ground: behind it from the front and in profile, over its
  back from behind (nearer the camera there, as a cape is). They fade at
  their foot, with two soft streaks of light down each. Its bloom (four
  aurora petals behind, three in front, a crystal heart, three rays of light
  behind) replaces Sunflower Sovereign's lotus, a Legendary's piece.
- **Comet King, `comet-tail`.** Its tail is a comet: a ball of starlight and
  three tongues of light streaming back, edged so they read on the Plaza's
  light floor. Starlight glints on its quills' tips, and a rim of its light
  accent round all its quills (their own shapes drawn once more under them,
  recoloured and fattened). Its gold crown, a Legendary's look, is now a
  circlet of starlight with three short rays (`comet-crown` in `pet-art.ts`).
- **Ancient Leviathan, `reef-crest`.** Branching coral in its three colours
  and, in the middle, a gold sea fan, flat as a real one: whole from the
  front and the back, edge-on in profile. Pearls at the corals' feet.
  Golden Fortress's gems (a Legendary's piece) are gone.

- **World Seed, `world-canopy`** (`pets/mythic/world-canopy.ts`). Its
  sprout grows into the first tree: a canopy of starlit leaves on a trunk,
  two star fruit hanging. Its halo rings the canopy, its far half behind the
  leaves and its near half in front; the halo replaces the `starlit-halo`
  accessory, its stars the leaves' motif.
- **Void Howler, `void-mane`** (`pets/mythic/void-mane.ts`). Shards of void
  crystal burst from its quills. Crescent horns of its own (no longer
  Dragonling's, a Legendary's): from three-quarters and in profile its far
  horn is behind its head; from behind they go under its quills, their
  tips rising past them. Its moon floats clear over its head, on its right
  from the front and its left from behind.
- **Nebula Shell, `nebula-rings`** (`pets/mythic/nebula-rings.ts`). A
  planet's ring round its shell, tilted, two small worlds on it: its far
  half under the shell, its near half over the shell and its legs, under
  its head, inside the 100-unit box in every view. Its crown's star is its
  ornament.

The forms in `pets/mythic/` share `pets/mythic/kit.ts` (a form's pieces, its
paint, rings drawn as two halves).

## From behind, a Quillpup's quills are its back

Every Quillpup, not only the Mythicals (lead's review, 14 Dec): from behind
and three-quarters from behind, its ears and whatever it wears on its head
or round its neck are drawn under its quills, only what rises or hangs past
them showing; a cape on its back stays over them.
`tests/unit/pet-back-layers.test.ts` checks every Quillpup skin. Before and
after: [main](mythic/second/quillpup-back-3x-main.webp),
[now](mythic/second/quillpup-back-3x.webp) (Void Howler, Sky Paladin,
Dragonling).

## The ornament: a head piece that moves

A worn piece can carry an ornament (`AccParts.top`), drawn on its own layer,
`accTop`, with its own bone in `pets/pet-rig.ts`, carried by the head (or,
on a Shellkin, the body). The rig moves it apart from what it sits on, by
data: `TOP_BY_FORM` and `TOP_BY_ACC` name its move, `TOP_PIVOT` where it
turns in each view.

| Skin              | Ornament                                   | Move                                                          |
| ----------------- | ------------------------------------------ | ------------------------------------------------------------- |
| Comet King        | the comet (star and tail) over its circlet | `comet`: bobs, tilts and stretches, more on the move          |
| Aurora Bloom      | its bloom and rays                         | `bloom`: sways and breathes                                   |
| Ancient Leviathan | the sea fan                                | `fan`: sways as if under water                                |
| World Seed        | its halo (both halves)                     | `halo`: bobs                                                  |
| Void Howler       | its moon                                   | `moon`: rocks and bobs                                        |
| Nebula Shell      | its crown's star                           | `twinkle`: flares and turns; hidden with its head from behind |

`tests/unit/pet-rig.test.ts` checks that each moves and that a pet without
one keeps the bone still.

## Auras and head sprites

Each frame `mythicSprites(skin, t, {view, moving}, out)` (`pets/mythic-fx.ts`,
pure, no drawing) fills a reused list with a few small sprites in the art's
units: at most `AURA_MAX` (3) for its aura and `HEAD_MAX` (5) off its
ornament. Each sprite is on a layer: `back` (behind the pet), `front` or
`top` (riding the ornament's bone, so it moves with the head piece). A
Mythical draws these instead of the generic rising particles.

| Skin              | Aura                                                                                                                                                         | Off its ornament                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Comet King        | a small comet orbits its head, behind it on the far side                                                                                                     | streaks along its comet's tail, sparks shed off its end  |
| Aurora Bloom      | a curtain of light behind it: thin rays in a light tint of its accent, fading upward in four steps, the hem waving                                           | motes rise off its bloom; a glint runs up its middle ray |
| Ancient Leviathan | three fish swim round its shell, never over its face (one passing its face swims behind it: `petFaceBox`)                                                    | bubbles rise off the reef as its fan sways               |
| World Seed        | three glowing seeds round its canopy                                                                                                                         | glints run round its halo's near half                    |
| Void Howler       | `moonlight`: a glint runs round its crescent moon's lit rim, then rests (a shade sliding over the moon showed as a dark disc in the sky beside the crescent) | void motes drift off its moon                            |
| Nebula Shell      | two small worlds orbit its crown, behind it on the far side                                                                                                  | its crown's star throws a glint now and then             |

From behind, a Shellkin's head (and so its head piece) is hidden by its
shell: its head sprites and crown orbit hide with it.

Where they draw:

- **Lobby, Plaza and the Shop's stage:** `drawWithMythic` (`mythic-fx-canvas.ts`)
  draws the back sprites, the pet's parts, then the front and top ones,
  each in the matrix of the bone it rides. Under Reduce motion the Plaza
  draws none.
- **Fights:** `drawMythicInFight` (`mythic-fx-battle.ts`) draws through the
  effects engine (`fx.g`, `fx.solid`; back sprites on `fx.floor`), only
  where `fx.lavish` (High and Medium) and not under Reduce motion. Low
  draws none, so older phones pay nothing.

`tests/unit/mythic-fx.test.ts` checks the budget in every view, that no
other rarity has any, that nothing is made a frame, that an orbit goes
behind on its far side, that a Shellkin's head sprites hide from behind,
and that Void Howler's moonlight stays on its moon's rim.

Budget specs, each alone on the branch (cloud container): match-nothing-loads
9 passed (no textures, reads, fetches or decodes in a fight, Comet King and
Leviathan among the pets); battle-style-budget median 4, p90 16, max 45;
match-flow-budget High fps 8.7, glow p50 0.54, particles p50 407, Low fps
18.5, particles p50 105; effect-budget 4 passed.

Pictures, 8 frames 0.3 s apart: [Lobby](mythic/aura/lobby.webp),
[Plaza](mythic/aura/plaza.webp), [a fight](mythic/aura/battle.webp),
[the Shop](mythic/aura/shop.webp) (`scripts/pets/places.spec.ts`,
`places-strips.py`).

## Signature moves

Each Mythical has a move of its own, a trick of the rig
(`pets/mythic-signature.ts`): first among its taps, among what it does now
and then while it waits in the Lobby, and its hello when it is picked on
the Shop's stage (`petMoves` in `pets/pet-rig.ts` adds it to its species'
moves). A fight plays only a pet's power, so never a signature.

| Skin              | Signature     | What it does                                                                                                                                       |
| ----------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Comet King        | `stargaze`    | up on its toes, it looks up (its head well back) as its comet lifts, whirls and flashes, sparks spiralling round it                                |
| Aurora Bloom      | `bloom`       | a crouch, then up as its bloom opens wide, arms out, eyes shut happy; petals burst out and its curtain brightens                                   |
| Ancient Leviathan | `tide-call`   | head up and out, it rises high on rings of water spreading round its feet (each ring's far half behind it, its near half in front), bubbles rising |
| World Seed        | `seed-shower` | its canopy shakes; four big seeds fall out past its body and each pops up as a star where it lands, a ring round it                                |
| Void Howler       | `howl`        | head back, eyes shut, ears back; its moon flares full and rings of light ripple out from it                                                        |
| Nebula Shell      | `starmap`     | it looks up as a constellation draws itself over its shell, star by star                                                                           |

Each is data: its length (`SIGNATURE_SECONDS`), the whole pet's pose
(`signatureBody`), its parts' pose laid over the rig's after its ornament
moves (`signatureParts`), and its sprites, at most `SIGN_MAX` (10) beside
its aura's (`signatureSprites`, drawn with the aura). They draw where the
aura does; Reduce motion stills them as it stills every trick.

`tests/unit/mythic-signature.test.ts` checks that each Mythical has its
own, where it plays (taps, waiting, its hello; its power stays its
species'), that no other rarity has one, that it starts and ends at rest
in every view, and that its sprites stay within the budget.

Pictures: [each on the Shop's stage, picked](mythic/signature/shop.webp), 8 frames 0.3 s apart; [Ancient Leviathan, Comet King and World Seed, zoomed](mythic/signature/zoom.webp).

## Entrances

Each Mythical arrives its own way, once a showing, in the Lobby and on the
Shop's stage (`pets/mythic-entrance.ts`), as its moving parts take over
from its still picture; on the stage its hello (its signature) follows.
Never in a fight: a fight starts behind the loading screen.

It starts and ends at rest, so the pet is there from the first frame. An
entrance from out of sight (falling in from the sky, as first proposed)
would show the still picture, hide it, then bring the pet in, because the
parts paint a moment after the picture.

| Skin              | Entrance      | What it does (1.4 s)                                                                                                                                                   |
| ----------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Comet King        | `starfall`    | a shooting star falls onto its head: a squash, a ring of starlight on the ground, sparks, a hop                                                                        |
| Aurora Bloom      | `aurora-rise` | its flower folds into a bud; a wide curtain of green and violet light sweeps up from the floor behind it, and the flower opens wide as it rises, motes rising round it |
| Ancient Leviathan | `tide-rise`   | it dips into a ripple and rises out of it, bubbles coming up                                                                                                           |
| World Seed        | `sprout-up`   | a seed glints on the ground; it squashes small and springs up tall as a ring bursts round its feet and sparkles sprout                                                 |
| Void Howler       | `eclipse`     | a ring of its light closes in round it, then its moon flares                                                                                                           |
| Nebula Shell      | `warp`        | it comes out of a warp: long streaks rush in from all round, shortening into it; it pops out and its ring closes round it with one pulse                               |

Each is its whole-pet pose (`entrancePose`, laid over a trick's by
`withEntrance`) and at most `ENTER_MAX` (10) sprites (`entranceSprites`,
drawn with its aura). `tests/unit/mythic-entrance.test.ts` checks that each
Mythical has its own, that it starts and ends at rest and stays near its
size, the budget, and that only the Lobby and the stage play it. The two
bigger ones' light is `pets/mythic/arrival-light.ts` (25 Dec: at 60 px in
the Lobby the first Aurora Bloom and Nebula Shell could hardly be seen).

**Lighter, never missing** (owner, 22 Dec: what a player owns never
disappears). In the Lobby at Low, where no part moves, a Mythical arrives
as its one finished picture, rising a little as it fades in
(`.arrives-light`, `themes/poster/lobby-pet.css`): opacity and `translate`
only. Measured at Low with the CPU slowed 4× (16 runs of a second each, the
middle one): 58 frames, as with the plain fade before; about 9 ms more work
on the page's thread and 16 ms more drawing, spread over 0.45 s. With
Reduce motion it only fades in. Every pet's shadow comes in with it, on a
layer of its own: without one, its fade had the Lobby round it painted again
(50 ms more). On the Shop's and My Pets' stage at Low the pet stands still,
as everything in a panel does there.

On the stage its aura and its head's sparks fade in over its first 0.25 s
(`auraLight`): the svg that stands there while its parts are painted has
neither, and its circle on the floor used to blink on.
Every ring of an arrival, and Comet King's falling star, comes in over a
tenth of a second or more and fades out: none switches on or off in one frame
(`tests/unit/mythic-entrance.test.ts`).

**Room on the stage** (25 Dec). On a phone the pet stands low on its stage,
its floor just over its power's name: World Seed's tree and Aurora Bloom's
crystal were cut flat by the stage's top edge as they sprang up.
`tests/visual/pet-stage-room.spec.ts` holds every Mythical at least 4 px
inside it through its arrival and its hello, its hover at its highest.

Pictures: [each picked on the Shop's stage](mythic/entrance/shop.webp),
8 frames 0.3 s apart: its entrance, then its signature. In the Lobby from
the moment its parts take over, at [667×375](mythic/entrance/lobby-667.webp)
and [844×390](mythic/entrance/lobby-844.webp) (frames at about 0, 0.4, 0.8,
1.1, 1.3, 1.6, 1.9 and 2.2 s: the page copies the pet's canvas as the Lobby
starts, `scripts/pets/places.spec.ts` "arrive").

## Cost

The parts are painted once with the rest of the pet; the rig moves the
ornament's picture by a matrix a frame, like every part. Measured on the
art (front view, main → this change):

| Skin              | Layers  | Art (chars of svg) |
| ----------------- | ------- | ------------------ |
| Aurora Bloom      | 8 → 9   | 9,179 → 14,257     |
| Comet King        | 13 → 13 | 19,475 → 29,074    |
| Ancient Leviathan | 8 → 8   | 17,156 → 21,779    |

Paint time (`scripts/pets/paint-time.ts`: svg → image → canvas at the
finest paint, 6.4 px a unit, Chromium with the CPU slowed 4×, median of 15
to 30 paints a view): a blurred svg filter for Comet King's rim made its
paint about 3× the plain Quillpup's (199 against 67 ms), so the rim is a
recoloured copy instead, about 1.2 to 1.4× (77 to 112 ms against 60 to
80 ms; the runs are noisy). Aurora Bloom and Ancient Leviathan paint
within the noise of today's.

## Tools

- `scripts/pets/views-sheet.ts`, `before-after.py`: skins in five views,
  zoomed, main against a branch.
- `scripts/pets/measure-grid.ts`: a skin over a 10-unit grid, to place parts.
- `scripts/pets/rarity-sheet.ts`: every skin of some rarities, per species.
- `scripts/pets/paint-time.ts`: paint time per skin.
- `scripts/pets/places.spec.ts` (`--config scripts/pets/playwright.config.ts`,
  `PETS_SKINS`, `PETS_OUT`) and `places-strips.py`: skins in the Lobby,
  Plaza, a fight and the Shop, 8 frames each.

Pictures: [before and after on the Shop's stage](mythic/before-after-stage.webp),
[on a light floor](mythic/before-after-floor.webp); World Seed, Void Howler
and Nebula Shell: [stage](mythic/second/before-after-stage.webp),
[floor](mythic/second/before-after-floor.webp), [five views at
3×](mythic/second/views-3x.webp), [their head pieces
moving](mythic/second/mythic-head-motion-2.mp4).
