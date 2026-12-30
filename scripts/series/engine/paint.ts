/**
 * Ink drawings turned into painted pictures, once, before the first frame:
 * the dens' own painter (lobby-dens/paint-kit.ts), kept at the density a
 * film's close shots need.
 */
import { bakeMarkups } from "../../../apps/client/src/lobby-dens/paint-kit";

/** A picture and the piece of its drawing's space it covers. */
export interface Picture {
  /** What it is of, if it is one thing: for whoever watches (watchPut). */
  name?: string;
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function newCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  return { canvas, c: canvas.getContext("2d")! };
}

async function loadImage(url: string, what: string) {
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    throw new Error(`${what}: its picture would not load`);
  }
  return image;
}

const dataUrlOf = async (url: string) => {
  const blob = await (await fetch(url)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
};

/** An SVG in an <img> loads nothing from outside: its pictures go in it. */
async function selfContained(markup: string) {
  const urls = [
    ...new Set([...markup.matchAll(/href="(blob:[^"]+)"/g)].map((m) => m[1])),
  ];
  const inside = await Promise.all(urls.map(dataUrlOf));
  return urls.reduce((art, url, i) => art.replaceAll(url, inside[i]), markup);
}

/** A drawing's markup as pixels: `at` is the piece of it, `dense` px a unit. */
export async function rasterize(
  what: string,
  markup: string,
  at: { x: number; y: number; w: number; h: number },
  dense: number,
): Promise<Picture> {
  const { canvas, c } = newCanvas(at.w * dense, at.h * dense);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${at.x} ${at.y} ${at.w} ${at.h}" width="${canvas.width}" height="${canvas.height}" preserveAspectRatio="none">${await selfContained(markup)}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    c.drawImage(await loadImage(url, what), 0, 0);
  } finally {
    URL.revokeObjectURL(url);
  }
  return { name: what, canvas, ...at };
}

/** An ink-drawn prop in the dens' painted look. */
export async function paintProp(
  what: string,
  markup: string,
  dense: number,
  defs = "",
): Promise<Picture> {
  const baked = (
    await bakeMarkups([{ name: what, markup, dense: 1 }], defs, dense)
  )[what];
  if (!baked) throw new Error(`${what}: the dens' painter could not bake it`);
  const { canvas, c } = newCanvas(baked.w * dense, baked.h * dense);
  c.drawImage(
    await loadImage(baked.url, what),
    0,
    0,
    canvas.width,
    canvas.height,
  );
  URL.revokeObjectURL(baked.url);
  return { name: what, canvas, x: baked.x, y: baked.y, w: baked.w, h: baked.h };
}

type Watcher = (c: CanvasRenderingContext2D, p: Picture) => void;
let watcher: Watcher | undefined;
/** From now on `seen` hears of every picture that is put down; or nobody. */
export const watchPut = (seen?: Watcher) => void (watcher = seen);
/** A picture put where its drawing says, in the context's own units. */
export function put(c: CanvasRenderingContext2D, p: Picture) {
  watcher?.(c, p);
  c.drawImage(p.canvas, p.x, p.y, p.w, p.h);
}
