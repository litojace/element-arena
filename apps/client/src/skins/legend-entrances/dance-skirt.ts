import { mix } from "../fx-timing";
import { solidShape, type G, type Pt, type Stage } from "../signature/shapes";

/**
 * A folklórico skirt on its wearer: hot pink cotton, satin ribbons round it,
 * white lace. It is gathered at the waist, falls to the floor in front of
 * them, and is held out by its hem at either side, as high as its dancer
 * lifts it.
 */
const INK = 0x57103c;
const PINK = { base: 0xf0317f, lit: 0xff7db0, shade: 0xb81a5e };
/** What goes round it, from the waist out: how far in and out, its colour. */
const RIBBONS: [number, number, number][] = [
  [0.42, 0.48, 0xffd23e],
  [0.58, 0.67, 0x25bdb4],
  [0.76, 0.81, 0xffd23e],
  [0.88, 1, 0xfff6e8],
];

export interface Skirt {
  /** Where each hand holds the hem: how far out, and how high. */
  left: Pt;
  right: Pt;
  /** How far it has whirled open, 0 (gathered at the waist) to 1. */
  open: number;
  /** How wide it still is as the last of the turn winds it in, 1 at first. */
  wide: number;
  /** How far its waistband has dropped, 0 (worn) to 1: the cloth then lies on
   *  the floor as a low ring round the feet. */
  dropped: number;
  /** How high the wearer is off the floor: the waist goes with them, the hem
   *  stays down. */
  hop: number;
  /** How far the hem is behind the waist as it turns: the cloth's swirl. */
  lag: number;
  /** How far the wearer has turned, in skirts gone by: the folds go round. */
  turned: number;
}
/** The band round the waist: half how wide, and how high it sits. */
const WAIST = { half: 15, y: -21 };
/** The same of the band once it lies on the floor. */
const LYING = { half: 21, y: -2 };
/** How many flutes its hem falls in, across the front. */
const FLUTES = 11;
/** Where the hem reaches the floor, in front of the feet. */
export const FLOOR = 9;

/**
 * A point of it: `k` from the waist (0) to the hem (1), `v` from the left
 * hand (-1) past the front (0) to the right hand (1).
 */
export function onSkirt(skirt: Skirt, k: number, v: number, t: number): Pt {
  const m = Math.min(1, Math.abs(v)),
    side = v < 0 ? -1 : 1,
    hand = v < 0 ? skirt.left : skirt.right,
    round = (m * Math.PI) / 2,
    wave =
      1 +
      k *
        k *
        (0.03 * Math.sin(v * 11 - t * 9) + 0.02 * Math.sin(v * 19 + t * 5)),
    // Fluted all round, the flutes going with the turn.
    flute = 2.6 * k * k * Math.sin((v - 2 * skirt.turned) * FLUTES * Math.PI),
    hip = {
      x: side * mix(WAIST.half, LYING.half, skirt.dropped) * Math.sin(round),
      y: mix(
        WAIST.y + 4 * Math.cos(round) - skirt.hop,
        LYING.y + 3 * Math.cos(round),
        skirt.dropped,
      ),
    },
    hem = {
      x: side * hand.x * skirt.wide * Math.sin(round) ** 0.86 * wave,
      // From the floor in front, up round the side into the hand.
      y: mix(FLOOR, hand.y, (1 - Math.cos(round)) ** 1.25) * wave,
    },
    // It drops to the floor first and spreads along it.
    down = k * Math.min(1, 3 * skirt.open);
  return {
    x:
      mix(hip.x, hem.x, k * skirt.open) -
      skirt.lag * 26 * k * k * Math.cos(round) * skirt.wide,
    // Between waist and hand the cloth hangs in a bow.
    y:
      mix(hip.y, hem.y, down) +
      (9 * Math.sin(Math.PI * k) * m ** 3 + flute) * skirt.open,
  };
}

/** Its far side, seen inside over the front's edge: under the wearer. */
export function drawSkirtBack(g: G, s: Stage, skirt: Skirt, t: number) {
  if (skirt.open < 0.03) return;
  const edge = (v: number, rise: number) =>
      [0, 0.2, 0.4, 0.6, 0.8, 0.97].map((k) => {
        const p = onSkirt(skirt, k, v, t);
        return s.at({
          x: p.x,
          y: p.y - rise * Math.sin(Math.PI * k) * skirt.open,
        });
      }),
    ring = (rise: number) => [...edge(-1, rise).reverse(), ...edge(1, rise)];
  solidShape(
    g,
    [...ring(9), ...ring(-3).reverse()],
    PINK.shade,
    INK,
    1.8 * s.u,
  );
}

/** Its front, over the wearer from the waist down. */
export function drawSkirt(
  g: G,
  s: Stage,
  skirt: Skirt,
  t: number,
  plain: boolean,
) {
  if (skirt.open < 0.03) return;
  const steps = plain ? 22 : 44,
    folds = FLUTES,
    lace = 0.035,
    line = (k: number, scallop = 0) =>
      Array.from({ length: steps + 1 }, (_, i) => {
        const u = i / steps,
          tooth = scallop * Math.abs(Math.sin(u * Math.PI * 22));
        return s.at(onSkirt(skirt, k + tooth, u * 2 - 1, t));
      }),
    between = (a: number, b: number, scallop = 0) => [
      ...line(a),
      ...line(b, scallop).reverse(),
    ],
    edge = (v: number) =>
      [0.02, 0.2, 0.4, 0.6, 0.8].map((k) => s.at(onSkirt(skirt, k, v, t)));
  solidShape(
    g,
    [...line(0), ...edge(1), ...line(1, lace).reverse(), ...edge(-1).reverse()],
    PINK.base,
    INK,
    1.8 * s.u,
  );
  for (const [a, b, tone] of RIBBONS)
    g.fillStyle(tone).fillPoints(between(a, b, b === 1 ? lace : 0), true);
  // The folds run from the waist to the hem, and go round with the wearer.
  for (let i = 0; i < folds; i++) {
    const round = (i + 0.5) / folds - skirt.turned,
      c = (round - Math.floor(round)) * 2 - 1,
      seen = Math.min(1, 6 * (1 - Math.abs(c))),
      half = (plain ? 0.8 : 0.72) / folds,
      fold = (v0: number, v1: number) => [
        ...[0.03, 0.4, 0.75, 1].map((k) => s.at(onSkirt(skirt, k, v0, t))),
        ...[1, 0.75, 0.4, 0.03].map((k) => s.at(onSkirt(skirt, k, v1, t))),
      ];
    g.fillStyle(INK, 0.34 * seen).fillPoints(
      fold(c, Math.min(1, c + half)),
      true,
    );
    g.fillStyle(0xffffff, 0.3 * seen).fillPoints(
      fold(Math.max(-1, c - half * 1.1), c),
      true,
    );
  }
  // Seams where the lace is sewn on, and a row of holes in it.
  g.lineStyle(1.2 * s.u, INK, 0.65).strokePoints(line(0.88));
  // The band it is gathered on.
  const band = line(0).filter((_, i) => i % 4 === 0);
  g.lineStyle(5.6 * s.u, INK).strokePoints(band);
  g.lineStyle(3.2 * s.u, RIBBONS[0]![2]).strokePoints(band);
  if (plain) return;
  g.fillStyle(PINK.shade, 0.75);
  for (let i = 0; i < 25; i++) {
    const p = s.at(onSkirt(skirt, 0.95, (i + 0.5) / 12.5 - 1, t));
    g.fillEllipse(p.x, p.y, 3.2 * s.u, 3.2 * s.u, 8);
  }
}
