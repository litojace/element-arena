import {
  dot,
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
import { fading } from "../../folds";
import type { Kit } from "../../types";
import { FELT, INK, PAPER, RED, STUD } from "./cloth";

/**
 * The sangmo: a round hat of black felt with a red cord round it, and on its
 * top a pivot that the dancer whirls a long paper ribbon from. The ribbon
 * hangs in the air in one wide loop, as in a photo of the dance.
 */
interface Fit {
  /** The middle of the brim, half its width, how much of its roundness shows. */
  at: Pt;
  across: number;
  tilt: number;
  /** The crown: half its width at the brim, and its height. */
  crown: number;
  tall: number;
  lean?: number;
}
const FIT: Record<RedesignView, Fit> = {
  down: { at: [100, 60], across: 40, tilt: 8, crown: 27, tall: 27 },
  left: {
    at: [103, 60.6],
    across: 41,
    tilt: 6.4,
    crown: 29,
    tall: 27,
    lean: 10,
  },
  up: { at: [100, 61], across: 40, tilt: 9, crown: 27, tall: 28 },
};
const felt = (k: Kit, dir: RedesignView) => {
  const { at, across, tilt, crown, tall } = FIT[dir],
    [x, y] = at,
    round = drape([
      [y - tall, x - crown * 0.5, x + crown * 0.5, 2],
      [y - 8, x - crown * 0.98, x + crown * 0.98, tilt * 0.6],
      [y, x - crown, x + crown, tilt * 0.7],
    ]);
  const studs = [-0.72, -0.36, 0, 0.36, 0.72]
    .map((u) => {
      const { x: sx, y: sy, narrow } = round.spot(u, y - 3.6);
      return (
        dot(sx, sy, 2.7 * narrow + 0.5, 3, STUD.ink) +
        dot(sx, sy, 1.9 * narrow + 0.3, 2.1, STUD.base) +
        dot(sx - 0.5, sy - 0.6, 0.7, 0.7, STUD.lit)
      );
    })
    .join("");
  return (
    // The brim, all of it: its far half is behind the crown.
    k.form(
      `M${x - across} ${y}A${across} ${tilt} 0 0 1 ${x + across} ${y}A${across} ${tilt} 0 0 1 ${x - across} ${y}Z`,
      clothFill(k, "brim", FELT, [x - across, y - 4, x + across, y + 4]),
      line(
        `M${x - across + 2} ${y + 1}A${across - 2} ${tilt - 1.6} 0 0 0 ${x + across - 2} ${y + 1}`,
        FELT.light,
        1.2,
        0.7,
      ),
    ) +
    k.form(
      `M${x - crown} ${y + 1}Q${x - crown - 1} ${y - tall * 0.92} ${x} ${y - tall}Q${x + crown + 1} ${y - tall * 0.92} ${x + crown} ${y + 1}Q${x} ${y + tilt * 1.4} ${x - crown} ${y + 1}Z`,
      clothFill(k, "crown", FELT, [
        x - crown,
        y - tall,
        x + crown,
        y - tall * 0.4,
      ]),
      fading(k, "crownfoot", round.along(y - 7), 8, FELT.deep, 0.6, true) +
        line(round.level(y - 3.6), RED.deep, 8.4) +
        line(round.level(y - 3.6), RED.base, 6.6) +
        line(round.level(y - 5.8), RED.light, 1, 0.8) +
        studs,
    )
  );
};
/** The pivot on its top: a brass cup, a red tuft of silk, a bead. */
const pivot = ([x, y]: Pt) =>
  path(
    `M${x - 6} ${y + 2}Q${x - 6} ${y - 4} ${x} ${y - 4.6}Q${x + 6} ${y - 4} ${x + 6} ${y + 2}Q${x} ${y + 4.4} ${x - 6} ${y + 2}Z`,
    STUD.base,
    ' stroke-width="1.7"',
  ) +
  dot(x - 2, y - 1.6, 1.6, 1, STUD.lit) +
  line(`M${x} ${y - 4}V${y - 11}`, INK, 4) +
  line(`M${x} ${y - 4}V${y - 11}`, STUD.base, 1.8) +
  dot(x, y - 11, 4, 4, INK) +
  dot(x, y - 11, 2.8, 2.8, RED.base) +
  dot(x - 0.8, y - 12, 1, 0.9, "#ffd2c4");

/**
 * The ribbon's run, from the pivot: once round over the hat, then away to one
 * side where its end curls. A flat loop: a rounder one leaves the picture. Drawn as a flat strip of paper: `wide` at each
 * point, thin where it turns edge on.
 */
interface Turn {
  run: readonly Pt[];
  wide: readonly number[];
  /** Its far side, in the shade behind the rest. */
  far?: boolean;
}
const strip = (k: Kit, name: string, { run, wide, far }: Turn) => {
  const side = (way: number) =>
    run.map(([x, y], i): Pt => [x, y + (way * wide[i]) / 2]);
  const d = `${smooth(side(-1), false)}${smooth(side(1).reverse(), false).replace("M", "L")}Z`,
    [a, b] = [run[0], run[run.length - 1]];
  return path(
    d,
    far
      ? PAPER.deep
      : k.linear(
          name,
          [a[0], 0, b[0], 0],
          [
            [0, PAPER.lit],
            [0.55, PAPER.base],
            [1, PAPER.deep],
          ],
        ),
    ' stroke-width="1.6"',
  );
};
const LOOP: readonly Turn[] = [
  {
    far: true,
    run: [
      [60, 23],
      [70, 17],
      [86, 14],
      [104, 13.4],
      [122, 15],
      [138, 19.4],
      [143, 24.4],
    ],
    wide: [1.4, 4, 5.2, 5.6, 5.2, 4, 1.4],
  },
  {
    run: [
      [100, 22.4],
      [112, 28],
      [126, 31],
      [138, 29.4],
      [143.4, 23.8],
    ],
    wide: [1, 3.6, 5.2, 5.4, 1.4],
  },
  {
    run: [
      [59.4, 22.4],
      [62, 29],
      [56, 34.4],
      [46, 35.2],
      [37, 33.6],
      [30, 36.8],
      [27, 44.6],
    ],
    wide: [1.4, 4.4, 5.8, 6, 5.6, 5, 1.6],
  },
];
const ribbonOf = (k: Kit) =>
  LOOP.map((turn, i) => strip(k, `paper${i}`, turn)).join("");
export const sangmoHat = (dir: RedesignView) => (k: Kit) => {
  const { at, tall, lean = 0 } = FIT[dir],
    top: Pt = [at[0], at[1] - tall],
    turn = (lean * Math.PI) / 180,
    // Where the ribbon leaves the leaning pivot.
    from = tall + 11;
  const hat = felt(k, dir) + pivot(top);
  return (
    (lean ? group(hat, `rotate(${lean} ${at.join(" ")})`) : hat) +
    group(
      ribbonOf(k),
      `translate(${(at[0] + from * Math.sin(turn) - 100).toFixed(1)} ${(at[1] - from * Math.cos(turn) - 22.4).toFixed(1)})`,
    )
  );
};
/** The shade it throws on the brow. */
export const browShade = (dir: RedesignView) => {
  const { at, across, tilt } = FIT[dir],
    [x, y] = at;
  return flat(
    `M${x - across + 6} ${y}Q${x} ${y + tilt * 2} ${x + across - 6} ${y}Q${x} ${y + tilt * 3.4} ${x - across + 6} ${y}Z`,
    INK,
    0.28,
  );
};
