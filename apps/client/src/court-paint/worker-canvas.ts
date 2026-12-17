import { BoundedPath2D, softClipContext } from "./soft-clip";

/**
 * The court painters' world in the court-paint worker:
 * - They make their scratch layers with `document.createElement("canvas")`.
 *   A worker has no document, so that one call makes an OffscreenCanvas,
 *   which takes the same width, height, getContext("2d") and drawImage;
 *   anything else asked of this stand-in fails loudly.
 * - Every 2D context here clips softly, as a page's canvas does
 *   (soft-clip.ts), and every Path2D knows its bounds for it.
 * Imported first by paint.worker.ts.
 */
const scope = globalThis as { document?: unknown; Path2D: typeof Path2D };
scope.Path2D = BoundedPath2D;

/** An OffscreenCanvas whose 2D context clips softly. */
export function softCanvas(width: number, height: number) {
  const canvas = new OffscreenCanvas(width, height);
  const native = canvas.getContext.bind(canvas);
  let soft: OffscreenCanvasRenderingContext2D | undefined;
  canvas.getContext = ((type: string, options?: unknown) => {
    if (type !== "2d") return native(type as "2d", options);
    return (soft ??= softClipContext(
      native("2d", options) as OffscreenCanvasRenderingContext2D,
    ));
  }) as OffscreenCanvas["getContext"];
  return canvas;
}

if (scope.document === undefined)
  scope.document = {
    createElement(tag: string) {
      if (tag !== "canvas")
        throw new Error(`court-paint worker: no <${tag}> in a worker`);
      return softCanvas(1, 1);
    },
  };
