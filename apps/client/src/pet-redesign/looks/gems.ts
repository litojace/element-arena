import type { BodyPaint } from "../../pets/pet-bodies";
import { deep, f, fill, lit } from "../kit";

/** Small cut things several looks are set with, drawn about (0, 0). */
/** A cut gem in its setting, (0, 0) its middle. */
export const gem = (p: BodyPaint, r: number, color: string) =>
  `<path d="M0 ${f(-r * 1.25)}L${r} ${f(-r * 0.3)}V${f(r * 0.7)}L0 ${f(r * 1.25)}L${-r} ${f(r * 0.7)}V${f(-r * 0.3)}Z" fill="${color}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
  fill(
    `M0 ${f(-r * 1.25)}L${r} ${f(-r * 0.3)}L0 0L${-r} ${f(-r * 0.3)}Z`,
    lit(color, 0.7),
    0.8,
  ) +
  fill(
    `M0 ${f(r * 1.25)}L${r} ${f(r * 0.7)}V${f(-r * 0.3)}L0 0Z`,
    deep(color),
    0.45,
  );
/** A round-cornered star of five points. */
export const star = (r: number, color: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * (Math.PI / 180),
      q = i % 2 ? r * 0.5 : r;
    return `${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`;
  });
  return `<path d="M${pts.join("L")}Z" fill="${color}" stroke="${color}" stroke-width="${f(r * 0.24)}" stroke-linejoin="round"/>`;
};
