import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam, stitches } from "../../folds";
import { flapOverTail, WHOLE } from "../../over-tail/flap";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { cutTo, FRONT } from "../kit/cuts";
import { corpsStar } from "../kit/light";
import { smallSun } from "../kit/sun";
import { BRASS, CHANNEL, COAL, HIDE, INK, QUILT, STEEL, SUN } from "./cloth";

const COVERALL = cutTo({ hem: 156, wide: [32.6, 32] });
/** Round the body: the bib between its straps, wide over the hips. */
const EDGE: readonly Pt[] = [
  [0.34, 116],
  [0.36, 126],
  [0.5, 134],
  [0.72, 142],
  [0.74, 152],
  [0.7, 163],
];
const BOTTOM = 164.6;
const place = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
  return [x, y];
};
/** Sewn through in lozenges, so the padding stands up between the threads. */
const quilting = (on: Drape, c: number) => {
  const run = (way: 1 | -1) =>
    Array.from({ length: 11 }, (_, i) => {
      const from = -1.5 + i * 0.3;
      return smooth(
        [112, 126, 140, 154, 168].map((v) =>
          place(on, c + from + (way * (v - 112)) / 46, v),
        ),
        false,
      );
    }).join("");
  const d = run(1) + run(-1);
  return (
    line(d, "#ffffff", 1.1, 0.75) +
    group(line(d, QUILT.deep, 1.1, 0.7), "translate(.8 .9)")
  );
};
const apron = (k: Kit, on: Drape, dir: RedesignView) => {
  const c = FRONT[dir];
  const left = EDGE.map(([u, v]) => place(on, c - u, v)),
    right = EDGE.map(([u, v]) => place(on, c + u, v));
  const foot = on.along(BOTTOM - 4, Math.max(-1, c - 0.7), c + 0.7);
  const round = `${smooth(left, false)}${smooth(foot, false).replace("M", "L")}${smooth([...right].reverse(), false).replace("M", "L")}`;
  const top = place(on, c, 116);
  return (
    k.form(
      `${round}Z`,
      clothFill(k, "quilt", QUILT, [74, 122, 126, 156]),
      quilting(on, c) +
        flat(`M40 ${top[1] - 16}H160V${top[1] + 5}H40Z`, QUILT.deep, 0.3) +
        line(`${round}Z`, HIDE.deep, 6.4) +
        line(`${round}Z`, HIDE.base, 4.6) +
        line(`${round}Z`, HIDE.light, 0.9, 0.7),
    ) +
    // A pocket with a chisel and a small wrench in it.
    sewn(
      group(
        line("M0 2V-9", INK, 5) +
          line("M0 2V-9", STEEL.base, 2.8) +
          path(
            "M-4.4 -13Q-4.6 -9 0 -8Q4.6 -9 4.4 -13L1.8 -11.4H-1.8Z",
            STEEL.light,
            ' stroke-width="1.6"',
          ),
        "translate(-4 0) rotate(-8)",
      ) +
        group(
          line("M0 2V-7", INK, 5.4) + line("M0 2V-7", HIDE.base, 3.2),
          "translate(5 0) rotate(7)",
        ) +
        path(
          "M-10.6 -2Q0 0 10.6 -2L9.6 8.4Q0 11.4 -9.6 8.4Z",
          clothFill(k, "pocket", HIDE, [-10, -2, 10, 8]),
          ' stroke-width="1.8"',
        ) +
        line("M-9 .6Q0 2.4 9 .6", HIDE.light, 1.1, 0.9),
      on.spot(c, 149),
      0.94,
    )
  );
};
/** The sun it forges with, worn on the bib. */
const badge = (k: Kit, on: Drape, dir: RedesignView) =>
  sewn(
    dot(0, 0, 9.4, 9.4, INK) +
      dot(0, 0, 8, 8, BRASS.mid) +
      dot(-2, -2.4, 4.4, 3.4, BRASS.lit, 0.8) +
      smallSun(k, "badge", 4.7, {
        heart: SUN,
        edge: "#ff8a1f",
        ground: CHANNEL,
      }),
    on.spot(FRONT[dir], 131),
  );
/** The straps: over the shoulders in front, crossed and buckled behind. */
const STRAPS: Record<RedesignView, readonly string[]> = {
  down: ["M88.6 122Q82 114 83 106", "M111.4 122Q118 114 117 106"],
  left: ["M91 121Q99 113 98 106"],
  up: ["M82 106Q92 130 124 149", "M118 106Q108 130 76 149"],
};
const straps = (dir: RedesignView) =>
  STRAPS[dir]
    .map(
      (d) =>
        line(d, HIDE.deep, 7.6) +
        line(d, HIDE.base, 5.4) +
        line(d, HIDE.light, 1.1, 0.75),
    )
    .join("");
const button = ([x, y]: Pt) =>
  dot(x, y, 3.4, 3.4, INK) +
  dot(x, y, 2.4, 2.4, BRASS.mid) +
  dot(x - 0.7, y - 0.8, 0.9, 0.8, BRASS.lit);
/** Its belt behind, buckled in brass. */
const tieBehind = (on: Drape) => {
  const tie = on.level(150);
  return (
    line(tie, HIDE.deep, 6.8) +
    line(tie, HIDE.base, 4.8) +
    sewn(
      path("M-6 -5.4H6V5.4H-6Z", BRASS.mid, ' stroke-width="1.8"') +
        path("M-2.8 -2.4H2.8V2.4H-2.8Z", HIDE.deep, ' stroke="none"'),
      on.spot(0, 150),
    )
  );
};
/** Its leather apron behind, stitched in brass, over its tail. */
export const APRON_BEHIND = flapOverTail({
  top: 150,
  foot: 167,
  out: WHOLE,
  wide: [19, 20.6],
  cloth: HIDE,
  worn: (_, on, edge) =>
    line(edge, HIDE.deep, 7, 0.7) +
    stitches(on.level(164.4, -0.76, 0.76), BRASS.lit, 1.5) +
    line(on.level(161.6, -0.76, 0.76), HIDE.light, 1, 0.7),
  belt: { art: () => tieBehind(COVERALL.on.front), at: [150.2, 156.8] },
});
export const workClothes = (k: Kit, dir: RedesignView) => {
  const side = dir === "left" ? "side" : "front",
    on = COVERALL.on[side];
  return (
    seat(k, dir, COAL) +
    garment(k, dir, {
      cut: COVERALL,
      cloth: COAL,
      ink: INK,
      backSeam: true,
      sewnOn: () =>
        dir === "up"
          ? straps(dir) +
            tieBehind(on) +
            group(
              dot(0, 0, 9, 9, INK) + corpsStar(7.6, SUN, COAL.base),
              "translate(100 129.6)",
            )
          : seam(on.down(FRONT[dir], 108, 120), COAL, 1.3) + straps(dir),
    }) +
    (dir === "up"
      ? ""
      : apron(k, on, dir) +
        badge(k, on, dir) +
        (dir === "down"
          ? button([88.6, 121.6]) + button([111.4, 121.6])
          : button([91, 121.4]))) +
    standCollar(k, dir, { cloth: COAL, lining: HIDE.base, edge: HIDE.base })
  );
};
