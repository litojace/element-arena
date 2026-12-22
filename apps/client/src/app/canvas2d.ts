/**
 * A canvas's 2D context, or an error that says what failed.
 *
 * `getContext("2d")` returns null when the browser can't give one (out of
 * canvas memory, on a phone that has made too many). The drawing that
 * followed used to fail a line later with "Cannot read properties of null";
 * this throws at the same point instead, naming the canvas and its size.
 */
export function canvas2d(
  canvas: HTMLCanvasElement,
  what: string,
  /** Asked of getContext as they are (e.g. willReadFrequently). */
  settings?: CanvasRenderingContext2DSettings,
): CanvasRenderingContext2D {
  const g = settings
    ? canvas.getContext("2d", settings)
    : canvas.getContext("2d");
  if (!g)
    throw new Error(
      `${what}: no 2D context for a ${canvas.width}x${canvas.height} canvas`,
    );
  return g;
}
