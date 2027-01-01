/**
 * The end of a leg a scene bends: the game's own foot (plush/soft.ts, `stub`),
 * a big short loaf with two creases at its toes, wider than any paw. Seen from
 * the front it is the same on both sides of its leg; from the side it reaches
 * further toward the toes than toward the heel.
 *
 * Drawn in the body's own art units, from the ankle: `x` toward the toes, `y`
 * out of the sole.
 */
import type { Point } from "../engine/arms";
import type { LimbFur } from "./furs";

/** How far the sole is from the ankle, and the foot's ends from its middle. */
export const FOOT = { deep: 11.5, half: 15 } as const;
/** From the side: how much further its toes are than its heel. */
const FORWARD = 3;

/** How round the ends of its sole are. */
const ROUND = 6;
/** How far under its ankle its lowest point is, with its sole turned so: on
 *  its toes or on its heel. */
export const lowestOf = (turn: number) =>
  ROUND +
  (FOOT.deep - ROUND) * Math.cos(turn) +
  (FOOT.half + FORWARD - ROUND) * Math.abs(Math.sin(turn));

/** The round end of its toes, seen from the side, from its ankle. */
const TOES_END = { ahead: 9.5, under: 2, round: 8.5 } as const;

/** Which way a foot points: its toes, as the viewer sees them, 1 or -1 along
 *  the ground of a leg that stands; 0 toward us; "up" with its sole to us. */
export type Toes = -1 | 0 | 1 | "up";
export type Standing = Exclude<Toes, "up">;

/** Its corners, `inset` smaller all round; always clockwise, as the leg's own
 *  stretches are (leg.ts): one laid over the other then never cancels out.
 *  From `first` on, each side curves about one point to the next. */
function loafOf(toes: Standing, inset: number) {
  const deep = FOOT.deep - inset,
    half = FOOT.half - inset,
    top = FOOT.deep - 21 + inset + 3,
    round = FOOT.deep - 9,
    ankle = 0.72 * (half - FORWARD * Math.abs(toes)),
    left = half - FORWARD * toes,
    right = half + FORWARD * toes;
  return {
    first: { x: -ankle, y: top },
    from: { x: ankle, y: top },
    curves: [
      [right, round - 8, right, round],
      [right, deep, 0, deep],
      [-left, deep, -left, round],
      [-left, round - 8, -ankle, top],
    ],
  } as const;
}
function loaf(toes: Standing, inset: number) {
  const { first, from, curves } = loafOf(toes, inset);
  return new Path2D(
    `M${first.x} ${first.y}H${from.x}${curves.map((it) => `Q${it.join(" ")}`).join("")}Z`,
  );
}
/** Its creases: up from the sole's edge toward us, or in from the toes. */
const creases = (toes: Standing) => {
  const { deep, half } = FOOT;
  if (!toes) return new Path2D(`M-5 ${deep - 5}v4.5M5 ${deep - 5}v4.5`);
  const tip = half + FORWARD;
  return new Path2D(
    `M${tip - 6.4} ${deep - 12.6}h5.6M${tip - 6.4} ${deep - 6.4}h5`,
  );
};

/** A sole toward us, from its middle: its heel down, broader at the toes, as
 *  wide as the foot is from the front and no higher than it is long. */
const SOLE = { half: 13, toes: -13.6, heel: 11.4 } as const;
const sole = (() => {
  const { half, toes, heel } = SOLE;
  return new Path2D(
    `M0 ${toes}C${half * 0.62} ${toes} ${half} ${toes * 0.66} ${half} ${toes * 0.12}C${half} ${heel * 0.56} ${half * 0.68} ${heel} 0 ${heel}C${-half * 0.68} ${heel} ${-half} ${heel * 0.56} ${-half} ${toes * 0.12}C${-half} ${toes * 0.66} ${-half * 0.62} ${toes} 0 ${toes}Z`,
  );
})();
const soleCreases = new Path2D(
  `M-4.8 ${SOLE.toes - 1}v7M4.8 ${SOLE.toes - 1}v7`,
);
/** How far in on the belly its shade goes, how soft it is, and how dark. */
const ITS_SHADE = { in: 1.2, soft: 1.3, dark: 0.5 } as const;
/** The foot of one who sits with its legs toward us. */
export function drawSole(
  c: CanvasRenderingContext2D,
  fur: LimbFur,
  at: { x: number; y: number; turn: number },
  outline: number,
) {
  c.save();
  c.translate(at.x, at.y);
  c.rotate(at.turn);
  const { toes, heel } = SOLE;
  // Its soft shade on the belly behind it: that belly's own color, darker.
  c.save();
  const { a, b } = c.getTransform();
  c.filter = `blur(${(ITS_SHADE.soft * Math.hypot(a, b)).toFixed(1)}px)`;
  c.globalCompositeOperation = "multiply";
  c.globalAlpha = ITS_SHADE.dark;
  c.fillStyle = fur.middle;
  c.translate(-ITS_SHADE.in * Math.sign(at.turn), 0);
  c.fill(sole);
  c.restore();
  const light = c.createLinearGradient(0, toes, 0, heel);
  light.addColorStop(0, fur.tip);
  light.addColorStop(0.5, fur.middle);
  light.addColorStop(1, fur.sole);
  c.fillStyle = light;
  c.fill(sole);
  c.strokeStyle = fur.ink;
  c.lineWidth = outline;
  c.lineJoin = c.lineCap = "round";
  c.stroke(sole);
  c.save();
  c.clip(sole);
  c.globalAlpha = 0.6;
  c.lineWidth = 1.9;
  c.stroke(soleCreases);
  c.restore();
  c.restore();
}

/** A foot's place: its ankle, and how its sole is turned, 0 straight down. */
export interface FootAt {
  x: number;
  y: number;
  turn: number;
  toes: Standing;
}
const placed = ({ x, y, turn }: FootAt) =>
  new DOMMatrix().translate(x, y).rotate((turn * 180) / Math.PI);
/** Its outline where it stands, `inset` smaller all round. */
export function footShape(at: FootAt, inset: number) {
  const path = new Path2D();
  path.addPath(loaf(at.toes, inset), placed(at));
  return path;
}
/** Where that round end is, `inset` smaller all round. */
export function toesEnd({ x, y, turn, toes }: FootAt, inset: number) {
  const { ahead, under, round } = TOES_END,
    [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return {
    at: {
      x: x + ahead * toes * cos - under * sin,
      y: y + ahead * toes * sin + under * cos,
    },
    round: round - inset,
  };
}
/** So many points to each of its curves. */
const CURVE_STEPS = 24;
/** That outline as points, clockwise (outline.ts). */
export function footPoints(at: FootAt, inset: number): Point[] {
  const { first, from, curves } = loafOf(at.toes, inset),
    [cos, sin] = [Math.cos(at.turn), Math.sin(at.turn)],
    points: Point[] = [first, from];
  let last: Point = from;
  for (const [x1, y1, x2, y2] of curves) {
    const a = last;
    for (let i = 1; i <= CURVE_STEPS; i++) {
      const k = i / CURVE_STEPS,
        u = 1 - k;
      points.push({
        x: u * u * a.x + 2 * u * k * x1 + k * k * x2,
        y: u * u * a.y + 2 * u * k * y1 + k * k * y2,
      });
    }
    last = { x: x2, y: y2 };
  }
  // (Its last point is its first.)
  return points.slice(0, -1).map(({ x, y }) => ({
    x: at.x + x * cos - y * sin,
    y: at.y + x * sin + y * cos,
  }));
}
/** Its toes, and the shade under it, on its fur. */
export function drawFootsMarks(
  c: CanvasRenderingContext2D,
  fur: LimbFur,
  at: FootAt,
  shape: Path2D,
) {
  const { deep } = FOOT;
  c.save();
  c.clip(shape);
  const { a, b, c: skew, d, e, f } = placed(at);
  c.transform(a, b, skew, d, e, f);
  const shade = c.createLinearGradient(0, deep - 7, 0, deep);
  shade.addColorStop(0, `${fur.sole}00`);
  shade.addColorStop(1, fur.sole);
  c.fillStyle = shade;
  c.fillRect(-40, -40, 80, 80);
  c.globalAlpha = 0.6;
  c.strokeStyle = fur.ink;
  c.lineWidth = 1.9;
  c.lineCap = "round";
  if (at.toes < 0) c.scale(-1, 1);
  c.stroke(creases(at.toes));
  c.restore();
}
