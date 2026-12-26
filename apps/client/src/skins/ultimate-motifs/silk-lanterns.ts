import type { Frame } from "../epic-signature-fx";

/**
 * Lumoth's ultimate in Hồn Việt: a string of Hội An silk lanterns let out over
 * the head, round ones in red and garlic-shaped ones in amber by turns, with
 * upright bamboo ribs and a tassel (tailored/props/silk-lantern.ts, drawn small).
 */
const CORD = 0x5a3216,
  CAP = 0x6b3a18,
  GOLD = 0xf2c14e;
const ROUND = { silk: 0xe2302b, lit: 0xff9a5a, tassel: 0xe2302b, belly: 0 },
  GARLIC = { silk: 0xf58a1f, lit: 0xffdf7a, tassel: 0xf58a1f, belly: 2 };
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
  for (let i = 0; i < count; i++) {
    const { x: from, y } = cord((i + 0.5) / count),
      { silk, lit, tassel, belly } = i % 2 ? GARLIC : ROUND,
      x = from + Math.sin(f.t / 620 + i) * 1.3 * s;
    /** Units from where it hangs. */
    const at = (dx: number, dy: number) => ({ x: x + dx * s, y: y + dy * s });
    g.lineStyle(0.9 * s, CORD, 1).lineBetween(from, y, x, y + 2.6 * s);
    if (f.full) g.fillStyle(lit, 0.24).fillCircle(x, y + 8.6 * s, 9.4 * s);
    g.fillStyle(CAP, 1).fillRect(x - 2.9 * s, y + 2 * s, 5.8 * s, 13.4 * s);
    g.fillStyle(silk, 1);
    if (belly) {
      g.fillEllipse(x, y + 10.2 * s, 12 * s, 9 * s);
      g.fillTriangle(
        at(-4.6, 7.6).x,
        at(0, 7.6).y,
        at(4.6, 7.6).x,
        at(0, 7.6).y,
        x,
        at(0, 0.4).y,
      );
    } else g.fillEllipse(x, y + 8.8 * s, 12 * s, 11.4 * s);
    g.fillStyle(lit, 0.85).fillEllipse(x, y + 9.2 * s, 4.8 * s, 9 * s);
    g.lineStyle(0.7 * s, CORD, 0.5)
      .lineBetween(x - 3.2 * s, y + 4.6 * s, x - 3.2 * s, y + 13 * s)
      .lineBetween(x + 3.2 * s, y + 4.6 * s, x + 3.2 * s, y + 13 * s);
    g.fillStyle(GOLD, 1)
      .fillRect(x - 3 * s, y + 2.4 * s, 6 * s, 1.5 * s)
      .fillRect(x - 3 * s, y + 13.6 * s, 6 * s, 1.5 * s);
    g.fillStyle(tassel, 1).fillTriangle(
      x,
      y + 15 * s,
      x - 1.9 * s,
      y + 21 * s,
      x + 1.9 * s,
      y + 21 * s,
    );
  }
}
