import type { Frame } from "../epic-signature-fx";

/**
 * Astrabun's ultimate in Hồn Việt: what the jade rabbit does in the moon. A
 * jade mortar stands beside it, bound in gold, and its pestle beats the
 * elixir, whose light jumps at every stroke. The moon itself is on its head.
 */
const INK = 0x23573f,
  JADE = 0x58c897,
  LIT = 0xc4f5dc,
  DEEP = 0x2f8f68,
  DARK = 0x174836,
  GOLD = 0xf2c14e,
  ELIXIR = 0xfff3bd;
/** How far beside it, and the mortar's own measures, in motif units. */
const OUT = 34,
  WIDE = 9,
  HIGH = 13,
  /** How deep the open mouth looks from a little above. */
  MOUTH = 2.9;
/** The pestle's outline round its foot: across, and up. */
const PESTLE = [
  [-0.4, 0],
  [-1.6, 2.4],
  [-0.2, 6.4],
  [-0.2, 16],
  [-1.8, 19.4],
  [-1.2, 23],
  [0.4, 24.4],
  [2.4, 24.4],
  [4, 23],
  [4.6, 19.4],
  [3, 16],
  [3, 6.4],
  [4.4, 2.4],
  [3.2, 0],
] as const;
/** Where the elixir jumps to, from the mouth. */
const DROPS = [
  [-6, 6],
  [-1, 10],
  [6, 7],
] as const;
/** One stroke: a slow lift and a quick fall, 0 at the bottom. Its foot never leaves the mortar. */
const stroke = (t: number) => {
  const u = (t % 900) / 900;
  return u < 0.7
    ? Math.sin((u / 0.7) * (Math.PI / 2))
    : Math.cos(((u - 0.7) / 0.3) * (Math.PI / 2));
};

export function jadeMortarMotif(f: Frame) {
  const g = f.under,
    { s } = f,
    grown = Math.min(1, f.boost);
  const x = f.x - OUT * s,
    at = (dx: number, up: number) => ({
      x: x + dx * s,
      y: f.ground - up * s * grown,
    });
  const lift = stroke(f.t) * 7;
  /** The mouth's rim, seen a little from above: `near` its front half. */
  const rim = (near: boolean, grow = 0) =>
    Array.from({ length: 7 }, (_, i) => {
      const turn = (i / 6) * Math.PI;
      return at(
        -Math.cos(turn) * (WIDE + grow),
        HIGH + Math.sin(turn) * (MOUTH + grow) * (near ? -1 : 1),
      );
    });
  /** One side of the cup, from the lip down to the foot. */
  const side = (way: 1 | -1, grow = 0) => [
    at(way * (WIDE * 0.98 + grow), 9.4),
    at(way * (WIDE * 0.76 + grow), 4.6),
    at(way * (WIDE * 0.5 + grow), 2.8),
    at(way * (WIDE * 0.8 + grow), 0.6),
    at(way * (WIDE * 0.7 + grow), -0.8 - grow),
  ];
  if (f.full)
    g.fillStyle(0x000000, 0.18).fillEllipse(x, f.ground, 24 * s, 5 * s);
  // The whole of it in ink, then the open mouth and the dark inside.
  g.fillStyle(INK, 1).fillPoints(
    [...rim(false, 1.2), ...side(1, 1.2), ...side(-1, 1.2).reverse()],
    true,
  );
  const mouth = at(0, HIGH);
  g.fillStyle(LIT, 1).fillEllipse(
    mouth.x,
    mouth.y,
    WIDE * 2 * s,
    MOUTH * 2 * s,
  );
  g.fillStyle(DARK, 1).fillEllipse(
    mouth.x,
    mouth.y - 0.2 * s,
    WIDE * 1.62 * s,
    MOUTH * 1.36 * s,
  );
  // The pestle: slim where it is held, a round head at each end, lit down its left.
  const pestle = (grow: number) =>
    PESTLE.map(([dx, up]) =>
      at(
        dx + Math.sign(dx - 1.4) * grow + (up / 24) * 2,
        HIGH - 7 + lift + up + (up > 20 ? grow : 0),
      ),
    );
  g.fillStyle(INK, 1).fillPoints(pestle(1.1), true);
  g.fillStyle(JADE, 1).fillPoints(pestle(0), true);
  const shine = (up: number) => at(0.4 + (up / 24) * 2, HIGH - 7 + lift + up);
  g.lineStyle(1.1 * s, LIT, 1).lineBetween(
    shine(8).x,
    shine(8).y,
    shine(22).x,
    shine(22).y,
  );
  // The cup in front of it, round: light on its left, shade on its right.
  g.fillStyle(JADE, 1).fillPoints(
    [...rim(true), ...side(1), ...side(-1).reverse()],
    true,
  );
  g.fillStyle(DEEP, 0.7).fillPoints(
    [
      at(WIDE * 0.42, HIGH - MOUTH * 0.9),
      at(WIDE, HIGH),
      ...side(1),
      at(WIDE * 0.14, -0.8),
      at(WIDE * 0.22, 3),
      at(WIDE * 0.46, 7),
    ],
    true,
  );
  if (f.full)
    g.fillStyle(LIT, 0.75).fillEllipse(
      at(-WIDE * 0.58, 0).x,
      at(0, 7.4).y,
      2.4 * s,
      4 * s,
    );
  // A gold band round its waist, and the thick lip it is lifted by.
  g.lineStyle(1.5 * s, GOLD, 1).strokePoints(
    [-0.78, -0.4, 0, 0.4, 0.78].map((u) =>
      at(u * WIDE, 5.6 - (1 - u * u) * 1.7),
    ),
  );
  g.lineStyle(2.2 * s, LIT, 1).strokePoints(rim(true));
  // The elixir's light jumps out as the pestle lands and fades as it lifts.
  const glow = 1 - Math.min(1, lift / 6);
  if (glow > 0.02) {
    g.fillStyle(ELIXIR, 0.9 * glow);
    for (const [dx, up] of DROPS) {
      const spot = at(
        dx * (1.3 - glow * 0.3),
        HIGH + 1 + up * (1.2 - glow * 0.6),
      );
      g.fillCircle(spot.x, spot.y, 1.5 * s);
    }
  }
}
