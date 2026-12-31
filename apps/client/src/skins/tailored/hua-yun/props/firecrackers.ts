import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * A string of firecrackers (bianpao): red paper tubes in pairs along a plaited
 * fuse that hangs straight down, the fuse's end alight.
 */
const PAPER = { lit: "#ff8a6a", base: "#dd2f2a", deep: "#8c1420" },
  GOLD = "#ffd25a";
/** One tube, hung by its top from (0, 0), leaning `turn` degrees out. */
const tube = (k: Kit, { long, wide }: { long: number; wide: number }) => {
  const h = wide / 2;
  return k.form(
    `M${-h} 0Q0 -1.6 ${h} 0V${long}Q0 ${long + 1.8} ${-h} ${long}Z`,
    k.linear(
      "tube",
      [-h, 0, h, 0],
      [
        [0, PAPER.base],
        [0.3, PAPER.lit],
        [0.6, PAPER.base],
        [1, PAPER.deep],
      ],
    ),
    flat(`M${-h} 1.4H${h}V3.2H${-h}Z`, GOLD) +
      flat(`M${-h} ${long - 2.6}H${h}V${long - 0.8}H${-h}Z`, GOLD),
  );
};
/** Four bright points: a spark. */
export const spark = (x: number, y: number, r: number) =>
  lit(
    dot(x, y, r * 0.95, r * 0.95, "#ffb13a", 0.55) +
      flat(
        `M${x} ${y - r * 1.5}L${x + r * 0.36} ${y - r * 0.36}L${x + r * 1.5} ${y}L${x + r * 0.36} ${y + r * 0.36}L${x} ${y + r * 1.5}L${x - r * 0.36} ${y + r * 0.36}L${x - r * 1.5} ${y}L${x - r * 0.36} ${y - r * 0.36}Z`,
        "#fff6c4",
      ),
    "#ffc94a",
  );
export const firecrackers = (
  k: Kit,
  {
    from: [x, y],
    rows,
    ink,
    step = 7.4,
    long = 9.6,
    wide = 5.2,
  }: {
    /** Where the fuse is tied. */
    from: Pt;
    rows: number;
    ink: string;
    step?: number;
    long?: number;
    wide?: number;
  },
) => {
  const first = y + 6,
    end = first + rows * step + 6;
  const pairs = Array.from({ length: rows }, (_, i) =>
    ([-1, 1] as const)
      .map((way) =>
        group(
          tube(k, { long, wide }),
          `translate(${x + way * 1.8} ${(first + i * step).toFixed(1)}) rotate(${way * -34})`,
        ),
      )
      .join(""),
  )
    // The upper pairs lap over the lower ones.
    .reverse()
    .join("");
  const fuse = `M${x} ${y}V${end.toFixed(1)}`;
  return (
    line(fuse, ink, 3.6) +
    line(fuse, "#f1dcae", 1.8) +
    pairs +
    spark(x, end, 4.2)
  );
};
