/** The forged bowl: a deep, hammered iron pan under a thick riveted rim. */
import { TAU, rng, type Ctx } from "./kit";
import { roundIron, type Rim } from "./iron";

/** The bowl under its rim, down to the neck it stands on. */
export function ironBowl(ctx: Ctx, rim: Rim, neck: { y: number; w: number }) {
  const top = rim.y + rim.thick - 1,
    rx = rim.rx - 1.6;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-rx, top);
  ctx.bezierCurveTo(
    -rx + 0.5,
    top + 11,
    -neck.w - 9,
    neck.y - 1,
    -neck.w,
    neck.y,
  );
  ctx.ellipse(0, neck.y, neck.w, neck.w * 0.3, 0, Math.PI, 0, true);
  ctx.bezierCurveTo(neck.w + 9, neck.y - 1, rx - 0.5, top + 11, rx, top);
  ctx.closePath();
  ctx.fillStyle = roundIron(ctx, rx);
  ctx.fill();
  ctx.strokeStyle = "rgba(8,7,9,0.85)";
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.clip();
  // It turns under, away from the light.
  let g = ctx.createLinearGradient(0, top, 0, neck.y + 3);
  g.addColorStop(0, "rgba(6,5,8,0)");
  g.addColorStop(0.55, "rgba(6,5,8,0.12)");
  g.addColorStop(1, "rgba(6,5,8,0.62)");
  ctx.fillStyle = g;
  ctx.fillRect(-rx, top, rx * 2, 40);
  // Hammer marks: a dent is dark above and lit below.
  const r = rng(33);
  for (let i = 0; i < 26; i++) {
    const x = -rx + r() * rx * 2,
      y = top + 6 + r() * 16,
      s = 1.6 + r() * 1.3;
    ctx.fillStyle = "rgba(6,5,8,0.24)";
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * 0.7, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(230,230,240,0.17)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * 0.7, 0, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  // The rim's shadow across its shoulder.
  ctx.strokeStyle = "rgba(4,3,5,0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, rim.y + rim.thick + 1.4, rim.rx, rim.ry, 0, 0, Math.PI);
  ctx.stroke();
  // Lava light from the terrace's edge on its shaded side.
  g = ctx.createLinearGradient(rx * 0.55, 0, rx, 0);
  g.addColorStop(0, "rgba(255,110,40,0)");
  g.addColorStop(1, "rgba(255,120,50,0.4)");
  ctx.fillStyle = g;
  ctx.fillRect(rx * 0.5, top, rx, 30);
  ctx.restore();
}
/** The bronze collar the bowl is set in. */
export function bronzeCollar(ctx: Ctx, y: number, w: number) {
  const g = ctx.createLinearGradient(-w, 0, w, 0);
  g.addColorStop(0, "#5c3b1b");
  g.addColorStop(0.26, "#e0b36c");
  g.addColorStop(0.55, "#966b34");
  g.addColorStop(1, "#38230e");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-w, y);
  ctx.ellipse(0, y, w, w * 0.24, 0, Math.PI, 0, true);
  ctx.lineTo(w, y + 3.6);
  ctx.ellipse(0, y + 3.6, w, w * 0.24, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(20,10,4,0.8)";
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,238,200,0.6)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, y + 0.8, w - 0.8, w * 0.24, 0, Math.PI * 0.45, Math.PI * 0.95);
  ctx.stroke();
}
