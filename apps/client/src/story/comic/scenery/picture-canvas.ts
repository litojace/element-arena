/** `picture`, `width` by `height`, drawn on a canvas of its own; `name` says
 *  which it is if that fails. */
function drawnOn(
  picture: CanvasImageSource,
  width: number,
  height: number,
  name: string,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `picture-canvas: no 2D context for ${width}×${height} (${name})`,
    );
  g.drawImage(picture, 0, 0);
  return canvas;
}

/** A decoded picture's own pixels as a canvas, to draw or to shrink from. */
export const canvasOf = (picture: HTMLImageElement): HTMLCanvasElement =>
  drawnOn(picture, picture.naturalWidth, picture.naturalHeight, picture.src);

/** A second canvas with the pixels of `picture`. */
export const copyOfCanvas = (picture: HTMLCanvasElement): HTMLCanvasElement =>
  drawnOn(picture, picture.width, picture.height, "a copy");
