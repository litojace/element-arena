import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

export interface PlumeTones {
  lit: string;
  base: string;
  deep: string;
}
interface Along {
  at: Pt;
  /** Across the quill, to the right of its way. */
  across: Pt;
  half: number;
}
const STEPS = 11;
/** The quill: up from (0, 0), its tip nodding over to the right. */
const quill = (long: number, wide: number): Along[] => {
  let [x, y] = [0, 0];
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS,
      way = ((-96 + 150 * t ** 2.6) * Math.PI) / 180,
      [dx, dy] = [Math.cos(way), Math.sin(way)];
    if (i) {
      x += (dx * long) / STEPS;
      y += (dy * long) / STEPS;
    }
    return {
      at: [x, y],
      across: [-dy, dx],
      half: wide * Math.sin(Math.PI * (0.05 + 0.84 * t)) ** 0.75,
    };
  });
};
const n = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const beside = ({ at, across, half }: Along, share: number): Pt => [
  at[0] + across[0] * half * share,
  at[1] + across[1] * half * share,
];
/** One edge in soft lobes, from `run`'s first point to its last. */
const lobes = (run: readonly Along[], side: 1 | -1) =>
  run
    .slice(1)
    .map((to, i) => {
      const from = run[i],
        out = beside(from, side * 1.32),
        next = beside(to, side * 1.32);
      return `Q${n([(out[0] + next[0]) / 2, (out[1] + next[1]) / 2])} ${n(beside(to, side))}`;
    })
    .join("");
/** A soft ostrich plume on its quill at (0, 0), `long` along its curl. */
export const plume = (
  k: Kit,
  name: string,
  { long, wide, tones }: { long: number; wide: number; tones: PlumeTones },
) => {
  const run = quill(long, wide),
    back = [...run].reverse();
  /** Past its end, so the tip is round. */
  const [{ at: end, across }] = back,
    past: Pt = [
      end[0] + across[1] * wide * 0.9,
      end[1] - across[0] * wide * 0.9,
    ];
  const barbs = run
    .slice(1, -1)
    .map((spot, i) =>
      [1, -1]
        .map((side) => `M${n(run[i].at)}L${n(beside(spot, side * 0.86))}`)
        .join(""),
    )
    .join("");
  return k.form(
    `M${n(beside(run[0], -1))}${lobes(run, -1)}Q${n(past)} ${n(beside(back[0], 1))}${lobes(back, 1)}Z`,
    k.linear(
      name,
      [-wide, -long * 0.6, wide * 1.6, 0],
      [
        [0, tones.lit],
        [0.45, tones.base],
        [1, tones.deep],
      ],
    ),
    line(barbs, tones.deep, 1, 0.55) +
      line(
        smooth(
          run.slice(0, -1).map(({ at }) => at),
          false,
        ),
        tones.lit,
        1.6,
      ),
  );
};
