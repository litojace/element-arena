/** Where Pangrove's tunnel comes out, high in the hall's west wall. */
import { ROOTS } from "./roots-palette";
import { drawLimbs, limb } from "./roots-wood";
import { bloom, css, ink, trace, type Ctx } from "./brush";

/** A hole dug into earth, `r` across the half: dark, darker the deeper. */
export function bore(c: Ctx, x: number, y: number, r: number) {
  // A corner every 24 px or so, however big it is.
  const many = Math.round(r / 3.8);
  const mouth = Array.from({ length: many }, (_, i) => {
    const a = (i / many) * Math.PI * 2;
    const rough = 1 + Math.sin(i * 2.7) * (4.6 / r);
    return [
      x + Math.cos(a) * r * rough,
      y + Math.sin(a) * r * (Math.sin(a) > 0 ? 0.76 : 1.043) * rough,
    ] as const;
  });
  trace(c, mouth);
  c.save();
  c.clip();
  c.fillStyle = css(ROOTS.earthDeep);
  c.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  // It goes back and up.
  bloom(c, x - r * 0.2, y - r * 0.28, r * 0.91, r * 0.91, [22, 16, 20], 0.95);
  c.restore();
  trace(c, mouth);
  ink(c, 3, 0.85);
}

/** Its mouth, its sill at (x, y + 78): two roots its frame. */
export function tunnelMouth(c: Ctx, x: number, y: number) {
  bore(c, x, y, 92);
  // Two roots frame it, crossing over the top, each going into the wall.
  drawLimbs(c, [
    limb(
      [
        [x - 176, y + 190],
        [x - 136, y + 84],
        [x - 118, y - 14],
        [x - 66, y - 104],
        [x + 26, y - 128],
        [x + 112, y - 122],
        [x + 190, y - 158],
      ],
      { from: 40, to: 5, seed: 521, moss: 0.5, grows: 120, holds: 2.4 },
    ),
    limb(
      [
        [x - 150, y - 150],
        [x - 62, y - 124],
        [x + 50, y - 112],
        [x + 112, y - 40],
        [x + 134, y + 60],
        [x + 176, y + 150],
      ],
      { from: 30, to: 4, seed: 527, moss: 0.4, grows: 110, holds: 2.4 },
    ),
  ]);
}
