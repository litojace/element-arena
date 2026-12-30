import type { Eyes } from "./face";
import { FEELINGS, type MouthShape } from "./mouth-shape";
import type { SheetMouth } from "./mouth";

/** One feeling over the whole face: eyes, lids, brows and mouth. */
export interface Mood {
  eyes: Eyes;
  /** How far the upper and the lower lid cover the eye, 0..1. */
  lids: [upper: number, lower: number];
  /** How far the brows' inner ends go down (radians), and both go up (his units). */
  brows: { frown: number; lift: number };
  mouth: MouthShape;
  /** The drawing nearest to it, for a Voltkit whose mouths are a sheet of four. */
  drawn: SheetMouth;
}

const mood = (eyes: Eyes, mouth: keyof typeof FEELINGS, drawn: SheetMouth, frown = 0, lift = 0, lids: Mood["lids"] = [0, 0]): Mood => ({
  eyes,
  lids,
  brows: { frown, lift },
  mouth: FEELINGS[mouth],
  drawn,
});

export const MOODS = {
  calm: mood("open", "rest", "smile"),
  /** In a fight. */
  throwing: mood("open", "ajar", "smile", 0.12),
  straining: mood("charged", "teeth", "teeth", 0.26, -0.01),
  gathering: mood("charged", "firm", "smile", 0.22, -0.008),
  shouting: mood("charged", "shout", "shout", 0.24, -0.008),
  hurt: mood("hurt", "oh", "oh", -0.42, 0.008),
  cheering: mood("happy", "glad", "smile", -0.26, 0.004),
  /** In a talk. */
  excited: mood("open", "glad", "smile", -0.14, 0.006, [0, 0.16]),
  cheeky: mood("open", "smirk", "smile", 0.16, 0.002, [0.3, 0.2]),
  sleepy: mood("open", "small", "smile", -0.16, 0.002, [0.58, 0.12]),
  sweet: mood("happy", "small", "smile", -0.24, 0.002),
  surprised: mood("open", "oh", "oh", -0.2, 0.008),
  sad: mood("open", "sad", "oh", -0.42, 0.002, [0.3, 0.1]),
  cross: mood("open", "pout", "teeth", 0.34, -0.002, [0.26, 0.16]),
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;
