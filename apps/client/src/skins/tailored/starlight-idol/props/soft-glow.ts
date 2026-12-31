import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** The one light of an Epic costume. */
export interface SoftGlow {
  /** Told apart where one part has two of them. */
  name?: string;
  /** The middle of what shines, in the units it is drawn in. */
  at?: Pt;
  /** How far the light reaches. */
  r: number;
  color: string;
}
/** Marks the light, for the tests that count it. */
const marked = (light: string) => `<g data-glow="">${light}</g>`;
/** How much of it lies behind the thing, and how much as a haze before it. */
const BEHIND = 0.95,
  BEFORE = 0.12;
/**
 * A small thing that shines, softly and always the same: its light is painted
 * with it. No `lume`, so it never breathes or blinks, costs no texture of its
 * own, and is there at every graphics level.
 */
export const softGlow = (
  k: Kit,
  { name = "glow", at: [x, y] = [0, 0], r, color }: SoftGlow,
  art: string,
) => {
  const light = k.radial(
    name,
    [x, y, r],
    [
      [0, color, 1],
      [0.45, color, 0.62],
      [1, color, 0],
    ],
  );
  return (
    marked(dot(x, y, r, r, light, BEHIND)) +
    art +
    dot(x, y, r, r, light, BEFORE)
  );
};
/** The same light for something long, a neon tube or a visor: along its line. */
export const edgeGlow = (d: string, color: string) =>
  marked(
    line(d, color, 17, 0.14) +
      line(d, color, 12, 0.2) +
      line(d, color, 7.6, 0.3),
  );
