/** A mouth as numbers, so that any mouth can turn into any other. Lengths: 1 is half the height of its patch. */
export interface MouthShape {
  /** Half the width of the lips. */
  wide: number;
  /** How far the lower lip drops. */
  open: number;
  /** How much of the lips' width opens, 0..1. */
  gap: number;
  /** Corners up (+) or down (-). */
  curl: number;
  /** How deep the two curves under his nose hang; below 0 the upper lip is one arch instead. */
  peak: number;
  /** Height of the upper row of teeth; as tall as `open`, they are clenched. */
  teeth: number;
  /** How high his tongue lies, 0..1 of the opening. */
  tongue: number;
  /** One corner higher than the other: + his left. */
  skew: number;
  /** 0 a round opening, 1 a square one. */
  square: number;
}

const REST: MouthShape = { wide: 0.68, open: 0, gap: 0.6, curl: 0.1, peak: 0.25, teeth: 0, tongue: 0.4, skew: 0, square: 0 };
const shape = (own: Partial<MouthShape>): MouthShape => ({ ...REST, ...own });

/** Mouths that say how he feels. */
export const FEELINGS = {
  rest: REST,
  /** Lips together, set on something. */
  firm: shape({ wide: 0.46, curl: -0.05, peak: 0.08 }),
  /** A short cry as he throws. */
  ajar: shape({ wide: 0.62, open: 0.5, gap: 0.55 }),
  shout: shape({ wide: 0.68, open: 0.9, gap: 0.86, curl: 0.04, peak: 0.12, teeth: 0.15, tongue: 0.42, square: 0.25 }),
  /** One flat row, its corners round. */
  teeth: shape({ wide: 0.6, open: 0.44, gap: 1, curl: 0, peak: 0, teeth: 0.44, square: 1 }),
  glad: shape({ wide: 0.86, open: 0.8, gap: 0.86, curl: 0.16, peak: 0.16, teeth: 0.17, tongue: 0.48 }),
  oh: shape({ wide: 0.29, open: 0.36, gap: 0.96, curl: 0, peak: -0.2, tongue: 0.3 }),
  smirk: shape({ wide: 0.64, curl: 0.1, peak: 0.12, skew: 0.17 }),
  sad: shape({ wide: 0.54, curl: -0.24, peak: -0.08 }),
  pout: shape({ wide: 0.34, curl: -0.13, peak: 0.02 }),
  small: shape({ wide: 0.46, curl: 0.09, peak: 0.2 }),
} satisfies Record<string, MouthShape>;

/** Mouths that make a sound: they set how it opens; the feeling keeps its corners. */
export const SOUNDS = {
  /** m, b, p: lips together. */
  shut: { wide: 0.54, open: 0, gap: 0.6, teeth: 0, tongue: 0.3, peak: 0.18 },
  /** a, i as in "hi" */
  ah: { wide: 0.62, open: 0.78, gap: 0.84, teeth: 0.13, tongue: 0.38, peak: 0.16 },
  /** e, ee: wide, a little open. */
  ee: { wide: 0.76, open: 0.42, gap: 0.86, teeth: 0.15, tongue: 0.5, peak: 0.16 },
  oh: { wide: 0.32, open: 0.4, gap: 0.94, teeth: 0, tongue: 0.3, peak: -0.2 },
  /** oo, w: a small round one. */
  oo: { wide: 0.2, open: 0.2, gap: 0.94, teeth: 0, tongue: 0, peak: -0.14 },
  /** f, v: teeth on the lower lip. */
  ff: { wide: 0.54, open: 0.2, gap: 0.8, teeth: 0.13, tongue: 0, peak: 0.16 },
  /** l, t, d, n: his tongue goes up. */
  ll: { wide: 0.56, open: 0.38, gap: 0.8, teeth: 0.08, tongue: 0.85, peak: 0.16 },
  /** s, z, k, g, ch: nearly shut. */
  ss: { wide: 0.6, open: 0.24, gap: 0.84, teeth: 0.13, tongue: 0.3, peak: 0.16 },
} satisfies Record<string, Omit<MouthShape, "curl" | "skew" | "square">>;
export type SoundShape = keyof typeof SOUNDS;

/** A feeling with a sound in it. */
export function spoken(feeling: MouthShape, sound: SoundShape): MouthShape {
  const s = SOUNDS[sound];
  // A wide feeling speaks a little wider, a small one a little smaller.
  const wide = s.wide * (0.7 + 0.3 * (feeling.wide / REST.wide));
  // Rounded lips have no corners to lift.
  const corners = s.peak < 0 ? 0.15 : 0.9;
  return { ...s, wide, curl: feeling.curl * corners, skew: feeling.skew * corners, square: 0 };
}
