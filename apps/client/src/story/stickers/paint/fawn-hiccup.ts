/**
 * Fawnfare's "hic", drawn over a figure without its mouth and cheeks
 * (fawn-figure.ts `without`): the cheeks full of air, the mouth a small "o".
 * No hoof over the mouth: at a chat bubble's size a pair reads as a
 * moustache, and one as a club held across the chest.
 */
import { chime } from "../../fawnfare/dress";

type Ctx = CanvasRenderingContext2D;

const EDGE = chime.palette.dark;
const LINE = 3;

/** Its hiccup, the mouth's middle at (x, y), in the sticker's units. */
export function hiccup(c: Ctx, x: number, y: number) {
  for (const side of [-1, 1]) puffedCheek(c, x + side * 40, y - 3, 18);
  c.beginPath();
  c.ellipse(x, y + 8, 7.5, 9, 0, 0, Math.PI * 2);
  fillAndEdge(c, "#7a2b33");
  // The tongue, low in it.
  c.beginPath();
  c.ellipse(x, y + 12.5, 4.5, 3, 0, 0, Math.PI * 2);
  c.fillStyle = "#ff8f8f";
  c.fill();
}

function puffedCheek(c: Ctx, x: number, y: number, r: number) {
  const { light, mid } = chime.palette;
  const round = c.createRadialGradient(
    x - r * 0.3,
    y - r * 0.4,
    r * 0.1,
    x,
    y,
    r * 1.2,
  );
  round.addColorStop(0, light);
  round.addColorStop(1, mid);
  c.beginPath();
  c.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2);
  fillAndEdge(c, round);
  c.beginPath();
  c.ellipse(x, y + r * 0.12, r * 0.55, r * 0.38, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(255, 120, 130, 0.5)";
  c.fill();
}

function fillAndEdge(c: Ctx, fill: string | CanvasGradient) {
  c.lineJoin = "round";
  c.lineWidth = LINE;
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = EDGE;
  c.stroke();
}
