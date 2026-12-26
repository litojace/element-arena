import {
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { goldLine, goldwork } from "../../vestment/porcelain";
import { scallop } from "./scallop";
import { INK, pearl, WARE } from "./ware";

/**
 * A diadem of pearls round an open shell, a branch of gold coral on each side
 * of it, and strings of pearls looped over the back of its head.
 */
const BAND = {
  round:
    "M58.6 80Q62 71 70 68.6Q100 61 130 68.6Q138 71 141.4 80L138.4 85Q134 77 127 75Q100 68 73 75Q66 77 61.6 85Z",
  left: "M58 81Q61 72.6 69 70.4Q97 63.4 126 71Q137 74 141.6 83L140 89Q132 79 122 76.6Q96 70 71 76.4Q64 78.6 60.4 85.4Z",
};
const CORAL =
  "M-2.6 3Q-4 -5 -8.6 -8.4Q-12.6 -11 -11.4 -14Q-9 -15 -6.4 -11.6Q-6.6 -17 -5 -20Q-2.6 -21 -2 -16Q-1 -12 -.4 -9Q2 -13 3.4 -18Q4 -24 7 -24.6Q9.4 -23 7.4 -17Q10 -18.6 12 -17.6Q12.4 -14.6 8 -12Q3.6 -6 3.2 3Z";
const coral = (k: Kit, name: string, at: string) =>
  group(goldwork(k, name, CORAL, [-8, -20, 8, 0]), at);
/** Pearls along a hanging loop. */
const string = (
  k: Kit,
  name: string,
  [x0, y0]: Pt,
  [x1, y1]: Pt,
  drop: number,
  count: number,
) => {
  const spots = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + drop * 4 * t * (1 - t)];
  });
  return (
    line(
      `M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + drop * 2} ${x1} ${y1}`,
      INK,
      1.6,
    ) +
    spots
      .map(([x, y], i) =>
        pearl(k, `${name}${i}`, +x.toFixed(1), +y.toFixed(1), 2.9),
      )
      .join("")
  );
};
const diadem = (k: Kit, { dir, stage }: TailorView) => {
  const grown = 0.86 + stage * 0.07;
  if (dir === "up")
    return (
      string(k, "s1", [60, 82], [140, 82], 27, 15) +
      string(k, "s2", [66, 78], [134, 78], 15, 12) +
      goldwork(k, "band", BAND.round, [62, 66, 136, 84]) +
      string(k, "s3", [82, 73], [118, 73], 8, 6) +
      group(
        scallop(k, "clasp", { tall: 17, wide: 13, ribs: 5, spread: 84 }),
        "translate(100 80)",
      ) +
      pearl(k, "drop", 100, 113, 5) +
      goldLine("M96 107L100 109.6L104 107", 1.8)
    );
  if (dir === "left")
    return (
      string(k, "s1", [98, 73], [136, 84], 22, 10) +
      string(k, "s2", [106, 72], [133, 78], 11, 7) +
      coral(k, "coral", `translate(99 70) rotate(14) scale(${grown * 0.86})`) +
      group(
        scallop(k, "brow", { tall: 26, wide: 20, ribs: 7, spread: 80 }),
        `translate(76 76) rotate(-8) scale(${grown * 0.66} ${grown})`,
      ) +
      goldwork(k, "band", BAND.left, [62, 66, 136, 84]) +
      pearl(k, "gem", 74, 75, 4.6) +
      [90, 106, 122]
        .map((x, i) => pearl(k, `b${i}`, x, [71.6, 71, 73.4][i], 2.6))
        .join("")
    );
  const branch = (name: string) =>
    coral(k, name, `translate(121 69) rotate(18) scale(${grown})`);
  return (
    branch("cr") +
    mirrored(branch("cl")) +
    group(
      scallop(k, "brow", { tall: 27, wide: 21, ribs: 7, spread: 82 }),
      `translate(100 75) scale(${grown})`,
    ) +
    goldwork(k, "band", BAND.round, [62, 66, 136, 84]) +
    pearl(k, "gem", 100, 72, 5.2) +
    [73, 86, 114, 127]
      .map((x, i) => pearl(k, `b${i}`, x, i % 3 ? 70.4 : 73, 2.7))
      .join("")
  );
};

/** Its halo, from Stage II; at III the sea leaps on it. */
const HALO: Record<2 | 3, Halo> = {
  2: { x: 100, y: 30, rx: 28, ry: 5, light: WARE.light, ink: INK },
  3: { x: 100, y: 27, rx: 36, ry: 5.4, light: WARE.light, ink: INK },
};
const SPRAY =
  "M-6 2Q-7 -7 1 -11Q8 -13 9.6 -7Q9 -3.6 5.6 -5Q5.4 -8 2.6 -6Q1 -3 5 2Z";
const glory = (k: Kit, { dir, stage }: TailorView) => {
  const h = HALO[stage as 2 | 3];
  return group(
    (stage < 3
      ? ""
      : [-0.8, -0.42, 0, 0.42, 0.8]
          .map((t, i) => {
            const [x, y] = onHalo(h, t, false);
            return group(
              goldwork(k, `hs${i}`, SPRAY, [-6, -11, 8, 2]),
              `translate(${x} ${y}) rotate(${t * 30}) scale(${t < 0 ? -0.84 : 0.84} .84)`,
            );
          })
          .join("")) +
      halo(h, 3.8) +
      [-0.72, 0, 0.72]
        .map((t, i) => {
          const [x, y] = onHalo(h, t);
          return pearl(
            k,
            `hp${i}`,
            +x.toFixed(1),
            +y.toFixed(1),
            i === 1 ? 3 : 2.4,
          );
        })
        .join(""),
    dir === "left" ? "translate(-2 0)" : "",
  );
};
export const headgear = (view: TailorView): TailoredLayers => ({
  head: { over: (k) => diadem(k, view) },
  flame: {
    keep: "",
    ...(view.stage > 1 && { over: (k) => glory(k, view) }),
  },
});
