import type { PetAccessory } from "../../../../../packages/shared/src/pets";
import type { BodyLayer, BodyPaint, BodyView } from "../../pets/pet-bodies";

/**
 * What a pet wears in 2.0, drawn for the new bodies: each piece in all five
 * views, at its place on that body (version 1's stay in pets/pet-art.ts). A
 * species' pieces are its design's `worn`; an accessory it doesn't list is
 * still version 1's, put at the design's anchors.
 */
export interface WornParts {
  /** Behind the whole pet. */
  back?: string;
  /** Over it, or just under the part `under` names. */
  front?: string;
  under?: BodyLayer;
  /** An ornament that moves on its own, over everything. */
  top?: string;
}
export type WornDraw = (p: BodyPaint, view: BodyView) => WornParts;
export type WornPieces = Partial<Record<PetAccessory, WornDraw>>;

type WornLayer = "accBack" | "accFront" | "accTop";
/** A pet's parts with what it wears among them, back to front. */
export function dress<Name extends string>(
  parts: readonly [Name, string][],
  { back, front, under, top }: WornParts,
): [Name | WornLayer, string][] {
  const layers: [Name | WornLayer, string][] = [...parts];
  if (front) {
    const at = under ? parts.findIndex(([name]) => name === String(under)) : -1;
    if (under && at < 0)
      throw new Error(`worn under "${under}", a part this view doesn't draw`);
    layers.splice(at < 0 ? layers.length : at, 0, ["accFront", front]);
  }
  if (back) layers.unshift(["accBack", back]);
  if (top) layers.push(["accTop", top]);
  return layers;
}
