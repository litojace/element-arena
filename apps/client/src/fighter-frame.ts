import { CHARACTERS, type CharacterId } from "@arena/shared";
import { groundEllipse } from "./creature-design";
import { inkExtent, type Box } from "./animation/rig-bounds";
import type { Facing } from "./animation/controller";

/** Room round a ground shadow, as the measured boxes have (rig-bounds). */
const SHADOW_MARGIN = 2;
/**
 * The frame a whole fighter is drawn in when nothing may be cut (owner,
 * 15 Dec: no frame limits): every look's measured parts in the given views
 * (animation/rig-bounds.ts) and every champion's ground shadow
 * (groundEllipse, with the measured boxes' 2-unit margin), rounded out to
 * whole units. Measured, never set by hand:
 * a new piece that reaches further widens it when the rig is measured again.
 */
export function fighterFrame(dirs: readonly Facing[]): Box {
  let [x0, y0, x1, y1] = (() => {
    const [x, y, w, h] = inkExtent(dirs);
    return [x, y, x + w, y + h];
  })();
  for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
    const g = groundEllipse(id);
    x0 = Math.min(x0, g.cx - g.rx - SHADOW_MARGIN);
    x1 = Math.max(x1, g.cx + g.rx + SHADOW_MARGIN);
    y1 = Math.max(y1, g.cy + g.ry + SHADOW_MARGIN);
  }
  const x = Math.floor(x0),
    y = Math.floor(y0);
  return [x, y, Math.ceil(x1) - x, Math.ceil(y1) - y];
}
/** `fighterFrame` as an SVG viewBox. */
export const frameViewBox = (frame: Box) => frame.join(" ");
