import { mixColour } from "../animation/colour-cycle";
import { hash, type G } from "../fx-kits";

/** What water is made of, from its ink to its foam. */
export const WATER = {
  ink: 0x083048,
  deep: 0x0b5f86,
  /** Light through the thin water under the lip. */
  glass: 0x7ff0dc,
  foam: 0xe9fbff,
  white: 0xffffff,
};

/** One splash of water standing up from the floor: fingers off a crown. */
export function crown(
  g: G,
  x: number,
  y: number,
  wide: number,
  high: number,
  color: number,
  alpha: number,
) {
  const n = 48,
    fingers = 4.5,
    edge = Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n) * 2 - 1,
        // Round heads of water with thin webs between them.
        head = Math.abs(Math.cos(u * fingers * Math.PI * 0.5)) ** 0.7,
        own = 0.8 + 0.3 * hash(Math.round((u * fingers) / 2) + 9);
      return {
        x: x + u * wide * (0.72 + 0.42 * head),
        y: y - high * (1 - 0.5 * u * u) * own * (0.4 + 0.6 * head),
      };
    }),
    pts = [{ x: x - wide * 0.6, y }, ...edge, { x: x + wide * 0.6, y }];
  g.lineStyle(4.5, WATER.ink, alpha).strokePoints(pts, true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.2), alpha).fillPoints(pts, true);
  g.fillStyle(mixColour(color, WATER.foam, 0.55), alpha).fillPoints(
    pts.map((p) => ({ x: x + (p.x - x) * 0.66, y: y - (y - p.y) * 0.62 })),
    true,
  );
  g.lineStyle(3, WATER.foam, alpha).strokePoints(edge, false);
}
