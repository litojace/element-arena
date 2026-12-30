/** In the page: any film's shot, frame by frame, and what a look at each frame
 *  tells, whichever episode drew it. */
import type { FontUrls } from "../engine/fonts";
import { bandOf, SIDES, stripAt, type Side } from "../edge-strips";

/** How an episode opens one of its shots: a module's function that takes the
 *  fonts and says which shot. */
export interface Opens {
  module: string;
  by: string;
  which: string | number;
}
interface Opened {
  frame(t: number): { url: string } | Promise<{ url: string }>;
}
export interface Glance {
  /** The frame as a small JPEG, to look at. */
  small: string;
  /** Where the picture stops before the frame does: how deep, in pixels. */
  stops: { side: Side; deep: number }[];
  /** How much of it nothing is painted on, 0 to 1. */
  empty: number;
}
/** What nothing is painted on comes out black; a painted dark is lighter. */
const BLACK = 3;

let opened: Promise<Opened> | undefined;
/** The page's one shot. */
export function openShot(fonts: FontUrls, { module, by, which }: Opens) {
  opened = import(/* @vite-ignore */ module).then((its) => {
    if (typeof its[by] !== "function")
      throw new Error(`${module} has no ${by} to open shot ${which}`);
    return its[by](fonts, which) as Promise<Opened>;
  });
  return opened.then(() => undefined);
}
async function theFrame(t: number) {
  if (!opened) throw new Error("No shot is open in this page");
  return (await (await opened).frame(t)).url;
}
/** Those frames, as the film draws them. */
export async function framesAt(times: readonly number[]) {
  const urls: string[] = [];
  for (const t of times) urls.push(await theFrame(t));
  return urls;
}
function drawn(image: CanvasImageSource, wide: number, high: number) {
  const canvas = document.createElement("canvas");
  canvas.width = wide;
  canvas.height = high;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.imageSmoothingQuality = "high";
  c.drawImage(image, 0, 0, wide, high);
  return { canvas, c };
}
function grayOf(c: CanvasRenderingContext2D) {
  const { width, height } = c.canvas,
    { data } = c.getImageData(0, 0, width, height),
    gray = new Uint8Array(width * height);
  for (let i = 0; i < gray.length; i++)
    gray[i] =
      0.299 * data[4 * i] + 0.587 * data[4 * i + 1] + 0.114 * data[4 * i + 2];
  return gray;
}
export async function glancesAt(
  times: readonly number[],
  look: { wide: number; high: number },
): Promise<Glance[]> {
  const seen: Glance[] = [];
  for (const t of times) {
    const image = new Image();
    image.src = await theFrame(t);
    await image.decode();
    const size = { width: image.naturalWidth, height: image.naturalHeight },
      whole = grayOf(drawn(image, size.width, size.height).c),
      small = drawn(image, look.wide, look.high).canvas;
    seen.push({
      small: small.toDataURL("image/jpeg", 0.85),
      stops: SIDES.map((side) => ({
        side,
        deep: stripAt(bandOf(whole, side, size)),
      })).filter(({ deep }) => deep),
      empty: whole.reduce((n, v) => n + +(v <= BLACK), 0) / whole.length,
    });
  }
  return seen;
}
