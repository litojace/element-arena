# Rig crop boxes from the drawn art (plan and status)

The owner (15 Dec), after Halcyra's Goldmend wing was cut on a straight
line: "tại sao lại có những cái limit khung hình như vày vậy. bỏ đi". No
art may be cut by a fixed frame.

## Done

- **The guard** (with the Halcyra fix): `tests/visual/rig-crops.spec.ts`
  measured every Mythical and Legendary layer against its crop.
- **Measured rig boxes** (docs/rig-bounds.md): every rig part's crop is
  measured from its drawings (`scripts/rig-bounds`,
  `animation/rig-bounds.data.ts`). `COSTUME_BOUNDS`, `GOLDMEND_BOUNDS`,
  `FAN_FROM_BEHIND`, the default part boxes and the per-champion exceptions
  (`frontPartBounds`, `profilePartBounds`) are gone. The guard covers every
  champion's own look and every Legendary, Mythical and Goldmend skin, every
  pixel, glow included; `tests/unit/rig-bounds-fresh.test.ts` fails when a
  drawing changed since it was measured.

## Still to audit

Each is drawn wide and measured the same way, then sized from its content
or left to overflow where it is only a container:

- the pet frame (`PET_FX_FRAME`, a 210-unit square, pets/pet-frame.ts) and
  `PET_STILL_BOX` / `PET_PART_PAD` (pets/pet-paint.ts), with the pet
  session's work on them;
- the Lobby's stage pads (`lobbyPad`, shop-preview-layout.ts: hand-measured
  move and entrance reach, 5 Dec) and the Shop's framing;
- `overflow: hidden` on stage containers (themes/poster/item-preview.css).
