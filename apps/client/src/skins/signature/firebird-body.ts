import { mixColour } from "../../animation/colour-cycle";
import { mix } from "../fx-timing";
import { between, GOLD, INK, WING, type Tones } from "./firebird-tones";
import { curveAt, solidShape, type G, type Pt, type Stage } from "./shapes";

/**
 * The firebird's body: one egg, full at the breast, that runs on into the
 * tail. Rows of feathers lie back along it, each row's roots under the one
 * before; the first grows out of the gold neck.
 */

/** From the breast to the root of the tail. */
const SPINE: Pt[] = [
  { x: -19, y: -43 },
  { x: -3, y: -45 },
  { x: 16, y: -45 },
  { x: 34, y: -41 },
  { x: 54, y: -36 },
];
/** Half its height, `k` of the way back: an egg's, blunt end first. */
const half = (k: number) =>
  25 * Math.sqrt(1 - (1 - Math.min(1, k / 0.36)) ** 2) * mix(1, 0.4, k ** 1.7);
/** A point on it: `k` of the way back, `v` across, -1 its back, 1 its belly. */
function on(k: number, v: number): Pt {
  const p = curveAt(SPINE, k),
    a = curveAt(SPINE, k - 0.03),
    b = curveAt(SPINE, k + 0.03),
    l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    d = half(k) * v;
  return {
    x: p.x - ((b.y - a.y) / l) * d,
    y: p.y + ((b.x - a.x) / l) * d,
  };
}
const EGG: Pt[] = [
  ...Array.from({ length: 21 }, (_, i) => on((i / 20) ** 1.5, -1)),
  ...Array.from({ length: 21 }, (_, i) => on((1 - i / 20) ** 1.5, 1)),
];

/** Where each row's roots lie, from the tail forward to the neck. */
const ROWS = [0.8, 0.64, 0.48, 0.32, 0.16];
/** How far across the body its feathers grow, back to belly. */
const ACROSS = [-0.68, -0.34, 0, 0.34, 0.68];
/** A small feather's tip, from one side of its middle to the other. */
const TIP = [
  [0.35, -0.9],
  [0.62, -1],
  [0.84, -0.66],
  [1, 0],
  [0.84, 0.66],
  [0.62, 1],
  [0.35, 0.9],
] as const;

/** A row's colour `k` back, `v` across: gold at the neck, fire, then red at
 *  the tail; light from above, the belly in its own shade. */
function tonesAt(k: number, v: number): Tones {
  const front: Tones = {
      shade: GOLD.shade,
      base: GOLD.base,
      tip: GOLD.lit,
    },
    back =
      k < 0.48
        ? between(front, WING.outer, (k - 0.16) / 0.32)
        : between(WING.outer, WING.inner, (k - 0.48) / 0.5),
    dusk = Math.max(0, v + 0.1) * 0.6,
    // Fire in the shade glows red, not brown.
    dim = (tone: number) => mixColour(tone, WING.outer.shade, dusk);
  return {
    shade: mixColour(dim(back.shade), WING.inner.shade, dusk * 0.6),
    base: dim(back.base),
    // No light catches the belly.
    tip: dim(mixColour(back.tip, back.base, Math.min(1, dusk * 3))),
  };
}

/** A small feather lying back along the body. Only its tip has an outline:
 *  its root is lost in the row before. */
function scale(
  g: G,
  s: Stage,
  at: { k: number; v: number; long: number; sway: number; root: number },
  tones: Tones,
  a: number,
  plain: boolean,
) {
  const root = on(at.k, at.v),
    next = on(at.k + 0.12, at.v * 0.97),
    turn = Math.atan2(next.y - root.y, next.x - root.x) + at.sway,
    c = Math.cos(turn),
    n = Math.sin(turn),
    wide = half(at.k) * 0.3 + 1.2,
    to = (along: number, across: number) =>
      s.at({
        x: root.x + c * along * at.long - n * across * wide,
        y: root.y + n * along * at.long + c * across * wide,
      }),
    tip = TIP.map(([l, w]) => to(l, w));
  g.lineStyle(2.8 * s.u, INK, a).strokePoints(tip);
  g.fillStyle(tones.shade, a).fillPoints(
    [to(0, -at.root), ...tip, to(0, at.root)],
    true,
  );
  // Its upper half is in the light.
  g.fillStyle(tones.base, a).fillPoints(
    [to(0, -at.root), ...tip.slice(0, 4), to(0, 0.12)],
    true,
  );
  if (plain) return;
  g.fillStyle(tones.tip, a).fillPoints(
    [to(0.5, -0.12), to(0.68, -0.6), to(0.95, -0.08), to(0.7, 0.1)],
    true,
  );
}

/** The whole body; `neck` draws the neck, under the first row. */
export function plumage(
  g: G,
  s: Stage,
  t: number,
  a: number,
  plain: boolean,
  neck: () => void,
) {
  solidShape(g, EGG.map(s.at), WING.outer.shade, INK, 2 * s.u, a);
  const rows = plain ? ROWS.filter((_, i) => i % 2 === 0) : ROWS;
  for (const [r, k] of rows.entries()) {
    if (r === rows.length - 1) neck();
    // Belly and back first, the middle over them; rows breathe in turn.
    const across = ACROSS.map((v) => v + (r % 2 ? 0.08 : -0.06)).sort(
      (p, q) => Math.abs(q) - Math.abs(p),
    );
    for (const v of across)
      scale(
        g,
        s,
        {
          k,
          v,
          long: (plain ? 1.5 : 1) * mix(20, 17, k),
          // The first row springs from the neck, each feather from a point.
          root: r === rows.length - 1 ? 0 : 0.7,
          sway: 0.03 * Math.sin(t * 5 - r * 0.8 + v),
        },
        tonesAt(k, v),
        a,
        plain,
      );
  }
}
