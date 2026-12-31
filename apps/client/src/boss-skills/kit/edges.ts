// A painted edge (the tide's, the night's) along all four sides of the court,
// as it closes in on the middle.
import type { Put, Stage } from "./stage";

export interface EdgePiece {
  /** Its picture, for the i-th stretch of a side (0 top, then on round). */
  name: (side: number, i: number) => string;
  /** How long a stretch is as painted, and how far it spreads (px). */
  long: number;
  deep: number;
  look: Put;
  /** Leaves out a stretch about (x, y), so far each way. */
  skip?: (x: number, y: number, across: number, down: number) => boolean;
}
/** The four sides, `left` and `top` px in from the court's own edge. */
export function closeIn(
  stage: Stage,
  left: number,
  top: number,
  { name, long: stretch, deep, look, skip }: EdgePiece,
) {
  const sides = [
    // Where its middle is, which way it lies, and how long it is.
    { x: 800, y: top, turn: 0, long: 1600 - 2 * left },
    { x: 800, y: 900 - top, turn: Math.PI, long: 1600 - 2 * left },
    { x: left, y: 450, turn: -Math.PI / 2, long: 900 - 2 * top },
    { x: 1600 - left, y: 450, turn: Math.PI / 2, long: 900 - 2 * top },
  ];
  for (const [side, { x, y, turn, long }] of sides.entries()) {
    const count = Math.max(1, Math.round(long / stretch)),
      scale = long / (count * stretch),
      flat = turn % Math.PI === 0,
      across = flat ? stretch / 2 : deep,
      down = flat ? deep : stretch / 2;
    for (let i = 0; i < count; i++) {
      const along = (i - (count - 1) / 2) * stretch * scale,
        px = flat ? x + along : x,
        py = flat ? y : y + along;
      if (stage.sees(px, py, across, down) && !skip?.(px, py, across, down))
        stage.put(name(side, i), px, py, 0, { ...look, scale, turn });
    }
  }
}
