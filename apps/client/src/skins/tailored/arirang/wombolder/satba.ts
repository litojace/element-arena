import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { goldenBull } from "../props/golden-bull";
import { INK, RED } from "./cloth";

/**
 * The satba, a long band of cotton that goes once round the waist and once
 * round the right thigh: each wrestler holds on to the other's.
 */
const n = (v: number) => v.toFixed(1);
/** Where the two rounds meet, on the wearer's right hip. */
const HIP: Partial<Record<TailorView["facing"], number>> = {
  down: -0.62,
  right: 0.34,
  up: 0.66,
};
export const waistRound = (k: Kit, on: Drape, facing: TailorView["facing"]) => {
  const round = k.form(
    on.band(137, 146.4),
    clothFill(k, "satba", RED, [70, 138, 130, 146]),
    line(on.level(139.6), RED.light, 1.1, 0.75) +
      line(on.level(142), RED.deep, 1, 0.7) +
      line(on.level(145), RED.deep, 1.4, 0.55) +
      fading(k, "satbafar", on.down(1, 134, 150), 13, RED.deep, 0.6, true),
  );
  const hip = HIP[facing];
  if (hip === undefined) return round;
  // From the knot, the band goes on down to the thigh.
  const { x, y } = on.spot(hip, 142),
    down: readonly Pt[] = [
      [x, y],
      [x - 1.4, y + 7],
      [x - 1, y + 13],
    ];
  return (
    round +
    k.form(
      `M${n(x - 5)} ${n(y - 1)}Q${n(x - 6.6)} ${n(y + 6)} ${n(x - 6)} ${n(y + 13)}H${n(x + 4.6)}Q${n(x + 4)} ${n(y + 6)} ${n(x + 5)} ${n(y - 1)}Z`,
      clothFill(k, "satbadown", RED, [x - 6, y, x + 5, y + 12]),
      fold(k, "satbaf", down, 4, RED, { depth: 0.6 }),
    ) +
    k.form(
      `M${n(x - 6.4)} ${n(y - 5)}Q${n(x)} ${n(y - 8)} ${n(x + 6.4)} ${n(y - 5)}Q${n(x + 8.4)} ${n(y)} ${n(x + 6)} ${n(y + 5)}Q${n(x)} ${n(y + 7.4)} ${n(x - 6)} ${n(y + 5)}Q${n(x - 8.4)} ${n(y)} ${n(x - 6.4)} ${n(y - 5)}Z`,
      clothFill(k, "satbaknot", RED, [x - 6, y - 6, x + 6, y + 6]),
      line(
        `M${n(x - 2)} ${n(y - 6)}Q${n(x + 1)} ${n(y)} ${n(x - 2)} ${n(y + 6)}`,
        RED.deep,
        1.2,
        0.9,
      ),
    )
  );
};
/** The round on the thigh, over the leg of the shorts whose middle is at `x`. */
export const thighRound =
  (x: number): Piece =>
  (k) =>
    k.form(
      `M${x - 16} 151.4Q${x} 155.8 ${x + 15} 151.4L${x + 15} 157.4Q${x} 162 ${x - 16.6} 157.4Z`,
      clothFill(k, "thigh", RED, [x - 14, 152, x + 14, 161]),
      line(`M${x - 15} 153.4Q${x} 157.8 ${x + 15} 153.4`, RED.light, 1, 0.7) +
        line(`M${x - 15} 155.4Q${x} 159.8 ${x + 15} 155.4`, RED.deep, 1, 0.75),
    );
/** Which leg wears it: the wearer's right, near when it faces right. */
export const thighOf = (facing: TailorView["facing"]): "legL" | "legR" =>
  facing === "down" || facing === "left" ? "legL" : "legR";
/** The prize hangs from the band, on the other hip. */
const CHARM: Record<RedesignView, readonly [u: number, size: number] | null> = {
  down: [0.5, 1],
  left: [-0.6, 0.94],
  up: null,
};
export const charm = (k: Kit, on: Drape, dir: RedesignView) => {
  const at = CHARM[dir];
  if (!at) return "";
  const { x, y } = on.spot(at[0], 143);
  return `<g transform="translate(${n(x)} ${n(y)})">${goldenBull(k, { ink: INK, size: at[1] })}</g>`;
};
