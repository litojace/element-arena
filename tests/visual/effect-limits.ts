/**
 * About twice the heaviest kit seen in any run on 10 Nov 2026: glow 0.30
 * screens (Sunbara, Pyranda), smoke 0.52 (Cindrake), particles 218
 * (Pyranda). Which frame a run catches varies a cast's peak by up to about
 * 40% (Cindrake's glow measured 0.21 to 0.29), so the margin is wide enough
 * that a faster machine catching the true peak does not fail, and narrow
 * enough that a kit twice as heavy as any we ship does.
 */
export const LIMITS = {
  /** Additive glow light, in screens. */
  glowCover: 0.6,
  /** Soft smoke and flame bodies, in screens. */
  softCover: 1,
  /** Live particles (the engine's hard cap is 700). */
  particles: 450,
  /**
   * Points of the shapes drawn on the effect layers (graphics-list/drawn-points.ts):
   * about twice Mossloth's 19,514 of 22 Dec 2026, the heaviest ultimate.
   */
  points: 40_000,
  /**
   * Painted pictures (fire/), in screens: about twice Chestnut Storm's 0.43 of
   * 26 Dec 2026, by far the most (Sunfire Pillar 0.13, any other move 0.08).
   */
  pictureCover: 0.9,
};
/**
 * A basic attack or a skill comes round far more often than an ultimate, so
 * its shapes have their own limit: about twice Pyranda's 5,299, the
 * heaviest of 22 Dec 2026.
 */
export const MOVE_POINTS = 11_000;

/**
 * Four fighters' kits going off together (effect-budget.spec.ts). About twice the heaviest seen on 20 Nov 2026, casts spaced in effect
 * time: glow 1.03 to 1.23 screens (1.23 with the CPU slowed 4x), smoke 0.87
 * to 1.15, particles 382 to 583. Twice that is past the engine's hard cap
 * of 700 particles, so the cap is the particle limit. Points of shapes: 56,128
 * on 22 Dec 2026, the four most drawn kits together. Painted pictures: 0.67
 * screens on 26 Dec 2026, Pyranda and Cindrake together.
 */
export const FFA_LIMITS = {
  glowCover: 2.6,
  softCover: 2.9,
  particles: 700,
  points: 100_000,
  pictureCover: 1.4,
};
