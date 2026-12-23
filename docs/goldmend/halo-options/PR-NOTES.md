# PR notes: Goldmend halo, cracks and head-halo glow (branch claude/dawnglaze-ring-1215)

For the combined PR description. Lane: **FULL** (`apps/client/src/animation/assets.ts`
and `animation/rig.ts` are battle files). Wait for verify and all 30 visual shards.

## A. The Stage III halo behind the back (owner, 15 Dec)

- **What the owner saw:** on every Goldmend, the ring sat a head lower than
  designed (at eye level), reached the floor and crossed the pet.
- **Cause, as measured:** the size was right (on the owner's screenshot the
  ring is about 1.8× head width, against 2.0× in our Lobby). The height was
  wrong: the ring followed the frame's live head transform
  (`at("head",100,55)`), which put it lower on the owner's devices. Only
  Chromium was available here, so the WebKit (Safari, iPhone) difference
  itself was **not checked**.
- **Fix:**
  - The rig passes `headRestY`, the head top at rest from the champion's own
    art, with no bob, tilt or squash.
  - `haloCentre` places both the ring and its victory flare from that point,
    clamped so the lowest fleuron stays above the feet.
  - The owner picked 80% ("t chọn 80%"): `HALO_SCALE = 0.8`, applied to the
    ring and the victory rays.
- **Not done, by decision:** a separate canvas to draw the ring under the
  Lobby pet. It would cost an extra layer on older phones, and with the new
  placement the ring stays clear of the pet on every option sheet shot.
- **Tests:** `tests/unit/goldmend-ring.test.ts`, "the Goldmend halo's place":
  - the ring ignores the moving head;
  - a head near the feet is lifted to the same clamped place.

  Both fail without the change.
- **Pictures:** `docs/goldmend/halo-options/lobby-options-6.webp` (the options
  sheet: six champions, five sizes) and `owner-vs-render.webp`.

## B. No cracks on the body (owner, 15 Dec: "vết nứt trên người ... bỏ đi")

- **Removed:**
  - the `kintsugi` pattern from all 18 Goldmend skins (`goldmend-art.ts`);
  - the crack seams on the cuirass, front and back (`modern-goldmend.ts`).
- **Kept:** glaze, gold trim, heart seal, eyes and halo. The small cracks on
  props (Sunbara's yuzu, held pieces) stay until the owner says otherwise.
- **Shop text:** the in-game skin line "Cracked, mended in gold…" became
  "Glazed porcelain trimmed in gold…" in all six languages (`shop.ts` and
  `i18n/areas/shop/*`). Store listings and legal text are untouched.
- **Tests:**
  - New: `tests/unit/goldmend-no-cracks.test.ts` covers 18 skins, three views
    and Stages 1–3, checking both the pattern and the seams. It fails against
    main's art.
  - Removed, since they only tested the cracks: `tests/unit/goldmend-cracks.test.ts`
    and the visual specs `goldmend-back-cracks`, `goldmend-face-cracks`,
    `goldmend-limb-cracks` and `goldmend-crack-gap`.
- **Pictures:** `docs/goldmend/no-cracks/before.webp` and `after.webp`.
- **Follow-up (separate pure-removal PR):** `skins/goldmend-cracks.ts` and the
  kintsugi branch of `art/pattern-over.ts` are now dead code.

## C. Head-halo glow cut flat at the top and bottom (owner, 15 Dec)

- **Cause:** each glow layer's SVG filter region was a share of the glowing
  piece's own box (x/y −60%, width/height 220%). A head halo is a flat ring a
  few units tall, so the region left about 3.6 units above and below it,
  while the blur (σ 2.6) needs about 8. This applied to every glowing
  costume piece, not only Goldmend.
- **Fix:** `LUME_STYLE` in `animation/assets.ts` uses
  `filterUnits="userSpaceOnUse"` and covers the whole picture. Textures are
  made once behind the loading screen, so there is no cost in a fight.
- **Test:** `tests/unit/lume-layers.test.ts`, "lets a glow fall off fully"
  (all 18 Goldmend skins, three views, Stages II and III). It fails on main.
- **Picture:** `docs/goldmend/halo-options/head-glow-before-after.webp` (3×).

## Checked locally

- Typecheck passes.
- Unit tests for skins, Goldmend, mythic FX, lume, shop and i18n, the
  outline weight and the file-size caps pass.
- Lobby screenshots at 844×390 and 1000×960.
- The full visual suite was **not** run locally; it runs on CI in the FULL lane.
