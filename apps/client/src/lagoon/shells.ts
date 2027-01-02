/**
 * What the sea leaves lying on the crab king's sand, each with its shadow to
 * the lower right: shells and sea stars, on the seabed of chapter 2
 * (tidelotl-seabed.ts) and on the Spire's moonlit beach (moonlit-beach.ts).
 */
import type { Ctx } from "../raid-map-atlas";
import { circ } from "./brush";

const TAU = Math.PI * 2;

/** A shell on its back, `r` wide each way. */
export function shell(c: Ctx, x: number, y: number, a: number, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const fan = (color: string, dx: number, dy: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(dx, dy + r * 0.7);
    c.arc(dx, dy, r, Math.PI * 0.95, Math.PI * 2.05);
    c.closePath();
    c.fill();
  };
  fan("rgba(80,56,28,0.32)", 2, 3);
  fan("#f3d9cf", 0, 0);
  c.strokeStyle = "rgba(190,120,110,0.75)";
  c.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(0, r * 0.6);
    c.lineTo(Math.sin(i * 0.5) * r * 0.86, -Math.cos(i * 0.5) * r * 0.86);
    c.stroke();
  }
  c.restore();
}

/** `r` from its heart to its points. */
export function seaStar(c: Ctx, x: number, y: number, a: number, r: number) {
  const star = (dx: number, dy: number, color: string) => {
    c.fillStyle = color;
    c.strokeStyle = color;
    c.lineJoin = "round";
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.42 : r,
        t = a + (i * TAU) / 10;
      const px = x + dx + Math.cos(t) * rr,
        py = y + dy + Math.sin(t) * rr;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.closePath();
    c.fill();
    c.stroke();
  };
  star(2.5, 3.5, "rgba(80,56,28,0.35)");
  star(0, 0, "#dc7d58");
  c.fillStyle = "rgba(255,226,190,0.85)";
  for (let i = 0; i < 5; i++) {
    const t = a + (i * TAU) / 5;
    circ(c, x + Math.cos(t) * r * 0.5, y + Math.sin(t) * r * 0.5, 1.8);
    c.fill();
  }
}
