import type { Frame } from "../epic-signature-fx";
import { lightBehind } from "../light-behind";

/**
 * Lumoth's ultimate in Hồn Việt: a string of Hội An silk lanterns let out over
 * the head, round ones in red and garlic-shaped ones in amber by turns, with
 * upright bamboo ribs and a tassel (tailored/props/silk-lantern.ts, drawn small).
 */
const CORD = 0x5a3216,
  GOLD = 0xf2c14e;
/** A whole outline from its right half, top to bottom. */
const mirrored = (half: readonly (readonly [number, number])[]) => [
  ...half,
  ...half.map(([dx, dy]) => [-dx, dy] as const).reverse(),
];
/** Each lantern's silk, its outline from where it hangs: across, and down. */
const ROUND = {
    silk: 0xe2302b,
    lit: 0xff9a5a,
    shape: mirrored([
      [2.8, 2.8],
      [5, 4.8],
      [6.1, 8.6],
      [5, 12.2],
      [2.8, 14],
    ]),
  },
  GARLIC = {
    silk: 0xf58a1f,
    lit: 0xffdf7a,
    shape: mirrored([
      [1.6, 1.6],
      [2.6, 5],
      [5.6, 7.6],
      [6.1, 10.2],
      [4.8, 12.8],
      [2.6, 14],
    ]),
  };
/** Half the string, its height over the head, and how far its middle dips. */
const HALF = 37,
  UP = 19,
  DIP = 7;

export function silkLanternsMotif(f: Frame) {
  const g = f.under,
    { s } = f,
    count = f.full ? 5 : 3,
    // Let out from the middle as the motif pops in.
    out = Math.min(1, f.boost) * HALF * s;
  const cord = (u: number) => ({
    x: f.headX + (u * 2 - 1) * out,
    y: f.headY - (UP - Math.sin(u * Math.PI) * DIP) * s,
  });
  g.lineStyle(1.1 * s, CORD, 1).strokePoints(
    Array.from({ length: 9 }, (_, i) => cord(i / 8)),
  );
  const lanterns = Array.from({ length: count }, (_, i) => {
    const { x, y } = cord((i + 0.5) / count);
    return {
      ...(i % 2 ? GARLIC : ROUND),
      x: x + Math.sin(f.t / 620 + i) * 1.3 * s,
      y,
    };
  });
  if (f.full)
    for (const { x, y, lit } of lanterns)
      lightBehind(g, { x, y: y + 8.6 * s }, 12 * s, lit, 0.5);
  // Its gilt caps, above and below the silk, on the bamboo that joins them.
  g.fillStyle(GOLD, 1);
  for (const { x, y } of lanterns)
    g.fillRect(x - 2.9 * s, y + 0.4 * s, 5.8 * s, 14.8 * s);
  for (const { x, y, silk, lit, shape } of lanterns) {
    g.fillStyle(silk, 1).fillPoints(
      shape.map(([dx, dy]) => ({ x: x + dx * s, y: y + dy * s })),
      true,
    );
    g.fillTriangle(
      x,
      y + 14.6 * s,
      x - 1.9 * s,
      y + 21 * s,
      x + 1.9 * s,
      y + 21 * s,
    );
    g.fillStyle(lit, 0.85).fillEllipse(x, y + 8.8 * s, 4.4 * s, 9 * s);
  }
  if (!f.full) return;
  // Two ribs, bent round the silk.
  g.lineStyle(0.7 * s, CORD, 0.5);
  for (const { x, y } of lanterns)
    g.strokeEllipse(x, y + 8.8 * s, 7 * s, 11 * s);
}
