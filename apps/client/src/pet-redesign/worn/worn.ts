import type {
  PetAccessory,
  PetSkin,
} from "../../../../../packages/shared/src/pets";
import type { BodyLayer, BodyPaint, BodyView } from "../../pets/pet-bodies";

/**
 * What a pet wears in 2.0, drawn for the new bodies: each piece in all five
 * views, at its place on that body (version 1's stay in pets/pet-art.ts). A
 * species' pieces are its design's `worn`; an accessory it doesn't list is
 * still version 1's, put at the design's anchors.
 */
export interface WornParts {
  /** Behind the whole pet, or just over the part `backOver` names (a cape, seen from behind). */
  back?: string;
  backOver?: BodyLayer;
  /** Over it, or just under the part `under` names. */
  front?: string;
  under?: BodyLayer;
  /** An ornament that moves on its own, over everything, or just under the part `topUnder` names. */
  top?: string;
  topUnder?: BodyLayer;
  /** Fixed to a part of the pet, over it or behind it: it moves as that part does. */
  on?: Partial<Record<BodyLayer, string>>;
  behind?: Partial<Record<BodyLayer, string>>;
}
export type WornPaint = BodyPaint & { skin: PetSkin };
/** An Epic wears a Rare's piece in a richer make. */
export const isRich = (p: WornPaint) => p.skin.rarity !== "rare";
export type WornDraw = (p: WornPaint, view: BodyView) => WornParts;
export type WornPieces = Partial<Record<PetAccessory, WornDraw>>;

export type WornLayer = "accBack" | "accFront" | "accTop";
/** A pet's parts with what it wears among them, back to front. */
export function dress<Name extends string>(
  parts: readonly [Name, string][],
  {
    back,
    backOver,
    front,
    under,
    top,
    topUnder,
    on = {},
    behind = {},
  }: WornParts,
): [Name | WornLayer, string][] {
  const find = (part: string) => {
    const at = parts.findIndex(([name]) => name === part);
    if (at < 0) throw new Error(`worn on "${part}", a part this view lacks`);
    return at;
  };
  for (const part of [...Object.keys(on), ...Object.keys(behind)]) find(part);
  const frontAt = under ? find(under) : parts.length;
  const topAt = topUnder ? find(topUnder) : parts.length;
  const backAt = backOver ? find(backOver) + 1 : 0;
  const layers: [Name | WornLayer, string][] = [];
  for (let i = 0; i <= parts.length; i++) {
    if (back && i === backAt) layers.push(["accBack", back]);
    if (front && i === frontAt) layers.push(["accFront", front]);
    if (top && i === topAt) layers.push(["accTop", top]);
    if (i === parts.length) break;
    const [name, svg] = parts[i]!;
    const part = name as string as BodyLayer;
    layers.push([name, (behind[part] ?? "") + svg + (on[part] ?? "")]);
  }
  return layers;
}
/** A Rare's piece, with what an Epic adds to it. */
export const richer =
  (base: WornDraw, more: WornDraw): WornDraw =>
  (p, view) => {
    const plain = base(p, view);
    if (!isRich(p)) return plain;
    const extra = more(p, view);
    const both = (a?: string, b?: string) => (a ?? b) && (a ?? "") + (b ?? "");
    return {
      ...plain,
      ...extra,
      back: both(plain.back, extra.back),
      front: both(plain.front, extra.front),
    };
  };
