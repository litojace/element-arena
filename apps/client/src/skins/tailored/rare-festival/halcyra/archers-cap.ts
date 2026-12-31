import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import { plume } from "../../sky-pirates/kit/plume";
import type { Kit } from "../../types";
import { FEATHER, FELT } from "./cloth";

/**
 * An archer's felt cap: a low crown with a crease along it, and a brim folded
 * up behind that runs out to a point over the beak.
 */
const n = (v: number) => +v.toFixed(1);
interface Fit {
  /** The height of its edge over the brow and at the nape. */
  brow: number;
  nape: number;
  top: number;
}
const FIT: Fit = { brow: 68, nape: 73, top: 45 };
type Spine = Parameters<typeof plume>[2];
const FEATHERS: Record<RedesignView, Spine> = {
  down: [
    [128, 66, 2.4],
    [135, 54, 4.8],
    [144, 43, 5.4],
    [155, 36, 1.2],
  ],
  left: [
    [104, 62, 2.4],
    [116, 52, 4.8],
    [130, 45, 5.4],
    [146, 43, 1.2],
  ],
  up: [
    [72, 66, 2.4],
    [65, 54, 4.8],
    [56, 43, 5.4],
    [45, 36, 1.2],
  ],
};
const inProfile = () => {
  const { brow, nape, top } = FIT,
    [a] = sides("halcyra", "left", brow),
    [, b] = sides("halcyra", "left", nape);
  const crown = `M${n(a + 2)} ${brow - 4}Q${n(a + 10)} ${top + 6} ${n(a + 30)} ${top}Q${n(b - 12)} ${top + 1} ${n(b - 1)} ${nape - 6}Z`;
  const brim = `M${n(a - 15)} ${brow + 3}Q${n(a + 4)} ${brow - 7} ${n(a + 30)} ${brow - 7}Q${n(b - 14)} ${nape - 15} ${n(b + 3)} ${nape - 13}Q${n(b + 3)} ${nape - 2} ${n(b - 1)} ${nape}Q${n(a + 40)} ${nape + 5} ${n(a + 4)} ${brow + 4}Q${n(a - 6)} ${brow + 5} ${n(a - 15)} ${brow + 3}Z`;
  const fold = `M${n(a - 14)} ${brow + 2.4}Q${n(a + 4)} ${brow - 6} ${n(a + 30)} ${brow - 6}Q${n(b - 14)} ${nape - 14} ${n(b + 2)} ${nape - 12}`;
  return { crown, brim, fold, span: [a, b] as const };
};
const faceOn = (dir: "down" | "up") => {
  const { brow, nape, top } = FIT,
    y = dir === "down" ? brow - 3 : nape - 4,
    [a, b] = sides("halcyra", dir, y),
    m = 100;
  // Its foot dips with the brim, or bare head shows between them.
  const crown = `M${n(a + 3)} ${y - 6}Q${n(a + 8)} ${top + 3} ${m - 6} ${top}Q${m} ${top + 3} ${m + 6} ${top}Q${n(b - 8)} ${top + 3} ${n(b - 3)} ${y - 6}Q${m} ${y + 12} ${n(a + 3)} ${y - 6}Z`;
  const edge: Pt[] =
    dir === "down"
      ? [
          [a - 2, y - 13],
          [m - 26, y - 4],
          [m, y - 1],
          [m + 26, y - 4],
          [b + 2, y - 13],
        ]
      : [
          [a - 2, y - 13],
          [m - 24, y - 9],
          [m, y - 8],
          [m + 24, y - 9],
          [b + 2, y - 13],
        ];
  const foot =
    dir === "down"
      ? `Q${n(b + 1)} ${y - 2} ${n(b - 1)} ${y}Q${m + 22} ${y + 4} ${m} ${y + 11}Q${m - 22} ${y + 4} ${n(a + 1)} ${y}`
      : `Q${n(b + 1)} ${y - 2} ${n(b - 1)} ${y}Q${m} ${y + 9} ${n(a + 1)} ${y}`;
  const fold = smooth(
    edge.map(([x, v]): Pt => [n(x), n(v)]),
    false,
  );
  return {
    crown,
    brim: `${fold}${foot}Q${n(a - 1)} ${y - 2} ${n(a - 2)} ${y - 13}Z`,
    fold,
    span: [a, b] as const,
  };
};
export const archersCap = (k: Kit, dir: RedesignView) => {
  const { crown, brim, fold, span } =
      dir === "left" ? inProfile() : faceOn(dir),
    [a, b] = span;
  return `<g data-hat="worn">${
    k.form(
      crown,
      clothFill(k, "crown", FELT, [a, FIT.top, b, 70]),
      line(
        dir === "left"
          ? `M${n(a + 12)} ${FIT.top + 10}Q${n(a + 34)} ${FIT.top + 3} ${n(b - 12)} ${FIT.top + 13}`
          : `M100 ${FIT.top + 2}V70`,
        FELT.deep,
        1.5,
        0.8,
      ) + flat(`M${a - 4} 58H${b + 4}V76H${a - 4}Z`, FELT.deep, 0.4),
    ) +
    plume(k, "feather", FEATHERS[dir], FEATHER, 6) +
    k.form(
      brim,
      clothFill(k, "brim", FELT, [a, 60, b, 74]),
      line(fold, FELT.light, 3, 0.8),
    )
  }</g>`;
};
