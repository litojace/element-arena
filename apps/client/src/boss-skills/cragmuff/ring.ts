// The last chapter's closing ring: amber teeth standing along it, each lifting
// in its turn, so the ring seems to bite its way in.
import { hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";

/** The court's middle, which the ring closes on. */
const MIDDLE = { x: 800, y: 450 };

export function drawRing(stage: Stage, radius: number) {
  const teeth = stage.low ? 9 : 18,
    turn = stage.sway * 0.9;
  for (let i = 0; i < teeth; i++) {
    const a = ((i + 0.5) / teeth) * TAU,
      x = MIDDLE.x + Math.cos(a) * (radius + 12),
      y = MIDDLE.y + Math.sin(a) * (radius + 12);
    if (x < 40 || x > 1560 || y < 60 || y > 870) continue;
    const bite = smooth(1 - Math.abs((((i / teeth) * 3 + turn) % 1) * 2 - 1));
    stage.put(`cluster-${i % 3}`, x, y, 0, {
      scale: 0.34 + 0.08 * hash(i),
      tall: 0.72 + 0.4 * bite,
      flip: i % 2 > 0,
    });
  }
}
