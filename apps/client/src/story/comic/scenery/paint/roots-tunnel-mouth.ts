/** Where Pangrove's tunnel comes out, high in the hall's west wall. */
import { ROOTS } from "./roots-palette";
import { root } from "./roots-wood";
import { bloom, css, ink, trace, type Ctx } from "./brush";

/** Its mouth, its sill at (x, y + 78): dark inside, two roots its frame. */
export function tunnelMouth(c: Ctx, x: number, y: number) {
  const mouth = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const rough = 1 + Math.sin(i * 2.7) * 0.05;
    return [
      x + Math.cos(a) * 92 * rough,
      y + Math.sin(a) * (Math.sin(a) > 0 ? 70 : 96) * rough,
    ] as const;
  });
  trace(c, mouth);
  c.save();
  c.clip();
  c.fillStyle = css(ROOTS.earthDeep);
  c.fillRect(x - 130, y - 130, 260, 260);
  // It goes back and up, darker the deeper.
  bloom(c, x - 18, y - 26, 84, 84, [22, 16, 20], 0.95);
  c.restore();
  trace(c, mouth);
  ink(c, 3, 0.85);
  root(
    c,
    [
      [x - 128, y + 96],
      [x - 112, y - 10],
      [x - 70, y - 98],
      [x + 12, y - 122],
      [x + 84, y - 84],
      [x + 122, y - 4],
      [x + 128, y + 74],
    ],
    { from: 40, to: 30, seed: 521, moss: 0.5 },
  );
}
