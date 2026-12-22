// Lays a boss's sculptures out on one picture, each frame cut to what is
// drawn in it, with where everything went.
import type { Page } from "playwright";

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

/** In the page: cuts, packs in rows and draws the sheet. */
async function lay(job: {
  width: number;
  pieces: {
    name: string;
    url: string;
    ax: number;
    ay: number;
    density: number;
    keep?: string;
  }[];
}) {
  const GAP = 2;
  const cut = [];
  for (const piece of job.pieces) {
    const image = new Image();
    image.src = piece.url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const c = canvas.getContext("2d", { willReadFrequently: true })!;
    c.drawImage(image, 0, 0);
    const { data } = c.getImageData(0, 0, image.width, image.height);
    let x0 = image.width,
      y0 = image.height,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < image.height; y++)
      for (let x = 0; x < image.width; x++)
        if (data[(y * image.width + x) * 4 + 3] > 6) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    if (x1 < 0) throw Error(`${piece.name} is empty`);
    if (piece.keep === "width") [x0, x1] = [0, image.width - 1];
    if (piece.keep === "height") [y0, y1] = [0, image.height - 1];
    // A picture that reaches its frame's edge was cut off by it.
    const clipped =
      !piece.keep &&
      (x0 === 0 ||
        y0 === 0 ||
        x1 === image.width - 1 ||
        y1 === image.height - 1);
    cut.push({
      piece,
      canvas,
      x0,
      y0,
      w: x1 - x0 + 1,
      h: y1 - y0 + 1,
      clipped,
    });
  }
  cut.sort((a, b) => b.h - a.h);
  const cells: Record<string, number[]> = {};
  let x = GAP,
    y = GAP,
    row = 0;
  const places = cut.map((k) => {
    if (x + k.w + GAP > job.width) {
      x = GAP;
      y += row + GAP;
      row = 0;
    }
    const at = { k, x, y };
    x += k.w + GAP;
    row = Math.max(row, k.h);
    return at;
  });
  const sheet = document.createElement("canvas");
  sheet.width = job.width;
  sheet.height = y + row + GAP;
  const c = sheet.getContext("2d")!;
  for (const { k, x, y } of places) {
    c.drawImage(k.canvas, k.x0, k.y0, k.w, k.h, x, y, k.w, k.h);
    cells[k.piece.name] = [
      x,
      y,
      k.w,
      k.h,
      +(k.piece.ax - k.x0).toFixed(1),
      +(k.piece.ay - k.y0).toFixed(1),
      k.piece.density,
    ];
  }
  return {
    url: sheet.toDataURL("image/webp", 0.92),
    width: sheet.width,
    height: sheet.height,
    cells,
    clipped: cut.filter((k) => k.clipped).map((k) => k.piece.name),
  };
}

export async function laySheet(
  page: Page,
  pieces: Loose[],
  width: number,
): Promise<Sheet> {
  const { url, clipped, ...sheet } = await page.evaluate(lay, {
    width,
    pieces: pieces.map(({ png, ...piece }) => ({
      ...piece,
      url: `data:image/png;base64,${png.toString("base64")}`,
    })),
  });
  if (clipped.length) console.warn(`cut off by its box: ${clipped.join(", ")}`);
  return {
    ...(sheet as Omit<Sheet, "webp">),
    webp: Buffer.from(url.split(",")[1], "base64"),
  };
}
