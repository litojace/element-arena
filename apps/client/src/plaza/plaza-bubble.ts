/**
 * The bubble over a head on the Plaza: an emote or a Nearby line in a white
 * bubble, or a comic sticker bare (its own cream rim is its bubble).
 */
import { bubbleLines } from "../chat/bubble-text";
import { canvasDisplay } from "../canvas-fonts";
import { stickerPicture } from "../story/stickers/sticker-pictures";
import type { Figure } from "./plaza-scene-types";

/** A chat bubble's text is at most this wide; longer lines wrap. */
const BUBBLE_TEXT_W = 150;
/** A sticker's side, in the scene's pixels. */
const STICKER = 64;

/** Draw `b`'s bubble at `by`, over its name, while it lasts. */
export function drawPlazaBubble(
  g: CanvasRenderingContext2D,
  b: Figure,
  by: number,
) {
  if (b.emoteT > 0) {
    const a = Math.max(0, Math.min(1, b.emoteT / 0.3, (2.6 - b.emoteT) / 0.15));
    g.globalAlpha = a;
    const picture = b.sticker ? stickerPicture(b.sticker) : null;
    if (picture?.complete && picture.naturalWidth) {
      // (Its foot clear of the name.)
      g.drawImage(
        picture,
        b.x - STICKER / 2,
        by + 15 - STICKER,
        STICKER,
        STICKER,
      );
      g.globalAlpha = 1;
      return;
    }
    g.font =
      (b.emote as string).length > 2
        ? `400 17px ${canvasDisplay()}`
        : "19px sans-serif";
    // Sized to its text (wrapped past BUBBLE_TEXT_W), so a phrase never
    // runs out of the bubble; worked out once per line said.
    if (b.bubbleFor !== b.emote) {
      b.bubbleFor = b.emote;
      b.bubbleLines = bubbleLines(
        b.emote as string,
        (t) => g.measureText(t).width,
        BUBBLE_TEXT_W,
      );
      b.bubbleW = Math.max(
        46,
        Math.ceil(
          Math.max(...b.bubbleLines.map((t) => g.measureText(t).width)),
        ) + 22,
      );
    }
    const rows = (b.bubbleLines as string[]).length,
      bw = b.bubbleW as number,
      bh = 32 + (rows - 1) * 18,
      top = by + 13 - bh;
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(b.x - bw / 2, top, bw, bh, 11);
    g.fill();
    g.beginPath();
    g.moveTo(b.x - 5, by + 13);
    g.lineTo(b.x + 5, by + 13);
    g.lineTo(b.x, by + 19);
    g.fill();
    g.fillStyle = "#111";
    for (let i = 0; i < rows; i++)
      g.fillText((b.bubbleLines as string[])[i], b.x, top + 23 + i * 18);
    g.globalAlpha = 1;
  }
}
