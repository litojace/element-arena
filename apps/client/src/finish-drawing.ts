/**
 * Have the browser finish what is drawn on these canvases, now.
 *
 * A browser may keep a canvas's drawing as a note of what to draw, and draw
 * it only once somebody shows the canvas or draws from it. The note holds
 * whatever it draws from: a part cut out of a big sheet keeps the whole
 * sheet in memory, even after the sheet's own canvas is emptied, for as long
 * as nobody uses the part. The pets' parts did that (pets/pet-paint.ts,
 * docs/network-performance.md,
 * "A part kept its whole sheet"): most of a pet's views are never
 * shown, and each kept a sheet of up to 9.6 MB that was 98% empty.
 *
 * Drawing from a canvas finishes it. Nothing is read back, so a canvas on
 * the graphics card doesn't stall the frame (getImageData would).
 */
export function finishDrawing(canvases: Iterable<HTMLCanvasElement>) {
  const witness = document.createElement("canvas");
  witness.width = witness.height = 1;
  const g = witness.getContext("2d");
  if (!g) return;
  for (const canvas of canvases)
    if (canvas.width && canvas.height) g.drawImage(canvas, 0, 0, 1, 1);
  // Its own note, of these canvases, goes with it.
  witness.width = witness.height = 0;
}
