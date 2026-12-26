/**
 * Wrought iron, as the terrace's braziers are made of it: a round, thick rim
 * seen from above, with a top and a near face, and its rivets.
 */
import { TAU, type Ctx } from "./kit";

/** A round rim: where its top lies, how wide it is out and in, how thick. */
export interface Rim {
  y: number;
  rx: number;
  ry: number;
  irx: number;
  iry: number;
  thick: number;
}
/** How the iron is lit: by the sky alone, or by the fire inside it. */
export type IronLight = "cold" | "fire";

/** The rim's top, across it from the light. */
const TOP: [number, string][] = [
  [0, "#a3a1a4"],
  [0.3, "#75737a"],
  [0.7, "#48464d"],
  [1, "#302e34"],
];

/** Across a round body: a soft edge, the light, then its shaded side. */
export function roundIron(ctx: Ctx, rx: number) {
  const g = ctx.createLinearGradient(-rx, 0, rx, 0);
  g.addColorStop(0, "#45434a");
  g.addColorStop(0.2, "#74727a");
  g.addColorStop(0.45, "#46444b");
  g.addColorStop(0.8, "#242227");
  g.addColorStop(1, "#171519");
  return g;
}

/**
 * The rim. `half`: "whole" is all of it (the fire goes over its back);
 * "front" is only its near half, drawn again over the fire's foot.
 */
export function ironRim(
  ctx: Ctx,
  r: Rim,
  half: "whole" | "front",
  light: IronLight,
) {
  ctx.save();
  // The near face: between the rim's outer edge and the same edge lower down.
  ctx.beginPath();
  ctx.ellipse(0, r.y, r.rx, r.ry, 0, 0, Math.PI);
  ctx.lineTo(-r.rx, r.y + r.thick);
  ctx.ellipse(0, r.y + r.thick, r.rx, r.ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = roundIron(ctx, r.rx);
  ctx.fill();
  ctx.strokeStyle = "rgba(8,7,9,0.85)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, r.y + r.thick, r.rx, r.ry, 0, 0, Math.PI);
  ctx.stroke();
  // Rivets along it.
  for (let i = 1; i < 8; i++) {
    const a = (i / 8) * Math.PI,
      x = Math.cos(a) * r.rx,
      y = r.y + Math.sin(a) * r.ry + r.thick * 0.55;
    ctx.fillStyle = "rgba(8,7,9,0.7)";
    ctx.beginPath();
    ctx.arc(x + 0.4, y + 0.5, 1.35, 0, TAU);
    ctx.fill();
    ctx.fillStyle = x < 6 ? "#a9a7ad" : "#69676e";
    ctx.beginPath();
    ctx.arc(x, y, 1, 0, TAU);
    ctx.fill();
  }
  // The top: a ring, the mouth left open.
  if (half === "front") {
    ctx.beginPath();
    ctx.rect(-r.rx - 2, r.y, r.rx * 2 + 4, r.ry + r.thick + 4);
    ctx.clip();
  }
  ctx.beginPath();
  ctx.ellipse(0, r.y, r.rx, r.ry, 0, 0, TAU);
  ctx.ellipse(0, r.y, r.irx, r.iry, 0, 0, TAU);
  const g = ctx.createLinearGradient(-r.rx, r.y - r.ry, r.rx, r.y + r.ry);
  for (const [at, color] of TOP) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fill("evenodd");
  if (light === "fire") {
    // The fire's light on the iron: hot at the mouth, gone at the outer edge.
    ctx.save();
    ctx.translate(0, r.y);
    ctx.scale(1, r.ry / r.rx);
    const warm = ctx.createRadialGradient(0, 0, r.irx * 0.92, 0, 0, r.rx);
    warm.addColorStop(0, "rgba(255,170,72,0.95)");
    warm.addColorStop(0.45, "rgba(236,104,34,0.5)");
    warm.addColorStop(1, "rgba(200,70,20,0.1)");
    ctx.fillStyle = warm;
    ctx.beginPath();
    ctx.arc(0, 0, r.rx, 0, TAU);
    ctx.arc(0, 0, r.irx * 0.9, 0, TAU, true);
    ctx.fill();
    ctx.restore();
  }
  // Its outer edge catches the light, fading round to the shaded side; its
  // inner edge is the mouth's lip.
  const glint = ctx.createLinearGradient(-r.rx, 0, r.rx * 0.6, 0);
  glint.addColorStop(0, "rgba(240,238,240,0.75)");
  glint.addColorStop(1, "rgba(240,238,240,0)");
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = glint;
  ctx.beginPath();
  ctx.ellipse(0, r.y, r.rx - 0.5, r.ry - 0.5, 0, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = light === "fire" ? "#ffcf74" : "rgba(10,8,10,0.9)";
  ctx.beginPath();
  ctx.ellipse(0, r.y, r.irx + 0.2, r.iry + 0.2, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
