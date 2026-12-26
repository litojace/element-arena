import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  closeCap,
  capPlaces,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import { ringEdges } from "../../props/tilted-ring";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { FLUFF, INK, JERSEY, WOOL } from "./cloth";

/** Ribs of knitting, from the crown down. */
const RIBS = [-0.82, -0.58, -0.34, -0.11, 0.11, 0.34, 0.58, 0.82];
const CAP: CloseCap = {
  head: "lumoth",
  cloth: WOOL,
  brow: 62,
  nape: 67,
  top: 30,
  past: 2.4,
  full: 0.5,
  worn: (_, on) =>
    RIBS.map((u) => line(smooth(on.rib(u), false), WOOL.deep, 1.5, 0.6)).join(
      "",
    ) +
    [0.36, 0.52]
      .map((t) => {
        const y = 30 + (66 - 30) * t;
        return line(on.round.level(y), JERSEY.base, 3.2);
      })
      .join(""),
};
/** Its cuff, turned up thick and ribbed, as wide at its top as at its edge. */
const TALL = 12;
const cuff = (k: Kit, dir: RedesignView) => {
  const low = ringEdges(
    { head: "lumoth", brow: 68, nape: 74, tall: 0, thick: 3 },
    dir,
  )(1);
  const middle = (low[0][0] + low[low.length - 1][0]) / 2;
  const top = low.map(([x, y]): Pt => [
    middle + (x - middle) * 0.985,
    y - TALL - 1,
  ]);
  const [ax, ay] = low[0],
    [bx, by] = low[low.length - 1];
  const f = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const shape = `${smooth(top, false)}Q${f([bx + 4, by - TALL / 2])} ${f([bx, by])}${smooth([...low].reverse(), false).replace("M", "L")}Q${f([ax - 4, ay - TALL / 2])} ${f(top[0])}Z`;
  const between = (row: readonly Pt[], t: number): Pt => {
    const i = Math.min(row.length - 2, Math.floor(t)),
      s = t - i;
    return [
      row[i][0] + (row[i + 1][0] - row[i][0]) * s,
      row[i][1] + (row[i + 1][1] - row[i][1]) * s,
    ];
  };
  const ribs = Array.from({ length: (low.length - 1) * 2 - 1 }, (_, i) => {
    const t = (i + 1) / 2,
      [x, y] = between(low, t),
      [tx, ty] = between(top, t);
    return `M${f([x, y - 2])}L${f([tx, ty + 2])}`;
  }).join("");
  return k.form(
    shape,
    clothFill(k, "cuff", WOOL, [60, 58, 140, 74]),
    line(ribs, WOOL.deep, 1.7, 0.7) +
      line(
        smooth(
          top.map(([x, y]): Pt => [x, y + 2.4]),
          false,
        ),
        WOOL.light,
        1.6,
        0.6,
      ),
  );
};
/** A ball of loose wool. */
const pompom = (x: number, y: number) => {
  const tufts = Array.from({ length: 11 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 11;
    return [x + Math.cos(a) * 7, y + Math.sin(a) * 6.4] as const;
  });
  return (
    tufts.map(([a, b]) => dot(a, b, 5.2, 5.2, INK)).join("") +
    tufts
      .map(([a, b]) =>
        dot(a, b, 3.5, 3.5, b > y + 2 ? FLUFF.shade : FLUFF.base),
      )
      .join("") +
    dot(x, y, 7.6, 7.2, FLUFF.base) +
    line(
      `M${x - 4} ${y - 4}l2 2M${x + 3} ${y - 5}l-1 2.6M${x - 5} ${y + 2}l2.6 -.6M${x + 5} ${y + 1}l-2.4 .6M${x} ${y + 5}l.4 -2.4`,
      FLUFF.shade,
      1.5,
    )
  );
};
export const knitCap = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) + cuff(k, dir) + pompom(capPlaces(dir, CAP).middle, 26);
