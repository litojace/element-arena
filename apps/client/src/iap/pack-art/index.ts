/** Each coin pack's picture, by product id (docs/coin-packs.md). */
import { COIN_PACKS } from "../../../../../packages/shared/src/coin-packs";
import { STASHES } from "./stashes";
import { BOX } from "./kit";

// Drawn once: the same pack is the same picture every time.
const drawn = new Map(
  COIN_PACKS.map((p, i) => [
    p.productId,
    `<svg viewBox="0 0 ${BOX.w} ${BOX.h}" focusable="false">${STASHES[i]()}</svg>`,
  ]),
);
export const packPicture = (productId: string) => drawn.get(productId) ?? "";
