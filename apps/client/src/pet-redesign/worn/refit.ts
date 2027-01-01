import type { PetLayerName } from "../../pets/pet-art";
import type { FormPiece, FormPieces } from "../../pets/mythic/kit";
import { f } from "../kit";

/** Small changes a 2.0 body makes to a piece version 1 drew (Refit). */

/** `piece` drawn through `draw`: over, under and in place of the part. */
export const redrawn = (
  piece: FormPiece | undefined,
  draw: (svg: string) => string,
): FormPiece => ({
  ...piece,
  over: piece?.over && draw(piece.over),
  under: piece?.under && draw(piece.under),
  replace: piece?.replace && draw(piece.replace),
});
/** Moved by (dx, dy) and drawn `k` its size about (x, y). */
export const placed =
  ([x, y]: readonly [number, number], k: number, dx = 0, dy = 0) =>
  (svg: string) =>
    `<g transform="translate(${f(x + dx)} ${f(y + dy)}) scale(${k}) translate(${-x} ${-y})">${svg}</g>`;
/** More drawn on a part: `over` it or `under` it. */
export const added = (
  own: FormPieces,
  layer: PetLayerName,
  more: Pick<FormPiece, "over" | "under">,
): FormPieces => ({
  ...own,
  [layer]: {
    ...own[layer],
    over: (own[layer]?.over ?? "") + (more.over ?? "") || undefined,
    under: (more.under ?? "") + (own[layer]?.under ?? "") || undefined,
  },
});
