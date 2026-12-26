/** A decoded picture's own pixels as a canvas, to draw or to shrink from. */
export function canvasOf(picture: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = picture.naturalWidth;
  canvas.height = picture.naturalHeight;
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `picture-canvas: no 2D context for ${canvas.width}×${canvas.height} (${picture.src})`,
    );
  g.drawImage(picture, 0, 0);
  return canvas;
}
