/**
 * In the page: where a picture's color meets the empty background with no
 * line between them, inside a box (art units).
 */
import { creatureSvg } from "../../../apps/client/src/creature-design";

const SCALE = 4;
/** A line begins at the edge itself, and the color it closes is within. */
const AT_EDGE = 1.25 * SCALE,
  INSIDE = 3.25 * SCALE,
  SOLID = 235;
/** A part of the picture, from and to on each axis. */
export type Box = Record<"x" | "y", readonly [number, number]>;
/** How dark a line is beside the color it closes. */
const DARKER = 0.72;

/** The points of a box (art units) where an edge is bare. */
export async function bareEdges(
  id: Parameters<typeof creatureSvg>[0],
  view: Parameters<typeof creatureSvg>[1],
  look: Parameters<typeof creatureSvg>[5],
  { x: [left, right], y: [top, bottom] }: Box,
) {
  const svg = creatureSvg(id, view, undefined, undefined, "normal", look),
    image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const [originX, originY, w, h] = svg
    .match(/viewBox="([^"]+)"/)![1]
    .split(" ")
    .map(Number);
  const canvas = document.createElement("canvas");
  canvas.width = w * SCALE;
  canvas.height = h * SCALE;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(image, 0, 0, canvas.width, canvas.height);
  const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
  const at = (x: number, y: number) => (y * canvas.width + x) * 4;
  const light = (x: number, y: number) => {
    const i = at(x, y);
    return 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
  };
  const solid = (x: number, y: number) => data[at(x, y) + 3] > SOLID;
  /** From an edge inward: is anything there darker than the color within? */
  const lined = (x: number, y: number, way: 1 | -1) => {
    const run = Array.from(
      { length: INSIDE + 1 },
      (_, i) => x + i * way,
    ).filter((px) => px >= 0 && px < canvas.width && solid(px, y));
    if (run.length <= INSIDE) return true;
    const values = run.map((px) => light(px, y));
    return (
      Math.min(...values.slice(0, AT_EDGE)) < DARKER * Math.max(...values) ||
      Math.max(...values) < 90
    );
  };
  const points: { x: number; y: number }[] = [];
  for (let y = (top - originY) * SCALE; y < (bottom - originY) * SCALE; y++)
    for (let x = (left - originX) * SCALE; x < (right - originX) * SCALE; x++) {
      if (!solid(x, y)) continue;
      const clear = (px: number) => data[at(px, y) + 3] < 20;
      const near = [1, 2, 3];
      if (
        (near.some((d) => clear(x - d)) &&
          !solid(x - 1, y) &&
          !lined(x, y, 1)) ||
        (near.some((d) => clear(x + d)) && !solid(x + 1, y) && !lined(x, y, -1))
      )
        points.push({ x: x / SCALE + originX, y: y / SCALE + originY });
    }
  return points;
}
