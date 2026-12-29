import {
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { FRONT } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit } from "../../types";
import { buttonOn, GOLD } from "../kit/gold";
import { BRICK, CREAM, HIDE, INK, RED, ROPE, STRIPE } from "./cloth";

const BELT_AT = 147;
const run = (on: Drape, spots: readonly Pt[]) =>
  smooth(
    spots.map(([u, v]): Pt => {
      const { x, y } = on.spot(Math.max(-0.99, Math.min(0.99, u)), v);
      return [x, y];
    }),
    false,
  );
const webbing = (d: string) =>
  line(d, INK, 8.2) + line(d, HIDE.base, 5) + line(d, HIDE.light, 1.1, 0.8);
/** A brass ring, two straps meeting on it. */
const ring =
  `<circle r="5" fill="none" stroke="${INK}" stroke-width="6"/><circle r="5" fill="none" stroke="${GOLD.mid}" stroke-width="3"/>` +
  line("M-4.4 -2.6A5 5 0 0 1 0 -5", GOLD.lit, 1.3);
/** A snap hook hanging off the belt, ready for the next line. */
const hook =
  line("M0 0V4", INK, 5) +
  line("M0 0V4", GOLD.mid, 2.4) +
  group(
    path(
      "M-3.6 0Q-4 -3 0 -3Q4 -3 3.6 0V7Q4 10.4 0 10.4Q-4 10.4 -3.6 7Z",
      "none",
      ` stroke="${INK}" stroke-width="5.2"`,
    ) +
      path(
        "M-3.6 0Q-4 -3 0 -3Q4 -3 3.6 0V7Q4 10.4 0 10.4Q-4 10.4 -3.6 7Z",
        "none",
        ` stroke="${GOLD.mid}" stroke-width="2.5"`,
      ) +
      line("M-3.6 1V6", GOLD.lit, 1),
    "translate(0 7)",
  );
const BELT = { v: BELT_AT, wide: 6.4, leather: HIDE, ink: INK };
/** The knot of its sash, tied to one side of the belt, round (0, 0). */
const knot = (k: Kit) =>
  k.form("M-3 1L-6.4 12.6L-.6 11.6L2.6 1Z", RED.base, "") +
  k.form(
    "M-1 1L1.4 14L7 12.4L4.4 0Z",
    RED.base,
    line("M1.4 3L4 12.4", RED.deep, 1.4),
  ) +
  k.form(
    "M-4.4 -3.4Q0 -5.4 4.4 -3.4Q6.2 0 4.4 3.4Q0 5.4 -4.4 3.4Q-6.2 0 -4.4 -3.4Z",
    RED.base,
    line("M-2.4 -2Q0 -3 2.4 -2", RED.light, 1.2),
  );
/** The broad end of its red sash, hung over the belt: straight, fringed with rope. */
export const SASH_END = flapOverTail({
  top: 148,
  foot: 161.6,
  wide: [17, 19],
  cloth: RED,
  worn: (_, on) => line(on.level(157.6), ROPE.mid, 1.6),
  belt: {
    art: () =>
      belt(SHIRT.on.front, "up", BELT) +
      buttonOn(SHIRT.on.front, INK, 0, BELT_AT, 2.8),
    at: [149.2, 156.8],
  },
  hungBy: (k, on) => {
    const threads = on
      .along(161.6, -0.94, 0.94, 11)
      .map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}v4`)
      .join("");
    return (
      line(threads, INK, 4.4) +
      line(threads, ROPE.lit, 1.9) +
      group(knot(k), "translate(113 151.6) scale(.86)")
    );
  },
});
/** What keeps it on the ropes: straps to a ring on the chest, and a belt. */
const straps = (on: Drape, dir: RedesignView, c: number) =>
  (dir === "up"
    ? webbing(
        run(on, [
          [-0.62, 108],
          [-0.2, 122],
          [0, 130],
        ]),
      ) +
      webbing(
        run(on, [
          [0.62, 108],
          [0.2, 122],
          [0, 130],
        ]),
      ) +
      webbing(
        run(on, [
          [0, 130],
          [0, BELT_AT],
        ]),
      )
    : webbing(
        run(on, [
          [c - 0.66, 108],
          [c - 0.3, 121],
          [c, 129],
        ]),
      ) +
      webbing(
        run(on, [
          [c + 0.66, 108],
          [c + 0.3, 121],
          [c, 129],
        ]),
      ) +
      webbing(
        run(on, [
          [c, 129],
          [c, BELT_AT],
        ]),
      )) +
  belt(on, dir, { ...BELT, below: { fill: BRICK.base, to: 168 } }) +
  sewn(ring, on.spot(dir === "up" ? 0 : c, 129.6)) +
  (dir === "up"
    ? buttonOn(on, INK, 0, BELT_AT, 2.8)
    : sewn(ring, on.spot(c, BELT_AT), 0.9));
export const harness = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = FRONT[dir];
  return (
    seat(k, dir, BRICK) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: CREAM,
      ink: INK,
      sewnOn: () =>
        [117, 124, 131, 138]
          .map((v) => line(on.level(v), STRIPE, 2.5))
          .join("") + straps(on, dir, c),
    }) +
    (dir === "up" ? "" : sewn(hook, on.spot(c + 0.52, BELT_AT + 2.4))) +
    standCollar(k, dir, {
      cloth: RED,
      lining: RED.deep,
      tall: 8,
      gap: 6,
    })
  );
};
