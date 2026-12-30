/** Glacelle's heart lights up through the ice of its body. */
import type { DrawsOn } from "../../ep3/cast/roof-actors";
import { penOnPart } from "../../ep3/props/on-sheet";

/** Where it is, about the body's own middle, and how far its light goes, in rig
 *  units. */
const HEART = { x: 5, y: -3, reach: 15 } as const;
/** `strong` from 0 to 1. */
export const heartLights =
  (strong: number): DrawsOn =>
  ({ c, studio, p }) => {
    if (strong <= 0.01) return;
    c.save();
    penOnPart({ c, studio, p }, "body");
    c.globalCompositeOperation = "lighter";
    const { x, y, reach } = HEART,
      glow = c.createRadialGradient(x, y, 0, x, y, reach);
    glow.addColorStop(0, `rgba(255,170,90,${0.85 * strong})`);
    glow.addColorStop(0.35, `rgba(255,120,80,${0.45 * strong})`);
    glow.addColorStop(1, "rgba(255,110,90,0)");
    c.fillStyle = glow;
    c.fillRect(x - reach, y - reach, reach * 2, reach * 2);
    c.restore();
  };
