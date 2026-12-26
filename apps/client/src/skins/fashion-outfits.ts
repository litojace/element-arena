import { fashionCut } from "./fashion-fits";
import { epicFashion } from "./epic-fashion";
import { isLong } from "./long-garments";
import { rareFashion, UNDER } from "./rare-fashion";
import type { CharacterId } from "@arena/shared";
import type { FashionCollection } from "../../../../packages/shared/src/shop";
import type { CreaturePart } from "../creature-design";
import type { Facing } from "../animation/controller";
import type { Palette } from "./skin-art";

/** The collections drawn here: Wayfarer is tailored (tailored/wayfarer/). */
export type DrawnCollection = Exclude<FashionCollection, "wayfarer">;
export type FashionAccessory = `fashion-${DrawnCollection}`;

/** Outfits stay on the existing body/scarf/head joints, in the same crop boxes. */
export function fashionOutfit(
  collection: DrawnCollection,
  id: CharacterId,
  dir: Facing,
  p: Palette,
  head: { cx: number; top: number },
): [CreaturePart, string][] {
  if (collection === "abyssal-expedition")
    return epicFashion(id, dir, collection, p, head);
  // Each Rare collection has its own construction (rare-fashion.ts).
  return rareFashion(collection, id, dir, p, head, fashionCut(id, dir, collection, isLong(collection, id)), fashionCut(id, dir, collection)).map(({ part, svg, under }) => [part, (under ? UNDER : "") + svg]);
}
