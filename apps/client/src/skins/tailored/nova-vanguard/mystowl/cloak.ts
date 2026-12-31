import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { cutTo, FRONT } from "../kit/cuts";
import { corpsStar, starPath } from "../kit/light";
import { tubeStrap } from "./chart-tube";
import { BRASS, INK, NIGHT, SKY, STARLIGHT, VIOLET } from "./cloth";

const CLOAK = cutTo({ hem: 164, wide: [40, 39], sag: 6 });

/** A star chart: its stars, and which of them a line joins, in cloth spots. */
interface Chart {
  stars: readonly (readonly [u: number, v: number, r: number])[];
  joined: readonly (readonly number[])[];
}
const chart = (on: Drape, { stars, joined }: Chart, middle = 0) => {
  const at = stars.map(([u, v]) => on.spot(middle + u, v));
  const runs = joined
    .map((run) =>
      run
        .map(
          (i, j) =>
            `${j ? "L" : "M"}${at[i].x.toFixed(1)} ${at[i].y.toFixed(1)}`,
        )
        .join(""),
    )
    .join("");
  return (
    line(runs, "#9fb4f4", 1.2, 0.9) +
    lit(
      stars
        .map(([, , r], i) =>
          sewn(
            r > 2 ? flat(starPath(r), "#ffffff") : dot(0, 0, r, r, STARLIGHT),
            at[i],
          ),
        )
        .join(""),
      STARLIGHT,
    )
  );
};
/** On the lining, in sight where the cloak hangs open in front. */
const LINING: Chart = {
  stars: [
    [0.02, 127, 2.8],
    [-0.12, 137, 1.4],
    [0.14, 142, 3.6],
    [-0.16, 150, 3.2],
    [0.08, 156, 1.5],
    [0.26, 160, 2.8],
  ],
  joined: [[0, 1, 2, 3, 4, 5]],
};
/** Across the back: an owl with its wings out. */
const OWL: Chart = {
  stars: [
    [0, 128, 4],
    [-0.24, 134, 3],
    [0.24, 134, 3],
    [-0.52, 129, 3.2],
    [0.52, 129, 3.2],
    [-0.44, 144, 1.7],
    [0.44, 144, 1.7],
    [0, 154, 4],
    [0, 141, 1.7],
  ],
  joined: [
    [3, 1, 0, 2, 4, 6, 7, 5, 3],
    [1, 8, 2],
    [8, 7],
  ],
};
const p = ({ x, y }: { x: number; y: number }) =>
  `${x.toFixed(1)} ${y.toFixed(1)}`;
/** Where it hangs open: closed at the neck, wide at the feet. */
const opening = (k: Kit, on: Drape, c: number) => {
  const edge = (way: 1 | -1): Pt[] =>
    (
      [
        [0.05, 116],
        [0.16, 132],
        [0.3, 148],
        [0.42, 164],
      ] as const
    ).map(([u, v]): Pt => {
      const { x, y } = on.spot(Math.max(-0.99, c + way * u), v);
      return [x, y];
    });
  const left = edge(-1),
    right = edge(1),
    round = `${smooth(left, false)}L${p(on.spot(c, 172))}${smooth([...right].reverse(), false).replace("M", "L")}Z`;
  const braid = smooth(left, false) + smooth(right, false);
  return (
    flat(
      round,
      k.linear(
        "sky",
        [0, 118, 0, 166],
        [
          [0, SKY],
          [0.6, "#3a2a86"],
          [1, "#7a4fc6"],
        ],
      ),
    ) +
    chart(on, LINING, c) +
    line(braid, INK, 6.2) +
    line(braid, BRASS.mid, 3.8) +
    line(braid, BRASS.lit, 1.1, 0.9)
  );
};
export const cloak = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: CLOAK,
    cloth: NIGHT,
    ink: INK,
    folds: [
      [-0.82, 138, 7],
      [-0.56, 146, 6],
      [0.56, 146, 6],
      [0.82, 138, 7],
    ],
    sewnOn: (kit, on) =>
      line(on.level(162.6), BRASS.deep, 5) +
      line(on.level(162.6), BRASS.mid, 3.4) +
      line(on.level(161.8), BRASS.lit, 1, 0.9) +
      (dir === "up" ? chart(on, OWL) : opening(kit, on, FRONT[dir])) +
      tubeStrap(dir),
  }) +
  standCollar(k, dir, {
    cloth: VIOLET,
    lining: VIOLET.deep,
    edge: BRASS.mid,
    tall: 12,
    gap: 4,
  }) +
  (dir === "up"
    ? ""
    : `<g transform="translate(${dir === "left" ? 82 : 100} 125)">${
        dot(0, 0, 6.6, 6.6, INK) +
        dot(0, 0, 5.2, 5.2, BRASS.mid) +
        corpsStar(4.2, STARLIGHT, NIGHT.deep)
      }</g>`);
