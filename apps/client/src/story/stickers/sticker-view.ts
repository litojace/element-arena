/** A comic sticker as the page shows it: its picture, named for a reader. */
import { translated } from "../../i18n";
import { stickerPicture, stickerUrl } from "./sticker-pictures";
import { stickerCanvas } from "./sticker-canvas";
import { esc } from "../../ui/components";

/** What it says ("Cragmuff: Hmph"), in the player's language. */
export const stickerName = (id: string) =>
  translated(`storystickers.face.${id}`, id);

/** The sharpest a phone's screen shows (its pixels a page px). */
const MAX_DENSITY = 3;

/**
 * Its picture as an element `px` wide (as its styles show it), or null when
 * there is none to show this player (show the stand-in emote). Drawn from the
 * picture loaded behind a match's loading screen, not an <img>: a new <img>
 * of a loaded picture may still ask the network again (Chromium 141 on CI,
 * 24 Dec), and a fight loads nothing.
 */
export function stickerElement(
  id: string,
  px: number,
): HTMLCanvasElement | null {
  const picture = stickerPicture(id);
  if (!picture) return null;
  const density = Math.min(window.devicePixelRatio || 1, MAX_DENSITY);
  const canvas = stickerCanvas(picture, Math.ceil(px * density));
  canvas.className = "sticker";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", stickerName(id));
  return canvas;
}

/** As markup, outside a fight, inside a control that carries the name itself. */
export const stickerMarkup = (id: string) =>
  `<img class="sticker" src="${esc(stickerUrl(id) ?? "")}" alt="" draggable="false">`;
