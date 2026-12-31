import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { GOWN, sideOf } from "../../alma-mexicana/garment";
import { softBow } from "../../bow";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade, stitches } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { INK, RED, WHITE } from "./cloth";

/**
 * A rice pounder's apron: a broad bib from the collarbone to the ankles, held
 * by straps that go over the shoulders, cross behind and tie at the waist.
 */
const WAIST = 143,
  FOOT = 161;
/** Half as wide as this, at each height, round the body. */
const CUT = [
  [112, 0.44],
  [124, 0.5],
  [WAIST, 0.8],
  [FOOT, 0.86],
] as const;
/** In profile less of the far half shows, and none of it past the edge. */
const across = (dir: RedesignView, way: 1 | -1, half: number) =>
  Math.max(
    -1,
    frontOf(dir) + way * half * (dir === "left" && way < 0 ? 0.7 : 1),
  );
const edge = (on: Drape, dir: RedesignView, way: 1 | -1) =>
  CUT.map(([v, half]): Pt => {
    const { x, y } = on.spot(across(dir, way, half), v);
    return [x, y];
  });
const strap = (run: readonly Pt[]) => {
  const d = smooth(run, false);
  return (
    line(d, INK, 8.4) + line(d, RED.base, 5.2) + line(d, RED.light, 1, 0.7)
  );
};
const spot = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(u, v);
  return [x, y];
};
const tie = (on: Drape, u0: number, u1: number) => {
  const d = on.level(WAIST, u0, u1);
  return (
    line(d, INK, 7) + line(d, WHITE.base, 4.2) + line(d, WHITE.deep, 1, 0.6)
  );
};
const behind = (k: Kit, on: Drape) =>
  strap([spot(on, 0.42, 106), spot(on, 0.1, 124), spot(on, -0.62, WAIST)]) +
  strap([spot(on, -0.42, 106), spot(on, -0.1, 124), spot(on, 0.62, WAIST)]) +
  tie(on, -1, 1) +
  softBow(k, {
    cloth: WHITE,
    edge: WHITE.deep,
    at: [100, WAIST + 7],
    size: 0.84,
  });
export const apron = (k: Kit, dir: RedesignView) => {
  const on = GOWN.on[sideOf(dir)];
  if (dir === "up") return behind(k, on);
  const c = frontOf(dir),
    left = edge(on, dir, -1),
    right = edge(on, dir, 1),
    foot = on.along(
      FOOT,
      across(dir, -1, CUT[3][1]),
      across(dir, 1, CUT[3][1]),
    );
  const shape = `${smooth(left, false)}${smooth(foot, false).replace("M", "L")}${smooth([...right].reverse(), false).replace("M", "L")}Z`;
  const pocket = on.band(147, 156.4, c - 0.34, c + 0.34);
  return (
    strap([
      spot(on, across(dir, 1, 0.38), 118),
      spot(on, across(dir, 1, 0.56), 104),
    ]) +
    strap([
      spot(on, across(dir, -1, 0.38), 118),
      spot(on, across(dir, -1, 0.56), 104),
    ]) +
    tie(on, across(dir, 1, 0.76), 1) +
    (dir === "left" ? "" : tie(on, -1, across(dir, -1, 0.76))) +
    k.form(
      shape,
      clothFill(k, "apron", RED, [72, 120, 128, 156]),
      [-0.5, 0.42]
        .map((u, i) =>
          fold(k, `a${i}`, on.down(c + u, 130, 168), 6, RED, { depth: 0.6 }),
        )
        .join("") +
        line(on.level(113.4), WHITE.base, 3.4) +
        line(on.level(FOOT - 3), WHITE.base, 2.2) +
        path(
          pocket,
          clothFill(k, "pocket", RED, [84, 147, 116, 158]),
          ` stroke="${RED.deep}" stroke-width="1.7"`,
        ) +
        stitches(on.level(149, c - 0.32, c + 0.32), WHITE.base, 1) +
        headShade(k, RED, [112, 128]),
    )
  );
};
