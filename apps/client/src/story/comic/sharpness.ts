/**
 * How sharp a comic's cast is drawn: how many pixels its figures are painted
 * from, and how many the panel that plays has. A reader's comic has crowds
 * of up to eighteen and opens in a moment; a film has a few figures, near
 * the camera, and is made before it is shown (owner, 1 Jan 2027: a turtle as
 * tall as half the picture, painted for a small one, was blurred).
 */
export interface Sharpness {
  /** Most px a figure is painted from, a rig unit. */
  zoom: number;
  /** The share of the pixels it fills at its biggest that a villager or a
   *  sheep is painted from, if that is more than a small one's usual paint
   *  (cast/pet-guest-rig.ts). */
  guests: number;
  /** A part is drawn from this many times the pixels it fills: crisp as it
   *  turns and stretches, and under the 2 past which a canvas skips pixels
   *  (shrunk-texture.ts). The finer the canvas, the less it needs. */
  room: number;
  /** Canvas px a CSS px, at most, for a panel that plays. */
  density: number;
  /** Most pixels the playing panel's canvas has: all are cleared and drawn
   *  to the screen each frame. */
  pixels: number;
}

/**
 * A reader's comic. Its panel plays as sharp as its stills: with each part
 * drawn from a copy near its size, a frame costs what 1.5 did from the full
 * parts (four figures, CPU slowed 4×: 29 ms against 28). A 2× phone's panel
 * is about 0.8 million pixels. A villager from four fifths of its pixels looks
 * sharp, in two thirds of the memory.
 */
export const COMIC_SHARPNESS: Sharpness = {
  zoom: 6,
  guests: 0.8,
  room: 1.7,
  density: 2,
  pixels: 2_000_000,
};

/** A film, the whole screen big: every pixel of a 3× phone (about 3.3
 *  million). Not on Low graphics, which has a comic's. Its parts come from 1.2
 *  times what they fill: from 1.7 two figures seen close were 12 million
 *  pixels to read a frame, 74 ms of script with the CPU slowed 4×; from 1.2
 *  it is 4 ms, and they look the same. */
export const FILM_SHARPNESS: Sharpness = {
  zoom: 12,
  guests: 1,
  room: 1.2,
  density: 3,
  pixels: 3_600_000,
};

/** A film on a device that is too slow for that (premiere/film-ease.ts): the
 *  same figures, on a reader's canvas. */
export const EASED_FILM_SHARPNESS: Sharpness = {
  ...FILM_SHARPNESS,
  density: COMIC_SHARPNESS.density,
  pixels: COMIC_SHARPNESS.pixels,
};

/**
 * Pixels per rig unit: sharp at the size a panel shows a figure on this
 * screen. A page is at most the screen's height, and about 2.4 times
 * wider than tall (story.css); a figure about 100 rig units tall fills it.
 */
export function comicZoom(
  { zoom }: Sharpness = COMIC_SHARPNESS,
  dpr = window.devicePixelRatio || 1,
  width = window.innerWidth,
  height = window.innerHeight,
) {
  const page = Math.min(height, width / 2.4);
  return Math.min(zoom, Math.max(3, Math.ceil((dpr * page) / 100)));
}

/**
 * Canvas px a CSS px for a playing panel `width` by `height` CSS px whose
 * camera comes as close as `zoom`: the camera scales the canvas (story.css),
 * so a close-up is drawn that much bigger, within `pixels`.
 */
export const liveDensity = (
  { density, pixels }: Sharpness,
  width: number,
  height: number,
  zoom: number,
  dpr: number,
) =>
  Math.min(
    Math.max(1, Math.min(density, dpr)) * Math.max(1, zoom),
    Math.sqrt(pixels / Math.max(1, width * height)),
  );
