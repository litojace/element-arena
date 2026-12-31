import { TAU, type G } from "../fx-kits";
import type { Pt } from "./solids";

/** Points along each petal's own arc, and round one that stands alone. */
const ARC = 8;
const ROUND = 12;

export interface Petals {
  count: number;
  /** Which way the first one points. */
  turn: number;
  /** From the flower's middle to a petal's, across and up the screen. */
  wide: number;
  high: number;
  /** Half a petal's width: each is round. */
  r: number;
}

/**
 * A ring of round petals in the layer's fill style, as one shape: where they
 * lie on each other nothing is painted twice, and the middle is filled. Petals
 * too small to meet are a circle each, with nothing between them.
 */
export function fillPetals(g: G, at: Pt, petals: Petals) {
  const { count, turn, wide, high, r } = petals;
  if (r <= 0) return;
  const middles = Array.from({ length: count }, (_, i): Pt => {
      const a = (i * TAU) / count + turn;
      return { x: at.x + Math.cos(a) * wide, y: at.y + Math.sin(a) * high };
    }),
    // Where each petal's rim meets the next one's.
    meets = middles.map((m, i) => rimsMeet(at, m, middles[(i + 1) % count], r));
  if (!meets.every((p) => p !== undefined)) {
    for (const m of middles) g.fillEllipse(m.x, m.y, r * 2, r * 2, ROUND);
    return;
  }
  g.fillPoints(meets, true);
  middles.forEach((m, i) => {
    const from = meets[(i + count - 1) % count],
      to = meets[i],
      a = Math.atan2(from.y - m.y, from.x - m.x),
      sweep = (Math.atan2(to.y - m.y, to.x - m.x) - a + 2 * TAU) % TAU;
    g.fillPoints(
      Array.from({ length: ARC + 1 }, (_, k) => ({
        x: m.x + Math.cos(a + (sweep * k) / ARC) * r,
        y: m.y + Math.sin(a + (sweep * k) / ARC) * r,
      })),
      true,
    );
  });
}

/** Where two rims `r` round `p` and `q` meet, away from `middle`, if they do. */
function rimsMeet(middle: Pt, p: Pt, q: Pt, r: number): Pt | undefined {
  const dx = q.x - p.x,
    dy = q.y - p.y,
    apart = Math.hypot(dx, dy);
  if (apart >= 2 * r || apart === 0) return undefined;
  const up = Math.sqrt(r * r - (apart * apart) / 4) / apart,
    x = (p.x + q.x) / 2,
    y = (p.y + q.y) / 2,
    out = (x - middle.x) * dy - (y - middle.y) * dx > 0 ? up : -up;
  return { x: x + dy * out, y: y - dx * out };
}
