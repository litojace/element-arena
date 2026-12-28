/** The film's letters: loaded before anything is written, on a box too. */
import type { CAPTION_FONT } from "./captions";

export type FontUrls = Record<typeof CAPTION_FONT | "Archivo", string>;

export async function loadFonts(fonts: FontUrls) {
  for (const [name, url] of Object.entries(fonts))
    document.fonts.add(
      await new FontFace(name, `url(${url})`, { weight: "100 900" }).load(),
    );
}
