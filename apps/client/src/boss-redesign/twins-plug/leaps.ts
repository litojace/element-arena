// Little bolts that leap off a twin's skin, each fading as it reaches out:
// where on the bell's edge one is rooted, and which way it goes from there.
// On the face's side none starts beside an eye or the mouth.
import type { Riser } from "../kit/riser";

export const LEAPS: (Riser & { rot: number })[] = [
  { x: -35, y: -7, rot: Math.PI + 0.45 },
  { x: 38, y: 19, rot: 0.3 },
  { x: -38, y: 17, rot: Math.PI - 0.35 },
  { x: 34, y: -10, rot: -0.65 },
].map(({ x, y, rot }, i) => ({
  key: `arc${i}`,
  piece: "arc",
  from: { x, y },
  // It stays rooted, and grows out from there.
  drift: { x: 0, y: 0 },
  size: [0.65, 1.1],
  strong: 1,
  every: 1.5,
  lasts: 0.62,
  late: (i * 0.37) % 1,
  glow: true,
  rot,
}));
