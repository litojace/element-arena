/**
 * A pet's eyes closed: in sleep a soft line sagging where each eye was, as
 * the Sheep Field's sheep sleep (scenery/paint/heights-field.ts); in a smile
 * the same line arched, as the champions' happy eyes. Its open eyes squashed
 * flat read as slanted strokes (LEAD, 22 and 23 Dec), so a pet that sleeps
 * or smiles wears these in their place. The lines are placed from the painted
 * eyes, so they fit every species, look and view.
 */
import type { PetPart } from "../../../pets/pet-paint";

/** The line's colour and its width, in the art's units. */
const LASH = "#33233f";
const LASH_WIDTH = 1.9;
/** How far an eye's line sags (or, below 0, arches), as a part of its width. */
const SAG = { asleep: 0.42, smiling: -0.5 } as const;
/** Where the line's two ends are, as a part of the picture's height. */
const ENDS = { asleep: 0.56, smiling: 0.62 } as const;
/** Why the eyes are closed. */
export type Closed = keyof typeof SAG;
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

/** One closed eye's line: how low its ends are, and what its middle pulls to. */
export function lidLine(how: Closed, x0: number, x1: number, height: number) {
  const ends = height * ENDS[how];
  return { ends, middle: ends + (x1 - x0) * SAG[how] * 1.6 };
}

/** The pet's "eyes" part, `how` closed: the same box, a line for each eye. */
export function closedEyes(eyes: PetPart, how: Closed): PetPart {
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
    const { ends, middle } = lidLine(how, x0, x1, height);
    to.beginPath();
    to.moveTo(x0 + inset, ends);
    to.quadraticCurveTo((x0 + x1) / 2, middle, x1 - inset, ends);
    to.stroke();
  }
  return { ...eyes, image };
}
