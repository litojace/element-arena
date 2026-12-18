# Shellkin's shadow, audit (17 Dec, before any change)

Pictures-only branch, never merged. Every picture is cut from the game on
main b57d2bf (visual harness, Poster). The suffix after the size says how far
the crop was scaled (nearest-neighbour).

- `lobby-*-844x390-front-2x.png`: the Lobby, beside the fighter (classic,
  captain, nebula). The shadow is the small grey patch between the front feet.
- `lobby-classic-844x390-context.png`: the same, with the fighter.
- `plaza-*-1280x720-*-2x.png`: the Plaza, standing and walking (side, front, back).
- `battle-*-1280x720-*-2x.png`: a practice match, standing and walking.
  `battle-classic-…-standing` shows the pet over a folding screen at the
  court's back edge: no shadow shows there.
- `shop-tile-classic-844x390-4x.png`: a Shop tile (svg).
- `shop-stage-*-844x390-*-full.png`, `mypets-captain-844x390-full.png`: the
  Shop and My Pets stage.
- `lab-shellkin.json`: every Shellkin skin in all 5 views, drawn by `petSvg`:
  its foot span against its shadow (art units, box 100, ground at y 92).

## Re-running it

`audit-spec/` holds the spec and harness page that made these pictures (audit
only, not for main). Copy `shellkin-shadow-audit.ts` into
`tests/visual/harness/` and the spec into `tests/visual/`, then run it with
`AUDIT_OUT=<folder>` and the usual `PW_CHROMIUM` and `--trace off`.
