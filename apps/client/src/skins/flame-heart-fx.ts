import type { FxContext } from "./skin-fx";

/** A heart whose top is a flame, about (0, 0) and one tall below and 1.5 above:
 * its corners, each with the curve's bend that leads to it. */
const HEART: readonly (readonly [
  bendX: number,
  bendY: number,
  x: number,
  y: number,
])[] = [
  [-1, 0.3, -0.92, -0.3],
  [-0.8, -0.8, -0.36, -0.7],
  [-0.5, -1.2, 0.1, -1.5],
  [0.02, -1.1, 0.34, -0.86],
  [0.5, -0.72, 0.52, -0.62],
  [0.9, -0.66, 0.94, -0.24],
  [0.96, 0.36, 0, 1],
];
const STEPS = 4;
const OUTLINE = HEART.flatMap(([bx, by, x, y], i) => {
  const [, , fromX, fromY] = HEART.at(i - 1)!;
  return Array.from({ length: STEPS }, (_, step) => {
    const t = (step + 1) / STEPS,
      u = 1 - t;
    return {
      x: u * u * fromX + 2 * u * t * bx + t * t * x,
      y: u * u * fromY + 2 * u * t * by + t * t * y,
    };
  });
});
/** Pyranda's medics' mark, drawn over a fighter: `size` is half its width. */
export const flameHeartFx = (
  g: FxContext["g"],
  x: number,
  y: number,
  size: number,
  colour: number,
  core: number,
) => {
  const at = (scale: number, down: number) =>
    OUTLINE.map((p) => ({
      x: x + p.x * size * scale,
      y: y + down * size + p.y * size * scale,
    }));
  g.fillStyle(colour, 0.95).fillPoints(at(1, 0.2) as never, true);
  g.fillStyle(core, 0.95).fillPoints(at(0.52, 0.3) as never, true);
};
