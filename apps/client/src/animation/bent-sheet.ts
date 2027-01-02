/**
 * A bent copy of a tail's picture, for what a 2D canvas draws: the stages
 * (bent-picture.ts) and the Plaza (plaza-rig.ts). Made at the picture's own
 * size, its strips ending on whole rows, so no seam shows between them once the
 * copy is turned and sized. There is one sheet, painted over for each tail:
 * draw it at once.
 */
import { pushedAside, mostLean, type TailBend } from "./tail-bend";

/** As many strips as the eye needs to see one curve. */
export const STRIPS = 16;
/** A strip of a small copy is so many rows tall: thinner ones look no rounder. */
const ROWS = 10;

/** The part of an image a tail's picture is (pixels). */
export interface Cut {
  image: CanvasImageSource;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Where down the tail's whole picture (0 its top, 1 its foot) the cut begins
 *  and ends. */
type Rows = readonly [from: number, to: number];
const WHOLE: Rows = [0, 1];

/** The copy lies `room` pixels from the sheet's left, w × h like the cut, and
 *  may paint all of that room on both sides. */
export interface BentCopy {
  sheet: HTMLCanvasElement;
  room: number;
  /** The copy's width with its room on both sides. */
  wide: number;
  h: number;
}
let sheet: HTMLCanvasElement | undefined;
/** How much of the sheet the last copy may have painted (pixels). */
let covered = { wide: 0, h: 0 };

/** `cut` with its top leaning `lean` over (radians). `mirrored`: turned over
 *  first. Undefined if the browser gives no more canvases: then it is drawn
 *  straight. */
export function bentCopy(
  { image, x, y, w, h }: Cut,
  bend: TailBend,
  lean: number,
  { mirrored = false, rows = WHOLE } = {},
): BentCopy | undefined {
  const [from, to] = rows,
    // The whole picture's height, which the bend goes by.
    tall = h / (to - from),
    asideAt = (row: number) =>
      lean * tall * pushedAside(bend, from + (row / h) * (to - from)),
    room = Math.ceil(tall * pushedAside(bend, from) * mostLean(bend)),
    wide = w + 2 * room;
  sheet ??= document.createElement("canvas");
  // (It only grows: a new size is a new canvas.)
  if (sheet.width < wide) sheet.width = wide;
  if (sheet.height < h) sheet.height = h;
  const g = sheet.getContext("2d");
  if (!g) return undefined;
  g.setTransform(1, 0, 0, 1, 0, 0);
  // (All of the last tail, and the soft edge past it: where the copy is then
  // drawn smaller, the browser blends in several pixels from beyond its edge,
  // and what a bigger tail left there would show as a thin line.)
  g.clearRect(0, 0, covered.wide + 1, covered.h + 1);
  covered = { wide, h };
  const strips = Math.min(STRIPS, Math.ceil(h / ROWS));
  let top = 0;
  for (let i = 1; i <= strips; i++) {
    const end = Math.round((h * i) / strips);
    const aside = asideAt(top),
      slant = (asideAt(end) - aside) / (end - top);
    g.setTransform(
      mirrored ? -1 : 1,
      0,
      slant,
      1,
      room + (mirrored ? w : 0) + aside - slant * top,
      0,
    );
    g.drawImage(image, x, y + top, w, end - top, 0, top, w, end - top);
    top = end;
  }
  return { sheet, room, wide, h };
}
