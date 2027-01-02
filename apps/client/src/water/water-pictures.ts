/**
 * The water's painted pieces, loaded behind the loading screen of whatever
 * shows water, so nothing is made or fetched once it is on the screen.
 * Each is kept as a canvas: decoded, and ready to draw at any moment.
 */
import { canvas2d } from "../app/canvas2d";
import { pictureLoader } from "../plaza/picture-loader";
import { SHEETS, type SheetName } from "./sheets";

/** Each picture's address, by its file (Vite fills them in). */
const FILES = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
/** All of them, to download ahead (plaza-screen.ts plazaFiles). */
export const waterFiles = () => Object.values(FILES);
const pieces = new Map<SheetName, HTMLCanvasElement>();
const loading = new Map<SheetName, Promise<void>>();
const load = pictureLoader();

/** Load a piece (once). Resolves when it settled, loaded or not. */
export function waterPieceReady(name: SheetName): Promise<void> {
  const under = loading.get(name) ?? loadPiece(name);
  loading.set(name, under);
  return under;
}
async function loadPiece(name: SheetName) {
  const url = FILES[`./painted/water-${name}.webp`],
    img = url ? await load(url) : null;
  if (!img) return;
  const cv = document.createElement("canvas");
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  canvas2d(cv, `the water's ${name}`).drawImage(img, 0, 0);
  pieces.set(name, cv);
}

/** Load every piece (once). Resolves when all settled, loaded or not. */
export const waterPicturesReady = (): Promise<void> =>
  Promise.all((Object.keys(SHEETS) as SheetName[]).map(waterPieceReady)).then(
    () => undefined,
  );
/** A piece by its name; undefined if it didn't load. */
export const waterPiece = (name: SheetName) => pieces.get(name);
