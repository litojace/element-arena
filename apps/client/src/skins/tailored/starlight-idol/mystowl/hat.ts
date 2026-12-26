import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK, MOON } from "./cloth";
import { softGlow } from "../props/soft-glow";

const FELT = fabric("cotton", "#4a2a7a", { light: "#a883e0", deep: "#241046" }),
  RIBBON = fabric("silk", "#c9a3e7", { light: "#f6e4ff", deep: "#7c52ab" });
const Y = 63,
  BRIM = 17,
  TALL = 44;
const TILT: Record<RedesignView, number> = { down: 8, left: 6.6, up: 8.6 };
const n = (v: number) => +v.toFixed(1);

/** A crescent hanging on its thread from (0, 0). */
const crescent =
  line("M0 0V8", INK, 2.6) +
  line("M0 0V8", MOON, 1.2) +
  path(
    "M3 7.4A9 9 0 1 0 8.4 20.6A7.4 7.4 0 0 1 3 7.4Z",
    MOON,
    ' stroke-width="1.9"',
  ) +
  line("M-3.6 11Q-6.4 16 -2.6 21", "#fffbe0", 1.4, 0.9);

/**
 * A soft pointed hat: a flat brim, a cone as wide at its foot as the head it
 * goes round, its tip fallen over to one side with a crescent on it.
 */
export const pointedHat = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("mystowl", dir, Y),
    middle = (a! + b!) / 2,
    half = (b! - a!) / 2 + 1,
    reach = half + BRIM,
    tilt = TILT[dir],
    foot = (tilt * half) / reach;
  // The tip falls to the wearer's left; in profile, back.
  const way = dir === "up" ? -1 : 1;
  const at = (dx: number, up: number) => `${n(middle + way * dx)} ${n(Y - up)}`;
  const ring = (rx: number, dy = 0) => {
    const ry = n((tilt * rx) / reach),
      r = n(rx);
    return `M${n(middle - rx)} ${n(Y + dy)}A${r} ${ry} 0 1 1 ${n(middle + rx)} ${n(Y + dy)}A${r} ${ry} 0 1 1 ${n(middle - rx)} ${n(Y + dy)}Z`;
  };
  const rim = (v: number, share = 1) =>
    `M${at(-half * share, v)}Q${at(0, v - foot * 2)} ${at(half * share, v)}`;
  const cone = `M${at(-half, 0)}Q${at(-half * 0.62, 20)} ${at(-6, TALL)}Q${at(8, TALL + 9)} ${at(24, TALL - 1)}Q${at(33, TALL - 7)} ${at(35, TALL - 17)}Q${at(28, TALL - 12)} ${at(20, TALL - 13)}Q${at(half * 0.7, 18)} ${at(half, 0)}Q${at(0, -foot * 2)} ${at(-half, 0)}Z`;
  return `<g data-hat="worn">${
    path(ring(reach, 1.8), FELT.deep) +
    path(ring(reach), clothFill(k, "brim", FELT, [0, Y + tilt, 0, Y - tilt])) +
    line(ring(reach * 0.95), RIBBON.base, 1.3, 0.9) +
    k.form(
      cone,
      clothFill(k, "cone", FELT, [n(middle - half), 40, n(middle + half), 52]),
      fold(
        k,
        "bend",
        [
          [middle + way * 24, Y - TALL + 12],
          [middle + way * 10, Y - TALL + 14],
          [middle - way * 4, Y - TALL + 8],
        ],
        way * 6,
        FELT,
        { depth: 0.8 },
      ) +
        fold(
          k,
          "slouch",
          [
            [middle + way * 20, Y - 22],
            [middle + way * 6, Y - 19],
            [middle - way * 10, Y - 24],
          ],
          way * 5,
          FELT,
          { depth: 0.7 },
        ) +
        line(rim(4), RIBBON.deep, 9.4) +
        line(rim(4), RIBBON.base, 7.4) +
        line(rim(6), RIBBON.light, 1.2, 0.9),
    ) +
    dot(middle + way * 35, Y - TALL + 17, 2.6, 2.6, INK) +
    `<g transform="translate(${n(middle + way * 35)} ${n(Y - TALL + 18)})">${softGlow(k, { at: [0, 15], r: 16, color: MOON }, crescent)}</g>`
  }</g>`;
};
