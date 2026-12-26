import type { Pt } from "../signature/shapes";

/** What the Golden Buffalo's body and head share: its colours, its pose. */
export const GOLD = {
  ink: 0x5a2c08,
  base: 0xf2b43a,
  lit: 0xffe594,
  shade: 0xcf8426,
  far: 0xb06a1e,
};
export const HAIR = 0x3a1d0c;
export const SILK = { ink: 0x5a0f14, base: 0xd8342f, lit: 0xff7a5a };

/** Where a point of the buffalo is on the screen, and how long a unit is. */
export interface Body {
  at: (x: number, y: number) => Pt;
  u: number;
}
/** How it stands at a moment. */
export interface Pose {
  /** Where in its gallop it is (radians), and how much of one it does. */
  gait: number;
  run: number;
  /** How high its near forefoot is held (0 to 1). */
  paw: number;
  /** How far its head is turned down (radians; up is negative). */
  toss: number;
  /** How bright the drum's sun on its flank burns (0 to 1). */
  glow: number;
}
