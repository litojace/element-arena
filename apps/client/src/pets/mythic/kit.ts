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
  /**
   * Painted as parts for a canvas that draws its Mythical sprites live
   * (pet-paint.ts `live`): what those draw (Nebula Shell's glowing ring)
   * is left out here.
   */
  live?: boolean;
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
 * How far (radians) a ring's far half reaches past its ends, under its near
 * half: its halves' ends never meet edge to edge, where a hairline shows
 * (owner, 15 Dec: "2 đầu corner nhìn như bị gãy chấp nối lại với nhau").
 * Only for solid pens: a see-through one is drawn whole, once (ringWhole),
 * or split exactly (its light would double where halves overlap).
 */
export const RING_OVERLAP = 0.08;
/**
 * How far (radians) each of a ring's near half's solid pens, outermost
 * first, reaches past its ends over its far half: each lighter pen a little
 * further than the darker one under it, so no dark pen's soft end is left
 * over a light one, and the last end lies on its own colour.
 */
export const RING_NEAR_REACH = [0, 0.03, 0.06] as const;

/**
 * An ellipse's two halves, for a ring round something: its far half (the
 * top, behind it) and its near half (the bottom, in front), split where it
 * turns, reaching `nearReach` and `farReach` past its ends, turned `tilt`
 * degrees about its middle. Each path says which half it is (`data-half`).
 */
export function ringHalves(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tilt: number,
  style: string,
  nearReach = 0,
  farReach = RING_OVERLAP,
): { far: string; near: string } {
  const at = (a: number) =>
    `${f(cx + rx * Math.cos(a))} ${f(cy + ry * Math.sin(a))}`;
  const turn = `transform="rotate(${tilt} ${cx} ${cy})"`;
  const arc = (half: string, a0: number, a1: number) =>
    `<path data-half="${half}" d="M${at(a0)} A ${rx} ${ry} 0 ${a1 - a0 > Math.PI + 1e-9 ? 1 : 0} 1 ${at(a1)}" ${style} stroke-linecap="butt" ${turn}/>`;
  return {
    far: arc("far", Math.PI - farReach, 2 * Math.PI + farReach),
    near: arc("near", -nearReach, Math.PI + nearReach),
  };
}
/** An ellipse whole, one path (a see-through ring's glow, never in halves). */
export function ringWhole(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tilt: number,
  style: string,
) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${style} transform="rotate(${tilt} ${cx} ${cy})"/>`;
}
