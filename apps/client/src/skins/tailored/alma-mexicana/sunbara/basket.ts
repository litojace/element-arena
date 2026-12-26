import {
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { concha, cuernito, oreja, placed } from "../props/pan-dulce";
import { CANE, INK, PINK, RED, TEAL } from "./cloth";

/**
 * The bread seller's great flat basket, carried on the head on a rolled cloth,
 * heaped with conchas, orejas and cuernitos on an embroidered napkin.
 */
interface Fit {
  middle: number;
  /** Half the basket's mouth, and how much of its roundness is seen. */
  wide: number;
  tilt: number;
}
const FIT: Record<RedesignView, Fit> = {
  down: { middle: 100, wide: 46, tilt: 5.6 },
  left: { middle: 101, wide: 44, tilt: 4.4 },
  up: { middle: 100, wide: 46, tilt: 5 },
};
const LIP = 38,
  FOOT = 51;
type Heap = readonly (readonly [
  bread: (k: Kit) => string,
  x: number,
  y: number,
  size: number,
  turn: number,
])[];
const HEAP: Heap = [
  // The back row first.
  [(k) => concha(k, "cocoa"), -20, 24, 1, -8],
  [cuernito, 3, 19, 1.02, 4],
  [(k) => concha(k, "yellow"), 22, 24, 1, 8],
  [oreja, -34, 31.4, 0.92, -14],
  [oreja, 35, 31, 0.92, 12],
  [(k) => concha(k, "yellow"), -23, 33, 0.94, -4],
  [(k) => concha(k, "pink"), -1, 30, 1.24, 0],
  [(k) => concha(k, "white"), 22, 33, 0.98, 6],
];
export const basket = (k: Kit, dir: RedesignView) => {
  const { middle, wide, tilt } = FIT[dir],
    side = drape([
      [LIP, middle - wide, middle + wide, tilt],
      [FOOT, middle - wide * 0.7, middle + wide * 0.7, tilt * 0.8],
    ]);
  const heap = HEAP.map(([bread, x, y, size, turn]) =>
    placed(
      bread(k),
      middle + x * (dir === "up" ? -1 : 1) * (wide / 46),
      y,
      size,
      turn * (dir === "up" ? -1 : 1),
    ),
  ).join("");
  const wall = `${side.level(LIP)}${smooth([...side.along(FOOT)].reverse(), false).replace("M", "L")}Z`;
  // Cane woven over and under upright stakes.
  const rows = [41.4, 44.4, 47.4]
    .map((v, row) =>
      Array.from({ length: 15 }, (_, i) => {
        const u = -1 + ((i + (row % 2) * 0.5) * 2) / 14.5;
        return u + 0.12 > 1 ? "" : side.level(v, u, u + 0.1);
      }).join(""),
    )
    .join("");
  // The napkin's points, over the lip.
  const napkin = (dir === "left" ? [-0.5, 0.12, 0.68] : [-0.62, 0, 0.62])
    .map((u, i) => {
      const a = side.spot(u - 0.22, LIP),
        b = side.spot(u + 0.22, LIP),
        c = side.spot(u, LIP + 10),
        d = `M${a.x} ${a.y - 1}L${b.x} ${b.y - 1}L${c.x} ${c.y}Z`;
      const m = side.spot(u, LIP + 3.6);
      return (
        path(d, "#fffaf0", ` stroke="${INK}" stroke-width="1.4"`) +
        line(
          `M${a.x + 2} ${a.y + 1}L${c.x} ${c.y - 2}L${b.x - 2} ${b.y + 1}`,
          i % 2 ? TEAL : PINK,
          1.3,
        ) +
        flat(
          `M${m.x} ${m.y - 2.2}l1.6 2.2l-1.6 2.2l-1.6 -2.2Z`,
          i % 2 ? PINK : TEAL,
        )
      );
    })
    .join("");
  const lip = side.level(LIP);
  return (
    // The basket's far wall, behind the bread.
    path(
      `M${middle - wide} ${LIP}A${wide} ${tilt} 0 0 1 ${middle + wide} ${LIP}A${wide} ${tilt} 0 0 1 ${middle - wide} ${LIP}Z`,
      CANE.deep,
    ) +
    heap +
    k.form(
      wall,
      clothFill(k, "cane", CANE, [middle - wide, 40, middle + wide * 0.9, 50]),
      line(rows, CANE.deep, 2.5, 0.75) +
        line(rows, CANE.light, 0.9, 0.7) +
        line(side.level(FOOT), CANE.deep, 3, 0.7),
    ) +
    napkin +
    line(lip, INK, 6.4) +
    line(lip, CANE.base, 4.2) +
    `<path d="${lip}" fill="none" stroke="${CANE.light}" stroke-width="2.6" stroke-dasharray="2.6 2.2"/>`
  );
};
/** The rolled cloth (rodete) between it and the head. */
export const rodete = (k: Kit, dir: RedesignView) => {
  const { middle } = FIT[dir],
    half = 25;
  const run: readonly Pt[] = [
    [middle - half, 53],
    [middle - half * 0.5, 56],
    [middle, 57],
    [middle + half * 0.5, 56],
    [middle + half, 53],
  ];
  const d = smooth(run, false);
  return (
    line(d, INK, 11) +
    line(
      d,
      clothFill(k, "rodete", RED, [middle - half, 50, middle + half, 58]),
      7.6,
    ) +
    group(
      line(
        Array.from(
          { length: 8 },
          (_, i) =>
            `M${middle - half + 4 + i * 6.2} ${51.4 + 3.4 * Math.sin((Math.PI * (i + 0.6)) / 8)}q2.6 2.6 2.4 6`,
        ).join(""),
        RED.deep,
        1.3,
        0.8,
      ),
      "translate(0 0)",
    )
  );
};
