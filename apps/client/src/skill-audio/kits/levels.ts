/**
 * How loud a skill's parts are (kit.ts `db`). The casts sit where every
 * champion's do (tests/visual/sfx-measure.ts SLOT_LOUDNESS); the rest is
 * set against them, so the mix around a skill stays as it was.
 */
export const LEVEL = {
  basic: -19.2,
  skill: -14.6,
  ultimate: -10.4,
  /** A wind-up says "something is coming": under the cast it leads to. */
  windUp: -17,
  /** The landing a skill is about (a mortar's, a seed going off). */
  landing: -14.6,
  /** A pulse that comes again and again: heard, never tiring. */
  pulse: -19,
  /** A bed under everything: the skill is still there. */
  bed: -25,
  ultimateBed: -21,
  /** The skill lets go. */
  end: -20,
} as const;
