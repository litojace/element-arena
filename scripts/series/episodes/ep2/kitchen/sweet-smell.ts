/** The smell of the scorched chestnut, to be seen: soft ribbons, cream to
 *  roasted gold, that curl up from it and over to a nose. */
import { clamp, ease, mix } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";

interface Spot {
  x: number;
  y: number;
}
/** Two, one round the other: how wide at the thickest (in units), how late (of
 *  the way), and which way its curls begin. */
const RIBBONS = [
  { wide: 0.11, late: 0, turns: 0 },
  { wide: 0.065, late: 0.2, turns: Math.PI * 0.9 },
] as const;
/** How it curls: so far (of its way's length), so many times, and so fast. */
const CURLS = { far: 0.11, times: 1.3, speed: 2.2 } as const;
/** It rises so far above both its ends before it bends over, of its length. */
const RISES = 0.55,
  BITS = 48;
/** Laid over each other, from its soft rim to its middle. */
const LAYERS = [1, 0.7, 0.4] as const;
/** From the nut to the nose: roasted brown to gold: cream is lost on a
 *  white bench. */
const TONES = [
  [0, "rgb(196,108,34)"],
  [0.5, "rgb(232,152,60)"],
  [1, "rgb(248,196,112)"],
] as const;
/** So much of each layer is seen, and its rim is soft over so many units. */
const SEEN = 0.36,
  SOFT = 0.008;

/** How much of it there is: its tip goes from 0 to 1, from the nut to the nose;
 *  `leaves` 0 to 1 takes it off again, its foot first. */
export interface Smell {
  from: Place;
  nose: Place;
  tip: number;
  leaves?: number;
}
const bow = (a: number, b: number, c: number, d: number, u: number) => {
  const v = 1 - u;
  return v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * c + u ** 3 * d;
};

/** Its middle, from `foot` to `head` of its way, curling as it goes. */
function curled(
  start: Spot,
  end: Spot,
  [foot, head]: readonly [number, number],
  phase: number,
) {
  const long = Math.hypot(end.x - start.x, end.y - start.y),
    top = Math.min(start.y, end.y) - RISES * long,
    way = (u: number): Spot => ({
      x: bow(start.x, start.x, mix(start.x, end.x, 0.7), end.x, u),
      y: bow(start.y, mix(start.y, top, 0.8), top, end.y, u),
    });
  return Array.from({ length: BITS + 1 }, (_, i) => {
    const u = mix(foot, head, i / BITS),
      at = way(u),
      next = way(u + 0.01),
      far = Math.hypot(next.x - at.x, next.y - at.y) || 1,
      // (None where it leaves and where it arrives.)
      curl =
        CURLS.far *
        long *
        Math.sin(u * CURLS.times * 2 * Math.PI + phase) *
        Math.sin(Math.PI * clamp(u)) ** 0.7;
    return {
      x: at.x - ((next.y - at.y) / far) * curl,
      y: at.y + ((next.x - at.x) / far) * curl,
    };
  });
}
/** A ribbon round that middle, thick in the middle, `half` there. */
function layRibbon(
  c: CanvasRenderingContext2D,
  middle: readonly Spot[],
  half: number,
) {
  const edge = (side: 1 | -1) =>
    middle.map((at, i) => {
      const before = middle[Math.max(0, i - 1)],
        next = middle[Math.min(BITS, i + 1)],
        long = Math.hypot(next.x - before.x, next.y - before.y) || 1,
        out = side * half * Math.sin((Math.PI * i) / BITS) ** 0.7;
      return {
        x: at.x - ((next.y - before.y) / long) * out,
        y: at.y + ((next.x - before.x) / long) * out,
      };
    });
  c.beginPath();
  for (const { x, y } of [...edge(1), ...edge(-1).reverse()]) c.lineTo(x, y);
  c.closePath();
  c.fill();
}

export function drawSweetSmell(
  c: CanvasRenderingContext2D,
  lens: Lens,
  t: number,
  { from, nose, tip, leaves = 0 }: Smell,
) {
  const start = lands(lens, from),
    end = lands(lens, nose),
    seen = 1 - ease(leaves, 0.3, 1);
  if (tip <= 0 || seen <= 0) return;
  c.save();
  c.globalAlpha = SEEN * seen;
  c.filter = `blur(${SOFT * start.size}px)`;
  for (const { wide, late, turns } of RIBBONS) {
    const head = clamp(tip * (1 + late) - late),
      foot = mix(0, head, clamp(leaves));
    if (head - foot < 0.04) continue;
    const middle = curled(start, end, [foot, head], turns - t * CURLS.speed),
      tone = c.createLinearGradient(
        ...([middle[0].x, middle[0].y] as const),
        ...([middle[BITS].x, middle[BITS].y] as const),
      );
    for (const [at, color] of TONES) tone.addColorStop(at, color);
    c.fillStyle = tone;
    for (const share of LAYERS)
      layRibbon(c, middle, (wide * start.size * share) / 2);
  }
  c.restore();
}
