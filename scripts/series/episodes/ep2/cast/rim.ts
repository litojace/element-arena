/** Light from something near and bright on the edge of a figure. */
import { newCanvas } from "../../../engine/paint";

export interface Rim {
  /** Where it comes from: degrees, 0 to the right, 90 from above. */
  from: number;
  /** How wide on it, in the sheet's pixels. */
  wide: number;
  color: string;
  /** 0 to 1. */
  power: number;
}
/** Soft on its inner side: laid on in so many steps. */
const STEPS = 6;

export function rimLit(
  { canvas, c }: { canvas: HTMLCanvasElement; c: CanvasRenderingContext2D },
  { from, wide, color, power }: Rim,
) {
  if (power <= 0) return;
  const way = (from * Math.PI) / 180,
    edge = newCanvas(canvas.width, canvas.height);
  c.save();
  for (let i = 1; i <= STEPS; i++) {
    const off = (wide * i) / STEPS;
    edge.c.globalCompositeOperation = "copy";
    edge.c.drawImage(canvas, 0, 0);
    edge.c.globalCompositeOperation = "destination-out";
    edge.c.drawImage(canvas, -Math.cos(way) * off, Math.sin(way) * off);
    edge.c.globalCompositeOperation = "source-in";
    edge.c.fillStyle = color;
    edge.c.fillRect(0, 0, canvas.width, canvas.height);
    c.globalAlpha = (power * 1.4) / STEPS;
    c.globalCompositeOperation = "source-atop";
    c.drawImage(edge.canvas, 0, 0);
  }
  c.restore();
}
