import {
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import { lensesAside, type LensAside } from "../../props/lenses-aside";
import type { Kit } from "../../types";
import { CAP as RUBBER, INK, LENS, NAVY, WHITE } from "./cloth";

/** The racing cap, tight on the skull, a wave round it. */
const CAP: CloseCap = {
  head: "tidefin",
  cloth: RUBBER,
  brow: 67,
  nape: 78,
  top: 50.6,
  full: 0.5,
  past: 1.2,
  worn: (_, { edge, rib }) => {
    const raised = (by: number) =>
      smooth(
        edge.map(([x, y], i): Pt => [x, y - by - (i % 2 ? 1.8 : -0.8)]),
        false,
      );
    return (
      line(raised(9), WHITE, 3.4) +
      line(smooth(rib(-0.34).slice(1, 4), false), "#ffffff", 3, 0.7) +
      line(
        smooth(
          edge.map(([x, y]): Pt => [x, y - 1.6]),
          false,
        ),
        RUBBER.light,
        1.1,
        0.8,
      )
    );
  },
};
/** One lens of the racing goggles: a mirrored drop in a dark gasket. */
const GASKET =
  "M-10 -1.6Q-9 -7.4 0 -7Q9.4 -6.6 11 -1Q10 6 1 6.6Q-8.6 7 -10 -1.6Z";
const lens = (k: Kit) =>
  k.form(
    GASKET,
    NAVY,
    flat(
      "M-7.4 -1.4Q-6.4 -5 0 -4.8Q7 -4.6 8.4 -.8Q7.4 4 .8 4.4Q-6.2 4.6 -7.4 -1.4Z",
      k.linear(
        "mirror",
        [-6, -5, 6, 5],
        [
          [0, "#d8fbff"],
          [0.5, LENS],
          [1, "#2a7fd8"],
        ],
      ),
    ) + line("M-4 1L-.6 -3M-1 2.4L1.4 -.6", "#ffffff", 1.5, 0.9),
  );
/** The strap turns round the cap just inside its outline. */
const INSET = 3;
/** From the side they lean back with the cap. */
const ASIDE = {
  far: { at: [64, 63], turn: 30, wide: -0.34, size: 1.06 },
  near: { at: [73, 62], turn: 24, wide: 0.6, size: 1.06 },
} satisfies Record<string, LensAside>;
export const swimCap = (k: Kit, dir: RedesignView) => {
  const { edge } = capPlaces(dir, CAP);
  const strap = smooth(
    edge.map(([x, y], i): Pt => [
      x + (i ? (i === edge.length - 1 ? -INSET : 0) : INSET),
      y - 4,
    ]),
    false,
  );
  const mid = (edge.length - 1) / 2,
    at = edge[mid][1] - 4;
  return (
    closeCap(k, dir, CAP) +
    line(strap, INK, 5.6) +
    line(strap, NAVY, 3) +
    (dir === "up"
      ? ""
      : dir === "left"
        ? lensesAside(ASIDE, {
            shape: GASKET,
            wall: NAVY,
            face: lens(k),
            deep: 3,
          })
        : line(`M96 ${at - 0.6}Q100 ${at - 2.6} 104 ${at - 0.6}`, INK, 4.6) +
          line(`M96 ${at - 0.6}Q100 ${at - 2.6} 104 ${at - 0.6}`, LENS, 2) +
          group(lens(k), `translate(114 ${at - 0.4}) rotate(-3) scale(1.06)`) +
          group(
            lens(k),
            `translate(86 ${at - 0.4}) rotate(3) scale(-1.06 1.06)`,
          ))
  );
};
