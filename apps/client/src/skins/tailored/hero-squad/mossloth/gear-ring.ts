import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { BRASS } from "./cloth";

/** A gear lying level in the air: its half width, how flat it is seen. */
const GEAR = { r: 33, flat: 0.34, teeth: 9, thick: 4.4, hole: 15.5, tooth: 6 };
const n = (v: number) => +v.toFixed(1);
const round = (points: readonly Pt[]) =>
  `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
const seen = (r: number, turn: number): Pt => [
  Math.cos(turn) * r,
  Math.sin(turn) * r * GEAR.flat,
];
/** Its rim, tooth by tooth. */
const TEETH = Array.from({ length: GEAR.teeth }, (_, i) => {
  const at = (part: number) => ((i + part) / GEAR.teeth) * Math.PI * 2;
  return [
    seen(GEAR.r - GEAR.tooth, at(0.02)),
    seen(GEAR.r, at(0.16)),
    seen(GEAR.r, at(0.5)),
    seen(GEAR.r - GEAR.tooth, at(0.64)),
  ];
}).flat();
const HOLE = Array.from({ length: 24 }, (_, i) =>
  seen(GEAR.hole, (i / 24) * Math.PI * 2),
);
const lower = (points: readonly Pt[]) =>
  points.map(([x, y]): Pt => [x, y + GEAR.thick]);
/** Clear over the top of the head, whole from every side. */
export const gearRing = (k: Kit, dir: RedesignView) => {
  const face = round(TEETH) + round([...HOLE].reverse()),
    under = round(lower(TEETH)) + round([...lower(HOLE)].reverse());
  return `<g transform="translate(${dir === "left" ? 98 : 100} 25)">${
    k.form(under, BRASS.deep, "", { extra: ' fill-rule="evenodd"' }) +
    k.form(
      face,
      k.linear(
        "gear",
        [-33, -9, 33, 9],
        [
          [0, BRASS.light],
          [0.4, BRASS.base],
          [1, "#c08a34"],
        ],
      ),
      "",
      { extra: ' fill-rule="evenodd" stroke-linejoin="round"' },
    ) +
    line(
      round(HOLE.map(([x, y]): Pt => [x * 1.22, y * 1.24])),
      BRASS.light,
      1,
      0.8,
    )
  }</g>`;
};
