/** The smell of the scorched chestnut, to be seen: soft ribbons, cream to
 *  roasted gold, that curl up from it and over to a nose. */
import { clamp, ease, mix } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";

interface Spot {
  x: number;
  y: number;
}
/** Three, one beside the other: how far aside, how wide at the thickest (in
 *  units), how late (of the way), and how its curls are set off. */
const RIBBONS = [
  { aside: 0, wide: 0.052, late: 0, turns: 0 },
  { aside: 0.055, wide: 0.034, late: 0.16, turns: 2.2 },
  { aside: -0.05, wide: 0.026, late: 0.28, turns: 4.1 },
] as const;
/** How it curls: so far, so many times on its way, and so fast. */
const CURLS = { far: 0.05, times: 1.35, speed: 2.4 } as const;
/** It rises so high before it bends over to the nose, in units. */
const RISES = 0.42,
  BITS = 44;
/** Along it: fades in, is roasted, and gone again by the nose. */
const TONES = [
  [0, "rgba(214,140,62,0)"],
  [0.2, "rgba(214,140,62,.62)"],
  [0.5, "rgba(238,178,96,.72)"],
  [0.8, "rgba(255,226,170,.7)"],
  [1, "rgba(255,240,208,0)"],
] as const;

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

export function drawSweetSmell(
  c: CanvasRenderingContext2D,
  lens: Lens,
  t: number,
  { from, nose, tip, leaves = 0 }: Smell,
) {
  const start = lands(lens, from),
    end = lands(lens, nose),
    unit = start.size,
    seen = 1 - ease(leaves, 0.3, 1);
  if (tip <= 0 || seen <= 0) return;
  /** On its way, `u` from 0 to 1, without its curls. */
  const way = (u: number): Spot => ({
    x: bow(start.x, start.x, mix(start.x, end.x, 0.55), end.x, u),
    y: bow(
      start.y,
      start.y - RISES * unit,
      Math.min(start.y, end.y) - 0.16 * unit,
      end.y,
      u,
    ),
  });
  c.save();
  c.lineJoin = "round";
  for (const { aside, wide, late, turns } of RIBBONS) {
    const head = clamp(tip * (1 + late) - late),
      foot = mix(0, head, clamp(leaves));
    if (head - foot < 0.04) continue;
    const middle = Array.from({ length: BITS + 1 }, (_, i) => {
      const u = mix(foot, head, i / BITS),
        { x, y } = way(u),
        curl =
          CURLS.far *
          Math.sin(u * CURLS.times * 2 * Math.PI - t * CURLS.speed + turns) *
          Math.sin(Math.PI * clamp(u * 1.15));
      return {
        x: x + (aside * Math.sin(Math.PI * u) + curl * (1 - 0.6 * u)) * unit,
        y: y + (aside + 0.6 * curl) * u * (1 - u) * 2 * unit,
      };
    });
    const edge = (side: 1 | -1) =>
      middle.map((at, i) => {
        const before = middle[Math.max(0, i - 1)],
          next = middle[Math.min(BITS, i + 1)],
          long = Math.hypot(next.x - before.x, next.y - before.y) || 1,
          // (Thick in the middle, and it twists: a ribbon, not a rope.)
          half =
            side *
            wide *
            unit *
            Math.sin((Math.PI * i) / BITS) *
            (0.38 + 0.12 * Math.sin((i / BITS) * 7 + turns - t * 1.8));
        return {
          x: at.x - ((next.y - before.y) / long) * half,
          y: at.y + ((next.x - before.x) / long) * half,
        };
      });
    const [first, last] = [middle[0], middle[BITS]],
      tone = c.createLinearGradient(first.x, first.y, last.x, last.y);
    for (const [at, color] of TONES) tone.addColorStop(at, color);
    c.globalAlpha = seen;
    c.beginPath();
    for (const { x, y } of [...edge(1), ...edge(-1).reverse()]) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = tone;
    c.fill();
  }
  c.restore();
}
