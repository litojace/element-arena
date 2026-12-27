// In the harness page: Inkpurr's ideas on one canvas, large.
import { paintInkwell } from "../inkpurr-ideas/inkwell";
import { paintSwallowed } from "../inkpurr-ideas/swallowed";

const PAINTERS: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  a: paintSwallowed,
  b: paintInkwell,
};
export function drawIdea(name: string, scale: number, ground: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 400 * scale;
  canvas.height = 340 * scale;
  canvas.style.background = ground;
  canvas.style.display = "block";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(scale, 0, 0, scale, 190 * scale, 282 * scale);
  PAINTERS[name](ctx);
}
