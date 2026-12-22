/**
 * A pet's eyes closed in sleep: a soft line sagging where each eye was, as
 * the Sheep Field's sheep sleep (scenery/paint/heights-field.ts). Its open
 * eyes squashed flat read as two slanted strokes (LEAD, 22 Dec), so a
 * sleeper wears these in their place. The lines are placed from the painted
 * eyes, so they fit every species, look and view.
 */
import type { PetPart } from "../../../pets/pet-paint";

/** The line's colour and its width, in the art's units. */
const LASH = "#33233f";
const LASH_WIDTH = 1.9;
/** How far an eye's line sags, as a part of the eye's width. */
const SAG = 0.42;
/** Fainter than this isn't an eye. */
const SEEN = 60;

/** The spans across the picture that hold an eye: runs of painted columns. */
export function eyeSpans(
  alpha: (x: number, y: number) => number,
  width: number,
  height: number,
): [number, number][] {
  const spans: [number, number][] = [];
  let start = -1;
  for (let x = 0; x <= width; x++) {
    let seen = false;
    for (let y = 0; x < width && y < height && !seen; y++)
      seen = alpha(x, y) > SEEN;
    if (seen && start < 0) start = x;
    if (!seen && start >= 0) {
      spans.push([start, x]);
      start = -1;
    }
  }
  return spans;
}

/** The pet's "eyes" part, asleep: the same box, its eyes closed. */
export function closedEyes(eyes: PetPart): PetPart {
  const { width, height } = eyes.image;
  const image = document.createElement("canvas");
  image.width = width;
  image.height = height;
  const from = eyes.image.getContext("2d", { willReadFrequently: true });
  const to = image.getContext("2d");
  if (!from || !to)
    throw new Error(`closed-eyes: no 2D context, ${width} × ${height} px`);
  const { data } = from.getImageData(0, 0, width, height);
  const unit = width / eyes.w;
  to.strokeStyle = LASH;
  to.lineWidth = LASH_WIDTH * unit;
  to.lineCap = "round";
  for (const [x0, x1] of eyeSpans(
    (x, y) => data[(y * width + x) * 4 + 3],
    width,
    height,
  )) {
    const inset = to.lineWidth / 2;
    const y = height * 0.56;
    to.beginPath();
    to.moveTo(x0 + inset, y);
    to.quadraticCurveTo(
      (x0 + x1) / 2,
      y + (x1 - x0) * SAG * 1.6,
      x1 - inset,
      y,
    );
    to.stroke();
  }
  return { ...eyes, image };
}
