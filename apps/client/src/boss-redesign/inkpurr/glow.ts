// The soft round lights laid over Inkpurr, added to what is under them.
import { radial, type Ctx, type Stops } from "../kit/brush";

function paintGlow(ctx: Ctx, stops: Stops) {
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 32, stops);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
}
export const paintGoldGlow = (ctx: Ctx) =>
  paintGlow(ctx, [
    [0, "rgba(255,250,220,1)"],
    [0.28, "rgba(255,214,91,0.7)"],
    [1, "rgba(255,170,40,0)"],
  ]);
export const paintAmberGlow = (ctx: Ctx) =>
  paintGlow(ctx, [
    [0, "rgba(255,226,140,1)"],
    [0.3, "rgba(255,160,40,0.6)"],
    [1, "rgba(255,110,20,0)"],
  ]);
