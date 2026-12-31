// A piece that is laid over another one: only what differs between two
// scenes, so the piece under it is painted once for every chapter.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "../kit/brush";
import { smooth } from "../kit/color";
import type { View } from "../kit/view";
import { paintFine, type Part } from "../sculpt/scene";

/** So little a difference, in a color's 255 steps, is none; so much is all of it. */
const NONE = 5,
  ALL = 30;

function painted(like: Ctx, parts: Part[], view: View) {
  const { width, height } = like.canvas,
    canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas2d(canvas, "a scene to lay over another", {
    willReadFrequently: true,
  });
  ctx.setTransform(like.getTransform());
  paintFine(ctx, parts, view);
  return { canvas, ctx, image: ctx.getImageData(0, 0, width, height) };
}
/** Paint what `now` has that `before` has not. */
export function paintChange(
  ctx: Ctx,
  { before, now }: { before: Part[]; now: Part[] },
  view: View,
) {
  const under = painted(ctx, before, view).image.data,
    over = painted(ctx, now, view),
    { data } = over.image;
  for (let o = 0; o < data.length; o += 4) {
    let apart = 0;
    for (let i = 0; i < 4; i++)
      apart = Math.max(apart, Math.abs(data[o + i] - under[o + i]));
    data[o + 3] *= smooth(NONE, ALL, apart);
  }
  over.ctx.putImageData(over.image, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(over.canvas, 0, 0);
  ctx.restore();
}
