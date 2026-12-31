import { dot } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { BARK, CHANNEL, INK, MOSS, SAP } from "./cloth";
import { leafPanel } from "./leaf";

/** Leaves laid like tiles, each row over the one below it. */
const ROWS: readonly {
  v: number;
  count: number;
  long: number;
  shift: number;
}[] = [
  { v: 131, count: 7, long: 18, shift: 0 },
  { v: 118, count: 6, long: 18, shift: 0.5 },
];
export const leafJacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = FRONT[dir];
  const leaves = ROWS.map(({ v, count, long, shift }) =>
    Array.from({ length: count + 1 }, (_, i) => {
      const u = -1 + ((i + shift) * 2) / count;
      return Math.abs(u) > 1.02
        ? ""
        : sewn(
            leafPanel(long, 8.6),
            on.spot(Math.max(-0.98, Math.min(0.98, u)), v),
          );
    }).join(""),
  ).join("");
  return (
    seat(k, dir, MOSS) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: MOSS,
      ink: INK,
      sewnOn: () =>
        leaves +
        lightSeam(on.level(159), SAP, CHANNEL, 1.7) +
        belt(on, dir, {
          v: 152.6,
          wide: 5.6,
          leather: BARK,
          ink: INK,
        }),
    }) +
    (dir === "up"
      ? ""
      : sewn(
          dot(0, 0, 7.4, 6.8, INK) +
            dot(0, 0, 6, 5.4, BARK.light) +
            corpsStar(4.6, SAP, CHANNEL),
          on.spot(c, 152.6),
          dir === "left" ? 0.86 : 1,
        ))
  );
};
/** Three big leaves for a collar, their stems meeting at a button. */
export const leafCollar = (dir: RedesignView) => {
  const x = dir === "left" ? 86 : 100;
  if (dir === "up")
    return [-44, 44, 0]
      .map(
        (turn) =>
          `<g transform="translate(100 112)">${leafPanel(18, 11, turn)}</g>`,
      )
      .join("");
  const half = dir === "left" ? 0.7 : 1;
  return `<g transform="translate(${x} 116) scale(${half} 1)">${
    leafPanel(22, 10, 62) + leafPanel(22, 10, -62)
  }</g><g transform="translate(${x} 118)">${
    dot(0, 0, 4.6, 4.6, INK) +
    dot(0, 0, 3.2, 3.2, BARK.base) +
    dot(-0.8, -0.9, 1.1, 1.1, BARK.light)
  }</g>`;
};
