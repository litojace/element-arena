/** Round puffs of whatever bursts, flour or fire: painted once, then thrown. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { newCanvas } from "../../../engine/paint";

/** Red, green and blue, below and where light is on it. */
export interface PuffTones {
  shade: string;
  lit: string;
  /** Where its rim starts to fade, as a share of its size: flour is softer
   *  than fire. */
  firm?: number;
}
const PUFF = 220;

/** A few shapes of one: lumps fused into one ball, white where the lamps reach
 *  it and in its own shade below, its rim soft. */
export function paintPuffs(
  { shade, lit, firm = 0.62 }: PuffTones,
  seed: number,
) {
  const luck = rng(seed);
  const lump = (
    c: CanvasRenderingContext2D,
    { x, y, r }: { x: number; y: number; r: number },
    [middle, rim]: readonly [string, string],
    solid: number,
  ) => {
    const g = c.createRadialGradient(x, y, r * solid, x, y, r);
    g.addColorStop(0, middle);
    g.addColorStop(1, rim);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  return Array.from({ length: 5 }, () => {
    const { canvas, c } = newCanvas(PUFF * 2, PUFF * 2);
    const lumps = Array.from({ length: 8 }, (_, i) => {
      const way = (i / 8) * Math.PI * 2 + luck() * 0.6,
        off = PUFF * (0.3 + luck() * 0.2);
      return {
        x: PUFF + Math.cos(way) * off,
        y: PUFF + Math.sin(way) * off * 0.85,
        r: PUFF * (0.34 + luck() * 0.14),
      };
    }).sort((a, b) => a.y - b.y);
    const SHADE = [`rgb(${shade})`, `rgba(${shade},0)`] as const,
      LIT = [`rgba(${lit},.95)`, `rgba(${lit},0)`] as const;
    lump(c, { x: PUFF, y: PUFF, r: PUFF * 0.66 }, SHADE, firm);
    for (const it of lumps) lump(c, it, SHADE, firm);
    // Only on the ball itself: light from above on each lump of it.
    c.globalCompositeOperation = "source-atop";
    for (const it of lumps)
      lump(c, { ...it, y: it.y - it.r * 0.3, r: it.r * 1.05 }, LIT, 0.1);
    lump(c, { x: PUFF, y: PUFF * 0.72, r: PUFF * 0.6 }, LIT, 0);
    return canvas;
  });
}
