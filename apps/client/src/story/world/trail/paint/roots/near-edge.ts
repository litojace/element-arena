/**
 * The nearest of the finale's hall and its tunnel, along the picture's foot
 * and its top: roots that come up out of the ground before us and go down
 * again, dark against the light behind them. They frame the hall and give
 * it a near side; none reaches a stop's stars or a small comic's ring.
 */
import { bloom, rng, type Ctx } from "../../../../comic/scenery/paint/brush";
import { SHOWN_H } from "../trail-frame";
import type { HallRoot } from "./hall-roots";
import { stopX } from "./place";
import { paintGrownTogether } from "./root-paint";
import type { P } from "./rim";

const LOW = SHOWN_H + 30;

/** One that rises to `top` between two places on the foot. */
const arching = (
  from: number,
  to: number,
  top: number,
  thick: number,
  seed: number,
  notes: readonly number[] = [],
): HallRoot => {
  const mid = (from + to) / 2;
  const points: P[] = [
    [from, LOW],
    [from + (mid - from) * 0.42, top + (LOW - top) * 0.36],
    [mid, top],
    [to + (mid - to) * 0.42, top + (LOW - top) * 0.44],
    [to, LOW],
  ];
  return {
    points,
    from: thick,
    to: thick * 0.7,
    look: { seed, moss: 0.5 },
    grows: {},
    notes,
    feeds: true,
  };
};

const between = (i: number, share = 0.5) => stopX(i + share);
export const NEAR_ROOTS: readonly HallRoot[] = [
  arching(between(2, 0.3), between(2, 0.76), 726, 38, 1701, [6]),
  arching(between(3, 0.4), between(3, 0.74), 758, 22, 1702, [5]),
  arching(between(4, 0.04), between(4, 0.26), 758, 22, 1708, [4]),
  arching(between(4, 0.38), between(4, 0.84), 722, 44, 1703),
  arching(between(4, 0.5), between(4, 1.02), 748, 24, 1704),
  arching(between(5, 0.34), between(5, 0.72), 728, 36, 1705),
  arching(between(5, 1.02), between(5, 1.62), 700, 56, 1706),
  arching(between(5, 1.5), between(5, 2.3), 722, 44, 1707),
];

export function nearEdge(c: Ctx) {
  for (const root of NEAR_ROOTS) paintGrownTogether(c, [root]);
}

/** They stand between us and the light: dark, after the light is laid. */
export function nearShade(c: Ctx, width: number) {
  const r = rng(1721);
  c.save();
  c.globalCompositeOperation = "multiply";
  for (let x = stopX(2) + 120; x < width + 80; x += 90)
    bloom(c, x + r() * 40, SHOWN_H + 12, 150, 60, [30, 24, 44], 0.5);
  c.restore();
}
