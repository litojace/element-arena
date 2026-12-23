// A boss's moves as the battle tells its rig about them: each a stretch of
// time, and what the rig is told at a moment of it.
export interface Move<Look> {
  seconds: number;
  /** Ground speed, px a second, the way it faces. */
  speed?: number;
  /** `t`: seconds since the move began. */
  cue(t: number): Partial<Look>;
}
/** How far through a stretch of the move `t` is, 0 to 1. */
export const share = (t: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (t - from) / (to - from)));
/** A wind-up of `long` seconds for an attack the server warns of. */
export const windUp = (windKind: string, t: number, long: number) =>
  t < long
    ? { windKind, windup: share(t, 0, long) }
    : { castKind: windKind, castAge: t - long };
