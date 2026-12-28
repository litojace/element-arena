/**
 * The end of a leg a scene bends: the game's own foot (plush/soft.ts, `stub`),
 * a big short loaf with two creases at its toes, wider than any paw. Seen from
 * the front it is the same on both sides of its leg; from the side it reaches
 * further toward the toes than toward the heel.
 *
 * Drawn in the body's own art units, from the ankle: `x` toward the toes, `y`
 * out of the sole.
 */
import type { LimbFur } from "./furs";

/** How far the sole is from the ankle, and the foot's ends from its middle. */
export const FOOT = { deep: 11.5, half: 15 } as const;
/** From the side: how much further its toes are than its heel. */
const FORWARD = 3;

/** Which way a foot points: its toes, as the viewer sees them, 1 or -1 along
 *  the ground of a leg that stands; 0 toward us; "up" with its sole to us. */
export type Toes = -1 | 0 | 1 | "up";
export type Standing = Exclude<Toes, "up">;

function loaf(toes: Standing) {
  const { deep, half } = FOOT,
    top = deep - 21,
    heel = half - FORWARD * Math.abs(toes),
    toe = half + FORWARD * Math.abs(toes),
    round = deep - 9;
  return new Path2D(
    `M${-heel * 0.72} ${top + 3}Q${-heel} ${round - 8} ${-heel} ${round}Q${-heel} ${deep} 0 ${deep}Q${toe} ${deep} ${toe} ${round - (toes ? 0.6 : 0)}Q${toe} ${round - 8} ${heel * 0.72} ${top + 3}Z`,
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
  // Its soft shade on the belly behind it.
  c.save();
  c.globalAlpha = 0.16;
  c.fillStyle = fur.ink;
  c.translate(-2.4 * Math.sign(at.turn), -1.4);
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

export function drawFoot(
  c: CanvasRenderingContext2D,
  fur: LimbFur,
  /** The ankle, and how its sole is turned: 0 straight down. */
  at: { x: number; y: number; turn: number; toes: Standing },
  outline: number,
  /** The leg it ends, laid again over its top: no line between the two. */
  leg: () => void,
) {
  const { toes } = at,
    shape = loaf(toes),
    { deep } = FOOT;
  const placed = (work: () => void) => {
    c.save();
    c.translate(at.x, at.y);
    c.rotate(at.turn);
    if (toes < 0) c.scale(-1, 1);
    work();
    c.restore();
  };
  placed(() => {
    const light = c.createLinearGradient(0, deep - 21, 0, deep);
    light.addColorStop(0, fur.middle);
    light.addColorStop(0.72, fur.tip);
    light.addColorStop(1, fur.sole);
    c.fillStyle = light;
    c.fill(shape);
    c.strokeStyle = fur.ink;
    c.lineWidth = outline;
    c.lineJoin = c.lineCap = "round";
    c.stroke(shape);
    c.save();
    c.clip(shape);
    c.globalAlpha = 0.6;
    c.lineWidth = 1.9;
    c.stroke(creases(toes));
    c.restore();
  });
  leg();
}
