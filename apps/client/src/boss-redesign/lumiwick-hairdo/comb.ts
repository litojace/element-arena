// Its brass comb, about the middle of its spine: teeth to the left. The end
// of a streamer goes twice round it, over in front and under behind.
import { line, linear, type Ctx } from "../kit/brush";
import { LINE } from "./palette";
import { paintStreamer } from "./streamer";

const BIG = 1.3,
  TEETH = 8;
function outline() {
  const comb = new Path2D();
  comb.moveTo(-6, -25);
  comb.quadraticCurveTo(8, -27, 8, -14);
  comb.lineTo(8, 16);
  comb.quadraticCurveTo(8, 27, -6, 25);
  for (let i = 0; i < TEETH; i++) {
    const y = 25 - i * 6.6;
    comb.lineTo(-19, y - 1);
    comb.lineTo(-19, y - 3.4);
    comb.lineTo(-4, y - 4.6);
  }
  comb.closePath();
  return comb;
}
export function paintComb(ctx: Ctx) {
  ctx.save();
  ctx.scale(BIG, BIG);
  const comb = outline();
  line(ctx, comb, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: -16, y: -10 }, { x: 10, y: 8 }, [
    [0, "#c07a16"],
    [0.45, "#ffd766"],
    [0.7, "#fff4c0"],
    [1, "#b06c12"],
  ]);
  ctx.fill(comb);
  const groove = new Path2D();
  groove.moveTo(3.4, -18);
  groove.lineTo(3.4, 19);
  line(ctx, groove, "#8a4a0a", 1.5);
  ctx.restore();
}
/** The two turns of the streamer that show in front of its spine. */
export function paintCoil(ctx: Ctx) {
  for (const y of [9, -5])
    paintStreamer(
      ctx,
      [
        { x: 13, y: y + 6, w: 6 },
        { x: 4, y: y + 3, w: 6.4 },
        { x: -9, y: y - 3, w: 5.6 },
      ],
      { end: "cut" },
    );
}
