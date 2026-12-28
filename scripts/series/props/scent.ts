/** What smells good, to be seen: two pale wisps that rise from it, curl toward
 *  a nose, and are gone before they reach it. Air, so no edge and no ink. */
import type { Point } from "../engine/arms";
import { mix } from "../engine/time";

const WARM = "255,247,224";
/** Laid over each other, from its soft rim to its middle: how wide, and how
 *  much is seen of each. */
const LAYERS = [
  { wide: 7.5, seen: 0.24 },
  { wide: 5, seen: 0.32 },
  { wide: 2.6, seen: 0.52 },
] as const;
/** How many points a wisp is drawn through. */
const BITS = 28;
/** One over the other: how much higher the other one goes, and how much later.
 *  Each is a piece of the way, going along it, and `TAKES` that long. */
const WISPS = [
  { over: 0, late: 0 },
  { over: 9, late: 0.5 },
] as const;
const TAKES = 2.4,
  LONG = 0.8;
/** It curls up and down across its way: how far, and how often on all of it. */
const CURLS = 3.8,
  TURNS = 1.7;
/** How far short of the nose the way ends, and how high it bows on it. */
const SHORT_OF = 7,
  BOWS = 4;

export function drawScent(
  c: CanvasRenderingContext2D,
  t: number,
  from: Point,
  nose: Point,
  /** How much of it there is, 0 to 1. */
  k: number,
) {
  if (k <= 0) return;
  const away = Math.sign(from.x - nose.x) || 1;
  c.save();
  c.lineCap = c.lineJoin = "round";
  for (const { over, late } of WISPS) {
    const gone = (t / TAKES + late) % 1,
      starts = gone * (1 - LONG);
    const at = (bit: number): Point => {
      const u = starts + bit * LONG,
        turned = (u * TURNS - gone * 0.6) * 2 * Math.PI,
        // Wider the further it is from what it comes off.
        curl = CURLS * (0.4 + 0.6 * u);
      return {
        // (Leaning, as a hook does, not an even wave.)
        x:
          mix(from.x, nose.x + away * SHORT_OF, u) +
          away * 0.75 * curl * Math.cos(turned),
        y:
          mix(from.y, nose.y, u) -
          over -
          BOWS * Math.sin(Math.PI * u) +
          curl * Math.sin(turned),
      };
    };
    const tail = at(0),
      tip = at(1);
    for (const { wide, seen } of LAYERS) {
      const alpha = k * seen * Math.sin(Math.PI * gone),
        fades = c.createLinearGradient(tail.x, tail.y, tip.x, tip.y);
      for (const [stop, share] of [
        [0, 0],
        [0.3, 1],
        [0.7, 0.85],
        [1, 0],
      ] as const)
        fades.addColorStop(stop, `rgba(${WARM},${alpha * share})`);
      c.strokeStyle = fades;
      c.lineWidth = wide;
      c.beginPath();
      for (let i = 0; i <= BITS; i++) {
        const { x, y } = at(i / BITS);
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    }
  }
  c.restore();
}
