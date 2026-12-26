import { pictureReady } from "../../art/picture-ready";

/** A sticker's loaded picture drawn onto a canvas of its own, `side` px wide. */
export function stickerCanvas(
  picture: HTMLImageElement,
  side: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const c = canvas.getContext("2d")!;
  const draw = () => {
    c.imageSmoothingQuality = "high";
    c.drawImage(picture, 0, 0, side, side);
  };
  if (picture.complete && picture.naturalWidth) draw();
  // Still loading (the chat drawer, before any match): drawn once it is in.
  // One that never comes leaves its name, as a picture's alt text would.
  else
    void pictureReady(picture)
      .then(draw)
      .catch(() => canvas.replaceWith(canvas.getAttribute("aria-label") ?? ""));
  return canvas;
}
