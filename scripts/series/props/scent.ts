/** What smells good, to be seen: pale wisps that rise from it, sway, and go
 *  over to a nose, gone before they reach it. Air, so no edge and no ink. */
import type { Point } from "../engine/arms";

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
/** Two, one after the other. Each is a piece of the way, going along it, and
 *  `TAKES` that long. */
const WISPS = [0, 0.5] as const;
const TAKES = 2.6,
  LONG = 0.62;
/** It rises off what it comes from, bows over and comes down to the nose: how
 *  high it aims on each side, and how far short of that nose it ends. */
const RISES = { from: 34, nose: 24 } as const,
  SHORT_OF = 5;
/** It sways to and fro on that way, as smoke does: how far, and how often. */
const SWAYS = { wide: 2.6, times: 1.5 } as const;

/** Where that way is at `u`, 0 to 1. */
function onItsWay(from: Point, nose: Point, away: number, u: number): Point {
  const ends = { x: nose.x + away * SHORT_OF, y: nose.y - 4 },
    ways = [
      from,
      { x: from.x, y: from.y - RISES.from },
      { x: ends.x + away * 6, y: ends.y - RISES.nose },
      ends,
    ],
    v = 1 - u,
    shares = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3],
    on = (axis: "x" | "y") =>
      ways.reduce((sum, at, i) => sum + at[axis] * shares[i], 0),
    sway = SWAYS.wide * Math.sin(u * SWAYS.times * 2 * Math.PI);
  // (Across the way: sideways while it rises, up and down while it is over.)
  return { x: on("x") - away * sway * (1 - u), y: on("y") + sway * u };
}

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
  for (const late of WISPS) {
    const gone = (t / TAKES + late) % 1,
      starts = gone * (1 - LONG);
    const at = (bit: number) => onItsWay(from, nose, away, starts + bit * LONG);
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
