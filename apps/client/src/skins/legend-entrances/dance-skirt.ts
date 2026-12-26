import { mix } from "../fx-timing";
import { solidShape, type G, type Pt, type Stage } from "../signature/shapes";

/** A folklórico skirt: hot pink cotton, satin ribbons round it, white lace. */
const INK = 0x57103c;
const PINK = { base: 0xf0317f, lit: 0xff7db0, shade: 0xb81a5e };
/** What goes round it, from the waist out: how far in and out, its colour. */
const RIBBONS: [number, number, number][] = [
  [0.4, 0.45, 0xffd23e],
  [0.56, 0.64, 0x25bdb4],
  [0.74, 0.79, 0xffd23e],
  [0.87, 1, 0xfff6e8],
];

/** One half of the skirt, held up and out by a hand. */
export interface Sweep {
  /** 1 to the right, -1 to the left. */
  way: number;
  /** Its top edge and its bottom edge, in radians up from level. */
  top: number;
  bottom: number;
  /** How far it is flung out, 0 to 1, and how high at most. */
  out: number;
  high: number;
  /** How far the hem is behind the hand, in radians: the cloth's own swirl. */
  lag: number;
  /** How far the wearer has turned, in skirts gone by: the folds go round. */
  turned: number;
}
const WAIST: Pt = { x: 7, y: -31 };
const WIDE = 122,
  /** From the waist down to the floor. */
  DOWN = 33;

/** `k` from the waist (0) to the hem (1), `u` from the top edge down. */
export function onSkirt(sweep: Sweep, k: number, u: number, t: number): Pt {
  const a = mix(sweep.top, sweep.bottom, u) - sweep.lag * k * k,
    wave =
      1 +
      k *
        k *
        (0.045 * Math.sin(u * 15 - t * 9) + 0.03 * Math.sin(u * 27 + t * 5)),
    // The edges draw in a little, as cloth held in a hand does.
    held = 1 - 0.16 * Math.max(0, 1 - 2 * u) ** 6,
    r = k * wave * held * sweep.out;
  return {
    x: sweep.way * (WAIST.x + WIDE * r * Math.cos(a)),
    // Flung up by the hand, or hanging to the floor.
    y: Math.min(
      5,
      WAIST.y - (Math.sin(a) > 0 ? sweep.high : DOWN) * r * Math.sin(a),
    ),
  };
}

export function drawSkirt(
  g: G,
  s: Stage,
  sweep: Sweep,
  t: number,
  plain: boolean,
) {
  if (sweep.out < 0.03) return;
  const steps = plain ? 16 : 34,
    folds = plain ? 5 : 9,
    lace = 0.028,
    line = (k: number, scallop = 0) =>
      Array.from({ length: steps + 1 }, (_, i) => {
        const u = i / steps,
          tooth = scallop * Math.abs(Math.sin(u * Math.PI * 13));
        return s.at(onSkirt(sweep, k + tooth, u, t));
      }),
    between = (a: number, b: number, scallop = 0) => [
      ...line(a),
      ...line(b, scallop).reverse(),
    ];
  const side = (u: number) =>
    [0.02, 0.25, 0.5, 0.75].map((k) => s.at(onSkirt(sweep, k, u, t)));
  solidShape(
    g,
    [...side(0), ...line(1, lace), ...side(1).reverse()],
    PINK.base,
    INK,
    1.8 * s.u,
  );
  for (const [a, b, tone] of RIBBONS) {
    if (plain && b < 0.4) continue;
    g.fillStyle(tone).fillPoints(between(a, b, b === 1 ? lace : 0), true);
  }
  // The folds run from the waist to the hem, and go round with the wearer:
  // across the front to one side, and from the other side to the front.
  for (let i = 0; i < folds; i++) {
    const round = (i + 0.5) / folds - sweep.way * sweep.turned,
      c = round - Math.floor(round),
      seen = Math.min(1, 8 * c, 8 * (1 - c)),
      half = 0.3 / folds,
      fold = (u0: number, u1: number) => [
        ...[0.05, 0.4, 0.75, 1].map((k) => s.at(onSkirt(sweep, k, u0, t))),
        ...[1, 0.75, 0.4, 0.05].map((k) => s.at(onSkirt(sweep, k, u1, t))),
      ];
    g.fillStyle(INK, 0.34 * seen).fillPoints(
      fold(c, Math.min(1, c + half)),
      true,
    );
    g.fillStyle(0xffffff, 0.3 * seen).fillPoints(
      fold(Math.max(0, c - half * 1.1), c),
      true,
    );
  }
  // Seams where the lace is sewn on, and a row of holes in it.
  g.lineStyle(1.2 * s.u, INK, 0.65).strokePoints(line(0.87));
  if (plain) return;
  g.fillStyle(PINK.shade, 0.75);
  for (let i = 0; i < 13; i++) {
    const p = s.at(onSkirt(sweep, 0.95, (i + 0.5) / 13, t));
    g.fillEllipse(p.x, p.y, 3.4 * s.u, 3.4 * s.u, 8);
  }
}
