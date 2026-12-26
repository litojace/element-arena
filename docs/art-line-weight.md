# Line weight of champion and pet art

Champions, their skins and pets are drawn with lines at **0.8** of the
weight the art is drawn with (owner, 6 Dec 2026). The owner picked it from
a demo of 1.0, 0.85 and 0.7 (#1001): "chọn 0.8 đi". Asked "từ giờ trở đi là
vẽ bằng tiêu chuẩn mới này đúng không", the answer is yes: everything new is
drawn to it. The weight is applied automatically, so nobody has to remember
it.

## How it works

`apps/client/src/art-outline.ts` holds the one constant, `OUTLINE_WEIGHT`, and
`outlined(svg, max)`. It runs where every picture is made:

- Champions and every skin: `creatureSvgRenderer` in `creature-design.ts`
  passes each part through it. The outline every part inherits is
  `CHAMPION_OUTLINE`, which is 2.1 × the weight, so 1.68.
- Pets and every pet skin: `petLayers` in `pets/pet-art.ts`.

From those two, every screen draws the same lines: the Shop, Wardrobe, My
Pets, roster, Lobby, Plaza, pick room, results, battle and the battle's
painted textures.

What it changes:

- **Lines** are strokes up to `CHAMPION_LINE_MAX` (3 units in a champion's
  200-unit box) or `PET_LINE_MAX` (2 units in a pet's 100-unit box). They are
  drawn at 0.8 of their width.
- **Wider strokes are shapes** drawn with a stroke (a ribbon, a glowing
  stripe, a closed eye, a brow) and keep their width.
- **A double stroke** is the same path drawn twice, back to back, first wide
  and dark, then at least half as wide in a colour. Examples: Coilemur's
  striped tail, Shadopus's tentacle, Sproutling's stem. It keeps its inner
  width, and only the dark edge showing past it thins. A thin highlight along
  a band (the inner under half the outer) is two lines, each judged alone.

## Drawing new champions, skins and pets

- Draw at the usual widths: 2.1 for a champion's outline and its usual inner
  lines, 2 for a pet's. **Never bake 0.8 in by hand.**
- Make every picture through `creatureSvg` / `creatureSvgRenderer` or
  `petSvg` / `petLayers`, never by assembling `creatureLayers` yourself. A
  tool that has to start from `creatureLayers` passes each part through
  `outlined` and uses `CHAMPION_OUTLINE` for its root
  (`skins/hero-fashion-preview.ts`).
- Draw a double stroke as two `<path>`s with the same `d`, one straight after
  the other, the dark one first. `outlined` finds the pair itself; nothing
  else is needed.
- A stroke meant as a shape stays wider than the line limit (over 3 units
  for a champion, over 2 for a pet). A line meant to thin stays at or under
  it.

`tests/unit/art-outline.test.ts` checks every champion, skin and pet picture
in every view:

- each part is drawn through the outline;
- no outline is left at its full width;
- no client file builds champion art from `creatureLayers` without
  `outlined`, or writes the 1.68 outline by hand.

`skins/head-shape.ts` was re-measured for the thinner outline
(`scripts/skins/measure-heads.ts`). Re-measure it again if the weight changes.

## Changing the weight

Change `OUTLINE_WEIGHT`, re-measure `head-shape.ts`, run
`tests/visual/costume-fit.spec.ts` and the pet and skin specs, and retake the
before and after pictures (zoom, Shop size, battle at 667×375).
