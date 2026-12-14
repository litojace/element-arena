# Mythical pets

What a Mythical pet skin has that a Legendary never does (owner, 14 Dec
2026: "skin mythic của pet phần thiết kế và hiệu ứng đặc biệt animation có
xứng đáng với ranking chưa"; approved: "ok duyệt pet mythic bản 2"). The
proposal, with today's pictures and the reasons, is on the branch
`claude/pet-mythic-proposal` (`docs/pets/mythic-proposal/README.md`).

A Mythical's `PetSkin.mythic` (`packages/shared/src/pets.ts`) names four
kinds, each drawn once for any skin that names it, in that skin's colours:

| Field | What | Where it is drawn | Built |
| --- | --- | --- | --- |
| `form` | its own body parts, on the layer they grow from, so the rig moves them with that bone | `pets/pet-mythic-forms.ts`, merged by `petLayers` (`pets/pet-art.ts`) | step 2 |
| `aura` | a shaped effect round it, behind it on the far side and in front on the near side | | step 4 |
| `signature` | its own move, now and then when idle and on a tap | | step 5 |
| `entrance` | how it arrives in the Lobby and on the Shop's stage | | step 6 |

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

| Skin | Ornament | Move |
| --- | --- | --- |
| Comet King | the comet (star and tail) over its circlet | `comet`: bobs, tilts and stretches, more on the move |
| Aurora Bloom | its bloom and rays | `bloom`: sways and breathes |
| Ancient Leviathan | the sea fan | `fan`: sways as if under water |
| World Seed | its halo (both halves) | `halo`: bobs |
| Void Howler | its moon | `moon`: rocks and bobs |
| Nebula Shell | its crown's star | `twinkle`: flares and turns; hidden with its head from behind |

`tests/unit/pet-rig.test.ts` checks that each moves and that a pet without
one keeps the bone still.

## Cost

The parts are painted once with the rest of the pet; the rig moves the
ornament's picture by a matrix a frame, like every part. Measured on the
art (front view, main → this change):

| Skin | Layers | Art (chars of svg) |
| --- | --- | --- |
| Aurora Bloom | 8 → 9 | 9,179 → 14,257 |
| Comet King | 13 → 13 | 19,475 → 29,074 |
| Ancient Leviathan | 8 → 8 | 17,156 → 21,779 |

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

Pictures: [before and after on the Shop's stage](mythic/before-after-stage.webp),
[on a light floor](mythic/before-after-floor.webp); World Seed, Void Howler
and Nebula Shell: [stage](mythic/second/before-after-stage.webp),
[floor](mythic/second/before-after-floor.webp), [five views at
3×](mythic/second/views-3x.webp), [their head pieces
moving](mythic/second/mythic-head-motion-2.mp4).
