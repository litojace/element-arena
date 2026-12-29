/**
 * Still water mirrors what stands over it (HANDOVER.md, "Water"): a picture of
 * those things upside down, each from its own waterline, broken by the ripples
 * and moved by them.
 */
import type { Picture } from "../engine/paint";
import { newCanvas } from "../engine/paint";
import { clamp } from "../engine/time";
import {
  fbm,
  hex,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";

/** Paints a thing upside down from its waterline at `y`. */
export function upsideDown(
  c: CanvasRenderingContext2D,
  y: number,
  paint: () => void,
) {
  c.save();
  c.translate(0, 2 * y);
  c.scale(1, -1);
  paint();
  c.restore();
}
export interface Mirrored {
  /** From here it begins to break up and to fade, down to where it is gone:
   *  in the picture's own units. */
  from: number;
  to: number;
  /** How much of it is there at most, 0 to 1. */
  strong: number;
}
/** The water's own color in it, and how much darker it is than the thing. */
const DEEP = hex("#22363f"),
  DARKER = 0.74,
  DEEPER = 0.2;
/** As the water has it: darker, softer, and in pieces farther down. */
export function asInWater(
  painted: Picture,
  { from, to, strong }: Mirrored,
): Picture {
  const { width, height } = painted.canvas,
    dense = width / painted.w;
  const soft = newCanvas(width, height);
  soft.c.filter = `blur(${0.85 * dense}px)`;
  soft.c.drawImage(painted.canvas, 0, 0);
  const was = soft.c.getImageData(0, 0, width, height),
    now = soft.c.createImageData(width, height);
  for (let row = 0; row < height; row++) {
    const y = painted.y + row / dense,
      down = clamp((y - from) / (to - from)),
      rows = y / (4.2 + 3 * down);
    for (let col = 0; col < width; col++) {
      const x = painted.x + col / dense,
        aside = (fbm(x / 40, rows, 77, 2) - 0.5) * (5 + 22 * down),
        up = (fbm(x / 30, rows, 83, 2) - 0.5) * (2.5 + 9 * down);
      const line =
          Math.max(0, Math.min(height - 1, row + Math.round(up * dense))) *
          width,
        at =
          (line +
            Math.max(0, Math.min(width - 1, col + Math.round(aside * dense)))) *
          4,
        into = (row * width + col) * 4;
      for (let i = 0; i < 3; i++)
        now.data[into + i] =
          was.data[at + i] * DARKER * (1 - DEEPER) + DEEP[i] * DEEPER;
      // Between its pieces the water is seen, wider and wider.
      const gap = clamp(
        (fbm(x / 26, rows * 1.2, 91, 2) - 0.62 + down * 0.24) * 7,
      );
      now.data[into + 3] =
        was.data[at + 3] *
        strong *
        (1 - 0.72 * down) *
        (1 - gap * (0.25 + 0.75 * down));
    }
  }
  const { canvas, c } = newCanvas(width, height);
  c.putImageData(now, 0, 0);
  return { ...painted, canvas };
}

/** Of each ripple that goes over it: how high it is, how fast it goes by and
 *  how far it pushes, in the picture's units. */
const SWAYS = [
  { high: 7.5, fast: 1.7, far: 1 },
  { high: 17, fast: -1.1, far: 1.4 },
] as const;
/** So many rows of the picture go aside together. */
const SLICE = 3;
/** The picture ready to be drawn at any `t`: slice by slice, each a little
 *  aside, side by side on a sheet of its own (over each other, their edges
 *  would show as lines). */
export function wakeMirror(
  { canvas, x, y, w, h }: Picture,
  { from, to }: Pick<Mirrored, "from" | "to">,
) {
  const { width, height } = canvas,
    dense = height / h,
    sheet = newCanvas(width, height);
  return (c: CanvasRenderingContext2D, t: number) => {
    sheet.c.clearRect(0, 0, width, height);
    for (let row = 0; row < height; row += SLICE) {
      const at = y + row / dense,
        calm = 0.12 + 0.88 * clamp((at - from) / (to - from)),
        aside = SWAYS.reduce(
          (sum, it) =>
            sum + it.far * Math.sin((at / it.high) * Math.PI * 2 + t * it.fast),
          0,
        ),
        high = Math.min(SLICE, height - row);
      sheet.c.drawImage(
        canvas,
        ...([0, row, width, high] as const),
        ...([aside * calm * 1.5 * dense, row, width, high] as const),
      );
    }
    c.drawImage(sheet.canvas, x, y, w, h);
  };
}
