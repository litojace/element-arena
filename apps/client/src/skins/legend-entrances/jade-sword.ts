import { mix } from "../fx-timing";
import {
  curveAt,
  cutStar,
  disc,
  limb,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/** Hua Yun's flying sword: a slim jade blade that sweeps up to its tip, gold fittings, a red silk tassel. */
const JADE = { ink: 0x0d3b38, base: 0x6fdcb4, lit: 0xdcfff0, shade: 0x2fa588 };
const GOLD = { ink: 0x6a3606, base: 0xffc23a, lit: 0xfff0a8, shade: 0xe28a1c };
const RED = { ink: 0x4a0b16, base: 0xe02f3f, lit: 0xff7f72 };
const STAR = { ink: GOLD.ink, lit: 0xffffff, shade: 0xffd45e };

export interface Flight {
  /** Where its middle is, how big it is, and how it is tilted. */
  at: Pt;
  size: number;
  tilt: number;
}
/** From the blade's tip to its guard, and to the end of its grip. */
const TIP = -122,
  GUARD = 50,
  END = 84;
/** The seven stars let into the blade, the Dipper's: where along it. */
const STARS = [38, 21, 3, -13, -36, -58, -82];
/** How high over the blade's middle its flat is seen. */
const HALF = 6.9;
/** How far the blade has swept up, `x` along it. */
const bend = (x: number) => -19 * (Math.max(0, GUARD - x) / (GUARD - TIP)) ** 2;

/** `lit`: how many of the seven stars are alight. */
export function drawJadeSword(
  g: G,
  s: Stage,
  fly: Flight,
  t: number,
  lit: number,
  plain: boolean,
) {
  const u = s.u * fly.size,
    p = turned(s.at(fly.at), fly.tilt, u),
    line = 1.6 * s.u * Math.max(0.5, fly.size),
    half = (x: number) =>
      x < TIP + 26 ? HALF * ((x - TIP) / 26) ** 0.7 : HALF,
    // On the blade: along it, and off its middle line as it sweeps.
    b = (x: number, y: number) => p(x, bend(x) + y),
    xs = [TIP, TIP + 4, TIP + 12, TIP + 26, -70, -40, -10, 20, GUARD],
    edge = (way: number) => xs.map((x) => b(x, way * half(x)));
  // The silk that streams off the pommel.
  for (const lane of plain ? [0] : [1, 0]) {
    const silk = [0, 0.33, 0.66, 1].map((k) =>
        p(
          END + 2 + 50 * k,
          (lane ? 7 : -2) * k + 6 * k * Math.sin(t * 11 - k * 5 + lane * 1.4),
        ),
      ),
      cloth = limb(silk, (k) => mix(2.4, 5.4, k) * u, 9);
    solidShape(g, cloth, lane ? 0xa51729 : RED.base, RED.ink, line * 0.8);
    if (!plain && !lane)
      g.lineStyle(1.2 * u, RED.lit, 0.9).strokePoints(
        [0.1, 0.4, 0.7, 0.95].map((k) => curveAt(silk, k)),
      );
  }
  solidShape(g, [...edge(-1), ...edge(1).reverse()], JADE.base, JADE.ink, line);
  g.fillStyle(JADE.shade).fillPoints(
    [...xs.map((x) => b(x, 0)), ...edge(1).reverse()],
    true,
  );
  g.fillStyle(JADE.lit).fillPoints(
    [
      b(TIP + 5, -0.8),
      ...xs.slice(2).map((x) => b(x, -half(x) * 0.84)),
      ...xs
        .slice(3)
        .reverse()
        .map((x) => b(x, -half(x) * 0.4)),
    ],
    true,
  );
  g.lineStyle(1.2 * u, JADE.ink, 0.6).strokePoints(xs.map((x) => b(x, 0)));
  // The Dipper, star by star, on the thread that joins them.
  if (!plain)
    g.lineStyle(1 * u, GOLD.base, 0.9).strokePoints(
      STARS.map((x, i) => b(x, i % 2 ? 1.4 : -1.4)),
    );
  STARS.forEach((x, i) => {
    const on = Math.max(0, Math.min(1, lit - i)),
      c = b(x, i % 2 ? 1.4 : -1.4);
    if (on < 1 && !plain) disc(g.fillStyle(GOLD.shade), c.x, c.y, 2.2 * u);
    if (on > 0) cutStar(g, c.x, c.y, 7.4 * u * on, STAR, 1, fly.tilt);
  });
  // The grip, bound in red cord, and the pommel's ring.
  const grip = [p(GUARD, -4), p(END, -3.6), p(END, 3.6), p(GUARD, 4)];
  solidShape(g, grip, RED.base, RED.ink, line);
  if (!plain) {
    g.lineStyle(1.4 * u, RED.ink, 0.8);
    for (let x = GUARD + 8; x < END - 2; x += 6)
      g.strokePoints([p(x, -3.8), p(x + 3.4, 3.8)]);
  }
  solidShape(
    g,
    [
      [END - 2, -5],
      [END + 5, -6.4],
      [END + 9, 0],
      [END + 5, 6.4],
      [END - 2, 5],
    ].map(([x, y]) => p(x, y)),
    GOLD.base,
    GOLD.ink,
    line,
  );
  // The guard: a cloud head of gold, open toward the blade.
  solidShape(
    g,
    [
      [GUARD - 9, 0],
      [GUARD - 7, -8],
      [GUARD - 13, -14],
      [GUARD - 5, -20],
      [GUARD + 4, -15],
      [GUARD + 7, -6],
      [GUARD + 7, 6],
      [GUARD + 4, 15],
      [GUARD - 5, 20],
      [GUARD - 13, 14],
      [GUARD - 7, 8],
    ].map(([x, y]) => p(x, y)),
    GOLD.base,
    GOLD.ink,
    line,
  );
  g.fillStyle(GOLD.lit).fillPoints(
    [
      [GUARD - 8, -13.4],
      [GUARD - 4, -17],
      [GUARD + 1, -13],
      [GUARD + 3, -5],
      [GUARD - 2, -7],
    ].map(([x, y]) => p(x, y)),
    true,
  );
  const gem = p(GUARD, 0);
  disc(g.fillStyle(RED.ink), gem.x, gem.y, 4.4 * u);
  disc(g.fillStyle(RED.base), gem.x, gem.y, 3.2 * u);
  disc(g.fillStyle(0xffffff, 0.9), gem.x - u, gem.y - u, 1 * u);
}
