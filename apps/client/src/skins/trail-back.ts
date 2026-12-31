/**
 * Where a trail lies: behind the way a fighter goes. That is behind its back,
 * except in a fight, where it can walk backwards with its eyes on a foe
 * (battle/steady-facing.ts), and then `moveAngle` says which way it goes.
 */
export const trailBack = (mover: { angle: number; moveAngle?: number }) =>
  (mover.moveAngle ?? mover.angle) + Math.PI;
