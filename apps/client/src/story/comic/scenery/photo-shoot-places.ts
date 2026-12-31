/**
 * The sizes of what the photo shoot is made of, and where its light sits:
 * shared by the painter and the comic, which stands things by them.
 */
export const CAMERA = {
  w: 300,
  h: 440,
  /** The flash bulb's middle, in the picture. */
  bulb: { x: 178, y: 62 },
} as const;
/** What the bulb gives off: a glow of its own, its middle on the bulb. */
export const FLASH_GLOW = { w: 260, h: 260 } as const;
export const PRINT = { w: 132, h: 156 } as const;
export const PEN = { w: 150, h: 40 } as const;
export const FILM_ROLL = { w: 84, h: 92 } as const;
