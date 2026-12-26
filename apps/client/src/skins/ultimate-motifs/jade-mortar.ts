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
  GOLD = 0xf2c14e,
  ELIXIR = 0xfff3bd;
/** How far beside it, and the mortar's own measures, in motif units. */
const OUT = 34,
  WIDE = 9,
  HIGH = 13;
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
  if (f.full)
    g.fillStyle(0x000000, 0.18).fillEllipse(x, f.ground, 22 * s, 4.6 * s);
  // The pestle, thick at both ends, stands in the mortar.
  const foot = at(0.6, HIGH - 8 + lift),
    top = at(2.6, HIGH + 16 + lift);
  g.lineStyle(5 * s, INK, 1).lineBetween(foot.x, foot.y, top.x, top.y);
  g.lineStyle(3 * s, JADE, 1).lineBetween(foot.x, foot.y, top.x, top.y);
  g.fillStyle(INK, 1).fillEllipse(top.x, top.y, 8.4 * s, 8 * s);
  g.fillStyle(LIT, 1).fillEllipse(top.x, top.y, 5.8 * s, 5.4 * s);
  // The mortar: a deep cup on a foot.
  const cup = (grow: number) => [
    at(-WIDE - grow, HIGH + grow * 0.4),
    at(-WIDE * 0.72 - grow, 4),
    at(-WIDE * 0.5 - grow, 3),
    at(-WIDE * 0.78 - grow, -grow),
    at(WIDE * 0.78 + grow, -grow),
    at(WIDE * 0.5 + grow, 3),
    at(WIDE * 0.72 + grow, 4),
    at(WIDE + grow, HIGH + grow * 0.4),
  ];
  g.fillStyle(INK, 1).fillPoints(cup(1.2), true);
  g.fillStyle(JADE, 1).fillPoints(cup(0), true);
  g.fillStyle(DEEP, 0.55).fillPoints(
    [at(3, HIGH), at(2.4, 0), at(WIDE * 0.78, 0), at(WIDE, HIGH)],
    true,
  );
  const lip = at(0, HIGH);
  g.lineStyle(1.8 * s, GOLD, 1).lineBetween(
    at(-WIDE * 0.86, 8.4).x,
    at(0, 8.4).y,
    at(WIDE * 0.86, 8.4).x,
    at(0, 8.4).y,
  );
  // Its near lip, in front of the pestle.
  g.lineStyle(2 * s, LIT, 1).lineBetween(
    lip.x - WIDE * s,
    lip.y,
    lip.x + WIDE * s,
    lip.y,
  );
  // The elixir's light jumps out as the pestle lands and fades as it lifts.
  const glow = 1 - Math.min(1, lift / 6);
  if (glow > 0.02) {
    g.fillStyle(ELIXIR, 0.9 * glow);
    for (const [dx, up] of [
      [-6, 6],
      [-1, 10],
      [6, 7],
    ] as const) {
      const spot = at(
        dx * (1.3 - glow * 0.3),
        HIGH + 1 + up * (1.2 - glow * 0.6),
      );
      g.fillCircle(spot.x, spot.y, 1.5 * s);
    }
  }
}
