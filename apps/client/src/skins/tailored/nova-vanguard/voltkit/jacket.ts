import {
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { cutTo, FRONT } from "../kit/cuts";
import { lightSeam } from "../kit/light";
import { AMBER, CHANNEL, INK, NAVY, PULSE, SHELL } from "./cloth";

/** Cropped at the waist, to ride in. */
const CROPPED = cutTo({ hem: 149, wide: [32, 31], sag: 6 });
const run = (on: Drape, places: readonly Pt[]): Pt[] =>
  places.map(([u, v]) => {
    const { x, y } = on.spot(u, v);
    return [x, y];
  });
const angular = (points: readonly Pt[]) =>
  points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("");
/** The heartbeat across the chest, one beat in the middle of what is seen. */
const beat = (on: Drape, c: number) =>
  angular(
    run(on, [
      [-1, 134],
      [c - 0.3, 134],
      [c - 0.2, 131],
      [c - 0.1, 141],
      [c + 0.04, 124.6],
      [c + 0.17, 139],
      [c + 0.25, 134],
      [1, 134],
    ]),
  );
/** White panels down both sides, piped in amber where they meet the navy. */
const panels = (k: Kit, on: Drape, dir: RedesignView) => {
  const fill = clothFill(k, "panel", SHELL, [70, 120, 130, 150]);
  const one = (way: 1 | -1, u: number) => {
    const edge = run(on, [
      [way * (u + 0.2), 112],
      [way * (u + 0.05), 126],
      [way * u, 138],
      [way * (u + 0.1), 156],
    ]);
    const out = way < 0 ? 40 : 160;
    return (
      flat(`${smooth(edge, false)}L${out} 160V108Z`, fill) +
      line(smooth(edge, false), AMBER.deep, 3) +
      line(smooth(edge, false), AMBER.base, 1.7)
    );
  };
  return dir === "left" ? one(1, 0.56) : one(-1, 0.58) + one(1, 0.58);
};
/** The ribbed band it is gathered in at the waist. */
const waistband = (on: Drape) => {
  const d = on.level(147.4);
  return (
    line(d, NAVY.deep, 8.4) +
    line(d, "#2c6c82", 5.6) +
    `<path d="${d}" fill="none" stroke="${NAVY.deep}" stroke-width="5.6" stroke-dasharray=".9 2.7" opacity=".8"/>`
  );
};
export const jacket = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    seat(k, dir, SHELL) +
    garment(k, dir, {
      cut: CROPPED,
      cloth: NAVY,
      ink: INK,
      folds: [
        [-0.5, 136, 5],
        [0.36, 138, 5],
      ],
      woven: panels,
      sewnOn: (_, on) =>
        (dir === "up"
          ? ""
          : seam(on.down(c, 116, 152), NAVY, 1.5) +
            line(
              angular(
                run(on, [
                  [c + 0.02, 119],
                  [c + 0.02, 123],
                ]),
              ),
              AMBER.base,
              2.4,
            )) +
        (dir === "up"
          ? lightSeam(on.level(131), PULSE, CHANNEL, 2)
          : lightSeam(
              beat(on, c + (dir === "left" ? 0.12 : 0)),
              PULSE,
              CHANNEL,
              2,
            )) +
        waistband(on) +
        strap(dir),
    }) +
    standCollar(k, dir, {
      cloth: NAVY,
      lining: AMBER.base,
      edge: AMBER.base,
      gap: 6,
    })
  );
};

/** The bag's webbing, over one shoulder and under the other arm. */
const STRAP: Record<RedesignView, string> = {
  down: "M76 108Q96 131 140 150",
  left: "M80 110Q97 128 138 148",
  up: "M124 107Q104 130 60 150",
};
const strap = (dir: RedesignView) =>
  line(STRAP[dir], AMBER.deep, 7.4) +
  line(STRAP[dir], AMBER.base, 5) +
  line(STRAP[dir], AMBER.light, 1.2, 0.9) +
  (dir === "up"
    ? ""
    : group(
        path("M-5 -4.4H5V4.4H-5Z", SHELL.base, ' stroke-width="1.7"') +
          line("M-2 -2V2M2 -2V2", NAVY.base, 1.6),
        dir === "left"
          ? "translate(96 126) rotate(44)"
          : "translate(97 129) rotate(38)",
      ));
