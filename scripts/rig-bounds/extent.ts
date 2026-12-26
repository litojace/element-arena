// Where a drawing's pixels really reach: run in the visual harness's page
// (a browser draws the SVG as the game does). Shared by the measuring
// script (measure.spec.ts) and the guard (tests/visual/rig-crops.spec.ts).

/** The wide box every drawing is measured in (art units, 1 px a unit). */
export const MEASURE_BOX = [-250, -250, 700, 700] as const;
export const MEASURE_VIEWBOX = MEASURE_BOX.join(" ");

const [VX, VY, VW, VH] = MEASURE_BOX;
let canvas: OffscreenCanvas | undefined;

/**
 * The box [x0, y0, x1, y1] (art units) holding every pixel of `svg` more
 * opaque than `alpha` (0–255), or null when it draws nothing. The SVG must
 * be drawn with MEASURE_VIEWBOX. Throws when a pixel touches the measuring
 * box's edge: the drawing may reach further than can be seen.
 */
export async function extentOf(svg: string, alpha: number) {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  canvas ??= new OffscreenCanvas(VW, VH);
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.clearRect(0, 0, VW, VH);
  g.drawImage(img, 0, 0, VW, VH);
  const d = g.getImageData(0, 0, VW, VH).data;
  let x0 = VW,
    y0 = VH,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < VH; y++) {
    const row = y * VW * 4;
    for (let x = 0; x < VW; x++)
      if (d[row + x * 4 + 3] > alpha) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        y1 = y;
      }
  }
  if (x1 < 0) return null;
  if (x0 === 0 || y0 === 0 || x1 === VW - 1 || y1 === VH - 1)
    throw new Error(
      `A drawing reaches the measuring box's edge (${MEASURE_VIEWBOX}): widen MEASURE_BOX`,
    );
  return [x0 + VX, y0 + VY, x1 + 1 + VX, y1 + 1 + VY] as [
    number,
    number,
    number,
    number,
  ];
}

/** The smallest box holding both (either may be null). */
export function union(
  a: readonly number[] | null,
  b: readonly number[] | null,
): [number, number, number, number] | null {
  if (!a) return b && [b[0], b[1], b[2], b[3]];
  if (!b) return [a[0], a[1], a[2], a[3]];
  return [
    Math.min(a[0], b[0]),
    Math.min(a[1], b[1]),
    Math.max(a[2], b[2]),
    Math.max(a[3], b[3]),
  ];
}
