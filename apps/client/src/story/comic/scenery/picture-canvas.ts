/** A canvas `width` by `height`. */
export function emptyCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Draw `picture` on `canvas`, pixel for pixel; `name` says which it is if
 *  that fails. */
export function drawOver(
  canvas: HTMLCanvasElement,
  picture: CanvasImageSource,
  name: string,
) {
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `picture-canvas: no 2D context for ${canvas.width}×${canvas.height} (${name})`,
    );
  g.drawImage(picture, 0, 0);
  return canvas;
}

/** A decoded picture's own pixels as a canvas, to draw or to shrink from. */
export const canvasOf = (picture: HTMLImageElement): HTMLCanvasElement =>
  drawOver(
    emptyCanvas(picture.naturalWidth, picture.naturalHeight),
    picture,
    picture.src,
  );
