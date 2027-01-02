/** Whether a drawing goes on past its sheet: there the picture has it cut off,
 *  straight and without its outline, as shot 1's tail was. */
/** From this alpha on, of 255, one sees it. */
const SEEN = 40;
/** The sides at which something is drawn right up to the edge. */
export function sidesCut(sheet: HTMLCanvasElement): string[] {
  const { width: w, height: h } = sheet,
    c = sheet.getContext("2d")!;
  const sides = {
    left: [0, 0, 1, h],
    right: [w - 1, 0, 1, h],
    top: [0, 0, w, 1],
    bottom: [0, h - 1, w, 1],
  } as const;
  return Object.entries(sides).flatMap(([side, [x, y, wide, high]]) => {
    const { data } = c.getImageData(x, y, wide, high);
    return data.some((it, i) => i % 4 === 3 && it > SEEN) ? [side] : [];
  });
}
