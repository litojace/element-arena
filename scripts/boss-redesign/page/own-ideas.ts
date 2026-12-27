// In the harness page: one of the bosses' own ideas on one canvas, large.
import { OWN_IDEAS } from "../own-ideas/list";

export function drawOwnIdea(
  name: string,
  scale: number,
  ground: string,
  black = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 400 * scale;
  canvas.height = 340 * scale;
  canvas.style.background = ground;
  canvas.style.display = "block";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d")!,
    { paint, large = 1 } = OWN_IDEAS[name],
    k = scale * large;
  ctx.setTransform(k, 0, 0, k, 200 * scale, 292 * scale);
  paint(ctx, !black);
  if (!black) return;
  ctx.globalCompositeOperation = "source-in";
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
