import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { beads, gloss, tile } from "../../vestment/porcelain";
import { WARE } from "./ware";

/**
 * A peony in porcelain, from the outside in: broad petals with a torn edge,
 * closer and deeper pink toward the gold at its heart, which is at (0, 0).
 */
const PETAL =
  "M0 0Q-17 -12 -20 -30Q-22 -43 -13 -45Q-10 -51 -4 -47Q1 -53 6 -47Q12 -51 14 -45Q22 -43 20 -30Q17 -12 0 0Z";
const BLUSH =
  "M0 0Q-13 -11 -14 -27Q-12 -35 -7 -29Q-4 -39 0 -31Q5 -39 8 -29Q13 -35 14 -27Q13 -11 0 0Z";
/** Under the blush, paler toward the outside. */
const TINT = ["#ffd9e6", "#ffbdd3"];
const VEINS = "M-3 -8Q-8 -20 -8 -34M0 -8V-37M3 -8Q8 -20 8 -34";
/** Drawn at its size, not scaled to it: its pen and its gold stay as wide. */
const sized = (d: string, size: number) =>
  d.replace(/-?\d+(\.\d+)?/g, (v) => (Number(v) * size).toFixed(1));
/** `deep`: which ring from the outside it is in, 0 to 2. */
export const petal = (k: Kit, name: string, deep: number, size: number) => {
  const at = (d: string) => sized(d, size),
    pen = Math.sqrt(size);
  return tile(k, name, at(PETAL), WARE, {
    span: [0, +(-50 * size).toFixed(1), 0, 0],
    rim: +(0.95 * pen).toFixed(2),
    colored: deep > 1,
    inner:
      (deep > 1 ? "" : flat(sized(PETAL, size * 0.92), TINT[deep]!)) +
      flat(at(BLUSH), deep > 1 ? WARE.pool : WARE.glaze, deep ? 0.85 : 0.75) +
      line(at(VEINS), deep > 1 ? WARE.pool : "#e0648f", pen * 0.9, 0.55) +
      gloss(at("M-14 -36Q-13 -41 -8 -41"), 2 * pen),
  });
};
/** Rings of petals: how many, how large, and how far round they start. */
export interface Ring {
  petals: number;
  size: number;
  from?: number;
}
export const peony = (k: Kit, name: string, rings: readonly Ring[]) =>
  rings
    .map(({ petals, size, from = 0 }, r) =>
      Array.from({ length: petals }, (_, i) =>
        group(
          petal(k, `${name}${r}-${i}`, r, size),
          `rotate(${(from + (i * 360) / petals).toFixed(1)})`,
        ),
      ).join(""),
    )
    .join("");
/** The gold in the middle of it. */
export const heart = (r: number) => {
  const round = (count: number, at: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * 2 * Math.PI;
      return [
        +(Math.cos(a) * at).toFixed(1),
        +(Math.sin(a) * at).toFixed(1),
      ] as const;
    });
  return (
    dot(0, 0, r, r, WARE.pool) +
    beads(round(8, r * 0.78), r * 0.24) +
    beads(round(4, r * 0.34), r * 0.26)
  );
};
