/**
 * Where a spot's own measures fall in a panel of any shape.
 *
 * How wide a thing with a width of its own is drawn (PanelSpot.width): so
 * much of the panel's width, less what the two that hold it reach in from
 * each side. Their arms grow with the panel's height, so no share of its
 * width alone ends in their hands on a wide phone and a desktop both.
 */
import type { PanelSpot } from "./comic-types";

type Held = Pick<PanelSpot, "width" | "inset">;

/** Its width in a panel this big, px; undefined: as its picture's shape is. */
export function spotWidth(
  { width, inset = 0 }: Held,
  panel: { width: number; height: number },
): number | undefined {
  if (width === undefined) return undefined;
  return (width * panel.width - 2 * inset * panel.height) / 100;
}

/** A whole panel's width over its height, about. */
const USUAL_SHAPE = 2.5;

/**
 * The same in CSS, `stretch` times, the best last: set one after another, a
 * browser without container units (iOS 15) keeps the one before it.
 */
export function spotWidthCss(
  { width, inset = 0 }: Held,
  stretch = 1,
): string[] {
  if (width === undefined) return [];
  const share = (width - (2 * inset) / USUAL_SHAPE) * stretch;
  return [
    `${share}%`,
    ...(inset ? [`calc(${width * stretch}% - ${2 * inset * stretch}cqh)`] : []),
  ];
}

/**
 * Where a spot stands across its panel, in CSS, the best last likewise: its
 * `aside` is in shares of its own height, so in the panel's height.
 */
export function spotLeftCss({ x, height, aside = 0 }: PanelSpot): string[] {
  const up = aside * height;
  return [
    `${x + up / USUAL_SHAPE}%`,
    ...(aside ? [`calc(${x}% + ${up}cqh)`] : []),
  ];
}
