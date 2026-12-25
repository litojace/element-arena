/** Each coin pack's picture, by product id (docs/coin-packs.md). */
import { COIN_PACKS } from "../../../../../packages/shared/src/coin-packs";
import { CONTAINERS } from "./containers";
import { BOX } from "./kit";
import { STASHES } from "./stashes";

// PICTURES ONLY: the direction to show, until the owner picks one.
const DRAWINGS =
  (window as { __packArt?: string }).__packArt === "b" ? STASHES : CONTAINERS;
const drawn = new Map(
  COIN_PACKS.map((p, i) => [
    p.productId,
    `<svg viewBox="0 0 ${BOX.w} ${BOX.h}" focusable="false">${DRAWINGS[i]()}</svg>`,
  ]),
);
export const packPicture = (productId: string) => drawn.get(productId) ?? "";
