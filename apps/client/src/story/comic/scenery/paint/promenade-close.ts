/**
 * The light of the Promenade's lamp seen close (chapter 5), laid over the
 * modeled lamp post it stands on (scripts/comic-blender/promenade_close).
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { type Ctx } from "./brush";
import { LAMP_GLOBE } from "./promenade-props";

/** Where the post stands in its box: its foot, and its size. */
export const CLOSE_LAMP = { x: 170, foot: 760, k: 1.22 } as const;

export function lampGlow(c: Ctx) {
  const x = PROMENADE_BOXES.lamp.x + CLOSE_LAMP.x - PROMENADE_BOXES.lampGlow.x,
    y =
      PROMENADE_BOXES.lamp.y +
      CLOSE_LAMP.foot -
      LAMP_GLOBE * CLOSE_LAMP.k -
      PROMENADE_BOXES.lampGlow.y;
  const g = c.createRadialGradient(x, y, 20, x, y, 240);
  g.addColorStop(0, "rgba(255,247,206,0.85)");
  g.addColorStop(0.3, "rgba(255,226,150,0.42)");
  g.addColorStop(1, "rgba(255,206,110,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, PROMENADE_BOXES.lampGlow.w, PROMENADE_BOXES.lampGlow.h);
}
