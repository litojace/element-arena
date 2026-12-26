import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { COPPER } from "../props/metal";
import { EMBER, INK } from "./cloth";

/** A riveted copper skullcap between the horns. */
const CAP: CloseCap = {
  head: "cindrake",
  cloth: COPPER,
  brow: 68,
  nape: 74,
  top: 51,
  past: 0.8,
  full: 0.6,
  worn: (_, { edge }) => {
    const band = smooth(
      edge.map(([x, y]): Pt => [x, y - 3.4]),
      false,
    );
    return (
      line(band, COPPER.deep, 7.6) +
      line(band, COPPER.base, 5.4) +
      edge
        .slice(1, -1)
        .map(
          ([x, y]) =>
            dot(x, y - 3.4, 1.9, 1.9, INK) +
            dot(x, y - 3.4, 1.1, 1.1, COPPER.light),
        )
        .join("")
    );
  },
};
/** The black-smoker chimney on it, which its flame comes out of. */
const chimney = (k: Kit, x: number, wide: number) => {
  const at = (dx: number, y: number) => `${(x + dx * wide).toFixed(1)} ${y}`;
  return (
    softLight(k, [x, 48, 17], EMBER.base) +
    k.form(
      `M${at(-15, 58)}Q${at(-13, 48)} ${at(-19, 40)}Q${at(-10, 44)} ${at(0, 43.4)}Q${at(10, 44)} ${at(19, 40)}Q${at(13, 48)} ${at(15, 58)}Q${at(0, 62.4)} ${at(-15, 58)}Z`,
      clothFill(k, "chimney", COPPER, [x - 15 * wide, 44, x + 17 * wide, 56]),
      line(`M${at(-18, 43.4)}Q${at(0, 48)} ${at(18, 43.4)}`, COPPER.deep, 1.5) +
        [-6.4, 0, 6.4]
          .map(
            (dx) =>
              line(`M${at(dx, 49.6)}V56`, INK, 4.8) +
              line(`M${at(dx, 49.6)}V56`, "#ffe27a", 2.6),
          )
          .join(""),
    )
  );
};
export const ventCap = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) +
  chimney(k, dir === "left" ? 99 : 100, dir === "left" ? 0.92 : 1);
