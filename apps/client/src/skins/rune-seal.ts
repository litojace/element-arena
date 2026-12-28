import { mix } from "./fx-timing";
import { sealAcross, SEAL_BELOW_HEAD_TOP } from "./seal-place";
import type { FxContext } from "./skin-fx";

/** A stroke of a rune: from (across, out) to (across, out), each -1 to 1. */
type Stroke = readonly [number, number, number, number];
/**
 * The seal's runes, made up for the game: staves, hooks and dashes. None is
 * a letter of a real script, and none makes a cross, a star or a triangle.
 */
export const RUNES: readonly (readonly Stroke[])[] = [
  // A tall stave and a short one.
  [
    [-0.5, -1, -0.5, 1],
    [0.6, -0.9, 0.6, 0.1],
  ],
  // An open hook.
  [
    [-0.7, 0.9, 0.6, 0.9],
    [0.6, 0.9, 0.6, -1],
  ],
  // A dash over two short staves.
  [
    [-0.8, 0.9, 0.8, 0.9],
    [-0.6, 0.2, -0.6, -1],
    [0.6, 0.2, 0.6, -1],
  ],
];
/** Runes round the ring. */
const COUNT = 12;
/** A rune's half width and half height, and how far out it stands. */
const HALF = { across: 2.6, out: 3.6 },
  OUT = 25;
/** The seal's radius. */
const RADIUS = 36;

/** How strong the thin bright line inside the ring is: at rest, and while a
 *  moment plays. A ring of the rune's own color is about as light as the lit
 *  face of a knight's blade and sinks into it; this line stands out from it
 *  (tests/unit/seal-lift.test.ts). */
export const BRIGHT_LINE = { rest: 0.5, moment: 0.95 };

/** Points round a line: a stage shows the seal large enough to see the
 *  corners of a fight's (`rings` is set on a stage, unset in a fight). */
const pointsRound = ({ rings }: Pick<FxContext, "rings">) => (rings ? 72 : 32);

/** The side of the fighter its seal is drawn on: over a back that faces us. */
export const sealSide = ({ angle }: Pick<FxContext, "angle">) =>
  Math.sin(angle) < -0.2 ? "front" : "behind";

/** The layer of what its back wears, behind the fighter and over the scene
 *  there: a halo's, where the frame keeps one apart (the Plaza). */
export const backLayer = (ctx: Pick<FxContext, "haloBehind" | "under">) =>
  ctx.haloBehind ?? ctx.under;

/**
 * Stage III: a ring of runes on the knight's back, turning slowly. It is a
 * circle in the plane of the back, so it turns with the fighter: whole and
 * behind them from the front, narrowing to an edge-on ellipse behind the
 * back in profile, and in front of them (over the back, lighter) when they
 * face away. It pulses slowly; `lift` (0 to 1) holds it at its strongest
 * (seal-lift.ts).
 */
export function runeSeal(ctx: FxContext, color: number, hot: number, lift = 0) {
  const { sc, now } = ctx;
  // Facing: x across the screen, y toward the camera (angle π/2 = facing it).
  const fx = Math.cos(ctx.angle),
    fy = Math.sin(ctx.angle);
  // The seal's width foreshortens with the turn (kept readable edge-on).
  const kx = Math.max(0.34, Math.abs(fy));
  const inFront = sealSide(ctx) === "front",
    layer = inFront ? ctx.g : backLayer(ctx);
  // It sits a little behind the back: off to the side in profile.
  const cx = ctx.headX - fx * sealAcross(ctx) * sc,
    cy = ctx.headY + SEAL_BELOW_HEAD_TOP * sc,
    pulse =
      mix(0.75 + Math.sin(now / 600) * 0.25, 1, lift) * (inFront ? 0.6 : 1);
  const round = pointsRound(ctx),
    ellipse = (r: number) => [cx, cy, r * sc * 2 * kx, r * sc * 2] as const;
  layer.fillStyle(color, 0.1 * pulse).fillEllipse(...ellipse(RADIUS + 6));
  layer
    .lineStyle(2.2 * sc, color, 0.7 * pulse)
    .strokeEllipse(...ellipse(RADIUS), round);
  layer
    .lineStyle(
      1.2 * sc,
      hot,
      mix(BRIGHT_LINE.rest, BRIGHT_LINE.moment, lift) * pulse,
    )
    .strokeEllipse(...ellipse(RADIUS - 5), round);
  layer
    .lineStyle(1 * sc, color, 0.45 * pulse)
    .strokeEllipse(...ellipse(RADIUS * 0.55), round);
  for (let i = 0; i < COUNT; i++) {
    const a = now / 3000 + (i / COUNT) * Math.PI * 2,
      cos = Math.cos(a),
      sin = Math.sin(a);
    /** A rune's point on screen: `u` along the ring, `v` out from it. */
    const at = (u: number, v: number) => {
      const out = (OUT + v * HALF.out) * sc,
        across = u * HALF.across * sc;
      return {
        x: cx + (cos * out - sin * across) * kx,
        y: cy + sin * out + cos * across,
      };
    };
    layer.lineStyle(1.5 * sc, i % 3 ? color : hot, 0.85 * pulse);
    for (const [u0, v0, u1, v1] of RUNES[i % RUNES.length]) {
      const p0 = at(u0, v0),
        p1 = at(u1, v1);
      layer.lineBetween(p0.x, p0.y, p1.x, p1.y);
    }
  }
}
