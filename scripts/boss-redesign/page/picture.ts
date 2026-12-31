// In the harness page: paint one of a redesign's pages as a WebP file.
import { paintAtlas } from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { PageMap } from "../../../apps/client/src/boss-redesign/kit/page";
import type { ShippedPage } from "../picture-inputs";
import { DESIGNS } from "./designs";

const TYPE = "image/webp";

export function paintPage(
  { page, boss, design, look }: ShippedPage,
  quality: number,
): { webp: string; map: PageMap } {
  const drawn = DESIGNS[design]?.[boss];
  if (!drawn) throw Error(`${page}: no design "${design}" of ${boss}`);
  const { canvas, frames, splits } = paintAtlas(drawn.pieces(look ?? "raid"));
  const data = canvas.toDataURL(TYPE, quality),
    start = `data:${TYPE};base64,`;
  if (!data.startsWith(start))
    throw Error(`${page}: this browser can't write WebP`);
  return { webp: data.slice(start.length), map: { frames, splits } };
}
