/** How each one WANTS to hold its tail: headings from the root to the tip, in
 *  degrees (0 straight away from the body, 90 up). */
import type { TailPose } from "../engine/tail-chain";

/** The slow sway of a tail that has nothing to do: how far its tip goes each
 *  way, in degrees, and how often a second. */
export interface Breath {
  far: number;
  often: number;
}
/** So much of it is there at the root already, and so much of a round later
 *  than that is the tip. */
const AT_ROOT = 0.3,
  TIP_LAGS = 0.16;
/** Two slow waves that never meet the same way twice, from the root to the
 *  tip (`share` 0 to 1). */
export function breathing({ far, often }: Breath, t: number, share: number) {
  const round = 2 * Math.PI * (often * t - TIP_LAGS * share);
  return (
    far *
    (AT_ROOT + (1 - AT_ROOT) * share) *
    (0.64 * Math.sin(round) + 0.36 * Math.sin(round * 0.618 + 1.9))
  );
}
/** How one holds its tail, from the side and the front, or from behind. */
export interface Holds {
  breath: Breath;
  ease: TailPose;
  floor: TailPose;
  walks: TailPose;
  streams: TailPose;
  glad: TailPose;
  startled: TailPose;
  low: TailPose;
}
const of = (...bends: number[]): TailPose => ({ bends });
/** (At ease a little lower than the game's, so that its flame has room to rise
 *  with its breath and stays clear of its head.) */
export const PYRANDA: Holds = {
  breath: { far: 19, often: 0.34 },
  ease: of(-16, 0, 20, 48, 70),
  floor: of(-12, -4, 0, 16, 66),
  walks: of(-14, 4, 22, 46, 72),
  streams: of(6, 10, 6, 14, 40),
  glad: of(-14, 6, 34, 72, 98),
  startled: of(2, 20, 46, 70, 88),
  low: of(-20, -8, -2, 6, 48),
};
/** Lying on the back first, it can't drop as low at once. */
export const PYRANDA_BEHIND: Holds = {
  ...PYRANDA,
  ease: of(-18, 2, 40, 74, 90),
  floor: of(-18, 2, 24, 48, 74),
  walks: of(-18, 2, 32, 64, 84),
  glad: of(-18, 8, 48, 84, 100),
  startled: of(-18, 14, 60, 88, 96),
  low: of(-18, 6, 26, 44, 72),
};
/** It stands up in its curl, whatever it does; only fear takes that down. */
export const VOLTKIT: Holds = {
  breath: { far: 14, often: 0.44 },
  ease: of(-19, -12, 8, 26, 44, 58, 76, 90, 102),
  floor: of(-14, -8, 2, 14, 34, 56, 78, 94, 106),
  walks: of(-12, -4, 10, 24, 40, 56, 74, 88, 98),
  streams: of(8, 8, 6, 12, 22, 34, 50, 66, 78),
  glad: of(-10, 2, 24, 44, 62, 78, 94, 108, 120),
  startled: of(4, 20, 44, 64, 78, 86, 90, 92, 94),
  low: of(-20, -12, -4, 0, 6, 16, 32, 50, 66),
};
/** (From behind it goes out wide first: its way over the back is drawn.) */
export const VOLTKIT_BEHIND: Holds = {
  ...VOLTKIT,
  ease: of(-32, -22, 3, 25, 43, 59, 83, 94, 100),
  floor: of(-32, -22, -2, 12, 32, 54, 78, 94, 104),
  walks: of(-32, -20, 4, 22, 40, 56, 76, 90, 98),
};
export const CINDRAKE: Holds = {
  breath: { far: 13, often: 0.38 },
  ease: of(-20, -6, 12, 48, 78),
  floor: of(-10, -4, 0, 22, 60),
  walks: of(-16, -4, 10, 34, 62),
  streams: of(8, 10, 4, 10, 40),
  glad: of(-16, 0, 26, 62, 92),
  startled: of(0, 14, 36, 62, 84),
  low: of(-22, -8, 0, 8, 40),
};
/** (From behind its root goes straight down the back.) */
export const CINDRAKE_BEHIND: Holds = {
  ...CINDRAKE,
  ease: of(-87, -29, 0, 21, 62),
};
/** Long, of steel: it wags in long waves, its end curled over. */
export const COILEMUR: Holds = {
  breath: { far: 20, often: 0.26 },
  ease: of(-5, 40, 78, 66, 20, -84),
  floor: of(-14, -2, 24, 62, 60, -20),
  walks: of(-8, 14, 48, 74, 40, -40),
  streams: of(4, 6, 10, 26, 40, 10),
  glad: of(0, 50, 86, 80, 40, -60),
  startled: of(10, 50, 86, 90, 84, 70),
  low: of(-20, -8, 0, 6, 26, 50),
};
export const COILEMUR_BEHIND: Holds = {
  ...COILEMUR,
  ease: of(-34, 10, 82, 72, 10, -84),
  floor: of(-34, -4, 24, 62, 50, -40),
  walks: of(-34, 6, 56, 74, 30, -50),
};
