/**
 * Fire that burns: the game's own flame (flame-art.ts), its tongues licking up
 * and swaying, blown back by the air it goes through. Everything comes of its
 * own time and that air, so any frame can be drawn alone, and what repeats does
 * so at times that never meet: nobody sees it start over.
 */
import type { Point } from "./arms";
import type { FlameArt, FlameShape, Paint } from "./flame-art";

/** How a flame burns just now. */
export interface Burning {
  /** Seconds. */
  t: number;
  /** The air against it, its own art's units a second: x to its right. */
  air?: Point;
  /** Which way it leans in still air, in radians at its top. */
  leans?: number;
  /** How lively it is: 1 awake, less asleep, 0 the still drawing. */
  lively?: number;
}
/** What one asleep has left of it. */
export const ASLEEP = 0.5;

/** One wave that runs up it. */
interface Wave {
  /** Times a second, and radians later at its top than at its foot. */
  beats: number;
  climbs: number;
  /** Radians later for each share of its height to the right: its tongues
   *  don't lick together. */
  aside: number;
  /** How far it moves its top, as a share of its height. */
  far: number;
}
/** To the sides, and up. (The game's fire goes round in 0.55 s, and faster than
 *  three times a second a line this large would tremble.) */
const SWAYS: readonly Wave[] = [
  { beats: 1.37, climbs: 2.3, aside: 0.8, far: 0.105 },
  { beats: 2.23, climbs: 3.6, aside: 2.2, far: 0.05 },
];
const LICKS: readonly Wave[] = [
  { beats: 1.71, climbs: 1.1, aside: 8.6, far: 0.11 },
  { beats: 2.47, climbs: 2, aside: 9, far: 0.052 },
];
/** What burns further in comes so much after what is round it, seconds. */
const INNER_LATER = 0.05;
/** Air that bends it halfway to the most it bends, and that most, in radians
 *  at its top; and how much longer fast air draws it. */
const BLOWN = { by: 75, most: 1.15, drawn: 0.16 } as const;

const TURN = 2 * Math.PI;
const sum = (waves: readonly Wave[], t: number, up: number, aside: number) =>
  waves.reduce(
    (all, { beats, climbs, aside: later, far }, i) =>
      all + far * Math.sin(TURN * beats * t - climbs * up + later * aside + i),
    0,
  );
/** How far air bends it, in radians at its top. */
export const leanIn = (air: number) =>
  BLOWN.most * Math.tanh(air / (2 * BLOWN.by));

/** Where a point of the still flame is while it burns. */
export function burnt(
  { foot, tall }: Pick<FlameArt, "foot" | "tall">,
  { x, y }: Point,
  { t, air = { x: 0, y: 0 }, leans = 0, lively = 1 }: Burning,
): Point {
  const up = Math.max(0, (foot.y - y) / tall),
    aside = (x - foot.x) / tall,
    // (Its foot holds: what is higher goes further.)
    loose = lively * up ** 1.4,
    speed = Math.hypot(air.x, air.y),
    drawn = 1 + BLOWN.drawn * Math.tanh(speed / (2 * BLOWN.by)),
    high = (up * drawn + loose * sum(LICKS, t, up, aside)) * tall,
    out = (aside + loose * sum(SWAYS, t, up, aside)) * tall,
    // Bent along an arc, its top the furthest over.
    lean = leans + leanIn(air.x),
    turn = lean * up,
    [cos, sin] = [Math.cos(turn), Math.sin(turn)],
    along = Math.abs(turn) < 1e-4 ? 1 : sin / turn,
    over = Math.abs(turn) < 1e-4 ? 0 : (1 - cos) / turn;
  return {
    x: foot.x + high * over + out * cos,
    y: foot.y - high * along + out * sin,
  };
}

function outline(shape: FlameShape, moved: (p: Point) => Point) {
  const path = new Path2D();
  for (const { how, by } of shape.strokes) {
    const [a, b, d] = by.map(moved);
    if (how === "M") path.moveTo(a.x, a.y);
    else if (how === "L") path.lineTo(a.x, a.y);
    else if (how === "Q") path.quadraticCurveTo(a.x, a.y, b.x, b.y);
    else if (how === "C") path.bezierCurveTo(a.x, a.y, b.x, b.y, d.x, d.y);
    else path.closePath();
  }
  return path;
}
function styleOf(c: CanvasRenderingContext2D, paint: Paint) {
  if (typeof paint === "string") return paint;
  const { from, to, stops } = paint,
    style = c.createLinearGradient(from.x, from.y, to.x, to.y);
  for (const { at, color } of stops) style.addColorStop(at, color);
  return style;
}
/** The flame as it burns, where its drawing has it. `pen`: the weight of its
 *  line, if not the drawing's. */
export function drawFlame(
  c: CanvasRenderingContext2D,
  art: FlameArt,
  burning: Burning,
  { pen }: { pen?: number } = {},
) {
  const alpha = c.globalAlpha;
  c.save();
  c.lineCap = c.lineJoin = "round";
  for (const [inner, shape] of art.shapes.entries()) {
    const then = { ...burning, t: burning.t - INNER_LATER * inner },
      path = outline(shape, (p) => burnt(art, p, then));
    c.globalAlpha = alpha * shape.alpha;
    if (shape.fill !== "none") {
      c.fillStyle = styleOf(c, shape.fill);
      c.fill(path);
    }
    if (!shape.pen) continue;
    c.strokeStyle = shape.ink;
    c.lineWidth = pen ?? shape.pen;
    c.stroke(path);
  }
  c.restore();
}
