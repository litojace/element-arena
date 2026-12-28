import { dot, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { lit } from "../../glow";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { bunko } from "../obi";
import type { Kit } from "../../types";
import {
  FIREFLY,
  INK,
  NAVY,
  RED,
  REED,
  SHADE,
  STRAW,
  STREAM,
  WHITE,
} from "./cloth";

/**
 * A summer-night yukata: a stream runs round its hem, reeds stand in it, and
 * fireflies light up over them. A half-width obi, tied in a small bow behind.
 */
const CUT: Record<Side, string> = {
  front:
    "M83 106Q75 111 72.4 119Q69 134 69.4 150L66.6 167Q100 177 133.4 167L130.6 150Q131 134 127.6 119Q125 111 117 106Z",
  side: "M86 106Q79.6 111 77 119Q72.6 134 73 150L69.6 167Q100 177 133 167L129.4 150Q129.4 134 123.4 119Q121 111 114 106Z",
};
export const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 79, 121, 5],
    [119, 72.4, 127.6, 6],
    [134, 69.6, 130.4, 7],
    [150, 69.4, 130.6, 7.4],
    [167, 66.6, 133.4, 6.4],
  ]),
  side: drape([
    [108, 83, 117, 5],
    [119, 77, 123.4, 6],
    [134, 73.4, 128.4, 7],
    [150, 73, 129.4, 7.4],
    [167, 69.6, 133, 6.4],
  ]),
};
/** A reed: where it stands, how tall, which way it leans; a leaf breaks off it. */
type Reed = readonly [u: number, tall: number, lean: number];
const REEDS: Record<RedesignView, readonly Reed[]> = {
  down: [
    [-0.8, 18, 0.1],
    [-0.66, 22, 0.06],
    [0.5, 24, 0.08],
    [0.64, 19, 0.12],
    [0.78, 22, 0.02],
  ],
  left: [
    [-0.78, 20, 0.08],
    [0.24, 23, 0.1],
    [0.38, 18, 0.14],
    [0.74, 22, 0.04],
  ],
  up: [
    [-0.72, 23, 0.08],
    [-0.56, 18, 0.12],
    [0.3, 20, 0.1],
    [0.66, 24, -0.06],
    [0.8, 19, 0.04],
  ],
};
const reeds = (on: Drape, dir: RedesignView) => {
  const run = (
    from: readonly [number, number],
    to: readonly [number, number],
    bend: number,
  ) => {
    const at = (u: number, v: number) => {
      const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    };
    return `M${at(...from)}Q${at((from[0] + to[0]) / 2 - bend, (from[1] + to[1]) / 2)} ${at(...to)}`;
  };
  return line(
    REEDS[dir]
      .map(
        ([u, tall, lean]) =>
          run([u, 170], [u + lean, 170 - tall], 0.03) +
          run(
            [u + lean * 0.4, 170 - tall * 0.5],
            [u + lean + 0.13, 170 - tall * 0.62],
            0,
          ) +
          run(
            [u + lean * 0.3, 170 - tall * 0.34],
            [u - 0.1, 170 - tall * 0.5],
            0,
          ),
      )
      .join(""),
    REED,
    1.7,
  );
};
const stream = (on: Drape) =>
  line(on.level(162.6), STREAM, 1.4) +
  line(on.level(166) + on.level(159.6, -0.6, 0.1), WHITE.base, 1.1, 0.75);
const FLIES: Record<RedesignView, readonly Pt[]> = {
  down: [
    [-0.5, 152],
    [0.34, 156],
  ],
  left: [
    [-0.4, 154],
    [0.1, 158],
    [0.62, 151],
  ],
  up: [
    [-0.3, 155],
    [0.5, 158],
  ],
};
/** A point of light in its own soft glow, lit in its turn. */
export const firefly = (k: Kit, [x, y]: Pt, r = 1.7) => {
  const reach = +(r * 3).toFixed(1),
    glow = k.radial(
      `fly${reach}`.replace(".", "-"),
      [0, 0, reach],
      [
        [0, FIREFLY, 0.75],
        [0.5, FIREFLY, 0.28],
        [1, FIREFLY, 0],
      ],
    );
  return group(
    lit(
      dot(0, 0, reach, reach, glow) + dot(0, 0, r, r, FIREFLY),
      FIREFLY,
      "twinkle",
    ),
    `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
  );
};
export const yukata = kimono({
  cloth: NAVY,
  cut: CUT,
  on: ROUND,
  waist: 144,
  foot: 169,
  lining: WHITE.base,
  neck: "#ffffff",
  ink: INK,
  shade: SHADE,
  collar: {
    cloth: NAVY,
    worked: (lineAt) => line(lineAt(0.46), WHITE.base, 1.4),
  },
  obi: {
    cloth: STRAW,
    ink: INK,
    from: 131,
    to: 143,
    woven: (on) =>
      line(on.level(137), RED, 2.2) +
      line(on.level(134) + on.level(140), "#ffffff", 0.9, 0.8),
  },
  dyed: (k, on, dir) =>
    stream(on) +
    reeds(on, dir) +
    FLIES[dir]
      .map(([u, v]) => {
        const { x, y } = on.spot(u, v);
        return firefly(k, [x, y]);
      })
      .join(""),
});
/** Its bow, small and high on the back, under the wings. */
export const bow = (dir: RedesignView) => (k: Kit) =>
  bunko(k, {
    cloth: STRAW,
    lining: RED,
    at: dir === "left" ? [131, 134] : [100, 134],
    wide: dir === "left" ? 0.5 : 0.74,
  });
