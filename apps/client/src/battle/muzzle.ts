/** How far ahead of whoever throws it a shot sets out, as the server has it. */
const MUZZLE = 30;

/** Where a shot thrown from `from` along `angle` sets out. */
export const muzzleOf = (from: { x: number; y: number }, angle: number) => ({
  x: from.x + Math.cos(angle) * MUZZLE,
  y: from.y + Math.sin(angle) * MUZZLE,
});
