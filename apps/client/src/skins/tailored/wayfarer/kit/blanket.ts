import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { BRASS, LEATHER, LEATHER_DARK, RUST, WOOL } from "./cloth";

/**
 * A wool blanket rolled up and carried across the upper back on two leather
 * straps, which go over the shoulders and under the arms.
 */
export interface Blanket {
  /** The middle of the roll, from behind and in profile. */
  up: Pt;
  left: Pt;
  /** Half its length, and half its thickness. */
  half: number;
  thick: number;
  ink: string;
}
/** How far out the two straps go round it. */
const STRAPPED = 0.46;

/** Seen along its whole length, its two ends turned a little to the viewer. */
const long = (k: Kit, { half, thick }: Blanket) => {
  const r = thick,
    x = half - r * 0.4;
  return k.form(
    `M${-x} ${-r}Q0 ${-r - 1.6} ${x} ${-r}Q${half + r * 0.2} ${-r} ${half} 0Q${half + r * 0.2} ${r} ${x} ${r}Q0 ${r + 2.4} ${-x} ${r}Q${-half - r * 0.2} ${r} ${-half} 0Q${-half - r * 0.2} ${-r} ${-x} ${-r}Z`,
    clothFill(k, "blanket", WOOL, [0, -r, 2, r]),
    [-1, 1]
      .map((way) => {
        const s = way * half * 0.76;
        return (
          line(`M${s} ${-r - 2}Q${s + way * 3} 0 ${s} ${r + 2}`, RUST.base, 4) +
          line(
            `M${s - way * 5} ${-r - 2}Q${s - way * 2} 0 ${s - way * 5} ${r + 2}`,
            RUST.base,
            1.3,
          )
        );
      })
      .join("") +
      // The blanket's loose edge along the roll.
      line(
        `M${-half} ${r * 0.34}Q0 ${r * 0.34 + 2.4} ${half} ${r * 0.34}`,
        WOOL.deep,
        1.5,
        0.9,
      ) +
      flat(
        `M${-half - 4} ${r * 0.5}Q0 ${r * 0.5 + 2.4} ${half + 4} ${r * 0.5}V${r + 4}H${-half - 4}Z`,
        WOOL.deep,
        0.4,
      ),
  );
};
/** Seen from its end: the turns of the cloth. */
const end = (k: Kit, { thick: r }: Blanket) =>
  k.form(
    `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`,
    clothFill(k, "end", WOOL, [-r, -r, r, r]),
    line(
      `M${r * 0.94} ${r * 0.2}A${r * 0.72} ${r * 0.72} 0 1 1 ${r * 0.3} ${-r * 0.68}M${r * 0.44} ${r * 0.1}A${r * 0.42} ${r * 0.42} 0 1 1 ${-r * 0.1} ${-r * 0.42}`,
      WOOL.deep,
      1.5,
    ) + line(`M${-r * 0.1} ${-r}A${r} ${r} 0 0 1 ${r} 0`, RUST.base, 4),
  );
const buckled = (x: number, r: number, ink: string) =>
  line(
    `M${x} ${-r - 0.6}Q${x + Math.sign(x) * 1.6} 0 ${x} ${r + 0.8}`,
    ink,
    6.6,
  ) +
  line(
    `M${x} ${-r - 0.2}Q${x + Math.sign(x) * 1.6} 0 ${x} ${r + 0.4}`,
    LEATHER_DARK.base,
    4.4,
  ) +
  line(
    `M${x - 0.6} ${-r + 1}Q${x + Math.sign(x) * 1.2} 0 ${x - 0.6} ${r - 1}`,
    LEATHER.base,
    1.7,
  ) +
  dot(x + Math.sign(x), 0.6, 2.3, 2, BRASS.base);

/** What is seen of it from the front: its two ends past the shoulders. */
export const blanketEnds = (k: Kit, blanket: Blanket) =>
  group(long(k, blanket), `translate(100 ${blanket.up[1] - 4})`);
export const blanket = (k: Kit, dir: RedesignView, made: Blanket) => {
  if (dir === "down") return "";
  const { thick, half, ink } = made,
    at = `translate(${made[dir].join(" ")})`;
  if (dir === "left")
    return group(
      end(k, made) +
        line(
          `M${-thick - 1} ${-thick * 0.5}Q0 ${-thick - 3} ${thick * 0.8} ${-thick * 0.62}`,
          ink,
          5.4,
        ) +
        line(
          `M${-thick - 1} ${-thick * 0.5}Q0 ${-thick - 3} ${thick * 0.8} ${-thick * 0.62}`,
          LEATHER.base,
          3,
        ),
      at,
    );
  return group(
    long(k, made) +
      [-1, 1].map((way) => buckled(way * half * STRAPPED, thick, ink)).join(""),
    at,
  );
};
/** The two straps over the shoulders, down to where they are studded on. */
export const shoulderStraps = (dir: RedesignView, ink: string) => {
  if (dir !== "down") return "";
  const run = "M80 114Q75.6 122 76 131M120 114Q124.4 122 124 131";
  return (
    line(run, ink, 6.4) +
    line(run, LEATHER_DARK.base, 4.2) +
    line(run, LEATHER.base, 1.9) +
    [76, 124]
      .map(
        (x) =>
          dot(x, 131, 3.2, 3.2, ink) +
          dot(x, 131, 2.1, 2.1, BRASS.base) +
          dot(x - 0.6, 130.3, 0.7, 0.6, BRASS.lit),
      )
      .join("")
  );
};
