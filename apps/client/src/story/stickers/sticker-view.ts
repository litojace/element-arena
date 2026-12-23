/** A comic sticker as the page shows it: its picture, named for a reader. */
import { translated } from "../../i18n";
import { stickerPicture, stickerUrl } from "./sticker-pictures";
import { esc } from "../../ui/components";

/** What it says ("Cragmuff: Hmph"), in the player's language. */
export const stickerName = (id: string) =>
  translated(`storystickers.face.${id}`, id);

/**
 * Its picture as an element, or null when there is none to show this player
 * (show the stand-in emote). A copy of the kept picture: nothing is fetched again.
 */
export function stickerElement(id: string): HTMLImageElement | null {
  const picture = stickerPicture(id);
  if (!picture) return null;
  const image = picture.cloneNode() as HTMLImageElement;
  image.className = "sticker";
  image.alt = stickerName(id);
  image.draggable = false;
  return image;
}

/** The same as markup, inside a control that carries the name itself. */
export const stickerMarkup = (id: string) =>
  `<img class="sticker" src="${esc(stickerUrl(id) ?? "")}" alt="" draggable="false">`;
