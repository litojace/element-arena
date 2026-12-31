import { dot, flat } from "../../../champion-redesign/kit";
import type { Drape } from "../drape";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * What Thánh Gióng's gear is made of: scales of iron laced in rows, and bronze
 * cast like a Đông Sơn drum.
 */
export const IRON = {
  lit: "#a9b6c9",
  half: "#78849a",
  base: "#4f5869",
  deep: "#2a303d",
} as const;
export const BRONZE = {
  lit: "#ffe3a0",
  base: "#c98f3e",
  deep: "#7a4b1a",
} as const;
/** The warmth of its fire on the metal. */
export const HEAT = "#ffb347";

/** A drum's star: rays between two rings, warm in the middle. */
export const drumStar = (k: Kit, r: number) => {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8 - Math.PI / 2,
      reach = r * (i % 2 ? 0.26 : 0.66);
    return `${i ? "L" : "M"}${(Math.cos(a) * reach).toFixed(2)} ${(Math.sin(a) * reach).toFixed(2)}`;
  }).join("");
  return (
    `<circle r="${r}" fill="${k.radial(
      "disc",
      [-r * 0.3, -r * 0.4, r * 1.5],
      [
        [0, BRONZE.lit],
        [0.45, BRONZE.base],
        [1, BRONZE.deep],
      ],
    )}" stroke-width="1.7"/>` +
    `<circle r="${(r * 0.8).toFixed(2)}" fill="none" stroke="${BRONZE.deep}" stroke-width="1" stroke-dasharray="1.4 1.2"/>` +
    lit(flat(`${rays}Z`, "#fff3c4"), HEAT) +
    dot(0, 0, r * 0.17, r * 0.17, BRONZE.deep)
  );
};

/** One row of scales: rounded feet, each a little over the next row. */
export function scaleRow(
  on: Drape,
  top: number,
  tall: number,
  count: number,
  odd: boolean,
) {
  const step = 2 / count;
  return Array.from({ length: count + 1 }, (_, i) => {
    const u = -1 + (i + (odd ? 0.5 : 0)) * step - step / 2,
      at = (du: number, v: number) => {
        const { x, y } = on.spot(Math.max(-1, Math.min(1, u + du * step)), v);
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      };
    return `M${at(0, top)}L${at(0, top + tall * 0.55)}Q${at(0.06, top + tall)} ${at(0.5, top + tall)}Q${at(0.94, top + tall)} ${at(1, top + tall * 0.55)}L${at(1, top)}`;
  }).join("");
}
