/**
 * Paint the comic stickers (docs/story-stickers.md). Run in a browser page
 * by scripts/sticker-paint, which saves each as WebP into painted/. Never
 * loaded by the game: it shows the pictures (sticker-pictures.ts).
 */
import { STICKER_PACKS } from "../../../../../../packages/shared/src/stickers";
import { webpOf } from "../../comic/scenery/paint/build";
import { dieCut, stickerCanvas } from "./die-cut";
import { drawSticker } from "./sticker-art";

export { designNamesInUse } from "../../../boss-redesign/in-use";
export { championDrawings, keeperPlacements } from "./sticker-art";

/** Every sticker of the catalogue (or those in `only`), as base64 WebP. */
export async function paintStickers(only: readonly string[] = []) {
  const out: Record<string, string> = {};
  for (const { id } of STICKER_PACKS.flatMap((p) => p.stickers)) {
    if (only.length && !only.includes(id)) continue;
    const { canvas, c } = stickerCanvas();
    await drawSticker(c, id);
    out[id] = webpOf(dieCut(canvas, id));
  }
  return out;
}
