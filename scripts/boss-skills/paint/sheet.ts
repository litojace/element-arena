// Lays a boss's sculptures out on one picture, each frame cut to what is
// drawn in it, with where everything went.
import type { Page } from "playwright";
import { pack, type Place } from "./pack";

export interface Loose {
  /** `<sculpture>-<frame>`. */
  name: string;
  png: Buffer;
  /** The ground point it stands on, in the picture's own pixels. */
  ax: number;
  ay: number;
  density: number;
  /** Cut only across: an endless stretch keeps its length. */
  keep?: "width" | "height";
}
/** x, y, width, height, then the ground point within it, and its density. */
export type Cell = [number, number, number, number, number, number, number];
export interface Sheet {
  webp: Buffer;
  width: number;
  height: number;
  cells: Record<string, Cell>;
}
/** Clear px round each picture. */
const GAP = 2;
/** What is drawn of a picture, within it. */
interface Cut {
  x: number;
  y: number;
  w: number;
  h: number;
  /** It reached its frame's edge, and was cut off by it. */
  clipped: boolean;
}
type InPage = typeof window & { sheetPieces: HTMLImageElement[] };

/** In the page: takes the pictures in, and says what is drawn of each. */
async function cutOut(
  pieces: { name: string; url: string; keep?: string }[],
): Promise<Cut[]> {
  const page = window as InPage;
  page.sheetPieces = [];
  const cuts = [];
  for (const { name, url, keep } of pieces) {
    const image = new Image();
    image.src = url;
    await image.decode();
    page.sheetPieces.push(image);
    const { width, height } = image,
      canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const c = canvas.getContext("2d", { willReadFrequently: true })!;
    c.drawImage(image, 0, 0);
    const { data } = c.getImageData(0, 0, width, height);
    let x0 = width,
      y0 = height,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (data[(y * width + x) * 4 + 3] > 6) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    if (x1 < 0) throw Error(`${name} is empty`);
    if (keep === "width") [x0, x1] = [0, width - 1];
    if (keep === "height") [y0, y1] = [0, height - 1];
    cuts.push({
      x: x0,
      y: y0,
      w: x1 - x0 + 1,
      h: y1 - y0 + 1,
      clipped:
        !keep &&
        (x0 === 0 || y0 === 0 || x1 === width - 1 || y1 === height - 1),
    });
  }
  return cuts;
}
/** In the page: draws them where they go. */
function draw(job: {
  width: number;
  height: number;
  cuts: Cut[];
  places: Place[];
}) {
  const sheet = document.createElement("canvas");
  sheet.width = job.width;
  sheet.height = job.height;
  const c = sheet.getContext("2d")!;
  (window as InPage).sheetPieces.forEach((image, i) => {
    const { x, y, w, h } = job.cuts[i],
      at = job.places[i];
    c.drawImage(image, x, y, w, h, at.x, at.y, w, h);
  });
  return sheet.toDataURL("image/webp", 0.92);
}

export async function laySheet(
  page: Page,
  pieces: Loose[],
  /** The widest and the tallest it may be (px). */
  most: number,
): Promise<Sheet> {
  const cuts = await page.evaluate(
      cutOut,
      pieces.map(({ name, keep, png }) => ({
        name,
        keep,
        url: `data:image/png;base64,${png.toString("base64")}`,
      })),
    ),
    clipped = pieces.filter((_, i) => cuts[i].clipped).map((p) => p.name);
  if (clipped.length) console.warn(`cut off by its box: ${clipped.join(", ")}`);
  const { places, width, height } = pack(cuts, most, GAP),
    url = await page.evaluate(draw, { width, height, cuts, places });
  return {
    webp: Buffer.from(url.split(",")[1], "base64"),
    width,
    height,
    cells: Object.fromEntries(
      pieces.map(({ name, ax, ay, density }, i): [string, Cell] => {
        const { x, y, w, h } = cuts[i];
        return [
          name,
          [
            places[i].x,
            places[i].y,
            w,
            h,
            +(ax - x).toFixed(1),
            +(ay - y).toFixed(1),
            density,
          ],
        ];
      }),
    ),
  };
}
