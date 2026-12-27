import { mixColour } from "../animation/colour-cycle";

/** A flat fill: its colour, and how much of what is under it that hides. */
export interface Tint {
  color: number;
  alpha: number;
}

/**
 * The one fill that looks like `over` laid on `under`, for the same shape
 * twice in a row: a renderer pays for every pixel of both.
 */
export function laidOver(over: Tint, under: Tint): Tint {
  const showing = under.alpha * (1 - over.alpha),
    alpha = over.alpha + showing;
  return {
    color: alpha
      ? mixColour(over.color, under.color, showing / alpha)
      : over.color,
    alpha,
  };
}
