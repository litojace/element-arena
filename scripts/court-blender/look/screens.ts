import type { BrowserContextOptions } from "@playwright/test";

/** Wider than any phone, and not a tablet's 4:3: a computer's window. */
const DESKTOP_FROM = 1000,
  TABLET_SHAPE = 1.5;
/** A window of this size ("844x390"), touched or clicked as its kind is. */
export function screenOf(size: string): BrowserContextOptions {
  const [width, height] = size.split("x").map(Number);
  const touch = width < DESKTOP_FROM || width / height < TABLET_SHAPE;
  return {
    viewport: { width, height },
    deviceScaleFactor: 2,
    isMobile: touch,
    hasTouch: touch,
  };
}
