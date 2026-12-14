/**
 * What every Mythical form shares (pets/pet-mythic-forms.ts and the forms
 * in this folder): what a form adds to a layer, the paint it draws with,
 * and small shapes.
 */
import type { PetColors } from "../../../../../packages/shared/src/pets";
import type { PetLayerName } from "../pet-art";

/** What a form adds to one layer: under or over what is there, or instead. */
export interface FormPiece {
  under?: string;
  over?: string;
  replace?: string;
  /** The layer's own drawing, wrapped (a glow round it, painted once). */
  wrap?: (svg: string) => string;
}
export type FormPieces = Partial<Record<PetLayerName, FormPiece>>;

/** What a form paints with: unique gradient ids, the skin's colours, its line. */
export interface FormPaint {
  id: (name: string) => string;
  c: PetColors;
  line: string;
}

/** A number for an svg path (two decimals). */
export const f = (n: number) => +n.toFixed(2);
export type Pt = [number, number];

/** A four-point star (a glint). */
export function star4(x: number, y: number, r: number, fill: string, op = 1) {
  const k = r * 0.28;
  return `<path d="M${x} ${f(y - r)} L ${f(x + k)} ${f(y - k)} L ${f(x + r)} ${y} L ${f(x + k)} ${f(y + k)} L ${x} ${f(y + r)} L ${f(x - k)} ${f(y + k)} L ${f(x - r)} ${y} L ${f(x - k)} ${f(y - k)} Z" fill="${fill}" opacity="${op}"/>`;
}

/** A five-point star, outlined. */
export function star5(
  x: number,
  y: number,
  r: number,
  fill: string,
  line: string,
  width = 0.8,
) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI / 5) * i;
    const rr = i % 2 ? r * 0.45 : r;
    return `${f(x + Math.cos(a) * rr)},${f(y + Math.sin(a) * rr)}`;
  }).join(" ");
  return `<polygon points="${pts}" fill="${fill}" stroke="${line}" stroke-width="${width}" stroke-linejoin="round"/>`;
}

/** Narrower about x (turned three-quarters or side on). */
export const turned = (svg: string, x: number, k: number) =>
  k === 1
    ? svg
    : `<g transform="translate(${x} 0) scale(${k} 1) translate(${-x} 0)">${svg}</g>`;

/**
 * An ellipse's two halves, for a ring round something: its far half (the
 * top, behind it) and its near half (the bottom, in front), turned `tilt`
 * degrees about its middle.
 */
export function ringHalves(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tilt: number,
  style: string,
): { far: string; near: string } {
  const arc = (sweep: 0 | 1) =>
    `<path d="M${f(cx - rx)} ${cy} A ${rx} ${ry} 0 0 ${sweep} ${f(cx + rx)} ${cy}" ${style} transform="rotate(${tilt} ${cx} ${cy})"/>`;
  return { far: arc(1), near: arc(0) };
}
