/**
 * The Glare's light in the air over the Promenade (chapter 5), laid over its
 * modeled boulevard (backdrops/promenade.ts).
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { type Ctx } from "./brush";

/** The Glare's light hanging in the air, thickest where a caption lies. */
export function roofHaze(c: Ctx) {
  const { w, h } = PROMENADE_BOXES.haze;
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(214,221,230,0.72)");
  g.addColorStop(0.2, "rgba(219,225,232,0.9)");
  g.addColorStop(0.5, "rgba(226,230,233,0.86)");
  g.addColorStop(0.75, "rgba(232,234,233,0.4)");
  g.addColorStop(1, "rgba(236,236,232,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}
