/**
 * The claws of the prints on the road. The comic's painter (vale-ground.ts,
 * `prints`) puts four round toes one above the other before each sole; as near
 * as the film goes they looked like stairs. So those are left out while it
 * paints, and three soft strokes go on from the sole, the way the foot went.
 */
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import type { Point } from "../engine/arms";

/** Half as long as they are, the sole and a toe, as that painter has them. */
const SOLE = 5,
  TOE = 1.7;
/** Each is a hollow, and its lit rim: [as long as that, as high]. */
const HOLLOW = [1, 0.42] as const,
  RIM = [0.8, 0.14] as const;
/** The strokes: where the middle one begins ahead of the sole's middle, a
 *  little clear of it, and how long it is; how much further back those beside
 *  it are, as the sole is round; how far apart, and how they open. */
const CLAWS = { from: 6.2, long: 2, back: 1, apart: 1.35, opens: 0.4 } as const;
/** Wide and faint, then narrow: a soft edge. */
const STROKES = [
  [1.2, 0.25],
  [0.7, 0.4],
] as const;

type Pen = Pick<
  CanvasRenderingContext2D,
  | ("beginPath" | "ellipse" | "moveTo" | "quadraticCurveTo")
  | ("stroke" | "save" | "restore")
  | ("lineCap" | "lineWidth" | "strokeStyle")
>;
const isOne = (
  half: number,
  [long, high]: readonly [number, number],
  [rx, ry]: readonly [number, number],
) => Math.abs(rx - half * long) < 1e-6 && Math.abs(ry - half * high) < 1e-6;

function drawClaws(c: Pen, { x, y }: Point) {
  const [r, g, b] = VALE.roadRut;
  for (const [wide, strong] of STROKES) {
    c.lineWidth = wide;
    c.strokeStyle = `rgba(${r},${g},${b},${strong})`;
    for (const side of [-1, 0, 1]) {
      const off = y + side * CLAWS.apart,
        from = x + CLAWS.from - Math.abs(side) * CLAWS.back,
        end = from + CLAWS.long;
      c.beginPath();
      c.moveTo(from, off);
      c.quadraticCurveTo(
        ...([(from + end) / 2, off] as const),
        ...([end, off + side * CLAWS.opens] as const),
      );
      c.stroke();
    }
  }
}
/** Runs `paintRoad` on `c`, its prints with claws for toes. */
export function withClaws<C extends Pen>(c: C, paintRoad: (c: C) => void) {
  const soles: Point[] = [],
    { ellipse } = c;
  let toes = 0;
  c.ellipse = (...it: Parameters<Pen["ellipse"]>) => {
    const [x, y, rx, ry] = it,
      size = [rx, ry] as const;
    if (isOne(TOE, HOLLOW, size) || isOne(TOE, RIM, size)) return void toes++;
    if (isOne(SOLE, HOLLOW, size)) soles.push({ x, y });
    ellipse.apply(c, it);
  };
  try {
    paintRoad(c);
  } finally {
    c.ellipse = ellipse;
  }
  // Four toes of two parts each, or that painter draws them another way now.
  if (!soles.length || toes !== soles.length * 8)
    throw new Error(
      `the road's prints: ${soles.length} soles with ${toes} marks for toes, not 8 each`,
    );
  c.save();
  c.lineCap = "round";
  for (const sole of soles) drawClaws(c, sole);
  c.restore();
}
