/** In the page: a filmed frame with its words on it. For join-cut.mts. */
import { FRAME } from "../../../engine/camera";
import { drawCaptions, type Caption } from "../../../engine/captions";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";

export async function openWords(fonts: FontUrls) {
  await loadFonts(fonts);
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
    picture = new Image();
  return async (url: string, t: number, words: readonly Caption[]) => {
    picture.src = url;
    await picture.decode();
    c.drawImage(picture, 0, 0, FRAME.width, FRAME.height);
    drawCaptions(c, t, words);
    return canvas.toDataURL("image/jpeg", 0.94);
  };
}
