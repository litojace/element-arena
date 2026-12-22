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

/** A spot along a body of water, and how thick it is there. */
export interface Stretch {
  x: number;
  y: number;
  /** Half its thickness. */
  w: number;
}
/**
 * A body of water drawn out along a line (a squirt, a hose): inked, deep on
 * its under side, clear where the light comes from (the upper left).
 */
export function waterRope(g: G, line: Stretch[], color: number, alpha = 1) {
  if (line.length < 2 || alpha <= 0) return;
  const first = line[0],
    last = line[line.length - 1],
    // Its sunny side, the same all along so the light never flips over.
    sunny = (last.y - first.y) * 0.6 - (last.x - first.x) * 0.8 < 0 ? 1 : -1,
    // `share` of the way out from its middle line, + toward the sun.
    side = (share: number) =>
      line.map((p, i) => {
        const a = line[Math.max(0, i - 1)],
          b = line[Math.min(line.length - 1, i + 1)],
          long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          out = p.w * share * sunny;
        return {
          x: p.x + ((b.y - a.y) / long) * out,
          y: p.y - ((b.x - a.x) / long) * out,
        };
      }),
    body = [...side(1), ...side(-1).reverse()];
  g.lineStyle(3.4, WATER.ink, alpha).strokePoints(body, true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.35), alpha).fillPoints(body, true);
  g.fillStyle(mixColour(color, WATER.glass, 0.55), alpha).fillPoints(
    [...side(0.92), ...side(-0.05).reverse()],
    true,
  );
  g.fillStyle(WATER.foam, 0.9 * alpha).fillPoints(
    [...side(0.72), ...side(0.38).reverse()],
    true,
  );
}

/** A bead of water on its own, with its glint. */
export function bead(
  g: G,
  x: number,
  y: number,
  r: number,
  color: number,
  alpha = 1,
) {
  if (r < 0.4 || alpha <= 0) return;
  g.fillStyle(WATER.ink, alpha).fillCircle(x, y, r + 1.3);
  g.fillStyle(mixColour(color, WATER.glass, 0.35), alpha).fillCircle(x, y, r);
  g.fillStyle(WATER.white, alpha).fillCircle(
    x - r * 0.3,
    y - r * 0.35,
    r * 0.4,
  );
}

/** Heads of foam in one bank: their ink and shade first, then white tops. */
export function foamBank(
  g: G,
  heads: { x: number; y: number; r: number }[],
  alpha = 1,
) {
  if (alpha <= 0) return;
  for (const h of heads)
    g.fillStyle(WATER.ink, alpha).fillCircle(h.x, h.y, h.r + 1.4);
  for (const h of heads)
    g.fillStyle(mixColour(WATER.foam, WATER.glass, 0.45), alpha).fillCircle(
      h.x,
      h.y,
      h.r,
    );
  for (const h of heads)
    g.fillStyle(WATER.white, alpha).fillCircle(
      h.x - h.r * 0.18,
      h.y - h.r * 0.22,
      h.r * 0.7,
    );
}
