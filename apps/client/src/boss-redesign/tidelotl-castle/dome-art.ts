// The dome's two pictures: its far side with the thin film, behind the castle,
// and the light on its near side, before it.
import { linear, line, ribbon, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { PieceSpec } from "../kit/atlas";
import { DOME } from "./dome";

const { x: RX, y: RY, foot: FOOT } = DOME;
const BOX: PieceSpec["box"] = [-RX - 6, -RY - 6, RX + 6, FOOT + 24];
/** All that is lit on its near side. */
const LIT: PieceSpec["box"] = [-RX - 2, -RY, RX + 2, 52];
/** Large and soft: it needs few pixels. */
const Q = 0.5;
/** Where its skin turns in under the castle (radians below its middle). */
const TURNS = Math.asin(FOOT / RY);
/** A globe on its foot, which is round too: seen from above, it bows down. */
const globe = (k: number) => {
  const p = new Path2D();
  p.ellipse(0, 0, RX * k, RY * k, 0, Math.PI - TURNS, TURNS);
  p.ellipse(0, FOOT * k, RX * k * Math.cos(TURNS), 15 * k, 0, 0, Math.PI);
  p.closePath();
  return p;
};
/** A streak of light along its skin, from one angle to another. */
function shine(ctx: Ctx, k: number, from: number, to: number, wide: number) {
  const steps = 12;
  ctx.fill(
    ribbon(
      Array.from({ length: steps + 1 }, (_, i) => {
        const a = from + ((to - from) * i) / steps;
        return {
          x: Math.cos(a) * RX * k,
          y: Math.sin(a) * RY * k,
          w: Math.max(0.4, wide * Math.sin((i / steps) * Math.PI)),
        };
      }),
    ),
  );
}
function paintFar(ctx: Ctx) {
  ctx.fillStyle = linear(ctx, { x: -RX, y: -RY }, { x: RX, y: RY }, [
    [0, alpha("#e8ffff", 0.34)],
    [0.5, alpha("#9fe8f4", 0.16)],
    [1, alpha("#c9b8ff", 0.34)],
  ]);
  ctx.fill(globe(1));
  line(ctx, globe(0.985), alpha("#1c6f8c", 0.85), 5);
  line(ctx, globe(0.965), "#f4ffff", 4);
  // A little of a soap film's colors inside its lower edge.
  ctx.fillStyle = alpha("#ffc2ec", 0.6);
  shine(ctx, 0.92, 0, 0.55, 4);
}
function paintNear(ctx: Ctx) {
  ctx.fillStyle = alpha("#ffffff", 0.92);
  shine(ctx, 0.86, Math.PI * 1.08, Math.PI * 1.38, 7);
  shine(ctx, 0.86, Math.PI * 1.43, Math.PI * 1.48, 5);
  ctx.fillStyle = alpha("#ffffff", 0.55);
  shine(ctx, 0.88, -0.25, 0.3, 3.5);
}
export const DOME_PIECES: PieceSpec[] = [
  { name: "dome_far", box: BOX, q: Q, paint: paintFar },
  { name: "dome_near", box: LIT, q: Q, paint: paintNear },
];
