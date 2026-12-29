/** In the page: the bakery from outside, empty. For draw-front.mts. */
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { createStreet } from "./street";

export async function drawBakeryFront(fonts: FontUrls) {
  await loadFonts(fonts);
  const street = await createStreet();
  return street
    .picture({ doorOpen: 0, stand: () => {} })
    .toDataURL("image/jpeg", 0.94);
}
