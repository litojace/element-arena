# Rig crop boxes from the drawn art, not guesses (plan)

The owner (15 Dec), after Halcyra's Goldmend wing was cut on a straight
line: "tại sao lại có những cái limit khung hình như vày vậy. bỏ đi". No
art may be cut by a fixed frame. This is the plan for that; the first,
small step (every cut the audit finds fixed, and a test that guards it)
shipped with the Halcyra fix.

## What the limits are, and why they exist

- **Rig part textures** (battle, Lobby, Shop). A champion is drawn as
  about 16 parts (head, ears, eyes, arms, legs, wings, tail, crest…), each
  rasterised to its own texture so it moves on its own joint. Each part is
  cut to a crop box: `definitions[part].bounds` in
  `apps/client/src/animation/assets.ts`, widened by hand where art reached
  further: `COSTUME_BOUNDS`, `GOLDMEND_BOUNDS`, `FAN_FROM_BEHIND` there,
  and per-champion exceptions in `frontPartBounds` / `profilePartBounds`
  (`creature-profile.ts`: Glacelle's wing-flap, Mossloth's arms, Coilemur's
  tail…). The box also fixes where the joint sits in the texture
  (`partLayout`'s origin). Why: an image needs a size, and on phones every
  texture pixel is GPU memory (16 parts × 4 views per fighter, more for
  skins with glow layers). Why it cuts: the boxes were sized to the base
  champions, then widened case by case after each cut was noticed.
- **Lume glow layers**: each glowing piece's blur used a filter region
  sized to the piece; fixed on 15 Dec (`LUME_STYLE` covers the whole
  picture).
- **Not audited yet** (named by LEAD, unchecked): the pet frame (a
  210-unit square) and `PET_STILL_BOX`, the Shop and Lobby stage canvases,
  `overflow: hidden` on stage containers, the stills' viewBoxes
  (`profileViewBox`, the 200×190 front canvas).

## The guard

`tests/visual/rig-crops.spec.ts` draws each rig layer of every Mythical
(Void Knight, Goldmend) and Legendary skin, at Stages I–III and in all four
views, into a far wider box, measures where its pixels really reach, and
fails if any lies past the crop the rig gives that part. `SKINS=<ids>`
narrows it. Extend it to every skin and the base champions, and to pets.

## The rewrite

1. **Measure, once, at build time.** A script (like the den painter,
   `scripts/den-paint/`) draws every part of every champion × look (none,
   each skin) × stage × view in a wide box, measures the drawn extent
   (alpha > 24, the same as the guard), adds a 4-unit margin, and writes
   `apps/client/src/animation/rig-bounds.json`.
2. **The rig reads it.** `box()` in `assets.ts` takes the measured box
   (always containing the part's joint, so `partLayout`'s origin stays
   inside), falling back to `definitions[part].bounds` only for a look not
   in the file. `COSTUME_BOUNDS`, `GOLDMEND_BOUNDS`, `FAN_FROM_BEHIND` and
   the per-champion exceptions go.
3. **The guard checks the file.** The spec (or a unit test on the file)
   fails when a part draws past its measured box, so a new skin piece fails
   CI until the script is rerun and the file committed, as
   `tests/unit/den-painted.test.ts` does for the dens.
4. **Pets and stages.** Audit each fixed box above the same way (draw wide,
   measure, compare); size each from its content, or let it overflow where
   it is only a container.
5. **Memory.** Most measured boxes are smaller than today's widened ones
   (`COSTUME_BOUNDS` widens whole parts for every costume), so the total
   may drop. Report texture pixels per fighter before and after (battle at
   1 px per art unit; Lobby and Shop at `setRigTextureScale`), and run
   `tests/visual/battle-performance.spec.ts`, `effect-budget.spec.ts` and
   `match-nothing-loads.spec.ts`.

Lane: FULL (the battle's `animation/assets.ts`). It touches every fighter's
textures, so effort `high` is worth proposing to the owner.
