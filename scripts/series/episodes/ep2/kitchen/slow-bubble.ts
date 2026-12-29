/** Mossloth's Sloth Time in the kitchen: the very bubble of episode 1
 *  (props/skills.ts), as big against Mossloth, that grows and goes as there. */
import { ease } from "../../../engine/time";
import { drawSlowBubble } from "../../../props/skills";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

/** As episode 1 draws it, in its pixels: its lines are as thick as that. */
const DRAWN = 86;
/** Half as wide as this, in units: a champion is 1 high. */
const HALF = 0.37;
/** Seconds about the moment it catches something, and about the end. */
const GROWS = { from: -0.15, seen: 0, to: 0.2 } as const,
  GOES = { from: -0.22, to: 0.02 } as const;

/** Episode 1's meadow is dark behind the bubble and gives its amber its depth:
 *  here everything is white, and the glass is dyed by so much more. */
const DYE = [
  [0, "rgb(255,236,190)"],
  [0.72, "rgb(250,206,122)"],
  [1, "rgb(226,150,58)"],
] as const;
function dyeGlass(c: Pen, r: number, seen: number) {
  const glass = c.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.2, 0, 0, r);
  for (const [at, color] of DYE) glass.addColorStop(at, color);
  c.save();
  c.globalCompositeOperation = "multiply";
  c.globalAlpha = seen;
  c.fillStyle = glass;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
  c.restore();
}

/** `caught` and `ends` in seconds of the shot. */
export function drawBubbleRound(
  c: CanvasRenderingContext2D & Pen,
  lens: Lens,
  t: number,
  at: Place,
  { caught = -9, ends = 99 }: { caught?: number; ends?: number },
) {
  const { x, y, size } = lands(lens, at),
    scale = (HALF * size) / DRAWN,
    grown = 0.35 + 0.65 * ease(t, caught + GROWS.from, caught + GROWS.to),
    seen =
      ease(t, caught + GROWS.from, caught + GROWS.seen) *
      (1 - ease(t, ends + GOES.from, ends + GOES.to));
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  dyeGlass(c, DRAWN * grown, seen);
  drawSlowBubble(c, t, 0, 0, DRAWN, grown, seen);
  c.restore();
}
