/**
 * The court painters make their scratch layers with
 * `document.createElement("canvas")`. A worker has no document, so in the
 * court-paint worker that one call makes an OffscreenCanvas, which takes
 * the same width, height, getContext("2d") and drawImage. Imported first
 * by paint.worker.ts; anything else asked of this stand-in fails loudly.
 */
const scope = globalThis as { document?: unknown };
if (scope.document === undefined)
  scope.document = {
    createElement(tag: string) {
      if (tag !== "canvas")
        throw new Error(`court-paint worker: no <${tag}> in a worker`);
      return new OffscreenCanvas(1, 1);
    },
  };
