import { flat, group, line, ribbon } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { gloss, goldFill, goldLine, tile } from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/**
 * The things a mountain scroll is painted with, in porcelain and gold: peaks
 * green at the head and lost in mist at the foot, a river, a pine, clouds.
 */
export interface Peak {
  /** The middle of its foot. */
  x: number;
  y: number;
  tall: number;
  half: number;
  river?: boolean;
}
/** A river of gold down a peak 1 tall and 1 wide: it bends, and it widens. */
const river = (tall: number, half: number) =>
  ribbon(
    [
      [0.06, 0.8, 0.9],
      [0.2, 0.66, 1.5],
      [-0.14, 0.5, 2.1],
      [0.16, 0.32, 2.9],
      [-0.1, 0.16, 3.8],
      [0.04, -0.04, 5],
    ].map(([x, y, w]) => [x! * half, -y! * tall, w!] as const),
  );
export const peak = (
  k: Kit,
  name: string,
  { x, y, tall, half, river: gold }: Peak,
) => {
  const h = (v: number) => (half * v).toFixed(1),
    t = (v: number) => (-tall * v).toFixed(1);
  const d = `M${h(-1)} 0Q${h(-0.94)} ${t(0.2)} ${h(-0.7)} ${t(0.25)}Q${h(-0.7)} ${t(0.5)} ${h(-0.4)} ${t(0.56)}Q${h(-0.36)} ${t(0.94)} ${h(-0.04)} ${t(1)}Q${h(0.26)} ${t(0.96)} ${h(0.3)} ${t(0.68)}Q${h(0.6)} ${t(0.62)} ${h(0.6)} ${t(0.36)}Q${h(0.94)} ${t(0.28)} ${h(1)} 0Z`;
  return group(
    tile(k, name, d, WARE, {
      span: [-half * 0.7, -tall, half * 0.8, 0],
      rim: 1.2,
      inner:
        flat(
          d,
          k.linear(
            `${name}m`,
            [0, -tall, 0, 0],
            [
              [0, WARE.pool],
              [0.24, WARE.glaze],
              [0.6, WARE.glaze, 0.45],
              [0.86, WARE.glaze, 0],
            ],
          ),
        ) +
        flat(
          `M${h(-0.04)} ${t(1)}Q${h(0.14)} ${t(0.7)} ${h(0.02)} ${t(0.5)}Q${h(0.3)} ${t(0.3)} ${h(0.2)} 0H${h(1)}V${t(1)}Z`,
          WARE.pool,
          0.28,
        ) +
        // The brush's own strokes, down the rock.
        line(
          `M${h(-0.4)} ${t(0.56)}Q${h(-0.2)} ${t(0.54)} ${h(-0.18)} ${t(0.4)}M${h(-0.7)} ${t(0.25)}Q${h(-0.46)} ${t(0.24)} ${h(-0.42)} ${t(0.1)}M${h(0.3)} ${t(0.68)}Q${h(0.2)} ${t(0.62)} ${h(0.2)} ${t(0.5)}M${h(0.6)} ${t(0.36)}Q${h(0.46)} ${t(0.32)} ${h(0.44)} ${t(0.18)}M${h(-0.2)} ${t(0.86)}Q${h(-0.24)} ${t(0.74)} ${h(-0.22)} ${t(0.64)}`,
          WARE.pool,
          1.5,
          0.75,
        ) +
        gloss(
          `M${h(-0.28)} ${t(0.66)}Q${h(-0.26)} ${t(0.84)} ${h(-0.12)} ${t(0.93)}M${h(-0.58)} ${t(0.32)}Q${h(-0.56)} ${t(0.44)} ${h(-0.44)} ${t(0.49)}`,
          1.8,
        ) +
        (gold
          ? line(river(tall, half), "#8f5516", 2.2) +
            flat(
              river(tall, half),
              goldFill(k, `${name}r`, [-half * 0.3, -tall, half * 0.3, 0]),
            )
          : ""),
    }),
    `translate(${x} ${y})`,
  );
};

/** One pad of a pine's needles, as wide as 2 × `half`, its foot on (x, y). */
const pad = (k: Kit, name: string, x: number, y: number, half: number) =>
  group(
    tile(
      k,
      name,
      "M-10 0Q-13 -3.4 -8.6 -5.4Q-7 -9.6 -2 -8.4Q2 -11 5.4 -7.6Q11 -7 9.6 -3.6Q12 -1 10 0Q0 3 -10 0Z",
      WARE,
      {
        span: [-8, -9, 8, 2],
        rim: 1,
        colored: true,
        inner: line("M-5 -1V-4M-1 -1.4V-5.4M3.4 -1V-4.6", WARE.light, 1.1, 0.8),
      },
    ),
    `translate(${x} ${y}) scale(${(half / 10).toFixed(2)})`,
  );
/** A bent old pine, 34 tall, its root on (0, 0). */
export const pine = (k: Kit, name: string) => {
  const trunk =
    "M0 2Q-6 -6 -1 -13Q5 -19 1 -28M-1 -13Q-7 -15 -11 -17M3 -18Q8 -19 12 -22";
  return (
    line(trunk, INK, 6) +
    line(trunk, "#9a6636", 3.2) +
    line(trunk, "#dba468", 1, 0.9) +
    pad(k, `${name}a`, -12, -15, 9) +
    pad(k, `${name}b`, 12, -20, 9.6) +
    pad(k, `${name}c`, 0, -27, 11)
  );
};
/** A cloud as goldsmiths curl them; `half` its half width. */
export const cloud = (
  k: Kit,
  name: string,
  x: number,
  y: number,
  half: number,
  flip = 1,
) =>
  group(
    tile(
      k,
      name,
      "M-20 3Q-25 -1 -20.6 -5Q-19 -11 -12 -9.4Q-8 -17 0 -13.4Q7 -16 10 -9Q17 -11 18.6 -5Q24 -2 20 3Q0 7 -20 3Z",
      WARE,
      {
        span: [-14, -14, 14, 6],
        rim: 1.1,
        inner: goldLine(
          "M-13 -1.6Q-15.6 -5 -11.6 -5.6Q-8 -5 -10 -1.6M-3 0Q-7 -8 -0.6 -9Q5.4 -8 3 -2.6Q.6 -.6 -.4 -3.6M9 -1Q8 -5.6 12.4 -5.4Q15.4 -4 13 -1",
          0.9,
        ),
      },
    ),
    `translate(${x} ${y}) scale(${((half / 20) * flip).toFixed(2)} ${(half / 20).toFixed(2)})`,
  );
