import { edgeOn, roundShape } from "../../props/edge-on";
import {
  dot,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { BRASS } from "../props/metal";
import { CORAL, HULL, INK, LENS } from "./cloth";

/** The hull of a small submarine, its coral stripe round the brow. */
const CAP: CloseCap = {
  head: "tidefin",
  cloth: HULL,
  brow: 67,
  nape: 76,
  top: 50,
  past: 1.4,
  full: 0.55,
  worn: (_, { edge }) => {
    const by = (up: number) =>
      smooth(
        edge.map(([x, y]): Pt => [x, y - up]),
        false,
      );
    return line(by(4.4), INK, 6.2) + line(by(4.4), CORAL.base, 3.6);
  },
};
const porthole = (x: number, y: number) =>
  dot(x, y, 5.4, 5.4, INK) +
  dot(x, y, 4, 4, BRASS.base) +
  dot(x, y, 2.5, 2.5, "#0d4254") +
  line(
    `M${x - 1.4} ${+(y - 0.6).toFixed(1)}Q${x - 1} ${+(y - 1.6).toFixed(1)} ${x + 0.4} ${+(y - 1.7).toFixed(1)}`,
    "#ffffff",
    0.9,
  );
/** Its tower, a porthole in it, and the periscope looking ahead. */
const tower = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 98 : 100,
    half = dir === "left" ? 17 : 14;
  const scope = x + (dir === "left" ? 5 : 0);
  const pipe = `M${scope} 40V25`;
  return (
    line(pipe, INK, 7) +
    line(pipe, BRASS.base, 4.2) +
    line(`M${scope - 1} 39V26`, BRASS.light, 1) +
    k.form(
      `M${x - half - 2} 54Q${x - half - 1} 44 ${x - half + 2} 37.6Q${x} 34.6 ${x + half - 2} 37.6Q${x + half + 1} 44 ${x + half + 2} 54Q${x} 58.6 ${x - half - 2} 54Z`,
      clothFill(k, "tower", HULL, [x - half, 38, x + half, 54]),
      line(
        `M${x - half - 1} 41.4Q${x} 38.4 ${x + half + 1} 41.4`,
        HULL.deep,
        1.5,
      ),
    ) +
    (dir === "left"
      ? edgeOn(
          { at: [x - half - 0.4, 46.4], turn: 9 },
          {
            shape: roundShape(4.8),
            wall: BRASS.deep,
            face: porthole(0, 0),
            deep: 2,
            wide: 0.54,
          },
        )
      : porthole(x, 47.6)) +
    eyepiece(k, dir, scope)
  );
};
const eyepiece = (k: Kit, dir: RedesignView, x: number) => {
  if (dir === "left")
    return (
      softLight(k, [x - 9, 23.6, 14], LENS) +
      path(
        `M${x + 4} 27V22.4Q${x + 4} 19 ${x} 19H${x - 9}V28.4H${x + 2.4}Q${x + 4} 28.4 ${x + 4} 27Z`,
        clothFill(k, "eye", BRASS, [x - 8, 19, x + 4, 28]),
      ) +
      path(
        `M${x - 11.4} 17.8H${x - 8}V29.6H${x - 11.4}Q${x - 14} 23.6 ${x - 11.4} 17.8Z`,
        LENS,
      )
    );
  if (dir === "up")
    return path(
      `M${x - 6} 28V22Q${x - 6} 18.4 ${x} 18.4Q${x + 6} 18.4 ${x + 6} 22V28Z`,
      clothFill(k, "eye", BRASS, [x - 6, 19, x + 6, 28]),
    );
  return (
    softLight(k, [x, 24, 15], LENS) +
    dot(x, 24, 7.6, 7.6, INK) +
    dot(x, 24, 6, 6, clothFill(k, "eye", BRASS, [x - 6, 18, x + 6, 30])) +
    dot(x, 24, 4.2, 4.2, INK) +
    dot(x, 24, 3.3, 3.3, LENS) +
    dot(x - 1, 23, 1.1, 1.1, "#ffffff")
  );
};
export const towerCap = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) + tower(k, dir);
