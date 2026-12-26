import { mix } from "../fx-timing";
import {
  arc,
  curveAt,
  disc,
  limb,
  roundOff,
  solidShape,
  turned,
  type G,
  type Pt,
} from "../signature/shapes";
import { GOLD, HAIR, type Body, type Pose } from "./buffalo-tones";

/**
 * The Golden Buffalo's head (golden-buffalo.ts), turned to the player: a
 * water buffalo's, so a long flat face with a broad dark nose, ears out low,
 * and wide flattened horns that sweep out and back in one ridged crescent.
 */
const HORN = { ink: 0x3a2413, base: 0xb9a184, lit: 0xe9d9bb, shade: 0x7d6349 };
const NOSE = { base: 0x4c2b1c, lit: 0x8a5b42 };
const RING = 0xffd23c;

type Local = (x: number, y: number) => Pt;
/** One of each side: `x` turns a distance from the middle to that side. */
const both = (draw: (x: (v: number) => number) => void) => {
  for (const way of [-1, 1]) draw((v) => v * way);
};

/** How wide a horn is, `k` along it: broad at the brow, a point at the tip. */
const hornHalf = (k: number) => mix(8.6, 0.6, k ** 1.5);

function horns(g: G, b: Body, p: Local, plain: boolean) {
  both((x) => {
    const line = [
        p(x(4), -17),
        p(x(21), -21),
        p(x(36), -20),
        p(x(45), -27),
        p(x(44), -38),
        p(x(36), -44),
      ],
      half = (k: number) => hornHalf(k) * b.u,
      side = (of: (k: number) => number, k: number) => {
        const q = curveAt(line, k),
          r = curveAt(line, k + 0.01),
          l = Math.hypot(r.x - q.x, r.y - q.y) || 1,
          // To the outer, lower edge of the crescent on either side.
          w = of(k) * x(1);
        return {
          x: q.x - ((r.y - q.y) / l) * w,
          y: q.y + ((r.x - q.x) / l) * w,
        };
      };
    solidShape(
      g,
      limb(line, half, plain ? 10 : 16),
      HORN.base,
      HORN.ink,
      1.8 * b.u,
    );
    // Flat, not round: a lit upper face over a dark edge below.
    const ks = Array.from({ length: plain ? 7 : 11 }, (_, i) => i / 11);
    g.fillStyle(HORN.lit).fillPoints(
      [
        ...ks.map((k) => side((q) => -half(q) * 0.72, k)),
        ...[...ks].reverse().map((k) => side((q) => half(q) * 0.12, k)),
      ],
      true,
    );
    if (plain) return;
    g.lineStyle(1.3 * b.u, HORN.shade);
    for (const k of [0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68])
      g.strokePoints([
        side((q) => -half(q) * 0.8, k),
        side(() => 0, k + 0.02),
        side((q) => half(q) * 0.8, k),
      ]);
  });
}

function ears(g: G, b: Body, p: Local) {
  both((x) => {
    const ear = (grow: number) =>
      roundOff(
        [
          p(x(14), -8 * grow),
          p(x(14 + 14 * grow), -9 * grow + 1),
          p(x(14 + 25 * grow), 0),
          p(x(14 + 15 * grow), 6 * grow),
          p(x(14), 3 * grow),
        ],
        3,
      );
    solidShape(g, ear(1), GOLD.shade, GOLD.ink, 1.5 * b.u);
    g.fillStyle(0xf3b48a).fillPoints(ear(0.6), true);
  });
}

function face(g: G, b: Body, p: Local, plain: boolean) {
  const per = plain ? 2 : 4;
  solidShape(
    g,
    roundOff(
      [
        p(-15, -18),
        p(0, -21),
        p(15, -18),
        p(18, -5),
        p(13, 11),
        p(12, 20),
        p(15, 30),
        p(10, 39),
        p(0, 41),
        p(-10, 39),
        p(-15, 30),
        p(-12, 20),
        p(-13, 11),
        p(-18, -5),
      ],
      per,
    ),
    GOLD.base,
    GOLD.ink,
    1.9 * b.u,
  );
  // Light down the flat of its face.
  g.fillStyle(GOLD.lit).fillPoints(
    roundOff(
      [
        p(-7, -12),
        p(0, -14),
        p(7, -12),
        p(5.5, 6),
        p(5, 19),
        p(-5, 19),
        p(-5.5, 6),
      ],
      3,
    ),
    true,
  );
  // A dark forelock between the horns.
  solidShape(
    g,
    [
      p(-8, -21),
      p(-5, -11),
      p(-2, -15),
      p(1, -8),
      p(4, -15),
      p(7, -12),
      p(8, -21),
      p(0, -24),
    ],
    HAIR,
    GOLD.ink,
    1 * b.u,
  );
}

function muzzle(g: G, b: Body, p: Local, plain: boolean) {
  // Broad and dark, wet along its top.
  solidShape(
    g,
    roundOff(
      [
        p(-13, 21),
        p(0, 18.5),
        p(13, 21),
        p(15, 28),
        p(8, 33),
        p(-8, 33),
        p(-15, 28),
      ],
      plain ? 2 : 4,
    ),
    NOSE.base,
    GOLD.ink,
    1.3 * b.u,
  );
  g.fillStyle(NOSE.lit).fillPoints(
    roundOff([p(-9, 21.6), p(0, 20), p(9, 21.6), p(6, 23.6), p(-6, 23.6)], 2),
    true,
  );
  g.fillStyle(0x1c0d08);
  both((x) => {
    const n = p(x(7.6), 27.4);
    g.fillEllipse(n.x, n.y, 5.4 * b.u, 3.8 * b.u, 10);
  });
  // A calm smile under it.
  g.lineStyle(1.5 * b.u, GOLD.ink).strokePoints([
    p(-8, 35),
    p(-4, 37.2),
    p(0, 37.6),
    p(4, 37.2),
    p(8, 35),
  ]);
  const ring = arc(p(0, 30), 4.8 * b.u, 5.2 * b.u, 0.1, Math.PI - 0.1, 9);
  g.lineStyle(3.4 * b.u, GOLD.ink).strokePoints(ring);
  g.lineStyle(1.8 * b.u, RING).strokePoints(ring);
}

function eyes(g: G, b: Body, p: Local) {
  both((x) => {
    const e = p(x(11), 0);
    g.fillStyle(GOLD.ink).fillEllipse(e.x, e.y, 10.4 * b.u, 12 * b.u, 18);
    g.fillStyle(0x2a1206).fillEllipse(e.x, e.y, 8.8 * b.u, 10.4 * b.u, 16);
    const shine = p(x(11) - 1.7, -2.4),
      low = p(x(11) + 1.8, 2.8);
    disc(g.fillStyle(0xffffff), shine.x, shine.y, 2.3 * b.u);
    disc(g.fillStyle(0xffdf9a), low.x, low.y, 1.2 * b.u);
    // Brows held high: proud, not cross.
    g.lineStyle(2 * b.u, GOLD.ink).strokePoints([
      p(x(5.4), -7.6),
      p(x(10.6), -10.6),
      p(x(16.6), -9.4),
    ]);
  });
}

export function drawBuffaloHead(
  g: G,
  b: Body,
  { toss, paw }: Pose,
  plain: boolean,
) {
  // Up as it holds its hoof out; down as it swings: the horns stay under the
  // rider's bar.
  const y = -58 - 2 * paw + 38 * Math.abs(toss),
    p = turned(b.at(92, y), toss, b.u);
  ears(g, b, p);
  horns(g, b, p, plain);
  face(g, b, p, plain);
  muzzle(g, b, p, plain);
  eyes(g, b, p);
}
