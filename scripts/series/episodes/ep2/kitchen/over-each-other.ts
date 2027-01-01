/** What lies over what in one picture of the room, measured on its own
 *  paintings: a shadow on a thing that stands there, and which of two things
 *  that overlap is before the other. */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import type { Lens } from "./lens";
import type { Laid } from "./room";
import type { Surfaces } from "./surfaces";

/** The picture is measured this much smaller. */
const SMALLER = 4,
  WIDE = FRAME.width / SMALLER,
  HIGH = FRAME.height / SMALLER;
/** A shadow paler than this on a thing is not seen. */
const SEEN = 0.05,
  /** So many of the small picture's pixels are a spot, and not an edge. */
  A_SPOT = 4;

export interface OnThing {
  /** Whose shadow, and what it lies on. */
  shadow: string;
  on: string;
  /** Pixels of the whole picture, how dark at most, and its middle there. */
  pixels: number;
  dark: number;
  x: number;
  y: number;
}
export interface Order {
  behind: string;
  before: string;
  /** How much of the smaller one the two share where it is seen, 0 to 1. */
  share: number;
}
export interface Overlaps {
  /** Whose shadow lies there though they are not drawn themselves. */
  loose: string[];
  onThings: OnThing[];
  order: Order[];
}
const NO_LIGHT = { dusk: [1, 1, 1], bright: 0, lights: [] } as const;

/** Neighbors that are one thing's, or its shadows. */
function inParts(pictures: readonly Laid[]) {
  const parts: { of: string; shades: boolean; pictures: Laid[] }[] = [];
  for (const it of pictures) {
    if (!it.of) continue;
    const last = parts.at(-1),
      shades = !!it.shades;
    if (last?.of === it.of && last.shades === shades) last.pictures.push(it);
    else parts.push({ of: it.of, shades, pictures: [it] });
  }
  return parts;
}
/** A tail's shadow is its own, and the tail in its figure's picture. */
const isOf = (whose: string, figure: string) =>
  whose === figure || whose.startsWith(`${figure}'s `);
const sum = (mask: Float32Array) => mask.reduce((all, it) => all + it, 0);

export function overEachOther(
  surfaces: Surfaces,
  lens: Lens,
  pictures: readonly Laid[],
): Overlaps {
  const { c } = newCanvas(WIDE, HIGH);
  const maskOf = (of: readonly Laid[]) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, WIDE, HIGH);
    c.scale(1 / SMALLER, 1 / SMALLER);
    surfaces.lay(c, lens, of, NO_LIGHT);
    const { data } = c.getImageData(0, 0, WIDE, HIGH);
    return Float32Array.from(
      { length: WIDE * HIGH },
      (_, i) => data[i * 4 + 3] / 255,
    );
  };
  const parts = inParts(pictures).map((it) => ({
      ...it,
      mask: maskOf(it.pictures),
    })),
    onThings: OnThing[] = [],
    loose: string[] = [],
    order: Order[] = [];
  parts.forEach((over, k) => {
    // (What stands before it hides it.)
    const seen = over.mask.slice();
    for (const it of parts.slice(k + 1))
      if (!it.shades) it.mask.forEach((a, i) => (seen[i] *= 1 - a));
    if (!over.shades) {
      for (const under of parts.slice(0, k)) {
        if (under.shades || under.of === over.of) continue;
        const both = sum(seen.map((it, i) => it * under.mask[i])),
          least = Math.min(sum(over.mask), sum(under.mask));
        if (both > A_SPOT)
          order.push({
            ...{ behind: under.of, before: over.of },
            share: both / least,
          });
      }
      return;
    }
    if (
      sum(seen) > A_SPOT &&
      !parts.some((it) => !it.shades && isOf(over.of, it.of))
    )
      loose.push(over.of);
    // (Of several things there, it lies on the nearest.)
    for (let u = k - 1; u >= 0; u -= 1) {
      const under = parts[u];
      if (under.shades) continue;
      let [count, dark, x, y] = [0, 0, 0, 0];
      under.mask.forEach((a, i) => {
        const here = seen[i] * a;
        seen[i] *= 1 - a;
        if (here < SEEN) return;
        count += 1;
        dark = Math.max(dark, here);
        x += i % WIDE;
        y += Math.floor(i / WIDE);
      });
      if (count > A_SPOT)
        onThings.push({
          ...{ shadow: over.of, on: under.of, dark },
          pixels: count * SMALLER ** 2,
          x: Math.round((x / count) * SMALLER),
          y: Math.round((y / count) * SMALLER),
        });
    }
  });
  return { loose, onThings, order };
}
