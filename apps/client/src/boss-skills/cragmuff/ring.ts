// The last chapter's closing ring: a jaw of pale stone teeth, rooted outside
// the line and pointing in at the court's middle. They rise one after the
// other, so the ring seems to bite its way in; no tip passes the line, for
// inside it nobody is hurt.
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import { hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";

/** The court's middle, which the ring closes on. */
const MIDDLE = { x: 800, y: 450 };
/**
 * From a tooth's root to its tip as painted (px), for each way it points: 0
 * right, then on round by the top.
 */
export const REACH = [65, 87, 97, 88, 66, 59, 61, 59];
/** How tall a tooth stands between bites, of all it has. */
const SUNK = 0.8;

export function drawRing(stage: Stage, radius: number) {
  const teeth = stage.low ? 9 : 18,
    turn = stage.sway * 0.9;
  for (let i = 0; i < teeth; i++) {
    const a = ((i + 0.5) / teeth) * TAU,
      bite = smooth(1 - Math.abs((((i / teeth) * 3 + turn) % 1) * 2 - 1)),
      scale = 0.62 + 0.16 * hash(i),
      // It points back at the middle; a screen's turns run the other way.
      way = Math.round((1.5 - a / TAU) * REACH.length) % REACH.length,
      root = radius + REACH[way] * scale,
      x = MIDDLE.x + Math.cos(a) * root,
      y = MIDDLE.y + Math.sin(a) * root;
    if (x < 40 || x > 1560 || y < 60 || y > 870) continue;
    stage.put(`fang-${way}`, x, y, 0, {
      scale,
      tall: SUNK + (1 - SUNK) * bite,
      // Its body is sorted by its middle; a tooth is nearer only past its feet.
      depth:
        y < stage.boss.y + CRAGMUFF_FEET
          ? Math.min(stage.fx.standDepth(y), stage.behindBoss())
          : undefined,
    });
  }
}
